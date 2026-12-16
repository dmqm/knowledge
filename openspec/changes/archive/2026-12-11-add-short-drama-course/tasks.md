# Tasks

## 1. 骨架与材料（P0 准备）

- [x] 1.1 确认讲义格式基线：查看 `openspec list` 与 `reflow-reader` 状态，决定本课程按「内容与版式分离」新格式还是现有 `teach` 格式产出，并把结论写进 `courses/short-drama/NOTES.md`；验收：`NOTES.md` 首段明确写出所选格式与理由
- [x] 1.2 新建 `courses/short-drama/` 并写 `MISSION.md`（标题「短剧制作：从选题到发行」、含 Why / Success looks like / Constraints / Out of scope 四部分，Out of scope 写明「不提供规避平台审核、刷量或搬运的方法，不承诺收益」）；验收：`Select-String -Path courses/short-drama/MISSION.md -Pattern "Why","Success looks like","Constraints","Out of scope","规避平台审核"` 五条均命中
- [x] 1.3 写 `RESOURCES.md`：按 12 讲列出平台官方规则（抖音/快手/微信小程序短剧与分账文档）、播出与备案要求、行业报告与可复核的公开数据、创作与制作参考，每条含标题、URL、核实日期、对应讲次与证据层级；验收：条目数 ≥ 24，每讲至少 2 条，`Select-String -Pattern "https?://"` 命中数与条目数一致
- [x] 1.4 用 `teach` 生成 `reference/0001-glossary.html`（≥15 个中英对照词条，含竖屏、完播率、付费卡点、CVR、ROI、分账、投流素材等）与 `reference/0002-compliance-checklist.html`（备案、版权、演员肖像、音乐授权、平台审核红线速查，≥10 条并注明以官方最新文档为准）；验收：两文件存在、各含内联 SVG ≥ 1 且无硬编码颜色、断网可打开
- [x] 1.5 更新 `courses/categories.json`：新增「影视与创作」分组（`order: 11`、`color` 复用 `aesthetic`）并登记 `short-drama`；验收：`node -e "JSON.parse(require('fs').readFileSync('courses/categories.json','utf8'))"` 退出码 0，且 `Select-String -Pattern "影视与创作","short-drama","aesthetic"` 均命中
- [x] 1.6 写 `learning-records/0001-course-plan.md`：记录 12 讲结构决策、证据分级口径、平台覆盖范围、格式选择、分批边界与未验证假设；验收：文件存在且明确写出「未验证假设」与三批边界

## 2. P1：讲次 0001–0003

- [x] 2.1 用 `teach` 生成 `lessons/0001-what-is-short-drama.html`：短剧形态、竖屏叙事约束、付费点播与分账/投流商业模式、产业链角色；验收：正文 2500–4000 字、四段式（机制/证据/决策链/常见误区）可识别、内联 SVG ≥ 1 且无硬编码颜色
- [x] 2.2 用 `teach` 生成 `lessons/0002-audience-and-genres.html`：用户画像、题材赛道、完播与付费的驱动因素、爆款要素的归因边界；验收：同 2.1 体量与结构，行业数字标注来源与年份
- [x] 2.3 用 `teach` 生成 `lessons/0003-ideation-and-compliance.html`：选题判断、题材红线、备案与审核流程、价值观与版权前置检查；验收：同 2.1，且不出现规避审核或「擦边」操作步骤
- [x] 2.4 复核 P1 全部外链与关键数字：脚本抽取 URL 逐条请求（HEAD 失败改 GET），记录状态码；验收：无 4xx/5xx/连接失败/反爬挑战页，关键数字可回源且带核实日期
- [x] 2.5 P1 导出与测试：`node scripts/export.mjs`、`node --test`；验收：两条命令退出码均为 0，导出统计包含新增 3 讲

## 3. P2：讲次 0004–0008

