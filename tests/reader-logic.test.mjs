// Bookshelf, streak and reader-preference logic. Pure functions shared by the
// portal and the test suite — no DOM, no network.
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  computeStreak,
  resolveReaderPrefs,
  shelfStatus,
  sortShelf,
} from '../public/route-logic.js';

// --- shelf status ------------------------------------------------------------

test('shelfStatus reads done/total from a server summary', () => {
  assert.equal(shelfStatus({ total: 10, done: 0 }, {}), 'unread');
  assert.equal(shelfStatus({ total: 10, done: 3 }, {}), 'reading');
  assert.equal(shelfStatus({ total: 10, done: 10 }, {}), 'done');
  // A course with no lessons has no reading state yet.
  assert.equal(shelfStatus({ total: 0, done: 0 }, {}), 'unread');
});

test('shelfStatus derives done/total from a static lesson list', () => {
  const progress = {
    '01.html': { status: 'done' },
    '02.html': { status: 'done' },
  };
  const course = { lessons: ['01.html', '02.html', '03.html'] };
  assert.equal(shelfStatus(course, {}), 'unread');
  assert.equal(shelfStatus(course, { '01.html': { status: 'done' } }), 'reading');
  assert.equal(shelfStatus(course, progress), 'reading');
  assert.equal(
    shelfStatus(course, {
      ...progress,
      '03.html': { status: 'done' },
    }),
    'done',
  );
  // Object lesson entries work too (course detail payload).
  assert.equal(
    shelfStatus({ lessons: [{ file: 'a.html' }, { file: 'b.html' }] }, { 'a.html': { status: 'done' } }),
    'reading',
  );
  assert.equal(shelfStatus({ lessons: [] }, {}), 'unread');
  assert.equal(shelfStatus(null, {}), 'unread');
});

test('shelfStatus ignores non-done statuses', () => {
  assert.equal(
    shelfStatus({ total: 2, done: 0 }, { 'a.html': { status: 'reading' } }),
    'unread',
  );
});

// --- shelf order -------------------------------------------------------------

test('sortShelf puts recently read courses first, then mtime desc', () => {
  const courses = [
    { id: 'old', mtime: 100 },
    { id: 'new', mtime: 300 },
    { id: 'read-a', mtime: 1 },
    { id: 'read-b', mtime: 2 },
    { id: 'mid', mtime: 200 },
  ];
  const lastRead = {
    'read-a': { at: 1000 },
    'read-b': { at: 5000 },
  };
  const sorted = sortShelf(courses, lastRead);
  assert.deepEqual(
    sorted.map((c) => c.id),
    ['read-b', 'read-a', 'new', 'mid', 'old'],
  );
  // Pure: the input order is untouched.
  assert.deepEqual(
    courses.map((c) => c.id),
    ['old', 'new', 'read-a', 'read-b', 'mid'],
  );
});

test('sortShelf tolerates missing data and keeps ties stable', () => {
  assert.deepEqual(sortShelf(undefined, null), []);
  const courses = [{ id: 'a', mtime: 0 }, { id: 'b' }, { id: 'c', mtime: 0 }];
  assert.deepEqual(
    sortShelf(courses, { a: null }).map((c) => c.id),
    ['a', 'b', 'c'],
  );
});

// --- streak ------------------------------------------------------------------

function at(y, m, d, h = 12) {
  return new Date(y, m - 1, d, h, 0, 0).getTime();
}

test('computeStreak counts consecutive days ending today', () => {
  const now = at(2026, 12, 11);
  const lastRead = {
    a: { at: at(2026, 12, 9) },
    b: { at: at(2026, 12, 10) },
    c: { at: at(2026, 12, 11) },
  };
  assert.equal(computeStreak(lastRead, now), 3);
});

test('computeStreak crosses month boundaries', () => {
  const now = at(2026, 2, 1);
  const lastRead = {
    a: { at: at(2026, 1, 30) },
    b: { at: at(2026, 1, 31) },
    c: { at: at(2026, 2, 1) },
  };
  assert.equal(computeStreak(lastRead, now), 3);
});

test('computeStreak still counts a streak ending yesterday', () => {
  const now = at(2026, 12, 11);
  const lastRead = {
    a: { at: at(2026, 12, 9) },
    b: { at: at(2026, 12, 10) },
  };
  assert.equal(computeStreak(lastRead, now), 2);
});

test('computeStreak stops at a gap and ignores duplicate days', () => {
  const now = at(2026, 12, 11);
  const lastRead = {
    a: { at: at(2026, 12, 8) },
    b: { at: at(2026, 12, 10, 8) },
    c: { at: at(2026, 12, 10, 21) }, // same local day as b
    d: { at: at(2026, 12, 11) },
  };
  assert.equal(computeStreak(lastRead, now), 2);
});

