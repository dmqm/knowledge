# mao-selected-works-curriculum Specification

## Purpose

定义门户新增的《〈毛泽东选集〉1–5 卷精读》课程（`mao-selected-works`）的构成、五卷覆盖与版本口径、讲义结构与可视化、来源核验与批判性阅读，以及它在 `courses/categories.json` 中归入中图法 A 类新分组 `a-marxism-mao` 的登记方式，使课程能被现有目录、阅读器、审计与静态导出直接收录而不改变既有系统语义。

## Requirements

### Requirement: 课程结构与中图法 A 类登记

课程 `mao-selected-works` SHALL 拥有 `MISSION.md`、连续编号的 12 讲 `lessons/*.html`、3 份 `reference/*.html`、至少 1 篇 `learning-records/*.md`、`RESOURCES.md`、`NOTES.md` 与唯一 `cover.svg`，并 SHALL 恰好登记在 `courses/categories.json` 的新分组 `a-marxism-mao` 一次；该分组 SHALL 使用中图法 A 类的「类号 + 中文类名」、以「中图法 」开头的说明（≤30 字）、既有颜色 token 与安全的 `id`；`courses{}` 中 SHALL 提供 2–4 个短标签（每个 ≤8 字）与不超过 30 字的 summary。

#### Scenario: 目录与结构一致

- **WHEN** 校验 `courses/mao-selected-works/` 目录与 `openspec` 变更中列出的课程结构
- **THEN** `MISSION.md`、`lessons/0001`–`0012` 共 12 讲、`reference/` 3 份、`learning-records/` 至少 1 篇、`RESOURCES.md`、`NOTES.md` 与 `cover.svg` 均存在，无缺讲、无重号

#### Scenario: 目录登记通过标准审计

- **WHEN** 运行 `node scripts/audit-standard.mjs`
- **THEN** 课程在 `a-marxism-mao` 分组中恰好出现一次，分组字段、`tags`、`summary` 与课程 id 全部通过校验，且既有 11 个分组不受影响

#### Scenario: 既有课程与测试不受影响

- **WHEN** 合并前后运行 `node --test`
- **THEN** 既有测试全部通过，通过用例数不减少

### Requirement: 五卷覆盖与版本口径

课程讲义 SHALL 按人民出版社通行版本覆盖《毛泽东选集》1–5 卷：第一至第四卷（1991 年第 2 版，第一版 1951–1960 年陆续出版）与第五卷（1977 年 4 月出版，收录 1949 年 9 月至 1957 年著作，1991 年第二版不再收录）；篇名、写作时间、卷次与篇数 MUST 与已核验的公开目录一致，MUST NOT 编造原文引语、页码或未核实的统计；涉及第五卷与 1957 年后历史评价时 SHALL 注明出版背景与资料边界。

#### Scenario: 卷次与篇目准确

- **WHEN** 抽查任一讲引用的篇名、写作时间、卷次与篇数
- **THEN** 与共产党员网第一至第四卷目录页、山东科技党建第五卷目录页或中央党史和文献研究院公开文章一致，无张冠李戴

#### Scenario: 版本差异被明确指出

- **WHEN** 课程讲及第一至第四卷与第五卷的版本关系
- **THEN** 明确说明第五卷 1977 年出版、收录 1949–1957 年著作、1991 年第二版不再收录，不把五卷当作同一版次的连续出版物

### Requirement: 讲义契约、字数与可视化

每讲讲义 SHALL 为 `<!-- lc-lesson v1 -->` 语义片段，正文 2500–4000 字（`lib/scan.mjs` 的 `countUnits` 口径），SHALL 包含至少 2 个可视化块且至少 1 张手绘内联 SVG、至少 1 个带表头的表格、至少 1 个 `<details>` 自测与 1 个主源链接；SVG MUST 使用 `viewBox`、`role="img"`、可访问名称、不写死颜色且字号 ≥10；`figure` MUST 有 `figcaption`；禁止 `div`/`span`、行内样式、脚本与白名单外元素。

#### Scenario: 单讲契约与字数达标

- **WHEN** 运行 `node scripts/audit-standard.mjs --course mao-selected-works` 与 `validateLessonFragment`
- **THEN** 12 讲全部通过内容契约且字数都在 2500–4000 之间

#### Scenario: 可视化与自测达标

- **WHEN** 运行 `node scripts/audit-visuals.mjs --course mao-selected-works`
- **THEN** 无缺口、无问题；每讲至少 1 张手绘 SVG 与 1 个带表头表格，覆盖率达到 100%

### Requirement: 来源核验与批判性阅读

`RESOURCES.md` SHALL 列出课程使用的可信来源并标注实测可达状态，课程外部链接 MUST 来自已实测返回 200 的页面（共产党员网分卷页、中央党史和文献研究院文章、共产党员网原文页等），MUST NOT 凭记忆编造 URL；讲解 SHALL 区分历史语境、原著论点与后世解读，不把历史文本简化为口号，并在方法论与实际应用之间给出清晰的迁移边界。

#### Scenario: 外部链接可核验

- **WHEN** 检查课程中出现的每个外部 URL
- **THEN** 它出现在 `RESOURCES.md` 中，且在 2026-12-21 实测可达（HTTP 200）

#### Scenario: 批判性阅读要求

- **WHEN** 审阅总览讲、第五卷讲与末讲
- **THEN** 内容包含版本/出版背景说明、历史语境与当代迁移的边界，并给出可执行的阅读与笔记方法，而非结论式口号

### Requirement: 门户与静态导出兼容

新增课程 SHALL 被现有扫描器识别并按 `a-marxism-mao` 分组展示，讲义、参考页与封面 MUST 同时兼容本地服务器与 `scripts/export.mjs` 生成的静态站；新增内容 MUST NOT 要求修改 `server.mjs`、`lib/*`、`public/*` 或 `tests/*` 的既有行为。

#### Scenario: 审计与静态导出通过

- **WHEN** 运行 `npm run audit`、`node --test` 与 `node scripts/export.mjs`
- **THEN** 三项审计与全量测试全部通过，静态导出退出码为 0，`api/courses.json` 中 `mao-selected-works` 归属新建的 `a-marxism-mao` 分组
