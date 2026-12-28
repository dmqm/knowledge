// Audits the per-course cover plates: `courses/<id>/cover.svg`.
//
//   node scripts/audit-covers.mjs [--course <id>] [--json] [--content ./courses]
//
// The art is a CSS mask, so the contract is narrow on purpose: one square
// canvas, white paint only (the colour comes from the course's group token in
// CSS), no scripts, images, text, gradients or external references, and every
// course gets its own drawing. Zero dependencies; the pure helpers below are
// imported by tests/covers.test.mjs.

import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

import { scanCourses } from '../lib/scan.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DEFAULT_CONTENT = path.join(ROOT, 'courses');

export const COVER_MAX_BYTES = 12 * 1024;
export const COVER_MAX_ELEMENTS = 160;
export const COVER_VIEWBOX = '0 0 100 100';

// Only these elements may appear. `<text>` is out because the title is HTML and
// font metrics would differ across phones; `<image>`/`<use>`/`<defs>` keep the
// file a self-contained drawing rather than a document.
const ALLOWED_ELEMENTS = new Set([
  'svg',
  'g',
  'path',
  'rect',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'title',
  'desc',
]);

const DRAWING_ELEMENTS = new Set([
  'path',
  'rect',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
]);

const COLOR_ATTRS = ['fill', 'stroke', 'stop-color', 'flood-color', 'color', 'lighting-color'];
const ALLOWED_COLORS = new Set(['#fff', '#ffffff', 'white', 'none', 'transparent']);

function normalizeViewBox(value) {
  return String(value || '')
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .join(' ');
}

// Comments and whitespace are presentation noise; two covers that differ only
// there are the same drawing and must be treated as duplicates.
export function normalizeCover(raw) {
  return String(raw || '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\s+/g, '')
    .trim();
}

export function hashCover(raw) {
  return createHash('sha1').update(normalizeCover(raw)).digest('hex');
}

function attrsOf(tag) {
  const attrs = new Map();
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*("([^"]*)"|'([^']*)')/g;
  let m;
  while ((m = re.exec(tag))) {
    attrs.set(m[1].toLowerCase(), m[3] ?? m[4] ?? '');
  }
  return attrs;
}

