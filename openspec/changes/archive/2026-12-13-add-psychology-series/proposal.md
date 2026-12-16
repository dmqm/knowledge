# Proposal

## Why

门户现有 33 门课里只有两门与心理学擦边：`thinking-fast-and-slow` 讲认知偏误与决策，亲密关系六课讲关系中的依恋与沟通。它们都从「用某个结论」出发，缺少一条从机制到应用的心理学主线：感知与记忆怎么工作、社会情境如何改变行为、情绪与压力如何调节、人格差异如何理解、人如何发展、异常心理与治疗是什么、习惯与成瘾如何改变。结果是用户遇到「为什么我会这样」「这段关系/这个状态要不要求助」时，门户没有可系统学习的入口。

现在补的时机：一系列 change 已经把课程内容标准（单讲 2500–4000 字、机制 + 案例 + 决策链、内联 SVG）和系列课登记方式（`series[]` 推导 prev/next）跑通，新增系列可以完全复用既有契约，不需要改服务端代码。

## What Changes

- 新增 7 门课程目录，组成「心理学」系列，合计 71 讲（每门 9–11 讲）：
  - `psychology-01-foundations`（10 讲）：普通心理学与认知过程
  - `psychology-02-social-influence`（10 讲）：社会心理学与影响力
  - `psychology-03-emotion-regulation`（11 讲）：情绪、压力与自我调节
  - `psychology-04-personality`（9 讲）：人格与个体差异
  - `psychology-05-development`（10 讲）：发展心理学（毕生）
  - `psychology-06-clinical`（11 讲）：异常心理与心理治疗
  - `psychology-07-habits`（10 讲）：习惯、成瘾与行为改变
- 每门课包含 `MISSION.md`（Why / Success looks like / Constraints / Out of scope，含讲次结构表）、`lessons/*.html`、`reference/*.html`，沿用 `teach` workspace 布局。
- `courses/categories.json` 新增：分组「心理学」（`order: 3.5`，`color: mind`，紧邻「认知与工作」之后）、`series[]` 一条「心理学」（7 门按 01→07 顺序）、`courses` 映射 7 条标签与一句话摘要。
- 内容上补齐三条既有课程没覆盖的守则：研究证据的效应量与复现争议要标注；异常心理内容不做自我诊断、必须给求助渠道；临床课与情绪课明确「课程不替代专业干预」。
- 不改服务端、路由、前端与测试基线：系列排序、prev/next、分组颜色全部由既有 `lib/scan.mjs` 语义承担。

## Capabilities

### New Capabilities

- `psychology-series`: 「心理学」系列课的构成（7 门 / 71 讲）、各课主题范围、证据与伦理边界、内容质量标准、递进与 MISSION 结构、学习成功标准、门户收录与分类登记的完整契约。

### Modified Capabilities

- 无。`course-catalog` 已规定分组、系列、prev/next 与无效引用的处理语义，本 change 只是在数据层登记新分组与系列，不改变任何既有行为。

## Impact

- `courses/` 新增 7 个目录（7 份 `MISSION.md` + 71 个 lesson HTML + 每门 1–2 个 reference HTML + `RESOURCES.md`）。
- `courses/categories.json`：`groups` +1、`series` +1、`courses` +7 条元数据。
- 不改 `server.mjs`、`lib/*`、`public/*`、`tests/*`；`node --test` 基线 112 用例不减少。
- `dist/` 由 `node scripts/export.mjs` 重新生成（已 gitignore），Pages 发布随 `main` push 生效；交付期内不 push，等集成验收后由用户决定。
- 课程页、首页分组、系列上一篇/下一篇、相关课程推导均走既有逻辑，无新增依赖。