- [x] 3.1 用 `teach` 生成 `lessons/0004-script-structure.html`：钩子、冲突升级、付费卡点、集末悬念、单集时长的结构模板与反例；验收：同 2.1 体量与结构
- [x] 3.2 用 `teach` 生成 `lessons/0005-characters-and-dialogue.html`：人设与关系、信息效率、台词节奏、常见扁平人物问题；验收：同 2.1，每个原则配一个可改写的前后对比例子
- [x] 3.3 用 `teach` 生成 `lessons/0006-storyboard-and-vertical-framing.html`：竖屏构图、景别与切点、分镜表字段、镜头预算与可拍性；验收：同 2.1
- [x] 3.4 用 `teach` 生成 `lessons/0007-production-planning.html`：预算科目、拍摄排期、勘景、选角、剧组最小分工与外包边界；验收：同 2.1，预算项标注口径与假设
- [x] 3.5 用 `teach` 生成 `lessons/0008-on-set-production.html`：灯光、收音、表演调度、现场效率与常见翻车点；验收：同 2.1
- [x] 3.6 复核 P2 全部外链与证据层级（同 2.4 标准）；验收：无不可达链接，抽查 8 条依据能指出来源层级
- [x] 3.7 合规表述核查：对 `lessons/0003–0008` 检索「规避/刷量/搬运/破解」等词；验收：无教用户绕过平台审核或伪造数据的操作步骤，相关提及均为风险提示
- [x] 3.8 P2 导出与测试：`node scripts/export.mjs`、`node --test`；验收：退出码均为 0

## 4. P3：讲次 0009–0012 与收口

- [x] 4.1 用 `teach` 生成 `lessons/0009-editing-and-pacing.html`：粗剪到精剪、节奏与卡点、试剪与数据反馈、常见剪辑错误；验收：同 2.1 体量与结构
- [x] 4.2 用 `teach` 生成 `lessons/0010-sound-and-music.html`：对白与降噪、音效、配乐情绪、音乐与素材授权、混音交付；验收：同 2.1，授权部分给出可执行的查询与购买路径
- [x] 4.3 用 `teach` 生成 `lessons/0011-distribution-and-ad-buying.html`：平台选择、上线流程、投流素材测试、ROI/CVR 口径、分账结算与数据复盘；验收：同 2.1，平台规则均标注来源与核实日期
- [x] 4.4 用 `teach` 生成 `lessons/0012-compliance-copyright-and-review.html`：备案与合同、版权链、肖像与音乐授权、项目复盘清单、常见法律风险；验收：同 2.1
- [x] 4.5 复核 P3 全部外链与数字（同 2.4 标准）；验收：无不可达链接，平台规则可回源到官方文档
- [x] 4.6 全量口径收口：`MISSION.md` 讲数写 12、`RESOURCES.md` 覆盖 12 讲、`categories.json` 登记完成、术语与 `reference/0001-glossary.html` 一致；验收：课程目录内检索「12 讲」有命中，无「待定/占位/TODO」残留
- [x] 4.7 P3 导出与测试：`node scripts/export.mjs`、`node --test`；验收：退出码均为 0，导出的 short-drama 讲次数为 12
- [x] 4.8 补 `learning-records/0002-delivery.md`：记录三批交付结果、仍未关闭的假设、后续维护点（平台规则复核周期）；验收：文件存在且写出「未验证假设」

## 5. 集成验收

- [x] 5.1 结构核对：12 个 html 编号 0001–0012 连续、MISSION 四部分齐全、reference ≥ 2 份、learning-records ≥ 2 条；验收：逐项核对表无缺项
- [x] 5.2 全量链接实测：脚本抽取 12 讲所有 `http(s)` URL 并逐条请求，输出状态码清单；验收：无 4xx/5xx/连接失败（反爬挑战页视为不可用并已替换）
- [x] 5.3 证据抽查：随机抽 10 条关键结论回到官方文档/报告核对，并核对证据层级标注；验收：10/10 一致或已改正
- [x] 5.4 平台规则时效抽查：检查所有分账、投流、审核类表述；验收：每处都有来源与核实日期，且正文提示以官方最新文档为准
- [x] 5.5 合规抽查：检查 0003、0010、0011、0012 与速查卡；验收：无规避审核/刷量/搬运的操作步骤，版权与授权部分有可执行路径
- [x] 5.6 手机视口手测：375 px 宽打开 12 讲与 2 份速查；验收：无横向滚动、SVG 不溢出、目录可用
- [x] 5.7 提交前复查工作区：`git status`；验收：只包含 `courses/short-drama/`、`courses/categories.json` 与 `openspec/changes/add-short-drama-course/`，无其他改动混入

## Workflow follow-up

- 用户确认交付后归档本 change（`openspec archive add-short-drama-course`）。
- 归档后按 `openspec validate --strict` 复查 `short-drama-curriculum` spec 是否进入主 spec。
- 若 `reflow-reader` 在本课程之后落地，将 `courses/short-drama/` 纳入其存量迁移批次。
