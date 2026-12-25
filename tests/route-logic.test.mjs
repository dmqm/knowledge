// Pure route/URL logic that the reader and the search page share. No DOM, no
// network — just the parsing/encoding rules that used to drift.
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CORRUPT_PROGRESS_KEY,
  courseStats,
  createRetryLoader,
  decodeSegment,
  EDGE_SCROLL_QUIET_MS,
  encodeSegment,
  edgeArrivalOffset,
  edgeInputGuard,
  edgeInputGuardActive,
  groupCourseList,
  groupHash,
  groupLessonNav,
  groupMatchesStatus,
  groupMatchesTag,
  groupResumeTarget,
  groupStats,
  holdEdgeInputGuard,
  loadLocalProgress,
  readerHash,
  readerEdgeTarget,
  readerReturnHash,
  resumeFile,
  resumeY,
  resolveLessonSrcset,
  resolveLessonUrl,
  routeFromFilePath,
  routeFromIndexUrl,
  sameRoute,
} from '../public/route-logic.js';

const TRICKY = '第 1 讲 #1 & 100% 完成.html';

test('routeFromFilePath reads a server-mode file path', () => {
  assert.deepEqual(routeFromFilePath('/files/webrtc/lessons/0002-sdp-offer-answer.html'), {
    courseId: 'webrtc',
    kind: 'lessons',
    file: '0002-sdp-offer-answer.html',
  });
  assert.deepEqual(routeFromFilePath('/files/webrtc/reference/0001-glossary.html'), {
    courseId: 'webrtc',
    kind: 'reference',
    file: '0001-glossary.html',
  });
});

test('routeFromFilePath tolerates a static-build sub-path', () => {
  assert.deepEqual(routeFromFilePath('/knowledge/files/c/learning-records/01-r.md'), {
    courseId: 'c',
    kind: 'learning-records',
    file: '01-r.md',
  });
});

test('routeFromFilePath ignores unrelated or malformed paths', () => {
  assert.equal(routeFromFilePath('/assets/app.js'), null);
  assert.equal(routeFromFilePath('/files/c/lessons/'), null);
  assert.equal(routeFromFilePath('/files/c/notes/x.html'), null);
  assert.equal(routeFromFilePath('/other/c/lessons/x.html'), null);
  assert.equal(routeFromFilePath(''), null);
  assert.equal(routeFromFilePath(null), null);
});

test('names with spaces, CJK, #, & and % survive the hash round-trip', () => {
  const file = TRICKY;
  const hash = readerHash('c', 'lessons', file);
  // Encoded exactly once: a space is one %20, never %2520.
  assert.match(hash, /%20/);
  assert.doesNotMatch(hash, /%2520/);
  assert.ok(!hash.includes(' '));
  // The # must be encoded or it would start the fragment again.
  assert.ok(!hash.slice(1).includes('#'));

  const path = `/files/${encodeSegment('c')}/lessons/${encodeSegment(file)}`;
  const route = routeFromFilePath(path);
  assert.equal(route.file, file);

  const segment = hash.split('/').pop();
  assert.equal(decodeSegment(segment), file);
  assert.equal(segment, encodeSegment(file));
});

test('routeFromIndexUrl does not encode an already-encoded url twice', () => {
  const file = '01 中文 讲义.html';
  const url = `/files/webrtc/lessons/${encodeURIComponent(file)}`;
  // The old code did encodeURIComponent(url.split('/').pop()) on this, giving
  // 01%2520%25E4… and a 404.
  assert.ok(url.includes('%20'));

  const route = routeFromIndexUrl(url);
  assert.deepEqual(route, { courseId: 'webrtc', kind: 'lessons', file });

  const hash = readerHash(route.courseId, route.kind, route.file);
  assert.doesNotMatch(hash, /%2520/);
  assert.equal(decodeSegment(hash.split('/').pop()), file);
});

test('routeFromIndexUrl returns null for a mission entry', () => {
  assert.equal(routeFromIndexUrl(null), null);
  assert.equal(routeFromIndexUrl(''), null);
});

