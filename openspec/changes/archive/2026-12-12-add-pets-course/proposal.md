# Proposal

## Why

用户明确提出「想学习宠物相关的内容，猫狗的」，并确认三件事：做成**一门综合课**、内容侧重**机制＋实操结合**、深度按仓库标准**12 讲整本书**。knowledge 门户现有 20 门课覆盖投资、经济、认知、健康、摄影、媒介、网络、AI、情感，但没有一门课回答「养猫养狗到底该按什么机制做决策」——市面上的宠物内容多是个体经验与流量话术，缺少可追溯到兽医与动物行为学证据的判断链。现在补上这门课，可以把用户日常要用的选宠、喂养、训练、就医、临终决策一次性沉淀成可查的课程。

## What Changes

- 新增课程 `courses/pets/`，按 `teach` 规范包含 `MISSION.md`、`lessons/0001–0012-*.html`、`reference/`、`RESOURCES.md`、`learning-records/`，共 12 讲。
- 12 讲覆盖：①猫狗差异与驯化史；②选宠与家庭适配；③犬的学习原理与训练；④猫的行为与需求；⑤营养与喂养；⑥日常健康管理；⑦常见疾病与急诊决策；⑧行为问题分级干预；⑨训练实操与社会化；⑩环境丰容与生活质量；⑪生命周期与临终决策；⑫动物福利、繁育与产业陷阱。
- 每讲正文 2500–4000 字，按「机制—证据—决策链—常见误区」组织，至少一个内联 SVG（不写死颜色）；关键结论须回源到兽医指南 / 动物行为学研究，外链逐条实测可达。
- `courses/categories.json` 新增分组「生活与宠物」并登记 `pets`；**BREAKING** 无，纯新增。
- 不涉及 `server.mjs`、`lib/`、`public/` 的代码变更；不新增依赖、不引入构建步骤；门户扫描与静态导出自动收录新 html。
- 与在途 `reflow-reader`（讲义格式契约变更）协调：实施时以当时生效的讲义格式为准，若新格式先落地则直接按新格式产出，否则按现有 `teach` 格式产出并纳入其存量迁移批次。

## Capabilities

### New Capabilities

- `pets-curriculum`: 定义猫狗综合课程的结构、12 讲范围、单讲内容与证据标准、材料完整性，以及门户收录与分类要求。

### Modified Capabilities

（无。`course-catalog` 是通用目录能力，新增课程不改变其任何需求；现有 curriculum spec 均按课程独立成立。）

## Impact

- 新增 `courses/pets/MISSION.md`、`lessons/0001–0012-*.html`、`reference/*.html`、`RESOURCES.md`、`learning-records/*.md`
- 修改 `courses/categories.json`（新增「生活与宠物」分组，`color` 沿用既有 token 或省略回退中性色，不新增颜色常量）
- 无服务端 / 前端 / 依赖变化；实施依赖 `teach` 技能，验收依赖 `node --test`、`node scripts/export.mjs` 与链接实测
- 讲义格式取决于 `reflow-reader` 是否先落地，见 What Changes 最后一条
