// Catalog tests: `courses/categories.json` -> group/tags/summary/series/related.
//
// Everything runs against throwaway content roots; the real courses are never
// read or written. The eight scenarios below are the contract the front-end
// (and the static export) render against:
//   1. a legacy file (groups[].name/courses only) keeps working
//   2. a missing file is a warning, not a failure
//   3. a malformed file is a warning, not a failure
//   4. metadata for a nonexistent course id is ignored (no ghost courses)
//   5. groups[].order overrides the array position; colors pass through
//   6. series order derives prev/next with null at both ends
//   7. explicit prev/next override the series order; bad targets are ignored
//   8. auto related: same group +2, shared tag +1, cap 5, stable order

import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  applyCatalog,
  buildCourseDetail,
  buildCourseSummary,
  buildGroupDetail,
  buildGroups,
  readCatalog,
  readCourseStubs,
  scanCourses,
} from '../lib/scan.mjs';
import { isSafeCourseId } from '../lib/safe-path.mjs';
import { repoRoot } from './helpers.mjs';

async function makeRoot(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-catalog-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  return root;
}

// A minimal `teach` workspace. `mtime` (seconds) is applied after writing so
// ordering assertions do not depend on how fast the files were created.
async function addCourse(root, id, { mtime } = {}) {
  const dir = path.join(root, id);
  await fs.mkdir(path.join(dir, 'lessons'), { recursive: true });
  await fs.writeFile(path.join(dir, 'MISSION.md'), `# ${id}\n\nMission body.\n`);
  await fs.writeFile(
    path.join(dir, 'lessons', '01.html'),
    `<!doctype html><title>${id} One</title><p>${id} body</p>`,
  );
  if (mtime !== undefined) {
    await fs.utimes(dir, new Date(mtime * 1000), new Date(mtime * 1000));
  }
  return dir;
}

async function writeCatalog(root, catalog) {
  await fs.writeFile(
    path.join(root, 'categories.json'),
    typeof catalog === 'string' ? catalog : JSON.stringify(catalog),
  );
}

const byId = (courses, id) => courses.find((course) => course.id === id);
const ids = (courses) => courses.map((course) => course.id).sort();