// Pure validator. Returns { problems, warnings } with stable codes so the tests
// and the CLI agree on why a file was rejected.
export function validateCoverSvg(raw, { file = 'cover.svg' } = {}) {
  const problems = [];
  const warnings = [];
  const add = (code, message) => problems.push({ code, message, file });
  const text = String(raw || '');
  const bytes = Buffer.byteLength(text, 'utf8');

  if (!/^\s*(?:<\?xml[\s\S]*?\?>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg\b/i.test(text)) {
    add('svg-root', '文件必须以 <svg> 根元素开始');
  }

  const viewBox = text.match(/\bviewBox\s*=\s*("([^"]*)"|'([^']*)')/i);
  const viewBoxValue = viewBox ? viewBox[2] ?? viewBox[3] ?? '' : '';
  if (!viewBox) add('viewBox', `缺少 viewBox，必须是 ${COVER_VIEWBOX}`);
  else if (normalizeViewBox(viewBoxValue) !== COVER_VIEWBOX) {
    add('viewBox', `viewBox 必须是 ${COVER_VIEWBOX}，实际是 ${viewBoxValue}`);
  }

  if (bytes > COVER_MAX_BYTES) {
    add('size', `文件 ${(bytes / 1024).toFixed(1)} KB，超过 ${COVER_MAX_BYTES / 1024} KB 上限`);
  }

  // Walk every opening tag: element allowlist, event/style/href attributes,
  // and colour values. Closing tags and comments are ignored.
  const tagRe = /<\s*([a-zA-Z][\w:-]*)([^>]*)>/g;
  let tag;
  let elements = 0;
  let drawings = 0;
  while ((tag = tagRe.exec(text))) {
    const name = tag[1].toLowerCase();
    elements += 1;
    if (!ALLOWED_ELEMENTS.has(name)) {
      add('element', `不允许的元素 <${name}>`);
    }
    if (DRAWING_ELEMENTS.has(name)) drawings += 1;
    const attrs = attrsOf(tag[0]);
    for (const [attr, value] of attrs) {
      if (/^on/.test(attr)) add('event-attr', `不允许事件属性 ${attr}`);
      if (attr === 'style') add('style-attr', '不允许 style 属性，颜色与透明度用展示属性');
      if (attr === 'href' || attr === 'xlink:href' || attr === 'src') {
        add('external-ref', `不允许引用属性 ${attr}`);
      }
      if (COLOR_ATTRS.includes(attr)) {
        const v = String(value).trim().toLowerCase();
        if (!ALLOWED_COLORS.has(v)) {
          add('literal-color', `${attr}="${value}" 不是单色遮罩允许的颜色`);
        }
      }
      if (/(?:^|;)\s*url\s*\(/i.test(value) || /^url\s*\(/i.test(value)) {
        add('url-ref', `${attr} 引用了外部或内部资源 url(...)`);
      }
      if (['opacity', 'fill-opacity', 'stroke-opacity'].includes(attr)) {
        const n = Number(value);
        if (!Number.isFinite(n) || n < 0 || n > 1) {
          add('opacity', `${attr}="${value}" 必须是 0–1 的数字`);
        }
      }
    }
  }

  if (elements > COVER_MAX_ELEMENTS) {
    add('elements', `元素 ${elements} 个，超过 ${COVER_MAX_ELEMENTS} 上限`);
  }
  if (!drawings) add('drawing', '没有任何可绘制的图形元素');

  return { problems, warnings, bytes, elements };
}

function parseArgs(argv) {
  const args = { json: false, course: null, content: DEFAULT_CONTENT };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--json') args.json = true;
    else if (a === '--course') args.course = argv[(i += 1)] || null;
    else if (a.startsWith('--course=')) args.course = a.slice('--course='.length);
    else if (a === '--content') args.content = path.resolve(argv[(i += 1)] || '.');
    else if (a.startsWith('--content=')) args.content = path.resolve(a.slice('--content='.length));
  }
  return args;
}

// Scans every course so duplicate detection stays global even with --course;
// the report then narrows to the requested course.
export async function auditCovers({ course = null, contentRoot = DEFAULT_CONTENT } = {}) {
  const courses = await scanCourses(contentRoot);
  const problems = [];
  const entries = [];
  const byHash = new Map();

  for (const entry of courses) {
    const file = path.join(contentRoot, entry.id, 'cover.svg');
    const record = {
      course: entry.id,
      title: entry.title,
      file: path.relative(ROOT, file).replace(/\\/g, '/'),
      bytes: 0,
      elements: 0,
      hash: null,
      problems: [],
    };
    if (!entry.cover) {
      record.problems.push({ code: 'missing', message: '缺少 cover.svg' });
    } else {
      let raw = '';
      try {
        raw = await fs.readFile(file, 'utf8');
      } catch (err) {
        record.problems.push({ code: 'unreadable', message: `无法读取: ${err.message}` });
      }
      if (raw) {
        const result = validateCoverSvg(raw, { file: record.file });
        record.bytes = result.bytes;
        record.elements = result.elements;
        record.hash = hashCover(raw);
        record.problems.push(...result.problems);
        const list = byHash.get(record.hash) || [];
        list.push(record.course);
        byHash.set(record.hash, list);
      }
    }
    entries.push(record);
  }

  // Mark every member of a duplicated group, not just the later one.
  for (const record of entries) {
    if (!record.hash) continue;
    const group = byHash.get(record.hash) || [];
    if (group.length > 1) {
      const others = group.filter((id) => id !== record.course);
      record.problems.push({
        code: 'duplicate',
        message: `与 ${others.join('、')} 的封面完全相同`,
      });
    }
  }

  if (course) {
    const hit = entries.find((record) => record.course === course);
    if (!hit) {
      problems.push({ code: 'unknown-course', message: `找不到课程 ${course}`, file: 'courses' });
    }
  }

  const shown = course ? entries.filter((record) => record.course === course) : entries;
  const shownProblems = shown.flatMap((record) =>
    record.problems.map((problem) => ({ ...problem, course: record.course, file: record.file })),
  );
  const allProblems = [...problems, ...shownProblems];
  const unique = new Set(entries.map((record) => record.hash).filter(Boolean)).size;
  const totalBytes = entries.reduce((sum, record) => sum + record.bytes, 0);
  const maxBytes = entries.reduce((max, record) => Math.max(max, record.bytes), 0);

  return {
    root: ROOT,
    courses: shown,
    totals: {
      courses: shown.length,
      covers: shown.filter((record) => record.hash).length,
      unique,
      duplicates: entries.filter((record) => record.problems.some((p) => p.code === 'duplicate'))
        .length,
      problems: allProblems.length,
      totalBytes,
      maxBytes,
    },
    problems: allProblems,
  };
}

export function report(result, { json = false } = {}) {
  const failed = result.problems.length > 0;
  if (json) {
    return {
      failed,
      generatedAt: new Date().toISOString(),
      root: result.root,
      totals: { ...result.totals, failed },
      courses: result.courses,
      problems: result.problems,
    };
  }

  const lines = [];
  lines.push(
    `课程 ${result.totals.courses} 门，封面 ${result.totals.covers} 张，唯一 ${result.totals.unique}，` +
      `合计 ${(result.totals.totalBytes / 1024).toFixed(1)} KB，最大 ${(result.totals.maxBytes / 1024).toFixed(1)} KB，` +
      `违规 ${result.totals.problems} 项`,
  );
  lines.push('course,bytes,elements,problems');
  for (const record of result.courses) {
    lines.push([record.course, record.bytes, record.elements, record.problems.length].join(','));
  }
  for (const problem of result.problems) {
    lines.push(`${problem.file} [${problem.code}] ${problem.message}`);
  }
  lines.push(failed ? 'FAIL' : 'OK');
  return lines.join('\n');
}

export function isFailedReport(output, { json = false } = {}) {
  return json ? Boolean(output?.failed) : /(^|\n)FAIL\n?$/.test(String(output));
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const result = await auditCovers({ course: args.course, contentRoot: args.content });
  const output = report(result, args);
  if (args.json) console.log(JSON.stringify(output, null, 2));
  else console.log(output);
  process.exitCode = isFailedReport(output, args) ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
}
