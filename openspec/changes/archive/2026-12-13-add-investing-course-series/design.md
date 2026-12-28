# Design

## Context

门户按 `courses/<id>/` 自动收录课程，内容由 `teach` 技能产出：`MISSION.md`、`lessons/*.html`（新格式为 `<!-- lc-lesson v1 -->` 语义片断）、`reference/`、`learning-records/`、`RESOURCES.md`。`courses/categories.json` 是分组、标签、摘要、`series` 与 `related` 的唯一入口，`lib/scan.mjs` 按 `series` 顺序推导 `prev`/`next`，分组按 `order` 稳定排序（同值按声明顺序）。现有 `skincare`、`fitness` 等近期课程均为新格式片断、10 讲左右。本变更只加内容与目录元数据，不动代码。

## Goals / Non-Goals

**Goals:**

- 产出 6 门课程目录、共 72 讲，全部为新格式片断并符合 `lesson-content` 契约。
- 在 `categories.json` 登记「投资理财」分组、同名 `series` 与 6 门课的 `tags` / `summary` / `related`。
- 与 `duan-yongping`、`inside-the-system`、`too-big-to-fail` 建立显式关联且不重复其内容。
- 每条验收都有可执行命令：讲数、字数、SVG、外链、`node --test`、导出。

**Non-Goals:**

- 不修改门户代码、扫描逻辑、阅读器、`lesson-content` 契约。
- 不覆盖期权期货等衍生品策略、加密货币、海外资产与税务筹划；不提供个股建议与收益承诺。
- 不追求实时行情数据，引用数据只取可核实的公开来源并标注时点。

## Decisions

- **独立分组而非并入「财富与社会」**：新增「投资理财」分组（`order: 2`，`color: wealth`），声明位置紧跟「财富与社会」。理由：6 门课会让原分组膨胀到 8 门，且与「看懂政府与经济」的定位混淆。备选：并入现有分组，被否。
- **课程顺序按决策链排**：`investing-foundations` → `personal-finance-planning` → `company-analysis` → `index-funds-and-allocation` → `bonds-rates-and-macro` → `real-estate-investing`。理由：先建立风险/复利/资产类别语言，再用个人财务约束定边界，然后学单项资产（公司），再学组合（指数与配置），最后用宏观与房产两个大类资产收尾。备选：宏观前置，被否——没有资产基础时宏观容易退化成择时话术。
- **讲数配比 12/12/14/12/12/10**：公司分析需要财报、估值、造假识别，给 14 讲；房产课聚焦判断框架，10 讲足够。每门不低于 10 讲，满足系列 spec。
- **课程间只做引用，不重复**：`duan-yongping` 讲「买股票就是买公司」的判断顺序，`company-analysis` 只补财报与估值工具；`too-big-to-fail` 讲危机叙事，宏观课只讲利率与传导机制。重复内容会稀释系列价值，也让后续维护出现两处真相。
- **元数据登记集中在最后一批**：6 门课全部通过内容自检后一次性写 `categories.json`，避免半成品课程出现在首页。`series.courses` 与分组 `courses` 数组保持同一顺序。
- **内容来源纪律**：税率、社保、限购限贷等以官方文件为准并标注核实日期；市场统计注明口径与时点；无法核实的数字不写入。每门课维护 `RESOURCES.md` 外链清单，交付前逐条验证可达。

## Risks / Trade-offs

- [金融数据与政策时效性强，半年后可能过时] → 关键数字标注来源与核实日期；`learning-records/` 记录复核时间，后续可批量刷新。
- [72 讲体量大，一次性交付质量下滑] → 分三批（每批 2 门）生产，每批完成讲数/字数/SVG/外链自检后再进入下一批。
- [与既有财富课程主题重叠] → spec 已按课程划定主题边界，tasks 中安排一次跨课程去重检查。
- [合规风险：被读成投资建议] → 每门课 MISSION 的 Out of scope 与每讲提示语统一声明「教育信息，不构成投资建议」，正文不出现买卖建议与目标价。
- [新格式片断校验失败导致导出中断] → 每批交付前跑导出，失败即修，不把坏讲次留到最后。
