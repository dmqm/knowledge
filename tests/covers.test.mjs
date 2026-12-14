import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  auditCovers,
  hashCover,
  normalizeCover,
  validateCoverSvg,
} from '../scripts/audit-covers.mjs';
import { buildCourseSummary, scanCourses } from '../lib/scan.mjs';
import { COVER_FILE, coverArtHTML, coverUrl, hasCover } from '../public/cover-art.js';

const VALID = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round">
    <circle cx="50" cy="50" r="30"/>
    <path d="M32 50h36"/>
  </g>
</svg>`;

test('合法封面通过校验', () => {
  const result = validateCoverSvg(VALID);
  assert.deepEqual(result.problems, []);
  assert.equal(result.elements, 4);
});

test('写死颜色被拒绝', () => {
  const svg = VALID.replace('stroke="#fff"', 'stroke="#356f8f"');
  const result = validateCoverSvg(svg);
  assert.ok(result.problems.some((p) => p.code === 'literal-color'));
});

test('禁用元素、style 与外部引用被拒绝', () => {
  const svg = `<svg viewBox="0 0 100 100"><text>字</text><image href="x.png"/><path style="fill:red" d="M0 0"/><rect fill="url(#g)"/></svg>`;
  const codes = validateCoverSvg(svg).problems.map((p) => p.code);
  assert.ok(codes.includes('element'));
  assert.ok(codes.includes('style-attr'));
  assert.ok(codes.includes('external-ref'));
  assert.ok(codes.includes('url-ref'));
});

test('viewBox 与透明度范围被检查', () => {
  const bad = '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="3" opacity="2"/></svg>';
  const codes = validateCoverSvg(bad).problems.map((p) => p.code);
  assert.ok(codes.includes('viewBox'));
  assert.ok(codes.includes('opacity'));
});

test('注释与空白不影响重复判定', () => {
  const a = VALID;
  const b = VALID.replace('<g ', '<!-- 复制 -->\n  <g ').replace(/\n\s*/g, '\n');
  assert.equal(normalizeCover(a), normalizeCover(b));
  assert.equal(hashCover(a), hashCover(b));
});

test('cover URL 在服务器与静态模式使用不同前缀', () => {
  assert.equal(coverUrl('a b', false), `/files/a%20b/${COVER_FILE}`);
  // Static builds resolve against assets/styles.css, not the page.
  assert.equal(coverUrl('a b', true), `../files/a%20b/${COVER_FILE}`);
});

test('coverArtHTML 只为有封面的课程输出遮罩标记', () => {
  assert.equal(coverArtHTML({ id: 'x', cover: null }, false), '');
  assert.equal(hasCover({ id: 'x', cover: null }), false);
  const html = coverArtHTML({ id: 'x', cover: COVER_FILE }, true, { className: 'hero-art' });
  assert.match(html, /class="hero-art"/);
  assert.match(html, /hero-art-ink/);
  assert.match(html, /--art:url\('\.\.\/files\/x\/cover\.svg'\)/);
  assert.match(html, /aria-hidden="true"/);
});

async function makeContent(courses) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-covers-'));
  for (const [id, cover] of Object.entries(courses)) {
    const dir = path.join(root, id);
    await fs.mkdir(path.join(dir, 'lessons'), { recursive: true });
    await fs.writeFile(path.join(dir, 'MISSION.md'), `# ${id}\n`);
    await fs.writeFile(
      path.join(dir, 'lessons', '01.html'),
      '<!doctype html><title>One</title><h1>One</h1>',
    );
    if (cover) await fs.writeFile(path.join(dir, COVER_FILE), cover);
  }
  return root;
}

test('扫描输出 cover 字段并可生成遮罩', async (t) => {
  const root = await makeContent({ with: VALID, without: null });
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const courses = await scanCourses(root);
  const withCover = courses.find((c) => c.id === 'with');
  const without = courses.find((c) => c.id === 'without');
  assert.equal(withCover.cover, COVER_FILE);
  assert.equal(without.cover, null);
  const summary = buildCourseSummary(withCover);
  assert.equal(summary.cover, COVER_FILE);
  assert.match(coverArtHTML(summary, false), /\/files\/with\/cover\.svg/);
});

test('审计报告缺图、重复与违规', async (t) => {
  const copy = VALID.replace('circle cx="50" cy="50" r="30"', 'circle cx="40" cy="50" r="30"');
  const bad = VALID.replace('stroke="#fff"', 'stroke="#000"');
  const root = await makeContent({ one: VALID, two: VALID, three: copy, bad, missing: null });
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const result = await auditCovers({ contentRoot: root });
  const codes = result.problems.map((p) => p.code);
  assert.ok(codes.includes('missing'));
  assert.ok(codes.includes('duplicate'));
  assert.ok(codes.includes('literal-color'));
  assert.equal(result.totals.courses, 5);
  assert.equal(result.totals.duplicates, 2);
});

test('仓库内 53 门课都有唯一封面', async () => {
  const result = await auditCovers();
  assert.equal(result.totals.courses, 53);
  assert.equal(result.totals.covers, 53);
  assert.equal(result.totals.unique, 53);
  assert.deepEqual(result.problems, []);
});
