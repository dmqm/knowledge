// Scans the content root for `teach` workspaces and turns each one into a
// "course" the learning center can render.
//
// A `teach` workspace is any directory that contains a MISSION.md file or a
// `lessons/` folder. Layout produced by the teach skill:
//
//   <course>/
//     MISSION.md
//     RESOURCES.md
//     NOTES.md
//     lessons/*.html
//     reference/*.html
//     learning-records/*.md
//     assets/*

import fs from 'node:fs/promises';
import path from 'node:path';

import { renderMarkdown } from './md.mjs';
import {
  LESSON_FORMAT,
  detectLessonFormat,
  isLessonFragment,
  validateLessonFragment,
} from '../public/content-contract.js';

export async function exists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Count readable length the way a Chinese reader thinks about it.
// Splitting on whitespace only works for space-separated languages: Chinese
// prose has no spaces, so "2513 汉字" collapsed into "244 词". Here each CJK
// character counts as one unit and each run of latin/digit characters counts
// as one word — which is what the "字数" label on the card actually promises.
function countUnits(text) {
  const t = String(text || '');
  let cjk = 0;
  let latin = 0;
  let inLatin = false;
  for (const ch of t) {
    const cp = ch.codePointAt(0);
    const isCjk =
      (cp >= 0x4e00 && cp <= 0x9fff) || // CJK Unified Ideographs
      (cp >= 0x3400 && cp <= 0x4dbf) || // Extension A
      (cp >= 0xf900 && cp <= 0xfaff) || // Compatibility Ideographs
      (cp >= 0x3040 && cp <= 0x30ff) || // Kana
      (cp >= 0xac00 && cp <= 0xd7af); // Hangul
    if (isCjk) {
      cjk += 1;
      inLatin = false;
      continue;
    }
    const isWordish = /[A-Za-z0-9]/.test(ch);
    if (isWordish) {
      if (!inLatin) latin += 1;
      inLatin = true;
    } else {
      inLatin = false;
    }
  }
  return cjk + latin;
}

export function htmlTitle(html, fallback) {
  // 新格式片段里没有文档 <title>（契约禁止），但内联 SVG 的 <svg><title> 是合法
  // 内容，不能拿来当讲义标题。片段一律从 h1/h2 取标题。
  if (!isLessonFragment(html)) {
    const t = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    if (t && t[1].trim()) return t[1].trim();
  }
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (h1 && h1[1].trim()) return stripTags(h1[1]).slice(0, 120);
  const h2 = html.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i);
  if (h2 && h2[1].trim()) return stripTags(h2[1]).slice(0, 120);
  return fallback;
}

function humanFromFilename(name) {
  return name
    .replace(/\.(html?|md)$/i, '')
    .replace(/^\d+[-_]?/, '')
    .replace(/[-_]+/g, ' ')
    .trim();
}

