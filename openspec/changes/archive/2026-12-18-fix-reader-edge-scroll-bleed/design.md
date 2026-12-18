# Design

## Context

阅读器的越界翻讲由 `public/app.js` 的 `wireReaderEdgeScroll()` 检测，命中后通过 `openLessonAtEdge()` 把目标位置写进 `stashRestoreAndGo()`，再切换路由。新讲义由 `renderReader()` → `wireEngineContent()` 重新挂载 `#lc-scroll`，下一讲按 `restoreY = 0` 打开、上一讲按 `OPEN_AT_END` 打开。

现有 `edgeNavLockUntil`（`700ms`）只阻止新的越界翻讲再次触发，并不能阻止浏览器把仍在持续的滚轮事件派发到刚挂载的 `#lc-scroll` 上。用 Edge + Playwright 连续滚轮可稳定复现：路由已切到下一讲后，后续滚轮继续把新讲义从顶部滚下，`scrollTop` 可达数百至上千像素。

## Goals / Non-Goals

**Goals:**

- 越界翻讲到达后，下一讲保持在顶部、上一讲保持在底部，不被触发翻讲的残余手势带动。
- 残余输入停止后，新讲义立即恢复正常滚动，不留下长时间锁定。
- 守卫状态与落点计算可在 `node --test` 中确定性验证。

**Non-Goals:**

- 不修改越界阈值、冷却时间、进度写入语义与路由格式。
- 不改动旧版 iframe 阅读路径。
- 不引入第三方依赖或重置滚动偏好。

## Decisions

### 1. 只给越界翻讲到达加守卫

`openLessonAtEdge()` 记录待到达信息 `{ courseId, file, edge }`，`renderReader()` 只在当前目标与记录匹配时消费并把 `edge` 传给 `wireEngineContent()`。普通续读、目录点击、方向键翻讲不需要守卫，避免误吞有意的滚动。

### 2. 新容器在捕获阶段隔离残余输入

新增 `wireEdgeArrivalShield(scroll, { reader, edge })`：

- 守卫激活期间，在 `scroll` 上以捕获阶段、非 passive 方式监听 `wheel` 与 `touchmove`；命中时调用 `preventDefault()` 和 `stopImmediatePropagation()`。这样残余事件既不会滚动新容器，也不会进入 `wireReaderEdgeScroll()` 被误当成新的越界手势。
- 同时在守卫期间监听 `scroll`，只要位置偏离目标边缘（下一讲 `0`、上一讲最大值）就使用 `scrollBehavior = auto` 立即拉回，覆盖合成器惯性或跨 DOM 重排导致的位移。
- 每次被拦截的输入都把静默截止时间顺延 `EDGE_SCROLL_QUIET_MS`（`200ms`）；没有任何残余输入时，到达 `200ms` 后自动移除监听。实现上用纯函数计算截止时间，`setTimeout` 只负责释放监听。
- `wheel` 的 `ctrlKey`（缩放）不拦截；守卫释放函数挂到 `readerChromeDestroy`，切页时不会泄漏监听。

备选方案：

- **只延长 `edgeNavLockUntil`**：会让刚翻到新讲的正常滚动也被吞掉，且无法阻止原生滚动把新页面带偏。
- **临时设置 `overflow: hidden`**：会影响滚动条与分栏布局，并在恢复时产生跳变；不如事件阻断与锚定可控。

### 3. 纯逻辑放进 `route-logic.js`

在 `public/route-logic.js` 提供：

- `EDGE_SCROLL_QUIET_MS`：残余手势的静默窗口。
- `edgeArrivalOffset(...)`：按模式与尺寸计算 `0` 或最大滚动量，覆盖滚动/翻页两种方向。
- `edgeInputGuard()`、`holdEdgeInputGuard()`、`edgeInputGuardActive()`：显式传入 `now` 的确定性守卫状态，浏览器端与 `node --test` 共用。

### 4. 保留既有的 700ms 冷却

`edgeNavLockUntil` 继续作为第二层防护，阻挡残余手势在极端情况下再次触发越界翻讲；到达守卫负责“别把新讲义滚动”，两者职责分离。

## Risks / Trade-offs

- [新翻讲后 200ms 内的主动滚动被吸收] → 窗口很短且会随残余输入结束立即释放；相比新讲默认偏离顶部，优先保证从开头显示。
- [翻页模式到底时列宽尚未测量完成] → 每次拦截和 `scroll` 事件都实时重算最大滚动量并瞬时定位，不依赖一次性的旧偏移；既有的 `requestAnimationFrame` 列测量仍负责首次到底。
- [部分移动浏览器不会把进行中的触控事件改派到新容器] → 守卫无效时也不会产生副作用；若浏览器会改派，`touchmove` 捕获与 `scroll` 回拉会兜住。

## Migration Plan

- 纯前端变更，无数据迁移、无接口变更、无新增依赖。
- 发布后通过既有测试、三项审计与移动/桌面浏览器手工回归验证。
- 回滚时撤销本次前端与测试改动即可；阅读进度与偏好存储不受影响。
