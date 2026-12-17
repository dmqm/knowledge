# Tasks

## 1. 骨架与口径修正（P0，先做，否则新讲无入口）

- [x] 1.1 改 `MISSION.md`：讲数 12 → 18、速查 2 → 3、结构表新增「机制与工程深挖 0013–0018」段落、Success looks like 增补「抗 hack 评分器」与「环挂进 CI」两条、Out of scope 的「不教怎么搭流水线」改为「只教最小可跑环，不教生产级分布式训练与算力集群搭建」；验收：`Select-String -Path courses/rsi/MISSION.md -Pattern "18 讲","0013","最小可跑环"` 均有命中，且「不涉及交易指标」「不预测 AGI 时间线」两行原样保留
- [x] 1.2 改 `lessons/0012-state-and-governance-2026.html` 尾页：「课程结束」段落改为「主干到此结束，想动手从 0015 开始」，并加指向 `0013` 的链接；验收：`Select-String -Path courses/rsi/lessons/0012-*.html -Pattern "0013","0015"` 均命中
- [x] 1.3 跑一次导出确认骨架可解析：`node scripts/export.mjs`；验收：退出码 0，且导出统计的讲义数 = `lessons/` 下 html 数

## 2. P1：实验阶梯 + 0013 RLVR + 0015 验证器工程（一）

> 顺序调整：实验阶梯从 P3 提前到 P1，因为 0015 要回链 L0/L1 锚点，后建会造成相对链接校验失败。

- [x] 2.1 生成 `reference/0003-experiment-ladder.html`：L0–L5 六级，每级六字段（目标、最小实现、验收判据、预算上限、失败信号、对应讲次），各级 `h2` 带 `id="l0"`–`id="l5"` 锚点；验收：六级齐全、六字段齐全、锚点存在，`node scripts/migrate-lesson.mjs --check --course rsi` 退出码 0
- [x] 2.2 生成 `lessons/0013-rlvr-verifier-to-gradient.html`：验证器如何进梯度、可验证奖励的可行域、「RLVR 是否扩展能力」两派证据并列；开头一段「接第 4、5 讲」；验收：正文 ≥3000 字、内联 SVG ≥1 且只用 `currentColor`/CSS 变量、尾页三题带解析，正文中不出现「反向传播」「分布式训练」的展开式讲解（检索命中处须为「本讲不涉及」一句）
- [x] 2.3 生成 `lessons/0015-verifier-engineering-1.html`：从模糊目标到可执行评分器（单测、property-based、held-out、金标集、LLM-as-judge 校准与偏差），给出一段可跑的评分器骨架；验收：正文 ≥3000 字、含一段 Python 评分器代码块、回链 `reference/0003` 的 `#l0`/`#l1` 锚点存在
- [x] 2.4 复核 2.1–2.3 的外链与数字：验收：逐条 `Invoke-WebRequest -Method Head`（失败再 GET）实测并记录状态码与日期；数字回一手来源，无法核实的成本数字不写
- [x] 2.5 写 `learning-records/0003-deepen-decisions.md`：记录扩写决策、P1 后的反馈闸门、待验证假设（含「用户是否愿意装 API 跑 L0/L1」）；验收：文件存在且含「未验证假设」与「反馈条件」两节
- [x] 2.6 P1 批验收：`node scripts/migrate-lesson.mjs --check --course rsi`、`node scripts/export.mjs` 与 `node --test`；验收：三条命令退出码均 0，测试全通过（基线 112 个用例，不减少）

## 3. P2：0014 推理时自我改进 + 0016 验证器工程（二）

> 开工前提：2.5 的反馈闸门满足（用户至少跑完 L0 并给一次反馈）。

- [x] 3.1 用 `teach` 生成 `lessons/0014-inference-time-self-improvement.html`：self-consistency、self-critique、best-of-n 的收益曲线与饱和点，「花算力」与「自改进」的分界；显式指回 0004 的结论；验收：正文 ≥3000 字、含一条收益-成本曲线式 SVG、不出现推理引擎/KV cache 选型内容
- [x] 3.2 用 `teach` 生成 `lessons/0016-verifier-engineering-2.html`：反 hack 闸门与最小 harness（提案→评测→准入→回滚→预算→日志），逐条对应第 11 讲的失败模式；验收：正文 ≥3000 字、含 harness 骨架伪代码、回链实验阶梯 L2–L4、不点具体评测平台
- [x] 3.3 复核 3.1–3.2 外链与数字（同 2.4 标准）；验收：无不可达外链，2026 系统只讲能力与失败模式、不讲成本
- [x] 3.4 检查 0013–0016 串联：每讲开头「接第 N 讲」与尾页链接指向正确；验收：逐篇检查 `href` 目标存在，无 404

## 4. P3：0017 评估学 + 0018 元层 + 收口

> 开工前提：同 P2 的反馈闸门。

- [x] 4.1 用 `teach` 生成 `lessons/0017-evaluation-and-contamination.html`：污染检测（n-gram、CFD、delayed holdout）、噪声地板、显著性、可复现清单；给一个可算的最小操作；验收：正文 ≥3000 字、含一个「决策表」SVG 或表格、不写成文献综述（检测方法 ≤3 种）
- [x] 4.2 用 `teach` 生成 `lessons/0018-meta-level-and-open-rsi.html`：跨域迁移与元层累积的证据现状、独立复现准入标准、未关闭争议的读法（含 DGM 评审不可达的处理模板）；验收：正文 ≥3000 字、对未独立复现的系统逐条标注「自报」，尾页标注课程结束并回指 `reference/0003`
- [x] 4.3 `RESOURCES.md` 增补 0013–0018 六节，每节 ≥1 条带核实日期的来源；验收：`Select-String -Path courses/rsi/RESOURCES.md -Pattern "第 13 讲","第 18 讲"` 均命中
- [x] 4.4 边界扫描：0013–0018 与 0003 内检索「反向传播|分布式训练|梯度下降推导|柔光|平台报价|AGI 时间线」，命中即改写或删除；验收：扫描结果为空或均为「本讲不涉及」句式
- [x] 4.5 口径一致性：验收：`courses/rsi/` 内检索「12 讲」「2 份速查」不再作为当前口径出现（`learning-records` 历史记录除外）

## 5. 集成验收

- [x] 5.1 结构与串联一致性：按 MISSION 结构表核对 18 讲与 3 份速查逐一存在、编号连续；验收：核对表无缺项，0001→…→0012→0013→…→0018 链接闭合
- [x] 5.2 全量测试与导出：`node scripts/migrate-lesson.mjs --check --all`、`node --test`、`node scripts/export.mjs`；验收：三条命令退出码均 0，测试全通过（112 个用例基线不减少），导出的讲次数与目录一致
- [x] 5.3 静态版手测：`npx --yes serve dist` 后打开 RSI 课程；验收：18 讲可点开、实验阶梯可读、375 px 视口无横向滚动、SVG 不溢出
- [x] 5.4 外链终检：新讲与速查的外链全量再测一次；验收：无 4xx/5xx、无挑战页，记录写入 `learning-records/`
- [x] 5.5 提交前复查工作区：`git status`；验收：只含本次预期的课程文件与 `openspec/changes/deepen-rsi-course/`，无无关改动混入

## Workflow follow-up

- 用户确认交付后再归档本 change（`openspec archive deepen-rsi-course`）。
- 归档后按 `openspec validate --strict` 复查 spec 是否随归档进入主 spec。
