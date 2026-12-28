// The static search index must carry the same full text as the live server.
// It used to clip every document at 20000 chars, so a long lesson silently
// lost everything past that point while `/api/search` still matched it.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import test, { after, before } from 'node:test';
import { pathToFileURL } from 'node:url';

import { makeAppCopy } from './helpers.mjs';

let app;
let base;
let result;

const LONG = `BEGIN-MARK ${'A'.repeat(25000)} END-MARK`;

before(async () => {
  ({ app, base } = await makeAppCopy());
  const dir = path.join(app, 'courses', 'long');
  await fs.mkdir(path.join(dir, 'lessons'), { recursive: true });
  await fs.writeFile(path.join(dir, 'MISSION.md'), '# Long\n\nA long course.\n');
  await fs.writeFile(
    path.join(dir, 'lessons', '01.html'),
    `<!doctype html><title>Long One</title><p>${LONG}</p>`,
  );

  result = spawnSync(process.execPath, ['scripts/export.mjs'], {
    cwd: app,
    encoding: 'utf8',
    timeout: 120000,
  });
});

after(async () => {
  await fs.rm(base, { recursive: true, force: true });
});

test('a lesson longer than 20000 chars is indexed in full', async () => {
  assert.equal(result.status, 0, result.stderr);

  const index = JSON.parse(
    await fs.readFile(path.join(app, 'dist', 'api', 'search-index.json'), 'utf8'),
  );
  const doc = index.find((d) => d.courseId === 'long' && d.kind === 'lesson');
  assert.ok(doc, 'long lesson is missing from the index');

  assert.ok(doc.text.length > 20000, `index truncated at ${doc.text.length} chars`);
  assert.ok(doc.text.includes('END-MARK'), 'text past the old 20000-char cut is missing');
  assert.ok(doc.text.includes(LONG), 'indexed text differs from the source body');
});

// The static JSON is produced by the same lib/scan.mjs builders the server
// calls, so the two modes cannot drift apart on field names or meaning.
async function appLib() {
  return import(pathToFileURL(path.join(app, 'lib', 'scan.mjs')).href);
}

const CATALOG_FIELDS = [
  'tags',
  'summary',
  'color',
  'groupId',
  'groupIndex',
  'groupTotal',
  'series',
  'prev',
  'next',
  'related',
];

test('static api/courses.json matches the shared summary builder', async () => {
  const lib = await appLib();
  const courses = await lib.scanCourses(path.join(app, 'courses'));
  const expected = courses.map((course) =>
    lib.buildCourseSummary(course, { lessons: true, courses }),
  );

  const actual = JSON.parse(
    await fs.readFile(path.join(app, 'dist', 'api', 'courses.json'), 'utf8'),
  );
  assert.deepEqual(actual.courses, expected);
  // `{courses, groups}` — with no categories.json every course lands in the
  // synthetic trailing 「更多主题」 group.
  const catalog = await lib.readCatalog(path.join(app, 'courses'));
  assert.deepEqual(
    actual.groups,
    lib.buildGroups(catalog, courses),
  );
  assert.deepEqual(
    actual.groups.map((group) => [group.id, group.name, group.courses]),
    [['more', '更多主题', ['demo', 'doomed', 'long']]],
  );

  for (const entry of actual.courses) {
    for (const field of CATALOG_FIELDS) {
      assert.ok(field in entry, `${entry.id} is missing ${field}`);
    }
    assert.ok(Array.isArray(entry.lessons), `${entry.id} lost its lesson file list`);
  }

  // A missing categories.json is reported once, but the export still succeeds.
  assert.match(result.stderr, /未找到 categories\.json/);

  const groupFile = JSON.parse(
    await fs.readFile(path.join(app, 'dist', 'api', 'groups', 'more.json'), 'utf8'),
  );
  assert.deepEqual(groupFile, {
    group: lib.buildGroupDetail(actual.groups[0], courses),
  });
  assert.deepEqual(
    groupFile.group.lessons.map((lesson) => [lesson.courseId, lesson.file]),
    [
      ['demo', '01.html'],
      ['doomed', '01.html'],
      ['long', '01.html'],
    ],
  );
});