test('1. a legacy categories.json (groups only) still groups the home page', async (t) => {
  const root = await makeRoot(t);
  await addCourse(root, 'a', { mtime: 100 });
  await addCourse(root, 'b', { mtime: 200 });
  await addCourse(root, 'loose', { mtime: 300 });
  await writeCatalog(root, { groups: [{ name: '甲', courses: ['a', 'b'] }] });

  const catalog = await readCatalog(root);
  assert.equal(catalog.warning, null);
  assert.deepEqual(catalog.series, []);
  assert.deepEqual(catalog.courses, {});

  // The published group list is exactly what the file declares — the implicit
  // 「更多主题」 bucket joins the list only when ungrouped courses exist.
  assert.deepEqual(buildGroups(catalog), [
    {
      id: '甲',
      name: '甲',
      description: '',
      order: 0,
      color: null,
      courses: ['a', 'b'],
      courseCount: 2,
      lessonCount: 0,
    },
  ]);

  const courses = await scanCourses(root);
  assert.deepEqual(ids(courses), ['a', 'b', 'loose']);
  assert.deepEqual(buildGroups(catalog, courses), [
    {
      id: '甲',
      name: '甲',
      description: '',
      order: 0,
      color: null,
      courses: ['a', 'b'],
      courseCount: 2,
      lessonCount: 2,
    },
    {
      id: 'more',
      name: '更多主题',
      description: '',
      order: Number.MAX_SAFE_INTEGER,
      color: null,
      courses: ['loose'],
      courseCount: 1,
      lessonCount: 1,
    },
  ]);

  const a = byId(courses, 'a');
  assert.equal(a.group, '甲');
  assert.equal(a.groupId, '甲');
  assert.equal(a.groupIndex, 1);
  assert.equal(a.groupTotal, 2);
  assert.equal(a.groupOrder, 0);
  assert.equal(a.color, null);
  assert.deepEqual(a.tags, []);
  assert.equal(a.summary, '');
  assert.equal(a.series, null);
  assert.equal(a.prev, null);
  assert.equal(a.next, null);
  // Same group and nothing else to link to: they are related both ways.
  assert.deepEqual(a.related, ['b']);
  assert.deepEqual(byId(courses, 'b').related, ['a']);

  // Ungrouped courses land in the default group, after ordered groups.
  const loose = byId(courses, 'loose');
  assert.equal(loose.group, '更多主题');
  assert.equal(loose.groupId, 'more');
  assert.equal(loose.groupIndex, 1);
  assert.equal(loose.groupTotal, 1);
  assert.equal(loose.groupOrder, Number.MAX_SAFE_INTEGER);
  assert.deepEqual(loose.related, []);
  assert.equal(courses[courses.length - 1].id, 'loose');

  // The shared summary builder exposes every catalog field with defaults, and
  // turns the bare ids into cards the course page can render directly.
  const entry = buildCourseSummary(a, { courses });
  assert.equal(entry.id, 'a');
  assert.equal(entry.group, '甲');
  assert.equal(entry.groupId, '甲');
  assert.equal(entry.groupIndex, 1);
  assert.equal(entry.groupTotal, 2);
  assert.equal(entry.color, null);
  assert.deepEqual(entry.tags, []);
  assert.equal(entry.summary, '');
  assert.equal(entry.series, null);
  assert.equal(entry.prev, null);
  assert.equal(entry.next, null);
  assert.deepEqual(entry.related, [{ id: 'b', title: 'b', group: '甲', color: null }]);
  assert.equal(entry.done, 0);
  assert.equal(entry.total, 1);
  assert.equal(entry.lastLesson, '01.html');
  assert.equal('lessons' in entry, false); // only the static list carries files
});

test('2. a missing categories.json yields a warning and the default group', async (t) => {
  const root = await makeRoot(t);
  await addCourse(root, 'solo', { mtime: 100 });

  const catalog = await readCatalog(root);
  assert.deepEqual(catalog.groups, []);
  assert.deepEqual(catalog.series, []);
  assert.deepEqual(catalog.courses, {});
  assert.match(catalog.warning, /未找到 categories\.json/);

  // Scanning must not fail and must still produce the course.
  const courses = await scanCourses(root);
  assert.equal(courses.length, 1);
  assert.equal(courses[0].group, '更多主题');
  assert.equal(courses[0].groupId, 'more');
  assert.equal(courses[0].color, null);
  assert.deepEqual(courses[0].tags, []);
});

test('3. malformed JSON yields a warning and keeps scanning', async (t) => {
  const root = await makeRoot(t);
  await addCourse(root, 'a', { mtime: 100 });
  await addCourse(root, 'b', { mtime: 200 });
  await writeCatalog(root, '{ "groups": [ { "name": ');

  const catalog = await readCatalog(root);
  assert.match(catalog.warning, /不是合法 JSON/);
  assert.deepEqual(catalog.groups, []);

  const warnings = [];
  const courses = await scanCourses(root, { onCatalogWarning: (w) => warnings.push(w) });
  assert.deepEqual(ids(courses), ['a', 'b']);
  assert.equal(warnings.length, 1, 'the warning reaches the caller exactly once');
  assert.match(warnings[0], /不是合法 JSON/);
  assert.ok(courses.every((course) => course.group === '更多主题'));

  // A non-object top level is handled the same way.
  await writeCatalog(root, '["not", "a", "catalog"]');
  assert.match((await readCatalog(root)).warning, /顶层必须是 JSON 对象/);
});

