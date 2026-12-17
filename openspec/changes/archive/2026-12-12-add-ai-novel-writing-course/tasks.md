# Tasks

## 1. 骨架与材料（P0 准备）

- [x] 1.1 确认讲义格式基线：查看 `openspec status --change reflow-reader --json` 与 `C:\Users\admin\.agents\skills\teach\SKILL.md`，决定本课按当前自包含 HTML 旧格式还是新格式产出，并把结论与理由写进 `courses/ai-novel-writing/NOTES.md`；验收：`NOTES.md` 首段明确写出所选格式、依据的 change 状态与 `teach` 约定版本
- [x] 1.2 新建 `courses/ai-novel-writing/` 并写 `MISSION.md`（标题「AI 小说写作：从构思到成稿的实战流水线」，含 Why / Success looks like / Constraints / Out of scope 四部分；Out of scope 写明「不提供法律意见、不教规避检测、不承诺可出版」）；验收：`Select-String -Path courses/ai-novel-writing/MISSION.md -Pattern "Why","Success looks like","Constraints","Out of scope","法律意见"` 五条均命中
- [x] 1.3 写 `RESOURCES.md`：按 12 讲列出来源（模型官方文档与评测、出版/版权机构规范、写作手艺经典、可信社区实践），每条含标题、URL、核实日期、对应讲次与证据层级；验收：条目数 ≥ 36，每讲 ≥ 3 条，`Select-String -Pattern "https?://"` 命中数与条目数一致
- [x] 1.4 用 `teach` 生成 `reference/0001-prompt-workflow-cheatsheet.html`（提示词结构、全流程步骤、常见故障与改写方向）与 `reference/0002-revision-checklist.html`（结构/场景/句子/文字四层改稿清单）；验收：两文件存在、各含内联 SVG ≥ 1 且无硬编码颜色、断网可打开、清单条目 ≥ 20
- [x] 1.5 更新 `courses/categories.json`：新增「写作与创作」分组（`order: 11`，省略 `color` 走中性色回退）并登记 `ai-novel-writing`，在 `courses` 映射补 `tags`（3–4 个中文短词）与 ≤30 字 `summary`；验收：`node -e "JSON.parse(require('fs').readFileSync('courses/categories.json','utf8'))"` 退出码 0，且 `Select-String -Pattern "写作与创作","ai-novel-writing"` 均命中
- [x] 1.6 写 `learning-records/0001-course-plan.md`：记录 12 讲工件链、证据分级口径、格式选择、三批边界与未验证假设；验收：文件存在且明确写出「未验证假设」与三批边界

## 2. P1：讲次 0001–0003

- [x] 2.1 用 `teach` 生成 `lessons/0001-model-limits-and-failure-modes.html`：模型擅长与不擅长什么、上下文与长文一致性、常见失败模式（套路化、人物失真、前后矛盾、过度解释），并给出可自建的能力自测清单与失败诊断表；验收：正文 2500–4000 字、四段式（机制/证据/决策链/常见误区）可识别、内联 SVG ≥ 1 且无硬编码颜色、含 ≥ 5 条可执行自测项
- [x] 2.2 用 `teach` 生成 `lessons/0002-story-construction.html`：人物欲望、冲突升级、场景单元、主题与结局压力；产出可填写的「故事引擎」模板（主角/欲望/阻力/代价/变化）；验收：同 2.1 体量与结构，模板字段齐全且可复制
- [x] 2.3 用 `teach` 生成 `lessons/0003-setting-bible.html`：世界观与设定表、规则与约束、命名一致性、信息分级（读者已知/角色已知/作者已知），产出设定圣经模板；验收：同 2.1 体量与结构，模板含 ≥ 8 个字段并说明与后续讲次的衔接
- [x] 2.4 复核 P1 全部外链与模型能力断言：脚本抽取 URL 逐条请求（HEAD 失败改 GET）记录状态码；模型能力断言逐条核对来源与日期；验收：无 4xx/5xx/连接失败/反爬挑战页，每条能力断言可指出来源与核实日期
- [x] 2.5 P1 导出与测试：`node scripts/export.mjs`、`node --test`；验收：两条命令退出码均为 0，导出统计包含新增 3 讲

## 3. P2：讲次 0004–0008

