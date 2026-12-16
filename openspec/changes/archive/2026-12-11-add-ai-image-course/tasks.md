# Tasks

## 1. 骨架与材料（P0 准备）

- [x] 1.1 确认讲义格式基线：查看 `openspec list` 与 `reflow-reader` 状态，决定本课程按「内容与版式分离」新格式还是现有 `teach` 格式产出，并把结论写进 `courses/ai-image-generation/NOTES.md`；验收：`NOTES.md` 首段明确写出所选格式与理由
- [x] 1.2 新建 `courses/ai-image-generation/` 并写 `MISSION.md`（标题「AI 图片生成：从原理到可控出图」，含 Why / Success looks like / Constraints / Out of scope 四部分，Out of scope 写明「不替代法律意见、不覆盖曝光与真人拍摄、不提供规避审核或伪造身份的步骤」）；验收：`Select-String -Path courses/ai-image-generation/MISSION.md -Pattern "Why","Success looks like","Constraints","Out of scope","法律意见"` 五条均命中
- [x] 1.3 写 `RESOURCES.md`：按 12 讲列出生成原理论文（DDPM、Latent Diffusion、DiT 等）、模型官方文档（SD / Flux / Midjourney / DALL·E / 可灵 / 即梦）、平台规则与授权说明、可信评测，每条含标题、URL、核实日期、对应讲次与证据层级；验收：条目数 ≥ 24，每讲至少 2 条，`Select-String -Pattern "https?://"` 命中数与条目数一致
- [x] 1.4 用 `teach` 生成速查：`reference/0001-prompt-template.html`（提示词结构模板 + 负向提示清单）、`reference/0002-model-selection-matrix.html`（场景 × 模型选型矩阵）、`reference/0003-workflow-map.html`（端到端工作流：需求拆解 → 选型 → 提示词/参考图 → 生成 → 筛选修正）、`reference/0004-rights-checklist.html`（商用授权、肖像与平台规则核实清单）；验收：四文件存在、各含内联 SVG ≥ 1 且无硬编码颜色、断网可打开
- [x] 1.5 更新 `courses/categories.json`：新增「AI 创作」分组（`order` 11、`color` 复用 `aesthetic`）并登记 `ai-image-generation`，补 tags、summary 与 `related: ["photography"]`；验收：`node -e "JSON.parse(require('fs').readFileSync('courses/categories.json','utf8'))"` 退出码 0，且 `Select-String -Pattern "AI 创作","ai-image-generation","photography"` 均命中
- [x] 1.6 写 `learning-records/0001-course-plan.md`：记录 12 讲结构决策、事实时效口径、主轴工具选择（开源本地栈 + 商业产品对照）、分批边界与未验证假设；验收：文件存在且明确写出「未验证假设」与三批边界

## 2. P1：讲次 0001–0003

- [x] 2.1 用 `teach` 生成 `lessons/0001-generation-principles.html`：扩散 / 自回归 / 多模态架构的机制差异、能力与边界、为什么同提示会出不同结果；验收：正文 2500–4000 字、四段式（机制/证据/决策链/常见误区）可识别、内联 SVG ≥ 1 且无硬编码颜色
- [x] 2.2 用 `teach` 生成 `lessons/0002-models-and-selection.html`：主流模型与产品格局、按场景选型的判据、厂商宣称与独立评测的区别；验收：同 2.1 体量与结构，所有模型名称与版本带「截至 YYYY-MM」口径
- [x] 2.3 用 `teach` 生成 `lessons/0003-prompt-structure.html`：主体 / 风格 / 构图 / 光线 / 镜头 / 负向提示的结构化写法、提示词迭代方法；验收：同 2.1，每讲至少 1 个可执行练习并给出完成判据
- [x] 2.4 复核 P1 全部外链与易变事实：脚本抽取 URL 逐条请求（HEAD 失败改 GET），记录状态码；模型版本与价格逐条核对来源与日期；验收：无 4xx/5xx/连接失败/反爬挑战页，易变事实均有核实日期
- [x] 2.5 P1 导出与测试：`node scripts/export.mjs`、`node --test`；验收：两条命令退出码均为 0，导出统计包含新增 3 讲

## 3. P2：讲次 0004–0008

