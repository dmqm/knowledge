// Shiye front-end. A small hash-routed single-page app, no deps.
//
// It runs in two modes, picked by `window.__LC_STATIC__` (set by the generated
// `assets/config.js` in a static export):
//   - server mode (default): talks to server.mjs's JSON API — full read/write.
//   - static mode: reads pre-built JSON under `api/`, keeps progress in
//     localStorage, and hides the write actions. Used for the GitHub Pages
//     build, which is read-only.

import {
  computeStreak,
  courseStats,
  createRetryLoader,
  decodeSegment,
  edgeArrivalOffset,
  edgeInputGuard,
  edgeInputGuardActive,
  encodeSegment,
  groupCourseList,
  groupHash,
  groupLessonNav,
  groupMatchesStatus,
  groupMatchesTag,
  groupResumeTarget,
  groupStats,
  holdEdgeInputGuard,
  loadLocalProgress,
  readerEdgeTarget,
  readerHash,
  readerReturnHash,
  resumeFile,
  resumeY,
  resolveLessonSrcset,
  resolveLessonUrl,
  resolveReaderPrefs,
  routeFromFilePath,
  routeFromIndexUrl,
  sameRoute,
  shelfStatus,
  sortShelf,
} from './route-logic.js';
// The one content contract: format marker, validator and the sanitizer that
// shares its vocabulary. Node (scan/export) imports the same file, so a
// fragment can never be "valid on the server, unsafe in the reader".
import {
  detectLessonFormat,
  LESSON_FORMAT,
  sanitizeLessonFragment,
  validateLessonFragment,
} from './content-contract.js';
// 图示窄屏下限：按 viewBox 与最小字号算 min-width，figure 负责横向滚动。
// 纯函数，node --test 也 import 同一份。
import { figureFloorWidth } from './figure-scale.js';
// 封面遮罩：课程目录里的 cover.svg 只画白色，颜色由分组色在 CSS 里染上去。
// URL 构造与标记生成放在纯模块里，node --test 也 import 同一份。
import { coverArtHTML, hasCover } from './cover-art.js';

const STATIC = typeof window !== 'undefined' && window.__LC_STATIC__ === true;
const PROGRESS_KEY = 'lc:progress';
// Last-read position per course, for the "继续阅读" strip (both modes).
const LASTREAD_KEY = 'lc:last-read';
// Reader typography/page preferences, v2 (see resolveReaderPrefs): font step,
// line height, reading width, paper and page mode in one object. v1 stores
// ({ scale, lineHeight, measure }) are migrated and written back as v2 on the
// first read, so the two shapes can never disagree later. Builds before v1
// stored a bare scale under `lc:font-scale`; that key is still honoured once.
const PREFS_KEY = 'lc:reader-prefs';
const LEGACY_FONTSCALE_KEY = 'lc:font-scale';

const app = document.getElementById('app');
const topbar = document.getElementById('topbar');
const toastEl = document.getElementById('toast');

const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]),
  );

const state = {
  courses: [],
  groups: [],
  course: null,
  group: null,
  progress: {},
  progressWarning: null,
};
const groupDetailCache = new Map();

// Catalogue icon for the reading bar: a stacked list, the same shape the
// course page uses for its lesson rows.
const LIST_ICON =
  '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" ' +
  'stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
  '<path d="M8.5 6.5h11M8.5 12h11M8.5 17.5h11M4.6 6.5h.01M4.6 12h.01M4.6 17.5h.01"/></svg>';

// "课程信息" icon: an info disc. The course page carries mission, reference,
// learning records and series navigation, so the reader needs a door to it —
// a glyph instead of a third text label keeps the phone bar from overflowing.
const INFO_ICON =
  '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" ' +
  'stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
  '<circle cx="12" cy="12" r="8.4"/><path d="M12 11.2v5"/><path d="M12 7.9h.01"/></svg>';


// Home filters (all reset every time the home page is opened): category chip,
// bookshelf tab and tag chip. Kept in memory only — no route, so static builds
// and shared links need no extra handling.
let homeFilter = null;
let homeShelf = 'all';
let homeTag = null;
// Tags are a second-level filter: the row stays folded until the reader asks
// for it, unless a tag is already active (then it must stay on screen).
let homeTagsOpen = false;
// The shelf's primary unit is now one book; the omnibus (course group) view
// stays one tap away. The choice is remembered per browser.
const SHELF_VIEW_KEY = 'lc:shelf-view';
const BOOK_PAGE = 60;
let homeBookLimit = BOOK_PAGE;
function readShelfView() {
  try {
    return localStorage.getItem(SHELF_VIEW_KEY) === 'groups' ? 'groups' : 'books';
  } catch {
    return 'books';
  }
}
function writeShelfView(view) {
  try {
    localStorage.setItem(SHELF_VIEW_KEY, view);
  } catch {
    // storage disabled — the view still switches for this session
  }
}
let homeView = readShelfView();

// Arrow-key handler for the reader; swapped on every render so it can't pile up.
let readerKeys = null;

// ------------------------------------------------------------ data source ----
// Every read/write the app needs goes through these, so the two modes stay
// honest and the rendering code below never has to know which one is active.

async function api(path, opts = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });
  if (res.status === 401) {
    location.href = '/login';
    throw new Error('unauthorized');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

async function fetchJson(path) {
  // Static builds are republished on every push; GitHub Pages caches JSON for
  // several minutes, so always bypass the HTTP cache to pick up new courses.
  const res = await fetch(path, { headers: { Accept: 'application/json' }, cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// --- progress (browser-local in static mode) ---------------------------------

let localProgressReadOnly = false;

function readLocalProgress() {
  // A corrupt value is copied to `__lc_progress_corrupt` and the store reset
  // before returning; the warning is kept on `state` so the home page can show
  // it once even though later reads see a clean (empty) store. When the backup
  // itself failed the store stays untouched and writes are refused.
  const { progress, warning, readOnly } = loadLocalProgress(localStorage, PROGRESS_KEY);
  if (warning) state.progressWarning = warning;
  localProgressReadOnly = !!readOnly;
  return progress;
}

function localLessons(courseId) {
  return (readLocalProgress().courses[courseId] || {}).lessons || {};
}

function writeLocalLesson(courseId, file, status) {
  const all = readLocalProgress();
  if (localProgressReadOnly) {
    throw new Error('进度文件损坏且无法备份，已切换为只读');
  }
  const course = all.courses[courseId] || (all.courses[courseId] = { lessons: {} });
  if (!course.lessons) course.lessons = {};
  if (status === 'none') delete course.lessons[file];
  else course.lessons[file] = { status, updatedAt: Date.now() };
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(all));
  } catch {
    // storage full / disabled — progress simply won't persist
  }
  return course.lessons;
}

// --- last-read (feeds the 继续阅读 strip; browser-local in both modes) -------

// The reader registers itself here so the final scroll position can be forced
// to disk on the way out (hash change / pagehide / tab hidden) instead of being
// dropped by the throttle. `activeReaderY` returns the live vertical offset:
// the engine container in the reflow pipeline, the iframe window in legacy.
let activeReader = null;
let activeReaderY = null;
// Edge overscroll navigation is locked briefly after a jump so a continuing
// swipe/wheel gesture cannot skip through two lessons before the new reader
// has even painted.
let edgeNavLockUntil = 0;
const OPEN_AT_END = Number.MAX_SAFE_INTEGER;
// Set only by an overscroll jump, consumed by the matching reader render. The
// arrival shield uses it to absorb the tail of the gesture that caused the
// jump instead of letting it scroll the freshly mounted lesson.
let pendingEdgeArrival = null;

function takeEdgeArrival(courseId, file) {
  const arrival = pendingEdgeArrival;
  pendingEdgeArrival = null;
  if (!arrival || arrival.courseId !== courseId || arrival.file !== file) return null;
  return arrival.edge;
}

// Write the live position, then drop both references. The order matters: the
// offset has to be read while the container is still attached. Nothing is
// written when no lesson is registered — a failed load or a reference page must
// not zero out the position the user left.
function flushActiveReaderY() {
  if (!activeReader) return;
  let y = 0;
  try {
    y = activeReaderY ? Number(activeReaderY()) || 0 : 0;
  } catch {
    y = 0; // frame gone cross-origin — nothing to save
  }
  const rec = activeReader;
  activeReader = null;
  activeReaderY = null;
  saveLastRead({ ...rec, y, at: Date.now() });
}

function readLastRead() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LASTREAD_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveLastRead(rec) {
  if (!rec || !rec.id || !rec.file) return;
  const all = readLastRead();
  all[rec.id] = { ...rec, kind: 'lessons' };
  try {
    localStorage.setItem(LASTREAD_KEY, JSON.stringify(all));
  } catch {
    // storage disabled — resume simply won't persist
  }
}

// One reader hash per course entry point. `course` wins over the cached home
// list, so a call site holding the detail payload does not need a lookup.
function courseResumeHash(id, course = null) {
  const source = course || state.courses.find((c) => c.id === id) || null;
  const file = resumeFile({ id, ...(source || {}) }, readLastRead());
  return file ? readerHash(id, 'lessons', file) : `#/c/${encodeURIComponent(id)}`;
}

// A course card (server summaries lack `lessons`, and the static home list
// stores lesson file names as plain strings — accept either shape; only
// validate the file against a real object entry when one is available).
function resumeTarget(courses) {
  const all = readLastRead();
  let best = null;
  for (const c of courses) {
    const r = all[c.id];
    if (!r || r.kind !== 'lessons' || !r.file) continue;
    if (Array.isArray(c.lessons)) {
      const hit = c.lessons.some((l) => (typeof l === 'string' ? l === r.file : l.file === r.file));
      if (!hit) continue;
    }
    if (!best || (r.at || 0) > (best.r.at || 0)) best = { c, r };
  }
  return best;
}

// Route to the reader while stashing the exact scroll position, so the lesson
// opens where it was left — same mechanism the theme reload uses.
function stashRestoreAndGo(courseId, file, y) {
  try {
    sessionStorage.setItem(
      READER_RESTORE_KEY,
      JSON.stringify({
        href: new URL(fileUrl(courseId, 'lessons', file), location.href).href,
        y: Number(y) || 0,
        at: Date.now(),
      }),
    );
  } catch {
    // stash is best-effort; the lesson still opens at the top
  }
  go(readerHash(courseId, 'lessons', file));
}

// --- courses -----------------------------------------------------------------

// Catalogue groups (name/description/order/color) from the payload. Old
// backends have no `groups` field at all — an empty array keeps the home page
// behaving exactly as before (group chips still come from the courses).
function catalogGroups(groups) {
  return Array.isArray(groups)
    ? groups.filter((g) => g && typeof g === 'object' && typeof g.name === 'string')
    : [];
}

async function listCourses() {
  if (STATIC) {
    const payload = await fetchJson('api/courses.json');
    const courses = Array.isArray(payload.courses) ? payload.courses : [];
    state.groups = catalogGroups(payload.groups);
    for (const c of courses) {
      const files = c.lessons || [];
      const done = localLessons(c.id);
      c.total = files.length;
      c.done = files.filter((f) => done[f] && done[f].status === 'done').length;
    }
    return courses;
  }
  const payload = await api('/api/courses');
  state.groups = catalogGroups(payload.groups);
  return Array.isArray(payload.courses) ? payload.courses : [];
}

async function loadCourse(id) {
  if (STATIC) {
    const { course } = await fetchJson(`api/courses/${encodeURIComponent(id)}.json`);
    return { course, progress: localLessons(id) };
  }
  const { course, progress } = await api(`/api/courses/${encodeURIComponent(id)}`);
  return { course, progress: progress || {} };
}

async function loadGroup(id, { refresh = false } = {}) {
  if (!refresh && groupDetailCache.has(id)) return groupDetailCache.get(id);
  let payload;
  if (STATIC) {
    const { group } = await fetchJson(`api/groups/${encodeURIComponent(id)}.json`);
    if (!group || typeof group !== 'object') throw new Error('课程组数据无效');
    const progress = {};
    for (const course of Array.isArray(group.courses) ? group.courses : []) {
      if (course && typeof course.id === 'string' && course.id) {
        progress[course.id] = localLessons(course.id);
      }
    }
    payload = { group, progress };
  } else {
    const res = await api(`/api/groups/${encodeURIComponent(id)}`);
    if (!res || !res.group) throw new Error('课程组数据无效');
    payload = { group: res.group, progress: res.progress || {} };
  }
  groupDetailCache.set(id, payload);
  return payload;
}

async function setProgress(courseId, file, status) {
  groupDetailCache.clear();
  if (STATIC) {
    writeLocalLesson(courseId, file, status);
    return;
  }
  await api('/api/progress', {
    method: 'POST',
    body: JSON.stringify({ course: courseId, file, status }),
  });
  // A navigation started before this request settled may have cached the old
  // group progress; drop it again so the next course/group view is fresh.
  groupDetailCache.clear();
}

// --- search ------------------------------------------------------------------

// The static build's search index is a single JSON file. Load it through a
// retry gate: after a failure the next search retries once automatically, and
// after that the UI offers an explicit retry instead of hammering the server.
// Server mode keeps using /api/search directly.
const searchIndexLoader = STATIC
  ? createRetryLoader(() => fetchJson('api/search-index.json'))
  : null;

function searchLocally(index, q) {
  const needle = q.trim().toLowerCase();
  if (!needle) return [];
  const results = [];
  for (const doc of index) {
    const text = doc.text || '';
    const idx = text.toLowerCase().indexOf(needle);
    if (idx === -1) continue;
    const start = Math.max(0, idx - 60);
    const snippet = `${idx > 60 ? '…' : ''}${text.slice(start, idx + needle.length + 90)}${
      idx + needle.length + 90 < text.length ? '…' : ''
    }`;
    results.push({
      courseId: doc.courseId,
      courseTitle: doc.courseTitle,
      label: doc.label,
      kind: doc.kind,
      url: doc.url,
      snippet: snippet.trim(),
      score: localRelevance(doc, needle),
    });
  }
  // Same ranking as the server: title beats body, more mentions beat one,
  // an early mention beats a late one.
  results.sort((a, b) => b.score - a.score);
  return results.slice(0, 60);
}

function localRelevance(doc, q) {
  const label = String(doc.label || '').toLowerCase();
  const courseTitle = String(doc.courseTitle || '').toLowerCase();
  const lower = String(doc.text || '').toLowerCase();
  let score = 0;
  if (label.includes(q)) score += 60;
  if (courseTitle.includes(q)) score += 30;
  if (label.trim() === q) score += 40;
  let count = 0;
  let at = lower.indexOf(q);
  let first = at;
  while (at !== -1) {
    count += 1;
    at = lower.indexOf(q, at + q.length);
  }
  if (count === 0) return 0;
  score += Math.min(count, 10) * 8;
  if (first >= 0) score += Math.max(0, 20 - Math.floor(first / 120));
  return score;
}

async function searchCourses(q, { manual = false } = {}) {
  if (STATIC) return searchLocally(await searchIndexLoader.get({ manual }), q);
  const { results } = await api(`/api/search?q=${encodeURIComponent(q)}`);
  return results;
}

// Live search: results render in-place below the input, so typing never loses
// focus (the old flow navigated away mid-sentence). Enter still jumps to the
// full search page for a deep-linkable URL.
let searchSeq = 0;

function resultRows(results, limit = results.length) {
  const shown = results.slice(0, limit);
  return `<div class="rows">${shown
    .map((r) => {
      // The index url is already percent-encoded; parse it instead of encoding
      // its tail again (that produced `01%2520%25E4…` and a 404).
      const route = r.kind === 'lesson' ? routeFromIndexUrl(r.url) : null;
      const open = route
        ? readerHash(route.courseId, route.kind, route.file)
        : `#/c/${encodeSegment(r.courseId)}`;
      return `
    <a class="row" href="${open}">
      <span class="idx">${r.kind === 'lesson' ? '▤' : r.kind === 'record' ? '✎' : '◎'}</span>
      <div class="body">
        <div class="t">${esc(r.label)}</div>
        <div class="s">${esc(r.courseTitle)} · ${esc(r.snippet)}</div>
      </div>
    </a>`;
    })
    .join('')}</div>`;
}

async function liveSearch(query, box, options = {}) {
  const token = ++searchSeq;
  const needle = String(query || '').trim();
  if (!needle) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }
  box.hidden = false;
  box.innerHTML = '<div class="spinner">搜索中…</div>';
  try {
    const results = await searchCourses(needle, options);
    if (token !== searchSeq || !box.isConnected) return;
    box.innerHTML = results.length
      ? `<div class="section-title">「${esc(needle)}」· ${results.length} 条结果</div>${resultRows(results, 12)}`
      : emptyPanel(`没有找到「${needle}」。`);
  } catch (err) {
    if (token === searchSeq && box.isConnected) {
      // Static mode has a retry gate behind it; give the reader the manual
      // escape hatch instead of pretending the failure is final.
      const retry = STATIC
        ? `<p><button class="linkbtn" id="search-retry" type="button">重试</button></p>`
        : '';
      box.innerHTML = `<div class="empty"><div class="big">⚠︎</div>${esc(err.message)}${retry}</div>`;
      if (STATIC) {
        const btn = box.querySelector('#search-retry');
        if (btn) btn.onclick = () => liveSearch(needle, box, { manual: true });
      }
    }
  }
}

function wireLiveSearch(input, box, debounceMs = 280) {
  input.addEventListener('input', () => {
    const value = input.value;
    clearTimeout(input._lcSearch);
    input._lcSearch = setTimeout(() => liveSearch(value, box), debounceMs);
  });
}

// --- file URLs ---------------------------------------------------------------

function fileUrl(id, kind, file) {
  const base = STATIC ? 'files' : '/files';
  return `${base}/${encodeURIComponent(id)}/${kind}/${encodeURIComponent(file)}`;
}

// ---------------------------------------------------------------- chrome ----

// Tile/hero accent colour is driven by the course's category, not a hash of
// its id: same group → same colour, and the palette (styles.css --cat-*) is
// tuned so white tile text clears WCAG AA on every entry. Groups missing from
// this map (or absent from categories.json) fall back to the neutral "other".
const CAT_KEY = {
  '财富与社会': 'wealth',
  '经济与金融': 'economy',
  '认知与工作': 'mind',
  '身体与健康': 'body',
  '摄影与审美': 'aesthetic',
  '媒介与批判': 'media',
  '网络与协议': 'net',
};
// Catalogue colour wins; CAT_KEY stays as the fallback for configs written
// before groups[].color existed. Unknown tokens fall through to the neutral
// "other" via the [data-cat-key] default in styles.css.
const courseCat = (c) => (c && (c.color || CAT_KEY[c.group])) || 'other';

let toastTimer = null;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2200);
}

function setTopbar(html) {
  topbar.innerHTML = html || '';
}

function go(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

// ------------------------------------------------------------------ theme ----
// The reader can force a day or night palette at any time. The choice lives in
// localStorage and is written as `data-theme` on <html>; the CSS (portal and
// every course stylesheet) answers to that attribute. Without a saved choice we
// simply follow the system setting, including live changes.

const THEME_KEY = 'lc:theme';
const THEME_COLOR = { dark: '#14130f', light: '#f7f4ec' };
const READER_RESTORE_KEY = 'lc:reader-restore';
const SCROLL_RESTORE_KEY = 'lc:scroll-restore';
const RESTORE_TTL = 120000;

const SUN_ICON = `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.1"/><path d="M12 2.7v2.1M12 19.2v2.1M4.4 4.4l1.5 1.5M18.1 18.1l1.5 1.5M2.7 12h2.1M19.2 12h2.1M4.4 19.6l1.5-1.5M18.1 5.9l1.5-1.5"/></svg>`;
const MOON_ICON = `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.4 14.2A8.6 8.6 0 0 1 9.8 3.6a8.6 8.6 0 1 0 10.6 10.6Z"/></svg>`;

function systemTheme() {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark';
}

function savedTheme() {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === 'light' || t === 'dark' ? t : null;
  } catch {
    return null;
  }
}

function currentTheme() {
  const t = document.documentElement.dataset.theme;
  return t === 'light' || t === 'dark' ? t : savedTheme() || systemTheme();
}

// The button advertises the mode you'd switch *to*, which is what people expect
// from a sun/moon toggle: tap the sun to get daylight.
function nextTheme() {
  return currentTheme() === 'dark' ? 'light' : 'dark';
}