export function slugify(input) {
  const base = String(input)
    .trim()
    .toLowerCase()
    .replace(/[\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return base || `course-${Date.now()}`;
}

function missionTitle(md, fallback) {
  const m = md.match(/^#\s+(.*)$/m);
  if (m) {
    return m[1].replace(/^Mission:\s*/i, '').trim() || fallback;
  }
  return fallback;
}

// 新格式讲义的校验分两种口径，和「无法读取讲义」保持同一套处理：
//   - strict（导出）：抛错中断，绝不发布含坏讲义的静态包；
//   - 非 strict（服务器）：记一条告警继续扫描，该讲仍按旧格式路径渲染。
// 判定逻辑来自 public/content-contract.js，server / export / 迁移脚本 / 浏览器
// 共用同一份，不在这里另写一套。
function checkLessonFragment(raw, full, { strict, onLessonWarning }) {
  if (detectLessonFormat(raw) !== LESSON_FORMAT.LESSON_V1) return;
  const result = validateLessonFragment(raw);
  if (result.ok) return;
  const message = `新格式讲义校验失败 ${full}: ${result.errors.slice(0, 3).join('；')}`;
  if (strict) throw new Error(message);
  if (typeof onLessonWarning === 'function') onLessonWarning(message);
}

async function listDocs(dir, courseId, kind, ext, urlBase, strict = false, onLessonWarning = null) {
  let names;
  try {
    names = await fs.readdir(dir);
  } catch (err) {
    // Optional dirs (`reference/`, `learning-records/`) may be absent. Any
    // other failure means we cannot see the content: in strict mode (export)
    // that must abort instead of publishing a partial site.
    if (strict && err.code !== 'ENOENT') {
      throw new Error(`无法读取目录 ${dir}: ${err.message}`);
    }
    return [];
  }
  const files = names.filter((n) => n.toLowerCase().endsWith(ext)).sort();
  const out = [];
  for (const file of files) {
    const full = path.join(dir, file);
    let title = humanFromFilename(file);
    let meta = {};
    if (ext === '.html') {
      let raw = null;
      try {
        raw = await fs.readFile(full, 'utf8');
        title = htmlTitle(raw, title);
        meta = { words: countUnits(stripTags(raw)) };
      } catch (err) {
        if (strict) throw new Error(`无法读取讲义 ${full}: ${err.message}`);
      }
      // 校验放在读取的 try 之外：strict 下校验错误必须是自己的错误信息，
      // 不能被「无法读取讲义」包一层。
      if (raw !== null) checkLessonFragment(raw, full, { strict, onLessonWarning });
    } else if (ext === '.md') {
      try {
        const raw = await fs.readFile(full, 'utf8');
        const m = raw.match(/^#\s+(.*)$/m);
        if (m) title = m[1].trim();
      } catch (err) {
        if (strict) throw new Error(`无法读取记录 ${full}: ${err.message}`);
      }
    }
    const stat = await fs.stat(full).catch(() => null);
    out.push({
      file,
      title,
      kind,
      url: `${urlBase}/${encodeURIComponent(courseId)}/${kind}/${encodeURIComponent(file)}`,
      mtime: stat ? stat.mtimeMs : 0,
      ...meta,
    });
  }
  return out;
}

export async function readCourse(dir, id, { strict = false, onLessonWarning = null } = {}) {
  const missionPath = path.join(dir, 'MISSION.md');
  const lessonsDir = path.join(dir, 'lessons');
  const hasMission = await exists(missionPath);
  const hasLessons = await exists(lessonsDir);
  if (!hasMission && !hasLessons) return null;

  let mission = '';
  if (hasMission) {
    try {
      mission = await fs.readFile(missionPath, 'utf8');
    } catch (err) {
      if (strict) throw new Error(`无法读取 ${missionPath}: ${err.message}`);
    }
  }

  const lessons = await listDocs(
    lessonsDir,
    id,
    'lessons',
    '.html',
    '/files',
    strict,
    onLessonWarning,
  );
  const reference = await listDocs(
    path.join(dir, 'reference'),
    id,
    'reference',
    '.html',
    '/files',
    strict,
    onLessonWarning,
  );
  const records = await listDocs(
    path.join(dir, 'learning-records'),
    id,
    'learning-records',
    '.md',
    '/files',
    strict,
    onLessonWarning,
  );

  const resourcesPath = path.join(dir, 'RESOURCES.md');
  const notesPath = path.join(dir, 'NOTES.md');
  const hasResources = await exists(resourcesPath);
  const hasNotes = await exists(notesPath);

  const stat = await fs.stat(dir).catch(() => null);

  return {
    id,
    title: missionTitle(mission, id),
    mission,
    lessons,
    reference,
    records,
    hasResources,
    hasNotes,
    counts: {
      lessons: lessons.length,
      reference: reference.length,
      records: records.length,
    },
    mtime: stat ? stat.mtimeMs : 0,
  };
}

// ---------------------------------------------------------------------------
// Catalog: `categories.json`
// ---------------------------------------------------------------------------
//
// Optional `categories.json` at the content root describes the home page. Every
// field except `groups[].name` / `groups[].courses` is optional, so an old file
// keeps working:
//
//   {
//     "groups": [
//       { "name": "财富与社会", "description": "…", "order": 1, "color": "wealth",
//         "courses": ["duan-yongping", "inside-the-system"] }
//     ],
//     "series": [ { "name": "情感与关系", "courses": ["…01-foundations", "…02-self"] } ],
//     "courses": {
//       "duan-yongping": { "tags": ["投资"], "summary": "…",
//                          "related": ["inside-the-system"], "prev": "…", "next": "…" }
//     }
//   }
//
// The file is optional on purpose — without it every course falls into one
// group and the portal still works. Keeping it next to the content (not in
// config.json, which is gitignored) means the published static build gets the
// same groups, tags and links.

export const DEFAULT_GROUP = '更多主题';
export const RELATED_LIMIT = 5;

function cleanId(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Course-id lists: drop non-strings, blanks and duplicates, keep the order.
function idList(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const out = [];
  for (const item of value) {
    const id = cleanId(item);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

function groupOrder(value, fallback) {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) ? n : fallback;
}

// Read and normalise `categories.json`. Never throws: a missing/unreadable or
// malformed file yields an empty catalog plus a `warning` string, because a
// broken catalog must not stop the portal (or the static export) from working.
export async function readCatalog(contentRoot) {
  const empty = { groups: [], series: [], courses: {}, warning: null };
  let raw;
  try {
    raw = await fs.readFile(path.join(contentRoot, 'categories.json'), 'utf8');
  } catch (err) {
    const reason =
      err && err.code === 'ENOENT'
        ? '未找到 categories.json'
        : `无法读取 categories.json: ${err.message}`;
    return { ...empty, warning: `${reason}，所有课程归入「${DEFAULT_GROUP}」` };
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    return { ...empty, warning: `categories.json 不是合法 JSON: ${err.message}` };
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ...empty, warning: 'categories.json 顶层必须是 JSON 对象' };
  }

  const groups = [];
  const rawGroups = Array.isArray(parsed.groups) ? parsed.groups : [];
  rawGroups.forEach((group, index) => {
    if (!group || typeof group !== 'object' || Array.isArray(group)) return;
    const name = cleanId(group.name);
    if (!name) return;
    groups.push({
      name,
      description: typeof group.description === 'string' ? group.description.trim() : '',
      // Array position is the default order; an explicit `order` overrides it.
      order: groupOrder(group.order, index),
      // Raw token passthrough: an unknown color is the front-end's to fall back.
      color:
        typeof group.color === 'string' && group.color.trim() ? group.color.trim() : null,
      courses: idList(group.courses),
    });
  });

  const series = [];
  const rawSeries = Array.isArray(parsed.series) ? parsed.series : [];
  for (const entry of rawSeries) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const name = cleanId(entry.name);
    if (!name) continue;
    series.push({ name, courses: idList(entry.courses) });
  }

  const courses = {};
  const rawCourses =
    parsed.courses && typeof parsed.courses === 'object' && !Array.isArray(parsed.courses)
      ? parsed.courses
      : {};
  for (const [key, value] of Object.entries(rawCourses)) {
    const id = cleanId(key);
    if (!id || !value || typeof value !== 'object' || Array.isArray(value)) continue;
    courses[id] = {
      tags: idList(value.tags),
      summary: typeof value.summary === 'string' ? value.summary.trim() : '',
      related: idList(value.related),
      prev: cleanId(value.prev) || null,
      next: cleanId(value.next) || null,
    };
  }

  return { groups, series, courses, warning: null };
}

// The home-page group list for `GET /api/courses` / static `api/courses.json`.
//
// Only groups the catalog actually declares are published: the implicit
// 「更多主题」 bucket is a per-course fallback for ungrouped content, not a
// section of its own. `readCatalog` has already resolved every default, so this
// only orders the list (stable: equal `order` keeps declaration order) and
// narrows it to the four public fields.
export function buildGroups(catalog) {
  const groups = Array.isArray(catalog && catalog.groups) ? catalog.groups : [];
  return groups
    .map((group, index) => ({
      name: group.name,
      description: typeof group.description === 'string' ? group.description : '',
      order: Number.isFinite(group.order) ? group.order : index,
      color: group.color || null,
    }))
    .sort((a, b) => a.order - b.order);
}

// Fill the catalog-derived fields on every scanned course:
// group/groupOrder/color/tags/summary/series/prev/next/related.
//
// `series[].courses` order is the single source of truth for prev/next; an
// explicit `prev`/`next` in the `courses` map overrides it. Declarations that
// point at a nonexistent course are ignored — a typo must not create a ghost
// course or a dead link.
export function applyCatalog(courses, catalog, { relatedLimit = RELATED_LIMIT } = {}) {
  const list = Array.isArray(courses) ? courses : [];
  const cat = catalog || {};
  const groups = Array.isArray(cat.groups) ? cat.groups : [];
  const metaMap =
    cat.courses && typeof cat.courses === 'object' && !Array.isArray(cat.courses)
      ? cat.courses
      : {};
  const byId = new Map(list.map((course) => [course.id, course]));

  const membership = new Map();
  for (const group of groups) {
    for (const id of Array.isArray(group.courses) ? group.courses : []) {
      membership.set(id, group);
    }
  }

  // 1) Group + course metadata defaults. Every course gets every field so the
  //    front-end can render without existence checks.
  for (const course of list) {
    const group = membership.get(course.id);
    course.group = group ? group.name : DEFAULT_GROUP;
    course.groupOrder = group ? group.order : Number.MAX_SAFE_INTEGER;
    course.color = group ? group.color : null;
    const meta = metaMap[course.id] || {};
    course.tags = Array.isArray(meta.tags) ? [...meta.tags] : [];
    course.summary = typeof meta.summary === 'string' ? meta.summary : '';
    course.series = null;
    course.seriesIndex = null;
    course.seriesTotal = 0;
    course.prev = null;
    course.next = null;
    course.related = [];
  }

  // 2) Series order -> prev/next. Unknown ids are dropped before indexing so a
  //    typo cannot shift the neighbours into a dead link.
  for (const entry of Array.isArray(cat.series) ? cat.series : []) {
    const ids = (Array.isArray(entry.courses) ? entry.courses : []).filter((id) => byId.has(id));
    for (const [index, id] of ids.entries()) {
      const course = byId.get(id);
      course.series = entry.name;
      course.seriesIndex = index + 1;
      course.seriesTotal = ids.length;
      course.prev = index > 0 ? ids[index - 1] : null;
      course.next = index < ids.length - 1 ? ids[index + 1] : null;
    }
  }

  // 3) Explicit prev/next override the series order (unknown targets ignored).
  for (const course of list) {
    const meta = metaMap[course.id] || {};
    for (const key of ['prev', 'next']) {
      const target = meta[key];
      if (!target || target === course.id || !byId.has(target)) continue;
      course[key] = target;
    }
  }

  // 4) Related: explicit declarations first, then auto-fill up to the cap.
  //    Auto score: same group +2, each shared tag +1; ties go to the more
  //    recently touched course, then to the smaller id for a stable order.
  for (const course of list) {
    const meta = metaMap[course.id] || {};
    const related = [];
    const taken = new Set([course.id]);
    for (const id of Array.isArray(meta.related) ? meta.related : []) {
      if (related.length >= relatedLimit) break;
      if (taken.has(id) || !byId.has(id)) continue;
      taken.add(id);
      related.push(id);
    }

    if (related.length < relatedLimit) {
      const myTags = new Set(course.tags);
      const candidates = [];
      for (const other of list) {
        if (taken.has(other.id)) continue;
        let score = other.group === course.group ? 2 : 0;
        for (const tag of other.tags) if (myTags.has(tag)) score += 1;
        if (score > 0) candidates.push({ id: other.id, score, mtime: other.mtime || 0 });
      }
      candidates.sort(
        (a, b) =>
          b.score - a.score ||
          b.mtime - a.mtime ||
          (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
      );
      for (const candidate of candidates) {
        if (related.length >= relatedLimit) break;
        related.push(candidate.id);
      }
    }
    course.related = related;
  }

  return list;
}

// Cheap course list (id + title + dir mtime, no lesson bodies). The detail
// endpoint needs group/tags/related cards but never the word counts, so a full
// `scanCourses` there would re-read every lesson of every course (~0.5s).
export async function readCourseStubs(contentRoot) {
  let entries;
  try {
    entries = await fs.readdir(contentRoot, { withFileTypes: true });
  } catch {
    return [];
  }
  const stubs = [];
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const dir = path.join(contentRoot, entry.name);
    const missionPath = path.join(dir, 'MISSION.md');
    const hasMission = await exists(missionPath);
    if (!hasMission && !(await exists(path.join(dir, 'lessons')))) continue;
    const mission = hasMission ? await fs.readFile(missionPath, 'utf8').catch(() => '') : '';
    const stat = await fs.stat(dir).catch(() => null);
    stubs.push({
      id: entry.name,
      title: missionTitle(mission, entry.name),
      mtime: stat ? stat.mtimeMs : 0,
    });
  }
  return stubs;
}

// `onCatalog` hands the normalised catalog to the caller (the group list is
// part of the course-list payload), so the file is read once, not twice.
export async function scanCourses(
  contentRoot,
  { strict = false, onCatalogWarning, onCatalog, onLessonWarning } = {},
) {
  let entries;
  try {
    entries = await fs.readdir(contentRoot, { withFileTypes: true });
  } catch (err) {
    // The live server can tolerate a missing content root (it shows an empty
    // list); the exporter cannot — an empty `courses.json` would be published.
    if (strict) throw new Error(`无法读取内容目录 ${contentRoot}: ${err.message}`);
    return [];
  }
  const catalog = await readCatalog(contentRoot);
  if (catalog.warning && typeof onCatalogWarning === 'function') {
    onCatalogWarning(catalog.warning);
  }
  if (typeof onCatalog === 'function') onCatalog(catalog);
  const courses = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith('.')) continue;
    const dir = path.join(contentRoot, entry.name);
    if (strict) {
      // Surface an unreadable course dir instead of silently skipping it.
      try {
        await fs.readdir(dir);
      } catch (err) {
        throw new Error(`无法读取课程目录 ${dir}: ${err.message}`);
      }
    }
    const course = await readCourse(dir, entry.name, { strict, onLessonWarning });
    if (!course) continue;
    courses.push(course);
  }
  applyCatalog(courses, catalog);
  // Group order wins; inside a group the most recently touched topic is first.
  courses.sort((a, b) => a.groupOrder - b.groupOrder || b.mtime - a.mtime);
  return courses;
}

// ---------------------------------------------------------------------------
// Shared payload builders
// ---------------------------------------------------------------------------
//
// server.mjs (live progress) and scripts/export.mjs (static, no progress) must
// stay byte-for-byte compatible on field names and meaning. Two copies of this
// drifted before; keep it one function.
//
// Related/prev/next/series leave the scan layer as bare ids (that is what the
// catalog file declares) and become renderable cards here: the course page must
// be able to draw them from the detail payload alone, without a second list
// request. `extra.courses` supplies the titles/groups/colors for the links.

function courseIndex(courses) {
  const index = new Map();
  for (const entry of Array.isArray(courses) ? courses : []) {
    if (entry && typeof entry.id === 'string') index.set(entry.id, entry);
  }
  return index;
}

function relatedCards(ids, index) {
  return (Array.isArray(ids) ? ids : []).map((id) => {
    const course = index.get(id);
    return {
      id,
      title: course ? course.title : id,
      group: course ? course.group || DEFAULT_GROUP : DEFAULT_GROUP,
      color: course ? course.color || null : null,
    };
  });
}

function neighbourCard(id, index) {
  if (!id) return null;
  const course = index.get(id);
  return { id, title: course ? course.title : id };
}

function seriesCard(course) {
  if (!course.series) return null;
  return {
    name: course.series,
    index: Number.isFinite(course.seriesIndex) ? course.seriesIndex : 1,
    total: Number.isFinite(course.seriesTotal) ? course.seriesTotal : 0,
  };
}

// Catalog entry for the course list.
//   extra.done     lessons marked done (server mode; static mode always 0)
//   extra.lessons  include the lesson file-name array the static browser needs
//                  to recount progress from localStorage
//   extra.courses  the scanned course list, used to fill related/prev/next
export function buildCourseSummary(course, extra = {}) {
  const lessons = Array.isArray(course.lessons) ? course.lessons : [];
  const files = lessons.map((lesson) => lesson.file);
  const done = Number.isFinite(extra.done) ? extra.done : 0;
  const index = courseIndex(extra.courses || [course]);
  const entry = {
    id: course.id,
    title: course.title,
    group: course.group || DEFAULT_GROUP,
    color: course.color || null,
    tags: course.tags || [],
    summary: course.summary || '',
    series: seriesCard(course),
    prev: neighbourCard(course.prev, index),
    next: neighbourCard(course.next, index),
    related: relatedCards(course.related, index),
    counts: course.counts,
    done,
    total: files.length,
    // `firstLesson` is where an unread course opens; `lastLesson` predates it
    // and stays published for any older consumer. Both are null on an empty
    // course, so the shelf can fall back to the course page.
    firstLesson: files.length ? files[0] : null,
    lastLesson: files.length ? files[files.length - 1] : null,
    mtime: course.mtime,
  };
  if (extra.lessons) entry.lessons = files;
  return entry;
}

// The `course` half of the detail payload (GET /api/courses/:id and the static
// api/courses/<id>.json). `dir` is the resolved course directory; when
// `strict` is set an unreadable file fails the build instead of rendering an
// empty section.
export async function buildCourseDetail(course, { dir, strict = false, courses } = {}) {
  const readText = async (file) => {
    try {
      return await fs.readFile(file, 'utf8');
    } catch (err) {
      if (strict) throw new Error(`无法读取文件 ${file}: ${err.message}`);
      return '';
    }
  };

  const [resourcesRaw, notesRaw] = await Promise.all([
    course.hasResources ? readText(path.join(dir, 'RESOURCES.md')) : '',
    course.hasNotes ? readText(path.join(dir, 'NOTES.md')) : '',
  ]);

  const records = [];
  for (const rec of course.records) {
    const raw = await readText(path.join(dir, 'learning-records', rec.file));
    records.push({ ...rec, html: renderMarkdown(raw) });
  }

  const index = courseIndex(courses || [course]);

  return {
    id: course.id,
    title: course.title,
    missionTitle: course.title,
    missionHtml: renderMarkdown(course.mission),
    resourcesHtml: resourcesRaw ? renderMarkdown(resourcesRaw) : '',
    notesHtml: notesRaw ? renderMarkdown(notesRaw) : '',
    hasResources: course.hasResources,
    hasNotes: course.hasNotes,
    lessons: course.lessons,
    reference: course.reference,
    records,
    counts: course.counts,
    group: course.group || DEFAULT_GROUP,
    color: course.color || null,
    tags: course.tags || [],
    summary: course.summary || '',
    series: seriesCard(course),
    prev: neighbourCard(course.prev, index),
    next: neighbourCard(course.next, index),
    related: relatedCards(course.related, index),
  };
}

// Full-text search across every lesson, mission and learning record.
//
// The index is built once and reused until the content actually changes.
// Before, every keystroke re-read every file of every course from disk —
// ~1s per request on a laptop, and the phone fires one request per typed
// character.
//
// Two separate concerns, deliberately kept apart:
//   - the *signature* is a cheap `stat` walk. It must never read file bodies,
//     or the cache check costs more than the search it is supposed to save.
//   - the *index* is the expensive part, built only when the signature moved.
const searchIndexCache = new Map();

// Cheap: stats only, never opens a file.
async function contentSignature(contentRoot) {
  let newest = 0;
  const walk = async (dir, depth) => {
    if (depth > 3) return;
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.') || entry.name === '_originals') continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(full, depth + 1);
        continue;
      }
      if (!/\.(html|md)$/i.test(entry.name)) continue;
      const stat = await fs.stat(full).catch(() => null);
      if (stat) newest = Math.max(newest, stat.mtimeMs);
    }
  };
  await walk(contentRoot, 0);
  return newest;
}

