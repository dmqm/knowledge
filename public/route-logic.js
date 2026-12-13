// Pure navigation/URL helpers shared by the portal (public/app.js) and the
// node:test suite. No DOM access here on purpose — this module is imported by
// the browser (as `/assets/route-logic.js`) and by `node --test`.
//
// Two invariants live here so they can be tested and can never drift:
//   - the parent hash is the single navigation source, so every route is built
//     by `readerHash()` and read back by `routeFromFilePath()`;
//   - a path segment is percent-encoded exactly once: the scanner already
//     encodes index urls, and encoding them a second time turned `a b.html`
//     into `a%2520b.html` (a 404).

const READER_KINDS = new Set(['lessons', 'reference', 'learning-records']);

// Decode one path segment, tolerating a stray `%` (a real file name may
// contain one).
export function decodeSegment(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

// Encode one path segment exactly once, whatever it contains: spaces, CJK,
// `#`, `&`, `%`.
export function encodeSegment(value) {
  return encodeURIComponent(String(value));
}

// `/files/<course>/<kind>/<file>` → { courseId, kind, file }. Accepts a
// static-build prefix (`/repo/files/...`) too. Returns null for anything else,
// so an iframe that lands on an unrelated page never hijacks the parent route.
export function routeFromFilePath(pathname) {
  const parts = String(pathname || '')
    .split('/')
    .filter(Boolean);
  if (parts.length < 4) return null;
  const file = parts[parts.length - 1];
  const kind = parts[parts.length - 2];
  const courseId = parts[parts.length - 3];
  const base = parts[parts.length - 4];
  if (base !== 'files' || !READER_KINDS.has(kind) || !courseId || !file) return null;
  return { courseId: decodeSegment(courseId), kind, file: decodeSegment(file) };
}

// The one way to build a reader hash. Search results, the iframe sync and the
// prev/next buttons all go through it, so they cannot disagree.
export function readerHash(courseId, kind, file) {
  return `#/read/${encodeSegment(courseId)}/${kind}/${encodeSegment(file)}`;
}

// Where the reader's ‹ 返回 button goes. This is decided when a render *enters*
// the reader: arriving from a course page keeps the user on that course page
// (the only door back to mission / reference / records), while the shelf, a
// search result or a fresh deep link all return to the shelf. Hopping between
// lessons does not change it, so "next, next, back" lands on the shelf — never
// on the previous lesson.
export function readerReturnHash(fromPath) {
  const match = String(fromPath || '').match(/^\/c\/([^/]+)\/?$/);
  return match && match[1] ? `#/c/${match[1]}` : '#/';
}

// Search-index urls are already encoded by the scanner. Parse them without
// encoding again (double-encoding broke names with spaces/CJK).
export function routeFromIndexUrl(url) {
  return routeFromFilePath(url);
}

export function sameRoute(a, b) {
  return (
    !!a && !!b && a.courseId === b.courseId && a.kind === b.kind && a.file === b.file
  );
}

// New-format fragments are injected into the reader page, so their relative
// `href`/`src`/`srcset` no longer resolve against the lesson document the way
// they did inside the legacy iframe. Rebase them against the lesson's own URL
// before insertion. Pure (no DOM) so both callers and tests share one rule.
//
// Left untouched: `#anchor`/`#<svg id>` references, absolute URLs and
// protocol-relative ones, `mailto:`/`tel:` and other schemes (the sanitizer
// already dropped `javascript:`).
export function resolveLessonUrl(value, base) {
  const raw = String(value ?? '').trim();
  if (!raw || raw.startsWith('#')) return value;
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw)) return value;
  try {
    return new URL(raw, base).href;
  } catch {
    return value;
  }
}

// `srcset` is a comma-separated list of `url [descriptor]`. Rebase each URL and
// keep its descriptor verbatim (width/density candidates must not collapse).
export function resolveLessonSrcset(value, base) {
  return String(value ?? '')
    .split(',')
    .map((part) => {
      const match = part.trim().match(/^(\S+)(\s+.+)?$/);
      if (!match) return part.trim();
      return resolveLessonUrl(match[1], base) + (match[2] ? ' ' + match[2].trim() : '');
    })
    .filter(Boolean)
    .join(', ');
}

