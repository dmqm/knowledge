# Tasks

## 1. 准备与基线

- [x] 1.1 确认 `teach` 技能可用：用 `skill` 工具加载 `teach`，确认能拿到完整操作流程。验证：`teach` 技能内容可读，步骤可执行
- [x] 1.2 记录门户基线：在仓库根运行 `node --test`，再启动 `node server.mjs` 冒烟后停止。验证：测试退出码 0，首页与现有课程可访问
- [x] 1.3 准备内容核验命令：统计每门课 `lessons/*.html` 数量、单讲 `countUnits` 字数、内联 SVG 数量与硬编码颜色、外链清单。验证：在 `courses/skincare` 上试跑，讲数与已知 10 讲一致
- [x] 1.4 确定新格式片断模板：从近期课程复制 `<!-- lc-lesson v1 -->` 片断结构与 `lc-lede` 用法，确认 `lesson-content` 白名单字段。验证：模板文件通过现有校验逻辑

## 2. 第一批：投资入门与个人财务规划

- [x] 2.1 课程 1 MISSION：在 `courses/investing-foundations/` 用 `teach` 建立 `MISSION.md`（Why / Success looks like / Constraints / Out of scope），Out of scope 写明不荐股、不承诺收益。验证：四部分齐全，与 spec 主题范围一致
- [x] 2.2 课程 1 讲次：生成 12 讲，覆盖通胀与购买力、资产类别全景、风险与收益、复利、分散化与相关性、能力圈、常见骗局、风险承受能力评估。验证：`lessons/` 下 12 个 HTML，逐讲自检 2500–4000 字、≥1 内联 SVG 且无硬编码颜色、外链可达
- [x] 2.3 课程 2：在 `courses/personal-finance-planning/` 建立 MISSION 并生成 12 讲，覆盖记账与现金流、应急基金、负债管理、保险配置、养老金与社保、生命周期理财、家庭财务、个人所得税。验证：`lessons/` 下 12 个 HTML，自检全部通过，税率与社保表述标注核实日期
- [x] 2.4 第一批验收：启动门户确认两门课出现在列表并可打开，各抽查 2 讲通读。验证：页面正常，无事实性错误、无收益承诺、无排版问题

## 3. 第二批：公司分析与指数配置

- [x] 3.1 课程 3 MISSION：在 `courses/company-analysis/MISSION.md` 写明与 `duan-yongping` 的分工：本课只补财报、估值与造假识别，不重复问答录结构。验证：MISSION 四部分齐全且边界表述与该课一致
- [x] 3.2 课程 3 讲次：生成 14 讲，覆盖三张报表、盈利质量与现金流、ROE 拆解、护城河、管理层与治理、相对估值与 DCF、安全边际、财务造假、投资备忘录。验证：14 个 HTML，自检字数/SVG/外链全部通过，估值示例假设写明来源
- [x] 3.3 课程 4：在 `courses/index-funds-and-allocation/` 建立 MISSION 并生成 12 讲，覆盖指数编制、ETF 与场外基金、费用与跟踪误差、定投、股债比例、再平衡、税费与交易成本、基金筛选、配置误区。验证：12 个 HTML，自检全部通过，费用与税率为带日期的实际数值或明确区间
- [x] 3.4 第二批验收：门户冒烟；抽查公司分析的估值讲与配置课的再平衡讲，确认练习可执行。验证：每讲至少一个可执行练习，抽查通过

## 4. 第三批：宏观利率与房产

- [x] 4.1 课程 5 MISSION：在 `courses/bonds-rates-and-macro/MISSION.md` 写明与 `inside-the-system`、`too-big-to-fail` 的接口：只讲利率、通胀与周期机制，不重述危机叙事与政府财政框架。验证：MISSION 四部分齐全
- [x] 4.2 课程 5 讲次：生成 12 讲，覆盖债券定价与久期、信用与评级、收益率曲线、利率与通胀、央行与货币政策、经济周期与资产轮动、汇率与资本流动、危机传导、宏观信息的正确用法。验证：12 个 HTML，自检全部通过，利率与统计数据标注来源与时点
- [x] 4.3 课程 6：在 `courses/real-estate-investing/` 建立 MISSION 并生成 10 讲，覆盖自住与投资、租售比与现金流、按揭与杠杆、人口/土地/信贷、交易流程与税费、政策与限购限贷、REITs、中国楼市特殊性。验证：10 个 HTML，自检全部通过，按揭利率与税费以官方口径标注核实日期
- [x] 4.4 第三批验收：门户冒烟；抽查租售比测算讲与利率传导讲。验证：测算示例可复算，政策表述与现行官方文件一致

## 5. 集成与全量验收

- [x] 5.1 分类登记：在 `courses/categories.json` 新增「投资理财」分组（`order: 2`、`color: wealth`，紧跟「财富与社会」）与同名 `series`，登记 6 个 slug 的顺序，补 `tags` / `summary` / `related`（`investing-foundations` → `duan-yongping`，`bonds-rates-and-macro` → `inside-the-system`、`too-big-to-fail`，`real-estate-investing` → `inside-the-system`）。验证：JSON 可解析，首页显示该分组且 6 门课按序出现，系列内 prev/next 正确
- [x] 5.2 跨课去重与衔接检查：检索「买股票就是买公司」「能力圈」「2008」「土地财政」等关键词，确认只在指定课程展开，其余课程仅引用。验证：重复展开的段落为零，引用处指向既有课程
- [x] 5.3 全量质量审计：对 72 讲运行讲数 / 字数 / SVG / 硬编码颜色 / 外链统计。验证：每讲 2500–4000 字、每讲 ≥1 个无硬编码颜色的 SVG、外链清单无失效链接
- [x] 5.4 合规与时效审读：全文检索"稳赚""必涨""目标价""推荐买入"等表述，核对税率、社保、限购政策的核实日期。验证：无荐股与收益承诺，法规类表述均带日期且与现行文件一致
- [x] 5.5 门户回归：运行 `node --test`、`node server.mjs` 冒烟、`node scripts/export.mjs`。验证：三条命令退出码均为 0，静态包内 6 门课内容完整

## Workflow follow-up

- 全部任务完成后运行 `openspec validate add-investing-course-series --strict`，通过后执行 `openspec archive add-investing-course-series` 归档 change。
- 提交 6 个课程目录与 `courses/categories.json`；push 后由 Pages CI 自动发布静态版。
