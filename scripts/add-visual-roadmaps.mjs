#!/usr/bin/env node
// Insert a "lesson roadmap" figure into lesson fragments that have only one
// visual block. The roadmap is derived from the lesson's own <h2> headings, so
// it adds structure without inventing claims.
//
// Usage:
//   node scripts/add-visual-roadmaps.mjs                 # dry run
//   node scripts/add-visual-roadmaps.mjs --write         # write changes
//   node scripts/add-visual-roadmaps.mjs --course rsi    # one course

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const COURSES_DIR = path.join(ROOT, 'courses');
const MIN_HEADINGS = 3;
const MAX_HEADINGS = 8;

function escapeXml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function decodeEntities(text) {
  return String(text)
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function shorten(text, max) {
  const chars = Array.from(text);
  return chars.length > max ? `${chars.slice(0, max).join('')}…` : text;
}

export function headingsOf(html) {
  return (html.match(/<h2\b[^>]*>[\s\S]*?<\/h2>/gi) || [])
    .map((block) =>
      decodeEntities(block.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim(),
    )
    .filter(Boolean);
}

export function buildRoadmap(headings) {
  const items = headings.map((heading) => shorten(heading, 26));
  const height = 54 + items.length * 62 + 8;
  const nodes = [];
  items.forEach((heading, index) => {
    const y = 46 + index * 62;
    nodes.push(
      `    <rect x="36" y="${y}" width="648" height="48" rx="10" stroke="currentColor" fill="currentColor" fill-opacity="0.03" class="lc-svg-line" />`,
      `    <circle cx="62" cy="${y + 24}" r="14" stroke="currentColor" fill="currentColor" fill-opacity="0.12" class="lc-svg-accent" />`,
      `    <text x="62" y="${y + 29}" text-anchor="middle" font-size="14" fill="currentColor" class="lc-svg-accent">${index + 1}</text>`,
      `    <text x="88" y="${y + 30}" font-size="18" fill="currentColor">${escapeXml(heading)}</text>`,
    );
    if (index < items.length - 1) {
      nodes.push(
        `    <line x1="62" y1="${y + 48}" x2="62" y2="${y + 62}" stroke="currentColor" stroke-width="1.4" class="lc-svg-muted" marker-end="url(#roadmap-arrow)" />`,
      );
    }
  });

  const svg = `  <svg viewBox="0 0 720 ${height}" role="img" aria-labelledby="roadmap-title">
    <title id="roadmap-title">本讲路线：${escapeXml(items.join(' → '))}</title>
    <defs>
      <marker id="roadmap-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0,0 L10,5 L0,10 Z" fill="currentColor" class="lc-svg-muted" />
      </marker>
    </defs>
    <text x="36" y="26" font-size="13" fill="currentColor" class="lc-svg-muted">本讲路线 · 先看结构，再读细节</text>
${nodes.join('\n')}
  </svg>`;

  const caption = `读法：从上到下是本讲的 ${items.length} 步论证顺序。先看每一步在回答什么问题，再回到正文找对应证据或案例；文末总结图收拢结论，这张图提醒你不要跳步。`;
  return `<figure class="lc-fig">
${svg}
  <figcaption>${caption}</figcaption>
</figure>`;
}

function alreadyHasRoadmap(html) {
  return /id="roadmap-title"/.test(html);
}

function visualBlocks(html) {
  const svg = (html.match(/<svg\b/gi) || []).length;
  const table = (html.match(/<table\b[\s\S]*?<\/table>/gi) || []).filter((block) =>
    /<th\b/i.test(block),
  ).length;
  return svg + table;
}

export function insertRoadmap(html, { force = false } = {}) {
  if (alreadyHasRoadmap(html)) return { changed: false, reason: 'already-present' };
  if (!force && visualBlocks(html) >= 2) return { changed: false, reason: 'already-dense' };
  const headings = headingsOf(html);
  if (headings.length < MIN_HEADINGS) return { changed: false, reason: 'too-few-headings' };
  if (headings.length > MAX_HEADINGS) return { changed: false, reason: 'too-many-headings' };

  const block = buildRoadmap(headings);
  const lede = html.match(/<p class="lc-lede"[^>]*>[\s\S]*?<\/p>/i);
  if (lede) {
    const at = lede.index + lede[0].length;
    return { changed: true, html: `${html.slice(0, at)}\n\n${block}${html.slice(at)}` };
  }
  const h1 = html.match(/<\/h1>/i);
  if (h1) {
    const at = h1.index + h1[0].length;
    return { changed: true, html: `${html.slice(0, at)}\n\n${block}${html.slice(at)}` };
  }
  return { changed: false, reason: 'no-anchor' };
}

function parseArgs(argv) {
  const args = { write: false, force: false, course: null, limit: Infinity };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--write') args.write = true;
    else if (arg === '--force') args.force = true;
    else if (arg === '--course') {
      args.course = argv[index + 1] || null;
      index += 1;
    } else if (arg.startsWith('--course=')) {
      args.course = arg.slice('--course='.length);
    } else if (arg === '--limit') {
      args.limit = Number(argv[index + 1]) || Infinity;
      index += 1;
    }
  }
  return args;
}

function courseNames(course) {
  if (course) return [course];
  return fs
    .readdirSync(COURSES_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  let changed = 0;
  let skipped = 0;
  const reasons = new Map();
  for (const name of courseNames(args.course)) {
    const dir = path.join(COURSES_DIR, name, 'lessons');
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir).filter((entry) => entry.endsWith('.html')).sort()) {
      if (changed >= args.limit) break;
      const full = path.join(dir, file);
      const raw = fs.readFileSync(full, 'utf8');
      const result = insertRoadmap(raw, { force: args.force });
      if (!result.changed) {
        skipped += 1;
        reasons.set(result.reason, (reasons.get(result.reason) || 0) + 1);
        continue;
      }
      changed += 1;
      console.log(`${args.write ? 'WRITE' : 'DRY'} courses/${name}/lessons/${file}`);
      if (args.write) fs.writeFileSync(full, result.html, 'utf8');
    }
  }
  console.log(
    `${args.write ? '写入' : '预览'} ${changed} 讲，跳过 ${skipped} 讲（${[...reasons]
      .map(([key, value]) => `${key}=${value}`)
      .join('，')}）`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