async function buildSearchIndex(contentRoot, courses) {
  const index = [];
  for (const course of courses) {
    const dir = path.join(contentRoot, course.id);

    index.push({
      courseId: course.id,
      courseTitle: course.title,
      label: 'MISSION',
      kind: 'mission',
      url: null,
      text: course.mission.replace(/[#*`>]/g, ''),
    });

    for (const lesson of course.lessons) {
      const raw = await fs
        .readFile(path.join(dir, 'lessons', lesson.file), 'utf8')
        .catch(() => '');
      index.push({
        courseId: course.id,
        courseTitle: course.title,
        label: lesson.title,
        kind: 'lesson',
        url: lesson.url,
        text: stripTags(raw),
      });
    }

    for (const rec of course.records) {
      const raw = await fs
        .readFile(path.join(dir, 'learning-records', rec.file), 'utf8')
        .catch(() => '');
      index.push({
        courseId: course.id,
        courseTitle: course.title,
        label: rec.title,
        kind: 'record',
        url: rec.url,
        text: raw,
      });
    }
  }
  return index;
}

async function getSearchIndex(contentRoot) {
  const sig = await contentSignature(contentRoot);
  const hit = searchIndexCache.get(contentRoot);
  if (hit && hit.sig === sig) return hit.index;

  // Only when the signature actually moved do we pay for a full re-scan.
  const courses = await scanCourses(contentRoot);
  const index = await buildSearchIndex(contentRoot, courses);
  searchIndexCache.set(contentRoot, { sig, index });
  return index;
}

// How relevant is one document for this query? A hit in the title beats a
// hit buried in the body; more mentions beat one; an early mention beats a
// late one. Without this the results came back in course order, so the most
// on-topic lesson could sit below fifty weak matches.
function relevance(doc, q) {
  const label = String(doc.label || '').toLowerCase();
  const courseTitle = String(doc.courseTitle || '').toLowerCase();
  const text = String(doc.text || '');
  const lower = text.toLowerCase();

  let score = 0;
  if (label.includes(q)) score += 60;
  if (courseTitle.includes(q)) score += 30;
  if (label.toLowerCase().trim() === q) score += 40;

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

export async function searchCourses(contentRoot, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const index = await getSearchIndex(contentRoot);
  const results = [];

  for (const doc of index) {
    const text = String(doc.text || '');
    const idx = text.toLowerCase().indexOf(q);
    if (idx === -1) continue;
    const start = Math.max(0, idx - 60);
    const snippet = `${idx > 60 ? '…' : ''}${text.slice(start, idx + q.length + 90)}${
      idx + q.length + 90 < text.length ? '…' : ''
    }`;
    results.push({
      courseId: doc.courseId,
      courseTitle: doc.courseTitle,
      label: doc.label,
      kind: doc.kind,
      url: doc.url,
      snippet: snippet.trim(),
      score: relevance(doc, q),
    });
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, 60);
}
