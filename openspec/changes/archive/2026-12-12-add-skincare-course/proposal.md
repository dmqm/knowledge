# Proposal

## Why

门户现有 24 门课程中，「身体与健康」组只有血糖与断食两门，皮肤护理这一高频日常决策领域完全空缺。护肤信息环境的噪声远高于信号：同一成分被同时描述为「必需品」与「智商税」，营销话术、个体经验与皮肤科证据混杂，读者缺少一套能区分机制、证据与商业话术的判断框架。现在补齐，是因为现有课程结构（MISSION + 分讲 + reference 速查 + 学习记录）已经能承载这类「机制 + 证据 + 决策链」的健康课程，复用一个成熟范式即可。

## What Changes

- 新增教学 workspace `courses/skincare/`，由 `teach` 技能生成，包含 `MISSION.md`、10 讲 `lessons/*.html`、至少 2 份 `reference/*.html` 速查与 `learning-records/*.md`；讲义按仓库现行的 `lc-` 语义片段契约（`public/content-contract.js`）写作，不携带样式。
- 课程范围（10 讲，由浅到深）：皮肤结构与屏障 → 清洁 → 保湿与修护 → 防晒 → 功效成分 I（维A类/维C/烟酰胺）→ 功效成分 II（酸类/美白）→ 痤疮 → 敏感与炎症性皮肤病 → 色素与光老化 → 选品、证据与就医边界。
- 在 `courses/categories.json` 的「身体与健康」分组中登记 `skincare`，并补 `tags` 与一句话 `summary`。
- 不修改任何服务端或前端代码：门户扫描、静态导出与路由按现有规则自动收录新目录。
- 明确非目标：不做产品推荐榜单、不提供个体化诊断或处方药方案、不覆盖医美项目操作细节。

## Capabilities

### New Capabilities

- `skincare-curriculum`: 定义皮肤护理课程的结构与讲次范围、单讲内容与 SVG 标准、证据与来源纪律、医疗安全边界、材料完整性、门户收录与分类登记，以及学习递进与成功标准。

### Modified Capabilities

（无：`course-catalog` 的现有需求已覆盖分类、标签与摘要的渲染语义，本变更只是往 `categories.json` 增加数据，不改变任何 spec 级行为。）

## Impact

- 新增目录：`courses/skincare/`（内容文件，全部新增）。
- 修改文件：`courses/categories.json`（仅新增一条分组内课程 id 与 `courses` 映射条目）。
- 不受影响：`server.mjs`、`lib/*`、`public/*`、`scripts/export.mjs`、`tests/*`；`node --test` 基线不变。
- 运行时：课程被 `lib/scan.mjs` 自动扫描，服务器模式与静态导出模式都应能列出并打开。