test('decodeSegment tolerates a stray percent sign', () => {
  assert.equal(decodeSegment('100%'), '100%');
  assert.equal(decodeSegment('%E4%B8%AD'), '中');
});

test('sameRoute compares all three fields', () => {
  const a = { courseId: 'c', kind: 'lessons', file: 'a.html' };
  assert.equal(sameRoute(a, { ...a }), true);
  assert.equal(sameRoute(a, { ...a, file: 'b.html' }), false);
  assert.equal(sameRoute(a, null), false);
});

test('courseStats counts objects and plain file names', () => {
  const progress = {
    'a.html': { status: 'done' },
    'b.html': { status: 'reading' },
    'c.html': { status: 'done' },
  };
  const objects = [{ file: 'a.html' }, { file: 'b.html' }, { file: 'c.html' }, { file: 'd.html' }];
  assert.deepEqual(courseStats(objects, progress), { done: 2, total: 4, pct: 50 });
  assert.deepEqual(courseStats(['a.html', 'c.html'], progress), { done: 2, total: 2, pct: 100 });
  assert.deepEqual(courseStats(objects, {}), { done: 0, total: 4, pct: 0 });
  assert.deepEqual(courseStats([], progress), { done: 0, total: 0, pct: 0 });
  assert.deepEqual(courseStats(undefined, progress), { done: 0, total: 0, pct: 0 });
});

// --- reader 返回 target ------------------------------------------------------

// The reader's ‹ 返回 never walks back through lessons: it returns to the shelf,
// unless the reader was entered from a course page (which is where mission,
// reference and learning records live).
test('readerReturnHash returns to the shelf for any non-course entry', () => {
  assert.equal(readerReturnHash(null), '#/');
  assert.equal(readerReturnHash(''), '#/');
  assert.equal(readerReturnHash('/'), '#/');
  assert.equal(readerReturnHash('/search'), '#/');
  // Another lesson is not a return target: after 下一讲 the shelf is still home.
  assert.equal(readerReturnHash('/read/webrtc/lessons/0002-sdp.html'), '#/');
  assert.equal(readerReturnHash('/c/'), '#/');
});

test('readerReturnHash keeps the course page the reader came from', () => {
  assert.equal(readerReturnHash('/c/webrtc'), '#/c/webrtc');
  assert.equal(readerReturnHash('/c/webrtc/'), '#/c/webrtc');
  // Percent-encoded ids come back exactly as the route carried them.
  assert.equal(readerReturnHash('/c/%E4%B8%AD%E6%96%87'), '#/c/%E4%B8%AD%E6%96%87');
  // Extra segments are not a course page.
  assert.equal(readerReturnHash('/c/webrtc/extra'), '#/');
});

test('groupHash and readerReturnHash keep the course-group overview route', () => {
  assert.equal(groupHash('investing'), '#/g/investing');
  assert.equal(groupHash('课程 组'), '#/g/%E8%AF%BE%E7%A8%8B%20%E7%BB%84');
  assert.equal(groupHash(''), '#/');
  assert.equal(readerReturnHash('/g/investing'), '#/g/investing');
  assert.equal(readerReturnHash('/g/investing/'), '#/g/investing');
  assert.equal(readerReturnHash('/g/%E6%8A%95%E8%B5%84'), '#/g/%E6%8A%95%E8%B5%84');
  assert.equal(readerReturnHash('/g/investing/extra'), '#/');
});

// --- course groups ----------------------------------------------------------

const GROUP = {
  id: 'investing',
  name: '投资理财',
  courses: [
    {
      id: 'c1',
      title: '第一册',
      lessons: [
        { file: '01.html', title: '一之一' },
        { file: '02.html', title: '一之二' },
      ],
    },
    {
      id: 'c2',
      title: '第二册',
      lessons: [
        { file: '01.html', title: '二之一' },
        { file: '02.html', title: '二之二' },
      ],
    },
  ],
};

