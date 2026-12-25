# Design

## Context

见 `proposal.md` 的 Why。约束来自既有实现与内容标准：

- 课程收录只认 `courses/<id>/` 下的 `MISSION.md` 或 `lessons/`（`lib/scan.mjs:188-193`），目录名以 `.` 开头才跳过；6 门课一旦写入 `MISSION.md` 就出现在首页，不接受长期 0 讲的空壳。
- 讲义片段契约由 `public/content-contract.js` 判定（唯一权威）：首个非空白内容是 `<!-- lc-lesson v1 -->`；元素/属性白名单；class 仅 `lc-lede/lc-fig/lc-note/lc-card/lc-pill` 与 8 个 `lc-svg-*`；SVG 用 `currentColor`，禁止写死颜色；禁止 `<style>/<script>/style=/on*`。
- 系列课的 prev/next 与序号由 `series[].courses` 顺序推导（`lib/scan.mjs:442-454`），不写显式 `prev/next`。
- 分组 `order` 用数值比较，允许小数；`color` 只认 `wealth/economy/mind/body/aesthetic/media/net`，未知回退中性色。
- `categories.json` 的引用是「归一化 + 忽略」而非拒绝，无效 slug 不产生幽灵课程；把 `product-for-engineers` 从「认知与工作」移到新组只需调整两处 `courses` 数组，课程本身不动。

## Goals / Non-Goals

**Goals:**

- 6 门课、56 讲在既有 `teach` 布局与内容契约下可独立验收、可中断续跑。
- 阅读顺序（01→06）由 `series[]` 决定；每门课的讲次顺序体现「概念 → 机制 → 动作 → 复盘」。
- 指标口径、案例来源标注、合规红线写进每门课 `MISSION.md` 的 Constraints，成为每讲验收的一部分。

**Non-Goals:**

- 不改 `lib/scan.mjs`、`public/*`、`server.mjs`、`tests/*`。
- 不做运营工具、模板下载、计算器页面；不接入任何外部 SaaS API。
- 不写自动化内容生成脚本：内容由 agent 按 `teach` 契约逐讲产出，脚本只做验收（讲数、字数、禁用标签、外链）。

## Decisions

### 1. 六门课切分与编号

id 采用 `product-ops-0N-<slug>`，排序即阅读顺序，与亲密关系系列同构：

| 编号 | 目录 | 讲数 | 定位 |
|---|---|---|---|
| 01 | `product-ops-01-foundations` | 9 | 运营是什么、指标树、口径、方案结构、接手模块 |
| 02 | `product-ops-02-user-operations` | 10 | 分层、激活、留存、召回、访谈、激励、合规 |
| 03 | `product-ops-03-content-operations` | 9 | 供给 / 匹配 / 消费三段，冷启动与治理 |
| 04 | `product-ops-04-activity-operations` | 9 | 目标、策划结构、激励、路径、风控、复盘 |
| 05 | `product-ops-05-growth-experiments` | 10 | 数据素养、四类分析、实验设计、误读、增长模型 |
| 06 | `product-ops-06-community-operations` | 9 | 社群治理、私域载体、分层触达、度量、规模化 |

备选是 5 门（把 05 拆入 01 与 04），被否决：实验与数据是 0–2 年运营最容易「看起来会、实际会踩坑」的一块，单独成课才有一讲一个可判定目标的空间；56 讲与心理学系列（71 讲）同量级。

### 2. 每门课的讲次结构

- `product-ops-01-foundations`（9）：①运营在做什么、与产品/市场的分工 ②运营模块地图（用户/内容/活动/数据/社群）与协作 ③北极星指标与指标树 ④AARRR 漏斗与它的局限 ⑤留存、活跃、生命周期的口径 ⑥指标口径、埋点与数据可信度 ⑦运营方案的标准结构（目标-策略-动作-度量-预算） ⑧运营的常见误区（活动冲量、伪留存、指标美化） ⑨接手一个模块的 30 天计划
- `product-ops-02-user-operations`（10）：①用户分层与 RFM ②新用户激活与 onboarding ③留存干预与习惯成型期 ④流失预警与召回 ⑤用户旅程与触点管理 ⑥用户访谈与需求洞察 ⑦激励体系（积分/等级/权益） ⑧高价值用户与 KOC 维护 ⑨触达的合规边界（个人信息、退订、骚扰） ⑩用户运营周报与复盘
- `product-ops-03-content-operations`（9）：①内容运营的三段目标（供给/匹配/消费） ②选题机制与选题库 ③UGC/PGC/PUGC 生产机制与创作者激励 ④内容质量与审核标准 ⑤分发与推荐的基础逻辑 ⑥内容消费指标（曝光/点击/读完/互动） ⑦内容矩阵与栏目化运营 ⑧内容冷启动 ⑨内容池治理与内容复盘
- `product-ops-04-activity-operations`（9）：①活动运营的本质与适用场景 ②活动目标与形式选择（拉新/促活/转化/传播） ③活动策划结构（目标-人群-机制-路径-预算-风控） ④激励设计（优惠券/抽奖/任务） ⑤活动路径与转化漏斗 ⑥预热、引爆与收尾节奏 ⑦活动风控与反作弊（不提供绕过手法） ⑧活动复盘与 SOP 沉淀 ⑨一个完整活动的案例拆解
- `product-ops-05-growth-experiments`（10）：①数据素养与口径对齐 ②对比、分群、漏斗、留存四类基本分析 ③假设驱动与实验设计 ④样本量与显著性的直觉 ⑤实验结果误读（新奇效应、多重比较、辛普森悖论） ⑥AARRR 与增长循环 ⑦渠道 ROI 与 CAC/LTV ⑧增长实验的运营实践与实验台账 ⑨看板与报表搭建 ⑩用数据汇报与推动决策
- `product-ops-06-community-operations`（9）：①社群的目标与类型 ②冷启动与种子用户 ③规则、角色与治理 ④社群内容与活动节奏 ⑤私域载体选择（企微/公众号/小程序/群） ⑥私域用户旅程与分层触达 ⑦转化时机与合规话术 ⑧社群与私域的数据度量 ⑨规模化与外包管理

