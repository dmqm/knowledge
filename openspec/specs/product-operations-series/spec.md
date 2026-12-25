# product-operations-series Specification

## Purpose

为 knowledge 门户定义「产品运营」六门系列课的内容边界、讲数、指标与案例守则及合规底线，使一条从运营全局到用户、内容、活动、数据与社群的可执行运营主线能被稳定验收与长期维护。

## Requirements

### Requirement: 系列课程构成

「产品运营」系列 SHALL 由 6 门课程组成，课程目录与讲数固定为：`product-ops-01-foundations`（9 讲）、`product-ops-02-user-operations`（10 讲）、`product-ops-03-content-operations`（9 讲）、`product-ops-04-activity-operations`（9 讲）、`product-ops-05-growth-experiments`（10 讲）、`product-ops-06-community-operations`（9 讲），合计 56 讲。

#### Scenario: 系列课程完整存在

- **WHEN** 门户扫描 `courses/` 目录
- **THEN** 6 门课程目录均被识别，且每门课程的 `lessons/*.html` 数量与规定讲数一致

#### Scenario: 讲数下限与编号连续

- **WHEN** 校验任意一门课程的讲数
- **THEN** 该课程讲数不少于 9 讲，且各讲编号从 0001 起连续无空号

### Requirement: 各课程主题范围

每门课程 SHALL 覆盖其指定主题范围，课程之间不得互相替代主题。

#### Scenario: 运营全局与指标课主题覆盖

- **WHEN** 检查 `product-ops-01-foundations` 的讲次主题
- **THEN** 覆盖运营的职责边界与常见误解、运营模块地图与协作关系、北极星指标与指标树、AARRR 漏斗及其局限、留存与生命周期口径、指标口径与埋点基础、运营方案的标准结构、与产品市场客服的协作边界、接手一个运营模块的 30 天计划

#### Scenario: 用户运营课主题覆盖

- **WHEN** 检查 `product-ops-02-user-operations` 的讲次主题
- **THEN** 覆盖用户分层与 RFM、新用户激活与 onboarding 路径、留存干预与习惯成型、流失预警与召回、用户旅程与触点管理、用户访谈与需求洞察、激励体系设计（积分等级权益）、高价值用户与 KOC 维护、用户触达的合规边界、用户运营周报与复盘写法

#### Scenario: 内容运营课主题覆盖

- **WHEN** 检查 `product-ops-03-content-operations` 的讲次主题
- **THEN** 覆盖内容运营的目标（供给、匹配、消费）、选题机制与选题库、UGC/PGC/PUGC 生产机制、内容质量与审核标准、分发与推荐的基础逻辑、内容消费指标（曝光点击读完互动）、内容矩阵与栏目化、内容冷启动、内容池治理与复盘

#### Scenario: 活动运营课主题覆盖

- **WHEN** 检查 `product-ops-04-activity-operations` 的讲次主题
- **THEN** 覆盖活动运营的本质与适用场景、活动目标与形式选择、活动策划结构（目标人群机制路径预算风控）、激励设计（优惠券抽奖任务）、活动路径与转化漏斗、预热引爆与收尾、活动风控与反作弊红线、活动复盘与 SOP 沉淀、一个完整活动的案例拆解

#### Scenario: 数据与增长实验课主题覆盖

- **WHEN** 检查 `product-ops-05-growth-experiments` 的讲次主题
- **THEN** 覆盖运营的数据素养与口径对齐、对比分群漏斗留存四类基本分析、假设驱动与实验设计、样本量与显著性的直觉、实验结果误读（新奇效应、多重比较、辛普森悖论）、AARRR 与增长循环、渠道 ROI 与 CAC/LTV、增长实验的运营实践与实验台账、看板与报表搭建、用数据汇报与推动决策

#### Scenario: 社群与私域课主题覆盖

- **WHEN** 检查 `product-ops-06-community-operations` 的讲次主题
- **THEN** 覆盖社群的目标与类型、冷启动与种子用户、规则角色与治理、社群内容与活动节奏、私域流量池的载体选择（企微公众号小程序）、私域用户旅程与分层触达、转化的时机与合规话术、社群与私域的数据度量、社群规模化与外包管理

### Requirement: 与既有课程的内容边界

新系列 SHALL NOT 重复 `product-for-engineers` 的「判断该不该做」主线，也 SHALL NOT 展开市场需求发现与产品方案设计；交叉主题只从运营执行与度量角度切入并回链该课程。

#### Scenario: 不做产品方向判断

- **WHEN** 检查任意一门课中涉及需求或功能选择的段落
- **THEN** 该段落只讨论上线后的运营动作与衡量方式，不重讲机会评估、验证与 MVP 方法论，并链接到 `product-for-engineers`

#### Scenario: 与数据类课程区分

- **WHEN** 检查 `product-ops-05-growth-experiments` 的统计方法讲次
- **THEN** 该讲面向运营读者的实验决策直觉，不展开统计学推导与算法实现

### Requirement: 指标与案例严谨性

课程 SHALL 给出每个关键指标的计算式或口径边界；引用案例 SHALL 标注「公开案例」或「脱敏合成案例」；SHALL NOT 编造公司内部数据、增长结果或来源不明的研究数字。

