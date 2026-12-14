import assert from 'node:assert/strict';
import test from 'node:test';

import { figureFloorWidth, MIN_FIGURE_LABEL_PX, viewBoxWidth } from '../public/figure-scale.js';

test('解析 viewBox 宽度', () => {
  assert.equal(viewBoxWidth('0 0 470 220'), 470);
  assert.equal(viewBoxWidth('0,0,720,434'), 720);
  assert.equal(viewBoxWidth('0 0 360 190'), 360);
  assert.equal(viewBoxWidth('0 0 0 190'), 0);
  assert.equal(viewBoxWidth('nope'), 0);
  assert.equal(viewBoxWidth(undefined), 0);
});

test('470 宽、9px 标签需要放大到 523', () => {
  assert.equal(figureFloorWidth('0 0 470 220', [9, 10, 12]), 523);
});

test('720 宽路线图按最小 13px 放大到 554', () => {
  assert.equal(figureFloorWidth('0 0 720 434', [13, 14, 18]), 554);
});

test('360 宽、12px 标签只需 300', () => {
  assert.equal(figureFloorWidth('0 0 360 190', [12, 12]), 300);
});

test('取图内最小字号', () => {
  assert.equal(figureFloorWidth('0 0 720 300', [18, 9, 14]), 800);
});

test('没有可用字号或 viewBox 时不下限', () => {
  assert.equal(figureFloorWidth('0 0 470 220', []), 0);
  assert.equal(figureFloorWidth('0 0 470 220', [0, -3, 'x']), 0);
  assert.equal(figureFloorWidth('bad', [9]), 0);
});

test('下限常量与审计提示线一致', () => {
  assert.equal(MIN_FIGURE_LABEL_PX, 10);
});