test('static api/courses/<id>.json matches the shared detail builder', async () => {
  const lib = await appLib();
  const dir = path.join(app, 'courses', 'demo');
  const courses = await lib.scanCourses(path.join(app, 'courses'));
  const course = courses.find((c) => c.id === 'demo');
  const expected = { course: await lib.buildCourseDetail(course, { dir, strict: true, courses }) };

  const actual = JSON.parse(
    await fs.readFile(path.join(app, 'dist', 'api', 'courses', 'demo.json'), 'utf8'),
  );
  assert.deepEqual(actual, expected);
  for (const field of CATALOG_FIELDS) {
    assert.ok(field in actual.course, `detail is missing ${field}`);
  }
});

test('an old categories.json (groups only) still exports groups and new fields', async () => {
  await fs.writeFile(
    path.join(app, 'courses', 'categories.json'),
    JSON.stringify({
      groups: [{ name: '测试组', courses: ['demo', 'long'] }],
      series: [{ name: '演示系列', courses: ['demo', 'long'] }],
      courses: {
        demo: { tags: ['标签'], summary: '一句话摘要', related: ['long'] },
        long: { tags: ['标签'] },
      },
    }),
  );

  const rerun = spawnSync(process.execPath, ['scripts/export.mjs'], {
    cwd: app,
    encoding: 'utf8',
    timeout: 120000,
  });
  assert.equal(rerun.status, 0, rerun.stderr);
  assert.doesNotMatch(rerun.stderr, /未找到 categories\.json/);

  const list = JSON.parse(
    await fs.readFile(path.join(app, 'dist', 'api', 'courses.json'), 'utf8'),
  );
  // An old-format file (no id/description/order/color) still publishes groups
  // with derived ids, the documented defaults, and the ungrouped fallback.
  assert.deepEqual(list.groups, [
    {
      id: '测试组',
      name: '测试组',
      description: '',
      order: 0,
      color: null,
      courses: ['demo', 'long'],
      courseCount: 2,
      lessonCount: 2,
    },
    {
      id: 'more',
      name: '更多主题',
      description: '',
      order: Number.MAX_SAFE_INTEGER,
      color: null,
      courses: ['doomed'],
      courseCount: 1,
      lessonCount: 1,
    },
  ]);
  const byId = new Map(list.courses.map((course) => [course.id, course]));
  assert.equal(byId.get('demo').group, '测试组');
  assert.deepEqual(
    [byId.get('demo').groupId, byId.get('demo').groupIndex, byId.get('demo').groupTotal],
    ['测试组', 1, 2],
  );
  assert.equal(byId.get('long').group, '测试组');
  assert.deepEqual(
    [byId.get('long').groupId, byId.get('long').groupIndex, byId.get('long').groupTotal],
    ['测试组', 2, 2],
  );
  assert.equal(byId.get('doomed').group, '更多主题');
  assert.deepEqual(
    [byId.get('doomed').groupId, byId.get('doomed').groupIndex, byId.get('doomed').groupTotal],
    ['more', 1, 1],
  );
  for (const field of CATALOG_FIELDS) {
    assert.ok(field in byId.get('demo'), `demo is missing ${field}`);
  }

  // The link fields are renderable cards, not bare ids.
  const demo = byId.get('demo');
  assert.deepEqual(demo.tags, ['标签']);
  assert.equal(demo.summary, '一句话摘要');
  assert.deepEqual(demo.series, { name: '演示系列', index: 1, total: 2 });
  assert.deepEqual(demo.next, { id: 'long', title: 'Long' });
  assert.equal(demo.prev, null);
  assert.deepEqual(demo.related, [{ id: 'long', title: 'Long', group: '测试组', color: null }]);

  const long = byId.get('long');
  assert.deepEqual(long.series, { name: '演示系列', index: 2, total: 2 });
  assert.deepEqual(long.prev, { id: 'demo', title: 'Demo' });
  assert.equal(long.next, null);

  // The detail file carries the same shapes.
  const detail = JSON.parse(
    await fs.readFile(path.join(app, 'dist', 'api', 'courses', 'demo.json'), 'utf8'),
  ).course;
  assert.deepEqual(detail.series, { name: '演示系列', index: 1, total: 2 });
  assert.deepEqual(detail.next, { id: 'long', title: 'Long' });
  assert.deepEqual(detail.related, [
    { id: 'long', title: 'Long', group: '测试组', color: null },
  ]);

  const lib = await appLib();
  const courses = await lib.scanCourses(path.join(app, 'courses'));
  for (const group of list.groups) {
    const file = JSON.parse(
      await fs.readFile(path.join(app, 'dist', 'api', 'groups', `${group.id}.json`), 'utf8'),
    );
    assert.deepEqual(file, { group: lib.buildGroupDetail(group, courses) });
  }
});
