#!/usr/bin/env node
// 讲义守门脚本：检查存量/新产出的讲义是否满足 `lc-lesson v1` 契约。
//
//   node scripts/migrate-lesson.mjs --check --course photography
//   node scripts/migrate-lesson.mjs --check --course <id> [--course <id> ...]
//   node scripts/migrate-lesson.mjs --check --all
//
// 历史：本脚本曾承担「旧格式整页 HTML → 无版式语义片段」的一次性批量转换
// （2026-12 的 24 门课迁移已完成），转换路径随后移除——迁移使命结束，转换规则
// 继续留在历史提交里（`ae5b00e..批次 9`）。现在只剩检查：
//
//   - 每个 lessons/ reference/ 下的 .html 首个非空白内容必须是 `<!-- lc-lesson v1 -->`；
//   - 合法性只用 public/content-contract.js 的 validateLessonFragment，不另写一套；
//   - 相对链接目标必须存在、且不越出内容目录；
//   - 字数守恒：与 git HEAD 里的旧版原文相比不低于 98%（基线取「剔除 chrome 后」的
//     正文，因为 kicker/toc/nav 是阅读器已知信息、按契约必须丢弃，用整页字数做分母
//     会让合规内容误判成丢内容）。文件在 HEAD 里已是新格式时，守恒无从比对，只给
//     一条「无旧版基线」提示。
//   - 字数口径 = lib/scan.mjs 的 countUnits（两条实现逐字对齐，见下方 copy 说明）。

import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  LESSON_FORMAT,
  LESSON_MARKER,
  detectLessonFormat,
  validateLessonFragment,
} from '../public/content-contract.js';
import { isSameOrInside, isSafeCourseId } from '../lib/safe-path.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const contentRoot = path.resolve(repoRoot, process.env.LC_CONTENT_ROOT || './courses');

// 字数守恒下限（spec：不低于原文 98%）。
const CONSERVATION_FLOOR = 0.98;

// ---------------------------------------------------------------------------
// 文本口径：与 lib/scan.mjs 的 stripTags / countUnits 逐字同口径
// ---------------------------------------------------------------------------
//
// `lib/scan.mjs` 没有导出这两个函数，而本包不允许改它，所以这里保持**逐字复制**，
// 并用 tests/migrate-lesson.test.mjs 的「口径对照」用例对齐 readCourse() 暴露的
// `words` 字段，防止两份漂移。

