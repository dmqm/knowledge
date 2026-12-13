// Scan-layer payload tests: the fields `buildCourseSummary()` publishes to
// `GET /api/courses` and to the static `api/courses.json`. Both callers share
// this one builder, so a field added here is live in both modes.
//
// `firstLesson` is what lets the shelf open a course straight in the reader:
// the server list carries no lesson array, so without it the front-end would
// have to route through the course page first.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { buildCourseSummary, scanCourses } from '../lib/scan.mjs';

async function makeRoot(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-scan-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  return root;
}

async function addCourse(root, id, lessons = ['01.html', '02.html']) {
  const dir = path.join(root, id);
  await fs.mkdir(path.join(dir, 'lessons'), { recursive: true });
  await fs.writeFile(path.join(dir, 'MISSION.md'), `# ${id}\n\nMission body.\n`);
  for (const file of lessons) {
    await fs.writeFile(
      path.join(dir, 'lessons', file),
      `<!doctype html><title>${id} ${file}</title><h1>${id} ${file}</h1><p>body</p>`,
    );
  }
  return dir;
}

test('buildCourseSummary publishes firstLesson and keeps lastLesson', async (t) => {
  const root = await makeRoot(t);
  await addCourse(root, 'demo', ['01-a.html', '02-b.html', '03-c.html']);
  const [course] = await scanCourses(root);

  const entry = buildCourseSummary(course);
  assert.equal(entry.firstLesson, '01-a.html');
  assert.equal(entry.lastLesson, '03-c.html');
  assert.equal(entry.total, 3);
  // The server list stays lean: no lesson array unless explicitly asked.
  assert.equal('lessons' in entry, false);

  // The static list asks for the file names too; firstLesson is the same value.
  const staticEntry = buildCourseSummary(course, { lessons: true });
  assert.deepEqual(staticEntry.lessons, ['01-a.html', '02-b.html', '03-c.html']);
  assert.equal(staticEntry.firstLesson, '01-a.html');
  assert.equal(
    staticEntry.firstLesson,
    staticEntry.lessons[0],
    'firstLesson agrees with the lesson list it ships beside',
  );
});

test('a course without lessons publishes null for both ends', async (t) => {
  const root = await makeRoot(t);
  await addCourse(root, 'empty', []);
  const [course] = await scanCourses(root);

  assert.equal(course.counts.lessons, 0);
  const entry = buildCourseSummary(course, { lessons: true });
  assert.equal(entry.firstLesson, null);
  assert.equal(entry.lastLesson, null);
  assert.equal(entry.total, 0);
  assert.deepEqual(entry.lessons, []);

  // A hand-built course object (no lesson array at all) is tolerated too.
  const bare = buildCourseSummary({ id: 'bare', title: 'bare', mtime: 0 });
  assert.equal(bare.firstLesson, null);
  assert.equal(bare.lastLesson, null);
});
