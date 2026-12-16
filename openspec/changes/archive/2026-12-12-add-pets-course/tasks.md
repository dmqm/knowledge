# Tasks

## 1. 骨架与材料（P0 准备）

- [x] 1.1 确认讲义格式基线：查看 `openspec list` 与 `reflow-reader` 状态，决定本课程按「内容与版式分离」新格式还是现有 `teach` 格式产出，并把结论写进 `courses/pets/NOTES.md`；验收：`NOTES.md` 首段明确写出所选格式与理由
- [x] 1.2 新建 `courses/pets/` 并写 `MISSION.md`（标题「养猫养狗：从机制到日常决策」，含 Why / Success looks like / Constraints / Out of scope 四部分，Out of scope 写明「不替代兽医诊断」）；验收：`Select-String -Path courses/pets/MISSION.md -Pattern "Why","Success looks like","Constraints","Out of scope","兽医"` 五条均命中
- [x] 1.3 写 `RESOURCES.md`：按 12 讲列出兽医机构指南（AAHA/WSAVA/AAFP-ISFM/AVMA/Merck Vet Manual）、同行评议研究与可信科普，每条含标题、URL、核实日期、对应讲次与证据层级；验收：条目数 ≥ 24，每讲至少 2 条，`Select-String -Pattern "https?://"` 命中数与条目数一致
- [x] 1.4 用 `teach` 生成 `reference/0001-glossary.html`（≥15 个中英对照词条）与 `reference/0002-emergency-signs.html`（犬猫急诊信号速查卡，≥5 条并写明立即就医）；验收：两文件存在、各含内联 SVG ≥ 1 且无硬编码颜色、断网可打开
- [x] 1.5 更新 `courses/categories.json`：新增「生活与宠物」分组（`order` 置末、省略 `color` 走中性色回退）并登记 `pets`；验收：`node -e "JSON.parse(require('fs').readFileSync('courses/categories.json','utf8'))"` 退出码 0，且 `Select-String -Pattern "生活与宠物","pets"` 均命中
- [x] 1.6 写 `learning-records/0001-course-plan.md`：记录 12 讲结构决策、证据分级口径、格式选择、分批边界与未验证假设；验收：文件存在且明确写出「未验证假设」与三批边界

## 2. P1：讲次 0001–0003

- [x] 2.1 用 `teach` 生成 `lessons/0001-dogs-and-cats-differences.html`：驯化史、感官与社交需求差异、为什么训练方法不能通用；验收：正文 2500–4000 字、四段式（机制/证据/决策链/常见误区）可识别、内联 SVG ≥ 1 且无硬编码颜色
- [x] 2.2 用 `teach` 生成 `lessons/0002-choosing-and-preparing.html`：来源选择（收容所/繁育者）、家庭与生活节奏适配、全周期成本、登记与法规；验收：同 2.1 体量与结构，成本项标注口径与年份
- [x] 2.3 用 `teach` 生成 `lessons/0003-dog-learning-principles.html`：操作条件反射、强化时间表、惩罚的副作用、社会化窗口；验收：同 2.1，每个原理配一个真实案例
- [x] 2.4 复核 P1 全部外链与关键数字：脚本抽取 URL 逐条请求（HEAD 失败改 GET），记录状态码；验收：无 4xx/5xx/连接失败/反爬挑战页，关键数字可回源
- [x] 2.5 P1 导出与测试：`node scripts/export.mjs`、`node --test`；验收：两条命令退出码均为 0，导出统计包含新增 3 讲

## 3. P2：讲次 0004–0008