function themeButtonHTML() {
  const target = nextTheme();
  const label = target === 'light' ? '切换到白天模式' : '切换到夜间模式';
  return `<button class="iconbtn theme-toggle" data-theme-toggle title="${label}" aria-label="${label}">${
    target === 'light' ? SUN_ICON : MOON_ICON
  }</button>`;
}

function syncThemeButtons() {
  const target = nextTheme();
  const label = target === 'light' ? '切换到白天模式' : '切换到夜间模式';
  const icon = target === 'light' ? SUN_ICON : MOON_ICON;
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.innerHTML = icon;
    btn.title = label;
    btn.setAttribute('aria-label', label);
  });
}

// The lesson itself is an iframe (same origin, in both server and static
// modes), so push the theme into that document as well.
function syncReaderTheme() {
  const frame = document.getElementById('r-frame');
  if (!frame) return;
  let doc;
  try {
    doc = frame.contentDocument;
  } catch {
    return; // navigated somewhere cross-origin — nothing we can style
  }
  if (!doc || !doc.documentElement) return;
  const theme = currentTheme();
  doc.documentElement.dataset.theme = theme;
  doc.documentElement.style.colorScheme = theme;
}

// Inside the reader, the lesson's own chrome is redundant: 53/135 lessons put
// a nav pill capsule above the h1 (pushing the text down 32-64px on phones),
// and 82/135 repeat a table-of-contents paragraph. The reader's fixed bottom
// bar already covers prev/next. Hide both via an injected stylesheet — the
// lesson files on disk stay untouched, so opening them outside the reader
// keeps their chrome. Re-runs on every iframe load (in-page links reload the
// frame); `lc-embed` guards against double injection.
function hideLessonChrome() {
  const frame = document.getElementById('r-frame');
  if (!frame) return;
  let doc;
  try {
    doc = frame.contentDocument;
  } catch {
    return; // cross-origin — nothing to inject
  }
  if (!doc || !doc.head || doc.getElementById('lc-embed')) return;
  const st = doc.createElement('style');
  st.id = 'lc-embed';
  st.textContent = 'body > nav[aria-label], body > p.toc { display: none !important; }';
  doc.head.appendChild(st);
}

// Some mobile browsers only re-read these hints when the tag itself is
// replaced, so swap the element instead of just editing `content`.
function setMetaContent(name, content) {
  const old = document.querySelector(`meta[name="${name}"]`);
  if (old && old.getAttribute('content') === content) return;
  const meta = document.createElement('meta');
  meta.name = name;
  meta.content = content;
  if (old) old.replaceWith(meta);
  else document.head.appendChild(meta);
}

// A home-screen web app on iOS fixes the system status bar style when the
// document loads; editing the meta afterwards does not repaint it. Only that
// specific case needs a reload — and only for a real user choice, never for the
// system-following path on boot.
function isIOSStandalone() {
  const iOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return (
    iOS &&
    (navigator.standalone === true ||
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches))
  );
}

// iOS 26 (Safari 26) stopped honouring theme-color: the status bar now follows
// the page background, so a theme change can repaint both at once. Older
// versions still need the reload to re-read the status-bar hint on load.
function iosNeedsStatusBarReload() {
  if (!isIOSStandalone()) return false;
  const match = (navigator.userAgent || '').match(/\bOS (\d+)[._]/);
  const major = match ? Number(match[1]) : 0;
  return major === 0 || major < 26;
}

function saveReaderRestore() {
  const frame = document.getElementById('r-frame');
  if (!frame) return false;
  try {
    const win = frame.contentWindow;
    const href = win.location.href;
    if (new URL(href).origin !== location.origin) return false;
    const doc = win.document;
    const y = win.scrollY || doc.documentElement.scrollTop || doc.body.scrollTop || 0;
    sessionStorage.setItem(READER_RESTORE_KEY, JSON.stringify({ href, y, at: Date.now() }));
    return true;
  } catch {
    return false;
  }
}

function saveScrollRestore() {
  try {
    sessionStorage.setItem(
      SCROLL_RESTORE_KEY,
      JSON.stringify({ hash: location.hash || '#/', y: window.scrollY, at: Date.now() }),
    );
  } catch {
    // storage disabled — the theme still persists for this visit
  }
}

function takeReaderRestore(id, kind) {
  try {
    const raw = sessionStorage.getItem(READER_RESTORE_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(READER_RESTORE_KEY);
    const r = JSON.parse(raw);
    if (!r || Date.now() - r.at > RESTORE_TTL) return null;
    const u = new URL(r.href);
    if (u.origin !== location.origin) return null;
    // The iframe may have followed in-lesson links; accept only this course and
    // this kind, so a stale entry can never pull in an unrelated page.
    if (!u.pathname.includes(`/files/${encodeURIComponent(id)}/${kind}/`)) return null;
    return { href: u.href, y: Number(r.y) || 0 };
  } catch {
    return null;
  }
}

function takeScrollRestore() {
  try {
    const raw = sessionStorage.getItem(SCROLL_RESTORE_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(SCROLL_RESTORE_KEY);
    const r = JSON.parse(raw);
    if (!r || Date.now() - r.at > RESTORE_TTL) return null;
    if (r.hash !== (location.hash || '#/')) return null;
    return Number(r.y) || 0;
  } catch {
    return null;
  }
}

function applyTheme(theme, persist = true) {
  // Safari 26 samples this fixed 4px strip for the status bar tint. Paint it
  // before the rest of the theme so the system sees the new surface at once.
  const statusTint = document.getElementById('lc-status-tint');
  if (statusTint) {
    statusTint.style.backgroundColor = THEME_COLOR[theme];
    void statusTint.offsetHeight;
  }
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  let stored = false;
  if (persist) {
    try {
      localStorage.setItem(THEME_KEY, theme);
      stored = true;
    } catch {
      // storage disabled — the switch still works for this visit
    }
  }
  // Phone status bar / browser chrome: tint it to the reading surface, and let
  // the iOS status bar text invert too when the site runs as a home-screen app.
  setMetaContent('theme-color', THEME_COLOR[theme]);
  setMetaContent(
    'apple-mobile-web-app-status-bar-style',
    theme === 'dark' ? 'black-translucent' : 'default',
  );

  if (stored && iosNeedsStatusBarReload()) {
    // Park where the reader was, then reload so iOS re-reads the status bar
    // style from the pre-paint script. The hash already restores the route.
    if (!saveReaderRestore()) saveScrollRestore();
    location.reload();
    return;
  }

  syncThemeButtons();
  syncReaderTheme();
}

// One delegated handler survives every re-render of the topbar / reader bar.
document.addEventListener('click', (e) => {
  const btn = e.target instanceof Element ? e.target.closest('[data-theme-toggle]') : null;
  if (!btn) return;
  applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
});

if (window.matchMedia) {
  const mq = window.matchMedia('(prefers-color-scheme: light)');
  const follow = () => {
    if (!savedTheme()) applyTheme(systemTheme(), false);
  };
  if (mq.addEventListener) mq.addEventListener('change', follow);
  else if (mq.addListener) mq.addListener(follow);
}

// --------------------------------------------------------------- routing ----

function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  return { path: pathPart || '/', params: new URLSearchParams(queryPart || '') };
}

// The reader's ‹ 返回 target. Set when a render *enters* the reader from
// somewhere else, kept while the reader re-renders (another lesson), cleared
// once the reader is left. `lastRoutePath` is the previous render's path; null
// means the app was opened straight on this route (a deep link / reload).
let lastRoutePath = null;
let readerReturn = '#/';

function trackRoutePath(path) {
  const entersReader = path.startsWith('/read/') && !(lastRoutePath || '').startsWith('/read/');
  if (entersReader) readerReturn = readerReturnHash(lastRoutePath);
  else if (!path.startsWith('/read/')) readerReturn = '#/';
  lastRoutePath = path;
}

async function render() {
  flushActiveReaderY(); // reader about to unmount — save the exact position
  document.body.classList.remove('reader-open');
  destroyReaderChrome();
  activeReaderY = null;
  if (readerKeys) {
    document.removeEventListener('keydown', readerKeys);
    readerKeys = null;
  }
  const { path, params } = parseHash();
  if (!path.startsWith('/read/')) pendingEdgeArrival = null;
  trackRoutePath(path);
  let m;
  if ((m = path.match(/^\/g\/(.+)$/))) return renderGroup(decodeSegment(m[1]));
  if ((m = path.match(/^\/c\/(.+)$/))) return renderCourse(decodeURIComponent(m[1]));
  if ((m = path.match(/^\/read\/([^/]+)\/([^/]+)\/(.+)$/)))
    return renderReader(decodeURIComponent(m[1]), m[2], decodeURIComponent(m[3]));
  if (path === '/search') return renderSearch(params.get('q') || '');
  return renderHome();
}

// ------------------------------------------------------------------ home ----

async function renderHome() {
  setTopbar(`
    <div class="brand"><span class="dot"></span>拾页</div>
    <div class="spacer"></div>
    ${themeButtonHTML()}
    <button class="iconbtn" id="btn-refresh" title="刷新">↻</button>
  `);
  app.innerHTML = '<div class="spinner">加载中…</div>';

  document.getElementById('btn-refresh').onclick = () => {
    loadHome(true);
  };

  app.innerHTML = `
    <div id="progress-warning"></div>
    <div class="lib-top">
      <div id="resume"></div>
      <div class="lib-top-side">
        <div class="search">
          <span class="glass">⌕</span>
          <input id="q" placeholder="搜索课程、讲义、学习记录…" enterkeyhint="search" />
        </div>
        <div class="readstats" id="readstats"></div>
      </div>
    </div>
    <div class="library">
      <aside class="lib-rail" aria-label="书架筛选">
        <div class="rail-label">状态</div>
        <div class="tabs" id="shelfbar" role="tablist" aria-label="书架"></div>
        <div class="rail-label" id="tag-label" hidden>标签</div>
        <div class="chips" id="tagbar" hidden></div>
        <div class="rail-label">分组</div>
        <div class="chips" id="catbar" hidden></div>
        <div class="cat-desc" id="catdesc" hidden></div>
      </aside>
      <main class="lib-main">
        <div id="liveres" hidden></div>
        <div class="lib-head">
          <span id="lib-count"></span>
          <div class="view-toggle" id="view-toggle" role="group" aria-label="书架视图"></div>
        </div>
        <div id="courselist"></div>
      </main>
    </div>
  `;
  homeFilter = null;
  homeShelf = 'all';
  homeTag = null;
  homeTagsOpen = false;
  homeBookLimit = BOOK_PAGE;

  const q = document.getElementById('q');
  q.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && q.value.trim()) go(`#/search?q=${encodeURIComponent(q.value.trim())}`);
  });
  wireLiveSearch(q, document.getElementById('liveres'));

  await loadHome();
}

async function loadHome(refresh = false) {
  const list = document.getElementById('courselist');
  if (!list) return;
  if (refresh) list.innerHTML = '<div class="spinner">刷新中…</div>';
  try {
    const courses = await listCourses();
    state.courses = courses;
    const cards = homeGroupCards(courses);
    paintHome(courses, cards);
    paintResume(courses, cards);
  } catch (err) {
    list.innerHTML = `<div class="empty"><div class="big">⚠︎</div>${esc(err.message)}</div>`;
  }
  paintProgressWarning();
}

// A corrupt progress store is backed up (server: a `.corrupt-*` file, static:
// `__lc_progress_corrupt`) and the app continues from empty. Surface that once
// so the user isn't left wondering why their ticks disappeared; dismissing it
// is remembered for the rest of the session.
const PROGRESS_WARNING_DISMISSED_KEY = 'lc:progress-warning-dismissed';

function paintProgressWarning() {
  const box = document.getElementById('progress-warning');
  if (!box) return;
  const warning = state.progressWarning;
  if (!warning) {
    box.innerHTML = '';
    return;
  }
  let dismissed = null;
  try {
    dismissed = sessionStorage.getItem(PROGRESS_WARNING_DISMISSED_KEY);
  } catch {
    dismissed = null;
  }
  if (dismissed === warning) {
    box.innerHTML = '';
    return;
  }
  box.innerHTML = `
    <div class="warn-banner" role="status">
      <span>${esc(warning)}</span>
      <button class="iconbtn" type="button" id="dismiss-progress-warning" title="关闭提示" aria-label="关闭提示">✕</button>
    </div>`;
  const btn = box.querySelector('#dismiss-progress-warning');
  if (btn) {
    btn.onclick = () => {
      try {
        sessionStorage.setItem(PROGRESS_WARNING_DISMISSED_KEY, warning);
      } catch {
        // session-only dismissal is still fine
      }
      box.innerHTML = '';
    };
  }
}

function groupStatusLabel(status) {
  if (status === 'done') return '已完成';
  if (status === 'reading') return '在读';
  return '未读';
}

// Home's primary unit is a course group (one bound omnibus), not a single
// course. Keep the fallback for an old backend that only sends courses: group
// them by the `group` name so the shelf still renders.
function shelfGroups(courses) {
  const available = new Set(
    (Array.isArray(courses) ? courses : [])
      .map((course) => (course && typeof course.id === 'string' ? course.id : ''))
      .filter(Boolean),
  );
  let groups = catalogGroups(state.groups).map((group, index) => ({
    id: typeof group.id === 'string' && group.id ? group.id : `group-${index + 1}`,
    name: group.name,
    description: typeof group.description === 'string' ? group.description : '',
    order: Number.isFinite(Number(group.order)) ? Number(group.order) : index + 1,
    color: typeof group.color === 'string' && group.color ? group.color : null,
    courses: Array.isArray(group.courses)
      ? group.courses.filter((id) => typeof id === 'string' && available.has(id))
      : [],
  }));
  if (!groups.length && available.size) {
    const buckets = new Map();
    for (const course of courses) {
      const name = course.group || '更多主题';
      if (!buckets.has(name)) {
        buckets.set(name, {
          id: `legacy-${buckets.size + 1}`,
          name,
          description: '',
          order: buckets.size + 1,
          color: course.color || null,
          courses: [],
        });
      }
      buckets.get(name).courses.push(course.id);
    }
    groups = [...buckets.values()];
  }
  return groups.sort((a, b) => a.order - b.order);
}

function homeGroupCards(courses) {
  const lastRead = readLastRead();
  return shelfGroups(courses).map((group) => {
    const members = groupCourseList(group, courses);
    const stats = groupStats(members);
    const target = groupResumeTarget({ ...group, courses: members }, lastRead);
    const first = members[0] || null;
    return {
      group,
      members,
      stats,
      target,
      catKey: courseCat({
        group: group.name,
        color: group.color || (first && first.color) || '',
      }),
    };
  });
}

function fallbackGroupForCourse(course) {
  return {
    id: course.groupId || `course-${course.id}`,
    name: course.group || '更多主题',
    description: '',
    order: Number.MAX_SAFE_INTEGER,
    color: course.color || null,
    courses: [course.id],
  };
}

function groupCoverClass(card, { card: withCard = true } = {}) {
  const first = card.members[0] || null;
  return `${withCard ? 'card ' : ''}cover cv-v${coverVariant(card.group.id)}${
    first && hasCover(first) ? ' has-art' : ''
  }`;
}

function groupCoverBody(card, { big = false } = {}) {
  const first = card.members[0] || null;
  const title = String(card.group.name || '').trim() || '未命名课程组';
  return `
    ${first ? coverArtHTML(first, STATIC) : ''}
    <span class="cv-badge">${card.members.length} 册</span>
    <span class="cv-kicker"><span class="cv-group">合订本</span>${
      !big && card.stats.total
        ? `<span class="stat${card.stats.status === 'done' ? ' good' : ''}">${card.stats.done}/${card.stats.total}</span>`
        : ''
    }</span>
    <span class="cv-title cv-t-${coverTitleSize(title)}">${esc(title)}</span>
    ${!big && card.stats.total ? `<span class="bar"><span style="width:${card.stats.pct}%"></span></span>` : ''}`;
}

function groupStackHTML(card) {
  const count = card.members.length;
  const edges =
    count > 1
      ? Array.from(
          { length: Math.min(count - 1, 3) },
          (_, i) => `<span class="pile-edge e${i + 1}" aria-hidden="true"></span>`,
        )
          .reverse()
          .join('')
      : '';
  return `<div class="group-covers${count > 1 ? ' pile' : ''}">
    ${edges}
    <span class="${groupCoverClass(card)}">${groupCoverBody(card)}</span>
  </div>`;
}

function groupCardHTML(card) {
  const { group, members, stats, target } = card;
  const count = members.length;
  const desc = group.description || (count ? '按册连续阅读' : '这个课程组还没有课程');
  const href = target
    ? readerHash(target.courseId, 'lessons', target.file)
    : groupHash(group.id);
  const action = target
    ? `data-group-resume="${esc(group.id)}"`
    : `data-group-overview="${esc(group.id)}"`;
  return `<article class="group-card" data-group-id="${esc(group.id)}" data-cat-key="${esc(card.catKey)}">
    <a class="group-card-main" href="${esc(href)}" ${action} title="${esc(
      target ? `继续读 · ${group.name}` : group.name,
    )}">
      ${groupStackHTML(card)}
      <span class="group-card-info">
        <span class="group-card-desc">${esc(desc)}</span>
        <span class="group-card-meta">
          <span>${count} 册 · ${stats.total} 讲</span>
          <span class="group-card-state ${stats.status}">${groupStatusLabel(stats.status)}${
            stats.total ? ` · ${stats.pct}%` : ''
          }</span>
        </span>
        <span class="bar"><span style="width:${stats.pct}%"></span></span>
      </span>
    </a>
    <a class="group-card-open" href="${esc(groupHash(group.id))}" data-group-overview="${esc(
      group.id,
    )}">合订本目录 ›</a>
  </article>`;
}

function wireGroupGrid(root, cards) {
  const byId = new Map(cards.map((card) => [card.group.id, card]));
  root.querySelectorAll('[data-group-resume]').forEach((link) => {
    link.onclick = (e) => {
      const card = byId.get(link.dataset.groupResume);
      if (!card || !card.target) return;
      e.preventDefault();
      stashRestoreAndGo(card.target.courseId, card.target.file, card.target.y);
    };
  });
  root.querySelectorAll('[data-group-overview]').forEach((link) => {
    link.onclick = (e) => {
      e.preventDefault();
      go(groupHash(link.dataset.groupOverview));
    };
  });
}

// The first slot on home belongs to the highest-frequency action: picking up
// the last lesson you were reading (exact scroll position included). It is the
// one bound volume left open, so it shows that course group, its whole-group
// progress, the current volume and the current lesson. No history = no card.
function paintResume(courses, cards = null) {
  const box = document.getElementById('resume');
  if (!box) return;
  const found = resumeTarget(courses);
  if (!found) {
    box.innerHTML = '';
    return;
  }
  const { c, r } = found;
  const title = lessonTitle(r.title) || r.file;
  const groupCards = cards || homeGroupCards(courses);
  const card =
    groupCards.find((item) => item.members.some((course) => course.id === c.id)) || {
      group: fallbackGroupForCourse(c),
      members: [c],
      stats: groupStats([c]),
      target: null,
      catKey: courseCat(c),
    };
  const courseIndex =
    Number(c.groupIndex) ||
    (Array.isArray(card.group.courses) ? card.group.courses.indexOf(c.id) + 1 : 1) ||
    1;
  box.innerHTML = `
    <a class="reading-card" data-group="${esc(card.group.id)}" data-cat-key="${esc(card.catKey)}"
       title="${esc(c.title)}"
       href="${esc(readerHash(c.id, 'lessons', r.file))}">
      <span class="rc-cover ${groupCoverClass(card, { card: false })}">${groupCoverBody(card, { big: true })}</span>
      <span class="rc-body">
        <span class="rc-kicker">在读${card.group.name ? ` · ${esc(card.group.name)}` : ''}</span>
        <span class="rc-title">${esc(c.title)}</span>
        <span class="rc-lesson">${card.members.length > 1 ? `第 ${courseIndex} 册 · ` : ''}${esc(title)}</span>
        ${card.stats.total
          ? `<span class="rc-prog">
               <span class="bar"><span style="width:${card.stats.pct}%"></span></span>
               <span class="rc-num"><b>${card.stats.done}</b>/${card.stats.total} 讲</span>
             </span>`
          : ''}
        <span class="rc-cta">继续读 ›</span>
      </span>
    </a>`;
  box.querySelector('.reading-card').addEventListener('click', (e) => {
    e.preventDefault();
    stashRestoreAndGo(c.id, r.file, r.y);
  });
}

