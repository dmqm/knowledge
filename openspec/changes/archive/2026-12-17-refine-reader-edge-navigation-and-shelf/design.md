# Design

## Context

阅读器由 `public/app.js` 的 `renderReader()`、`wireEngineContent()` 与 `public/styles.css` 的 reader 区块共同实现。上一轮交互调整（归档于 `2026-12-16-refine-reader-interactions`）已让滚动只收起工具栏，但底部仍保留单一「下一讲 / 读完本讲 / 返回课程」按钮；首页课程组封面墙在 `@media (max-width: 699px)` 下固定为两列。

## Goals / Non-Goals

**Goals:**

- 彻底去掉底部操作栏，让讲义正文拥有完整高度。
- 只在已经抵达边缘后继续同方向拖动/滚动才翻讲，避免普通滚动误跳。
- 下一讲从顶部打开、上一讲从底部打开，支持连续同向滑动。
- 滚动模式支持纵向越界，翻页模式支持横向越界；非讲义页面不参与翻讲。
- 手机首页课程组书卡改为三列紧凑布局，提升首屏可见书籍数量。

**Non-Goals:**

- 不修改进度存储结构、续读目标推导或服务端接口。
- 不引入手势库、动画库或第三方依赖。
- 不改变旧版 iframe 讲义的渲染与交互路径。
- 不为参考资料、学习记录增加上一讲/下一讲语义。

## Decisions

### 1. 越界目标由纯函数决定

在 `public/route-logic.js` 新增 `readerEdgeTarget({ edge, isLesson, prev, next })`：

- `edge: 'end'` 且存在有效下一讲 → `{ kind: 'next', target: next, open: 'start' }`；
- `edge: 'end'` 且没有下一讲 → `{ kind: 'finish', target: null, open: null }`；
- `edge: 'start'` 且存在有效上一讲 → `{ kind: 'prev', target: prev, open: 'end' }`；
- 首讲继续上滑、非讲义或目标畸形 → `null`。

浏览器与 `node --test` 共用该函数，避免仅靠手动验收判断边界。

### 2. 已到边缘才累计越界量

`wireReaderEdgeScroll()` 在滚动容器上监听触摸与滚轮：

- 边缘判断容差 `2px`；未到讲末/讲首时，正常滚动只累计位置，不触发翻讲。
- 到达边缘后继续同方向拖动，触摸累计达到 `56px` 或滚轮累计达到 `80px` 才触发一次；换方向或抬手重置累计。
- 触发后全局冷却 `700ms`，防止一次长滑连续跳过两讲；触摸起手与 `touchmove` 期间若存在正文选区则取消累计。
- 滚动模式只累计纵向位移，翻页模式只累计横向位移，纵向滑动在翻页模式被忽略。

备选：沿用普通 `scroll` 位置到达末尾就自动翻页。这会在一口气滑到底时直接跳走，读者无法停在讲末，因此拒绝。

### 3. 下一讲从顶部进入，上一讲从底部进入

向下越界使用恢复位置 `0`；向上越界使用 `OPEN_AT_END = Number.MAX_SAFE_INTEGER` 哨兵，在翻页布局完成后于 `requestAnimationFrame` 中把滚动容器定位到 `scrollHeight` 或 `scrollWidth`，并把临时 `scrollBehavior` 设为 `auto`，避免动画或分栏测量误差导致落在中间位置。这样连续上滑可以逐讲回退。

### 4. 完成状态与导航分离

普通越界进入下一讲时先乐观标记当前讲完成并立即导航，保存失败时回滚本地状态并 toast，不阻塞已发生的阅读前进。最后一讲越界触发 `finish`：等待完成状态保存成功后才提示并返回课程页；失败则停留在当前讲，不假装读完。

### 5. 不渲染底栏比禁用按钮更干净

`renderReader()` 直接删除 `.rfoot` 与 `#r-next-action`，CSS 删除 `.rfoot`、`.fbtn` 与隐藏态底栏规则。没有底栏后，阅读器只保留顶栏与进度线，隐藏态也不存在底部占位。

### 6. 手机三列紧凑封面墙

`.book-grid.group-grid` 在手机改为 `repeat(3, minmax(0, 1fr))`，间距收紧为 `14px 10px`；桌面断点使用 `minmax(148px, 1fr)` 与 `minmax(140px, 1fr)`。`@media (max-width: 699px)` 内缩小 `.group-card` 间距、封面比例、标题与徽标字号，并隐藏 `.group-card-desc` 和封面内进度条，保证三列仍可辨识、无横向溢出。

## Risks / Trade-offs

- [误触越界翻讲] → 仅当容器已在边缘且继续拖动超过阈值时触发，并设置 `700ms` 冷却。
- [连续上滑回退定位不准] → 使用 `OPEN_AT_END` 并在布局测量后于 `requestAnimationFrame` 定位到底部/最后一页。
- [三列书卡过小] → 同步压缩封面比例、字号与间距，并隐藏次要信息；在 `390×844` 下核对可读性与无溢出。
- [用户不知道可以越界翻讲] → 保留顶栏目录与键盘方向键入口，并在 `README.md` 说明手势。
- [参考资料误翻讲] → 目标解析只接受讲义类型，非讲义页面越界不触发。

## Migration Plan

1. 在 `route-logic.js` 落地纯函数与单测，再接入滚动与翻页监听。
2. 删除底部操作栏 DOM 与样式，调整首页三列紧凑布局。
3. 运行 `node --test`、三项审计与 `node scripts/export.mjs`，并用手机视口验证越界翻讲、非讲义不跳转与书卡密度。
4. 回滚：均为前端源码改动，无数据迁移；`git revert` 对应提交即可恢复旧行为。
