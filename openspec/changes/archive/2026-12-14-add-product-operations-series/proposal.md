# Proposal

## Why

门户现有 33 门课里，和互联网岗位直接相关的只有 `product-for-engineers`（工程师视角的「做正确的事」）。运营是另一条能力主线：把一个做出来的东西送到用户手里、让它被持续使用并被衡量。转行或初入运营的人最缺的不是工具教程，而是一张能落到日常动作上的地图：指标怎么拆、用户怎么分层、内容怎么供、活动怎么设计、数据怎么读、社群怎么管。目前门户没有任何一门课覆盖这条线，用户只能从零散公众号文章里拼认知，容易只学到「拉新裂变话术」这种片段。

现在补的时机：心理学系列 change 已经把「新增课程目录 + `categories.json` 登记 + `series[]` 推导 prev/next」这套契约跑通，新增系列可以完全复用既有实现，不需要动服务端、路由和测试基线。

## What Changes

- 新增 6 门课程目录，组成「产品运营」系列，合计 56 讲（每门 9–10 讲），面向转行/初入运营（0–2 年）：
  - `product-ops-01-foundations`（9 讲）：运营全局地图与指标体系
  - `product-ops-02-user-operations`（10 讲）：用户分层、激活、留存与召回
  - `product-ops-03-content-operations`（9 讲）：内容供给、分发与内容池治理
  - `product-ops-04-activity-operations`（9 讲）：活动策划、路径、风控与复盘
  - `product-ops-05-growth-experiments`（10 讲）：数据分析、A/B 实验与增长模型
  - `product-ops-06-community-operations`（9 讲）：社群与私域运营
- 每门课包含 `MISSION.md`（Why / Success looks like / Constraints / Out of scope，含讲次结构表）、`lessons/*.html`、`reference/*.html` 与 `RESOURCES.md`，沿用 `teach` workspace 布局与 `public/content-contract.js` 的讲义片段契约。
- `courses/categories.json`：新增分组「产品与运营」（`order: 3.5`，`color: "mind"`，紧随「认知与工作」之后），把 `product-for-engineers` 从「认知与工作」移入该组；新增 `series[]` 一条「产品运营」（6 门按 01→06 排序）；`courses` 映射新增 6 条 tags 与一句话 summary。
- 内容纪律：指标口径必须给出计算式与边界；案例一律标注「真实公开案例」或「脱敏合成案例」；涉及隐私、骚扰、薅羊毛、刷量等行为给出合规红线，不写规避风控的实操；不编造数据与公司内部数字。
- 不改 `server.mjs`、`lib/*`、`public/*`、`tests/*`：分组、系列、prev/next、相关课程全部由既有 `lib/scan.mjs` 语义承担。

## Capabilities

### New Capabilities

- `product-operations-series`: 「产品运营」系列课的构成（6 门 / 56 讲）、各课主题范围与相互边界、指标与案例的严谨性守则、内容质量标准、递进与 MISSION 结构、学习成功标准、门户收录与分类登记的完整契约。

### Modified Capabilities

- 无。`course-catalog` 已规定分组、系列、prev/next 与无效引用的处理语义；本 change 只是在数据层新增分组与系列、移动一门课的组归属，不改变任何既有行为。

## Impact

- `courses/` 新增 6 个目录（6 份 `MISSION.md` + 56 个 lesson HTML + 每门 1 个 reference HTML + `RESOURCES.md`）。
- `courses/categories.json`：`groups` +1（并从「认知与工作」移除 `product-for-engineers`）、`series` +1、`courses` +6 条元数据。
- 不改 `server.mjs`、`lib/*`、`public/*`、`tests/*`；`node --test` 基线 112 用例不减少。
- `dist/` 由 `node scripts/export.mjs` 重新生成（已 gitignore）；交付期内不 push，等集成验收后由用户决定。
- 无新增依赖。