// ------------------------------------------------------- generated covers ----
// The shelf shows books, not rows: each card is a typographic cover built from
// fields the catalogue already publishes — title, group, colour token, tags and
// the series position (design Decision 5). No images, no new categories.json
// keys, no derived files in dist/. Server and static mode render the same
// payload through this same function, so both shelves are identical.

// FNV-1a (32-bit). The variant must be stable for a given course id: a cover
// that reshuffles on reload reads as a bug, and Math.random() would also make
// the two modes disagree. Deterministic hash, never a random pick.
function coverHash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

// Layout variants live in styles.css as .cv-v0/.cv-v1/.cv-v2; keep this count
// in step with them.
const COVER_VARIANTS = 3;
const coverVariant = (id) => coverHash(String(id ?? '')) % COVER_VARIANTS;

// Title face by glyph count: a four-character title can be huge, a
// fifteen-character one steps down so it still fits without a hard clip.
function coverTitleSize(title) {
  const glyphs = [...String(title || '').trim()].length;
  if (glyphs <= 6) return 'xl';
  if (glyphs <= 10) return 'l';
  if (glyphs <= 14) return 'm';
  return 's';
}

// { name, index, total } or null. One-book "series" (total < 2) is not a
// series as far as the shelf is concerned: no badge, no pile.
function coverSeries(c) {
  const series = c && c.series;
  if (!series || typeof series !== 'object' || !series.name) return null;
  const total = Number(series.total) || 0;
  if (total < 2) return null;
  return { name: String(series.name), total, index: Number(series.index) || 1 };
}

// Everything printed on the cover itself. `big` is the reading card's larger
// face: title and kicker only, since progress moves into the card body.
// The kicker row carries the course count on its right end — the same slot the
// old card's stat used, and the one `syncCourseStats` keeps live in place.
function coverBody(c, { big = false } = {}) {
  const series = coverSeries(c);
  const tags = big ? [] : courseTags(c).slice(0, 2);
  const { total, done } = courseProgress(c);
  const pct = total ? Math.round((done / total) * 100) : 0;
  const title = String((c && c.title) || '').trim() || '未命名';
  // A cover is the only place the catalogue's one-line summary can help the
  // reader decide; the course page repeats it, but that is one tap too late.
  const summary = big ? '' : String((c && c.summary) || '').trim();
  return `
    ${coverArtHTML(c, STATIC)}
    ${series ? `<span class="cv-badge">共 ${series.total} 册 · 第 ${series.index} 册</span>` : ''}
    <span class="cv-kicker"><span class="cv-group">${esc((c && c.group) || '更多主题')}</span>${
      !big && total ? `<span class="stat">${done}/${total}</span>` : ''
    }</span>
    <span class="cv-title cv-t-${coverTitleSize(title)}">${esc(title)}</span>
    ${summary ? `<span class="cv-summary">${esc(summary)}</span>` : ''}
    ${tags.length ? `<span class="cv-tags">${tags.map((t) => `<span class="cv-tag">${esc(t)}</span>`).join('')}</span>` : ''}
    ${big || !total ? '' : `<span class="bar"><span style="width:${pct}%"></span></span>`}`;
}

// A cover is a door straight into the lesson the reader is on (or the first
// one): one tap opens the text, not a table of contents. The course page is
// still reachable — from the reader's 课程信息 button and every `#/c/<id>` link.
// A course with no lessons at all keeps the course page as its target.
function coverHTML(c) {
  return `<a class="card cover cv-v${coverVariant(c.id)}${hasCover(c) ? ' has-art' : ''}" data-course="${esc(c.id)}"
    data-cat-key="${courseCat(c)}" title="${esc(c.title)}"
    href="${courseResumeHash(c.id, c)}">${coverBody(c)}</a>`;
}

// A series is one book with several volumes: the first volume shows in full,
// the rest peek out as spine edges behind it, and a corner button opens the
// strip with one cover per volume. The strip lives beside the row (not inside
// the horizontal scroller) so it can span the shelf's width.
function pileHTML(item, stripId) {
  const lead = item.courses[0];
  const count = item.courses.length;
  const edges = Array.from(
    { length: Math.min(count - 1, 3) },
    (_, i) => `<span class="pile-edge e${i + 1}" aria-hidden="true"></span>`,
  ).reverse().join('');
  return `<div class="pile" data-cat-key="${courseCat(lead)}">
    ${edges}
    ${coverHTML(lead)}
    <button class="pile-more" type="button" data-series-toggle="${stripId}"
            data-series-name="${esc(item.series)}"
            aria-expanded="false" aria-controls="${stripId}"
            aria-label="展开「${esc(item.series)}」系列，共 ${count} 册">+${count - 1}</button>
  </div>`;
}

function stripHTML(item, id) {
  return `<div class="series-strip" id="${id}" hidden>
    <div class="strip-head">系列 · ${esc(item.series)} · 共 ${item.courses[0].series.total} 册</div>
    <div class="strip-row">${item.courses.map(coverHTML).join('')}</div>
  </div>`;
}

// One continuous wall of covers. 49 courses across 17 groups made the old
// per-group shelves mostly empty: a two-book group owned a full desktop row,
// and every row scrolled sideways on a phone. The grid sorts by the
// catalogue's group order (categories.json), then by recent reading inside a
// group; the cover itself carries the group name, and the rail carries the
// group chips. Series volumes still collapse into one pile, and the expanded
// strip spans the full grid width.
function libraryGridHTML(shown, { pile = true } = {}) {
  const groupIndex = new Map();
  state.groups.forEach((g, i) => groupIndex.set(g.name, i));
  const groupRank = (c) => {
    const name = c.group || '更多主题';
    return groupIndex.has(name) ? groupIndex.get(name) : Number.MAX_SAFE_INTEGER;
  };
  const recency = new Map(shown.map((c, i) => [c.id, i]));
  const ordered = shown.slice().sort((a, b) => {
    const ga = groupRank(a);
    const gb = groupRank(b);
    if (ga !== gb) return ga - gb;
    const sa = coverSeries(a);
    const sb = coverSeries(b);
    if (sa && sb && sa.name === sb.name) return sa.index - sb.index;
    return (recency.get(a.id) ?? 0) - (recency.get(b.id) ?? 0);
  });

  // A series becomes a pile only when more than one volume is on screen; a
  // lone volume (filtered-out siblings) stays a plain cover with its badge.
  // While a filter is active nothing is piled: a tag that matches six volumes
  // should show six books, not one pile with a "+5".
  const seriesCount = new Map();
  if (pile) {
    for (const c of ordered) {
      const series = coverSeries(c);
      if (series) seriesCount.set(series.name, (seriesCount.get(series.name) || 0) + 1);
    }
  }
  const items = [];
  const pileAt = new Map();
  for (const c of ordered) {
    const series = coverSeries(c);
    if (pile && series && (seriesCount.get(series.name) || 0) > 1) {
      if (pileAt.has(series.name)) {
        items[pileAt.get(series.name)].courses.push(c);
      } else {
        pileAt.set(series.name, items.length);
        items.push({ series: series.name, courses: [c] });
      }
    } else {
      items.push({ course: c });
    }
  }

  let seq = 0;
  const cells = items.map((item) => {
    if (!item.courses) return coverHTML(item.course);
    // Volumes read in order, not by recency: 第 1 册 leads the pile.
    item.courses.sort((a, b) => coverSeries(a).index - coverSeries(b).index);
    const id = `series-strip-${(seq += 1)}`;
    return pileHTML(item, id) + stripHTML(item, id);
  });
  return `<div class="book-grid">${cells.join('')}</div>`;
}

// Clicks are re-bound on every paint (the nodes are rebuilt), same as the chip
// rows. The strip is toggled in place so the page never re-renders on expand.
function wireBookGrid(root) {
  root.querySelectorAll('[data-series-toggle]').forEach((btn) => {
    btn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const strip = document.getElementById(btn.dataset.seriesToggle);
      if (!strip) return;
      const opening = strip.hidden;
      strip.hidden = !opening;
      const name = btn.dataset.seriesName || '';
      const total = strip.querySelectorAll('.cover').length;
      btn.setAttribute('aria-expanded', String(opening));
      btn.setAttribute(
        'aria-label',
        `${opening ? '收起' : '展开'}「${name}」系列，共 ${total} 册`,
      );
      btn.textContent = opening ? '收起' : `+${total - 1}`;
      if (opening) strip.scrollIntoView({ block: 'nearest' });
    };
  });
  // The exposed spine edges are the obvious thing to tap on the pile.
  root.querySelectorAll('.pile-edge').forEach((edge) => {
    edge.addEventListener('click', () => {
      const btn = edge.parentElement.querySelector('[data-series-toggle]');
      if (btn) btn.click();
    });
  });
}

// The library is one cover wall (libraryGridHTML above); the group chips are
// the fast way to narrow it to a single group, and the status tabs and tag
// chips narrow it further. Filtering never changes a course's state, only
// whether it is on the wall.
// --- category chips: edge fade ------------------------------------------------
// The chips row is a single scroll line that overflows on every phone width.
// CSS fades both edges (mask-image); here we drop the fade on whichever side
// is scrolled to its end so the end chip is never dimmed.

function syncChipFade(bar = document.getElementById('catbar')) {
  if (!bar || !bar.classList) return;
  const max = bar.scrollWidth - bar.clientWidth;
  bar.classList.toggle('at-start', bar.scrollLeft < 2);
  bar.classList.toggle('at-end', max <= 2 || bar.scrollLeft > max - 2);
}

let chipFadeGlobalsWired = false;
function wireChipFade(bar) {
  if (!bar) return;
  if (bar.dataset.fade !== '1') {
    // Element-level: one scroll listener per bar. Two paths reach here: the
    // filter repaint reuses the element (the guard prevents re-wiring), while
    // renderHome rebuilds the bars wholesale — a fresh element has no marker
    // and gets wired as new; the old element and its listener die together.
    bar.dataset.fade = '1';
    bar.addEventListener('scroll', () => syncChipFade(bar), { passive: true });
  }
  if (!chipFadeGlobalsWired) {
    // Global-level: one resize listener for every chips bar on the page.
    chipFadeGlobalsWired = true;
    window.addEventListener('resize', () => syncChipFade(), { passive: true });
  }
  syncChipFade(bar);
}

const SHELF_TABS = [
  ['all', '全部'],
  ['reading', '在读'],
  ['unread', '未读'],
  ['done', '已完成'],
];

// Tags are free text from categories.json; tolerate anything else in the
// payload so an old/odd course never breaks the shelf.
function courseTags(c) {
  return Array.isArray(c && c.tags)
    ? c.tags.filter((t) => typeof t === 'string' && t.trim())
    : [];
}

// done/total for one course. Summaries already carry the numbers; a detail
// payload only has `lessons`, so fall back to counting its lesson list.
function courseProgress(c) {
  let total = Number(c && c.total);
  let done = Number(c && c.done);
  if (!Number.isFinite(total) || !Number.isFinite(done)) {
    const stats = courseStats((c && c.lessons) || [], state.progress || {});
    total = stats.total;
    done = stats.done;
  }
  return { total, done };
}

function paintReadStats({ done = 0, total = 0, completed = 0, unit = '组' } = {}) {
  const box = document.getElementById('readstats');
  if (!box) return;
  const streak = computeStreak(readLastRead(), Date.now());
  box.innerHTML = `
    <span class="readstat"><b>${done}</b>/${total} 讲</span>
    <span class="readstat"><b>${completed}</b> ${unit}已完成</span>
    <span class="readstat"><b>${streak}</b> 天连续</span>
    <button class="tag-toggle" id="tag-toggle" type="button" aria-controls="tagbar" aria-expanded="false" hidden>标签</button>`;
}

// One row per book on the shelf. Catalogue groups keep their order and their
// own volume order; a course the catalogue never registered still gets a row
// under its raw group name so it cannot vanish from the wall.
function homeBookEntries(courses, groupCards) {
  const list = Array.isArray(courses) ? courses : [];
  const entries = [];
  const seen = new Set();
  for (const card of groupCards) {
    for (const [index, course] of card.members.entries()) {
      if (!course || !course.id || seen.has(course.id)) continue;
      seen.add(course.id);
      entries.push({
        course,
        groupCard: card,
        groupIndex: index + 1,
        groupTotal: card.members.length,
        synthetic: false,
      });
    }
  }
  for (const course of list) {
    if (!course || !course.id || seen.has(course.id)) continue;
    seen.add(course.id);
    const group = {
      id: course.groupId || `course-${course.id}`,
      name: course.group || '更多主题',
      description: '',
      color: course.color || null,
      courses: [course.id],
    };
    entries.push({
      course,
      groupCard: {
        group,
        members: [course],
        stats: groupStats([course]),
        target: null,
        catKey: courseCat(course),
      },
      groupIndex: 1,
      groupTotal: 1,
      synthetic: true,
    });
  }
  return entries;
}

function paintHome(courses, cards = null) {
  const list = document.getElementById('courselist');
  if (!list) return;
  const groupCards = cards || homeGroupCards(courses);
  const entries = homeBookEntries(courses, groupCards);
  const booksView = homeView !== 'groups';

  // View switch: 单本 (default) / 合订本.
  const viewToggle = document.getElementById('view-toggle');
  if (viewToggle) {
    viewToggle.innerHTML = [
      ['books', '单本'],
      ['groups', '合订本'],
    ]
      .map(
        ([key, label]) =>
          `<button type="button" data-view="${key}" class="${homeView === key ? 'active' : ''}" aria-pressed="${homeView === key}">${label}</button>`,
      )
      .join('');
    viewToggle.querySelectorAll('[data-view]').forEach((btn) => {
      btn.onclick = () => {
        if (homeView === btn.dataset.view) return;
        homeView = btn.dataset.view;
        writeShelfView(homeView);
        homeBookLimit = BOOK_PAGE;
        paintHome(courses, groupCards);
      };
    });
  }

  // Stats line follows the active unit: books in 单本 view, groups in 合订本.
  if (booksView) {
    let done = 0;
    let total = 0;
    let completed = 0;
    for (const entry of entries) {
      const stats = courseProgress(entry.course);
      done += stats.done;
      total += stats.total;
      if (shelfStatus(entry.course, state.progress) === 'done') completed += 1;
    }
    paintReadStats({ done, total, completed, unit: '本' });
  } else {
    let done = 0;
    let total = 0;
    let completed = 0;
    for (const card of groupCards) {
      done += card.stats.done;
      total += card.stats.total;
      if (card.stats.status === 'done') completed += 1;
    }
    paintReadStats({ done, total, completed, unit: '组' });
  }

  const statusCount = { reading: 0, unread: 0, done: 0 };
  if (booksView) {
    for (const entry of entries) statusCount[shelfStatus(entry.course, state.progress)] += 1;
  } else {
    for (const card of groupCards) statusCount[card.stats.status] += 1;
  }
  const unitTotal = booksView ? entries.length : groupCards.length;
  const shelfbar = document.getElementById('shelfbar');
  if (shelfbar) {
    shelfbar.innerHTML = SHELF_TABS.map(([key, label]) => {
      const n = key === 'all' ? unitTotal : statusCount[key] || 0;
      const active = homeShelf === key;
      return `<button data-shelf="${key}" class="${active ? 'active' : ''}" role="tab" aria-selected="${active}">${label}<span>${n}</span></button>`;
    }).join('');
    shelfbar.querySelectorAll('[data-shelf]').forEach((btn) => {
      btn.onclick = () => {
        homeShelf = btn.dataset.shelf;
        homeBookLimit = BOOK_PAGE;
        paintHome(courses, groupCards);
      };
    });
  }

  const groups = groupCards.map((card) => card.group);
  if (homeFilter && !groups.some((group) => group.id === homeFilter)) homeFilter = null;

  const bar = document.getElementById('catbar');
  if (bar) {
    if (groups.length < 2) {
      bar.hidden = true;
      bar.innerHTML = '';
    } else {
      bar.hidden = false;
      const countInGroup = (id) =>
        booksView
          ? entries.filter((e) => e.groupCard.group.id === id).length
          : groupCards.filter((card) => card.group.id === id).length;
      const totalChips = booksView ? entries.length : groupCards.length;
      const chip = (value, label, n) =>
        `<button class="chip ${(homeFilter || '') === value ? 'active' : ''}" data-cat="${esc(value)}">${esc(label)}<span>${n}</span></button>`;
      bar.innerHTML =
        chip('', booksView ? '全部分类' : '全部', totalChips) +
        groups
          .filter((g) => countInGroup(g.id) > 0)
          .map((g) => chip(g.id, g.name, countInGroup(g.id)))
          .join('');
      bar.querySelectorAll('[data-cat]').forEach((btn) => {
        btn.onclick = () => {
          homeFilter = btn.dataset.cat || null;
          homeBookLimit = BOOK_PAGE;
          paintHome(courses, groupCards);
        };
      });
      wireChipFade(bar);
    }
  }

  // Tags: in 单本 view they count books; in 合订本 view they count groups (any
  // matching volume puts the whole group on the shelf).
  const tagCounts = new Map();
  if (booksView) {
    for (const entry of entries) {
      for (const tag of new Set(courseTags(entry.course))) {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      }
    }
  } else {
    for (const card of groupCards) {
      const tagsInGroup = new Set();
      for (const course of card.members) {
        for (const tag of courseTags(course)) tagsInGroup.add(tag);
      }
      for (const tag of tagsInGroup) {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      }
    }
  }
  const tags = [...tagCounts.keys()].sort((a, b) => tagCounts.get(b) - tagCounts.get(a));
  if (homeTag && !tagCounts.has(homeTag)) homeTag = null;
  const showTags = !!tags.length && (homeTagsOpen || !!homeTag);
  const tagLabel = document.getElementById('tag-label');
  if (tagLabel) tagLabel.hidden = !showTags;

  // The tag row is folded by default: the group chips already give the
  // catalogue its shape, and a second always-on filter line pushed the first
  // shelf below the fold on a phone. The toggle lives on the stats line.
  const tagToggle = document.getElementById('tag-toggle');
  if (tagToggle) {
    tagToggle.hidden = !tags.length;
    if (tags.length) {
      tagToggle.setAttribute('aria-expanded', String(showTags));
      tagToggle.textContent = showTags ? '收起标签' : '标签筛选';
      tagToggle.onclick = () => {
        if (showTags) {
          homeTagsOpen = false;
          homeTag = null;
        } else {
          homeTagsOpen = true;
        }
        homeBookLimit = BOOK_PAGE;
        paintHome(courses, groupCards);
      };
    }
  }

  const tagbar = document.getElementById('tagbar');
  if (tagbar) {
    if (!showTags) {
      tagbar.hidden = true;
      tagbar.innerHTML = '';
    } else {
      tagbar.hidden = false;
      const tagChip = (value, label, n) =>
        `<button class="chip ${(homeTag || '') === value ? 'active' : ''}" data-tag="${esc(value)}">${esc(label)}<span>${n}</span></button>`;
      tagbar.innerHTML =
        tagChip('', '全部标签', unitTotal) +
        tags.map((t) => tagChip(t, t, tagCounts.get(t) || 0)).join('');
      tagbar.querySelectorAll('[data-tag]').forEach((btn) => {
        btn.onclick = () => {
          homeTag = btn.dataset.tag || null;
          homeTagsOpen = true;
          homeBookLimit = BOOK_PAGE;
          paintHome(courses, groupCards);
        };
      });
      wireChipFade(tagbar);
    }
  }

  // Group description: only for a concrete selected group the catalogue
  // actually describes. "全部分类" and synthetic buckets show nothing.
  const descBox = document.getElementById('catdesc');
  if (descBox) {
    const chosen = homeFilter
      ? groupCards.find((card) => card.group.id === homeFilter) || null
      : null;
    const text =
      chosen && typeof chosen.group.description === 'string'
        ? chosen.group.description.trim()
        : '';
    if (text) {
      descBox.textContent = text;
      descBox.hidden = false;
    } else {
      descBox.textContent = '';
      descBox.hidden = true;
    }
  }

  const clearFilters = () => {
    homeShelf = 'all';
    homeTag = null;
    homeTagsOpen = false;
    homeFilter = null;
    homeBookLimit = BOOK_PAGE;
    paintHome(courses, groupCards);
  };
  const filtered = !!(homeFilter || homeTag || homeShelf !== 'all');
  const count = document.getElementById('lib-count');

  if (booksView) {
    const shownEntries = entries.filter((entry) => {
      if (homeFilter && entry.groupCard.group.id !== homeFilter) return false;
      if (homeTag && !courseTags(entry.course).includes(homeTag)) return false;
      if (homeShelf !== 'all' && shelfStatus(entry.course, state.progress) !== homeShelf) {
        return false;
      }
      return true;
    });
    if (count) {
      count.innerHTML = filtered
        ? `筛选结果 · ${shownEntries.length} 本 <button class="linkbtn" id="lib-clear" type="button">清除筛选</button>`
        : `全部书籍 · ${entries.length} 本`;
    }
    const clearBtn = document.getElementById('lib-clear');
    if (clearBtn) clearBtn.onclick = clearFilters;
    if (!shownEntries.length) {
      if (!courses.length && !groupCards.length) {
        list.innerHTML = emptyState();
        return;
      }
      list.innerHTML = `
        <div class="empty">
          <div class="big">📚</div>
          <p>没有符合条件的书籍。</p>
          <p><button class="linkbtn" id="clear-filters" type="button">清除筛选</button></p>
        </div>`;
      const clear = list.querySelector('#clear-filters');
      if (clear) clear.onclick = clearFilters;
      return;
    }

    // One page at a time, so a catalogue of hundreds of covers never paints
    // every card at once. Sections follow the catalogue group order.
    const visible = shownEntries.slice(0, homeBookLimit);
    const knownGroupIds = new Set(groupCards.map((card) => card.group.id));
    const groupTotals = new Map();
    for (const entry of entries) {
      const gid = entry.groupCard.group.id;
      groupTotals.set(gid, (groupTotals.get(gid) || 0) + 1);
    }
    const sections = [];
    const sectionByGroup = new Map();
    for (const entry of visible) {
      const gid = entry.groupCard.group.id;
      if (!sectionByGroup.has(gid)) {
        const section = { entry, items: [] };
        sectionByGroup.set(gid, section);
        sections.push(section);
      }
      sectionByGroup.get(gid).items.push(entry);
    }
    const sectionHTML = sections
      .map(({ entry, items }) => {
        const { group } = entry.groupCard;
        const overview = knownGroupIds.has(group.id)
          ? `<a class="shelf-more" href="${esc(groupHash(group.id))}">组总览 ›</a>`
          : '';
        return `<section class="shelf-section" data-cat-key="${esc(entry.groupCard.catKey)}">
          <div class="shelf-head">
            <h2>${esc(group.name)}</h2>
            <span class="shelf-count">${groupTotals.get(group.id) || items.length} 本</span>
            ${overview}
          </div>
          <div class="book-grid">${items.map((item) => coverHTML(item.course)).join('')}</div>
        </section>`;
      })
      .join('');
    const remaining = shownEntries.length - visible.length;
    list.innerHTML = `${sectionHTML}${
      remaining > 0
        ? `<button class="btn ghost load-more" id="lib-more" type="button">显示更多 · 还有 ${remaining} 本</button>`
        : ''
    }`;
    wireBookGrid(list);
    const more = document.getElementById('lib-more');
    if (more) {
      more.onclick = () => {
        homeBookLimit += BOOK_PAGE;
        paintHome(courses, groupCards);
      };
    }
    return;
  }

  // 合订本 view: one card per course group (the previous home default).
  const shown = groupCards.filter((card) => {
    if (homeShelf !== 'all' && !groupMatchesStatus(card.group, courses, homeShelf)) {
      return false;
    }
    if (homeFilter && card.group.id !== homeFilter) return false;
    if (homeTag && !groupMatchesTag(card.group, courses, homeTag)) return false;
    return true;
  });
  if (shown.length) {
    if (count) {
      count.innerHTML = filtered
        ? `筛选结果 · ${shown.length} 组 <button class="linkbtn" id="lib-clear" type="button">清除筛选</button>`
        : `全部课程组 · ${groupCards.length} 组`;
    }
    const clearBtn = document.getElementById('lib-clear');
    if (clearBtn) clearBtn.onclick = clearFilters;
    list.innerHTML = `<div class="book-grid group-grid">${shown
      .map(groupCardHTML)
      .join('')}</div>`;
    wireGroupGrid(list, shown);
    return;
  }
  if (count) {
    count.innerHTML = filtered
      ? `筛选结果 · 0 组 <button class="linkbtn" id="lib-clear" type="button">清除筛选</button>`
      : `全部课程组 · ${groupCards.length} 组`;
  }
  const clearBtnEmpty = document.getElementById('lib-clear');
  if (clearBtnEmpty) clearBtnEmpty.onclick = clearFilters;
  if (!courses.length && !groupCards.length) {
    list.innerHTML = emptyState();
    return;
  }
  list.innerHTML = `
    <div class="empty">
      <div class="big">📚</div>
      <p>没有符合条件的课程组。</p>
      <p><button class="linkbtn" id="clear-filters" type="button">清除筛选</button></p>
    </div>`;
  const clear = list.querySelector('#clear-filters');
  if (clear) clear.onclick = clearFilters;
}

