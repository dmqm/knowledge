# Tasks

## 1. 骨架与材料（P1 准备）

- [x] 1.1 新建 `courses/rsi/` 并写 `MISSION.md`：标题「深入 RSI：递归自我改进」，含 Why / Success looks like / Constraints / Out of scope 四部分，首段声明「本课程不涉及交易指标 Relative Strength Index」；验收：`Select-String -Path courses/rsi/MISSION.md -Pattern "Why","Success looks like","Constraints","Out of scope","Relative Strength Index"` 五条均命中
- [x] 1.2 写 `RESOURCES.md`：按 12 讲列出论文/官方博客/项目页，每条含标题、URL、核实日期与对应讲次；验收：条目数 ≥ 24，且每讲至少 2 条来源，`Select-String -Pattern "https?://"` 命中数与条目数一致
- [x] 1.3 用 `teach` 生成 `reference/0001-glossary.html`：收录 RSI、Gödel machine、self-rewarding、verifier、reward hacking、sandbagging 等 ≥ 15 个词条，中英对照；验收：文件存在、内联 SVG ≥ 1、断网可打开、词条数 ≥ 15
- [x] 1.4 用 `teach` 生成 `reference/0002-judgment-framework.html`：五级量表 + 验证器三档 + 判断框架；验收：文件存在、内联 SVG ≥ 1、页面内可认出「五级」与「三档」两张表
- [x] 1.5 更新 `courses/categories.json`：新增「智能与未来」分组并登记 `rsi`；验收：`node -e "JSON.parse(require('fs').readFileSync('courses/categories.json','utf8'))"` 退出码 0，且 `Select-String -Pattern "智能与未来","rsi"` 均命中
- [x] 1.6 写 `learning-records/0001-course-plan.md`：记录 12 讲结构决策、memo 只作线索、三批交付与未验证假设；验收：文件存在，明确写出「未验证假设」与批次边界

## 2. P1：讲次 0001–0003

- [x] 2.1 用 `teach` 生成 `lessons/0001-what-counts-as-rsi.html`：定义、三个判据、Gödel machine → STOP（3SAT 21.2%→75.1%）；验收：正文 2500–4000 字、内联 SVG ≥ 1 且无硬编码颜色、四段式结构可识别
- [x] 2.2 用 `teach` 生成 `lessons/0002-four-surfaces.html`：权重/脚手架/记忆/环境四层，SEAL 72.5% vs GEPA 35×；验收：同 2.1 体量与结构，四层各有真实案例
- [x] 2.3 用 `teach` 生成 `lessons/0003-self-generated-data.html`：STaR、答案过滤、数据墙（Epoch 预测）；验收：同 2.1，且数字标注来源与日期
- [x] 2.4 复核 P1 全部外链与数字：逐条 `Invoke-WebRequest -Method Head`（失败则 GET）实测，记录状态码；验收：无 4xx/5xx/连接失败，不可达项已替换或删除
- [x] 2.5 P1 导出与测试：`node scripts/export.mjs`、`node --test`；验收：两条命令退出码均为 0，导出统计的课程页数包含新增 html

## 3. P2：讲次 0004–0008

- [x] 3.1 用 `teach` 生成 `lessons/0004-self-rewarding.html`：Self-Rewarding Llama-2 三轮 9.94→15.38→20.44 与饱和；验收：同 2.1 体量与结构，注明论文自承「likely saturates」
- [x] 3.2 用 `teach` 生成 `lessons/0005-verifier-hierarchy.html`：Lean / 单测 / LLM-judge 三档，AlphaProof IMO 28/42；验收：同 2.1，三档各给出可行域与失效条件
- [x] 3.3 用 `teach` 生成 `lessons/0006-evolutionary-code-search.html`：FunSearch、AlphaEvolve（48 次乘法、0.7% 算力）；验收：同 2.1，数字可回源
- [x] 3.4 用 `teach` 生成 `lessons/0007-agent-architecture-search.html`：ADAS → DGM → DGM-H（SWE-bench 20→50），含基线选择争议；验收：同 2.1，明确写出审稿人对基线的质疑
- [x] 3.5 用 `teach` 生成 `lessons/0008-memory-and-skills.html`：Voyager 技能库与自我验证（3.3×/15.3×）；验收：同 2.1
- [x] 3.6 复核 P2 全部外链与数字（同 2.4 标准）；验收：无不可达链接，关键数字均有出处
- [x] 3.7 P2 导出与测试：`node scripts/export.mjs`、`node --test`；验收：退出码均为 0
- [x] 3.8 术语一致性检查：正文与 `reference/0001-glossary.html` 的中英译名一致；验收：抽查 10 个核心术语，译名无冲突

## 4. P3：讲次 0009–0012 与收口

- [x] 4.1 用 `teach` 生成 `lessons/0009-scaffold-and-prompt-optimization.html`：DSPy、GEPA（+6% avg、35× 更少 rollout）、STOP；验收：同 2.1
- [x] 4.2 用 `teach` 生成 `lessons/0010-automated-ai-research.html`：AI Scientist v2（6.33 分）、AIDE²（8 天 7 次）、人类闸门；验收：同 2.1
- [x] 4.3 用 `teach` 生成 `lessons/0011-failure-modes.html`：reward hacking、benchmark 污染（6–40%）、sandbagging、代理-真实差距；验收：同 2.1，至少三个失败模式各有案例
- [x] 4.4 用 `teach` 生成 `lessons/0012-state-and-governance-2026.html`：工业界实践、Anthropic/Amodei/OpenAI 立场、窄域 RSI vs 全自主 RSI；验收：同 2.1，争议结论并列不同立场
- [x] 4.5 复核 P3 全部外链与数字（同 2.4 标准）；验收：无不可达链接，关键数字可回源
- [x] 4.6 全量口径收口：`MISSION.md` 讲数写 12、`RESOURCES.md` 覆盖 12 讲、`categories.json` 登记完成；验收：课程目录内检索「12 讲」有命中，且无「待定/占位」残留
- [x] 4.7 补 `learning-records/` 一条：记录三批交付结果、仍未关闭的假设与后续维护点；验收：文件存在且写出「未验证假设」
- [x] 4.8 全量导出与测试：`node scripts/export.mjs`、`node --test`；验收：退出码均为 0，导出的 RSI 讲次数为 12

## 5. 集成验收

- [x] 5.1 结构核对：12 个 html 编号 0001–0012 连续、MISSION 四部分齐全、reference 2 份、learning-records ≥ 2 条；验收：逐项核对表无缺项
- [x] 5.2 全量链接实测：脚本抽取 12 讲所有 `http(s)` URL 并逐条请求，输出状态码清单；验收：无 4xx/5xx/连接失败（反爬挑战页视为不可用并已替换）
- [x] 5.3 事实抽查：随机抽 10 个关键数字回到论文/官方页核对；验收：10/10 一致，不一致的已改正
- [x] 5.4 手机视口手测：375 px 宽打开 12 讲与 2 份速查；验收：无横向滚动、SVG 不溢出、详情折叠可用
- [x] 5.5 提交前复查工作区：`git status`；验收：只包含 `courses/rsi/`、`courses/categories.json` 与 `openspec/changes/add-rsi-course/`，无其他改动混入

## Workflow follow-up

- 用户确认交付后归档本 change（`openspec archive add-rsi-course`）。
- 归档后按 `openspec validate --strict` 复查 `rsi-curriculum` spec 是否进入主 spec。