#### Scenario: 指标口径可复算

- **WHEN** 检查任意一讲中的指标定义（如留存率、转化率、LTV、CAC）
- **THEN** 正文给出分子分母或计算式，并说明常见误用

#### Scenario: 案例来源标注

- **WHEN** 检查任意一讲中的案例叙述
- **THEN** 该案例标注为公开案例并给出来源链接，或标注为脱敏合成案例

### Requirement: 合规与伦理底线

课程 SHALL NOT 提供绕过平台风控、刷量刷单、批量骚扰用户、规避隐私法规的实操；涉及灰色手段时 SHALL 说明风险与法律后果并给出合规替代方案。

#### Scenario: 反作弊内容边界

- **WHEN** 检查 `product-ops-04-activity-operations` 的风控讲次
- **THEN** 正文讲识别与防范薅羊毛、刷单，不提供具体绕过风控的操作步骤

#### Scenario: 用户触达合规

- **WHEN** 检查 `product-ops-02-user-operations` 与 `product-ops-06-community-operations` 的触达与转化讲次
- **THEN** 正文说明个人信息保护、退订与骚扰边界，并给出合规做法

### Requirement: 内容质量标准

每讲正文 SHALL 为 2500–4000 字简体中文，按「机制 + 真实案例 + 决策链」组织；每讲 SHALL 至少包含一个内联 SVG 示意图且不写死颜色；不得使用 `<style>`、`<script>`、`style=` 或 `on*` 内联事件；外部链接 SHALL 逐条核实可达。

#### Scenario: 单讲字数与结构

- **WHEN** 检查任意一讲正文
- **THEN** 正文字数落在 2500–4000 字之间，且可识别出机制说明、真实案例、决策链三个部分

#### Scenario: 页面片段合规

- **WHEN** 检查任意一讲 HTML
- **THEN** 不含 `<style>`、`<script>`、`style=` 属性与 `on*` 事件属性，SVG 使用 `currentColor` 且无硬编码颜色值

#### Scenario: 外部链接核实

- **WHEN** 检查任意一讲中的外部资源 URL
- **THEN** 每个 URL 均有可达性核实记录，不存在凭记忆编造的链接

### Requirement: 课程递进与 MISSION

系列内部 6 门课 SHALL 按由全局到专项排列（01 全局与指标 → 02 用户 → 03 内容 → 04 活动 → 05 数据与增长 → 06 社群与私域）；每门课 SHALL 包含 `MISSION.md`，含 Why、Success looks like、Constraints、Out of scope 四个部分与讲次结构表。

#### Scenario: 课程与讲次排序

- **WHEN** 检查系列课程列表与单门课讲次列表
- **THEN** 课程编号 01 至 06 与讲次编号均体现从体系到执行的递进，后续课程引用前面的指标与用户概念

#### Scenario: MISSION 结构完整

- **WHEN** 检查任意一门课的 `MISSION.md`
- **THEN** 文件包含 Why、Success looks like、Constraints、Out of scope 四个部分，且内容与该课程主题一致

### Requirement: 学习成功标准

完成系列后，学习者 SHALL 能够：把一个运营目标拆成指标树并说清口径；为用户分层并设计激活与召回动作；按供给匹配消费三段管理一条内容线；独立策划一次含风控与复盘的活动；读懂一次 A/B 实验的结论与陷阱；设计一个可持续的社群与私域运营方案。

#### Scenario: 指标拆解

- **WHEN** 学习者完成「运营全局与指标体系」
- **THEN** 能对一个业务目标写出北极星指标、3 层指标树与每个指标的计算口径

#### Scenario: 用户运营动作

- **WHEN** 学习者完成「用户运营与生命周期」
- **THEN** 能完成一次用户分层，并为两层用户各写出一个激活或召回动作及衡量方式

#### Scenario: 活动落地

- **WHEN** 学习者完成「活动运营」
- **THEN** 能写出含目标、人群、机制、路径、预算、风控与复盘指标的活动方案

#### Scenario: 实验判断

- **WHEN** 学习者完成「数据分析与增长实验」
- **THEN** 能指出一份活动效果报告中的至少两个统计陷阱并给出改进方式

#### Scenario: 社群方案

- **WHEN** 学习者完成「社群与私域运营」
- **THEN** 能写出一个含冷启动、规则、节奏与度量指标的 30 天社群运营方案

### Requirement: 门户收录与分类

6 门课程目录 SHALL 位于 `courses/` 下并被门户自动收录；`courses/categories.json` SHALL 在分组「产品与运营」中登记全部 6 门课程与 `product-for-engineers`，并在 `series[]` 中以 01→06 顺序登记，使 prev/next 与系列序号由既有推导逻辑产生。

#### Scenario: 门户自动收录

- **WHEN** 启动门户服务
- **THEN** 6 门课程出现在「产品与运营」分组中，且各自可打开 MISSION 与讲次

#### Scenario: 分类与系列登记

- **WHEN** 检查 `courses/categories.json`
- **THEN** 存在名为「产品与运营」的分组，`courses` 数组包含 `product-for-engineers` 与全部 6 个课程 slug，`series[]` 中「产品运营」按 01→06 顺序列出，且每门课有 2–4 个 tags 与不超过 30 字的 summary