// ---------------------------------------------------------------- group ----

function groupLessonHref(courseId, file) {
  return readerHash(courseId, 'lessons', file);
}

async function renderGroup(id) {
  setTopbar(`
    <button class="back" id="btn-back">‹ 返回</button>
    <div class="spacer"></div>
    ${themeButtonHTML()}
  `);
  document.getElementById('btn-back').onclick = () => go('#/');
  app.innerHTML = '<div class="spinner">加载中…</div>';

  let payload;
  try {
    payload = await loadGroup(id, { refresh: true });
  } catch (err) {
    app.innerHTML = `
      <div class="empty">
        <div class="big">📚</div>
        <p>未找到这个课程组。</p>
        <p class="small faint">${esc(err && err.message ? err.message : '')}</p>
        <p><button class="btn" id="btn-group-home" type="button">返回书架</button></p>
      </div>`;
    const home = document.getElementById('btn-group-home');
    if (home) home.onclick = () => go('#/');
    return;
  }

  const group = payload.group;
  const progressByCourse = payload.progress || {};
  state.group = group;
  const members = Array.isArray(group.courses) ? group.courses : [];
  const stats = groupStats(members, progressByCourse);
  const lastRead = readLastRead();
  const target = groupResumeTarget(group, lastRead);
  const first = members[0] || null;
  const catKey = courseCat({
    group: group.name,
    color: group.color || (first && first.color) || '',
  });
  const card = { group, members, stats, target, catKey };
  const totalWords = members.reduce(
    (sum, course) =>
      sum +
      (Array.isArray(course.lessons)
        ? course.lessons.reduce((n, lesson) => n + (Number(lesson.words) || 0), 0)
        : 0),
    0,
  );
  const totalMinutes = readingMinutes(totalWords);
  const targetCourse = target
    ? members.find((course) => course.id === target.courseId) || null
    : null;
  const targetLocalIndex =
    target && targetCourse
      ? targetCourse.lessons.findIndex((lesson) => lesson.file === target.file) + 1
      : 0;
  const targetTitle = target ? lessonTitle(target.title) || target.file : '';
  const targetMeta = target
    ? `第 ${target.courseIndex} 册${targetLocalIndex ? ` · 第 ${targetLocalIndex} 讲` : ''}`
    : '';
  const ctaVerb =
    stats.status === 'done'
      ? '再读'
      : stats.done > 0 || (target && target.at > 0)
        ? '继续读'
        : '开始读';

  const volumes = members
    .map((course, courseIndex0) => {
      const courseIndex = Number(course.groupIndex) || courseIndex0 + 1;
      const lessons = Array.isArray(course.lessons) ? course.lessons : [];
      const courseProgress =
        progressByCourse && progressByCourse[course.id]
          ? progressByCourse[course.id]
          : {};
      const done = lessons.filter(
        (lesson) => (courseProgress[lesson.file] || {}).status === 'done',
      ).length;
      const total = lessons.length;
      const pct = total ? Math.round((done / total) * 100) : 0;
      const words = lessons.reduce((n, lesson) => n + (Number(lesson.words) || 0), 0);
      const minutes = readingMinutes(words);
      const resume = resumeFile(course, lastRead);
      const resumeIdx = resume ? lessons.findIndex((lesson) => lesson.file === resume) : -1;
      const rec = lastRead[course.id] || null;
      const finished = total > 0 && done === total;
      const ctaVerb = finished ? '再读' : rec || done > 0 ? '继续读' : '开始读';
      const resumeNote = resumeIdx >= 0 ? `第 ${resumeIdx + 1} 讲` : '';
      const meta = [total ? `${done}/${total} 讲` : '暂无讲义', minutes ? `约 ${minutes} 分钟` : '']
        .filter(Boolean)
        .join(' · ');
      const art = coverArtHTML(course, STATIC, { className: 'gv-art' });
      const cover =
        art ||
        `<span class="gv-cover-fallback" aria-hidden="true">${esc(
          (course.title || '?').trim().charAt(0) || '?',
        )}</span>`;
      const courseHref = `#/c/${encodeURIComponent(course.id)}`;
      const resumeHref = resume ? readerHash(course.id, 'lessons', resume) : courseHref;
      return `
        <article class="group-volume-card">
          <a class="gv-cover" href="${courseHref}" aria-label="${esc(course.title)} · 目录">${cover}</a>
          <div class="gv-body">
            <div class="gv-top">
              <span class="group-volume-idx">第 ${courseIndex} 册</span>
              <span class="group-volume-meta">${esc(meta)}</span>
            </div>
            <a class="gv-title" href="${courseHref}">${esc(course.title)}</a>
            ${course.summary ? `<p class="gv-summary">${esc(course.summary)}</p>` : ''}
            ${total ? `<div class="bar"><span style="width:${pct}%"></span></div>` : ''}
            <div class="gv-actions">
              ${
                total
                  ? `<a class="gv-btn primary" href="${esc(resumeHref)}" data-volume-resume="${esc(course.id)}">${ctaVerb}${resumeNote ? ` · ${resumeNote}` : ''}</a>`
                  : ''
              }
              <a class="gv-btn" href="${courseHref}">本书目录${total ? ` · ${total} 讲` : ''}</a>
            </div>
          </div>
        </article>`;
    })
    .join('');

  app.innerHTML = `
    <div class="hero group-hero" data-cat-key="${esc(catKey)}">
      <div class="group-hero-top">
        ${groupStackHTML(card)}
        <div class="group-hero-main">
          <div class="group-hero-kicker">课程组 · 共 ${members.length} 册</div>
          <h1>${esc(group.name)}</h1>
          ${
            group.description
              ? `<p class="group-hero-desc">${esc(group.description)}</p>`
              : ''
          }
        </div>
      </div>
      <div class="meta group-hero-meta">
        <span class="pill ${stats.status === 'done' ? 'good' : ''}">${stats.done}/${stats.total} 已完成</span>
        <span class="hero-len">${members.length} 册 · ${stats.total} 讲${
          totalMinutes ? ` · ${durationLabel(totalMinutes)}` : ''
        }</span>
      </div>
      ${
        stats.total
          ? `<div class="bar"><span style="width:${stats.pct}%"></span></div>`
          : ''
      }
      ${
        target
          ? `<button class="hero-cta" id="btn-group-resume" type="button">
              <span class="cta-k">${ctaVerb}${targetMeta ? ` · ${targetMeta}` : ''}</span>
              <span class="cta-t">${esc(targetTitle)}</span>
            </button>`
          : ''
      }
    </div>
    ${
      members.length
        ? `<div class="section-title group-toc-title">本组各册 · 点一本进入单书</div>
           <div class="group-toc" data-cat-key="${esc(catKey)}">${volumes}</div>`
        : `<div class="empty group-empty">
             <div class="big">📚</div>
             <p>这个课程组还没有课程。</p>
             <p><button class="btn" id="btn-group-home" type="button">返回书架</button></p>
           </div>`
    }`;

  if (target) {
    const resume = document.getElementById('btn-group-resume');
    if (resume) {
      resume.onclick = () => stashRestoreAndGo(target.courseId, target.file, target.y);
    }
  }
  document.querySelectorAll('[data-volume-resume]').forEach((link) => {
    link.onclick = (e) => {
      const cid = link.dataset.volumeResume;
      const course = members.find((c) => c.id === cid);
      const file = course ? resumeFile(course, lastRead) : null;
      if (!course || !file) return;
      e.preventDefault();
      stashRestoreAndGo(cid, file, resumeY(lastRead, cid, file));
    };
  });
}

// Progress changed without a full re-render (ticking a lesson on the course
// page): repaint the visible counters in place — the hero pill/bar and, if the
// home cards are on screen, that course's stat/bar. Keeps the scroll position.
function syncCourseStats(course, progress = state.progress) {
  if (!course) return;
  const lessons = course.lessons || [];
  const stats = courseStats(lessons, progress);

  const hero = app.querySelector('.hero');
  if (hero) {
    const pill = hero.querySelector('.pill');
    if (pill) {
      pill.textContent = `${stats.done}/${stats.total} 已完成`;
      pill.classList.toggle('good', stats.total > 0 && stats.done === stats.total);
    }
    const bar = hero.querySelector('.bar > span');
    if (bar) bar.style.width = `${stats.pct}%`;
  }

  if (Array.isArray(course.lessons) && course.lessons.length) {
    const card = [...app.querySelectorAll('.card[data-course]')].find(
      (el) => el.dataset.course === course.id,
    );
    if (card) {
      const stat = card.querySelector('.stat');
      if (stat) {
        stat.textContent = `${stats.done}/${stats.total}`;
        stat.classList.toggle('good', stats.total > 0 && stats.done === stats.total);
      }
      const bar = card.querySelector('.bar > span');
      if (bar) bar.style.width = `${stats.pct}%`;
    }
  }
}

function emptyState() {
  return `
    <div class="empty">
      <div class="big">📚</div>
      <p>还没有学习主题。</p>
      <p class="small faint">用 <code>teach</code> 在某个课程目录里生成的内容会自动出现在这里。</p>
    </div>`;
}

// ---------------------------------------------------------------- course ----

// --- course associations (catalogue metadata, all fields optional) -----------
// The detail payload is expected to carry group/color/tags/summary/series/
// prev/next/related. Older payloads (or a config without metadata) omit them,
// so everything here defaults to empty and simply renders less.

function refId(ref) {
  if (typeof ref === 'string') return ref.trim();
  if (ref && typeof ref === 'object') return String(ref.id || ref.courseId || '').trim();
  return '';
}

function refTitle(ref) {
  return ref && typeof ref === 'object' && typeof ref.title === 'string'
    ? ref.title.trim()
    : '';
}

function seriesName(series) {
  if (typeof series === 'string') return series.trim();
  if (series && typeof series === 'object' && typeof series.name === 'string') {
    return series.name.trim();
  }
  return '';
}

// Resolve a prev/next/related reference to { id, title, group, color, tags }.
// Explicit metadata wins; the cached home list fills in titles for bare ids
// (related is an id list in the catalogue). Unknown ids are dropped, matching
// the server-side "invalid targets are ignored" rule.
function linkTarget(ref, currentId) {
  const id = refId(ref);
  if (!id || id === currentId) return null;
  const cached = state.courses.find((x) => x.id === id) || null;
  const title = refTitle(ref) || (cached && cached.title) || '';
  if (!title) return null;
  return {
    id,
    title,
    group: (ref && ref.group) || (cached && cached.group) || '',
    color: (ref && ref.color) || (cached && cached.color) || '',
    tags: courseTags(ref && ref.tags ? ref : cached),
  };
}

function relatedCard(link) {
  return `
    <a class="card relcard" data-rel-id="${esc(link.id)}" data-cat-key="${courseCat(link)}"
       title="${esc(link.title)}" href="${courseResumeHash(link.id)}">
      <span class="tile">${esc(link.title.trim().charAt(0) || '?')}</span>
      <div class="tile-txt">
        <h3>${esc(link.title)}</h3>
        ${link.group ? `<div class="meta"><span>${esc(link.group)}</span></div>` : ''}
      </div>
    </a>`;
}

// Build the block below the hero. Each subsection disappears when it has no
// data; the whole section is hidden unless at least one has something.
function courseExtraHTML(c, homeCourse) {
  const tags = courseTags(c.tags ? c : homeCourse || {});
  const group = c.group || (homeCourse && homeCourse.group) || '';
  const groupId = c.groupId || (homeCourse && homeCourse.groupId) || '';
  const groupIndex = Number(c.groupIndex ?? (homeCourse && homeCourse.groupIndex)) || 0;
  const groupTotal = Number(c.groupTotal ?? (homeCourse && homeCourse.groupTotal)) || 0;
  const volumeLabel =
    groupIndex && groupTotal
      ? `第 ${groupIndex} 册 / 共 ${groupTotal} 册`
      : groupIndex
        ? `第 ${groupIndex} 册`
        : '';
  const color = c.color || (homeCourse && homeCourse.color) || '';
  const summary =
    (typeof c.summary === 'string' && c.summary.trim()) ||
    (homeCourse && typeof homeCourse.summary === 'string' && homeCourse.summary.trim()) ||
    '';
  const name = seriesName(c.series) || seriesName(homeCourse && homeCourse.series);
  const prev = linkTarget(c.prev ?? (homeCourse && homeCourse.prev), c.id);
  const next = linkTarget(c.next ?? (homeCourse && homeCourse.next), c.id);
  const rawRelated = Array.isArray(c.related)
    ? c.related
    : Array.isArray(homeCourse && homeCourse.related)
      ? homeCourse.related
      : [];
  // Same-group volumes are listed by groupSiblingsHTML below, with their
  // volume number and reading progress; keeping them in 相关课程 too would show
  // the same ten cards twice. Manual cross-group links stay here.
  const siblingIds = new Set();
  if (groupId) {
    const catalogGroup = (state.groups || []).find((g) => g && g.id === groupId);
    if (catalogGroup && Array.isArray(catalogGroup.courses) && catalogGroup.courses.length > 1) {
      for (const id of catalogGroup.courses) siblingIds.add(id);
    }
  }
  const related = [];
  for (const ref of rawRelated) {
    const link = linkTarget(ref, c.id);
    if (link && !siblingIds.has(link.id) && !related.some((x) => x.id === link.id)) {
      related.push(link);
    }
  }

  const hasMeta = !!(group || tags.length || summary);
  const hasSeries = !!(name || prev || next);
  if (!hasMeta && !hasSeries && !related.length) return '';

  const seriesLink = (link, dir) => `
    <a class="series-link" href="${courseResumeHash(link.id)}">
      <span class="sl-dir">${dir === 'prev' ? '‹ 上一篇' : '下一篇 ›'}</span>
      <span class="sl-title">${esc(link.title)}</span>
    </a>`;

  return `
    <section class="course-extra" aria-label="课程信息">
      ${hasMeta
        ? `<div class="course-meta">
            ${
              group
                ? groupId
                  ? `<a class="meta-pill group-pill group-link" data-cat-key="${courseCat({
                      group,
                      color,
                    })}" href="${esc(groupHash(groupId))}">${esc(group)}${
                      volumeLabel ? ` · ${esc(volumeLabel)}` : ''
                    } ›</a>`
                  : `<span class="meta-pill group-pill" data-cat-key="${courseCat({
                      group,
                      color,
                    })}">${esc(group)}${volumeLabel ? ` · ${esc(volumeLabel)}` : ''}</span>`
                : ''
            }
            ${tags.map((t) => `<span class="meta-pill tag-pill">${esc(t)}</span>`).join('')}
          </div>
          ${summary ? `<p class="course-summary">${esc(summary)}</p>` : ''}`
        : ''}
      ${hasSeries
        ? `<div class="series-nav">
            ${name ? `<span class="series-name">系列 · ${esc(name)}</span>` : '<span class="series-name">系列</span>'}
            ${prev ? seriesLink(prev, 'prev') : ''}
            ${next ? seriesLink(next, 'next') : ''}
          </div>`
        : ''}
      ${related.length
        ? `<div class="related">
            <div class="section-title">相关课程</div>
            <div class="cards related-cards">${related.map(relatedCard).join('')}</div>
          </div>`
        : ''}
    </section>`;
}

