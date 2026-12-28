# Proposal

## Why

497 讲虽然全部至少有一张 SVG，但 451 讲只有一张，234 讲连表格也没有；现有图大多是结尾总结，关键机制、判断顺序和取舍关系仍主要靠长段落解释。用户常在手机阅读，单图加长文更难在脑中搭出结构，需要把「多一张能解释机制的图」变成可验收的课程级标准。

## What Changes

- 新增 `lesson-visuals` 能力：定义每讲可视化基线（至少 2 个可视化块，其中至少 1 个内联 SVG）、六类图形语法、放置位置、图注写法、可访问性与移动端约束。
- 为 234 个「只有 1 张 SVG 且没有表格」的讲义各补至少 1 张机制图；每门课程至少 2 讲达到 2 张以上 SVG，至少 1 讲达到 3 张。
- 新增零依赖审计脚本 `scripts/audit-visuals.mjs`：按课程/讲义统计可视化密度、图注缺失、写死颜色、缺少 `viewBox`/`title` 等问题，并输出可复现的基线报告。
- 修复审计发现的写死颜色与不可主题化 SVG；统一使用 `currentColor` 与现有 `lc-svg-*` 词汇，不扩展内容契约白名单。
- 按 9 个主题批次改造 46 门课程，批次内逐课验收，避免「一次性大改、无法定位回归」。

## Capabilities

### New Capabilities
- `lesson-visuals`: 讲义可视化密度、图形类型、放置、图注、可访问性与审计标准，覆盖全部课程。

### Modified Capabilities

（无。本次不改变阅读器 API、课程目录或内容格式契约，只改变讲义内容与可视化验收标准。）

## Impact

- `courses/*/lessons/*.html`：约 280 张新增/升级图示，涉及 46 门课程。
- `scripts/audit-visuals.mjs`、`tests/audit-visuals.test.mjs`：新增审计工具与测试。
- `public/styles.css`：仅为图表/表格补充移动端可读性样式，不新增角色类。
- 不新增第三方依赖；不改 `server.mjs`、导出流程、`content-contract.js` 白名单或课程元数据格式。
