import assert from 'node:assert/strict';
import test from 'node:test';

import { buildRoadmap, headingsOf, insertRoadmap } from '../scripts/add-visual-roadmaps.mjs';
import { validateLessonFragment } from '../public/content-contract.js';

const lesson = `<!-- lc-lesson v1 -->
<h1>示例讲义</h1>
<p class="lc-lede">一句话目标：读完这一讲，你能解释一个机制。</p>
<h2>问题</h2>
<p>正文。</p>
<h2>机制</h2>
<p>正文。</p>
<h2>案例</h2>
<p>正文。</p>
<h2>决策链</h2>
<p>正文。</p>`;

test('从 h2 提取路线标题', () => {
  assert.deepEqual(headingsOf(lesson), ['问题', '机制', '案例', '决策链']);
});

test('路线图插入后仍是合法讲义片段', () => {
  const result = insertRoadmap(lesson);
  assert.equal(result.changed, true);
  assert.match(result.html, /id="roadmap-title"/);
  assert.equal(validateLessonFragment(result.html).ok, true);
});

test('已有两张图的讲义不再插入', () => {
  const dense = lesson.replace(
    '<p>正文。</p>',
    '<figure><svg viewBox="0 0 10 10" role="img"><title>a</title></svg><figcaption>读法</figcaption></figure><table><thead><tr><th>a</th></tr></thead></table>',
  );
  assert.equal(insertRoadmap(dense).changed, false);
});

test('重复插入是幂等的', () => {
  const first = insertRoadmap(lesson);
  const second = insertRoadmap(first.html);
  assert.equal(second.changed, false);
  assert.equal(second.reason, 'already-present');
});

test('路线图不写死颜色', () => {
  const roadmap = buildRoadmap(['一', '二', '三']);
  assert.equal(/#[0-9a-f]{3,8}\b/i.test(roadmap), false);
  assert.match(roadmap, /currentColor/);
});