// Other volumes in the same catalogue group, so a reader who landed on one
// book (from search, the shelf or a deep link) can step sideways without
// going back through the omnibus page.
function groupSiblingsHTML(c, homeCourse, courses) {
  const list = Array.isArray(courses) ? courses : [];
  const groupId = (homeCourse && homeCourse.groupId) || c.groupId || '';
  const groupName = (homeCourse && homeCourse.group) || c.group || '';
  let members = [];
  if (groupId) {
    const found = (state.groups || []).find((g) => g && g.id === groupId);
    if (found && Array.isArray(found.courses)) {
      members = found.courses.map((id) => list.find((x) => x && x.id === id)).filter(Boolean);
    }
  }
  if (!members.length && groupName) members = list.filter((x) => x && x.group === groupName);
  if (members.length <= 1) return '';
  const rows = members
    .map((course, index) => {
      const current = course.id === c.id;
      const stats = courseProgress(course);
      const meta = [
        `第 ${index + 1} 册`,
        stats.total ? `${stats.done}/${stats.total} 讲` : '暂无讲义',
      ].join(' · ');
      const href = `#/c/${encodeURIComponent(course.id)}`;
      return `<a class="card relcard sibling${current ? ' current' : ''}" href="${esc(href)}"${
        current ? ' aria-current="page"' : ''
      } title="${esc(course.title)}">
      <span class="tile">${esc(String(course.title || '?').trim().charAt(0) || '?')}</span>
      <div class="tile-txt">
        <h3>${esc(course.title)}</h3>
        <div class="meta"><span>${esc(meta)}</span></div>
      </div>
    </a>`;
    })
    .join('');
  return `<div class="related group-siblings">
    <div class="section-title">本组其它册 · ${esc(groupName)}（${members.length} 册）</div>
    <div class="cards related-cards">${rows}</div>
  </div>`;
}

// 300 字/分钟 is a comfortable Chinese reading pace. The estimate answers
// "can I finish this in one sitting?"; it is planning information, not a timer.
const CHARS_PER_MINUTE = 300;

function readingMinutes(words) {
  const n = Number(words);
  return Number.isFinite(n) && n > 0 ? Math.max(1, Math.round(n / CHARS_PER_MINUTE)) : 0;
}

function durationLabel(minutes) {
  if (!minutes) return '';
  if (minutes < 60) return `约 ${minutes} 分钟`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `约 ${hours} 小时 ${rest} 分` : `约 ${hours} 小时`;
}

async function renderCourse(id) {
  setTopbar(`
    <button class="back" id="btn-back">‹ 返回</button>
    <div class="spacer"></div>
    ${themeButtonHTML()}
    ${STATIC ? '' : '<button class="iconbtn" id="btn-more" title="更多">⋯</button>'}
  `);
  document.getElementById('btn-back').onclick = () => go('#/');
  app.innerHTML = '<div class="spinner">加载中…</div>';

  let detail;
  try {
    detail = await loadCourse(id);
  } catch (err) {
    setTopbar(`<button class="back" id="btn-back">‹ 返回</button>`);
    document.getElementById('btn-back').onclick = () => go('#/');
    app.innerHTML = `<div class="empty"><div class="big">⚠︎</div>${esc(err.message)}</div>`;
    return;
  }

  state.course = detail.course;
  state.progress = detail.progress || {};
  const c = detail.course;

  if (!STATIC) {
    document.getElementById('btn-more').onclick = () => {
      if (confirm(`删除主题「${c.title}」？\n（会移动到 courses/.trash，可恢复）`)) {
        api(`/api/courses/${encodeURIComponent(c.id)}`, { method: 'DELETE' })
          .then(() => {
            toast('已移入回收站');
            go('#/');
          })
          .catch((e) => toast(e.message));
      }
    };
  }

  const done = c.lessons.filter((l) => (state.progress[l.file] || {}).status === 'done').length;
  // The detail payload carries no group (only the home list does), so resolve
  // the category from the cached list — fetching it once on a cold deep link.
  let homeCourse = state.courses.find((x) => x.id === id);
  if (!homeCourse) {
    try {
      state.courses = await listCourses();
      homeCourse = state.courses.find((x) => x.id === id);
    } catch {
      // offline / transient — hero just falls back to the neutral colour
    }
  }
  const catKey = courseCat({
    group: c.group || (homeCourse && homeCourse.group),
    color: c.color || (homeCourse && homeCourse.color),
  });
  const extra = courseExtraHTML(c, homeCourse);
  const siblings = groupSiblingsHTML(c, homeCourse, state.courses);
  // The detail payload now carries `cover`; the cached list is the fallback for
  // an older server response. Decorative: the title is printed beside it.
  const heroArt = coverArtHTML(
    { id: c.id, cover: c.cover || (homeCourse && homeCourse.cover) || null },
    STATIC,
    { className: 'hero-art' },
  );
  const lastRead = readLastRead();
  // Where "继续读" lands: the lesson this course was last left on, else the
  // first lesson (same rule as the shelf cover), with the position it was left
  // at. The course page is now the secondary door, so it needs this entry most.
  const resume = resumeFile(c, lastRead);
  const resumeIdx = resume ? c.lessons.findIndex((l) => l.file === resume) : -1;
  const resumeLabel =
    resumeIdx >= 0 ? lessonTitle(c.lessons[resumeIdx].title) || `第 ${resumeIdx + 1} 讲` : '';
  const resumeIsLastRead = !!(resume && (lastRead[c.id] || {}).file === resume);
  const finished = !!c.counts.lessons && done === c.counts.lessons;
  const ctaVerb = finished ? '再读' : resumeIsLastRead ? '继续读' : '开始读';
  const totalWords = c.lessons.reduce((n, l) => n + (Number(l.words) || 0), 0);
  const totalMinutes = readingMinutes(totalWords);
  // A zero-count tab is a dead end; leaving it out keeps the tab bar honest.
  const tabs = [['lessons', `课程 ${c.counts.lessons}`]];
  if (c.counts.reference) tabs.push(['reference', `参考 ${c.counts.reference}`]);
  if (c.counts.records) tabs.push(['records', `学习记录 ${c.counts.records}`]);
  if (c.hasResources) tabs.push(['resources', '资源']);
  if (c.hasNotes) tabs.push(['notes', '备注']);

  app.innerHTML = `
    <div class="hero${heroArt ? ' has-art' : ''}" data-cat-key="${catKey}">
      ${heroArt ? `<div class="hero-head">${heroArt}<h1>${esc(c.title)}</h1></div>` : `<h1>${esc(c.title)}</h1>`}
      <div class="meta">
        <span class="pill ${finished ? 'good' : ''}">${done}/${c.counts.lessons} 已完成</span>
        ${c.counts.lessons ? `<span class="hero-len">${c.counts.lessons} 讲${totalMinutes ? ` · ${durationLabel(totalMinutes)}` : ''}</span>` : ''}
        <button class="linkbtn" id="btn-toggle-mission">课程说明</button>
        <span class="dirpath">courses/${esc(c.id)}</span>
      </div>
      ${c.counts.lessons ? `<div class="bar"><span style="width:${c.counts.lessons ? Math.round((done / c.counts.lessons) * 100) : 0}%"></span></div>` : ''}
      ${resume ? `<button class="hero-cta" id="btn-resume" type="button">
        <span class="cta-k">${ctaVerb}${resumeIdx >= 0 ? ` · 第 ${resumeIdx + 1} 讲` : ''}</span>
        <span class="cta-t">${esc(resumeLabel)}</span>
      </button>` : ''}
    </div>
    <div id="mission" class="prose" hidden style="margin-top:14px">${c.missionHtml || '<p class="faint">尚未填写 MISSION.md</p>'}</div>
    ${extra}
    ${siblings}
    <div class="tabs" id="tabs">
      ${tabs.map(([k, label], i) => `<button data-tab="${k}" class="${i === 0 ? 'active' : ''}">${esc(label)}</button>`).join('')}
    </div>
    <div id="tabpanel"></div>
  `;

  // Related-course cards and series neighbours open the target course in the
  // reader now; the explicit handler keeps working when the hash is unchanged.
  document.querySelectorAll('[data-rel-id]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href) return;
      e.preventDefault();
      go(href);
    });
  });

  document.getElementById('btn-toggle-mission').onclick = () => {
    const m = document.getElementById('mission');
    m.hidden = !m.hidden;
  };

  if (resume) {
    const btn = document.getElementById('btn-resume');
    if (btn) {
      btn.onclick = () => stashRestoreAndGo(c.id, resume, resumeY(lastRead, c.id, resume));
    }
  }

  const panel = document.getElementById('tabpanel');
  const renderTab = (key) => {
    document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === key));
    // Long tab bars overflow on a phone — keep the active tab visible.
    document.querySelector('#tabs button.active')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    if (key === 'lessons') panel.innerHTML = lessonRows(c.lessons);
    else if (key === 'reference') panel.innerHTML = docRows(c.reference);
    // Reference pages and learning records are files in the reader's catalogue,
    // so they are listed (and clickable) exactly like lessons — the records used
    // to render as inert articles with no way into the reader.
    else if (key === 'records')
      panel.innerHTML = c.records.length ? docRows(c.records) : emptyPanel('还没有学习记录。');
    else if (key === 'resources') panel.innerHTML = `<div class="prose">${c.resourcesHtml || emptyPanel('（空）')}</div>`;
    else if (key === 'notes') panel.innerHTML = `<div class="prose">${c.notesHtml || emptyPanel('（空）')}</div>`;

    // Every row-bearing tab shares one wiring pass; the handlers only exist on
    // the rows that are actually on screen.
    wireCourseRows(c);
  };

  document.querySelectorAll('#tabs button').forEach((b) => {
    b.onclick = () => renderTab(b.dataset.tab);
  });
  renderTab('lessons');
}

function emptyPanel(text) {
  return `<p class="faint small" style="padding:20px 4px">${esc(text)}</p>`;
}

function lessonTitle(title) {
  const text = String(title || '').trim();
  // The row already shows 01/02/…, so "第 1 讲 · " is duplicate noise.
  return text.replace(/^第\s*[0-9一二三四五六七八九十百]+\s*讲\s*[·:：.\-—]?\s*/, '') || text;
}

// Human label for a route the iframe just landed on. The course is usually in
// memory (a link inside the same course); for a cross-course jump fall back to
// the file name.
function routeLabel({ courseId, kind, file }) {
  let course = state.course && state.course.id === courseId ? state.course : null;
  if (!course && state.group && Array.isArray(state.group.courses)) {
    course = state.group.courses.find((item) => item.id === courseId) || null;
  }
  if (!course && Array.isArray(state.courses)) {
    course = state.courses.find((item) => item.id === courseId) || null;
  }
  const list =
    course && (kind === 'lessons' ? course.lessons : kind === 'reference' ? course.reference : course.records);
  const hit = Array.isArray(list) ? list.find((d) => d.file === file) : null;
  return hit && hit.title ? lessonTitle(hit.title) : file.replace(/\.html?$/i, '');
}

function lessonRows(lessons) {
  if (!lessons.length) return emptyPanel('还没有课程。让 teach 在这个目录里生成讲义吧。');
  // The first not-done lesson is where this course resumes.
  const nextIdx = lessons.findIndex((l) => (state.progress[l.file] || {}).status !== 'done');
  return `<div class="rows">${lessons
    .map((l, i) => {
      const done = (state.progress[l.file] || {}).status === 'done';
      const isNext = i === nextIdx;
      const words = Number(l.words) || 0;
      const minutes = readingMinutes(words);
      const meta = [words ? `${words} 字` : '', minutes ? `约 ${minutes} 分钟` : '']
        .filter(Boolean)
        .join(' · ');
      const sub = isNext ? `继续读${meta ? ` · ${meta}` : ''}` : meta;
      return `
      <div class="row ${done ? 'done' : ''} ${isNext ? 'next-up' : ''}" data-open="1" data-file="${esc(l.file)}" title="${esc(l.title)}">
        <span class="idx">${String(i + 1).padStart(2, '0')}</span>
        <div class="body">
          <div class="t">${esc(lessonTitle(l.title))}</div>
          ${sub ? `<div class="s">${sub}</div>` : ''}
        </div>
        <button class="check ${done ? 'on' : ''}" data-toggle="${esc(l.file)}" title="标记完成">✓</button>
      </div>`;
    })
    .join('')}</div>`;
}

function docRows(docs) {
  if (!docs.length) return emptyPanel('还没有参考资料。');
  return `<div class="rows">${docs
    .map(
      (d) => `
      <div class="row" data-openref="1" data-file="${esc(d.file)}" data-kind="${esc(d.kind)}">
        <span class="idx">§</span>
        <div class="body"><div class="t">${esc(d.title)}</div><div class="s"><span class="dev">${esc(d.file)}</span></div></div>
        <span class="faint">›</span>
      </div>`,
    )
    .join('')}</div>`;
}

// One click-wiring pass for every list a course page can show: lesson rows
// (with their done toggle), reference rows and learning-record rows. The three
// used to be split, and the 参考/学习记录 tabs got no handler at all — the rows
// looked tappable and did nothing.
function wireCourseRows(course) {
  document.querySelectorAll('[data-toggle]').forEach((btn) => {
    btn.onclick = async (e) => {
      e.stopPropagation();
      const file = btn.dataset.toggle;
      const row = btn.closest('.row');
      const wasDone = btn.classList.contains('on');
      const nowDone = !wasDone;
      const before = state.progress[file]; // exact prior value, for rollback
      // Optimistic update; if the write fails we put every bit of it back.
      btn.classList.toggle('on', nowDone);
      if (row) row.classList.toggle('done', nowDone);
      state.progress[file] = nowDone ? { status: 'done' } : undefined;
      syncCourseStats(course);
      try {
        await setProgress(course.id, file, nowDone ? 'done' : 'none');
      } catch (err) {
        if (before === undefined) delete state.progress[file];
        else state.progress[file] = before;
        btn.classList.toggle('on', wasDone);
        if (row) row.classList.toggle('done', wasDone);
        syncCourseStats(course);
        toast(`${err.message} — 未保存，再点一次重试`);
      }
    };
  });
  document.querySelectorAll('[data-open]').forEach((row) => {
    row.onclick = () => go(readerHash(course.id, 'lessons', row.dataset.file));
  });
  document.querySelectorAll('[data-openref]').forEach((row) => {
    row.onclick = () => go(readerHash(course.id, row.dataset.kind, row.dataset.file));
  });
}

// Reader typography and page preferences. Two pipelines share one store:
// the reflow engine maps prefs to CSS variables on the content container; the
// legacy iframe keeps its zoom + injected stylesheet, mapped from the same v2
// values. Every stored value goes through resolveReaderPrefs, so corrupt or
// out-of-range data can never throw and never escapes the allowed sets.

// Font step → px (engine) and → zoom (legacy iframe). Steps: 16/18/20/22.
const FONT_PX_BY_STEP = [16, 18, 20, 22];
const FONT_SCALE_BY_STEP = [0.85, 1, 1.15, 1.3];

// Read order: lc:reader-prefs → legacy lc:font-scale (older builds) → defaults.
// A v1 record (no `v`) or an invalid value is resolved to v2 and written back
// on first read; the legacy key is removed so the two can never disagree.
function readerPrefs() {
  let raw = null;
  try {
    raw = localStorage.getItem(PREFS_KEY);
  } catch {
    raw = null;
  }
  if (raw == null) {
    let legacy = null;
    try {
      legacy = localStorage.getItem(LEGACY_FONTSCALE_KEY);
    } catch {
      legacy = null;
    }
    if (legacy != null) return writeReaderPrefs(resolveReaderPrefs(legacy));
  }
  const prefs = resolveReaderPrefs(raw);
  if (raw !== JSON.stringify(prefs)) {
    // v1 shape, non-canonical JSON, or an out-of-range value: persist the
    // resolved v2 object so the next read is a no-op (Scenario: 旧偏好就近迁移).
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // storage disabled — the resolved value still applies for this visit
    }
  }
  return prefs;
}

function writeReaderPrefs(prefs) {
  const clean = resolveReaderPrefs(prefs);
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(clean));
  } catch {
    // storage disabled — the choice still applies for this visit
  }
  try {
    localStorage.removeItem(LEGACY_FONTSCALE_KEY);
  } catch {
    // nothing to clean up then
  }
  return clean;
}

function applyReaderFontScale(fontStep) {
  const frame = document.getElementById('r-frame');
  if (!frame) return;
  const scale = FONT_SCALE_BY_STEP[fontStep] ?? 1;
  try {
    const doc = frame.contentDocument;
    if (doc && doc.body) doc.body.style.zoom = scale === 1 ? '' : String(scale);
  } catch {
    // cross-origin document — nothing to scale
  }
}

// Legacy pipeline: line height and reading width live inside the lesson
// document, so they are injected as <style id="lc-reader-prefs">. The default
// tier injects nothing, leaving the lesson's own layout untouched, and the tag
// is removed again if every setting returns to default. Runs on each iframe
// load: an in-lesson link replaces the document (and its injected styles).
function applyReaderStyle(prefs) {
  const frame = document.getElementById('r-frame');
  if (!frame) return;
  let doc;
  try {
    doc = frame.contentDocument;
  } catch {
    return; // cross-origin — nothing to inject
  }
  if (!doc || !doc.head) return;
  const existing = doc.getElementById('lc-reader-prefs');
  const decl = [];
  if (prefs.lineHeight) decl.push(`line-height: ${prefs.lineHeight} !important;`);
  if (prefs.measure) {
    decl.push(`max-width: ${prefs.measure}px;`);
    decl.push('margin-left: auto;');
    decl.push('margin-right: auto;');
  }
  if (!decl.length) {
    if (existing) existing.remove();
    return;
  }
  const style = existing || doc.createElement('style');
  if (!existing) {
    style.id = 'lc-reader-prefs';
    doc.head.appendChild(style);
  }
  style.textContent = `body { ${decl.join(' ')} }`;
}

function applyReaderPrefs(prefs) {
  const content = document.getElementById('lc-content');
  if (content) {
    applyEnginePrefs(content, prefs);
    return;
  }
  applyReaderFontScale(prefs.fontStep);
  applyReaderStyle(prefs);
}

// Engine pipeline: prefs are CSS custom properties on the content container, so
// font size / line height / measure / paper change instantly without touching
// any lesson markup. `null` means the frozen default tier (18px/1.8/720px).
function applyEnginePrefs(content, prefs) {
  const size = FONT_PX_BY_STEP[prefs.fontStep] ?? 18;
  content.style.setProperty('--lc-font-size', `${size}px`);
  content.style.setProperty('--lc-line-height', String(prefs.lineHeight ?? 1.8));
  content.style.setProperty('--lc-measure', `${prefs.measure ?? 720}px`);
  const reader = content.closest('.reader');
  if (!reader) return;
  // The paged scroll surface is a sibling of the content, so the measure also
  // has to live on the reader for the two to align.
  reader.style.setProperty('--lc-measure', `${prefs.measure ?? 720}px`);
  reader.dataset.paper = prefs.paper;
  setReaderPageMode(reader, prefs.pageMode);
}

// The typography sheet tiers. `null` is the default tier: it removes the
// override instead of writing a magic value. Numeric keys are parsed back to
// numbers; paper/pageMode are strings.
const PREF_TIERS = [
  ['fontStep', '字号', [[0, '16'], [1, '18'], [2, '20'], [3, '22']]],
  ['lineHeight', '行距', [[null, '默认'], [1.6, '1.6'], [1.8, '1.8'], [2, '2.0']]],
  ['measure', '宽度', [[null, '默认'], [620, '620'], [720, '720'], [840, '840']]],
  ['paper', '纸张', [['auto', '自动'], ['warm', '暖白'], ['sepia', '米色'], ['dark', '夜间']]],
  ['pageMode', '翻页', [['scroll', '滚动'], ['paged', '左右']]],
];
const PREF_NUMERIC_KEYS = new Set(['fontStep', 'lineHeight', 'measure']);

function prefValueFromSeg(key, raw) {
  if (raw === '') return null;
  return PREF_NUMERIC_KEYS.has(key) ? Number(raw) : raw;
}