test('groupStats aggregates server summaries, static lessons and per-course progress', () => {
  const summaries = [
    { id: 'c1', total: 2, done: 1 },
    { id: 'c2', total: 2, done: 0 },
  ];
  assert.deepEqual(groupStats(summaries), { done: 1, total: 4, pct: 25, status: 'reading' });

  const staticCourses = [
    { id: 'c1', lessons: ['01.html', '02.html'], done: 2 },
    { id: 'c2', lessons: ['01.html', '02.html'], done: 2 },
  ];
  assert.deepEqual(groupStats(staticCourses), { done: 4, total: 4, pct: 100, status: 'done' });

  const progressByCourse = {
    c1: { '01.html': { status: 'done' } },
    c2: { '02.html': { status: 'done' } },
  };
  assert.deepEqual(groupStats(GROUP.courses, progressByCourse), {
    done: 2,
    total: 4,
    pct: 50,
    status: 'reading',
  });
  assert.deepEqual(groupStats(GROUP.courses, {}), {
    done: 0,
    total: 4,
    pct: 0,
    status: 'unread',
  });
  assert.deepEqual(groupStats(null), { done: 0, total: 0, pct: 0, status: 'unread' });
});

test('groupResumeTarget picks the latest valid lastRead across volumes, else the first lesson', () => {
  const lastRead = {
    c1: { file: '02.html', y: 120, at: 100 },
    c2: { file: '01.html', y: 640, at: 300 },
  };
  assert.deepEqual(groupResumeTarget(GROUP, lastRead), {
    courseId: 'c2',
    courseTitle: '第二册',
    courseIndex: 2,
    file: '01.html',
    title: '二之一',
    y: 640,
    at: 300,
  });

  // A stale file is ignored; another valid record still wins.
  assert.deepEqual(
    groupResumeTarget(GROUP, {
      c1: { file: '02.html', y: 120, at: 100 },
      c2: { file: 'gone.html', y: 9, at: 999 },
    }),
    {
      courseId: 'c1',
      courseTitle: '第一册',
      courseIndex: 1,
      file: '02.html',
      title: '一之二',
      y: 120,
      at: 100,
    },
  );

  assert.deepEqual(groupResumeTarget(GROUP, {}), {
    courseId: 'c1',
    courseTitle: '第一册',
    courseIndex: 1,
    file: '01.html',
    title: '一之一',
    y: 0,
    at: 0,
  });
  assert.equal(groupResumeTarget({ courses: [] }, lastRead), null);
  assert.equal(groupResumeTarget(null, lastRead), null);
});

test('groupResumeTarget trusts server summaries without a lesson array but drops known-empty courses', () => {
  const summaries = {
    id: 'investing',
    courses: [
      { id: 'c1', title: '第一册', total: 3, firstLesson: '01.html' },
      { id: 'c2', title: '第二册', total: 2, firstLesson: '01.html' },
      { id: 'empty', title: '空册', total: 0, firstLesson: null },
    ],
  };
  assert.deepEqual(
    groupResumeTarget(summaries, {
      c1: { file: '01.html', y: 10, at: 10 },
      c2: { file: '02.html', y: 320, at: 50, title: '二之二' },
      empty: { file: 'ghost.html', y: 999, at: 999 },
    }),
    {
      courseId: 'c2',
      courseTitle: '第二册',
      courseIndex: 2,
      file: '02.html',
      title: '二之二',
      y: 320,
      at: 50,
    },
  );
  assert.deepEqual(groupResumeTarget(summaries, {}), {
    courseId: 'c1',
    courseTitle: '第一册',
    courseIndex: 1,
    file: '01.html',
    title: '',
    y: 0,
    at: 0,
  });
});