### 3. 分组与系列登记

- 新分组「产品与运营」：`order: 3.5`（在「认知与工作」order 3 之后、「身体与健康」order 4 之前），`color: "mind"`（复用既有 token），`description` ≤30 字。
- 分组 `courses` = `["product-for-engineers", "product-ops-01-foundations", ..., "product-ops-06-community-operations"]`；同时从「认知与工作」的 `courses` 中移除 `product-for-engineers`。`thinking-fast-and-slow` 留在原组。
- `series[]` 新增「产品运营」，`courses` 按 01→06 排列；prev/next 与「系列第 N 门」由 `applyCatalog` 推导。
- `courses` 映射每门课 2–4 个中文 tags 与 ≤30 字 summary；`related` 只登记确有把握的跨组关联（02↔`product-for-engineers`、05↔`thinking-fast-and-slow`、03↔`ai-novel-writing`/`ai-image-generation` 不写，避免牵强），其余交给自动推导。

### 4. 内容边界与共用写法

- 每门课 MISSION 的 Constraints 固定含四条：指标给计算式；案例标注「公开案例 + 链接」或「脱敏合成案例」；不提供绕过风控/刷量/规避隐私的实操；事实纪律——不编数字、不编公司内部数据。
- `product-for-engineers` 负责「该不该做」，本系列只在需要处一句话回链，不重讲机会评估与 MVP。
- 案例以可公开核验的行业事实为主（公开报道、公开财报、平台公开规则），无法公开核验的场景一律标注「脱敏合成」。

### 5. 交付批次

按可独立使用排序分批，每批完成即可本地预览：

- P1：01 全局与指标 + 02 用户运营（最基础、被后续课引用最多）
- P2：03 内容 + 04 活动
- P3：05 数据与增长 + 06 社群与私域

每批交付顺序与阅读顺序分离；批内两门课互不依赖，可并行。

### 6. 验收边界

- 单篇/整目录契约校验：`public/content-contract.js` 的 `validateLessonFragment`（LESSON-CONTENT-FORMAT.md 第 10.1 节命令），退出码 0。
- 讲数与编号：每门课 `lessons/*.html` 数量与上表一致，编号连续。
- 字数：Node 脚本统计正文文本（去标签）长度，2500–4000 字。
- 禁用项：grep 检查 `<style>`、`<script>`、`style=`、`on[a-z]+=`。
- 全量：`node --test`（112 用例基线）、`node scripts/export.mjs`。
- 外链：可达性抽查结果记入各课 `RESOURCES.md`。
- 不新增测试文件，避免把内容质量变成脆弱断言。

## Risks / Trade-offs

- [56 讲体量大、周期长] → 按 3 批交付，tasks.md 以单讲 checkbox 记录；中断后从未勾选项续跑；每批跑全量测试与导出。
- [运营内容容易沦为「话术集」] → 每讲强制「机制 + 案例 + 决策链」，纯话术讲次（如转化话术）必须解释适用条件与失效场景。
- [灰色手段被当教程] → 风控与转化讲次只讲识别与防范，MISSION Constraints 写明不提供绕过手法。
- [指标口径与业内习惯冲突] → 每个指标给计算式并说明常见口径差异（如 DAU 定义、7 日留存起算），不宣称唯一标准。
- [首页组内按 mtime 倒序] → 既有行为，系列导航由 `series[]` 承担，不改首页排序。
- [移动 `product-for-engineers` 分组会改变首页位置] → 预期内；该课内容与元数据不变，仅分组归属变化，回滚只需还原 `categories.json`。

## Migration Plan

无数据迁移。回滚 = 删除 6 个课程目录 + `git checkout courses/categories.json`，不涉及服务端或数据库。
