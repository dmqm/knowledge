// 静态导出的「问老师」尾注清理：
// teach 技能要求每讲附一句「回去问老师」，手机静态在线阅读里没有可问的对象。
// 导出时连同整段提示、引导问句与展开说明一起删掉，只留正文。

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

import { stripTeacherPrompts } from '../lib/static-trim.mjs';
import { makeAppCopy } from './helpers.mjs';

test('整段「问老师」提示（引导问句 + 展开说明）整段删除', () => {
  const html =
    '<p>这一讲哪里没说清？回到 OpenCode 里直接问你的老师（那个正在运行 <code>teach</code> 的 agent）——它比你更懂你的目标，可以为你重新举例、加练。</p><p>正文。</p>';
  const out = stripTeacherPrompts(html);
  assert.equal(out, '<p>正文。</p>');
  assert.ok(!out.includes('OpenCode'));
  assert.ok(!out.includes('问你的老师'));
});

test('夹在正文末尾的一句问老师只删那一句，下一讲预览保留', () => {
  const html =
    '<p>下一讲进入倒车：三个后视镜各自负责哪一块。有不清楚的地方，回到对话里问你的老师。</p>';
  assert.equal(
    stripTeacherPrompts(html),
    '<p>下一讲进入倒车：三个后视镜各自负责哪一块。</p>',
  );
});

test('问老师前后的引导问句删掉，真正的正文句子留下', () => {
  const html =
    '<p>写完清单想找人过一遍？回到 OpenCode 找你的老师，它帮你区分「需要」和「策略」，也能陪你想出方案。空白模板在<a href="../reference/0002-x.html">速查二</a>里。</p>';
  const out = stripTeacherPrompts(html);
  assert.ok(!out.includes('写完清单'));
  assert.ok(!out.includes('OpenCode'));
  assert.equal(out, '<p>空白模板在<a href="../reference/0002-x.html">速查二</a>里。</p>');
});

test('参考资料里的「，告诉你的老师」只删从句，句子主体留下', () => {
  const html =
    '<p>定义会随证据修订——如果你发现某条与指南不符，那说明这条该改了，告诉你的老师。相关：<a href="x">速查</a></p>';
  assert.equal(
    stripTeacherPrompts(html),
    '<p>定义会随证据修订——如果你发现某条与指南不符，那说明这条该改了。相关：<a href="x">速查</a></p>',
  );
});

test('正文里真正讲老师 / agent 的段落不被误删', () => {
  const html =
    '<p>课堂的本质是对话——老师能从学生皱起的眉头里读到"没听懂"。</p><p>把规格写给 agent 前，先锁死验收标准。</p>';
  assert.equal(stripTeacherPrompts(html), html);
});

test('SVG 图里的文字不参与清理', () => {
  const html =
    '<figure><svg viewBox="0 0 10 10" role="img"><title>回到对话里问你的老师</title><rect width="10" height="10"/></svg><figcaption>图。</figcaption></figure>';
  assert.equal(stripTeacherPrompts(html), html);
});

test('清理是幂等的，删空的包装元素一并收走', () => {
  const html =
    '<aside class="lc-note"><p>这一讲哪里没说清？回到 OpenCode 里问你的老师（那个正在运行 teach 的 agent）。</p></aside><p>正文。</p>';
  const once = stripTeacherPrompts(html);
  assert.equal(once, '<p>正文。</p>');
  assert.equal(stripTeacherPrompts(once), once);
});

test('导出：静态副本与搜索索引去掉尾注，源文件原样保留', async (t) => {
  const copy = await makeAppCopy();
  t.after(() => copy.cleanup());

  const dir = path.join(copy.app, 'courses', 'demo');
  const source =
    '<!doctype html><title>One</title><h1>One</h1><p>正文内容。</p><p>这一讲哪里没说清？回到 OpenCode 里直接问你的老师（那个正在运行 <code>teach</code> 的 agent）——它比你更懂你的目标。</p>';
  await fs.writeFile(path.join(dir, 'lessons', '01.html'), source);

  const result = spawnSync(process.execPath, ['scripts/export.mjs'], {
    cwd: copy.app,
    encoding: 'utf8',
    timeout: 120000,
  });
  assert.equal(result.status, 0, result.stderr);

  const exported = await fs.readFile(
    path.join(copy.app, 'dist', 'files', 'demo', 'lessons', '01.html'),
    'utf8',
  );
  assert.ok(exported.includes('正文内容。'));
  assert.ok(!exported.includes('OpenCode'));
  assert.ok(!exported.includes('问你的老师'));

  assert.equal(await fs.readFile(path.join(dir, 'lessons', '01.html'), 'utf8'), source);

  const index = JSON.parse(
    await fs.readFile(path.join(copy.app, 'dist', 'api', 'search-index.json'), 'utf8'),
  );
  const doc = index.find((d) => d.courseId === 'demo' && d.kind === 'lesson');
  assert.ok(doc, 'demo lesson missing from the search index');
  assert.ok(doc.text.includes('正文内容。'));
  assert.ok(!doc.text.includes('OpenCode'));
  assert.ok(!doc.text.includes('问你的老师'));
});