test('4. metadata for an unknown course id never creates a ghost course', async (t) => {
  const root = await makeRoot(t);
  await addCourse(root, 'real', { mtime: 100 });
  await writeCatalog(root, {
    groups: [{ name: '甲', courses: ['real', 'ghost'] }],
    series: [{ name: '幽灵系列', courses: ['ghost', 'real'] }],
    courses: {
      ghost: { tags: ['造出来'], summary: 'does not exist', related: ['real'] },
      real: { tags: ['真实'], summary: 'exists' },
    },
  });

  const catalog = await readCatalog(root);
  // The raw map is kept as written; only courses that exist get it applied.
  assert.ok(catalog.courses.ghost);

  const courses = await scanCourses(root);
  assert.deepEqual(ids(courses), ['real']);
  const real = byId(courses, 'real');
  assert.deepEqual(real.tags, ['真实']);
  assert.equal(real.summary, 'exists');
  // The series lists a ghost first, so the surviving course starts the series.
  assert.equal(real.series, '幽灵系列');
  assert.equal(real.groupId, '甲');
  assert.equal(real.groupIndex, 1);
  assert.equal(real.groupTotal, 1);
  assert.equal(real.prev, null);
  assert.equal(real.next, null);
  assert.deepEqual(real.related, []);

  // applyCatalog itself never invents courses either.
  const applied = applyCatalog([{ id: 'only', mtime: 1 }], catalog);
  assert.deepEqual(
    applied.map((course) => course.id),
    ['only'],
  );
});

test('5. groups[].order overrides array position and colors pass through raw', async (t) => {
  const root = await makeRoot(t);
  await addCourse(root, 'late', { mtime: 100 });
  await addCourse(root, 'early', { mtime: 100 });
  await addCourse(root, 'plain', { mtime: 100 });
  await writeCatalog(root, {
    groups: [
      { name: '乙', order: 2, color: 'mind', courses: ['late'] },
      {
        name: '甲',
        order: 1,
        color: 'not-a-known-token',
        description: ' 甲组说明 ',
        courses: ['early'],
      },
    ],
  });

  const courses = await scanCourses(root);
  assert.deepEqual(courses.map((course) => course.id), ['early', 'late', 'plain']);
  assert.equal(byId(courses, 'early').groupOrder, 1);
  assert.equal(byId(courses, 'late').groupOrder, 2);
  // Unknown tokens are not validated here: the front-end owns the fallback.
  assert.equal(byId(courses, 'early').color, 'not-a-known-token');
  assert.equal(byId(courses, 'late').color, 'mind');
  assert.equal(byId(courses, 'plain').color, null);

  // The home page orders sections by `order`, not by their position in the
  // file; description/color pass through (trimmed), undeclared ones are ''/null.
  assert.deepEqual(buildGroups(await readCatalog(root), courses), [
    {
      id: '甲',
      name: '甲',
      description: '甲组说明',
      order: 1,
      color: 'not-a-known-token',
      courses: ['early'],
      courseCount: 1,
      lessonCount: 1,
    },
    {
      id: '乙',
      name: '乙',
      description: '',
      order: 2,
      color: 'mind',
      courses: ['late'],
      courseCount: 1,
      lessonCount: 1,
    },
    {
      id: 'more',
      name: '更多主题',
      description: '',
      order: Number.MAX_SAFE_INTEGER,
      color: null,
      courses: ['plain'],
      courseCount: 1,
      lessonCount: 1,
    },
  ]);

  // Numeric strings are accepted as an order too.
  await writeCatalog(root, {
    groups: [
      { name: '乙', order: '5', courses: ['late'] },
      { name: '甲', order: '2', courses: ['early'] },
    ],
  });
  const again = await scanCourses(root);
  assert.deepEqual(again.map((course) => course.id), ['early', 'late', 'plain']);
  assert.equal(byId(again, 'late').groupOrder, 5);
  assert.deepEqual(
    buildGroups(await readCatalog(root)).map((group) => [group.name, group.order]),
    [['甲', 2], ['乙', 5]],
  );
});