test('groupLessonNav navigates across volumes with courseId+file targets and disables edges', () => {
  const mid = groupLessonNav(GROUP, 'c1', '02.html');
  assert.equal(mid.index, 2);
  assert.equal(mid.total, 4);
  assert.deepEqual(
    [mid.prev.courseId, mid.prev.file, mid.next.courseId, mid.next.file],
    ['c1', '01.html', 'c2', '01.html'],
  );

  const first = groupLessonNav(GROUP, 'c1', '01.html');
  assert.equal(first.index, 1);
  assert.equal(first.prev, null);
  assert.deepEqual([first.next.courseId, first.next.file], ['c1', '02.html']);

  const across = groupLessonNav(GROUP, 'c2', '01.html');
  assert.equal(across.index, 3);
  assert.deepEqual([across.prev.courseId, across.prev.file], ['c1', '02.html']);

  const last = groupLessonNav(GROUP, 'c2', '02.html');
  assert.equal(last.index, 4);
  assert.equal(last.next, null);

  const missing = groupLessonNav(GROUP, 'c2', 'nope.html');
  assert.deepEqual(missing, {
    index: -1,
    total: 4,
    current: null,
    prev: null,
    next: null,
  });
});

test('readerEdgeTarget maps overscroll at lesson edges to the neighbour', () => {
  const prev = { courseId: 'c1', file: '01.html', title: '第一讲' };
  const next = { courseId: 'c2', courseIndex: 2, file: '01.html', title: '新册第一讲' };
  // Past the bottom opens the next lesson at its top; past the top opens the
  // previous lesson at its bottom so repeated upward swipes keep going back.
  assert.deepEqual(readerEdgeTarget({ edge: 'end', isLesson: true, prev, next }), {
    kind: 'next',
    target: next,
    open: 'start',
  });
  assert.deepEqual(readerEdgeTarget({ edge: 'start', isLesson: true, prev, next }), {
    kind: 'prev',
    target: prev,
    open: 'end',
  });
  // The end of the last lesson finishes it; the start of the first is a no-op.
  assert.deepEqual(readerEdgeTarget({ edge: 'end', isLesson: true, prev, next: null }), {
    kind: 'finish',
    target: null,
    open: null,
  });
  assert.equal(readerEdgeTarget({ edge: 'start', isLesson: true, prev: null, next }), null);
});

test('readerEdgeTarget ignores non-lessons and malformed targets', () => {
  const next = { courseId: 'c1', file: '02.html' };
  assert.equal(readerEdgeTarget({ edge: 'end', isLesson: false, next }), null);
  assert.equal(readerEdgeTarget({ edge: 'start', isLesson: false, prev: next }), null);
  assert.equal(readerEdgeTarget({ edge: 'end', isLesson: true, next: { file: '02.html' } }).kind, 'finish');
  assert.equal(readerEdgeTarget({ edge: 'start', isLesson: true, prev: { file: '01.html' } }), null);
  assert.equal(readerEdgeTarget({ edge: 'sideways', isLesson: true, prev: next, next }), null);
});

test('edgeArrivalOffset pins the next lesson to the top and the previous to the bottom', () => {
  assert.equal(edgeArrivalOffset({ edge: 'start', scrollHeight: 4000, clientHeight: 800 }), 0);
  assert.equal(edgeArrivalOffset({ edge: 'end', scrollHeight: 4000, clientHeight: 800 }), 3200);
  assert.equal(
    edgeArrivalOffset({ edge: 'end', paged: true, scrollWidth: 5000, clientWidth: 700 }),
    4300,
  );
  assert.equal(
    edgeArrivalOffset({ edge: 'end', scrollHeight: 500, clientHeight: 800 }),
    0,
    'a lesson shorter than one screen clamps to zero',
  );
});

test('edgeInputGuard absorbs a continuing gesture and releases after quiet', () => {
  const guard = edgeInputGuard({ edge: 'end', now: 1000 });
  assert.equal(guard.edge, 'end');
  assert.equal(guard.quietMs, EDGE_SCROLL_QUIET_MS);
  assert.equal(edgeInputGuardActive(guard, 1000), true);
  assert.equal(edgeInputGuardActive(guard, 1000 + EDGE_SCROLL_QUIET_MS - 1), true);
  assert.equal(edgeInputGuardActive(guard, 1000 + EDGE_SCROLL_QUIET_MS), false);

  const held = holdEdgeInputGuard(guard, 1100);
  assert.equal(edgeInputGuardActive(held, 1200), true, 'continuing input extends the window');
  assert.equal(edgeInputGuardActive(held, 1100 + EDGE_SCROLL_QUIET_MS), false);
  assert.equal(holdEdgeInputGuard(null, 1200), null);
});

