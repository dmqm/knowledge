# investing-course-series Specification

## Purpose

为 knowledge 门户定义「投资理财」六门系列课的内容边界、讲数、质量与成功标准，让一条从投资认知到个人财务、公司分析、资产配置、宏观与房产的完整学习路线可以被稳定验收与长期维护。

## Requirements

### Requirement: 系列课程构成

「投资理财」系列 SHALL 由 6 门课程组成，课程目录与讲数固定为：`investing-foundations`（12 讲）、`personal-finance-planning`（12 讲）、`company-analysis`（14 讲）、`index-funds-and-allocation`（12 讲）、`bonds-rates-and-macro`（12 讲）、`real-estate-investing`（10 讲），合计 72 讲。

#### Scenario: 系列课程完整存在

- **WHEN** 门户扫描 `courses/` 目录
- **THEN** 6 门课程目录均被识别，且每门课程的 `lessons/*.html` 数量与规定讲数一致

#### Scenario: 单门课程讲数下限

- **WHEN** 校验任意一门课程的讲数
- **THEN** 该课程讲数不少于 10 讲

### Requirement: 各课程主题范围

每门课程 SHALL 覆盖其指定主题范围，课程之间不得互相替代主题；同一主题只在最贴近的一门课中展开，其他课程只做必要引用。

#### Scenario: 投资入门课主题覆盖

- **WHEN** 检查 `investing-foundations` 的讲次主题
- **THEN** 覆盖通胀与购买力、现金/债券/股票/房产/商品等资产类别全景、风险与收益的关系、复利与时间、分散化与相关性、能力圈、常见投资骗局与心理陷阱、风险承受能力评估

#### Scenario: 个人财务规划课主题覆盖

- **WHEN** 检查 `personal-finance-planning` 的讲次主题
- **THEN** 覆盖记账与现金流、应急基金、负债管理（房贷/消费贷/信用卡）、保险配置（医保/重疾/寿险/意外）、养老金与社保、生命周期理财、夫妻与家庭财务、个人所得税与常见税费

#### Scenario: 公司分析课主题覆盖

- **WHEN** 检查 `company-analysis` 的讲次主题
- **THEN** 覆盖三张财务报表、盈利质量与现金流、ROE 拆解、商业模式与护城河、管理层与公司治理、相对估值与现金流折现、安全边际、常见财务造假识别、把结论写成可复核的投资备忘录

#### Scenario: 指数基金与资产配置课主题覆盖

- **WHEN** 检查 `index-funds-and-allocation` 的讲次主题
- **THEN** 覆盖指数编制与宽基/行业指数、ETF 与场外基金、费用与跟踪误差、定投与分批买入、股债比例与风险预算、再平衡、税务与交易成本、基金筛选方法、常见配置误区

#### Scenario: 债券利率与宏观课主题覆盖

- **WHEN** 检查 `bonds-rates-and-macro` 的讲次主题
- **THEN** 覆盖债券定价与久期、信用风险与评级、收益率曲线、利率与通胀、央行与货币政策、经济周期与资产轮动、汇率与跨境资本流动、金融危机传导机制、宏观信息在个人决策中的正确用法

#### Scenario: 房产投资课主题覆盖

- **WHEN** 检查 `real-estate-investing` 的讲次主题
- **THEN** 覆盖自住与投资的区别、租售比与现金流测算、按揭与杠杆风险、人口/土地/信贷对房价的影响、交易流程与税费、政策与限购限贷、REITs 等替代工具、中国楼市的特殊性

### Requirement: 与现有课程的衔接

系列 SHALL 通过 `related` 与既有财富课程建立显式关联，且内容 SHALL NOT 复述既有课程已讲过的书目脉络。

#### Scenario: 入门课衔接投资问答录

- **WHEN** 检查 `courses/categories.json` 中 `investing-foundations` 的元数据
- **THEN** `related` 包含 `duan-yongping`，且该课在正文中引用其「买股票就是买公司」与能力圈概念而不重复其问答录结构

#### Scenario: 宏观课衔接经济与危机课程

- **WHEN** 检查 `bonds-rates-and-macro` 的元数据
- **THEN** `related` 包含 `inside-the-system` 与 `too-big-to-fail`，课程从利率与周期角度引用两课的政府参与经济与危机传导内容

#### Scenario: 房产课衔接政府与经济视角

- **WHEN** 检查 `real-estate-investing` 的元数据
- **THEN** `related` 包含 `inside-the-system`，课程在政策与土地财政部分引用该课的框架