test('6. series order derives prev/next with null at both ends', async (t) => {
  const root = await makeRoot(t);
  for (const id of ['s1', 's2', 's3']) await addCourse(root, id, { mtime: 100 });
  await writeCatalog(root, {
    groups: [{ name: '系列组', courses: ['s1', 's2', 's3'] }],
    series: [{ name: '情感与关系', courses: ['s1', 's2', 's3'] }],
  });

  const courses = await scanCourses(root);
  assert.equal(byId(courses, 's1').series, '情感与关系');
  assert.equal(byId(courses, 's1').prev, null);
  assert.equal(byId(courses, 's1').next, 's2');
  assert.equal(byId(courses, 's2').prev, 's1');
  assert.equal(byId(courses, 's2').next, 's3');
  assert.equal(byId(courses, 's3').prev, 's2');
  assert.equal(byId(courses, 's3').next, null);

  // Builders publish cards: series carries its position, neighbours carry
  // their titles, so a deep-linked course page needs no second request.
  const first = buildCourseSummary(byId(courses, 's1'), { courses });
  assert.deepEqual(first.series, { name: '情感与关系', index: 1, total: 3 });
  assert.equal(first.prev, null);
  assert.deepEqual(first.next, { id: 's2', title: 's2' });

  const last = buildCourseSummary(byId(courses, 's3'), { courses });
  assert.deepEqual(last.series, { name: '情感与关系', index: 3, total: 3 });
  assert.deepEqual(last.prev, { id: 's2', title: 's2' });
  assert.equal(last.next, null);

  const middle = await buildCourseDetail(byId(courses, 's2'), {
    dir: path.join(root, 's2'),
    courses,
  });
  assert.deepEqual(middle.series, { name: '情感与关系', index: 2, total: 3 });
  assert.deepEqual(middle.prev, { id: 's1', title: 's1' });
  assert.deepEqual(middle.next, { id: 's3', title: 's3' });
  assert.equal(middle.group, '系列组');

  // A course outside any series keeps nulls.
  await addCourse(root, 'loose', { mtime: 100 });
  await writeCatalog(root, {
    series: [{ name: '情感与关系', courses: ['s1', 's2', 's3'] }],
    groups: [{ name: '系列组', courses: ['s1', 's2', 's3', 'loose'] }],
  });
  const again = await scanCourses(root);
  assert.equal(byId(again, 'loose').series, null);
  assert.equal(byId(again, 'loose').prev, null);
  assert.equal(byId(again, 'loose').next, null);
});

test('7. explicit prev/next override series order; invalid targets are ignored', async (t) => {
  const root = await makeRoot(t);
  for (const id of ['x', 'y', 'z']) await addCourse(root, id, { mtime: 100 });
  await writeCatalog(root, {
    series: [{ name: '回环', courses: ['x', 'y', 'z'] }],
    courses: {
      y: { prev: 'z' },
      z: { next: 'x' },
      x: { prev: 'not-a-course', next: 'also-missing' },
    },
  });

  const courses = await scanCourses(root);
  assert.equal(byId(courses, 'y').prev, 'z', 'explicit prev wins over the series');
  assert.equal(byId(courses, 'y').next, 'z', 'non-overridden neighbour is kept');
  assert.equal(byId(courses, 'z').next, 'x', 'explicit next wins over the series');
  assert.equal(byId(courses, 'z').prev, 'y', 'series prev survives');
  assert.equal(byId(courses, 'x').prev, null, 'a nonexistent target is ignored');
  assert.equal(byId(courses, 'x').next, 'y');

  // The explicit overrides surface as cards too.
  const y = buildCourseSummary(byId(courses, 'y'), { courses });
  assert.deepEqual(y.prev, { id: 'z', title: 'z' });
  assert.deepEqual(y.next, { id: 'z', title: 'z' });
  const x = buildCourseSummary(byId(courses, 'x'), { courses });
  assert.equal(x.prev, null);
  assert.deepEqual(x.next, { id: 'y', title: 'y' });
});

