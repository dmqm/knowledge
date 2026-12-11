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

const CATALOG_FIELDS = ['tags', 'summary', 'color', 'series', 'prev', 'next', 'related'];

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
  // `{courses, groups}` — and with no categories.json the declared group list
  // is empty (no virtual 「更多主题」 section).
  assert.deepEqual(
    actual.groups,
    lib.buildGroups(await lib.readCatalog(path.join(app, 'courses'))),
  );
  assert.deepEqual(actual.groups, []);

  for (const entry of actual.courses) {
    for (const field of CATALOG_FIELDS) {
      assert.ok(field in entry, `${entry.id} is missing ${field}`);
    }
    assert.ok(Array.isArray(entry.lessons), `${entry.id} lost its lesson file list`);
  }

  // A missing categories.json is reported once, but the export still succeeds.
  assert.match(result.stderr, /未找到 categories\.json/);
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
  // An old-format file (no description/order/color) still publishes the group,
  // with the documented defaults.
  assert.deepEqual(list.groups, [
    { name: '测试组', description: '', order: 0, color: null },
  ]);
  const byId = new Map(list.courses.map((course) => [course.id, course]));
  assert.equal(byId.get('demo').group, '测试组');
  assert.equal(byId.get('long').group, '测试组');
  assert.equal(byId.get('doomed').group, '更多主题');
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
});
