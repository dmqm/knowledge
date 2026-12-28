import assert from 'node:assert/strict';
import test from 'node:test';

import { analyzeLesson, isFailedReport, summarizeCourse } from '../scripts/audit-visuals.mjs';

function figure(id = 'fig') {
  return `<figure class="lc-fig">
  <svg viewBox="0 0 720 260" role="img" aria-labelledby="${id}-t">
    <title id="${id}-t">机制示意</title>
    <rect x="20" y="20" width="120" height="48" fill="currentColor" fill-opacity="0.08" />
    <text x="80" y="48" text-anchor="middle" font-size="12" fill="currentColor">环节</text>
  </svg>
  <figcaption>读法：从左到右看输入如何经过两个环节变成输出。</figcaption>
</figure>`;
}

test('两图两注满足基线', () => {
  const result = analyzeLesson(`<h2>机制</h2>${figure('a')}${figure('b')}`);
  assert.equal(result.svg, 2);
  assert.equal(result.blocks, 2);
  assert.equal(result.gap, false);
  assert.deepEqual(result.problems, []);
});

test('单图无表判定为缺口', () => {
  const result = analyzeLesson(`<h2>机制</h2>${figure()}`);
  assert.equal(result.gap, true);
  assert.deepEqual(result.problems, []);
});

test('带表头表格算一个可视化块', () => {
  const table = '<table><thead><tr><th>选项</th><th>代价</th></tr></thead><tbody><tr><td>A</td><td>高</td></tr></tbody></table>';
  const result = analyzeLesson(`${figure()}${table}`);
  assert.equal(result.tables, 1);
  assert.equal(result.blocks, 2);
  assert.equal(result.gap, false);
});

test('没有表头的表格不算可视化块', () => {
  const table = '<table><tbody><tr><td>A</td><td>1</td></tr></tbody></table>';
  const result = analyzeLesson(`${figure()}${table}`);
  assert.equal(result.tables, 0);
  assert.equal(result.gap, true);
});

test('figure 缺少图注', () => {
  const html = '<figure><svg viewBox="0 0 10 10" role="img"><title>图</title></svg></figure><p>x</p>';
  const result = analyzeLesson(html);
  assert.ok(result.problems.some((problem) => problem.code === 'figcaption'));
});

test('写死颜色与缺少 viewBox 被拦截', () => {
  const html = `<figure><svg role="img"><title>图</title><rect fill="#f11" stroke="rgb(0,0,0)" /></svg><figcaption>读法</figcaption></figure>`;
  const result = analyzeLesson(html);
  assert.ok(result.problems.some((problem) => problem.code === 'viewBox'));
  assert.equal(result.problems.filter((problem) => problem.code === 'literal-color').length, 2);
});

test('7px 记为错误，9px 记为提示', () => {
  const small = `<figure><svg viewBox="0 0 10 10" role="img"><title>图</title><text font-size="7">x</text><text font-size="9">y</text></svg><figcaption>读法</figcaption></figure>`;
  const result = analyzeLesson(small);
  assert.equal(result.problems.filter((problem) => problem.code === 'font-size').length, 1);
  assert.equal(result.warnings.filter((problem) => problem.code === 'font-size-small').length, 1);
});

function lessonWithHand(hand, extra = {}) {
  return {
    svg: hand,
    roadmap: 0,
    hand,
    blocks: 2,
    gap: false,
    problems: [],
    warnings: [],
    ...extra,
  };
}

test('手绘图覆盖率 60% 达标、50% 不达标', () => {
  const six = Array.from({ length: 6 }, () => lessonWithHand(1));
  const four = Array.from({ length: 4 }, () => lessonWithHand(0));
  const pass = summarizeCourse('demo', [...six, ...four]);
  assert.equal(pass.handCoverage, 0.6);
  assert.equal(pass.coverageOk, true);

  const fail = summarizeCourse('demo', [...six.slice(0, 5), ...four, lessonWithHand(0)]);
  assert.equal(fail.handCoverage, 0.5);
  assert.equal(fail.coverageOk, false);
});

test('路线图不计入手绘图覆盖', () => {
  const roadmap = `<figure class="lc-fig"><svg viewBox="0 0 720 200" role="img" aria-labelledby="roadmap-title"><title id="roadmap-title">本讲路线</title></svg><figcaption>读法</figcaption></figure>`;
  const table =
    '<table><thead><tr><th>选项</th><th>代价</th></tr></thead><tbody><tr><td>A</td><td>高</td></tr></tbody></table>';
  const lesson = analyzeLesson(`${roadmap}${table}`);
  assert.equal(lesson.svg, 1);
  assert.equal(lesson.roadmap, 1);
  assert.equal(lesson.hand, 0);
  assert.equal(summarizeCourse('demo', [{ ...lesson }]).coverageOk, false);
});

test('双图讲数单独报告，不作为门槛', () => {
  const lessons = [lessonWithHand(2), lessonWithHand(1), lessonWithHand(1)];
  const summary = summarizeCourse('demo', lessons);
  assert.equal(summary.doubleHand, 1);
  assert.equal(summary.handSvg, 4);
  assert.equal(summary.coverageOk, true);
});

test('同一讲内重复 id 判为违规', () => {
  const html = `<figure><svg viewBox="0 0 10 10" role="img" aria-labelledby="fig-t"><title id="fig-t">甲</title></svg><figcaption>读法</figcaption></figure>
<figure><svg viewBox="0 0 10 10" role="img" aria-labelledby="fig-t"><title id="fig-t">乙</title></svg><figcaption>读法</figcaption></figure>`;
  const result = analyzeLesson(html);
  assert.ok(result.problems.some((problem) => problem.code === 'duplicate-id'));
});

test('文本与 JSON 报告的失败判定一致', () => {
  assert.equal(isFailedReport('课程 1 门\nOK'), false);
  assert.equal(isFailedReport('课程 1 门\nFAIL'), true);
  assert.equal(isFailedReport({ failed: true }, { json: true }), true);
  assert.equal(isFailedReport({ failed: false }, { json: true }), false);
});