// done/total for a lesson list. Shared by the course hero, the home cards and
// the tests. Lessons may be objects ({ file }) or plain file names (static
// home list).
export function courseStats(lessons, progress) {
  const list = Array.isArray(lessons) ? lessons : [];
  let done = 0;
  for (const lesson of list) {
    const file = typeof lesson === 'string' ? lesson : lesson && lesson.file;
    if (file && progress && progress[file] && progress[file].status === 'done') done += 1;
  }
  const total = list.length;
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

// ------------------------------------------------------- resume target ----
// Where does "open this course" land? The shelf, the series strip and the
// related-course cards all build their href from here, so a click is one step
// into the reader and cannot disagree with the 继续阅读 card.
//
// Order: the lesson last read in this course (if it still exists) → the
// course's first lesson (`firstLesson`, published by the scanner so the server
// list — which carries no lesson array — works too) → the first entry of a
// lesson list that did come along → null (nothing to read yet).
//
// Server summaries have no `lessons` array: there the remembered file cannot be
// validated, only rejected when the course is known to be empty. An empty known
// list means every lesson was removed, so the record is stale.
function lessonFileNames(lessons) {
  const list = Array.isArray(lessons) ? lessons : [];
  const files = [];
  for (const lesson of list) {
    const file = typeof lesson === 'string' ? lesson : lesson && lesson.file;
    if (typeof file === 'string' && file) files.push(file);
  }
  return files;
}

export function resumeFile(course, lastRead) {
  if (!course || typeof course !== 'object') return null;
  const files = lessonFileNames(course.lessons);
  const rec =
    lastRead && typeof lastRead === 'object' && typeof course.id === 'string'
      ? lastRead[course.id]
      : null;
  const remembered =
    rec && typeof rec === 'object' && typeof rec.file === 'string' && rec.file
      ? rec.file
      : '';
  const emptyCourse = files.length === 0 && Number(course.total) === 0;
  if (remembered && !emptyCourse) {
    if (files.length === 0 || files.includes(remembered)) return remembered;
  }
  const first =
    typeof course.firstLesson === 'string' && course.firstLesson ? course.firstLesson : null;
  return first || files[0] || null;
}

// The scroll offset the reader should open at. A stashed restore (theme reload,
// the 继续阅读 card) wins; otherwise the course's own last-read record, but only
// for the same file. Anything unusable is 0 = top of the lesson. Entering never
// writes this back (app.js only saves after a real scroll or on the way out), so
// a zero here can never overwrite a real position.
export function resumeY(lastRead, courseId, file, stashedY = null) {
  const stashed = Number(stashedY);
  // A stashed position is authoritative, 0 included: "left at the top" is a
  // real position, not a missing one.
  if (stashedY != null && stashedY !== '' && Number.isFinite(stashed)) {
    return Math.max(0, stashed);
  }
  const rec =
    lastRead && typeof lastRead === 'object' && typeof courseId === 'string'
      ? lastRead[courseId]
      : null;
  if (!rec || rec.file !== file) return 0;
  const y = Number(rec.y);
  return Number.isFinite(y) && y > 0 ? y : 0;
}

// ------------------------------------------------------------- bookshelf ----
// Reading-list state, ordering and streak live here (not in app.js) so the
// browser and `node --test` share one implementation. Inputs are plain data:
// course summaries (server or static) and the `lc:last-read` map.

// Reader typography/page preferences, version 2. One JSON object under
// `lc:reader-prefs`:
//   { v: 2, fontStep: 0|1|2|3, lineHeight: null|1.6|1.8|2.0,
//     measure: null|620|720|840, paper: 'auto'|'warm'|'sepia'|'dark',
//     pageMode: 'scroll'|'paged' }
// `null` means "engine default" (18px / 1.8 / 720px). Builds before v2 wrote
// `{ scale, lineHeight, measure }` with no `v`; those are migrated to the
// nearest tier on first read. Out-of-set values fall back per field and this
// function never throws, so corrupt storage can only cost the user their tweaks.
const FONT_STEPS = [0, 1, 2, 3]; // 16 / 18 / 20 / 22 px, default step 1
const LINE_HEIGHTS = [null, 1.6, 1.8, 2.0];
const MEASURES = [null, 620, 720, 840];
const PAPERS = ['auto', 'warm', 'sepia', 'dark'];
const PAGE_MODES = ['scroll', 'paged'];
const DEFAULT_READER_PREFS = Object.freeze({
  v: 2,
  fontStep: 1,
  lineHeight: null,
  measure: null,
  paper: 'auto',
  pageMode: 'scroll',
});

// v1 zoom tiers → v2 font steps (0.85→16px, 1→18px, 1.15→20px, 1.3→22px).
const V1_SCALE_TO_STEP = new Map([
  [0.85, 0],
  [1, 1],
  [1.15, 2],
  [1.3, 3],
]);
const V1_LINE_HEIGHTS = [null, 1.7, 1.9, 2.1];
const V1_MEASURES = [null, 640, 760, 880];

function defaultReaderPrefs() {
  return { ...DEFAULT_READER_PREFS };
}

// Nearest tier, ties resolved upward (design: 1.7 → 1.8, and 760 → 720).
function nearestTier(value, tiers) {
  let best = tiers[0];
  let bestDist = Infinity;
  for (const tier of tiers) {
    // Quantize: 1.9-1.8 and 2.0-1.9 differ in the last float bit, and a tie
    // must go upward on purpose (1.7→1.8), not by accident of rounding.
    const dist = Math.round(Math.abs(value - tier) * 1000) / 1000;
    if (dist <= bestDist) {
      best = tier;
      bestDist = dist;
    }
  }
  return best;
}

function finiteOrNull(value) {
  if (value == null || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

// v1 record: { scale, lineHeight, measure } with the old allowed sets. Values
// outside those sets were already "invalid" in v1, so they fall back instead of
// being snapped to a tier the user never chose.
function migrateReaderPrefsV1(record) {
  const prefs = defaultReaderPrefs();
  const scale = Number(record.scale);
  if (V1_SCALE_TO_STEP.has(scale)) prefs.fontStep = V1_SCALE_TO_STEP.get(scale);
  const lineHeight = finiteOrNull(record.lineHeight);
  if (V1_LINE_HEIGHTS.includes(lineHeight) && lineHeight != null) {
    prefs.lineHeight = nearestTier(lineHeight, [1.6, 1.8, 2.0]);
  }
  const measure = finiteOrNull(record.measure);
  if (V1_MEASURES.includes(measure) && measure != null) {
    prefs.measure = nearestTier(measure, [620, 720, 840]);
  }
  return prefs;
}

function clampReaderPrefsV2(record) {
  const prefs = defaultReaderPrefs();
  const fontStep = Number(record.fontStep);
  if (FONT_STEPS.includes(fontStep)) prefs.fontStep = fontStep;
  const lineHeight = finiteOrNull(record.lineHeight);
  if (lineHeight != null && LINE_HEIGHTS.includes(lineHeight)) prefs.lineHeight = lineHeight;
  const measure = finiteOrNull(record.measure);
  if (measure != null && MEASURES.includes(measure)) prefs.measure = measure;
  if (typeof record.paper === 'string' && PAPERS.includes(record.paper)) prefs.paper = record.paper;
  if (typeof record.pageMode === 'string' && PAGE_MODES.includes(record.pageMode)) {
    prefs.pageMode = record.pageMode;
  }
  return prefs;
}

// reading / unread / done, derived from progress only. Server summaries carry
// done/total; a course detail carries `lessons` (objects) and needs `progress`.
export function shelfStatus(course, progress) {
  if (!course) return 'unread';
  let total = Number(course.total);
  let done = Number(course.done);
  if (!Number.isFinite(total) || !Number.isFinite(done)) {
    const stats = courseStats(course.lessons, progress || {});
    total = stats.total;
    done = stats.done;
  }
  if (total > 0 && done >= total) return 'done';
  if (done > 0) return 'reading';
  return 'unread';
}

// Recently opened courses first (last-read `at` desc), everything else by
// mtime desc. Returns a new array; ties keep the input order (stable sort).
export function sortShelf(courses, lastRead) {
  const list = Array.isArray(courses) ? courses.slice() : [];
  const recs = lastRead && typeof lastRead === 'object' ? lastRead : {};
  const atOf = (course) => {
    const rec = course ? recs[course.id] : null;
    const at = rec && Number(rec.at);
    return Number.isFinite(at) ? at : null;
  };
  return list.sort((a, b) => {
    const atA = atOf(a);
    const atB = atOf(b);
    if (atA !== null && atB !== null) return atB - atA;
    if (atA !== null) return -1;
    if (atB !== null) return 1;
    return (Number(b && b.mtime) || 0) - (Number(a && a.mtime) || 0);
  });
}

// Local calendar day, not UTC: a lesson read at 23:30 local counts for that
// day everywhere the reader lives. Noon anchors keep setDate() off DST edges.
function localDayKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function dayKeyOf(timestamp) {
  const value = Number(timestamp);
  if (!Number.isFinite(value)) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : localDayKey(date);
}

// Consecutive reading days ending today (or yesterday, so the count does not
// collapse before the first lesson of the day). Deduped by local date string.
export function computeStreak(lastRead, now = Date.now()) {
  const keys = new Set();
  if (lastRead && typeof lastRead === 'object') {
    for (const rec of Object.values(lastRead)) {
      if (!rec || typeof rec !== 'object') continue;
      const key = dayKeyOf(rec.at);
      if (key) keys.add(key);
    }
  }
  if (!keys.size) return 0;
  const nowDate = new Date(now);
  if (Number.isNaN(nowDate.getTime())) return 0;
  const cursor = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate(), 12);
  if (!keys.has(localDayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  if (!keys.has(localDayKey(cursor))) return 0;
  let streak = 0;
  while (keys.has(localDayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

// Reader typography prefs. Accepts anything the store can return: a JSON
// string, a plain number/string (the older bare scale), or an object. Returns a
// fully populated v2 object — a v1 record (no `v`) is migrated, never rejected.
export function resolveReaderPrefs(stored) {
  let value = stored;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return defaultReaderPrefs();
    try {
      value = JSON.parse(trimmed);
    } catch {
      value = trimmed; // not JSON — keep it for the numeric-scale branch
    }
  }
  if (typeof value === 'number') {
    const prefs = defaultReaderPrefs();
    if (V1_SCALE_TO_STEP.has(value)) prefs.fontStep = V1_SCALE_TO_STEP.get(value);
    return prefs;
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return defaultReaderPrefs();
  // An explicit `v` other than 2 is a shape this build does not know; defaults
  // beat guessing at a future schema.
  if (value.v != null && Number(value.v) !== 2) return defaultReaderPrefs();
  if (value.v == null) return migrateReaderPrefsV1(value);
  return clampReaderPrefsV2(value);
}

// ------------------------------------------------------------ static store ----
// Browser-local progress lives in localStorage under `lc:progress`. A corrupt
// value used to be dropped silently, so the user's history vanished with no
// trace. Now the bad bytes are copied to a side key before the store is reset,
// and the caller gets a warning it can show once.

export const CORRUPT_PROGRESS_KEY = '__lc_progress_corrupt';

function emptyLocalProgress() {
  return { courses: {} };
}

function isProgressShape(value) {
  return (
    !!value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    !!value.courses &&
    typeof value.courses === 'object' &&
    !Array.isArray(value.courses)
  );
}

export function loadLocalProgress(storage, key = 'lc:progress') {
  let raw = null;
  try {
    raw = storage.getItem(key);
  } catch {
    // Storage disabled — fall back to an in-memory empty store, no warning.
    return { progress: emptyLocalProgress(), warning: null, readOnly: false };
  }
  if (raw == null) return { progress: emptyLocalProgress(), warning: null, readOnly: false };

  let parsed = null;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = null;
  }
  if (isProgressShape(parsed)) return { progress: parsed, warning: null, readOnly: false };

  // Keep the bad value before touching the live key. If even that write fails
  // the live key is left exactly as it was (read-only for this session)
  // instead of being reset with nothing to recover it from.
  let backedUp = false;
  try {
    storage.setItem(CORRUPT_PROGRESS_KEY, raw);
    backedUp = true;
  } catch {
    backedUp = false;
  }
  const progress = emptyLocalProgress();
  if (backedUp) {
    try {
      storage.setItem(key, JSON.stringify(progress));
    } catch {
      // Can't reset; the next read quarantines again (backup stays intact).
    }
  }
  const warning = backedUp
    ? `进度文件损坏，已备份为 ${CORRUPT_PROGRESS_KEY}，当前为空白进度`
    : `进度文件损坏，无法备份（浏览器存储不可写），已切换为只读，当前为空白进度`;
  return { progress, warning, readOnly: !backedUp };
}

// --------------------------------------------------------------- retrying ----
// A failed static search-index fetch used to be cached until a page reload.
// Now the first failure arms exactly one automatic retry (the next search,
// whatever the keyword), and further searches are refused until the user taps
// the explicit retry button. No timers, no polling: attempts only happen on a
// search or a manual retry.
export function createRetryLoader(load, { maxAutoAttempts = 2 } = {}) {
  let cache;
  let hasCache = false;
  let pending = null;
  let attempts = 0; // consecutive automatic attempts since the last success
  let lastError = null;

  function get({ manual = false } = {}) {
    if (hasCache) return Promise.resolve(cache);
    if (pending) return pending;
    if (!manual && lastError && attempts >= maxAutoAttempts) {
      return Promise.reject(lastError);
    }
    if (manual) attempts = 0;
    attempts += 1;
    pending = (async () => {
      try {
        const value = await load();
        cache = value;
        hasCache = true;
        attempts = 0;
        lastError = null;
        return value;
      } catch (err) {
        lastError = err;
        throw err;
      } finally {
        pending = null;
      }
    })();
    return pending;
  }

  return { get };
}