function prefsRowsHTML(prefs) {
  return PREF_TIERS.map(
    ([key, label, options]) => `
            <div class="rprefs-row">
              <span class="rprefs-label">${label}</span>
              <div class="rprefs-opts">${options
                .map(([value, text]) => {
                  const on = String(prefs[key] ?? '') === String(value ?? '');
                  return `<button type="button" class="rseg ${on ? 'on' : ''}" data-pref="${key}" data-value="${
                    value == null ? '' : value
                  }" aria-pressed="${on}">${text}</button>`;
                })
                .join('')}</div>
            </div>`,
  ).join('');
}

function paintPrefSegs(prefs) {
  const panel = document.getElementById('r-prefs');
  if (!panel) return;
  panel.querySelectorAll('.rseg').forEach((btn) => {
    const on = String(prefs[btn.dataset.pref] ?? '') === btn.dataset.value;
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}

// Only one reader overlay is open at a time; passing null closes both.
const READER_PANELS = [
  ['r-cat-panel', 'r-cat'],
  ['r-prefs', 'r-font'],
];

function setReaderPanel(openId) {
  for (const [panelId, btnId] of READER_PANELS) {
    const panel = document.getElementById(panelId);
    const btn = document.getElementById(btnId);
    const open = openId === panelId;
    if (panel) {
      panel.hidden = !open;
      if (open) {
        // Bring the lesson you're on into view (long courses overflow the sheet).
        const cur = panel.querySelector('.rrow.on');
        if (cur && typeof cur.scrollIntoView === 'function') cur.scrollIntoView({ block: 'center' });
      }
    }
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
}

function anyReaderPanelOpen() {
  return READER_PANELS.some(([panelId]) => {
    const panel = document.getElementById(panelId);
    return !!panel && !panel.hidden;
  });
}

// ---------------------------------------------------------------- reader ----

// ------------------------------------------------------- reflow engine ----
// Pipeline: fetch the fragment → validate against the one content contract →
// sanitize with the same vocabulary → inject into the parent-page container.
// Anything else (legacy full HTML, a fragment that fails validation, a failed
// fetch) falls through to the iframe pipeline, which stays byte-for-byte the
// pre-change path.

// Per-lesson paged fallback: a lesson whose unbreakable figure/table cannot fit
// a column is remembered for this visit and opened in scroll mode ("按讲记忆
// 一次"). Keyed `course/kind/file`.
const pagedOverflowLessons = new Set();
let activeReaderKey = null;
let readerChromeDestroy = null;

function destroyReaderChrome() {
  if (!readerChromeDestroy) return;
  try {
    readerChromeDestroy();
  } catch {
    // the reader DOM is gone already — nothing to unhook
  }
  readerChromeDestroy = null;
}

// Probe the lesson as text before deciding on a pipeline. The result carries
// the status instead of a bare null, because "legacy full HTML" (200, not a
// fragment) and "the file is missing" (404) are different outcomes: one falls
// through to the iframe, the other must show an error with a retry.
// `status: 0` means the request never produced a response (offline, `file://`,
// a blocked fetch) — the iframe still gets its chance there, since a file://
// page can load its sibling documents even when `fetch` refuses.
async function fetchLessonText(url) {
  try {
    const res = await fetch(url, { headers: { Accept: 'text/html' }, cache: 'no-store' });
    const type = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok) return { ok: false, status: res.status, text: null };
    // An auth/error endpoint can answer 200 with JSON; never feed that to the
    // engine (or the iframe) as if it were a lesson.
    if (type.includes('application/json')) return { ok: false, status: 0, text: null };
    return { ok: true, status: res.status, text: await res.text() };
  } catch {
    return { ok: false, status: 0, text: null };
  }
}

// A lesson that could not be loaded must say so. Before this, the mask came
// down and the reader sat on an empty body with no way to tell whether the app
// was slow or the file was gone. The error keeps the bars (返回/课程信息) usable.
function readerErrorHTML(message) {
  return `<div class="reader-error" id="r-error" role="alert">
      <div class="big">⚠︎</div>
      <p>${esc(message)}</p>
      <p class="small faint">${esc(activeReaderKey || '')}</p>
      <button class="btn" id="r-retry" type="button">重试</button>
    </div>`;
}

function wireReaderRetry() {
  const btn = document.getElementById('r-retry');
  if (btn) btn.onclick = () => render();
}

// The iframe cannot report an HTTP status, so a failed load is recognised by
// the document it ends up on: same-origin and either empty, or the server's
// plain-text 404 body. An `about:blank` frame is a load still in flight (the
// browser also dispatches `load` for the initial empty document), never a
// verdict. A cross-origin document cannot be inspected and is trusted.
function frameLoadFailed(frame) {
  let doc;
  try {
    doc = frame.contentDocument;
  } catch {
    return false; // cross-origin — nothing to judge
  }
  if (!doc) return false;
  try {
    if (frame.contentWindow.location.href === 'about:blank') return false;
  } catch {
    return false;
  }
  const body = doc.body;
  if (!body || !body.innerHTML.trim()) return true;
  const text = String(body.textContent || '').trim();
  return body.children.length === 0 && /^404\b/i.test(text);
}

// Swap the iframe for the error panel (a late failure: the frame loaded but the
// page it loaded is useless). No position is recorded for a page that never
// rendered, so pagehide cannot write a 0 over a real one.
function paintReaderFailure(frame, message) {
  activeReader = null;
  activeReaderY = null;
  const load = document.getElementById('r-load');
  if (load) load.hidden = true;
  frame.outerHTML = readerErrorHTML(message);
  wireReaderRetry();
}

// True while the user has a non-empty text selection — in the page or inside
// the legacy iframe. The chrome must not fold away over the selection handles.
function readerSelectionActive(frame = null) {
  try {
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed && String(sel).trim()) return true;
  } catch {
    // selection API unavailable — treat as no selection
  }
  if (frame) {
    try {
      const sel = frame.contentWindow.getSelection();
      if (sel && !sel.isCollapsed && String(sel).trim()) return true;
    } catch {
      // cross-origin frame — no selection we can see
    }
  }
  return false;
}

function readerInteractiveTarget(target) {
  if (!target || typeof target.closest !== 'function') return null;
  return target.closest(
    'a[href], button, summary, input, textarea, select, label, [role="button"], [contenteditable="true"]',
  );
}

// Chrome is for reading, not for scrolling: any meaningful scroll folds the
// bars away and scrolling never brings them back (including scrolling up to
// re-read a paragraph). A deliberate tap on non-interactive content toggles
// them; links, summaries and buttons keep working on the first tap. There is
// deliberately no idle timer, and a live selection or open sheet pins the bars
// visible.
//
// The hidden state is `pointer-events: none` on the bars only, so taps land on
// the lesson underneath. Returns the controls needed by the content handlers;
// scroll handlers must call onScroll.
function wireReaderChrome(reader, { scroll = null, frame = null } = {}) {
  let lastY = null;
  let destroyed = false;

  const isHidden = () => reader.classList.contains('chrome-hidden');
  const currentY = () => {
    if (frame) {
      try {
        return frame.contentWindow.scrollY || 0;
      } catch {
        return 0;
      }
    }
    if (!scroll) return 0;
    if (reader.dataset.pageMode === 'paged') return scroll.scrollLeft || 0;
    return scroll.scrollTop || 0;
  };
  const hide = () => {
    if (destroyed) return;
    if (anyReaderPanelOpen() || readerSelectionActive(frame)) return;
    setHidden(true);
  };
  const show = () => {
    if (destroyed) return;
    setHidden(false);
  };
  const toggle = () => {
    if (destroyed) return;
    if (anyReaderPanelOpen() || readerSelectionActive(frame)) {
      show();
      return;
    }
    setHidden(!isHidden());
  };
  // Hidden bars leave the layout flow (styles.css), which moves the content's
  // top edge up by the bar height. Shift scrollTop by the same amount so the
  // line under the thumb stays put when they slide back in. Only the engine
  // pipeline has a scroll container to compensate; the legacy iframe keeps its
  // own scroll state and no course ships in that format any more.
  const setHidden = (hidden) => {
    if (reader.classList.contains('chrome-hidden') === hidden) return;
    const before = scroll ? scroll.getBoundingClientRect().top : null;
    reader.classList.toggle('chrome-hidden', hidden);
    if (!scroll || before == null) return;
    const delta = before - scroll.getBoundingClientRect().top;
    if (!delta) return;
    scroll.scrollTop -= delta;
    lastY = currentY();
  };
  const onScroll = () => {
    // A paged-mode scroll is a page turn, not a reading scroll. The bars stay
    // under explicit tap control there.
    if (reader.dataset.pageMode === 'paged') return;
    if (isHidden()) return;
    const y = currentY();
    if (lastY == null) {
      lastY = y;
      return;
    }
    const delta = y - lastY;
    if (Math.abs(delta) < 6) return;
    lastY = y;
    hide();
  };
  const onSelectionChange = () => {
    if (readerSelectionActive(frame)) show();
  };
  const onFrameClick = (event) => {
    if (destroyed || readerSelectionActive(frame)) return;
    if (readerInteractiveTarget(event.target)) return;
    toggle();
  };

  reader.addEventListener('keydown', show);
  document.addEventListener('selectionchange', onSelectionChange);
  if (frame) {
    // Inside the legacy iframe the parent never sees the tap (different
    // document), so the selection/keyboard/tap hooks live on its own document.
    try {
      frame.contentDocument.addEventListener('selectionchange', onSelectionChange);
      frame.contentDocument.addEventListener('click', onFrameClick);
      frame.contentDocument.addEventListener('keydown', show);
    } catch {
      // cross-origin frame — page-level listeners still work
    }
  }
  // Start from the restored position, so the first real scroll folds the bars
  // instead of being mistaken for a jump from zero.
  lastY = currentY();

  return {
    onScroll,
    show,
    hide,
    toggle,
    isHidden,
    destroy() {
      destroyed = true;
      document.removeEventListener('selectionchange', onSelectionChange);
      try {
        if (frame) {
          frame.contentDocument.removeEventListener('selectionchange', onSelectionChange);
          frame.contentDocument.removeEventListener('click', onFrameClick);
          frame.contentDocument.removeEventListener('keydown', show);
        }
      } catch {
        // gone already
      }
    },
  };
}

// Continue-scroll navigation. Only once the container is already at an edge,
// dragging or wheeling further in that direction for a short distance opens
// the neighbouring lesson. A normal flick that merely lands at the end never
// jumps on its own; in paged mode the same rule applies horizontally.
function wireReaderEdgeScroll(scroll, { reader, onEdge }) {
  const TOUCH_PULL = 56;
  const WHEEL_PULL = 80;
  const COOLDOWN = 700;
  let destroyed = false;
  let touch = null;
  let pull = 0;
  let pullEdge = null;
  let pulled = false;
  let wheelAcc = 0;
  let wheelEdge = null;
  let wheelTimer = 0;

  const isPaged = () => reader.dataset.pageMode === 'paged';
  const metrics = () => {
    if (isPaged()) {
      return {
        pos: scroll.scrollLeft || 0,
        max: Math.max(0, scroll.scrollWidth - scroll.clientWidth),
      };
    }
    return {
      pos: scroll.scrollTop || 0,
      max: Math.max(0, scroll.scrollHeight - scroll.clientHeight),
    };
  };
  const atStart = () => metrics().pos <= 2;
  const atEnd = () => {
    const m = metrics();
    return m.max <= 2 || m.pos >= m.max - 2;
  };
  const resetPull = () => {
    pull = 0;
    pullEdge = null;
  };
  const onTouchStart = (event) => {
    pulled = false;
    if (event.touches.length !== 1) {
      touch = null;
      resetPull();
      return;
    }
    const t = event.touches[0];
    touch = { id: t.identifier, x: t.clientX, y: t.clientY };
    resetPull();
  };
  const onTouchMove = (event) => {
    if (!touch || destroyed || pulled) return;
    let t = null;
    for (const item of event.touches) {
      if (item.identifier === touch.id) {
        t = item;
        break;
      }
    }
    if (!t) return;
    const dx = touch.x - t.clientX;
    const dy = touch.y - t.clientY;
    touch.x = t.clientX;
    touch.y = t.clientY;
    if (readerSelectionActive()) {
      resetPull();
      return;
    }
    let edge = null;
    let amount = 0;
    if (isPaged()) {
      if (atEnd() && dx > 0) {
        edge = 'end';
        amount = dx;
      } else if (atStart() && dx < 0) {
        edge = 'start';
        amount = -dx;
      }
    } else if (atEnd() && dy > 0) {
      edge = 'end';
      amount = dy;
    } else if (atStart() && dy < 0) {
      edge = 'start';
      amount = -dy;
    }
    if (!edge) {
      resetPull();
      return;
    }
    if (pullEdge !== edge) {
      pullEdge = edge;
      pull = 0;
    }
    pull += amount;
    if (pull < TOUCH_PULL) return;
    pulled = true;
    pull = 0;
    if (Date.now() < edgeNavLockUntil) return;
    edgeNavLockUntil = Date.now() + COOLDOWN;
    onEdge(edge);
  };
  const onTouchEnd = () => {
    touch = null;
    pulled = false;
    resetPull();
  };
  const onWheel = (event) => {
    if (destroyed || event.ctrlKey || Date.now() < edgeNavLockUntil) return;
    const unit =
      event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? scroll.clientHeight : 1;
    const dx = event.deltaX * unit;
    const dy = event.deltaY * unit;
    let edge = null;
    let amount = 0;
    if (isPaged()) {
      if (atEnd() && dx > 0) {
        edge = 'end';
        amount = dx;
      } else if (atStart() && dx < 0) {
        edge = 'start';
        amount = -dx;
      }
    } else if (atEnd() && dy > 0) {
      edge = 'end';
      amount = dy;
    } else if (atStart() && dy < 0) {
      edge = 'start';
      amount = -dy;
    }
    if (!edge) {
      wheelAcc = 0;
      wheelEdge = null;
      return;
    }
    if (wheelEdge !== edge) {
      wheelEdge = edge;
      wheelAcc = 0;
    }
    wheelAcc += amount;
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => {
      wheelAcc = 0;
      wheelEdge = null;
    }, 220);
    if (wheelAcc < WHEEL_PULL) return;
    wheelAcc = 0;
    wheelEdge = null;
    edgeNavLockUntil = Date.now() + COOLDOWN;
    onEdge(edge);
  };

  scroll.addEventListener('touchstart', onTouchStart, { passive: true });
  scroll.addEventListener('touchmove', onTouchMove, { passive: true });
  scroll.addEventListener('touchend', onTouchEnd, { passive: true });
  scroll.addEventListener('touchcancel', onTouchEnd, { passive: true });
  scroll.addEventListener('wheel', onWheel, { passive: true });
  return () => {
    destroyed = true;
    clearTimeout(wheelTimer);
    scroll.removeEventListener('touchstart', onTouchStart);
    scroll.removeEventListener('touchmove', onTouchMove);
    scroll.removeEventListener('touchend', onTouchEnd);
    scroll.removeEventListener('touchcancel', onTouchEnd);
    scroll.removeEventListener('wheel', onWheel);
  };
}

// `requested` is the stored preference; the applied mode can be `scroll` when
// this lesson overflowed a column before (remembered for the visit).
function setReaderPageMode(reader, requested) {
  if (!reader) return;
  const key = activeReaderKey || '';
  const mode = requested === 'paged' && !pagedOverflowLessons.has(key) ? 'paged' : 'scroll';
  reader.dataset.pageMode = mode;
  const scroll = document.getElementById('lc-scroll');
  if (!scroll) return;
  if (mode !== 'paged') {
    removeSnapTrack(scroll);
    return;
  }
  requestAnimationFrame(() => {
    if (!scroll.isConnected || reader.dataset.pageMode !== 'paged') return;
    syncColumnWidth(scroll);
    if (engineColumnOverflows(scroll)) {
      pagedOverflowLessons.add(key);
      reader.dataset.pageMode = 'scroll';
      removeSnapTrack(scroll);
      toast('本讲含超宽或超高图表，已切回滚动阅读');
      return;
    }
    buildSnapTrack(scroll);
  });
}

// Column width is the container's content box. cqw would do it in modern
// browsers; writing the px value keeps older engines working and guarantees the
// snap step matches the rendered column exactly.
function syncColumnWidth(scroll) {
  const content = scroll.querySelector('.lc-content');
  if (!content) return;
  const style = getComputedStyle(scroll);
  const padLeft = parseFloat(style.paddingLeft) || 0;
  const padRight = parseFloat(style.paddingRight) || 0;
  const width = Math.max(0, scroll.clientWidth - padLeft - padRight);
  if (width > 0) content.style.setProperty('--lc-column', `${width}px`);
}

// A figure/table/pre/SVG taller than the column, or a table wider than it,
// breaks CSS paging: that single lesson drops to scroll instead of clipping.
function engineColumnOverflows(scroll) {
  const content = scroll.querySelector('.lc-content');
  if (!content) return false;
  const colWidth = content.clientWidth;
  const colHeight = content.clientHeight;
  if (!(colWidth > 0) || !(colHeight > 0)) return false;
  for (const el of content.querySelectorAll('figure, table, pre, svg, img, dl, blockquote')) {
    const rect = el.getBoundingClientRect();
    if (rect.height > colHeight + 1) return true;
    if (rect.width > colWidth + 1) return true;
    // These two scroll horizontally inside their own box (see styles.css), so a
    // wider-than-column table shows up here, not in the rect.
    if ((el.tagName === 'TABLE' || el.tagName === 'PRE') && el.scrollWidth > el.clientWidth + 2) {
      return true;
    }
  }
  return false;
}

// Snap anchors: one invisible dot at every column boundary. CSS multicol does
// not expose column edges as snap targets, so the dots are the targets that
// `scroll-snap-type: x mandatory` aligns to. No DOM splitting, no JS paging.
function buildSnapTrack(scroll) {
  const content = scroll.querySelector('.lc-content');
  if (!content) return;
  const colWidth = content.clientWidth;
  const gap = parseFloat(getComputedStyle(content).columnGap) || 0;
  const step = Math.round((colWidth + gap) * 100) / 100;
  if (!(step > 0)) return;
  // Measure the columns themselves. `scroll.scrollWidth` also counted the
  // previous snap track, so after a resize (or a width change) the track could
  // only ever grow: a 1440→900 shrink left 10 snap stops over 7 columns and the
  // reader ended on three blank pages.
  const pad = parseFloat(getComputedStyle(scroll).paddingLeft) || 0;
  const total = content.scrollWidth + pad;
  const count = Math.max(1, Math.round((total + gap) / step));
  let track = scroll.querySelector('.lc-snap');
  if (!track) {
    track = document.createElement('div');
    track.className = 'lc-snap';
    track.setAttribute('aria-hidden', 'true');
    scroll.appendChild(track);
  }
  track.textContent = '';
  track.style.width = `${total}px`;
  for (let i = 0; i < count; i += 1) {
    const dot = document.createElement('i');
    dot.className = 'lc-snap-dot';
    // scroll-padding-left cancels `pad`, so the column lands with a gutter.
    dot.style.left = `${pad + i * step}px`;
    track.appendChild(dot);
  }
  scroll.dataset.pageStep = String(step);
}

function removeSnapTrack(scroll) {
  const track = scroll && scroll.querySelector('.lc-snap');
  if (track) track.remove();
  if (scroll) delete scroll.dataset.pageStep;
}

// Tap the left/right edge of the text to turn one page.
function scrollReaderPage(direction) {
  const scroll = document.getElementById('lc-scroll');
  if (!scroll) return;
  const step = Number(scroll.dataset.pageStep) || scroll.clientWidth || 0;
  if (!(step > 0)) return;
  const max = Math.max(0, scroll.scrollWidth - scroll.clientWidth);
  const current = Math.round(scroll.scrollLeft / step);
  const target = Math.min(max, Math.max(0, (current + direction) * step));
  scroll.scrollTo({ left: target, behavior: 'smooth' });
}