- [x] 3.1 用 `teach` 生成 `lessons/0004-aesthetic-control.html`：构图、光线、色彩与风格的审美判断、参考图之外的风格控制、如何用清单评审出图；验收：同 2.1 体量与结构
- [x] 3.2 用 `teach` 生成 `lessons/0005-reference-and-consistency.html`：图生图、风格 / 角色一致性的方法、多图一致的失败模式与修正；验收：同 2.1，给出至少一个一致性练习
- [x] 3.3 用 `teach` 生成 `lessons/0006-local-workflow.html`：ComfyUI 基本节点与管线、显存与模型管理、从提示词到出图的最小可复现工作流；验收：同 2.1，不写死具体 UI 路径，节点与概念可离线复现
- [x] 3.4 用 `teach` 生成 `lessons/0007-lora-and-fine-tuning.html`：LoRA 的作用、数据集准备、训练参数与过拟合、效果评估；验收：同 2.1，明确训练成本与失败判据
- [x] 3.5 用 `teach` 生成 `lessons/0008-structural-control.html`：ControlNet 类结构控制（边缘、深度、姿态）、控制强度与冲突、适用场景；验收：同 2.1，每个控制类型给一个适用与不适用的例子
- [x] 3.6 复核 P2 全部外链、易变事实与证据层级（同 2.4 标准）；验收：无不可达链接，抽查 8 条依据能指出来源层级与核实日期
- [x] 3.7 安全与边界核查：对 `lessons/0004–0008` 检索是否出现规避审核、伪造身份或违法内容步骤；验收：`Select-String -Pattern "绕过审核","规避审核","伪造身份","deepfake 教程"` 无命中
- [x] 3.8 P2 导出与测试：`node scripts/export.mjs`、`node --test`；验收：退出码均为 0

## 4. P3：讲次 0009–0012 与收口

- [x] 4.1 用 `teach` 生成 `lessons/0009-editing-and-batch.html`：局部重绘、扩图、超分、批量生成与筛选流程；验收：同 2.1 体量与结构
- [x] 4.2 用 `teach` 生成 `lessons/0010-commercial-workflows.html`：电商主图、自媒体配图、海报 / 头像等场景的交付标准与验收清单；验收：同 2.1，每个场景给出「需求 → 产出 → 验收」链路
- [x] 4.3 用 `teach` 生成 `lessons/0011-rights-and-platform-rules.html`：版权与商用授权、肖像与真人素材、平台规则、深度伪造边界与标识义务；验收：同 2.1，明确「不构成法律意见」并给出核实渠道
- [x] 4.4 用 `teach` 生成 `lessons/0012-detection-and-ethics.html`：AI 图鉴别线索与局限、创作者角色、个人工作流收口与持续学习路径；验收：同 2.1，鉴别部分说明误判风险而非给单一判据
- [x] 4.5 复核 P3 全部外链、易变事实与合规表述（同 2.4 标准）；验收：无不可达链接，合规讲均有核实路径与来源
- [x] 4.6 全量口径收口：`MISSION.md` 讲数写 12、`RESOURCES.md` 覆盖 12 讲、`categories.json` 登记完成、术语与 `reference/0001-prompt-template.html` 一致；验收：课程目录内检索「12 讲」有命中，无「待定/占位/TODO」残留
- [x] 4.7 P3 导出与测试：`node scripts/export.mjs`、`node --test`；验收：退出码均为 0，导出的 AI 图片生成讲次数为 12
- [x] 4.8 补 `learning-records/0002-delivery.md`：记录三批交付结果、仍未关闭的假设、后续维护点（模型版本与链接的复测节奏）；验收：文件存在且写出「未验证假设」

## 5. 集成验收

- [x] 5.1 结构核对：12 个 html 编号 0001–0012 连续、MISSION 四部分齐全、reference ≥ 4 份、learning-records ≥ 2 条；验收：逐项核对表无缺项
- [x] 5.2 全量链接实测：脚本抽取 12 讲所有 `http(s)` URL 并逐条请求，输出状态码清单；验收：无 4xx/5xx/连接失败（反爬挑战页视为不可用并已替换）
- [x] 5.3 事实抽查：随机抽 10 条易变事实（模型版本、价格、平台规则）回到来源核对，并核对日期标注；验收：10/10 一致或已改正
- [x] 5.4 安全与合规抽查：检查 0011 与 `reference/0004-rights-checklist.html` 的授权提示与禁止性内容边界；验收：均有核实路径与「不构成法律意见」声明，无可执行的规避审核步骤
- [x] 5.5 手机视口手测：375 px 宽打开 12 讲与 4 份速查；验收：无横向滚动、SVG 不溢出、目录可用
- [x] 5.6 提交前复查工作区：`git status`；验收：只包含 `courses/ai-image-generation/`、`courses/categories.json` 与 `openspec/changes/add-ai-image-course/`，无其他改动混入

## Workflow follow-up

- 用户确认交付后归档本 change（`openspec archive add-ai-image-course`）。
- 归档后按 `openspec validate --strict` 复查 `ai-image-generation-curriculum` spec 是否进入主 spec。
- 若 `reflow-reader` 在本课程之后落地，将 `courses/ai-image-generation/` 纳入其存量迁移批次。