test('computeStreak is 0 without records or with stale records', () => {
  const now = at(2026, 12, 11);
  assert.equal(computeStreak({}, now), 0);
  assert.equal(computeStreak(null, now), 0);
  assert.equal(computeStreak({ a: { at: at(2026, 12, 8) } }, now), 0);
  assert.equal(computeStreak({ a: { at: 'nope' } }, now), 0);
  assert.equal(computeStreak({ a: { at: at(2026, 11, 30) } }, now), 0);
});

// --- reader prefs ------------------------------------------------------------

// --- reader prefs (v2) -------------------------------------------------------

const DEFAULT_PREFS = {
  v: 2,
  fontStep: 1,
  lineHeight: null,
  measure: null,
  paper: 'auto',
  pageMode: 'scroll',
};

test('resolveReaderPrefs keeps every allowed v2 value', () => {
  assert.deepEqual(
    resolveReaderPrefs({
      v: 2,
      fontStep: 3,
      lineHeight: 2,
      measure: 840,
      paper: 'sepia',
      pageMode: 'paged',
    }),
    {
      v: 2,
      fontStep: 3,
      lineHeight: 2,
      measure: 840,
      paper: 'sepia',
      pageMode: 'paged',
    },
  );
  assert.deepEqual(
    resolveReaderPrefs({
      v: 2,
      fontStep: 0,
      lineHeight: 1.6,
      measure: 620,
      paper: 'dark',
      pageMode: 'scroll',
    }),
    {
      v: 2,
      fontStep: 0,
      lineHeight: 1.6,
      measure: 620,
      paper: 'dark',
      pageMode: 'scroll',
    },
  );
});

test('resolveReaderPrefs falls back per field on invalid v2 values', () => {
  assert.deepEqual(
    resolveReaderPrefs({
      v: 2,
      fontStep: 9,
      lineHeight: 1.2,
      measure: 500,
      paper: 'pink',
      pageMode: 'flip',
    }),
    DEFAULT_PREFS,
  );
  assert.deepEqual(resolveReaderPrefs({ v: 2, fontStep: 2 }), {
    ...DEFAULT_PREFS,
    fontStep: 2,
  });
  // A future schema is not guessed at.
  assert.deepEqual(resolveReaderPrefs({ v: 3, fontStep: 3 }), DEFAULT_PREFS);
});

test('resolveReaderPrefs handles missing or garbage input', () => {
  assert.deepEqual(resolveReaderPrefs(undefined), DEFAULT_PREFS);
  assert.deepEqual(resolveReaderPrefs(null), DEFAULT_PREFS);
  assert.deepEqual(resolveReaderPrefs(''), DEFAULT_PREFS);
  assert.deepEqual(resolveReaderPrefs('not json'), DEFAULT_PREFS);
  assert.deepEqual(resolveReaderPrefs([]), DEFAULT_PREFS);
  assert.deepEqual(resolveReaderPrefs('"1.3"'), DEFAULT_PREFS);
  assert.deepEqual(resolveReaderPrefs({ v: 2, pageMode: null }), DEFAULT_PREFS);
});

test('resolveReaderPrefs migrates a v1 record to the nearest v2 tiers', () => {
  assert.deepEqual(resolveReaderPrefs({ scale: 1.15, lineHeight: 1.9, measure: 760 }), {
    ...DEFAULT_PREFS,
    fontStep: 2,
    lineHeight: 2,
    measure: 720,
  });
  assert.deepEqual(resolveReaderPrefs({ scale: 0.85, lineHeight: 2.1, measure: 880 }), {
    ...DEFAULT_PREFS,
    fontStep: 0,
    lineHeight: 2,
    measure: 840,
  });
  // 1.7 ties 1.6/1.8; design resolves the tie upward.
  assert.deepEqual(resolveReaderPrefs({ scale: 1.3, lineHeight: 1.7, measure: 640 }), {
    ...DEFAULT_PREFS,
    fontStep: 3,
    lineHeight: 1.8,
    measure: 620,
  });
  // v1 defaults survive as v2 defaults.
  assert.deepEqual(resolveReaderPrefs({ scale: 1 }), DEFAULT_PREFS);
  // Values outside the v1 sets were invalid there too — fall back, don't snap.
  assert.deepEqual(resolveReaderPrefs({ scale: 2, lineHeight: 1.2, measure: 500 }), DEFAULT_PREFS);
});

test('resolveReaderPrefs migrates the legacy bare font scale', () => {
  assert.deepEqual(resolveReaderPrefs(1.15), { ...DEFAULT_PREFS, fontStep: 2 });
  assert.deepEqual(resolveReaderPrefs(1.3), { ...DEFAULT_PREFS, fontStep: 3 });
  assert.deepEqual(resolveReaderPrefs(2), DEFAULT_PREFS);
  // The old key stored a string; accept it as well.
  assert.deepEqual(resolveReaderPrefs('0.85'), { ...DEFAULT_PREFS, fontStep: 0 });
  assert.deepEqual(resolveReaderPrefs('{"scale":1.3,"measure":880}'), {
    ...DEFAULT_PREFS,
    fontStep: 3,
    measure: 840,
  });
});
