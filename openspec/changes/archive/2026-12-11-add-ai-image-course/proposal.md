# Proposal

## Why

用户明确提出「想深入学习 AI 图片生成」，并确认要按仓库标准做成**一门独立综合课**、覆盖**原理与模型格局、提示词与审美控制、工作流与工具链、落地应用与伦理**四块。knowledge 门户现有课程覆盖投资、经济、认知、健康、摄影、媒介、网络、AI 前沿、情感与宠物，但没有一门课回答「AI 出图到底由什么机制决定、怎样把随机出图变成可控产出」——市面上的内容多是一次性的工具教程与参数搬运，缺少从生成原理、模型能力边界到工作流与合规判断的完整链条。补上这门课，可以把用户真正要动手的出图工作拆成可复现的步骤、可验收的产出与可追溯的证据。

## What Changes

- 新增课程 `courses/ai-image-generation/`，按 `teach` 规范包含 `MISSION.md`、`lessons/0001–0012-*.html`、`reference/`、`RESOURCES.md`、`learning-records/`，共 12 讲。
- 12 讲覆盖：①生成原理与能力边界（扩散 / 自回归 / 多模态架构）；②模型与产品格局及选型（Midjourney、Flux、Stable Diffusion、DALL·E、国产模型等）；③提示词结构与负向提示；④构图、光线、色彩与风格的审美控制；⑤参考图与角色 / 风格一致性；⑥本地工作流入门（ComfyUI / SD WebUI）；⑦LoRA 与微调；⑧结构控制（ControlNet 等）；⑨局部重绘、扩图、超分与批量筛选；⑩商业落地场景与交付标准；⑪版权、商用授权、平台规则与深度伪造边界；⑫AI 图鉴别、创作伦理与个人工作流收口。
- 每讲正文 2500–4000 字，按「机制—证据—决策链—常见误区」组织，至少一个内联 SVG（不写死颜色）；模型名称、版本、价格、平台规则等易变事实须标注核实日期与来源，外部 URL 逐条实测可达。
- `courses/categories.json` 新增分组「AI 创作」并登记 `ai-image-generation`，`color` 复用既有 `aesthetic` token（不新增颜色常量）；为课程声明 tags、summary，并声明与 `photography` 的 `related` 关联；**BREAKING** 无，纯新增。
- 不涉及 `server.mjs`、`lib/`、`public/` 的代码变更；不新增依赖、不引入构建步骤；门户扫描与静态导出自动收录新 html。
- 与在途 `reflow-reader`（讲义格式契约变更）协调：实施时以当时生效的讲义格式为准；若新格式先落地则按新格式产出，否则按现有 `teach` 格式产出并纳入其存量迁移批次。

## Capabilities

### New Capabilities

- `ai-image-generation-curriculum`: 定义 AI 图片生成综合课程的结构、12 讲范围、单讲内容与事实时效标准、安全合规边界，以及材料完整性与门户收录要求。

### Modified Capabilities

（无。`course-catalog` 是通用目录能力，新增课程与分组不改变其任何需求；现有 curriculum spec 均按课程独立成立。）

## Impact

- 新增 `courses/ai-image-generation/MISSION.md`、`lessons/0001–0012-*.html`、`reference/*.html`、`RESOURCES.md`、`learning-records/*.md`
- 修改 `courses/categories.json`（新增「AI 创作」分组并登记课程元数据，不新增颜色常量）
- 无服务端 / 前端 / 依赖变化；实施依赖 `teach` 技能，验收依赖 `node --test`、`node scripts/export.mjs` 与链接实测
- 讲义格式取决于 `reflow-reader` 是否先落地，见 What Changes 最后一条
