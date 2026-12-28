# Design

## Context

见 `proposal.md`。现状约束：

- 讲义 SVG 的 `viewBox` 宽度分布在 360–720，标签 8–18；CSS 无法读取 `viewBox`，现有 560px 下限只匹配 `viewBox="0 0 720"` 且 `aria-labelledby^="fig-"` 的图，路线图（`roadmap-title`）与 420–470 宽的图不在保护范围。
- 阅读器引擎在 `wireEngineContent()` 里注入净化后的片段，`app.js` 已经是 ES module，且 `public/` 是浏览器与 Node 都能 import 的唯一位置（`route-logic.js`、`content-contract.js` 同模式）。
- 审计是零依赖脚本，`summarizeCourse()` 的 `coverageOk` 目前是 `twoSvg >= Math.min(1, lessons.length)`，等于「有一讲双图即可」。
- Pages CI 只跑 `export.mjs`，没有内容检查步骤。

## Goals / Non-Goals

**Goals**

- 任一手绘机制图或路线图在 390px 视口下，图内最小标签渲染后不小于 10 CSS px。
- 审计能区分手绘图与路线图，并把「路线图充数」判为覆盖不足。
- 重复 `id` 在审计中稳定暴露。
- 审计成为 Pages 发布的硬门禁。

**Non-Goals**

- 不重画任何课程内容，不把 9px 标注逐张改写。
- 不引入图表库、构建步骤或新依赖。
- 不改变静态导出的目录结构、课程元数据或阅读器路由。
- 不把「双图比例」设为硬门槛（当前多数课程是每讲 1 张手绘图，硬门槛会要求大规模补图，超出本次范围）。

## Decisions

### Decision 1：用 JS 按图计算 `min-width`，而不是堆 CSS 属性选择器

CSS 只能匹配字符串前缀，无法从 `viewBox` 推出「标签缩到多少」。按宽度枚举选择器（420/460/470/720…）会漏掉未来新增宽度，也无法区分同一宽度内不同字号。改用纯函数：

```
floor = ceil(viewBoxWidth × 10 / minFontSize)
```

- 只对 `figure` 内 SVG 生效；`minFontSize` 取图内所有 `[font-size]` 属性的最小值。
- `floor <= 0` 或图示本身字号已足够时不写 `min-width`。
- 在 `wireEngineContent()` 注入内容后计算一次，结果写入 `svg.style.minWidth`；figure 的 `data-figure-floor` 记录数值，便于测试与调试。
- 是否需要滑动提示由布局决定：`figure.scrollWidth > figure.clientWidth + 1` 时加 `is-scrollable` 类，resize/orientationchange 时重算。

备选：CSS `min-width:560px` 一刀切。会让 360 宽、12px 标签的简单图被放大到 18.7px 并强制滚动，视觉过重；按图计算只在确实需要时滚动。

### Decision 2：目标 10px，新增内容仍要求 11px

审计已把 8–10 记为提示、<8 记为违规；渲染下限取 10px，保证既有多数 9px 图能通过放大达到可读，同时 720 宽、10px 标签的图在桌面 720 栏内不需要滚动。规格仍要求**新增**图示标签不小于 11，审计对新增内容继续给提示，避免为了存量放宽写作标准。

### Decision 3：覆盖率按「讲」而不是按「图」

`handCoverage = 含 ≥1 张手绘图的讲义数 / 讲义数`，阈值 60%。当前 49 门课都是 100%，门槛留出余量，作用是阻止未来新增「只有路线图 + 表格」的讲义。`doubleHand`（含 ≥2 张手绘图）只报告不判定，因为把它设成门槛会要求约 30 门课立即补图。

### Decision 4：重复 `id` 是违规，不是提示

同一讲内重复 `id` 会让 `aria-labelledby` 指向错误的 `<title>`，属于可访问性缺陷，与缺 `viewBox` 同级处理；修复一处存量后审计归零，后续新增会被 CI 拦住。

### Decision 5：审计进 CI 的严格模式

CI 在 `export.mjs` 之前跑 `node scripts/audit-visuals.mjs`，不传 `--baseline`。`--baseline` 保留为本地排查用（跳过缺口与覆盖判定，但仍因违规退出）。这样覆盖率与可访问性都成为发布门禁，而不是事后报告。

## Risks / Trade-offs

- [窄屏横向滚动变多] → 只有计算出的 `min-width` 超过容器才滚动；360 宽、12px 标签的图仍按原宽度铺满。图注明确提示可滑动。
- [左右翻页模式被切回滚动] → 既有逻辑本来就会对超高图表切回滚动；把提示文案改为「超宽或超高」，行为一致。
- [JS 未执行时无下限] → 阅读器引擎本身依赖 JS 注入内容，禁用 JS 时讲义不会渲染；不存在「有正文但没下限」的状态。
- [审计 60% 门槛对存量无感] → 这是有意的回归护栏；课程深度仍由 `doubleHand` 报告，不伪装成质量达标。
- [新增公共模块增加导出面] → `figure-scale.js` 无 DOM、无依赖，和 `route-logic.js` 同模式；`export.mjs` 的缓存戳与复制列表同步更新。

## Migration Plan

1. 先落 `figure-scale.js` 与单测，再接入阅读器和 CSS。
2. 审计先加字段与重复 id 检测，修复存量重复 id，最后改 `coverageOk` 与 CI。
3. 验收：`node --test`、`node scripts/audit-visuals.mjs`、`node scripts/export.mjs`。
4. 回滚：前端改动集中在 `app.js`/`styles.css`/新模块，删除 import 与 CSS 规则即可；审计门槛可单独回退阈值，不影响内容。
