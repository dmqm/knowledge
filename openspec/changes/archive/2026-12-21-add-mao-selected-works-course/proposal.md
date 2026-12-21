# Proposal

## Why

门户目前有 11 个按中图法组织的课程组，覆盖哲学、社会、经济、文学、艺术、健康、计算机等门类，但没有中图法 A 类（马克思主义、列宁主义、毛泽东思想、邓小平理论）的课程。用户明确提出要系统学习《毛泽东选集》1–5 卷，需要一门按五卷顺序推进、能读懂原文与历史语境、也能提炼可迁移方法的精读课。

现在做的时机：课程目录、`lesson-content` 片段契约、`lesson-visuals` 可视化审计、`course-covers` 封面审计与静态导出都已稳定；新增课程只需在内容与 `courses/categories.json` 元数据层落地，不需要改动服务端、路由、前端或依赖。

## What Changes

- 新增一门精读课程 `mao-selected-works`《〈毛泽东选集〉1–5 卷精读》，归入新建的中图法 A 类分组 `a-marxism-mao`（`A 马克思主义与毛泽东思想`，中图法 A4）：
  - 12 讲正文：五卷总览与读法；第一卷（阶级分析与农民运动、红色政权与武装割据、实践论与矛盾论）；第二卷（统一战线与持久战、新民主主义理论）；第三卷（整风与文风、延安群众观与文化政治）；第四卷（解放战争战略与土地改革、党委会工作方法与建国准备）；第五卷（建国初期与社会主义改造、论十大关系与人民内部矛盾）；末讲讲贯穿五卷的方法论与批判性阅读。
  - 3 份速查：核心概念术语表、五卷篇目地图、阅读路线与笔记模板。
  - 课程资产：`MISSION.md`、`NOTES.md`、`RESOURCES.md`、`learning-records/0001-workspace-setup.md`、`learning-records/0002-course-built.md`、`cover.svg`。
- `courses/categories.json`：新增 `a-marxism-mao` 分组并登记 `mao-selected-works`；`courses{}` 增加 `tags` 与 `summary`。
- 讲义以人民出版社通行版本与公开目录为据；每讲包含内联 SVG 机制图、表格、`<details>` 自测与可核验来源链接，兼顾历史语境、文本结构与批判性阅读，不做口号式复述。
- 不改 `server.mjs`、`lib/*`、`public/*`、`tests/*`、`scripts/*`；零新增依赖。

## Capabilities

### New Capabilities

- `mao-selected-works-curriculum`: 《毛泽东选集》1–5 卷精读课程的构成（12 讲 + 3 份速查）、五卷覆盖与版本口径、讲义结构与可视化约束、来源核验与批判性阅读要求、元数据登记与中图法 A 类分组。

### Modified Capabilities

- 无。既有 `course-catalog`、`course-groups`、`lesson-content`、`lesson-visuals` 与 `course-covers` 的规则全部复用，不改变其语义；新分组只使用既有分组字段契约。

## Impact

- `courses/mao-selected-works/` 新课程目录（12 讲 + 3 份速查 + MISSION/RESOURCES/NOTES/learning-records/cover）。
- `courses/categories.json`：新增 1 个分组、登记 1 门课程、追加 1 条 `courses{}` 元数据。
- 不改服务端、前端、测试与依赖；`npm run audit`、`node --test` 与 `node scripts/export.mjs` 必须通过。
