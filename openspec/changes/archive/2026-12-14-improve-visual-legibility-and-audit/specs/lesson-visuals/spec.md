# Spec Delta

## ADDED Requirements

### Requirement: 窄屏图示可读

阅读器引擎渲染讲义时，每张 figure 内 SVG 的标签 SHALL 在渲染后不小于 10 CSS px。若图示按可用宽度缩放后达不到该下限，系统 SHALL 按 `viewBox` 宽度与图内最小字号放大 SVG 的 `min-width`，并让 figure 自身横向滚动；MUST NOT 继续缩小标签。可横向滚动的 figure SHALL 在图注末尾显示左右滑动提示。该规则 SHALL 同时适用于手绘机制图与「本讲路线」图。

#### Scenario: 390px 视口下的路线图

- **WHEN** 用户在 390px 宽的手机打开含「本讲路线」图的讲义
- **THEN** 路线图按最小字号放大到可横向滚动，标题标签不小于 10 CSS px，图注末尾出现滑动提示

#### Scenario: 470 宽的手绘机制图

- **WHEN** 一张 `viewBox` 宽 470、最小标签 9 的机制图在 350px 内容宽度中渲染
- **THEN** 图示 `min-width` 不小于 522px，标签保持在 10 CSS px 以上，由 figure 横向滚动承载溢出

#### Scenario: 桌面不需要滚动

- **WHEN** 阅读宽度为 720px，图示计算出的 `min-width` 不超过该宽度
- **THEN** 图示铺满正文栏，不出现横向滚动，也不把标签放大到超过 720px 的宽度

#### Scenario: 左右翻页模式遇到超宽图示

- **WHEN** 用户在左右翻页模式下打开一讲，图示放大后超过单页列宽
- **THEN** 阅读器切回滚动模式并提示该讲含超宽或超高图表，而不是裁掉图示或缩小标签

## MODIFIED Requirements

### Requirement: 课程覆盖

每门课程 SHALL 有至少 60% 的讲义包含至少 1 张手绘内联 SVG；自动生成的「本讲路线」图 MUST NOT 计入手绘图覆盖。每张手绘图 MUST 解释该讲的一个机制、判断或取舍。审计 SHALL 另外报告含 2 张及以上手绘图的讲义比例，作为课程深度信息，不单独作为通过门槛。

#### Scenario: 低密度课程补齐

- **WHEN** 某门课程有 10 讲且每讲只有 1 张手绘图
- **THEN** 该课手绘图覆盖率为 100%，并优先在可视化密度最低的讲义补第 2 张机制图

#### Scenario: 高密度课程加深

- **WHEN** 某门课程已有多讲含 2 张以上手绘图
- **THEN** 仍至少新增 1 张解释核心机制的深度图，而不是只做重复性配图

#### Scenario: 覆盖率达标

- **WHEN** 某门课程有 10 讲，其中 6 讲含手绘图、4 讲只有路线图
- **THEN** 该课手绘图覆盖率为 60%，课程覆盖判定通过

#### Scenario: 覆盖率不足

- **WHEN** 某门课程有 10 讲，只有 5 讲含手绘图
- **THEN** 该课手绘图覆盖率为 50%，课程覆盖判定不通过

#### Scenario: 路线图不计入覆盖

- **WHEN** 某讲只有「本讲路线」图和一张表头表
- **THEN** 该讲不计入手绘图覆盖，审计将其标为手绘图缺口

#### Scenario: 深度信息照常报告

- **WHEN** 某门课程的手绘图覆盖率达标
- **THEN** 报告仍列出手绘图总数与含 2 张以上手绘图的讲义数，供判断课程深度

### Requirement: 主题与可访问性

内联 SVG MUST 使用 `currentColor` 与现有 `lc-svg-*` 词汇着色，MUST NOT 在 `fill`、`stroke`、`stop-color` 等属性中写死十六进制、`rgb()` 或 `hsl()` 颜色；SVG MUST 带 `viewBox`、`role="img"` 与可读的 `<title>`，同一讲内每个可访问名称 `id` MUST 唯一；新增图示标签 MUST 不小于 11，既有图示不得小于 8（8–10 记为提示），且 MUST NOT 依赖外部图片、字体或样式表。

#### Scenario: 写死颜色

- **WHEN** 某 SVG 的 `fill` 或 `stroke` 使用 `#f11`
- **THEN** 审计判定为违规并要求改用 `currentColor` 加 `lc-svg-*` 类

#### Scenario: 缺少可访问名称

- **WHEN** 某 SVG 没有 `<title>` 或 `aria-label`
- **THEN** 审计判定为违规

#### Scenario: 重复的可访问名称 id

- **WHEN** 同一讲的两张 SVG 使用相同的 `title` id
- **THEN** 审计判定为违规并指出重复的 id

#### Scenario: 深色主题

- **WHEN** 阅读器切换到深色纸张
- **THEN** 图示文字与线条跟随主题颜色，仍可辨认

### Requirement: 审计与验收

仓库 SHALL 提供零依赖审计命令 `node scripts/audit-visuals.mjs`，按课程与讲义输出可视化密度、手绘图数量、手绘图覆盖率、缺口和违规项；加 `--json` 时输出机器可读结果，存在违规或课程手绘图覆盖率低于 60% 时 MUST 以非零状态退出。审计 SHALL 在 Pages 构建前运行，并 SHALL 与全量测试、静态导出共同构成完成判定。

#### Scenario: 基线报告

- **WHEN** 在改造前运行审计
- **THEN** 报告 49 门课程、529 讲的基线数字，并分别列出手绘图与路线图数量

#### Scenario: 违规退出

- **WHEN** 存在缺图注、写死颜色、缺 `viewBox` 或重复 id 的讲义
- **THEN** 审计以非零状态退出并列出文件与原因

#### Scenario: 手绘覆盖不足退出

- **WHEN** 某门课程只有不足 60% 的讲义含手绘图
- **THEN** 审计以非零状态退出并标出该课

#### Scenario: CI 门禁

- **WHEN** 向 `main` 推送会触发 Pages 构建
- **THEN** 构建在导出前先运行审计，审计失败则停止发布

#### Scenario: 完成判定

- **WHEN** 审计归零、`node --test` 全绿、`node scripts/export.mjs` 成功
- **THEN** 本次改造完成
