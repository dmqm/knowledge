# Proposal

## Why

现有 4 门财富相关课程（`duan-yongping` 投资问答录、`inside-the-system` 中国经济、`wealth-of-nations` 国富论、`too-big-to-fail` 金融危机）各自聚焦一本书或一个主题，彼此没有阅读顺序，也没有覆盖个人从「建立投资认知」到「做资产配置决策」的完整链条。学习者想系统学投资理财，缺一条能按顺序走完的路线。

## What Changes

- 新增「投资理财」六门递进系列，作为独立 `series` 登记，覆盖投资入门、个人财务规划、公司分析、指数基金与资产配置、债券利率与宏观、房产投资。
- 每门课按门户既有规则用 `teach` 技能产出 `MISSION.md`、`lessons/*.html`（每讲 2500–4000 字、含内联 SVG）、`reference/`、`learning-records/`，并在 `courses/categories.json` 登记分组、标签、摘要与系列顺序。
- 系列与现有课程建立显式关联：入门课关联 `duan-yongping`，公司分析深化其「买股票就是买公司」判断链，宏观课关联 `inside-the-system` 与 `too-big-to-fail`，房产课关联 `inside-the-system` 的政府与经济视角。
- 不修改门户代码、扫描逻辑与阅读器；`course-catalog` 现有能力（分组、`series`、`tags`、`summary`、`related`）已足够承载本次变更。

## Capabilities

### New Capabilities

- `investing-course-series`: 定义「投资理财」六门系列课的构成、各课主题边界、内容质量、递进关系与门户收录要求。

### Modified Capabilities

<!-- 无：categories.json 新增数据由 course-catalog 既有需求覆盖，不改变其行为契约。 -->

## Impact

- 内容：新增 `courses/investing-foundations`、`courses/personal-finance-planning`、`courses/company-analysis`、`courses/index-funds-and-allocation`、`courses/bonds-rates-and-macro`、`courses/real-estate-investing` 六个目录。
- 配置：`courses/categories.json` 新增「投资理财」分组（`color: wealth`）、`series` 条目、六门课的 `tags` / `summary` / `related`。
- 验收：`node --test`、`node server.mjs` 冒烟、`node scripts/export.mjs` 三条命令；系列讲数、单讲字数、SVG、外链可达性统计。
- 无代码、依赖或 API 变化。
