// 图示窄屏下限：把「图内最小标签」换算成 SVG 需要的最小渲染宽度。
//
// 阅读器正文栏在手机上是 350px 左右，而讲义图示按 viewBox 等比缩放：一张
// 470 宽、9px 标签的图在手机上只剩约 6.7px。CSS 读不到 viewBox，所以下限
// 由这里计算，app.js 在注入讲义后写到 svg 的 min-width 上，figure 负责横向
// 滚动。
//
// 这个模块被浏览器与 `node --test` 共用（与 route-logic.js 同一模式），
// 不碰 DOM、不引依赖。

// 渲染后的标签下限。审计把 8–10 记为提示、<8 记为违规；这里取 10，既让
// 存量 9px 图通过放大变得可读，也不至于让 720 宽、10px 标签的图在桌面
// 720 栏内被迫滚动。
export const MIN_FIGURE_LABEL_PX = 10;

// `viewBox="0 0 470 220"` → 470；非法或缺省返回 0。
export function viewBoxWidth(value) {
  const parts = String(value ?? '')
    .trim()
    .split(/[\s,]+/);
  if (parts.length !== 4) return 0;
  const width = Number(parts[2]);
  return Number.isFinite(width) && width > 0 ? width : 0;
}

// 给定 viewBox 与图内字号（user units），返回让最小标签达到下限所需的
// 渲染宽度；不需要放大时返回 0。
export function figureFloorWidth(viewBox, fontSizes) {
  const width = viewBoxWidth(viewBox);
  const sizes = Array.from(fontSizes ?? [])
    .map((size) => Number(size))
    .filter((size) => Number.isFinite(size) && size > 0);
  if (!width || !sizes.length) return 0;
  const smallest = Math.min(...sizes);
  return Math.ceil((width * MIN_FIGURE_LABEL_PX) / smallest);
}