- [x] 3.1 用 `teach` 生成 `lessons/0004-cat-behavior-and-needs.html`：领地与资源分布、应激信号、抓挠与环境需求、独处；验收：同 2.1 体量与结构
- [x] 3.2 用 `teach` 生成 `lessons/0005-nutrition-and-feeding.html`：犬猫营养需求差异（牛磺酸、蛋白、能量密度）、干湿粮取舍、喂食量与体况评分、肥胖；验收：同 2.1，争议项（生骨肉、无谷粮）并列立场
- [x] 3.3 用 `teach` 生成 `lessons/0006-routine-health-care.html`：疫苗、驱虫、口腔、体检指标、绝育时点争议；验收：同 2.1，疫苗与驱虫建议标注指南来源
- [x] 3.4 用 `teach` 生成 `lessons/0007-illness-and-emergency.html`：犬猫高发疾病（髋关节、胃扭转、心丝虫 / 肾病、甲亢、尿闭）、≥5 条立即就诊信号、就医优先级；验收：同 2.1，且出现明确就医提示、无处方药剂量表
- [x] 3.5 用 `teach` 生成 `lessons/0008-behavior-problems.html`：分离焦虑、攻击、乱排泄、过度舔毛的分级干预与转诊标准；验收：同 2.1，每类问题给出「先排除疾病 → 环境调整 → 行为干预 → 转诊」的决策链
- [x] 3.6 复核 P2 全部外链与证据层级（同 2.4 标准）；验收：无不可达链接，抽查 8 条依据能指出来源层级
- [x] 3.7 医疗安全核查：对 `lessons/0005–0008` 检索剂量、确诊与处置表述；验收：`Select-String -Pattern "mg/kg"` 无命中或无「可自行用药」语境，疾病讲均有就医提示
- [x] 3.8 P2 导出与测试：`node scripts/export.mjs`、`node --test`；验收：退出码均为 0

## 4. P3：讲次 0009–0012 与收口

- [x] 4.1 用 `teach` 生成 `lessons/0009-training-in-practice.html`：正向训练流程、响片与口令、场景泛化、常见训练错误；验收：同 2.1 体量与结构
- [x] 4.2 用 `teach` 生成 `lessons/0010-enrichment-and-welfare.html`：嗅闻与攀爬、互动玩具、独处安排、多宠家庭资源分配；验收：同 2.1
- [x] 4.3 用 `teach` 生成 `lessons/0011-life-stages-and-end-of-life.html`：幼年、成年、老年照护差异，生活质量评估，安乐死决策框架；验收：同 2.1，临终部分给出可观察的生活质量维度而非单一结论
- [x] 4.4 用 `teach` 生成 `lessons/0012-welfare-ethics-and-industry.html`：五域模型、繁育伦理、流浪动物、宠物产业消费陷阱；验收：同 2.1，争议结论并列不同立场
- [x] 4.5 复核 P3 全部外链与数字（同 2.4 标准）；验收：无不可达链接，关键数字可回源
- [x] 4.6 全量口径收口：`MISSION.md` 讲数写 12、`RESOURCES.md` 覆盖 12 讲、`categories.json` 登记完成、术语与 `reference/0001-glossary.html` 一致；验收：课程目录内检索「12 讲」有命中，无「待定/占位/TODO」残留
- [x] 4.7 P3 导出与测试：`node scripts/export.mjs`、`node --test`；验收：退出码均为 0，导出的 pet 讲次数为 12
- [x] 4.8 补 `learning-records/0002-delivery.md`：记录三批交付结果、仍未关闭的假设、后续维护点；验收：文件存在且写出「未验证假设」

## 5. 集成验收

- [x] 5.1 结构核对：12 个 html 编号 0001–0012 连续、MISSION 四部分齐全、reference ≥ 2 份、learning-records ≥ 2 条；验收：逐项核对表无缺项
- [x] 5.2 全量链接实测：脚本抽取 12 讲所有 `http(s)` URL 并逐条请求，输出状态码清单；验收：无 4xx/5xx/连接失败（反爬挑战页视为不可用并已替换）
- [x] 5.3 证据抽查：随机抽 10 条关键结论回到指南或论文核对，并核对证据层级标注；验收：10/10 一致或已改正
- [x] 5.4 医疗安全抽查：检查 0007 与 reference 急诊卡的就医提示与剂量边界；验收：均有明确就医引导，无处方剂量方案
- [x] 5.5 手机视口手测：375 px 宽打开 12 讲与 2 份速查；验收：无横向滚动、SVG 不溢出、目录可用
- [x] 5.6 提交前复查工作区：`git status`；验收：只包含 `courses/pets/`、`courses/categories.json` 与 `openspec/changes/add-pets-course/`，无其他改动混入

## Workflow follow-up

- 用户确认交付后归档本 change（`openspec archive add-pets-course`）。
- 归档后按 `openspec validate --strict` 复查 `pets-curriculum` spec 是否进入主 spec。
- 若 `reflow-reader` 在本课程之后落地，将 `courses/pets/` 纳入其存量迁移批次。