// Inject the sanitized fragment and wire scrolling, progress, paging and chrome.
// Fragments keep the lesson's own relative URLs (`../assets/img/…`, `../lessons/…`).
// Inside the legacy iframe those resolved against the lesson document; injected
// into the parent page they would resolve against the reader route, so every
// image 404s and every in-lesson link leaves the app. Rebase them against the
// lesson's real URL, and let a mapped link stay an in-app route.
function rebaseEngineUrls(content, baseUrl) {
  if (!baseUrl) return;
  for (const a of content.querySelectorAll('a[href]')) {
    const raw = a.getAttribute('href');
    if (String(raw).startsWith('#')) continue;
    const resolved = resolveLessonUrl(raw, baseUrl);
    a.setAttribute('href', resolved);
    let route = null;
    try {
      route = routeFromFilePath(new URL(resolved, location.href).pathname);
    } catch {
      route = null;
    }
    // A same-origin file that is not a reader route (CREDITS.md, an image…)
    // opens beside the reader instead of tearing the SPA down.
    if (!route) {
      try {
        if (new URL(resolved, location.href).origin === location.origin) {
          a.setAttribute('target', '_blank');
          a.setAttribute('rel', 'noopener');
        }
      } catch {
        // keep the authored href
      }
    }
  }
  for (const el of content.querySelectorAll('img[src], source[src]')) {
    el.setAttribute('src', resolveLessonUrl(el.getAttribute('src'), baseUrl));
  }
  for (const el of content.querySelectorAll('img[srcset], source[srcset]')) {
    el.setAttribute('srcset', resolveLessonSrcset(el.getAttribute('srcset'), baseUrl));
  }
}

// Give every figure's SVG a min-width that keeps its smallest label readable
// on narrow screens (see figure-scale.js). The fragment cannot carry style
// itself (content contract forbids it); this runs after injection and only
// changes layout, never the drawing.
function applyFigureFloors(root) {
  for (const figure of root.querySelectorAll('figure')) {
    const svg = figure.querySelector('svg');
    if (!svg) continue;
    const sizes = Array.from(svg.querySelectorAll('[font-size]'), (el) =>
      el.getAttribute('font-size'),
    );
    const floor = figureFloorWidth(svg.getAttribute('viewBox'), sizes);
    if (!floor) continue;
    svg.style.minWidth = `${floor}px`;
    figure.dataset.figureFloor = String(floor);
  }
}

// A figure that now overflows its column scrolls itself; the caption says so.
// Re-run after resize because only the container width changes.
function syncFigureScrollHints(root) {
  for (const figure of root.querySelectorAll('figure[data-figure-floor]')) {
    figure.classList.toggle('is-scrollable', figure.scrollWidth > figure.clientWidth + 1);
  }
}

// The gesture that triggered an edge jump can keep emitting wheel/touch events
// after the next lesson mounts. Absorb that tail and pin the fresh container to
// the edge it opened at until the input stream has been quiet for one window;
// after release, a deliberate scroll works normally.
function wireEdgeArrivalShield(scroll, { reader, edge }) {
  if (!scroll || !edge) return () => {};
  let guard = edgeInputGuard({ edge, now: Date.now() });
  let released = false;
  let timer = 0;

  function pin() {
    if (released || !scroll.isConnected) return;
    const paged = reader.dataset.pageMode === 'paged';
    const target = edgeArrivalOffset({
      edge: guard.edge,
      paged,
      scrollHeight: scroll.scrollHeight,
      scrollWidth: scroll.scrollWidth,
      clientHeight: scroll.clientHeight,
      clientWidth: scroll.clientWidth,
    });
    const current = paged ? scroll.scrollLeft : scroll.scrollTop;
    if (Math.abs(current - target) <= 1) return;
    const prior = scroll.style.scrollBehavior;
    scroll.style.scrollBehavior = 'auto';
    if (paged) scroll.scrollLeft = target;
    else scroll.scrollTop = target;
    scroll.style.scrollBehavior = prior;
  }

  function release() {
    if (released) return;
    released = true;
    clearTimeout(timer);
    scroll.removeEventListener('wheel', onWheel, true);
    scroll.removeEventListener('touchmove', onTouchMove, true);
    scroll.removeEventListener('scroll', onScroll, true);
  }

  function hold(event) {
    const now = Date.now();
    if (!edgeInputGuardActive(guard, now)) {
      release();
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    guard = holdEdgeInputGuard(guard, now);
    clearTimeout(timer);
    timer = setTimeout(release, guard.quietMs);
    pin();
  }

  function onWheel(event) {
    if (event.ctrlKey) return;
    hold(event);
  }

  function onTouchMove(event) {
    hold(event);
  }

  function onScroll() {
    if (released) return;
    if (!edgeInputGuardActive(guard, Date.now())) {
      release();
      return;
    }
    pin();
  }

  scroll.addEventListener('wheel', onWheel, { passive: false, capture: true });
  scroll.addEventListener('touchmove', onTouchMove, { passive: false, capture: true });
  scroll.addEventListener('scroll', onScroll, { passive: true, capture: true });
  timer = setTimeout(release, guard.quietMs);
  return release;
}

function wireEngineContent({
  html,
  restoreY,
  rememberY,
  baseUrl,
  onEdge = null,
  arrivalEdge = null,
}) {
  const reader = document.querySelector('.reader');
  const scroll = document.getElementById('lc-scroll');
  const content = document.getElementById('lc-content');
  if (!reader || !scroll || !content) return;

  content.innerHTML = html;
  rebaseEngineUrls(content, baseUrl);
  applyFigureFloors(content);
  requestAnimationFrame(() => syncFigureScrollHints(content));
  content.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!link) return;
    let route = null;
    try {
      route = routeFromFilePath(new URL(link.href).pathname);
    } catch {
      route = null;
    }
    if (!route) return;
    event.preventDefault();
    go(readerHash(route.courseId, route.kind, route.file));
  });
  activeReaderY = () =>
    reader.dataset.pageMode === 'paged' ? 0 : scroll.scrollTop || 0;
  applyReaderPrefs(readerPrefs());
  const jump = (apply) => {
    const prior = scroll.style.scrollBehavior;
    scroll.style.scrollBehavior = 'auto';
    apply();
    scroll.style.scrollBehavior = prior;
  };
  if (Number(restoreY) === OPEN_AT_END) {
    // Entering a lesson from its bottom edge (upward overscroll): jump after
    // the paged layout has measured its columns, so scrollWidth is final.
    requestAnimationFrame(() => {
      if (!scroll.isConnected) return;
      jump(() => {
        if (reader.dataset.pageMode === 'paged') scroll.scrollLeft = scroll.scrollWidth;
        else scroll.scrollTop = scroll.scrollHeight;
      });
    });
  } else if (restoreY) {
    jump(() => {
      scroll.scrollTop = Number(restoreY) || 0;
    });
  }
  const load = document.getElementById('r-load');
  if (load) load.hidden = true;

  const prog = document.getElementById('r-prog');
  // The progress bar repaints on every scroll; the *position record* is only
  // written when the user actually scrolls (never on entry, never on the
  // programmatic restore), which is what kept the resume point pinned at 0.
  const paintProgress = () => {
    const paged = reader.dataset.pageMode === 'paged';
    const max = paged
      ? scroll.scrollWidth - scroll.clientWidth
      : scroll.scrollHeight - scroll.clientHeight;
    const position = paged ? scroll.scrollLeft : scroll.scrollTop;
    const pct = max > 0 ? Math.min(100, Math.round((position / max) * 100)) : 0;
    if (prog && prog.firstElementChild) {
      prog.firstElementChild.style.width = `${pct}%`;
    }
    const pctEl = document.getElementById('r-pct');
    if (pctEl) pctEl.textContent = max > 0 && position > 0 ? `${pct}%` : '';
    return paged ? null : position || 0;
  };
  const update = () => {
    const position = paintProgress();
    if (position != null) rememberY(position);
  };
  scroll.addEventListener('scroll', update, { passive: true });
  paintProgress();

  const chrome = wireReaderChrome(reader, { scroll });
  scroll.addEventListener('scroll', chrome.onScroll, { passive: true });

  scroll.addEventListener('click', (event) => {
    if (readerSelectionActive()) return;
    // Links, summaries and controls keep their own click. Everything else is
    // reader chrome: in paged mode the outer thirds turn pages and the middle
    // toggles the bars; in scroll mode the tap toggles the bars.
    if (readerInteractiveTarget(event.target)) return;
    if (reader.dataset.pageMode === 'paged') {
      const rect = scroll.getBoundingClientRect();
      const x = event.clientX - rect.left;
      if (x < rect.width * 0.22) {
        scrollReaderPage(-1);
        return;
      }
      if (x > rect.width * 0.78) {
        scrollReaderPage(1);
        return;
      }
    }
    chrome.toggle();
  });
  const releaseEdgeShield = arrivalEdge
    ? wireEdgeArrivalShield(scroll, { reader, edge: arrivalEdge })
    : null;
  const destroyEdge = onEdge ? wireReaderEdgeScroll(scroll, { reader, onEdge }) : null;

  let resizeQueued = false;
  const onResize = () => {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(() => {
      resizeQueued = false;
      syncFigureScrollHints(content);
      if (!scroll.isConnected || reader.dataset.pageMode !== 'paged') return;
      syncColumnWidth(scroll);
      if (engineColumnOverflows(scroll)) {
        if (activeReaderKey) pagedOverflowLessons.add(activeReaderKey);
        reader.dataset.pageMode = 'scroll';
        removeSnapTrack(scroll);
        return;
      }
      buildSnapTrack(scroll);
    });
  };
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);

  readerChromeDestroy = () => {
    chrome.destroy();
    if (destroyEdge) destroyEdge();
    if (releaseEdgeShield) releaseEdgeShield();
    window.removeEventListener('resize', onResize);
    window.removeEventListener('orientationchange', onResize);
  };
}

function fallbackReaderGroup(course) {
  if (!course) return null;
  const lessons = Array.isArray(course.lessons) ? course.lessons : [];
  const courseLessons = lessons.map((lesson) => ({
    file: lesson.file,
    title: lesson.title || '',
    words: Number(lesson.words) || 0,
  }));
  return {
    id: course.groupId || null,
    name: course.group || '课程',
    courses: [
      {
        id: course.id,
        title: course.title || course.id,
        lessons: courseLessons,
      },
    ],
    lessons: courseLessons.map((lesson, index) => ({
      courseId: course.id,
      courseTitle: course.title || course.id,
      courseIndex: 1,
      file: lesson.file,
      title: lesson.title,
      words: lesson.words,
      index: index + 1,
    })),
  };
}

async function loadReaderGroup(course) {
  if (!course) return null;
  let groupId = course.groupId || null;
  if (!groupId) {
    let found = Array.isArray(state.groups)
      ? state.groups.find(
          (group) => Array.isArray(group.courses) && group.courses.includes(course.id),
        )
      : null;
    if (!found) {
      try {
        state.courses = await listCourses();
        found = state.groups.find(
          (group) => Array.isArray(group.courses) && group.courses.includes(course.id),
        );
      } catch {
        found = null;
      }
    }
    groupId = found && found.id ? found.id : null;
  }
  if (!groupId) return null;
  try {
    const { group } = await loadGroup(groupId);
    if (
      !group ||
      !Array.isArray(group.courses) ||
      !group.courses.some((item) => item.id === course.id)
    ) {
      return null;
    }
    return group;
  } catch {
    return null;
  }
}

function readerCatalogMarkup(group, { courseId, file, isLesson }) {
  const courses = Array.isArray(group && group.courses) ? group.courses : [];
  const flat = Array.isArray(group && group.lessons) ? group.lessons : [];
  const flatIndex = new Map(
    flat.map((lesson) => [`${lesson.courseId}\u0000${lesson.file}`, lesson.index]),
  );
  const row = (ownerId, lesson, fallbackIndex) => {
    const on = isLesson && ownerId === courseId && lesson.file === file;
    const index =
      flatIndex.get(`${ownerId}\u0000${lesson.file}`) || fallbackIndex || 1;
    return `
      <button type="button" class="rrow ${on ? 'on' : ''}"
              data-lesson-course="${esc(ownerId)}" data-lesson="${esc(lesson.file)}"${
                on ? ' aria-current="true"' : ''
              }>
        <span class="idx">${String(index).padStart(2, '0')}</span>
        <span class="t">${esc(lessonTitle(lesson.title))}</span>
      </button>`;
  };

  if (courses.length <= 1) {
    const course = courses[0] || { id: courseId, lessons: [] };
    const lessons = Array.isArray(course.lessons) ? course.lessons : [];
    if (!lessons.length) return '<div class="faint">这门课还没有讲义。</div>';
    return `<div class="rlist">${lessons
      .map((lesson, index) => row(course.id || courseId, lesson, index + 1))
      .join('')}</div>`;
  }

  const books = courses
    .map((course, courseIndex) => {
      const lessons = Array.isArray(course.lessons) ? course.lessons : [];
      const open = course.id === courseId;
      const number = Number(course.groupIndex) || courseIndex + 1;
      return `
        <details class="rbook"${open ? ' open' : ''}>
          <summary class="rbook-head">
            <span class="rbook-caret" aria-hidden="true">›</span>
            <span class="rbook-idx">第 ${number} 册</span>
            <span class="rbook-title">${esc(course.title || course.id)}</span>
            <span class="rbook-count">${lessons.length} 讲</span>
          </summary>
          <div class="rbook-lessons">${
            lessons.length
              ? lessons
                  .map((lesson, index) => row(course.id, lesson, index + 1))
                  .join('')
              : '<div class="faint rbook-empty">这一册还没有讲义。</div>'
          }</div>
        </details>`;
    })
    .join('');
  return `<div class="rbook-list">${books}</div>`;
}

// Catalogue for the book currently open: its own lessons, numbered 1..N.
// The omnibus drawer stays available as a second tab, but the default sheet
// answers "where am I in this book" first.
function readerBookCatalog(group, { courseId, file, isLesson }) {
  const courses = Array.isArray(group && group.courses) ? group.courses : [];
  const position = courses.findIndex((course) => course.id === courseId);
  const course = position >= 0 ? courses[position] : { id: courseId, lessons: [] };
  const lessons = Array.isArray(course.lessons) ? course.lessons : [];
  if (!lessons.length) return '<div class="faint">这本书还没有讲义。</div>';
  const number = Number(course.groupIndex) || position + 1 || 1;
  const rows = lessons
    .map((lesson, index) => {
      const on = isLesson && lesson.file === file;
      return `<button type="button" class="rrow ${on ? 'on' : ''}"
              data-lesson-course="${esc(courseId)}" data-lesson="${esc(lesson.file)}"${
                on ? ' aria-current="true"' : ''
              }>
        <span class="idx">${String(index + 1).padStart(2, '0')}</span>
        <span class="t">${esc(lessonTitle(lesson.title))}</span>
      </button>`;
    })
    .join('');
  const head =
    courses.length > 1
      ? `<div class="rcat-book-head"><span class="rbook-idx">第 ${number} 册</span><b>${esc(
          course.title || courseId,
        )}</b><span class="faint">${lessons.length} 讲</span></div>`
      : '';
  return `<div class="rcat-book">${head}<div class="rlist">${rows}</div></div>`;
}