test('group filter helpers match tags and status across member courses', () => {
  const courses = [
    { id: 'c1', tags: ['投资', '入门'], total: 2, done: 2 },
    { id: 'c2', tags: ['债券'], total: 2, done: 0 },
  ];
  const group = { id: 'investing', courses: ['c1', 'c2'] };
  assert.deepEqual(
    groupCourseList(group, courses).map((course) => course.id),
    ['c1', 'c2'],
  );
  assert.equal(groupMatchesTag(group, courses, '债券'), true);
  assert.equal(groupMatchesTag(group, courses, '不存在'), false);
  assert.equal(groupMatchesTag(group, courses, ''), true);
  assert.equal(groupMatchesStatus(group, courses, 'all'), true);
  assert.equal(groupMatchesStatus(group, courses, 'reading'), true);
  assert.equal(groupMatchesStatus(group, courses, 'done'), false);
  assert.equal(groupMatchesStatus({ id: 'done', courses: ['c1'] }, courses, 'done'), true);
});

// --- resume target ----------------------------------------------------------

// Every entry into a course (shelf cover, series volume, related card, 继续读)
// asks this one function where to land, so "one click = the reader" cannot
// drift per surface.
test('resumeFile prefers the lesson last read in this course', () => {
  const course = {
    id: 'c',
    firstLesson: '01.html',
    lessons: [{ file: '01.html' }, { file: '02.html' }],
  };
  const lastRead = { c: { file: '02.html', kind: 'lessons', y: 800, at: 1 } };
  assert.equal(resumeFile(course, lastRead), '02.html');
  // A record without a kind is still a lesson record (older stores).
  assert.equal(resumeFile(course, { c: { file: '02.html' } }), '02.html');
});

test('resumeFile falls back to firstLesson, then the lesson array', () => {
  // Server summary: firstLesson, no lesson array.
  assert.equal(resumeFile({ id: 'c', firstLesson: '01.html', total: 2 }, {}), '01.html');
  // Detail payload without firstLesson: the list itself answers.
  assert.equal(resumeFile({ id: 'c', lessons: ['a.html', 'b.html'] }, {}), 'a.html');
  assert.equal(
    resumeFile({ id: 'c', lessons: [{ file: 'a.html' }, { file: 'b.html' }] }, null),
    'a.html',
  );
  // Static home list: plain file-name strings.
  assert.equal(resumeFile({ id: 'c', lessons: ['s1.html'] }, {}), 's1.html');
});

test('resumeFile drops a last-read file that is no longer in the course', () => {
  const course = { id: 'c', firstLesson: '01.html', lessons: ['01.html', '02.html'], total: 2 };
  // Deleted lesson: the record is stale, so the course opens at its first lesson.
  assert.equal(resumeFile(course, { c: { file: '99-gone.html', y: 500 } }), '01.html');
  // Every lesson removed: the record is stale and there is nowhere to land.
  assert.equal(resumeFile({ id: 'c', lessons: [], total: 0 }, { c: { file: '01.html' } }), null);
  // No lesson list to validate against (server summary): the record is trusted.
  assert.equal(resumeFile({ id: 'c', firstLesson: '01.html', total: 3 }, { c: { file: '02.html' } }), '02.html');
});

test('resumeFile returns null when there is nothing to read', () => {
  assert.equal(resumeFile({ id: 'c', lessons: [], firstLesson: null }, {}), null);
  assert.equal(resumeFile({ id: 'c' }, {}), null);
  assert.equal(resumeFile(null, {}), null);
  assert.equal(resumeFile(undefined, null), null);
  // Junk in storage must not become a link.
  assert.equal(resumeFile({ id: 'c', lessons: ['01.html'] }, { c: { file: 42 } }), '01.html');
  assert.equal(resumeFile({ id: 'c', lessons: ['01.html'] }, 'nope'), '01.html');
});

// --- resume position --------------------------------------------------------

