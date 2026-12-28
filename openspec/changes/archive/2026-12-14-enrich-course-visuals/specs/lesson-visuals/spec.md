# Spec Delta

## Purpose

定义讲义的可视化密度与图形表达标准，让每一讲都用图和表辅助解释机制、判断与取舍，并可用零依赖脚本稳定验收。

## ADDED Requirements

### Requirement: 每讲可视化基线

每讲 SHALL 至少包含 2 个可视化块；可视化块指带图注的内联 SVG 或带表头的对照表，其中至少 1 个 MUST 为内联 SVG。可视化块 SHALL 紧邻它所解释的段落或机制，不得全部堆在文末充当装饰。

#### Scenario: 单图且无表

- **WHEN** 某讲只有 1 张内联 SVG 且没有表格或结构化卡片
- **THEN** 审计将其标记为缺口，改造后至少补 1 个解释机制的可视化块

#### Scenario: 达标讲义

- **WHEN** 某讲含 1 张带图注的 SVG 和 1 张带表头的对照表
- **THEN** 该讲满足可视化基线

#### Scenario: 图随文走

- **WHEN** 某讲用一节解释一个机制
- **THEN** 对应图示出现在该节机制说明附近，而不是只在全文结尾出现

### Requirement: 课程覆盖

每门课程 SHALL 至少有 1 讲包含 2 张及以上内联 SVG。改造 SHALL 优先覆盖该课可视化密度最低的讲义，不得只改首讲或末讲。

#### Scenario: 低密度课程补齐

- **WHEN** 某门课程有 10 讲且每讲只有 1 张 SVG
- **THEN** 改造后至少 1 讲拥有 2 张以上 SVG

#### Scenario: 高密度课程加深

- **WHEN** 某门课程已有多讲含 2 张以上 SVG
- **THEN** 仍至少新增 1 张解释核心机制的深度图，而不是只做重复性配图

### Requirement: 图形语法

新增图示 SHALL 从六类语法中选择：机制流程、判断链或决策树、对比矩阵、时间线或因果链、数量关系、分层结构。图示 MUST 解释一个具体机制、判断或取舍；数量图 MUST 使用讲义中已出现的数字，或明确标注为示意值，不得编造数据。

#### Scenario: 机制图

- **WHEN** 某段解释「输入经过哪些环节变成输出」
- **THEN** 图示使用方框、箭头和环节标签呈现完整链路

#### Scenario: 数量图

- **WHEN** 图示展示比例、趋势或区间
- **THEN** 坐标、单位或基准值至少出现一项，并注明数据来源或「示意」

#### Scenario: 不编造数据

- **WHEN** 讲义正文没有某个数字
- **THEN** 新增图示不得凭空生成该数字

### Requirement: 图注读法

每个新增 figure SHALL 带 `figcaption`，按顺序说明：图在讲什么、应该怎么读、得出的结论或常见误读；图注 MUST 使用正文语言，不得只写「示意图」。

#### Scenario: 图注完整

- **WHEN** 新增一张对比矩阵图
- **THEN** 图注说明对比的两个维度、如何判断落点和最容易被误读的一格

#### Scenario: 图注缺失

- **WHEN** figure 没有 `figcaption`
- **THEN** 审计报告该讲图注缺失并判定不通过

### Requirement: 主题与可访问性

内联 SVG MUST 使用 `currentColor` 与现有 `lc-svg-*` 词汇着色，MUST NOT 在 `fill`、`stroke`、`stop-color` 等属性中写死十六进制、`rgb()` 或 `hsl()` 颜色；SVG MUST 带 `viewBox`、`role="img"` 与可读的 `<title>`，新增图示标签 MUST 不小于 11，既有图示不得小于 8（8–10 记为提示），且 MUST NOT 依赖外部图片、字体或样式表。

#### Scenario: 写死颜色

- **WHEN** 某 SVG 的 `fill` 或 `stroke` 使用 `#f11`
- **THEN** 审计判定为违规并要求改用 `currentColor` 加 `lc-svg-*` 类

#### Scenario: 缺少可访问名称

- **WHEN** 某 SVG 没有 `<title>` 或 `aria-label`
- **THEN** 审计判定为违规

#### Scenario: 深色主题

- **WHEN** 阅读器切换到深色纸张
- **THEN** 图示文字与线条跟随主题颜色，仍可辨认

### Requirement: 内容保真

可视化改造 SHALL NOT 删除或压缩原有正文；改造后正文字量 MUST 不低于改造前的 98%，MUST 原样保留 `{{...}}` 占位符与相对链接，且不得新增无法查证的引用或数据。

#### Scenario: 占位符保留

- **WHEN** 原文含 `段永平` 占位符
- **THEN** 改造后该占位符原样存在

#### Scenario: 字量守恒

- **WHEN** 某讲改造后正文字量低于改造前的 98%
- **THEN** 改造判定失败，必须恢复正文

### Requirement: 审计与验收

仓库 SHALL 提供零依赖审计命令 `node scripts/audit-visuals.mjs`，按课程与讲义输出可视化密度、缺口和违规项；加 `--json` 时输出机器可读结果，存在违规时 MUST 以非零状态退出。审计结果 SHALL 作为改造验收依据，并与全量测试、静态导出共同构成完成判定。

#### Scenario: 基线报告

- **WHEN** 在改造前运行审计
- **THEN** 报告 46 门课程、497 讲及 234 个单图无表缺口的基线数字

#### Scenario: 违规退出

- **WHEN** 存在缺图注、写死颜色或缺 `viewBox` 的讲义
- **THEN** 审计以非零状态退出并列出文件与原因

#### Scenario: 完成判定

- **WHEN** 审计归零、`node --test` 全绿、`node scripts/export.mjs` 成功
- **THEN** 本次可视化改造完成