- [x] 3.1 用 `teach` 生成 `lessons/0004-ideation-and-premise.html`：从点子到前提（logline）、题材与读者预期、选题压力测试，产出 10 个前提变体的提示词与筛选标准；验收：同 2.1 体量与结构，含可复制的变体提示词与淘汰判据
- [x] 3.2 用 `teach` 生成 `lessons/0005-outline-engineering.html`：三幕/节拍表、章节目标与钩子、伏笔与回收；产出「大纲提示词 + 人工裁剪」流程；验收：同 2.1 体量与结构，流程含 AI 生成、人工删改、缺口检查三步
- [x] 3.3 用 `teach` 生成 `lessons/0006-characters-and-dialogue.html`：人物卡、欲望与缺陷、弧光、说话声音与潜台词；产出人物卡模板与对话诊断清单；验收：同 2.1 体量与结构，模板含 ≥ 10 个字段，诊断清单 ≥ 5 条
- [x] 3.4 用 `teach` 生成 `lessons/0007-scene-writing.html`：场景目标—冲突—转折、细纲到正文、感官细节与节奏；产出场景写作提示词与「生成后先改什么」的优先级；验收：同 2.1 体量与结构，含一段生成文本的逐句修改示例
- [x] 3.5 用 `teach` 生成 `lessons/0008-style-control.html`：文风样本、few-shot 示例、AI 腔识别（排比、抽象名词、总结句）与消除、模仿在世作者的伦理边界；验收：同 2.1 体量与结构，含 ≥ 8 条 AI 腔特征与改写前后对照
- [x] 3.6 复核 P2 外链、证据层级与伦理预检：逐条测 URL；检索全部新增页面确认无抄袭、洗稿、规避 AI 检测或冒充他人的操作步骤；验收：无不可达链接，检索「洗稿 / 规避检测 / 冒充」无操作指引式内容
- [x] 3.7 P2 导出与测试：`node scripts/export.mjs`、`node --test`；验收：退出码均为 0

## 4. P3：讲次 0009–0012 与收口

- [x] 4.1 用 `teach` 生成 `lessons/0009-continuity-and-consistency.html`：设定表与章节摘要链、长上下文与检索策略、人物/时间线/设定矛盾检测；产出连续性检查清单；验收：同 2.1 体量与结构，清单覆盖人物、时间线、设定、伏笔四类
- [x] 4.2 用 `teach` 生成 `lessons/0010-layered-revision.html`：结构改、场景改、句子改、文字改四层修订，AI  critique 提示词与人工裁决；验收：同 2.1 体量与结构，含一份可复制的分层修订提示词与判断标准
- [x] 4.3 用 `teach` 生成 `lessons/0011-workflow-and-tooling.html`：模型选择与成本、上下文与文件组织、版本控制、脚本辅助、隐私与素材版权；验收：同 2.1 体量与结构，工具建议不绑定单一产品并标注核实日期
- [x] 4.4 用 `teach` 生成 `lessons/0012-ethics-and-authorship.html`：署名与版权归属、平台与出版披露、训练数据争议、模仿边界、创作主权与责任；产出个人使用约束清单；验收：同 2.1 体量与结构，含明确免责声明与 ≥ 6 条自我约束项
- [x] 4.5 全量口径收口：`MISSION.md` 讲数写 12、`RESOURCES.md` 覆盖 12 讲、`reference/` 两份速查与正文术语一致、`categories.json` 登记完成；验收：课程目录内检索「12 讲」有命中，无「待定/占位/TODO」残留
- [x] 4.6 P3 导出与测试：`node scripts/export.mjs`、`node --test`；验收：退出码均为 0，导出的 ai-novel-writing 讲次数为 12
- [x] 4.7 补 `learning-records/0002-delivery.md`：记录三批交付结果、仍未关闭的假设、模型换代后的维护点；验收：文件存在且写出「未验证假设」

## 5. 集成验收

- [x] 5.1 结构核对：12 个 html 编号 0001–0012 连续、MISSION 四部分齐全、reference ≥ 2 份、learning-records ≥ 2 条；验收：逐项核对表无缺项
- [x] 5.2 全量链接实测：脚本抽取 12 讲与 2 份速查的所有 `http(s)` URL 并逐条请求，输出状态码清单；验收：无 4xx/5xx/连接失败（反爬挑战页视为不可用并已替换）
- [x] 5.3 提示词可用性抽查：选 3 个模板（大纲、场景、改稿）在 2 个不同模型上各实跑一次，记录输出与失败点，必要时改写模板；验收：3/3 模板可执行，失败点已写回正文或 NOTES
- [x] 5.4 伦理与合规抽查：检查 0008 模仿边界与 0012 署名/版权表述；验收：均有明确边界与免责声明，无规避检测或抄袭指引
- [x] 5.5 手机视口手测：375 px 宽打开 12 讲与 2 份速查；验收：无横向滚动、SVG 不溢出、目录可用
- [x] 5.6 提交前复查工作区：`git status`；验收：本次提交只包含 `courses/ai-novel-writing/`、`courses/categories.json` 与 `openspec/changes/add-ai-novel-writing-course/`，无其他在途改动混入

## Workflow follow-up

- 用户确认交付后归档本 change（`openspec archive add-ai-novel-writing-course`）。
- 归档后按 `openspec validate --strict` 复查 `ai-novel-writing-curriculum` spec 是否进入主 spec。
- 若 `reflow-reader` 的批量迁移在本课之后落地，将 `courses/ai-novel-writing/` 纳入其迁移批次。