async function renderReader(id, kind, file) {
  setTopbar('');

  // Deep links land straight on a lesson, so the course (and its progress) may
  // not be in memory yet. Reuse it when it is — that's the common case.
  if (!(state.course && state.course.id === id)) {
    state.course = null;
    state.progress = {};
    try {
      const detail = await loadCourse(id);
      state.course = detail.course;
      state.progress = detail.progress || {};
    } catch {
      /* no course data → still render the file, just without lesson nav */
    }
  }

  // The catalogue is the whole course group when the current course belongs to
  // one (reference pages still stay inside the current course). Position and
  // prev/next remain lesson-only, but span volumes inside the group.
  const isLesson = kind === 'lessons';
  const lessons = state.course && Array.isArray(state.course.lessons) ? state.course.lessons : [];
  const at = isLesson ? lessons.findIndex((l) => l.file === file) : -1;
  const group = await loadReaderGroup(state.course);
  state.group = group;
  const readerGroup = group || fallbackReaderGroup(state.course);
  const groupCourses =
    readerGroup && Array.isArray(readerGroup.courses) ? readerGroup.courses : [];
  const totalCatalogLessons =
    readerGroup && Array.isArray(readerGroup.lessons)
      ? readerGroup.lessons.length
      : groupCourses.reduce(
          (sum, course) =>
            sum + (Array.isArray(course.lessons) ? course.lessons.length : 0),
          0,
        );
  let nav =
    isLesson && readerGroup
      ? groupLessonNav(readerGroup, id, file)
      : { index: -1, total: totalCatalogLessons, current: null, prev: null, next: null };
  if (isLesson && nav.index < 1 && at >= 0) {
    const targetAt = (index) => {
      const lesson = lessons[index];
      if (!lesson) return null;
      return {
        courseId: id,
        courseTitle: state.course.title || '',
        courseIndex: Number(state.course.groupIndex) || 1,
        file: lesson.file,
        title: lesson.title || '',
        index: index + 1,
      };
    };
    nav = {
      index: at + 1,
      total: lessons.length,
      current: targetAt(at),
      prev: targetAt(at - 1),
      next: targetAt(at + 1),
    };
  }
  const prev = nav.prev;
  const next = nav.next;
  // Reading is bounded by the book. bookPrev/bookNext stay inside this course;
  // prevVolume/nextVolume are the explicit boundary crossings into a sibling
  // volume of the same catalogue group.
  const bookTarget = (index) => {
    if (!isLesson || index < 0 || index >= lessons.length) return null;
    const lesson = lessons[index];
    if (!lesson) return null;
    return {
      courseId: id,
      courseTitle: (state.course && state.course.title) || '',
      courseIndex: Number(state.course && state.course.groupIndex) || 1,
      file: lesson.file,
      title: lesson.title || '',
      index: index + 1,
    };
  };
  const bookPrev = bookTarget(at - 1);
  const bookNext = bookTarget(at + 1);
  const prevVolume = isLesson && prev && prev.courseId !== id ? prev : null;
  const nextVolume = isLesson && next && next.courseId !== id ? next : null;
  // Reference pages are linked from lessons too, so the reader can sit on one
  // after an in-page click; show its real title, not the file name.
  const docs =
    kind === 'reference'
      ? state.course && state.course.reference
      : kind === 'learning-records'
        ? state.course && state.course.records
        : null;
  const doc = Array.isArray(docs) ? docs.find((d) => d.file === file) : null;
  const label =
    nav.current && nav.current.title
      ? nav.current.title
      : at >= 0
        ? lessons[at].title
        : doc
          ? doc.title
          : file.replace(/\.html?$/i, '');

  const src = fileUrl(id, kind, file);
  const restore = takeReaderRestore(id, kind);
  // The iframe may have followed an in-lesson link before a reload, so a
  // stashed restore can name a different file than the hash. The hash is the
  // single source of navigation state: correct it and re-enter with the
  // restored route instead of painting one lesson under another's title.
  if (restore) {
    let restored = null;
    try {
      restored = routeFromFilePath(new URL(restore.href).pathname);
    } catch {
      restored = null;
    }
    if (restored && !sameRoute(restored, { courseId: id, kind, file })) {
      history.replaceState(null, '', readerHash(restored.courseId, restored.kind, restored.file));
      try {
        sessionStorage.setItem(
          READER_RESTORE_KEY,
          JSON.stringify({ href: restore.href, y: restore.y, at: Date.now() }),
        );
      } catch {
        // storage disabled — the route is still right, only the scroll is lost
      }
      return renderReader(restored.courseId, restored.kind, restored.file);
    }
  }
  const frameSrc = restore ? restore.href : src;
  // Where the reader opens. A stashed restore (theme reload, 继续阅读 card) is
  // exact; otherwise the course's own record is used when it names this lesson,
  // so "open the course" from the shelf resumes mid-lesson. Entering never
  // writes this value back — see rememberY below.
  const openY = isLesson
    ? resumeY(readLastRead(), id, file, restore ? restore.y : null)
    : restore
      ? Number(restore.y) || 0
      : 0;
  // Learning records are Markdown. The course detail already carries their
  // rendered HTML (`records[].html`, built by the same `buildCourseDetail` the
  // course page uses — in both server and static mode), so the reader paints
  // that through the engine container instead of showing the raw `# heading`
  // source in an iframe.
  const record =
    kind === 'learning-records' && state.course && Array.isArray(state.course.records)
      ? state.course.records.find((r) => r.file === file)
      : null;
  let engineHTML = record && typeof record.html === 'string' ? record.html : null;
  let fetched = { ok: true, status: 200, text: null };
  // Pipeline decision. The engine only takes a fragment that passes the same
  // validator the server scan and the exporter use; a file with the marker but
  // invalid content stays on the iframe path (it is never half-rendered).
  if (engineHTML == null) {
    fetched = await fetchLessonText(src);
    const raw = fetched.text;
    if (raw != null && detectLessonFormat(raw) === LESSON_FORMAT.LESSON_V1) {
      const check = validateLessonFragment(raw);
      if (check.ok) engineHTML = sanitizeLessonFragment(raw);
      else console.warn(`[lesson] 新格式讲义校验失败，按旧格式渲染：${file}`, check.errors);
    }
  }
  const usingEngine = engineHTML != null;
  // A missing file is not a legacy lesson: the iframe would paint the server's
  // bare "404 Not Found" (or a blank frame in the static build) and the reader
  // looked empty. Show the failure with a retry instead. `status: 0` (offline,
  // file://) still goes to the iframe, which may load where fetch could not.
  const loadFailed = !fetched.ok && fetched.status >= 400;
  activeReaderKey = `${id}/${kind}/${file}`;
  const arrivedEdge = takeEdgeArrival(id, file);
  const arrivalEdge = isLesson ? arrivedEdge : null;
  const prefs = readerPrefs();
  const groupCoursePosition = groupCourses.findIndex((course) => course.id === id);
  const currentCourseIndex =
    (nav.current && Number(nav.current.courseIndex)) ||
    Number(state.course && state.course.groupIndex) ||
    (groupCoursePosition >= 0 ? groupCoursePosition + 1 : 1);
  const volumeLabel =
    groupCourses.length > 1 && currentCourseIndex ? `第 ${currentCourseIndex} 册` : '';
  const bookIndex = isLesson && at >= 0 ? at + 1 : nav.index;
  const bookTotal = isLesson && at >= 0 ? lessons.length : nav.total;
  const pos = bookIndex > 0 ? `${bookIndex} / ${bookTotal}` : '';
  const posLabel =
    bookIndex > 0
      ? `${volumeLabel ? `${volumeLabel} · ` : ''}${at >= 0 ? '本书' : ''}第 ${bookIndex} 讲 / 共 ${bookTotal} 讲`
      : '';
  // The drawer opens on the book itself. For a multi-volume group the whole
  // omnibus stays one tab away instead of being the default wall of rows.
  const catalog = readerCatalogMarkup(readerGroup, { courseId: id, file, isLesson });
  const multiVolume = groupCourses.length > 1;
  const catalogTitle = multiVolume ? '目录' : '课程目录';
  const catalogCounts = multiVolume
    ? `本书 ${lessons.length} 讲 · 全组 ${totalCatalogLessons} 讲`
    : `共 ${totalCatalogLessons} 讲`;
  const catalogBody = multiVolume
    ? `<div class="rcat-tabs" role="tablist" aria-label="目录范围">
        <button type="button" class="rcat-tab on" data-rcat-scope="book" role="tab" aria-selected="true">本书（${lessons.length} 讲）</button>
        <button type="button" class="rcat-tab" data-rcat-scope="group" role="tab" aria-selected="false">合订本（${groupCourses.length} 册）</button>
      </div>
      <div class="rcat-pane" data-rcat-pane="book">${readerBookCatalog(readerGroup, { courseId: id, file, isLesson })}</div>
      <div class="rcat-pane" data-rcat-pane="group" hidden>${catalog}</div>`
    : catalog;
  const groupOverviewId =
    (group && group.id) || (state.course && state.course.groupId) || '';
  const groupOverviewLink = groupOverviewId
    ? `<a class="rpanel-link" href="${esc(groupHash(groupOverviewId))}">组总览</a>`
    : '';
  const rbarTitle = [volumeLabel, state.course && state.course.title, file]
    .filter(Boolean)
    .join(' · ');
  app.innerHTML = `
    <div class="reader" data-page-mode="scroll">
      <div class="rbar">
        <button class="back" id="r-back">‹ 返回</button>
        <div class="rt" title="${esc(rbarTitle)}">
          <span class="rt-t">${esc(label)}</span>
          ${
            pos
              ? `<span class="rt-pos" id="r-pos" title="${esc(posLabel)}" aria-label="${esc(posLabel)}">${esc(pos)}</span>`
              : ''
          }
          <span class="rt-pct" id="r-pct" aria-hidden="true"></span>
        </div>
        <button class="iconbtn" id="r-course" title="课程信息" aria-label="课程信息">${INFO_ICON}</button>
        <button class="iconbtn" id="r-cat" title="${esc(catalogTitle)}" aria-label="${esc(catalogTitle)}" aria-expanded="false" aria-controls="r-cat-panel" ${
          totalCatalogLessons ? '' : 'disabled'
        }>${LIST_ICON}</button>
        <button class="iconbtn" id="r-font" title="排版设置" aria-label="排版设置" aria-expanded="false" aria-controls="r-prefs">Aa</button>
        ${themeButtonHTML()}
      </div>
      <div class="rprog" id="r-prog"><span></span></div>
      ${
        usingEngine
          ? '<div class="lc-scroll" id="lc-scroll"><article class="lc-content" id="lc-content" data-paper="auto"></article></div>'
          : loadFailed
            ? readerErrorHTML(`讲义加载失败（HTTP ${fetched.status}）`)
            : `<iframe id="r-frame" src="${esc(frameSrc)}" referrerpolicy="no-referrer"></iframe>`
      }
      <div class="rpanel" id="r-cat-panel" hidden>
        <div class="rpanel-sheet" role="dialog" aria-label="${esc(catalogTitle)}">
          <div class="rpanel-head">
            <b>${esc(catalogTitle)}</b>
            <span class="faint">${esc(catalogCounts)}</span>
            ${groupOverviewLink}
            <button type="button" class="iconbtn" data-close-panel title="关闭" aria-label="关闭">✕</button>
          </div>
          ${catalogBody || '<div class="faint">这门课还没有讲义。</div>'}
        </div>
      </div>
      <div class="rpanel" id="r-prefs" hidden>
        <div class="rpanel-sheet" role="dialog" aria-label="排版偏好">
          <div class="rpanel-head">
            <b>排版</b>
            <button type="button" class="iconbtn" data-close-panel title="关闭" aria-label="关闭">✕</button>
          </div>
          ${prefsRowsHTML(prefs)}
          <button type="button" class="btn ghost small rprefs-reset" id="r-prefs-reset">恢复默认</button>
        </div>
      </div>
    </div>
    <div class="reader-load" id="r-load"></div>`;
  document.body.classList.add('reader-open');

  // Lessons remember where you stopped reading — this is what the 继续阅读
  // strip restores. Only a real scroll or leaving the page writes it: entering
  // a lesson used to write `y: 0` immediately, and every later failed flush
  // then froze that zero. The throttle stays (scrolling fires constantly).
  let lastYSave = 0;
  const rememberY = (y) => {
    if (!isLesson) return;
    const now = Date.now();
    if (now - lastYSave < 1200) return;
    lastYSave = now;
    activeReader = { id, file, title: label };
    saveLastRead({ id, file, title: label, y, at: now });
  };
  // Registered up front so the position is flushed on the way out even when the
  // user never scrolled; nothing is written until then.
  if (isLesson && !loadFailed) activeReader = { id, file, title: label };
  let edgeHandler = null;

  if (loadFailed) {
    // Nothing to instrument: the error panel is already in the content slot.
    const load = document.getElementById('r-load');
    if (load) load.hidden = true;
    wireReaderRetry();
  } else if (usingEngine) {
    // New pipeline: the fragment is already validated + sanitized and goes into
    // the parent-page container. No iframe, no cross-document patching.
    wireEngineContent({
      html: engineHTML,
      restoreY: openY,
      rememberY,
      baseUrl: new URL(src, location.href).href,
      arrivalEdge,
      onEdge: (edge) => {
        if (edgeHandler) edgeHandler(edge);
      },
    });
  } else {
    // Legacy pipeline: unchanged full-document iframe. Its own styles, theme
    // injection and chrome hiding stay exactly as before.
    // Cover the frame until the lesson paints, so there's no white flash.
    const frame = document.getElementById('r-frame');
    activeReaderY = () => {
      try {
        return frame.contentWindow.scrollY || 0;
      } catch {
        return 0;
      }
    };
    let pendingScroll = openY;
    let legacyChrome = null;
    frame.addEventListener('load', () => {
      // A frame that "loaded" onto an empty or 404 document is a failure, not a
      // lesson; say so instead of leaving a blank reader behind the mask.
      if (frameLoadFailed(frame)) {
        paintReaderFailure(frame, '讲义加载失败');
        return;
      }
      syncReaderTheme(); // in-page links re-load the iframe; re-apply the choice
      hideLessonChrome(); // before scroll restore: the doc shrinks 0-64px
      applyReaderPrefs(readerPrefs());
      document.getElementById('r-load').hidden = true;
      if (pendingScroll) {
        const y = pendingScroll;
        pendingScroll = 0;
        try {
          frame.contentWindow.scrollTo(0, y);
        } catch {
          // cross-origin — nothing to restore
        }
      }
      // An in-lesson link navigates the iframe without touching the parent, so
      // the title, prev/next and rememberY would stay bound to the
      // old lesson (and progress would be recorded against it). Mirror the
      // frame's real location into the hash — the single navigation source —
      // then let render() rebuild the reader from it. No polling: `load` is the
      // only signal we need.
      let frameRoute = null;
      try {
        frameRoute = routeFromFilePath(frame.contentWindow.location.pathname);
      } catch {
        frameRoute = null; // cross-origin — can't see where it went
      }
      if (frameRoute && !sameRoute(frameRoute, { courseId: id, kind, file })) {
        if (frameRoute.kind === 'lessons') {
          // Attribute the reading position to the page actually on screen; the
          // outgoing reader's flush then saves the frame's real offset (no
          // zero is written here — it used to, and that zero stuck).
          activeReader = { id: frameRoute.courseId, file: frameRoute.file, title: routeLabel(frameRoute) };
        }
        go(readerHash(frameRoute.courseId, frameRoute.kind, frameRoute.file));
        return;
      }
      // Track reading progress + position. Same-origin in both modes (the files
      // are served alongside the app), so this normally attaches fine.
      let win;
      try {
        win = frame.contentWindow;
      } catch {
        return;
      }
      if (!win || !win.document) return;
      const prog = document.getElementById('r-prog');
      const paintProgress = () => {
        const doc = win.document;
        const root = doc.documentElement;
        const max = (root.scrollHeight || doc.body.scrollHeight) - win.innerHeight;
        const pct = max > 0 ? Math.min(100, Math.round((win.scrollY / max) * 100)) : 0;
        if (prog) {
          prog.firstElementChild.style.width = `${pct}%`;
        }
        const pctEl = document.getElementById('r-pct');
        if (pctEl) pctEl.textContent = max > 0 && win.scrollY > 0 ? `${pct}%` : '';
        return win.scrollY;
      };
      const update = () => {
        try {
          rememberY(paintProgress());
        } catch {
          // cross-origin navigated away — stop tracking
        }
      };
      win.addEventListener('scroll', update, { passive: true });
      try {
        paintProgress(); // paint only: entering is not a scroll
      } catch {
        // cross-origin — nothing to paint
      }
      if (!legacyChrome) {
        legacyChrome = wireReaderChrome(document.querySelector('.reader'), { frame });
        win.addEventListener('scroll', legacyChrome.onScroll, { passive: true });
        readerChromeDestroy = () => legacyChrome.destroy();
      }
    });
  }

  // "Back" in the reader means the shelf, not the previous lesson: the reader is
  // something you step into from a book, and hopping between lessons must not
  // turn into "walk back the history". The one exception is arriving from a
  // course page — that is where 课程信息 / 参考 / 学习记录 live, so 返回 goes back
  // there instead. `readerReturn` is fixed at entry (see trackRoutePath).
  document.getElementById('r-back').onclick = () => go(readerReturn || '#/');
  // The course page still carries mission, reference, learning records and the
  // series navigation, so it needs a door of its own in the reader.
  document.getElementById('r-course').onclick = () => go(`#/c/${encodeURIComponent(id)}`);

  const gotoLesson = (target) => {
    if (!target || !target.courseId || !target.file) return;
    go(readerHash(target.courseId, 'lessons', target.file));
  };
  const courseHref = `#/c/${encodeURIComponent(id)}`;
  const persistCurrentDone = async () => {
    if (!isLesson || loadFailed) return true;
    if ((state.progress[file] || {}).status === 'done') return true;
    // Keep the map reference we optimistically write to: crossing to another
    // volume can replace state.progress before a failed request rolls back.
    const progressMap = state.progress;
    const before = progressMap[file];
    progressMap[file] = { status: 'done' };
    try {
      await setProgress(id, file, 'done');
      return true;
    } catch (err) {
      if (progressMap[file] && progressMap[file].status === 'done') {
        if (before === undefined) delete progressMap[file];
        else progressMap[file] = before;
      }
      toast(`本讲进度未保存：${err.message}`);
      return false;
    }
  };
  let advancing = false;
  const advanceTarget = bookNext || nextVolume;
  const backTarget = bookPrev || prevVolume;
  const advanceToNext = () => {
    if (advancing || !advanceTarget) return;
    advancing = true;
    if (isLesson && !loadFailed) void persistCurrentDone();
    gotoLesson(advanceTarget);
  };
  let edgeBusy = false;
  const openLessonAtEdge = (target, open) => {
    if (!target || !target.courseId || !target.file) return;
    pendingEdgeArrival = {
      courseId: target.courseId,
      file: target.file,
      edge: open === 'end' ? 'end' : 'start',
    };
    stashRestoreAndGo(
      target.courseId,
      target.file,
      open === 'end' ? OPEN_AT_END : 0,
    );
  };
  edgeHandler = (edge) => {
    if (edgeBusy) return;
    const action = readerEdgeTarget({ edge, isLesson, prev: bookPrev, next: bookNext });
    if (action && action.kind === 'next') {
      edgeBusy = true;
      if (!loadFailed) void persistCurrentDone();
      openLessonAtEdge(action.target, action.open);
      return;
    }
    if (action && action.kind === 'prev') {
      edgeBusy = true;
      openLessonAtEdge(action.target, action.open);
      return;
    }
    if (action && action.kind === 'finish') {
      if (loadFailed) return;
      // A book's last lesson ends the book. When the book belongs to a
      // multi-volume group, continuing is still one swipe away — but the
      // crossing into the next volume is announced, never silent.
      edgeBusy = true;
      persistCurrentDone().then((ok) => {
        if (!ok) {
          edgeBusy = false;
          return;
        }
        if (nextVolume) {
          toast(`本册已读完 · 进入下一册《${nextVolume.courseTitle || ''}》`);
          openLessonAtEdge(nextVolume, 'start');
        } else {
          toast('本册已读完');
          go(courseHref);
        }
      });
      return;
    }
    if (!action && edge === 'start' && prevVolume) {
      edgeBusy = true;
      toast(`回到上一册《${prevVolume.courseTitle || ''}》`);
      openLessonAtEdge(prevVolume, 'end');
    }
  };

  // Arrow keys read like a book on a desktop browser; an open sheet takes the
  // keyboard first, so arrows inside the catalogue do not skip a lesson.
  readerKeys = (e) => {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === 'Escape') {
      if (anyReaderPanelOpen()) setReaderPanel(null);
      return;
    }
    if (anyReaderPanelOpen()) return;
    if (e.key === 'ArrowLeft' && backTarget) gotoLesson(backTarget);
    else if (e.key === 'ArrowRight' && advanceTarget) advanceToNext();
  };
  document.addEventListener('keydown', readerKeys);

  const togglePanel = (panelId) => {
    const panel = document.getElementById(panelId);
    if (!panel) return;
    setReaderPanel(panel.hidden ? panelId : null);
  };

  // Tapping the scrim (the sheet's parent, not the sheet) closes the overlay.
  for (const panelId of ['r-cat-panel', 'r-prefs']) {
    const panel = document.getElementById(panelId);
    if (panel) {
      panel.onclick = (e) => {
        if (e.target === panel) setReaderPanel(null);
      };
    }
  }
  document.querySelectorAll('[data-close-panel]').forEach((closeBtn) => {
    closeBtn.onclick = () => setReaderPanel(null);
  });

  const catBtn = document.getElementById('r-cat');
  if (catBtn && totalCatalogLessons) catBtn.onclick = () => togglePanel('r-cat-panel');
  document.querySelectorAll('#r-cat-panel [data-lesson]').forEach((row) => {
    row.onclick = () => {
      setReaderPanel(null);
      go(readerHash(row.dataset.lessonCourse || id, 'lessons', row.dataset.lesson));
    };
  });
  document.querySelectorAll('#r-cat-panel [data-rcat-scope]').forEach((tab) => {
    tab.onclick = () => {
      const scope = tab.dataset.rcatScope;
      document.querySelectorAll('#r-cat-panel [data-rcat-scope]').forEach((item) => {
        const on = item === tab;
        item.classList.toggle('on', on);
        item.setAttribute('aria-selected', String(on));
      });
      document.querySelectorAll('#r-cat-panel [data-rcat-pane]').forEach((pane) => {
        pane.hidden = pane.dataset.rcatPane !== scope;
      });
    };
  });

  // Typography sheet: every tap writes the (validated) prefs and applies them to
  // the lesson on screen immediately, so the change is visible behind the sheet.
  const prefsBtn = document.getElementById('r-font');
  if (prefsBtn) prefsBtn.onclick = () => togglePanel('r-prefs');
  document.querySelectorAll('#r-prefs .rseg').forEach((seg) => {
    seg.onclick = () => {
      const next = writeReaderPrefs({
        ...readerPrefs(),
        [seg.dataset.pref]: prefValueFromSeg(seg.dataset.pref, seg.dataset.value),
      });
      applyReaderPrefs(next);
      paintPrefSegs(next);
    };
  });
  const prefsReset = document.getElementById('r-prefs-reset');
  if (prefsReset) {
    prefsReset.onclick = () => {
      const next = writeReaderPrefs(resolveReaderPrefs(null));
      applyReaderPrefs(next);
      paintPrefSegs(next);
    };
  }

}

// ---------------------------------------------------------------- search ----

async function renderSearch(q) {
  setTopbar(`
    <button class="back" id="btn-back">‹ 返回</button>
    <div class="spacer"></div>
    ${themeButtonHTML()}
  `);
  document.getElementById('btn-back').onclick = () => go('#/');

  app.innerHTML = `
    <div class="search">
      <span class="glass">⌕</span>
      <input id="q" placeholder="搜索课程、讲义、学习记录…" value="${esc(q)}" enterkeyhint="search" />
    </div>
    <div id="results"></div>
  `;
  const input = document.getElementById('q');
  const box = document.getElementById('results');
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') go(`#/search?q=${encodeURIComponent(input.value.trim())}`);
  });
  wireLiveSearch(input, box);
  if (!q) {
    box.innerHTML = emptyPanel('输入关键词开始搜索。');
    return;
  }
  liveSearch(q, box);
}

// ----------------------------------------------------------------- sheet ----
// (Removed: new topics are always created by an agent / teach workflow,
//  never through the UI.)

// ------------------------------------------------------------------ boot ----

window.addEventListener('hashchange', render);
// The reader's position must survive *any* way out of the document, not just a
// hash change: a tab switch or a browser-level back fires neither.
window.addEventListener('pagehide', flushActiveReaderY);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flushActiveReaderY();
});

(async function boot() {
  applyTheme(currentTheme(), false); // sync meta color + buttons with the pre-paint choice
  if (!STATIC) {
    // Surfaces a login redirect via api() if a password is set.
    try {
      const st = await api('/api/state');
      state.progressWarning = st.progressWarning || null;
    } catch {
      // ignore — render will surface any auth problem
    }
  } else {
    // Quarantine a corrupt local store before the first paint, so its warning
    // is available to the home page.
    readLocalProgress();
  }
  if (!location.hash) location.hash = '#/';
  const restoreY = takeScrollRestore();
  await render();
  if (restoreY) requestAnimationFrame(() => window.scrollTo(0, restoreY));
})();