test('resumeY reads the remembered offset for the same file only', () => {
  const lastRead = { c: { file: '02.html', y: 820, at: 1 } };
  assert.equal(resumeY(lastRead, 'c', '02.html'), 820);
  assert.equal(resumeY(lastRead, 'c', '01.html'), 0, 'another lesson starts at the top');
  assert.equal(resumeY(lastRead, 'other', '02.html'), 0);
  assert.equal(resumeY({ c: { file: '02.html', y: 0 } }, 'c', '02.html'), 0);
  assert.equal(resumeY({ c: { file: '02.html', y: 'x' } }, 'c', '02.html'), 0);
  assert.equal(resumeY({}, 'c', '02.html'), 0);
  assert.equal(resumeY(null, 'c', '02.html'), 0);
});

test('resumeY lets a stashed restore win over the stored position', () => {
  const lastRead = { c: { file: '02.html', y: 100 } };
  // The 继续阅读 card / theme reload stashes the exact offset it left at.
  assert.equal(resumeY(lastRead, 'c', '02.html', 640), 640);
  // A stashed 0 is a real position ("left at the top"), not a missing one.
  assert.equal(resumeY(lastRead, 'c', '02.html', 0), 0);
  // Nothing stashed (or an unusable stash) falls through to storage.
  assert.equal(resumeY(lastRead, 'c', '02.html', null), 100);
  assert.equal(resumeY(lastRead, 'c', '02.html', 'x'), 100);
});

// --- static progress quarantine ---------------------------------------------

function fakeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => {
      map.set(key, String(value));
    },
    dump: () => Object.fromEntries(map),
  };
}

test('valid local progress is returned untouched', () => {
  const data = { courses: { demo: { lessons: { '01.html': { status: 'done' } } } } };
  const storage = fakeStorage({ 'lc:progress': JSON.stringify(data) });
  const { progress, warning, readOnly } = loadLocalProgress(storage, 'lc:progress');
  assert.deepEqual(progress, data);
  assert.equal(warning, null);
  assert.equal(readOnly, false);
  assert.equal(storage.getItem(CORRUPT_PROGRESS_KEY), null);
});

test('corrupt local progress is copied aside before the store is reset', () => {
  const bad = '{"courses": {"demo": ';
  const storage = fakeStorage({ 'lc:progress': bad });
  const { progress, warning } = loadLocalProgress(storage, 'lc:progress');
  assert.deepEqual(progress, { courses: {} });
  assert.match(warning, /进度文件损坏/);
  assert.match(warning, new RegExp(CORRUPT_PROGRESS_KEY));
  // The bad bytes survive under the side key, and the live key is valid again.
  assert.equal(storage.getItem(CORRUPT_PROGRESS_KEY), bad);
  assert.deepEqual(JSON.parse(storage.getItem('lc:progress')), { courses: {} });

  // Second read sees a clean store and does NOT overwrite the saved backup.
  const again = loadLocalProgress(storage, 'lc:progress');
  assert.equal(again.warning, null);
  assert.deepEqual(again.progress, { courses: {} });
  assert.equal(storage.getItem(CORRUPT_PROGRESS_KEY), bad);
});

test('a structurally invalid local store (courses not an object) is quarantined too', () => {
  const bad = JSON.stringify({ courses: [] });
  const storage = fakeStorage({ 'lc:progress': bad });
  const { progress, warning } = loadLocalProgress(storage, 'lc:progress');
  assert.deepEqual(progress, { courses: {} });
  assert.match(warning, /进度文件损坏/);
  assert.equal(storage.getItem(CORRUPT_PROGRESS_KEY), bad);
});

test('an unwritable backup leaves the bad local store untouched and goes read-only', () => {
  const bad = '{oops';
  const writes = [];
  const storage = {
    getItem: () => bad,
    setItem: (key, value) => {
      writes.push(key);
      // Only the side-key backup fails; writing the live key would succeed.
      if (key === CORRUPT_PROGRESS_KEY) throw new Error('QuotaExceededError');
    },
  };
  const { progress, warning, readOnly } = loadLocalProgress(storage, 'lc:progress');
  assert.deepEqual(progress, { courses: {} });
  assert.match(warning, /无法备份/);
  assert.equal(readOnly, true);
  // The live key was never overwritten: nothing was destroyed.
  assert.deepEqual(writes, [CORRUPT_PROGRESS_KEY]);
  assert.equal(storage.getItem('lc:progress'), bad);
});