export function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function countUnits(text) {
  const t = String(text || '');
  let cjk = 0;
  let latin = 0;
  let inLatin = false;
  for (const ch of t) {
    const cp = ch.codePointAt(0);
    const isCjk =
      (cp >= 0x4e00 && cp <= 0x9fff) ||
      (cp >= 0x3400 && cp <= 0x4dbf) ||
      (cp >= 0xf900 && cp <= 0xfaff) ||
      (cp >= 0x3040 && cp <= 0x30ff) ||
      (cp >= 0xac00 && cp <= 0xd7af);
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

// ---------------------------------------------------------------------------
// 旧版基线：截 <body>、丢 chrome
// ---------------------------------------------------------------------------

// 阅读器已知的 chrome：整块丢弃（design Decision 1 规则 4）。
const CHROME_PATTERNS = [
  /<script\b[\s\S]*?<\/script>/gi,
  /<style\b[\s\S]*?<\/style>/gi,
  /<link\b[^>]*>/gi,
  /<meta\b[^>]*>/gi,
  /<nav\b[\s\S]*?<\/nav>/gi,
  // 讲次/课程徽标与页内目录：课程名、第 n 讲、前后讲链接都是阅读器自己渲染的。
  /<p\b[^>]*\bclass\s*=\s*["'][^"']*\bkicker\b[^"']*["'][^>]*>[\s\S]*?<\/p>/gi,
  /<p\b[^>]*\bclass\s*=\s*["'][^"']*\btoc\b[^"']*["'][^>]*>[\s\S]*?<\/p>/gi,
  // 纯排版用的表格列宽声明。
  /<colgroup\b[\s\S]*?<\/colgroup>/gi,
  /<col\b[^>]*>/gi,
];

// 属性解析：链接检查与 chrome 判定都要看 class/data-*，只做最小可用的一套。
const TAG_RE = /<(\/?)([a-zA-Z][^\s/>]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g;
const ATTRIBUTE_RE = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function parseAttributes(source) {
  const attrs = [];
  for (const match of String(source ?? '').matchAll(ATTRIBUTE_RE)) {
    const name = match[1].toLowerCase();
    if (!name) continue;
    const value = match[2] ?? match[3] ?? match[4];
    attrs.push({ name, value });
  }
  return attrs;
}

function getAttr(attrs, name) {
  return attrs.find((attr) => attr.name === name.toLowerCase());
}

function extractBody(raw) {
  const text = String(raw ?? '');
  const match = /<body\b[^>]*>([\s\S]*?)<\/body>/i.exec(text);
  if (match) return match[1];
  // 没有 <body>（理论上不该出现）时退化为整篇：先丢 doctype/html/head 外壳。
  return text
    .replace(/<!doctype[^>]*>/gi, '')
    .replace(/<head\b[\s\S]*?<\/head>/gi, '')
    .replace(/<\/?html\b[^>]*>/gi, '')
    .replace(/<\/?body\b[^>]*>/gi, '');
}

// 原文剔除 chrome 后的正文：字数守恒的分母。
function stripChrome(html) {
  let out = String(html);
  for (const pattern of CHROME_PATTERNS) out = out.replace(pattern, '\n');
  return out;
}

function prepareLegacyBody(raw) {
  return stripChrome(extractBody(raw));
}

// ---------------------------------------------------------------------------
// 链接检查
// ---------------------------------------------------------------------------

const EXTERNAL_LINK_RE = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i;

function collectRelativeLinks(fragment) {
  const links = [];
  for (const match of String(fragment).matchAll(/<(a|img|source|blockquote)\b([^>]*)>/gi)) {
    const tag = match[1].toLowerCase();
    const attrs = parseAttributes(match[2]);
    const targets = [];
    if (tag === 'a') targets.push(['href', getAttr(attrs, 'href')?.value]);
    if (tag === 'img' || tag === 'source') targets.push(['src', getAttr(attrs, 'src')?.value]);
    if (tag === 'blockquote') targets.push(['cite', getAttr(attrs, 'cite')?.value]);
    if (tag === 'source') {
      const srcset = getAttr(attrs, 'srcset')?.value;
      if (srcset) {
        for (const part of String(srcset).split(',')) {
          targets.push(['srcset', part.trim().split(/\s+/)[0]]);
        }
      }
    }
    for (const [attr, value] of targets) {
      if (!value || EXTERNAL_LINK_RE.test(value)) continue;
      links.push({ tag, attr, href: value, target: value.split('#')[0] });
    }
  }
  return links;
}

async function checkLinks(fragment, filePath) {
  const problems = [];
  const dir = path.dirname(filePath);
  for (const link of collectRelativeLinks(fragment)) {
    if (!link.target) continue;
    let decoded;
    try {
      decoded = decodeURIComponent(link.target);
    } catch {
      decoded = link.target;
    }
    const resolved = path.resolve(dir, decoded);
    if (!isSameOrInside(contentRoot, resolved)) {
      problems.push(`相对链接指到内容目录之外：${link.href}`);
      continue;
    }
    try {
      await fs.access(resolved);
    } catch {
      problems.push(`相对链接目标不存在：${link.href}`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------------------
// 课程/文件发现
// ---------------------------------------------------------------------------

async function listCourses() {
  const entries = await fs.readdir(contentRoot, { withFileTypes: true }).catch(() => []);
  const ids = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (!isSafeCourseId(entry.name)) continue;
    ids.push(entry.name);
  }
  return ids.sort();
}

async function listLessonFiles(courseId) {
  const out = [];
  for (const kind of ['lessons', 'reference']) {
    const dir = path.join(contentRoot, courseId, kind);
    let names;
    try {
      names = await fs.readdir(dir);
    } catch {
      continue;
    }
    for (const name of names.filter((n) => n.toLowerCase().endsWith('.html')).sort()) {
      if (name.startsWith('.')) continue;
      out.push({ kind, name, abs: path.join(dir, name), rel: `courses/${courseId}/${kind}/${name}` });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// --check：结构 + 链接 + 字数守恒（基线取 git HEAD 里的旧版原文）
// ---------------------------------------------------------------------------

// 一次 git cat-file --batch 读回所有基线，避免每个文件一次进程启动。
function readGitBaselines(relPaths) {
  const map = new Map();
  if (!relPaths.length) return map;
  const input = relPaths.map((rel) => `HEAD:${rel}`).join('\n') + '\n';
  const result = spawnSync('git', ['cat-file', '--batch'], {
    cwd: repoRoot,
    input,
    maxBuffer: 128 * 1024 * 1024,
  });
  if (result.error || result.status !== 0 || !result.stdout) return map;

  const buffer = result.stdout;
  let offset = 0;
  for (const rel of relPaths) {
    const newline = buffer.indexOf(0x0a, offset);
    if (newline === -1) break;
    const header = buffer.slice(offset, newline).toString('utf8');
    offset = newline + 1;
    if (header.endsWith(' missing') || header.endsWith('ambiguous')) {
      map.set(rel, null);
      continue;
    }
    const size = Number.parseInt(header.split(' ').pop(), 10);
    if (!Number.isFinite(size)) break;
    map.set(rel, buffer.slice(offset, offset + size).toString('utf8'));
    offset += size + 1;
  }
  return map;
}

function baselineUnitsFor(legacyRaw) {
  if (typeof legacyRaw !== 'string') return null;
  if (detectLessonFormat(legacyRaw) === LESSON_FORMAT.LESSON_V1) return null;
  return countUnits(stripTags(prepareLegacyBody(legacyRaw)));
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

const USAGE = `用法：
  node scripts/migrate-lesson.mjs --check --course <id> [--course <id> ...]
  node scripts/migrate-lesson.mjs --check --all

旗标：
  --course <id>  检查指定课程，可重复
  --all          检查全部课程
  --check        必填：只检查（标记、校验、字数守恒、相对链接），不写盘

转换路径（旧格式 → lc-lesson v1）已在批量迁移完成后移除；新内容必须直接写成
lc-lesson v1 片段，本脚本只负责守门。
`;

function parseArgs(argv) {
  const options = { courses: [], all: false, check: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--course') {
      const value = argv[i + 1];
      if (!value || value.startsWith('--')) throw new Error('--course 需要一个课程 id');
      options.courses.push(value);
      i += 1;
    } else if (arg === '--all') {
      options.all = true;
    } else if (arg === '--check') {
      options.check = true;
    } else if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else {
      throw new Error(`未知参数：${arg}`);
    }
  }
  if (options.help) return options;
  if (!options.check) throw new Error('转换路径已移除：请使用 --check 做契约检查');
  return options;
}

function percent(ratio) {
  return `${(ratio * 100).toFixed(1)}%`;
}

async function resolveTargets(options) {
  let courseIds = options.courses;
  if (options.all) {
    const all = await listCourses();
    courseIds = options.courses.length ? [...new Set([...options.courses, ...all])] : all;
  }
  if (!courseIds.length) throw new Error('需要 --course <id> 或 --all');
  for (const id of courseIds) {
    if (!isSafeCourseId(id)) throw new Error(`课程 id 不安全：${id}`);
    const dir = path.join(contentRoot, id);
    try {
      await fs.access(dir);
    } catch {
      throw new Error(`课程不存在：${id}`);
    }
  }
  return [...new Set(courseIds)].sort();
}

async function runCheck(options) {
  const courseIds = await resolveTargets(options);
  const targets = [];
  for (const courseId of courseIds) {
    for (const file of await listLessonFiles(courseId)) targets.push(file);
  }

  const newFormat = [];
  const failures = [];
  const notes = [];
  let legacyCount = 0;

  for (const file of targets) {
    const raw = await fs.readFile(file.abs, 'utf8');
    if (detectLessonFormat(raw) !== LESSON_FORMAT.LESSON_V1) {
      legacyCount += 1;
      failures.push(`${file.rel}: 未迁移（仍是旧格式）`);
      continue;
    }
    newFormat.push({ file, raw });
  }

  const baselines = readGitBaselines(newFormat.map((entry) => entry.file.rel));
  let withoutBaseline = 0;

  for (const { file, raw } of newFormat) {
    const problems = [];
    const hints = [];
    const validation = validateLessonFragment(raw);
    if (!validation.ok) {
      for (const error of validation.errors.slice(0, 5)) problems.push(`校验失败：${error}`);
    }
    problems.push(...(await checkLinks(raw, file.abs)));

    const baselineUnits = baselineUnitsFor(baselines.get(file.rel));
    if (baselineUnits === null) {
      withoutBaseline += 1;
      hints.push('无旧版基线（文件未提交或不在 git 仓库），字数守恒未核');
    } else {
      const units = countUnits(stripTags(raw.replace(LESSON_MARKER, '')));
      const ratio = baselineUnits === 0 ? 1 : units / baselineUnits;
      if (ratio < CONSERVATION_FLOOR) {
        problems.push(
          `字数守恒不足：${units} / ${baselineUnits} = ${percent(ratio)}（下限 ${CONSERVATION_FLOOR * 100}%）`,
        );
      }
    }

    for (const problem of problems) failures.push(`${file.rel}: ${problem}`);
    for (const hint of hints) notes.push(`${file.rel}: ${hint}`);
  }

  console.log(`检查 ${targets.length} 个文件：新格式 ${newFormat.length} · 旧格式 ${legacyCount}`);
  if (notes.length) {
    console.log(`提示 ${notes.length} 条：`);
    for (const note of notes) console.log(`  · ${note}`);
  }
  if (withoutBaseline === notes.length && notes.length) {
    // 全仓已迁移后的常态：HEAD 与工作区都是新格式，守恒只能靠下一次内容 diff 兜底。
    console.log('（以上「无旧版基线」属预期：HEAD 中的同名文件已是新格式）');
  }
  if (failures.length) {
    console.log(`\n失败 ${failures.length} 项：`);
    for (const failure of failures.filter(Boolean)) console.log(`  - ${failure}`);
    return 1;
  }
  console.log('全部通过。');
  return 0;
}

async function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`参数错误：${error.message}\n\n${USAGE}`);
    return 2;
  }
  if (options.help) {
    console.log(USAGE);
    return 0;
  }
  try {
    return await runCheck(options);
  } catch (error) {
    console.error(`失败：${error.message}`);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = await main();
}
