// 讲义守门脚本测试：`--check` 门禁（标记、契约校验、相对链接、字数守恒）。
//
// 转换路径（旧格式 → lc-lesson v1）已在批量迁移完成后移除，本文件不再测转换；
// 夹具全部落在临时内容根里（makeAppCopy 复制 server/lib/public/scripts，不碰真实
// 仓库），真实课程不在这里读。
//
// 口径：字数守恒用「原文剔除 chrome 之后」的正文字数做分母（kicker/toc/nav 按契约
// 必须丢弃），另用一条用例把本脚本的 countUnits 与 lib/scan.mjs 暴露的 `words`
// 对齐，防止两份口径漂移。

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { readCourse } from '../lib/scan.mjs';
import { countUnits, stripTags } from '../scripts/migrate-lesson.mjs';
import { makeAppCopy } from './helpers.mjs';

// 旧格式整页：只作为「git HEAD 里的旧版基线」使用（字数守恒的分母）。
const LEGACY = `<!doctype html>
<html lang="zh">
<head><meta charset="utf-8" /><title>第 1 讲 · 夹具</title></head>
<body>
<nav aria-label="讲义导航"><a href="0002-next.html">下一讲</a></nav>
<p class="kicker">夹具课 · 第 1 讲</p>
<h1>夹具讲义</h1>
<p class="toc">目录 · 下一讲</p>
<p>${'正文内容需要足够长，才能让字数守恒有判别力。'.repeat(12)}</p>
<p class="foot">一手资料：<a href="0002-next.html">第二讲</a>。</p>
</body>
</html>`;

// 合法的新格式片段（与迁移产物同形）。
const NEW = `<!-- lc-lesson v1 -->
<h1>夹具讲义</h1>
<p>${'正文内容需要足够长，才能让字数守恒有判别力。'.repeat(12)}</p>
<figure class="lc-fig">
  <svg viewBox="0 0 10 10" role="img"><rect x="1" y="1" width="8" height="8" fill="currentColor" /></svg>
  <figcaption>图注一句话。</figcaption>
</figure>
<aside class="lc-card"><p>卡片内容一句话。</p></aside>
<p>一手资料：<a href="0002-next.html">第二讲</a>。</p>
`;

const SECOND = `<!-- lc-lesson v1 -->\n<h1>第二讲</h1>\n<p>第二讲正文。</p>\n`;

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

  await writeCourse(base, 'units', { 'lessons/01.html': LEGACY });

  const course = await readCourse(path.join(base, 'courses', 'units'), 'units');
  const scanned = course.lessons[0].words;
  assert.equal(countUnits(stripTags(LEGACY)), scanned, '两条口径必须逐字对齐');
  assert.ok(scanned > 100, `夹具字数异常：${scanned}`);
});

// ---------------------------------------------------------------------------
// CLI：--check
// ---------------------------------------------------------------------------

test('CLI：新格式全部通过；HEAD 仍是旧格式时给出「无旧版基线」提示', async (t) => {
  const copy = await makeAppCopy();
  t.after(() => copy.cleanup());
  await writeCourse(copy.app, 'fixture', {
    'lessons/01.html': NEW,
    'lessons/0002-next.html': SECOND,
  });

  const result = runCli(copy.app, ['--check', '--course', 'fixture']);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /检查 2 个文件：新格式 2 · 旧格式 0/);
  assert.match(result.stdout, /无旧版基线/);
  assert.match(result.stdout, /全部通过/);
});

test('CLI：旧格式文件让 --check 非零（未迁移）', async (t) => {
  const copy = await makeAppCopy();
  t.after(() => copy.cleanup());
  await writeCourse(copy.app, 'legacy', { 'lessons/01.html': LEGACY });

  const result = runCli(copy.app, ['--check', '--course', 'legacy']);
  assert.notEqual(result.status, 0);
  assert.match(result.stdout, /未迁移（仍是旧格式）/);
});

test('CLI：--check 用 git 基线守字数守恒，删段落会被拦下', async (t) => {
  const copy = await makeAppCopy();
  t.after(() => copy.cleanup());
  const dir = await writeCourse(copy.app, 'fixture', {
    'lessons/01.html': LEGACY,
    'lessons/0002-next.html': '<html><body><h1>第二讲</h1><p>正文。</p></body></html>',
  });
  gitInitAndCommit(copy.app, 'fixture legacy');

  // 把 01 换成「新格式但内容大幅缩水」：结构合法，只有守恒能抓到。
  await fs.writeFile(path.join(dir, 'lessons', '01.html'), '<!-- lc-lesson v1 -->\n<h1>夹具讲义</h1>\n<p>只剩这一句。</p>\n');

  const result = runCli(copy.app, ['--check', '--course', 'fixture']);
  assert.notEqual(result.status, 0, '丢内容必须让 --check 失败');
  assert.match(result.stdout, /字数守恒不足/);
});

