# Design

## Context

knowledge 是零依赖 Node 学习门户，`courses/` 下每个子目录即一门课，含 `MISSION.md`、`lessons/*.html`、`reference/*.html`、`learning-records/*.md`，门户自动扫描收录；分组由 `courses/categories.json` 控制。现有 13 门课，讲数 6–18，内容标准为「整本书深度」：单讲 2500–4000 字、机制 + 真实案例 + 决策链、内联 SVG、外链核实；内容只能由 `teach` 技能生成，不手写。动机见 `proposal.md - Why`，验收要求见 `specs/rsi-curriculum/spec.md`。

已确认的素材与约束：

- 调研 memo（仓库外，9052 字、63 个来源逐条实测）给出 12 讲大纲、每讲论点/案例/关键数字/SVG 建议，是本次内容的起点，不是已验收的成品。
- memo 中 5 个来源在本机不可达（ai-2027、knightcolumbia、Meta HyperAgents 页、Google Cloud AlphaEvolve 博客、Wikipedia RSI 页），实施时必须替换或转引一手来源。
- 现有课程以中文正文 + 英文术语为主，术语译名需要统一。
- 仓库不允许手写课程文件，也不新增位图；示意图一律内联 SVG。

## Goals / Non-Goals

**Goals:**

- 12 讲形成一条连续叙事：定义 → 机制 → 系统 → 失败模式 → 治理，而不是 12 篇互不相干的论文摘要。
- 每讲的数字、案例、引文都能回到一手来源，交付前重新实测链接。
- 分批交付，每批可独立验收并在门户里跑通，避免一次写完 12 讲才发现方向偏差。

**Non-Goals:**

- 不把课程做成「实现一个 RSI 系统」的工程训练营；读者目标是能判断、能评估、能识别风险，不是复现 AlphaEvolve。
- 不覆盖交易技术指标 RSI（Relative Strength Index）；同名歧义在 MISSION 与术语表首条声明。
- 不修改 `server.mjs`、`lib/`、`public/` 或任何前端逻辑；不新增依赖与构建步骤。
- 不在本次引入课程搜索、推荐、进度联动等产品功能。

## Decisions

### D1：单门 12 讲课程，不拆系列

门户现有单课讲数 6–18，12 讲落在常见区间；memo 的 12 讲本身就是一条从定义到治理的连续论证，拆成系列会割裂叙事。备选「拆成 3 门 4 讲小课」已否决：每门都要独立 MISSION 与入门讲，重复成本高。

### D2：课程目录用 `rsi`，标题与 MISSION 负责消歧

`courses/rsi/` 短、与用户原词一致、URL 友好。代价是与交易指标同名，因此在 `MISSION.md` 标题写「深入 RSI：递归自我改进」、术语表首条声明「本课程不涉及 Relative Strength Index」。备选 `recursive-self-improvement` 更明确但过长，且与用户日常称呼不一致。

### D3：内容生产走 `teach`，12 讲分三批

- P1（骨架 + 1–3 讲）：MISSION、RESOURCES、术语表、第 1 讲（定义）、第 2 讲（四个作用面）、第 3 讲（自生成数据）。
- P2（机制 4–8 讲）：自我奖励、验证器、进化搜索代码、agent 架构搜索、记忆与技能。
- P3（系统与治理 9–12 讲 + 收口）：脚手架自优化、自动化 AI 研发、失败模式、2026 现状与治理；补第二份速查「判断框架」，全量口径收口。

每批结束跑一次 `node scripts/export.mjs` 与 `node --test`，确认门户能收录、页面能导出，再开下一批。

### D4：来源分级与复核

- 一手优先：论文（arXiv/OpenReview/会议页）、机构官方博客（DeepMind、Anthropic、OpenAI、Meta）、项目主页。
- memo 只提供线索与待核数字；课程内每个外链重新 `HEAD/GET` 实测，不可达即替换或删除。
- 数字标注来源与日期（如「AlphaEvolve，2025-05，48 次乘法」），不写「据研究」这类无出处表述。
- 对争议性结论（如「RSI 是否已发生」）并列不同立场，不替读者下绝对判断。

### D5：示意图与视觉

每讲至少一个内联 SVG，沿用门户 CSS 变量与 `currentColor`，不写死颜色；不新增位图文件。SVG 只承担结构关系（作用面堆栈、验证器三档、档案树、代理-真实差距曲线），不做装饰性插图。

### D6：参考文档配置两份

- `reference/0001-glossary.html`：RSI 术语表（RSI、Gödel machine、self-rewarding、verifier、reward hacking、sandbagging 等），统一中英译名。
- `reference/0002-judgment-framework.html`：memo 的五级量表 + 验证器三档 + 一个可复用的判断框架，作为结课工具。

不硬凑更多速查页，避免产水页。

### D7：分类新开「智能与未来」组

现有分组（财富与社会、经济与金融、认知与工作、身体与健康、摄影与审美、媒介与批判、网络与协议）都不适合 AI 前沿主题；新组后续还能容纳其他 AI 课程。备选「放进认知与工作」已否决：那组是认知科学与工程实践，不是 AI 前沿。

## Risks / Trade-offs

- [数字或论文结论出错] → 每讲数字标注一手来源与日期；交付前逐条实测链接；memo 的验证结论不直接搬进课程。
- [写成技术 hype 或论文综述] → 强制「机制—案例—决策链—失败模式」四段式，每讲落到「这个系统的边界在哪、什么时候不该信它」。
- [12 讲跨会话质量漂移] → 三批交付，每批先验收再继续；P1 先立文风与骨架。
- [与交易 RSI 混淆] → MISSION 副标题、术语表首条、首页简介三处声明。
- [来源不可达导致讲次缺证据] → 优先用 arXiv 与机构官方页；不可达源按 memo 的替代清单处理。
- [安全与治理话题争议] → 第 11–12 讲并列不同立场，区分「窄域有边界 RSI」与「全自主 RSI」，不做确定性预言。

## Migration Plan

纯新增内容：合并后门户自动收录，`categories.json` 增加一组。回滚 = 删除 `courses/rsi/` 并从 `courses/categories.json` 移除「智能与未来」分组（若该组无其他课程则整组移除）。无数据迁移、无服务端变更。

## Open Questions

- 是否在课程内加入可运行的 notebook / 小实验？默认不加（Non-Goals），如后续需要，作为独立 change 另议。
- 课程封面色与图标是否补齐，按门户现有主题在实现阶段决定，不影响规格与任务拆分。
