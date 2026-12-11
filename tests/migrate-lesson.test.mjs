// 迁移脚本测试：转换保真、幂等、`--check` 门禁、`--dry-run` 只读。
//
// 夹具全部落在临时内容根里（makeAppCopy 复制 server/lib/public/scripts，不碰真实
// 仓库），真实课程的迁移属于任务 4.2，本文件不读 courses/ 下的任何真实讲义。
//
// 口径：字数守恒用「原文剔除 chrome 之后」的正文字数做分母（kicker/toc/nav 按契约
// 必须丢弃，光它们就能占掉一篇短讲 2–4%），另用一条用例把本脚本的 countUnits 与
// lib/scan.mjs 暴露的 `words` 对齐，防止两份口径漂移。

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  ROLE_CLASSES,
  SVG_CLASSES,
  isLessonFragment,
  validateLessonFragment,
} from '../public/content-contract.js';
import { readCourse } from '../lib/scan.mjs';
import {
  convertLegacyLesson,
  countUnits,
  prepareLegacyBody,
  stripTags,
} from '../scripts/migrate-lesson.mjs';
import { makeAppCopy } from './helpers.mjs';

// design.md Decision 1 列的旧讲义结构尽量都塞进这份夹具：chrome、角色类、SVG 旧类
// 与写死颜色、内联样式、非白名单元素、表格 caption、选择题、相对链接。
const LEGACY = `<!doctype html>
<html lang="zh">
<head>
<meta charset="utf-8" />
<title>第 1 讲 · 夹具</title>
<link rel="stylesheet" href="../assets/style.css" />
</head>
<body>

<nav aria-label="讲义导航">
  <a class="tag" href="0002-next.html">下一讲 · 第二讲 →</a>
</nav>

<p class="kicker">夹具课 · 第 1 讲</p>
<h1>夹具讲义</h1>
<p class="lede">导语一句话：这一讲只回答一个问题。</p>
<p class="toc" style="color:var(--muted)">目录 &nbsp;·&nbsp; <a href="0002-next.html">下一讲</a></p>

<p>正文第一段 RICE<span class="alias">Reach × Impact</span> 后面还有中文字。</p>

<figure class="figure photo">
  <svg viewBox="0 0 100 100" role="img" aria-labelledby="fig-a">
    <title id="fig-a">示意图标题</title>
    <defs>
      <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path class="f-muted" d="M0 0 L10 5 L0 10 Z" />
      </marker>
    </defs>
    <line class="s-rule" x1="10" y1="10" x2="90" y2="10" marker-end="url(#arr)" />
    <rect class="f-surface s-muted" x="10" y="20" width="40" height="20" />
    <circle class="f-wash s-accent" cx="50" cy="50" r="10" />
    <circle class="f-bad" cx="70" cy="50" r="6" />
    <text class="t-accent" x="50" y="80" text-anchor="middle" style="font-size:12px;fill:#2b3238">标签</text>
    <rect x="10" y="60" width="20" height="10" fill="#262c31" />
  </svg>
  <figcaption><b>怎么读：</b>图注文字<span class="exif">EXIF 甲</span></figcaption>
</figure>

<dl>
  <dt>术语 <span class="pill">徽标</span></dt>
  <dd>解释文字 <cite>某本书，2019</cite><span class="tag">来源：雪球</span>。</dd>
</dl>

<div class="card">
  <p>卡片内容一句话。</p>
</div>

<table>
  <caption>表 1 · 夹具说明</caption>
  <colgroup><col style="width:4rem" /></colgroup>
  <thead><tr><th>甲</th></tr></thead>
  <tbody><tr><td>乙</td></tr></tbody>
</table>

<div class="quiz">
  <span class="card-title">点选项，立刻看解析</span>
  <div class="q">
    <p class="stem">1. 哪个选项对？</p>
    <button type="button" class="opt">选项甲</button>
    <button type="button" data-correct="true">选项乙</button>
    <p class="fb" hidden data-explain="因为乙对，甲错。"></p>
  </div>
</div>

<p class="foot">
  一手资料：<a href="0002-next.html">第二讲</a>。<br />
  图片来源：<a href="../assets/CREDITS.md">版权说明</a>。
</p>

<script>(function () { /* 旧讲义的交互脚本，必须整体丢弃 */ })();</script>
</body>
</html>`;