test('8. auto related: group +2, shared tag +1, explicit first, capped at 5', async (t) => {
  const root = await makeRoot(t);
  const base = 1_700_000_000;
  // Newer first: b > c > d > e > f > g.
  await addCourse(root, 'a', { mtime: base + 10 });
  await addCourse(root, 'b', { mtime: base + 6 });
  await addCourse(root, 'c', { mtime: base + 5 });
  await addCourse(root, 'd', { mtime: base + 4 });
  await addCourse(root, 'e', { mtime: base + 3 });
  await addCourse(root, 'f', { mtime: base + 2 });
  await addCourse(root, 'g', { mtime: base + 1 });
  await addCourse(root, 'h', { mtime: base }); // different group, no shared tag
  await writeCatalog(root, {
    groups: [
      { name: '大组', courses: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] },
      { name: '孤岛', courses: ['h'] },
    ],
    courses: {
      a: { tags: ['共同'], related: ['g'] },
      f: { tags: ['共同'] },
      h: { tags: ['无关'] },
    },
  });

  const courses = await scanCourses(root);
  const a = byId(courses, 'a');

  // Explicit 'g' first; 'f' scores 3 (group 2 + tag 1); the rest score 2 and
  // are ordered by mtime (b, c, d, e); the cap keeps five entries.
  assert.deepEqual(a.related, ['g', 'f', 'b', 'c', 'd']);
  assert.equal(a.related.length, 5);
  assert.ok(!a.related.includes('a'), 'related never contains the course itself');
  assert.equal(new Set(a.related).size, a.related.length, 'related is deduplicated');

  // The loneliest course has nothing to show.
  assert.deepEqual(byId(courses, 'h').related, []);

  // The detail endpoint enriches a single course through lightweight stubs;
  // its related list must be identical to the list page's.
  const stubs = await readCourseStubs(root);
  applyCatalog(stubs, await readCatalog(root));
  assert.deepEqual(stubs.find((course) => course.id === 'a').related, a.related);

  // The payload turns those ids into renderable cards, same order.
  const entry = buildCourseSummary(a, { courses });
  assert.deepEqual(
    entry.related.map((card) => card.id),
    ['g', 'f', 'b', 'c', 'd'],
  );
  for (const card of entry.related) {
    assert.deepEqual(Object.keys(card).sort(), ['color', 'group', 'id', 'title']);
    assert.equal(card.title, card.id);
    assert.equal(card.group, '大组');
    assert.equal(card.color, null);
  }

  // Cross-group links are driven by shared tags.
  await writeCatalog(root, {
    groups: [
      { name: '大组', courses: ['a'] },
      { name: '孤岛', courses: ['h'] },
    ],
    courses: { a: { tags: ['共同'] }, h: { tags: ['共同'] } },
  });
  const tagged = await scanCourses(root);
  assert.deepEqual(byId(tagged, 'a').related, ['h']);
  assert.deepEqual(byId(tagged, 'h').related, ['a']);
});

