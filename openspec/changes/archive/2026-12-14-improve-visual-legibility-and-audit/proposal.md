# Proposal

## Why

课程共有 49 门、529 讲、834 张内联 SVG，但手机是主要阅读场景：2284 个图内标签小于 10，228 张自动「本讲路线」图在 390px 视口下标题只有约 8.75px；审计的「课程覆盖」只要每门课有 1 讲双图就通过，无法阻止路线图充数。同时全库有 1 处重复 `id`，第二张图的可访问名称会指错。

## What Changes

- 阅读器按每张 SVG 的 `viewBox` 宽度与最小字号计算 `min-width`，窄屏下宁可让 figure 横向滚动，也不再把标签缩到 10px 以下；路线图与手绘图同一规则，可滚动时在图注末尾提示。
- 审计区分「手绘机制图」与「本讲路线图」，新增手绘图覆盖率（每课至少 60% 讲义含手绘图）与双图比例字段；重复 `id` 判为违规。
- 审计接入 Pages 构建前的 CI 门禁，严格模式失败即中断。
- 修复 1 处重复的 SVG `title` id，并更新 README / AGENTS 的命令说明。

## Capabilities

### New Capabilities

（无）

### Modified Capabilities

- `lesson-visuals`: 课程覆盖从「至少 1 讲双图」改为「至少 60% 讲义含手绘图、路线图不计入」；新增窄屏图示可读要求；审计要求增加手绘图字段、重复 id 判定与 CI 门禁。

## Impact

- 前端：`public/app.js`、`public/styles.css`、新增 `public/figure-scale.js`；`scripts/export.mjs` 复制与缓存戳。
- 工具：`scripts/audit-visuals.mjs`、`tests/audit-visuals.test.mjs`、新增 `tests/figure-scale.test.mjs`。
- 内容：`courses/intimate-relationships-02-self/lessons/0001-family-of-origin-scripts.html` 一处 id。
- 工程：`.github/workflows/pages.yml`、`README.md`、`AGENTS.md`。
- 无新依赖、无新目录字段、无静态导出结构变化。