function classTokensOf(fragment) {
  const tokens = [];
  for (const match of fragment.matchAll(/\bclass\s*=\s*"([^"]*)"/g)) {
    for (const token of match[1].split(/\s+/).filter(Boolean)) tokens.push(token);
  }
  return tokens;
}

function expectValidFragment(fragment, label = '') {
  const result = validateLessonFragment(fragment);
  assert.equal(result.ok, true, `${label}: ${result.errors.join('；')}`);
}

// 与 lib/scan.mjs 同口径的文本提取（比它的 stripTags 更严一点：属性里的 `>` 不会
// 截断）。只用于测试侧核对「文字有没有丢」。
const TAG_RE = /<(\/?)([a-zA-Z][^\s/>]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g;
function plainText(html) {
  return String(html)
    .replace(TAG_RE, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function writeCourse(app, id, files) {
  const dir = path.join(app, 'courses', id);
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(dir, rel);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, content);
  }
  await fs.writeFile(path.join(dir, 'MISSION.md'), `# ${id}\n`);
  return dir;
}

function runCli(app, args) {
  return spawnSync(process.execPath, ['scripts/migrate-lesson.mjs', ...args], {
    cwd: app,
    encoding: 'utf8',
    timeout: 120000,
  });
}

function git(app, args) {
  return spawnSync('git', args, { cwd: app, encoding: 'utf8', timeout: 60000 });
}

// Windows 上 `git init` 会提示默认分支名，但退出码仍是 0；提交必须显式给身份。
function gitInitAndCommit(app, message) {
  const init = git(app, ['init']);
  assert.equal(init.status, 0, init.stderr);
  const add = git(app, ['add', '-A']);
  assert.equal(add.status, 0, add.stderr);
  const commit = git(app, [
    '-c',
    'user.email=test@example.com',
    '-c',
    'user.name=test',
    'commit',
    '-m',
    message,
  ]);
  assert.equal(commit.status, 0, commit.stderr);
}

// ---------------------------------------------------------------------------
// 口径
// ---------------------------------------------------------------------------

test('口径对照：countUnits/stripTags 与 lib/scan.mjs 的 words 字段一致', async (t) => {
  const base = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-migrate-units-'));
  t.after(() => fs.rm(base, { recursive: true, force: true }));

  const legacy = `${LEGACY}`;
  await writeCourse(base, 'units', { 'lessons/01.html': legacy });

  const course = await readCourse(path.join(base, 'courses', 'units'), 'units');
  const scanned = course.lessons[0].words;
  assert.equal(countUnits(stripTags(legacy)), scanned, '两条口径必须逐字对齐');
  assert.ok(scanned > 100, `夹具字数异常：${scanned}`);
});

// ---------------------------------------------------------------------------
// 转换保真
// ---------------------------------------------------------------------------

test('转换：旧讲义 → 合法片段，标记、类词汇、SVG 着色全部就位', () => {
  const result = convertLegacyLesson(LEGACY);
  assert.equal(result.status, 'converted', result.issues.join('；'));
  const out = result.output;

  assert.equal(isLessonFragment(out), true, '首个非空白内容必须是 lc-lesson v1 标记');
  expectValidFragment(out, 'converted');

  // 旧类一个不留，新角色类该有的都有。
  const classes = classTokensOf(out);
  const allowed = new Set([...ROLE_CLASSES, ...SVG_CLASSES]);
  for (const token of classes) {
    assert.ok(allowed.has(token), `词汇表外的类：${token}`);
  }
  for (const role of ['lc-lede', 'lc-fig', 'lc-card', 'lc-pill', 'lc-note']) {
    assert.ok(classes.includes(role), `缺少角色类 ${role}`);
  }
  assert.ok(classes.includes('lc-svg-line'));
  assert.ok(classes.includes('lc-svg-muted'));
  assert.ok(classes.includes('lc-svg-accent'), 'accent 家族必须保留强调色');

  // 禁止项与白名单外元素都不在了。
  assert.doesNotMatch(out, /<style|<link|<script|<nav\b|<button\b|<caption\b|<col\b/i);
  assert.doesNotMatch(out, /<div\b|<span\b|<cite\b/i);
  assert.doesNotMatch(out, /\sstyle\s*=/i);
  const legacyClasses = [
    'kicker',
    'toc',
    'lede',
    'figure',
    'card',
    'pill',
    'alias',
    'exif',
    'tag',
    'opt',
    'stem',
    'fb',
    's-rule',
    's-muted',
    's-accent',
    'f-surface',
    'f-wash',
    'f-muted',
    'f-bad',
    't-accent',
  ];
  for (const token of classes) {
    assert.ok(!legacyClasses.includes(token), `旧类残留：${token}`);
  }
  assert.doesNotMatch(out, /(?:fill|stroke|stop-color)="(?:#|rgb|var\()/i, '不得写死颜色');

  // SVG：箭头标记（表现属性）保留，get 到 currentColor 与透明度。
  assert.match(out, /marker-end="url\(#arr\)"/);
  assert.match(out, /fill="currentColor"/);
  assert.match(out, /fill-opacity="0\.14"/, 'wash 填充要折算成淡色');
  // 内联 hex 是灰度示意图：按亮度落到固定灰阶类，不再靠纸墨透明度（深色纸会反转）。
  assert.match(out, /class="lc-svg-tone-dark"/, '写死 hex 按亮度落到 tone 类');
  assert.match(out, /font-size="12"/, '内联 font-size 转成表现属性');

  // 结构改写：caption 上提为旁注段落；选择题 → 静态列表 + 可见解析。
  assert.match(out, /<p class="lc-note">表 1 · 夹具说明<\/p>/);
  assert.match(out, /<ul>\s*<li>选项甲<\/li>\s*<li><b>选项乙<\/b><\/li>\s*<\/ul>/);
  assert.match(out, /答案解析：<\/b>因为乙对，甲错。/);

  // 行内壳拆掉后拉丁词不能粘连。
  assert.match(out, /RICE Reach × Impact/);
  // <br> 换成空格，前后都有字也不会并成一句。
  assert.match(out, /一手资料：<a href="0002-next.html">第二讲<\/a>。[\s]+图片来源/);

  // 相对链接与图片引用原样保留（--check 依赖这些）。
  assert.match(out, /href="0002-next.html"/);
  assert.match(out, /href="\.\.\/assets\/CREDITS\.md"/);
});

test('转换：字数守恒（基线 = 原文剔除 chrome 后的正文）', () => {
  const result = convertLegacyLesson(LEGACY);
  assert.equal(result.status, 'converted', result.issues.join('；'));

  assert.ok(result.baselineUnits > 0);
  assert.ok(
    result.ratio >= 1,
    `正文字数不该减少：${result.units}/${result.baselineUnits}（解析文字只增不减）`,
  );
  // 基线必须小于整页字数：kicker/toc/nav/script 不进分母，否则一篇短讲光丢 chrome
  // 就会误判成「丢内容」（259 个真实文件的实测差额 0–4%）。
  assert.ok(
    result.baselineUnits < result.rawUnits,
    `基线应剔除 chrome：${result.baselineUnits} / ${result.rawUnits}`,
  );

  // 逐段文字都在（含 data-explain 里原本不可见、转换后可见的解析）。
  const text = plainText(result.output);
  for (const fragment of [
    '导语一句话：这一讲只回答一个问题。',
    '正文第一段 RICE Reach × Impact 后面还有中文字。',
    '图注文字EXIF 甲',
    '解释文字 某本书，2019 来源：雪球',
    '卡片内容一句话。',
    '表 1 · 夹具说明',
    '1. 哪个选项对？',
    '因为乙对，甲错。',
  ]) {
    assert.ok(text.includes(fragment), `丢内容：${fragment}`);
  }
  // 阅读器已知的 chrome 必须丢。
  assert.ok(!text.includes('夹具课 · 第 1 讲'), 'kicker 应丢弃');
  assert.ok(!text.includes('目录'), 'p.toc 应丢弃');
  assert.ok(!text.includes('旧讲义的交互脚本'), 'script 内容应丢弃');
});

test('转换：非白名单元素拆壳保字数（div/span/br/cite/button/caption）', () => {
  const raw = `<html><body>
<div><span>甲<span>乙</span></span></div>
<p>第一行<br />第二行<br/>第三行</p>
<p><cite>出处一</cite> 和 <button type="button">按钮文字</button></p>
<table><caption>表题</caption><tbody><tr><td>格</td></tr></tbody></table>
</body></html>`;
  const result = convertLegacyLesson(raw);
  assert.equal(result.status, 'converted', result.issues.join('；'));
  const text = plainText(result.output);
  for (const fragment of ['甲乙', '第一行 第二行 第三行', '出处一', '按钮文字', '表题', '格']) {
    assert.ok(text.includes(fragment), `丢内容：${fragment}`);
  }
  assert.doesNotMatch(result.output, /<(div|span|cite|button|caption)\b/i);
  assert.equal(countUnits(stripTags(result.output)) >= countUnits(stripTags(prepareLegacyBody(raw))), true);
});

test('转换：已是新格式的文件跳过（幂等入口）', () => {
  const first = convertLegacyLesson(LEGACY);
  const second = convertLegacyLesson(first.output);
  assert.equal(second.status, 'already-migrated');
  assert.equal(second.output, undefined);
});

test('转换：会丢字的内容（noscript 整块被净化器丢弃）不写盘、判失败', () => {
  const raw = `<html><body>
<p>正文很短。</p>
<noscript><p>很长的一段降级说明，丢了就超过 2%：${'甲乙丙丁戊己庚辛壬癸'.repeat(6)}</p></noscript>
</body></html>`;
  const result = convertLegacyLesson(raw);
  assert.equal(result.status, 'failed');
  assert.match(result.issues.join('；'), /字数守恒不足/);
});

// ---------------------------------------------------------------------------
// CLI：--dry-run / 迁移 / 幂等 / --check
// ---------------------------------------------------------------------------

test('CLI：--dry-run 只报告不写盘，退出码 0', async (t) => {
  const copy = await makeAppCopy();
  t.after(() => copy.cleanup());
  const dir = await writeCourse(copy.app, 'fixture', {
    'lessons/01.html': LEGACY,
    'lessons/0002-next.html': '<html><body><h1>第二讲</h1><p>正文。</p></body></html>',
    'assets/CREDITS.md': '# CREDITS\n',
  });
  const before = await fs.readFile(path.join(dir, 'lessons', '01.html'), 'utf8');

  const result = runCli(copy.app, ['--course', 'fixture', '--dry-run']);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /dry-run/);
  assert.match(result.stdout, /01\.html/);
  assert.match(result.stdout, /可转换 2/);
  assert.equal(await fs.readFile(path.join(dir, 'lessons', '01.html'), 'utf8'), before, '不许写盘');
});

test('CLI：迁移后 --check 通过；重跑转换不动文件（幂等）', async (t) => {
  const copy = await makeAppCopy();
  t.after(() => copy.cleanup());
  const dir = await writeCourse(copy.app, 'fixture', {
    'lessons/01.html': LEGACY,
    'lessons/0002-next.html': '<html><body><h1>第二讲</h1><p>正文。</p></body></html>',
    'assets/CREDITS.md': '# CREDITS\n',
  });
  const file = path.join(dir, 'lessons', '01.html');

  // 迁移前：--check 必须非零（旧格式未迁移）。
  const before = runCli(copy.app, ['--check', '--course', 'fixture']);
  assert.notEqual(before.status, 0, '旧格式文件必须让 --check 失败');
  assert.match(before.stdout, /未迁移/);

  const migrate = runCli(copy.app, ['--course', 'fixture']);
  assert.equal(migrate.status, 0, migrate.stderr);
  const migrated = await fs.readFile(file, 'utf8');
  assert.equal(isLessonFragment(migrated), true);

  // 再跑一次：跳过、内容逐字节不变。
  const again = runCli(copy.app, ['--course', 'fixture']);
  assert.equal(again.status, 0, again.stderr);
  assert.match(again.stdout, /跳过（已是新格式）/);
  assert.equal(await fs.readFile(file, 'utf8'), migrated, '重跑必须零 diff');

  // 无 git 基线时 --check 仍要过校验与链接，并明确提示守恒未核。
  const check = runCli(copy.app, ['--check', '--course', 'fixture']);
  assert.equal(check.status, 0, check.stdout + check.stderr);
  assert.match(check.stdout, /无旧版基线/);
});

test('CLI：--check 用 git 基线守字数守恒，删段落会被拦下', async (t) => {
  const copy = await makeAppCopy();
  t.after(() => copy.cleanup());
  const dir = await writeCourse(copy.app, 'fixture', {
    'lessons/01.html': LEGACY,
    'lessons/0002-next.html': '<html><body><h1>第二讲</h1><p>正文。</p></body></html>',
    'assets/CREDITS.md': '# CREDITS\n',
  });
  gitInitAndCommit(copy.app, 'fixture legacy');

  const migrate = runCli(copy.app, ['--course', 'fixture']);
  assert.equal(migrate.status, 0, migrate.stderr);

  const clean = runCli(copy.app, ['--check', '--course', 'fixture']);
  assert.equal(clean.status, 0, clean.stdout + clean.stderr);

  // 手工砍掉大部分正文：结构仍合法，只有字数守恒能抓到。
  const file = path.join(dir, 'lessons', '01.html');
  await fs.writeFile(file, '<!-- lc-lesson v1 -->\n<h1>夹具讲义</h1>\n<p>只剩这一句。</p>\n');

  const broken = runCli(copy.app, ['--check', '--course', 'fixture']);
  assert.notEqual(broken.status, 0, '丢内容必须让 --check 失败');
  assert.match(broken.stdout, /字数守恒不足/);
});

test('CLI：--check 抓相对链接目标缺失', async (t) => {
  const copy = await makeAppCopy();
  t.after(() => copy.cleanup());
  const dir = await writeCourse(copy.app, 'fixture', {
    'lessons/01.html': LEGACY,
    'lessons/0002-next.html': '<html><body><h1>第二讲</h1><p>正文。</p></body></html>',
    'assets/CREDITS.md': '# CREDITS\n',
  });
  const migrate = runCli(copy.app, ['--course', 'fixture']);
  assert.equal(migrate.status, 0, migrate.stderr);

  await fs.rm(path.join(dir, 'lessons', '0002-next.html'));
  const broken = runCli(copy.app, ['--check', '--course', 'fixture']);
  assert.notEqual(broken.status, 0);
  assert.match(broken.stdout, /相对链接目标不存在：0002-next\.html/);
});

test('CLI：带标记但校验失败的文件让 --check 非零', async (t) => {
  const copy = await makeAppCopy();
  t.after(() => copy.cleanup());
  await writeCourse(copy.app, 'broken', {
    'lessons/01.html': '<!-- lc-lesson v1 -->\n<p style="color:red">行内样式</p>\n',
  });
  const result = runCli(copy.app, ['--check', '--course', 'broken']);
  assert.notEqual(result.status, 0);
  assert.match(result.stdout, /校验失败：禁止行内 style 属性/);
});

test('CLI：参数错误退出码 2（无目标课程、未知旗标、--check 与 --dry-run 同用）', async (t) => {
  const copy = await makeAppCopy();
  t.after(() => copy.cleanup());
  for (const args of [[], ['--course', 'demo', '--bogus'], ['--check', '--dry-run', '--course', 'demo']]) {
    const result = runCli(copy.app, args);
    assert.equal(result.status, 2, `${args.join(' ')} → ${result.status}`);
  }
});