test('9. group ids are safe/unique, first membership wins, and group detail preserves volume order', async (t) => {
  const root = await makeRoot(t);
  for (const id of ['a', 'b', 'c']) await addCourse(root, id, { mtime: 100 });
  await writeCatalog(root, {
    groups: [
      {
        id: 'investing',
        name: '投资',
        description: ' 投资说明 ',
        order: 1,
        color: 'wealth',
        courses: ['a', 'b', 'a', 'ghost'],
      },
      { id: 'investing', name: '重复组', order: 2, courses: ['c', 'b'] },
      { name: '乙组', order: 3, courses: ['a'] },
    ],
  });

  const catalog = await readCatalog(root);
  assert.deepEqual(
    catalog.groups.map((group) => group.id),
    ['investing', 'investing-2', '乙组'],
  );
  assert.equal(catalog.groups[0].description, '投资说明');

  const courses = await scanCourses(root);
  const a = byId(courses, 'a');
  const b = byId(courses, 'b');
  const c = byId(courses, 'c');
  assert.deepEqual([a.groupId, a.groupIndex, a.groupTotal], ['investing', 1, 2]);
  assert.deepEqual([b.groupId, b.groupIndex, b.groupTotal], ['investing', 2, 2]);
  // b already belongs to the first group, so the second group only keeps c.
  assert.deepEqual([c.groupId, c.groupIndex, c.groupTotal], ['investing-2', 1, 1]);

  const groups = buildGroups(catalog, courses);
  assert.deepEqual(
    groups.map((group) => [group.id, group.courses, group.courseCount, group.lessonCount]),
    [
      ['investing', ['a', 'b'], 2, 2],
      ['investing-2', ['c'], 1, 1],
      ['乙组', [], 0, 0],
    ],
  );

  const detail = buildGroupDetail(groups[0], courses);
  assert.deepEqual(
    detail.courses.map((course) => course.id),
    ['a', 'b'],
  );
  assert.deepEqual(
    detail.lessons.map((lesson) => [lesson.index, lesson.courseId, lesson.file]),
    [
      [1, 'a', '01.html'],
      [2, 'b', '01.html'],
    ],
  );
  assert.deepEqual(detail.counts, {
    courses: 2,
    lessons: 2,
    words: detail.lessons.reduce((sum, lesson) => sum + lesson.words, 0),
  });
  assert.equal(detail.courses[0].groupIndex, 1);
  assert.equal(detail.courses[1].groupIndex, 2);
  assert.equal(detail.courses[0].firstLesson, '01.html');

  const empty = buildGroupDetail(groups[2], courses);
  assert.deepEqual(empty.counts, { courses: 0, lessons: 0, words: 0 });
  assert.deepEqual(empty.courses, []);
  assert.deepEqual(empty.lessons, []);
});

test('10. ungrouped courses form the trailing more group; declared more id does not collide', async (t) => {
  const root = await makeRoot(t);
  for (const id of ['c', 'a', 'b']) await addCourse(root, id, { mtime: 100 });
  await writeCatalog(root, {
    groups: [
      { id: 'known', name: '已知', order: 1, courses: ['b'] },
      { id: 'more', name: '自定义组', order: 2, courses: [] },
    ],
  });

  const catalog = await readCatalog(root);
  const courses = await scanCourses(root);
  const a = byId(courses, 'a');
  const c = byId(courses, 'c');
  assert.equal(a.groupId, 'more-2');
  assert.equal(a.groupIndex, 1);
  assert.equal(a.groupTotal, 2);
  assert.equal(c.groupId, 'more-2');
  assert.equal(c.groupIndex, 2);

  const groups = buildGroups(catalog, courses);
  assert.deepEqual(
    groups.map((group) => [group.id, group.name, group.courses]),
    [
      ['known', '已知', ['b']],
      ['more', '自定义组', []],
      ['more-2', '更多主题', ['a', 'c']],
    ],
  );
});

test('11. real categories.json assigns every course exactly once with safe unique group ids', async () => {
  const root = path.join(repoRoot, 'courses');
  const catalog = await readCatalog(root);
  assert.equal(catalog.warning, null);
  const groupIds = catalog.groups.map((group) => group.id);
  assert.equal(new Set(groupIds).size, groupIds.length, 'group ids must be unique');
  for (const group of catalog.groups) {
    assert.ok(isSafeCourseId(group.id), `unsafe group id: ${group.id}`);
    assert.ok(group.name && group.description && group.color, `incomplete group: ${group.name}`);
    assert.ok(Number.isFinite(group.order), `missing order: ${group.name}`);
    assert.ok(group.courses.length > 0, `empty real group: ${group.name}`);
  }

  const dirs = (await fs.readdir(root, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();
  const assigned = catalog.groups.flatMap((group) => group.courses);
  assert.equal(new Set(assigned).size, assigned.length, 'a course belongs to multiple groups');
  assert.deepEqual([...assigned].sort(), dirs);
});
