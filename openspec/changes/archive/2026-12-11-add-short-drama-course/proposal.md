# Proposal

## Why

用户明确提出「想深入学习短剧制作」，并确认要按仓库标准做成**一门综合课**、覆盖**从选题到发行的全链路制作**。knowledge 门户现有 20 门课覆盖投资、经济、认知、健康、摄影、媒介、网络、AI、情感与宠物，但没有一门课讲竖屏短剧这一内容形态——市面上的短剧内容多是个体经验与流量话术，缺少从剧本结构、拍摄预算、后期节奏到投流分账的可验证判断链。补上这门课，可以把用户真要动手做的短剧项目拆成可执行的步骤与验收点。

## What Changes

- 新增课程 `courses/short-drama/`，按 `teach` 规范包含 `MISSION.md`、`lessons/0001–0012-*.html`、`reference/`、`RESOURCES.md`、`learning-records/`，共 12 讲。
- 12 讲覆盖：①短剧是什么与商业模式；②观众、题材与爆款要素；③选题与合规边界；④剧本结构（钩子、冲突升级、付费卡点、集末悬念）；⑤人物、台词与信息效率；⑥分镜与竖屏镜头语言；⑦制片流程、预算与排期；⑧拍摄现场（灯光、收音、表演调度、效率）；⑨剪辑、节奏与试剪；⑩声音、配乐与版权；⑪投流发行与平台规则；⑫合规、版权、合同与项目复盘。
- 每讲正文 2500–4000 字，按「机制—证据—决策链—常见误区」组织，至少一个内联 SVG（不写死颜色）；行业数字与平台规则须标注来源与核实日期，外部 URL 逐条实测可达。
- `courses/categories.json` 新增分组「影视与创作」并登记 `short-drama`，`color` 复用既有 `aesthetic` token；**BREAKING** 无，纯新增。
- 不涉及 `server.mjs`、`lib/`、`public/` 的代码变更；不新增依赖、不引入构建步骤；门户扫描与静态导出自动收录新 html。
- 与在途 `reflow-reader`（讲义格式契约变更）协调：实施时以当时生效的讲义格式为准；若新格式先落地则按新格式产出，否则按现有 `teach` 格式产出并纳入其存量迁移批次。

## Capabilities

### New Capabilities

- `short-drama-curriculum`: 定义短剧制作综合课程的结构、12 讲范围、单讲内容与证据标准、平台规则与合规边界，以及材料完整性与门户收录要求。

### Modified Capabilities

（无。`course-catalog` 是通用目录能力，新增课程不改变其任何需求；现有 curriculum spec 均按课程独立成立。）

## Impact

- 新增 `courses/short-drama/MISSION.md`、`lessons/0001–0012-*.html`、`reference/*.html`、`RESOURCES.md`、`learning-records/*.md`
- 修改 `courses/categories.json`（新增「影视与创作」分组，`color` 复用 `aesthetic`，不新增颜色常量）
- 无服务端 / 前端 / 依赖变化；实施依赖 `teach` 技能，验收依赖 `node --test`、`node scripts/export.mjs` 与链接实测
- 讲义格式取决于 `reflow-reader` 是否先落地，见 What Changes 最后一条
