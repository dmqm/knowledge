// 讲义内容契约测试：标记判定、白名单校验、净化器，以及服务器/导出两条接线。
//
// 契约模块（public/content-contract.js）是浏览器与 Node 共用的唯一判定来源，
// 所以这里既测纯函数，也用临时内容根做两次集成：
//   - 服务器：坏讲义不 500、只告警，文件仍原样伺服（旧路径可读）；
//   - 导出：strict 校验失败中断，非零退出、不产出 courses.json。
// 外加一个正向用例：合法新格式讲义能正常导出（新格式不是「一律拒绝」）。

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

import {
  ALLOWED_ELEMENTS,
  LESSON_FORMAT,
  LESSON_MARKER,
  ROLE_CLASSES,
  SVG_CLASSES,
  detectLessonFormat,
  isLessonFragment,
  sanitizeLessonFragment,
  validateLessonFragment,
} from '../public/content-contract.js';
import { freePort, makeAppCopy, startServer } from './helpers.mjs';

// design.md Decision 1 的示例骨架（把占位省略号换成真实内容），必须原样通过。
const VALID_FRAGMENT = `${LESSON_MARKER}
<h1>曝光三角：光的三条闸门</h1>
<p class="lc-lede">画面有多亮，从来不是相机替你决定的事。</p>
<p>先看一张照片。</p>
<h2>光走到画面里，要过三道关</h2>
<figure class="lc-fig">
  <svg viewBox="0 0 400 300" role="img" aria-labelledby="fig-1">
    <title id="fig-1">曝光三角：三个旋钮指向同一个结果</title>
    <rect x="140" y="12" width="120" height="48" rx="10" fill="currentColor" opacity="0.08" />
    <line x1="20" y1="60" x2="360" y2="60" class="lc-svg-line" stroke="currentColor" stroke-width="1" />
  </svg>
  <figcaption><b>怎么读：</b>三个旋钮都指向同一个结果。</figcaption>
</figure>
<dl><dt>光圈</dt><dd>控制进光量。</dd></dl>
<table><thead><tr><th scope="col">档位</th></tr></thead><tbody><tr><td>f/2.8</td></tr></tbody></table>
<aside class="lc-note">旁注。</aside>
<ul><li>一项</li></ul>
<details><summary>展开</summary><p>细节。</p></details>`;

function expectValid(raw, label = '') {
  const result = validateLessonFragment(raw);
  assert.equal(result.ok, true, `${label}: ${result.errors.join('；')}`);
  return result;
}

function expectInvalid(raw, pattern, label = '') {
  const result = validateLessonFragment(raw);
  assert.equal(result.ok, false, `${label}: 应当被拒`);
  assert.ok(
    result.errors.some((error) => pattern.test(error)),
    `${label}: 错误清单里没有 ${pattern}，实际为 ${result.errors.join('；')}`,
  );
  return result;
}

