#!/usr/bin/env node
// Zero-dependency visual audit for lesson fragments.
// Usage:
//   node scripts/audit-visuals.mjs
//   node scripts/audit-visuals.mjs --json
//   node scripts/audit-visuals.mjs --course photography
//   node scripts/audit-visuals.mjs --baseline

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const COURSES_DIR = path.join(ROOT, 'courses');
const MIN_BLOCKS = 2;
const MIN_SVG_FONT = 8;
const RECOMMENDED_SVG_FONT = 10;
const MIN_HAND_COVERAGE = 0.6;
const ROADMAP_ID = 'roadmap-title';

function matches(html, re) {
  return html.match(re) || [];
}

export function stripTags(html) {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/&[a-zA-Z#0-9]+;/g, 'x')
    .replace(/\s+/g, '');
}

function tableBlocks(html) {
  return matches(html, /<table\b[\s\S]*?<\/table>/gi);
}

function figureBlocks(html) {
  return matches(html, /<figure\b[\s\S]*?<\/figure>/gi);
}

function svgBlocks(html) {
  return matches(html, /<svg\b[\s\S]*?<\/svg>/gi);
}

function literalColor(value) {
  const compact = String(value || '').trim();
  if (!compact || compact === 'none' || compact === 'currentColor') return false;
  if (/^url\(#/i.test(compact)) return false;
  return /^#|^rgba?\(|^hsla?\(/i.test(compact);
}

export function analyzeLesson(raw, { file = 'lesson.html' } = {}) {
  const html = String(raw ?? '');
  const problems = [];
  const warnings = [];
  const svgs = svgBlocks(html);
  // 「本讲路线」是脚本按 h2 生成的目录图，不能当作手绘机制图计入覆盖。
  const roadmap = matches(html, new RegExp(`\\bid\\s*=\\s*["']${ROADMAP_ID}["']`, 'gi')).length;
  const hand = Math.max(0, svgs.length - roadmap);
  const tables = tableBlocks(html).filter((block) => /<th\b/i.test(block));
  const figures = figureBlocks(html);
  const captions = figures.filter((block) => /<figcaption\b/i.test(block));
  const blocks = svgs.length + tables.length;

  if (!svgs.length) {
    problems.push({ code: 'no-svg', message: '没有内联 SVG' });
  }
  if (figures.length > captions.length) {
    problems.push({
      code: 'figcaption',
      message: `${figures.length - captions.length} 个 figure 缺少 figcaption`,
    });
  }
  const idCounts = new Map();
  for (const match of matches(html, /\sid\s*=\s*["']([^"']+)["']/gi)) {
    const id = match.replace(/^[^=]*=\s*["']|["']$/g, '');
    idCounts.set(id, (idCounts.get(id) || 0) + 1);
  }
  for (const [id, count] of idCounts) {
    if (count > 1) {
      problems.push({ code: 'duplicate-id', message: `重复 id "${id}"（${count} 次）` });
    }
  }

  svgs.forEach((block, index) => {
    const openTag = (block.match(/^<svg\b[^>]*>/i) || [''])[0];
    const label = `SVG ${index + 1}`;
    if (!/\bviewbox\s*=/i.test(openTag)) {
      problems.push({ code: 'viewBox', message: `${label} 缺少 viewBox` });
    }
    if (!/\brole\s*=\s*["']?img["']?/i.test(openTag)) {
      problems.push({ code: 'role-img', message: `${label} 缺少 role="img"` });
    }
    if (!/<title\b[^>]*>\s*\S/i.test(block) && !/\baria-(label|labelledby)\s*=/i.test(openTag)) {
      problems.push({ code: 'svg-title', message: `${label} 缺少可访问名称（title 或 aria-label）` });
    }
    for (const match of matches(block, /\b(fill|stroke|stop-color)\s*=\s*["']([^"']*)["']/gi)) {
      const value = match.replace(/^[^=]*=\s*["']|["']$/g, '');
      if (literalColor(value)) {
        problems.push({ code: 'literal-color', message: `${label} 写死颜色 ${value}` });
      }
    }
    for (const match of matches(block, /\bfont-size\s*=\s*["']?\s*(\d+(?:\.\d+)?)/gi)) {
      const size = Number(match.replace(/^[^0-9]*/, ''));
      if (size < MIN_SVG_FONT) {
        problems.push({ code: 'font-size', message: `${label} 字号 ${size} 小于 ${MIN_SVG_FONT}` });
      } else if (size < RECOMMENDED_SVG_FONT) {
        warnings.push({
          code: 'font-size-small',
          message: `${label} 字号 ${size}，建议新增图示不小于 ${RECOMMENDED_SVG_FONT}`,
        });
      }
    }
    if (/\bstyle\s*=/i.test(block)) {
      problems.push({ code: 'inline-style', message: `${label} 含行内 style` });
    }
  });

  return {
    file,
    chars: stripTags(html).length,
    svg: svgs.length,
    roadmap,
    hand,
    tables: tables.length,
    figures: figures.length,
    captions: captions.length,
    h2: matches(html, /<h2\b/gi).length,
    blocks,
    gap: blocks < MIN_BLOCKS || svgs.length === 0,
    problems,
    warnings,
  };
}

export function summarizeCourse(course, lessons) {
  const gaps = lessons.filter((lesson) => lesson.gap).length;
  const twoSvg = lessons.filter((lesson) => lesson.svg >= 2).length;
  const threeBlocks = lessons.filter((lesson) => lesson.blocks >= 3).length;
  const handLessons = lessons.filter((lesson) => (lesson.hand ?? 0) >= 1).length;
  const doubleHand = lessons.filter((lesson) => (lesson.hand ?? 0) >= 2).length;
  const handSvg = lessons.reduce((sum, lesson) => sum + (lesson.hand ?? 0), 0);
  const handCoverage = lessons.length ? handLessons / lessons.length : 0;
  const problems = lessons.reduce((sum, lesson) => sum + lesson.problems.length, 0);
  const warnings = lessons.reduce((sum, lesson) => sum + lesson.warnings.length, 0);
  const coverageOk = lessons.length > 0 && handCoverage >= MIN_HAND_COVERAGE;
  return {
    course,
    lessons: lessons.length,
    handSvg,
    handLessons,
    handCoverage,
    doubleHand,
    gaps,
    twoSvg,
    threeBlocks,
    problems,
    warnings,
    coverageOk,
  };
}

export function auditLessons(course, entries) {
  const lessons = entries.map(({ file, raw }) => analyzeLesson(raw, { file }));
  for (const lesson of lessons) {
    lesson.course = course;
    lesson.path = path.join('courses', course, 'lessons', lesson.file);
  }
  return { summary: summarizeCourse(course, lessons), lessons };
}

export function auditAll({ course = null } = {}) {
  if (!fs.existsSync(COURSES_DIR)) {
    throw new Error(`找不到课程目录：${COURSES_DIR}`);
  }
  const courseNames = course
    ? [course]
    : fs
        .readdirSync(COURSES_DIR, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
        .map((entry) => entry.name)
        .sort((a, b) => a.localeCompare(b));

  const courses = [];
  const lessons = [];
  for (const name of courseNames) {
    const dir = path.join(COURSES_DIR, name, 'lessons');
    if (!fs.existsSync(dir)) continue;
    const entries = fs
      .readdirSync(dir)
      .filter((file) => file.endsWith('.html'))
      .sort((a, b) => a.localeCompare(b))
      .map((file) => ({ file, raw: fs.readFileSync(path.join(dir, file), 'utf8') }));
    if (!entries.length) continue;
    const result = auditLessons(name, entries);
    courses.push(result.summary);
    lessons.push(...result.lessons);
  }
  return { courses, lessons };
}

function parseArgs(argv) {
  const args = { json: false, baseline: false, verbose: false, course: null };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--json') args.json = true;
    else if (arg === '--baseline') args.baseline = true;
    else if (arg === '--verbose') args.verbose = true;
    else if (arg === '--course') {
      args.course = argv[index + 1] || null;
      index += 1;
    } else if (arg.startsWith('--course=')) {
      args.course = arg.slice('--course='.length);
    }
  }
  return args;
}

export function report(
  { courses, lessons },
  { json = false, baseline = false, course = null, verbose = false } = {},
) {
  const totals = {
    courses: courses.length,
    lessons: lessons.length,
    handSvg: lessons.reduce((sum, lesson) => sum + (lesson.hand ?? 0), 0),
    handLessons: lessons.filter((lesson) => (lesson.hand ?? 0) >= 1).length,
    doubleHand: lessons.filter((lesson) => (lesson.hand ?? 0) >= 2).length,
    gaps: lessons.filter((lesson) => lesson.gap).length,
    problems: lessons.reduce((sum, lesson) => sum + lesson.problems.length, 0),
    warnings: lessons.reduce((sum, lesson) => sum + lesson.warnings.length, 0),
  };
  totals.handCoverage = totals.lessons ? totals.handLessons / totals.lessons : 0;
  const coverage = course
    ? courses.every((entry) => entry.coverageOk)
    : courses.every((entry) => entry.coverageOk);
  const failed = totals.problems > 0 || (!baseline && (totals.gaps > 0 || !coverage));

  if (json) {
    return {
      failed,
      generatedAt: new Date().toISOString(),
      root: ROOT,
      totals: { ...totals, coverageOk: coverage },
      courses,
      problems: lessons.flatMap((lesson) =>
        lesson.problems.map((problem) => ({
          course: lesson.course,
          file: lesson.path,
          code: problem.code,
          message: problem.message,
        })),
      ),
      ...(verbose
        ? {
            warnings: lessons.flatMap((lesson) =>
              lesson.warnings.map((warning) => ({
                course: lesson.course,
                file: lesson.path,
                code: warning.code,
                message: warning.message,
              })),
            ),
          }
        : {}),
    };
  }

  const lines = [];
  lines.push(
    `课程 ${totals.courses} 门，讲义 ${totals.lessons} 讲，手绘图 ${totals.handSvg} 张（覆盖 ${totals.handLessons} 讲，${Math.round(totals.handCoverage * 100)}%），缺口 ${totals.gaps} 讲，违规 ${totals.problems} 项，提示 ${totals.warnings} 项`,
  );
  lines.push(
    'course,lessons,handSvg,handLessons,handCoveragePct,doubleHand,gaps,twoSvg,threeBlocks,problems,warnings,coverage',
  );
  for (const entry of courses) {
    lines.push(
      [
        entry.course,
        entry.lessons,
        entry.handSvg,
        entry.handLessons,
        Math.round(entry.handCoverage * 100),
        entry.doubleHand,
        entry.gaps,
        entry.twoSvg,
        entry.threeBlocks,
        entry.problems,
        entry.warnings,
        entry.coverageOk ? 'ok' : 'gap',
      ].join(','),
    );
  }
  for (const lesson of lessons) {
    for (const problem of lesson.problems) {
      lines.push(`${lesson.path} [${problem.code}] ${problem.message}`);
    }
  }
  if (verbose) {
    for (const lesson of lessons) {
      for (const warning of lesson.warnings) {
        lines.push(`${lesson.path} [${warning.code}] ${warning.message}`);
      }
    }
  }
  lines.push(failed ? 'FAIL' : 'OK');
  return lines.join('\n');
}

// 文本报告是字符串，`failed` 只存在于 --json；两种模式都必须给出退出码。
export function isFailedReport(output, { json = false } = {}) {
  return json ? Boolean(output?.failed) : /(^|\n)FAIL\n?$/.test(String(output));
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const result = auditAll({ course: args.course });
  const output = report(result, args);
  if (args.json) console.log(JSON.stringify(output, null, 2));
  else console.log(output);
  process.exitCode = isFailedReport(output, args) ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