// --- static search-index retry gate -----------------------------------------

test('index loader retries automatically once, then waits for a manual retry', async () => {
  let calls = 0;
  const loader = createRetryLoader(async () => {
    calls += 1;
    throw new Error('HTTP 500');
  });

  await assert.rejects(loader.get(), /500/);
  assert.equal(calls, 1);
  // A different keyword would use the same loader; the retry is not keyed.
  await assert.rejects(loader.get(), /500/);
  assert.equal(calls, 2, 'second search retries once automatically');
  await assert.rejects(loader.get(), /500/);
  assert.equal(calls, 2, 'after a second consecutive failure, no more auto retries');
  await assert.rejects(loader.get({ manual: true }), /500/);
  assert.equal(calls, 3, 'the explicit retry button fetches again');
});

test('index loader caches success and resets the failure count', async () => {
  let calls = 0;
  let fail = true;
  const loader = createRetryLoader(async () => {
    calls += 1;
    if (fail) throw new Error('boom');
    return [{ text: 'hello' }];
  });

  await assert.rejects(loader.get(), /boom/);
  fail = false;
  assert.deepEqual(await loader.get(), [{ text: 'hello' }]);
  assert.equal(calls, 2);
  // Subsequent searches are served from the cache, not the network.
  assert.deepEqual(await loader.get(), [{ text: 'hello' }]);
  assert.equal(calls, 2);
});

// Engine fragments keep the lesson's own relative URLs; the reader rebases
// them so images load and in-lesson links stay inside the SPA.
test('resolveLessonUrl rebases relative URLs against the lesson file', () => {
  const base = 'http://h/files/photography/lessons/0001-exposure-triangle.html';
  assert.equal(
    resolveLessonUrl('../assets/img/opt/a-640.webp', base),
    'http://h/files/photography/assets/img/opt/a-640.webp',
  );
  assert.equal(
    resolveLessonUrl('../reference/0003-glossary.html', base),
    'http://h/files/photography/reference/0003-glossary.html',
  );
  assert.equal(resolveLessonUrl('0002-aperture.html', base), 'http://h/files/photography/lessons/0002-aperture.html');
  assert.equal(resolveLessonUrl('/files/photography/assets/x.md', base), 'http://h/files/photography/assets/x.md');
});

test('resolveLessonUrl leaves anchors, schemes and protocol-relative URLs alone', () => {
  const base = 'http://h/files/photography/lessons/0001.html';
  for (const value of ['#sm-walker', 'https://example.com/a', 'mailto:a@b.c', '//cdn.example.com/x.png', 'data:image/png;base64,AA']) {
    assert.equal(resolveLessonUrl(value, base), value, value);
  }
  assert.equal(resolveLessonUrl('', base), '');
});

test('resolveLessonSrcset rebases every candidate and keeps descriptors', () => {
  const base = 'http://h/files/photography/lessons/0001.html';
  assert.equal(
    resolveLessonSrcset('../assets/img/a-640.webp 640w, ../assets/img/a-1000.webp 1000w', base),
    'http://h/files/photography/assets/img/a-640.webp 640w, http://h/files/photography/assets/img/a-1000.webp 1000w',
  );
  assert.equal(resolveLessonSrcset('../assets/img/a.webp', base), 'http://h/files/photography/assets/img/a.webp');
});

test('concurrent index loads share one request', async () => {
  let calls = 0;
  const loader = createRetryLoader(async () => {
    calls += 1;
    return ['x'];
  });
  const [a, b] = await Promise.all([loader.get(), loader.get()]);
  assert.deepEqual(a, ['x']);
  assert.deepEqual(b, ['x']);
  assert.equal(calls, 1);
});