async function waitFor(check, timeout = 5000) {
  const deadline = Date.now() + timeout;
  for (;;) {
    if (check()) return;
    if (Date.now() > deadline) throw new Error('等待条件超时');
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
}

// ---------------------------------------------------------------------------
// 格式判定
// ---------------------------------------------------------------------------

test('标记判定：首个非空白内容为 lc-lesson v1 -> 新格式', () => {
  assert.equal(isLessonFragment(`${LESSON_MARKER}\n<h1>标题</h1>`), true);
  assert.equal(isLessonFragment(`\uFEFF\n\t  ${LESSON_MARKER}<p>x</p>`), true);
  assert.equal(isLessonFragment('<!--lc-lesson v1--><p>x</p>'), true);
  assert.equal(detectLessonFormat(`${LESSON_MARKER}`), LESSON_FORMAT.LESSON_V1);
});

test('标记判定：doctype/html 开头或无标记 -> 旧格式', () => {
  const legacy = [
    '<!doctype html><html><body><p>x</p></body></html>',
    '<html lang="zh"><p>x</p></html>',
    '<p>没有标记的旧讲义</p>',
    // 标记不在文件第一个非空白位置：仍按旧格式处理，不做启发式纠正。
    `<p>正文在前</p>\n${LESSON_MARKER}`,
  ];
  for (const raw of legacy) {
    assert.equal(isLessonFragment(raw), false, raw.slice(0, 24));
    assert.equal(detectLessonFormat(raw), LESSON_FORMAT.LEGACY, raw.slice(0, 24));
  }
});

test('旧格式文件交给校验器会明确要求标记', () => {
  expectInvalid('<!doctype html><p>旧讲义</p>', /缺少格式标记/, 'legacy');
});

// ---------------------------------------------------------------------------
// 白名单 / 属性 / class / SVG
// ---------------------------------------------------------------------------

test('design 示例骨架通过校验', () => {
  expectValid(VALID_FRAGMENT, 'design skeleton');
  // 白名单与词汇表是导出的常量，引擎包必须消费同一份。
  assert.ok(ALLOWED_ELEMENTS.includes('figure'));
  assert.ok(ALLOWED_ELEMENTS.includes('svg'));
  assert.deepEqual([...ROLE_CLASSES].sort(), ['lc-card', 'lc-fig', 'lc-lede', 'lc-note', 'lc-pill']);
  // 迁移普查后按主控裁定扩到 5 个（上限 +2）：accent / danger 无法用 currentColor
  // 表达色相，只能由词汇表承载（见 scripts/migrate-lesson.mjs 的映射表）。
  assert.deepEqual(
    [...SVG_CLASSES].sort(),
    [
      'lc-svg-accent',
      'lc-svg-danger',
      'lc-svg-fill',
      'lc-svg-line',
      'lc-svg-muted',
      'lc-svg-tone-dark',
      'lc-svg-tone-light',
      'lc-svg-tone-mid',
    ].sort(),
  );
});

test('白名单外的元素被拒，禁止元素给明确提示', () => {
  expectInvalid(`${LESSON_MARKER}\n<div>包装</div>`, /白名单外的元素 <div>/, 'div');
  expectInvalid(`${LESSON_MARKER}\n<span>行内包装</span>`, /白名单外的元素 <span>/, 'span');
  expectInvalid(`${LESSON_MARKER}\n<script>alert(1)</script>`, /禁止的元素 <script>/, 'script');
  expectInvalid(`${LESSON_MARKER}\n<style>p{}</style>`, /禁止的元素 <style>/, 'style');
  expectInvalid(`${LESSON_MARKER}\n<iframe src="x"></iframe>`, /禁止的元素 <iframe>/, 'iframe');
  expectInvalid(`${LESSON_MARKER}\n<form></form>`, /禁止的元素 <form>/, 'form');
  expectInvalid(`${LESSON_MARKER}\n<nav><a href="/">x</a></nav>`, /禁止的元素 <nav>/, 'nav');
  expectInvalid(`${LESSON_MARKER}\n<title>正文之外</title>`, /禁止的元素 <title>/, 'title outside svg');
});

test('class 只允许 lc- 词汇；SVG 辅助类只在 svg 内部', () => {
  expectValid(`${LESSON_MARKER}\n<p class="lc-lede">导语</p>`, 'lc-lede');
  expectInvalid(`${LESSON_MARKER}\n<p class="kicker">旧类</p>`, /禁止的 class "kicker"/, 'kicker');
  expectInvalid(
    `${LESSON_MARKER}\n<p class="lc-note legacy">混合</p>`,
    /禁止的 class "legacy"/,
    'mixed',
  );
  expectInvalid(
    `${LESSON_MARKER}\n<p class="lc-svg-line">正文里的 SVG 类</p>`,
    /禁止的 class "lc-svg-line"/,
    'svg class outside svg',
  );
  expectValid(
    `${LESSON_MARKER}\n<svg role="img"><path d="M0 0" class="lc-svg-fill" /></svg>`,
    'svg class inside svg',
  );
  expectInvalid(
    `${LESSON_MARKER}\n<svg role="img"><path d="M0 0" class="s-rule" /></svg>`,
    /禁止的 class "s-rule"/,
    'old svg class',
  );
});

test('行内样式、事件属性、白名单外属性被拒', () => {
  expectInvalid(`${LESSON_MARKER}\n<p style="color:red">x</p>`, /禁止行内 style 属性/, 'style attr');
  expectInvalid(`${LESSON_MARKER}\n<p onclick="x()">x</p>`, /禁止事件属性 onclick/, 'onclick');
  expectInvalid(
    `${LESSON_MARKER}\n<svg role="img" onload="x()"><rect width="1" height="1" /></svg>`,
    /禁止事件属性 onload/,
    'onload on svg',
  );
  expectInvalid(`${LESSON_MARKER}\n<p data-x="1">x</p>`, /不允许的属性 data-x/, 'data attr');
  expectValid(
    `${LESSON_MARKER}\n<p class="lc-note" aria-label="注意">x</p>`,
    'aria attribute',
  );
});

test('SVG 规则：id 作用域、不写死颜色、无危险 URL', () => {
  // id 只在 svg 内部与正文锚点。
  expectValid(
    `${LESSON_MARKER}\n<svg role="img"><title id="fig-1">图</title><rect width="1" height="1" /></svg>`,
    'id inside svg',
  );
  expectValid(`${LESSON_MARKER}\n<h2 id="sec-1">小节</h2><a id="ref-1">锚</a>`, 'anchor id');
  expectInvalid(`${LESSON_MARKER}\n<p id="x">正文</p>`, /id 只允许出现在 <svg> 内部/, 'id on p');

  // 颜色跟随主题：表现属性或 currentColor，写死颜色被拒。
  expectInvalid(
    `${LESSON_MARKER}\n<svg role="img"><rect width="1" height="1" fill="#ffffff" /></svg>`,
    /SVG 不得写死颜色/,
    'hex fill',
  );
  expectInvalid(
    `${LESSON_MARKER}\n<svg role="img"><rect width="1" height="1" stroke="var(--muted)" /></svg>`,
    /SVG 不得写死颜色/,
    'css var stroke',
  );
  expectValid(
    `${LESSON_MARKER}\n<svg role="img"><rect width="1" height="1" fill="url(#g)" /></svg>`,
    'url fill',
  );

  // 可执行 URL 与 data:text/html 被拒；data:image 可以。
  expectInvalid(`${LESSON_MARKER}\n<a href="javascript:alert(1)">x</a>`, /不安全的 URL/, 'js href');
  expectInvalid(
    `${LESSON_MARKER}\n<img src="data:text/html;base64,AAAA" alt="x" />`,
    /不安全的 URL/,
    'data:text/html',
  );
  expectValid(
    `${LESSON_MARKER}\n<img src="data:image/png;base64,AAAA" alt="x" />`,
    'data:image',
  );
  expectValid(
    `${LESSON_MARKER}\n<svg role="img"><defs><marker id="m"><path d="M0 0" /></marker></defs><use href="#m" /></svg>`,
    'svg use href',
  );
});

test('结构错误（未闭合、多余闭合、错误嵌套）被报出', () => {
  expectInvalid(`${LESSON_MARKER}\n<p>没有闭合`, /未闭合的元素 <p>/, 'unclosed');
  expectInvalid(`${LESSON_MARKER}\n<p>x</p></div>`, /多余的闭合标签 <\/div>/, 'extra close');
  expectInvalid(
    `${LESSON_MARKER}\n<p><strong><em>x</strong></em></p>`,
    /标签嵌套错误/,
    'misnested',
  );
});

// ---------------------------------------------------------------------------
// 注入样本：校验拒绝 + 净化后无残留
// ---------------------------------------------------------------------------

const INJECTION_SAMPLES = [
  `${LESSON_MARKER}\n<h1>x</h1>\n<script>alert(1)</script>`,
  `${LESSON_MARKER}\n<img src="x" onerror="alert(1)" alt="x" />`,
  `${LESSON_MARKER}\n<p style="background:url(javascript:alert(1))">x</p>`,
  `${LESSON_MARKER}\n<iframe src="https://evil.example"></iframe>`,
  `${LESSON_MARKER}\n<a href="javascript:alert(document.cookie)">点我</a>`,
];

test('3–5 条注入样本被校验拒绝，净化后不残留可执行内容', () => {
  assert.ok(INJECTION_SAMPLES.length >= 3 && INJECTION_SAMPLES.length <= 5);
  for (const sample of INJECTION_SAMPLES) {
    expectInvalid(sample, /禁止|不允许|不安全/, 'injection');
    const clean = sanitizeLessonFragment(sample);
    assert.doesNotMatch(clean, /<script/i, clean);
    assert.doesNotMatch(clean, /<iframe/i, clean);
    assert.doesNotMatch(clean, /\son[a-z]+\s*=/i, clean);
    assert.doesNotMatch(clean, /\sstyle\s*=/i, clean);
    assert.doesNotMatch(clean, /javascript:/i, clean);
    assert.doesNotMatch(clean, /alert\(/i, clean);
  }
});

test('净化器：拆白名单外的壳、保留内容、只留合法 class', () => {
  const dirty = `${LESSON_MARKER}
<div class="kicker"><p class="lede lc-note" style="color:red" onclick="steal()">正文 <strong>粗体</strong></p></div>
<script>alert(1)</script>
<a href="javascript:alert(1)">链接</a>`;
  const clean = sanitizeLessonFragment(dirty);
  assert.ok(clean.startsWith(LESSON_MARKER), clean);
  assert.match(clean, /<p class="lc-note">正文 <strong>粗体<\/strong><\/p>/, clean);
  assert.doesNotMatch(clean, /<div|<script|kicker|style=|onclick|javascript:/i, clean);
  // 净化后的结果本身应当能通过校验（防御后仍合规）。
  expectValid(clean, 'sanitized output');
});

// ---------------------------------------------------------------------------
// 集成：服务器容错 / 导出中断
// ---------------------------------------------------------------------------

test('集成：校验失败的新格式讲义不 500、只告警，文件仍原样伺服', async (t) => {
  const copy = await makeAppCopy();
  let server = null;
  // Windows 上不能删除仍是子进程 cwd 的目录：必须先停服务器再清理临时代码树，
  // 否则 fs.rm 抛 EBUSY，残留的子进程还会让测试进程永远不退出。
  t.after(async () => {
    await server?.stop();
    await copy.cleanup();
  });

  const dir = path.join(copy.app, 'courses', 'broken-fragment');
  await fs.mkdir(path.join(dir, 'lessons'), { recursive: true });
  await fs.writeFile(path.join(dir, 'MISSION.md'), '# Broken Fragment\n');
  const badRaw = `${LESSON_MARKER}\n<h1>坏讲</h1>\n<script>alert(1)</script>\n`;
  await fs.writeFile(path.join(dir, 'lessons', '01.html'), badRaw);

  const port = await freePort();
  server = await startServer(copy.app, port);

  const res = await fetch(`http://127.0.0.1:${port}/api/courses`);
  assert.equal(res.status, 200, '坏讲义不能让列表请求失败');
  const payload = await res.json();
  const course = payload.courses.find((entry) => entry.id === 'broken-fragment');
  assert.ok(course, '校验失败的课程仍出现在列表里');
  assert.equal(course.counts.lessons, 1);

  // 告警一行（去重后的固定前缀），且没有落入 500 错误日志。
  await waitFor(() => /\[lesson\] 新格式讲义校验失败/.test(server.output));
  assert.doesNotMatch(server.output, /\[error\]/);

  // 「按旧格式路径渲染」的前提：原文没有被服务器改写或替换。
  const fileRes = await fetch(`http://127.0.0.1:${port}/files/broken-fragment/lessons/01.html`);
  assert.equal(fileRes.status, 200);
  assert.equal(await fileRes.text(), badRaw);
});

test('集成：导出遇校验失败以错误中断，非零退出且不产出课程 JSON', async (t) => {
  const copy = await makeAppCopy();
  t.after(() => copy.cleanup());

  const dir = path.join(copy.app, 'courses', 'broken-fragment');
  await fs.mkdir(path.join(dir, 'lessons'), { recursive: true });
  await fs.writeFile(path.join(dir, 'MISSION.md'), '# Broken Fragment\n');
  await fs.writeFile(
    path.join(dir, 'lessons', '01.html'),
    `${LESSON_MARKER}\n<h1>坏讲</h1>\n<p style="color:red">x</p>\n`,
  );

  const result = spawnSync(process.execPath, ['scripts/export.mjs'], {
    cwd: copy.app,
    encoding: 'utf8',
    timeout: 120000,
  });
  assert.notEqual(result.status, 0, 'strict 导出必须失败');
  assert.match(result.stderr, /新格式讲义校验失败/, result.stderr);
  await assert.rejects(fs.access(path.join(copy.app, 'dist', 'api', 'courses.json')));
});

test('集成：合法新格式讲义可正常导出（新格式不是一律拒绝）', async (t) => {
  const copy = await makeAppCopy();
  t.after(() => copy.cleanup());

  const dir = path.join(copy.app, 'courses', 'new-format');
  await fs.mkdir(path.join(dir, 'lessons'), { recursive: true });
  await fs.writeFile(path.join(dir, 'MISSION.md'), '# New Format\n');
  await fs.writeFile(path.join(dir, 'lessons', '01.html'), VALID_FRAGMENT);

  const result = spawnSync(process.execPath, ['scripts/export.mjs'], {
    cwd: copy.app,
    encoding: 'utf8',
    timeout: 120000,
  });
  assert.equal(result.status, 0, result.stderr);

  // 片段原样镜像进静态包，并用现有字段（标题/字数）参与列表与搜索。
  const mirrored = await fs.readFile(
    path.join(copy.app, 'dist', 'files', 'new-format', 'lessons', '01.html'),
    'utf8',
  );
  assert.equal(mirrored, VALID_FRAGMENT);
  const detail = JSON.parse(
    await fs.readFile(path.join(copy.app, 'dist', 'api', 'courses', 'new-format.json'), 'utf8'),
  ).course;
  assert.equal(detail.lessons[0].title, '曝光三角：光的三条闸门');
  assert.ok(detail.lessons[0].words > 0);
  const index = JSON.parse(
    await fs.readFile(path.join(copy.app, 'dist', 'api', 'search-index.json'), 'utf8'),
  );
  assert.ok(index.some((doc) => doc.courseId === 'new-format' && doc.kind === 'lesson'));
});
