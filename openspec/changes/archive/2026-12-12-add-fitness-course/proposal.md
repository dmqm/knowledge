# Proposal

## Why

门户现有「身体与健康」组只有血糖与断食两门饮食向课程，训练侧完全空缺。健身领域的信息噪声高于信号：同一动作被同时说成「必练」与「伤膝」，减脂方法在极端节食、纯有氧与力量训练之间来回摇摆，读者缺少一套以训练生理与证据为基础的判断框架。现在补齐，是因为现有课程范式（MISSION + 分讲 + reference 速查 + 学习记录）已被护肤、宠物等课程验证，可直接承载「机制 + 证据 + 决策链」型健康内容。

## What Changes

- 新增教学 workspace `courses/fitness/`，由 `teach` 技能生成，包含 `MISSION.md`、10 讲 `lessons/*.html`、至少 2 份 `reference/*.html` 速查、`learning-records/*.md` 与 `assets/style.css`。
- 课程以**减脂塑形**为主干（10 讲，由浅到深）：训练与体成分基础 → 能量平衡与热量缺口 → 抗阻训练基础动作模式 → 抗阻训练计划变量 → 有氧与日常活动 → 训练营养 I（蛋白质与恢复）→ 训练营养 II（碳水、时机与保肌）→ 身体成分测量 → 减脂平台与常见误区 → 安全、伤病预防与长期坚持。
- 在 `courses/categories.json` 的「身体与健康」分组中登记 `fitness`，补 `tags` 与一句话 `summary`；分组描述从纯饮食表述改为覆盖饮食与训练（该字段属 `course-catalog` 已定义的渲染数据，不改变 spec 级行为）。
- 不修改任何服务端或前端代码：门户扫描、静态导出与路由按现有规则自动收录新目录。
- 明确非目标：不提供个体化训练处方、康复方案或极端节食方案；不推荐具体品牌、器械或补剂单品；不覆盖竞技备赛与药物使用。

## Capabilities

### New Capabilities

- `fitness-curriculum`: 定义减脂塑形课程的结构与 10 讲范围、单讲内容与 SVG 标准、证据与来源纪律、健康安全边界、商业中立性、材料完整性、门户收录与分类登记，以及学习递进与成功标准。

### Modified Capabilities

（无：`course-catalog` 的现有需求已覆盖分类、标签与摘要的渲染语义，本变更只往 `categories.json` 增加数据，不改变任何 spec 级行为。）

## Impact

- 新增目录：`courses/fitness/`（内容文件，全部新增）。
- 修改文件：`courses/categories.json`（「身体与健康」分组新增课程 id、`courses.fitness` 条目，并调整该组 `description`）。
- 不受影响：`server.mjs`、`lib/*`、`public/*`、`scripts/export.mjs`、`tests/*`；`node --test` 基线不变。
- 运行时：课程被 `lib/scan.mjs` 自动扫描，服务器模式与静态导出模式都应能列出并打开。
- 与既有课程的关系：「身体与健康」组内与 `glucose-revolution`、`fasting-power` 同组互相关联；训练营养讲次只讲与训练直接相关的部分，不重复血糖与断食课程内容。