### Requirement: 内容质量标准

每讲正文 SHALL 为 2500–4000 字简体中文，按「机制 + 真实案例 + 决策链」组织，每讲 SHALL 至少包含一个内联 SVG 示意图且不写死颜色，外部资源链接 SHALL 逐条核实可达。

#### Scenario: 单讲字数与结构

- **WHEN** 检查任意一讲正文
- **THEN** 正文字数落在 2500–4000 字之间，且可识别出机制说明、真实案例、决策链三个部分

#### Scenario: 示意图要求

- **WHEN** 检查任意一讲页面
- **THEN** 至少存在一个内联 SVG 示意图，且 SVG 不包含硬编码的颜色值

#### Scenario: 外部链接核实

- **WHEN** 检查任意一讲中的外部资源 URL
- **THEN** 每个 URL 均有可达性核实记录，不存在凭记忆编造的链接

### Requirement: 投资内容边界与风险提示

课程内容 SHALL NOT 提供个股买卖建议、目标价、收益承诺或「稳赚」话术；引用数据 SHALL 标注统计口径与时点，涉及税率、社保、楼市政策等法规表述 SHALL 标注核实日期。

#### Scenario: 不构成投资建议

- **WHEN** 检查任意一讲涉及具体证券或房产标的的内容
- **THEN** 该讲只提供分析框架与判据，不给买卖建议或收益承诺，并明确课程不构成投资建议

#### Scenario: 数据与法规标注

- **WHEN** 某讲引用市场数据、税率或政策条款
- **THEN** 该处标注数据来源、统计时点与核实日期，无法核实的数字不写入正文

### Requirement: 课程递进与 MISSION

系列内部 6 门课 SHALL 按由浅到深排列，每门课内部讲次 SHALL 按由浅到深排序；每门课 SHALL 包含 `MISSION.md`，含 Why、Success looks like、Constraints、Out of scope 四个部分。

#### Scenario: 课程与讲次排序

- **WHEN** 检查系列课程列表与单门课讲次列表
- **THEN** 课程顺序从认知地基逐步走向具体资产与宏观判断，讲次编号体现同一递进方向

#### Scenario: MISSION 结构完整

- **WHEN** 检查任意一门课的 `MISSION.md`
- **THEN** 文件包含 Why、Success looks like、Constraints、Out of scope 四个部分，且内容与该课程主题一致

### Requirement: 学习成功标准

完成系列后，学习者 SHALL 能够：测算复利与实际收益并评估自身风险承受能力；写出包含应急金、保险、负债与养老的个人财务方案；读三张报表并用至少两种方法给公司估值；构建并再平衡指数基金组合；解释利率变化对债券、股票与房产价格的影响；用现金流与杠杆测算判断一处房产是否值得投资。

#### Scenario: 财务规划产出

- **WHEN** 学习者完成 `personal-finance-planning`
- **THEN** 能产出包含应急金目标、保险清单、负债优先级与养老储蓄计划的书面方案

#### Scenario: 公司估值产出

- **WHEN** 学习者完成 `company-analysis`
- **THEN** 能对一家公开公司写出含关键假设、估值区间与证伪条件的投资备忘录

#### Scenario: 组合构建产出

- **WHEN** 学习者完成 `index-funds-and-allocation`
- **THEN** 能给出符合自身风险预算的股债比例、基金清单与再平衡规则

#### Scenario: 宏观与房产判断

- **WHEN** 学习者完成 `bonds-rates-and-macro` 与 `real-estate-investing`
- **THEN** 能解释一次利率变化通过哪些渠道影响资产价格，并对一处房产写出租售比、按揭现金流与最坏情形测算

### Requirement: 门户收录与分类

6 门课程目录 SHALL 位于 `courses/` 下并被门户自动收录；`courses/categories.json` SHALL 新增「投资理财」分组登记全部 6 门课程，并新增同名 `series` 条目固化阅读顺序。

#### Scenario: 门户自动收录

- **WHEN** 启动门户服务
- **THEN** 6 门课程出现在「投资理财」分组中，且各自可打开 MISSION 与讲次

#### Scenario: 分类与系列登记

- **WHEN** 检查 `courses/categories.json`
- **THEN** 存在「投资理财」分组与同名 `series`，二者 `courses` 数组均包含全部 6 个课程 slug 且顺序一致

#### Scenario: 系列相邻导航

- **WHEN** 打开系列中任意一门非首尾课程
- **THEN** 页面显示按 `series` 顺序推导的上一门与下一门课程链接