test('CLI：--check 抓相对链接目标缺失', async (t) => {
  const copy = await makeAppCopy();
  t.after(() => copy.cleanup());
  const dir = await writeCourse(copy.app, 'fixture', {
    'lessons/01.html': NEW,
    'lessons/0002-next.html': SECOND,
  });

  await fs.rm(path.join(dir, 'lessons', '0002-next.html'));
  const result = runCli(copy.app, ['--check', '--course', 'fixture']);
  assert.notEqual(result.status, 0);
  assert.match(result.stdout, /相对链接目标不存在：0002-next\.html/);
});

test('CLI：带标记但契约校验失败的文件让 --check 非零', async (t) => {
  const copy = await makeAppCopy();
  t.after(() => copy.cleanup());
  await writeCourse(copy.app, 'broken', {
    'lessons/01.html': '<!-- lc-lesson v1 -->\n<p style="color:red">行内样式</p>\n',
  });

  const result = runCli(copy.app, ['--check', '--course', 'broken']);
  assert.notEqual(result.status, 0);
  assert.match(result.stdout, /校验失败：禁止行内 style 属性/);
});

test('CLI：--check --all 覆盖全部课程，只要一门不合格就非零', async (t) => {
  const copy = await makeAppCopy();
  t.after(() => copy.cleanup());
  await writeCourse(copy.app, 'alpha', { 'lessons/01.html': NEW, 'lessons/0002-next.html': SECOND });
  await writeCourse(copy.app, 'beta', { 'lessons/01.html': LEGACY });

  const mixed = runCli(copy.app, ['--check', '--all']);
  assert.notEqual(mixed.status, 0);
  assert.match(mixed.stdout, /旧格式 [1-9]/);
  assert.match(mixed.stdout, /beta\/lessons\/01\.html: 未迁移/);

  // 两门都改成新格式后（--all 里 makeAppCopy 预置的示例课不影响单课程检查）。
  await fs.writeFile(path.join(copy.app, 'courses', 'beta', 'lessons', '01.html'), NEW);
  await fs.writeFile(path.join(copy.app, 'courses', 'beta', 'lessons', '0002-next.html'), SECOND);
  const clean = runCli(copy.app, ['--check', '--course', 'alpha', '--course', 'beta']);
  assert.equal(clean.status, 0, clean.stdout + clean.stderr);
  assert.match(clean.stdout, /检查 4 个文件：新格式 4 · 旧格式 0/);
});

// ---------------------------------------------------------------------------
// CLI：收口后的参数契约
// ---------------------------------------------------------------------------

test('CLI：转换路径已移除——裸 --course 退出码 2 且不写盘', async (t) => {
  const copy = await makeAppCopy();
  t.after(() => copy.cleanup());
  const dir = await writeCourse(copy.app, 'fixture', {
    'lessons/01.html': LEGACY,
    'lessons/0002-next.html': '<html><body><h1>第二讲</h1><p>正文。</p></body></html>',
  });
  const before = await fs.readFile(path.join(dir, 'lessons', '01.html'), 'utf8');

  const bare = runCli(copy.app, ['--course', 'fixture']);
  assert.equal(bare.status, 2, bare.stdout + bare.stderr);
  assert.match(bare.stderr, /转换路径已移除/);
  assert.equal(await fs.readFile(path.join(dir, 'lessons', '01.html'), 'utf8'), before, '不许写盘');

  const dryRun = runCli(copy.app, ['--check', '--dry-run', '--course', 'fixture']);
  assert.equal(dryRun.status, 2, '--dry-run 已随转换路径一并移除');
});

test('CLI：参数错误退出码 2（无目标课程、未知旗标）', async (t) => {
  const copy = await makeAppCopy();
  t.after(() => copy.cleanup());
  for (const args of [['--check'], ['--check', '--course', 'demo', '--bogus']]) {
    const result = runCli(copy.app, args);
    assert.equal(result.status, 2, `${args.join(' ')} → ${result.status}`);
  }
});

test('CLI：--help 打印用法、退出码 0', async (t) => {
  const copy = await makeAppCopy();
  t.after(() => copy.cleanup());
  const result = runCli(copy.app, ['--help']);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /--check --all/);
});
