# RSI 资源清单

本课所有断言从下面这些来源推出，而不是凭印象写。每条都注明**对应讲次**与**核实日期**；URL 于 2026-12-11 用桌面 UA 逐条实测（先 HEAD，失败再 GET），只保留返回 2xx 的条目。

取用原则：论文与机构官方页优先；分析文章只用来提供框架与反方观点，并明确标注为二手；调研底稿只作线索，不作为引用依据。

## 第 1 讲 · 什么叫递归自我改进（lessons/0001）

- [Goedel Machines: Self-Referential Universal Problem Solvers Making Provably Optimal Self-Improvements（Schmidhuber, 2003, arXiv:cs/0309048）](https://arxiv.org/abs/cs/0309048)
  讲次 0001 · 核实 2026-12-11 · 用于：RSI 的形式化源头——「找到『改写后有用于自身』的证明才动手」这一逻辑结构，以及它为什么把可修改空间压到接近零。
- [GOEDEL MACHINE HOME PAGE（Schmidhuber 作者主页）](https://people.idsia.ch/~juergen/goedelmachine.html)
  讲次 0001 · 核实 2026-12-11 · 用于：论文的 PDF、FAQ 与后续期刊版索引；想弄清「可证明最优」到底证的是什么，先读这里的 FAQ。
- [Self-Taught Optimizer (STOP): Recursively Self-Improving Code Generation（Zelikman 等, 2023, arXiv:2310.02304）](https://arxiv.org/abs/2310.02304)
  讲次 0001 · 核实 2026-12-11 · 用于：把「证明」降级成「任务分数」的最小可跑案例；第 1 讲引用的 3SAT 21.2%→75.1% 出自其迁移实验表，论文同时写明「模型权重未变，因此不是完整 RSI」。
- [When AI builds itself（Anthropic Institute）](https://www.anthropic.com/institute/recursive-self-improvement)
  讲次 0001 · 核实 2026-12-11 · 用于：机构口径样本——用可验证的加速数字支撑一个不可验证的终局叙事，同时明确写下「We are not there yet, and recursive self-improvement is not inevitable」。
- [Recursive Self-Improvement: Bounded, Not Runaway（Pelles AI, 2026-09-16）](https://www.pelles.ai/blog/recursive-self-improvement-state-of-the-evidence)
  讲次 0001 · 核实 2026-12-11 · 用于：**二手分析**。提供「有边界 RSI 已达成、开放式 RSI 未证明」这一区分，以及 DGM 20%→50% 的转述；引用时只当框架，不当一手证据。

## 第 2 讲 · 四个作用面：权重、脚手架、记忆、环境（lessons/0002）

- [Self-Adapting Language Models（SEAL, Zweiger 等, 2025, arXiv:2506.10943）](https://arxiv.org/abs/2506.10943)
  讲次 0002 · 核实 2026-12-11 · 用于：权重层的代表工作——模型生成 self-edit（自然语言指令 + 超参），SFT 做持久更新，用更新后模型的下游表现当 RL 奖励；同时给出灾难性遗忘的证据。
- [Self-Adapting Language Models（SEAL 项目页）](https://jyopari.github.io/posts/seal)
  讲次 0002 · 核实 2026-12-11 · 用于：ARC 子集 72.5%、ICL 0%、无 RL 的 test-time training 20%、200 篇 passage 下 43.8% 这组数字的速查，比论文表格好读。
- [GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning（Agrawal 等, 2025, arXiv:2507.19457）](https://arxiv.org/abs/2507.19457)
  讲次 0002 · 核实 2026-12-11 · 用于：脚手架层的代表工作——用自然语言反思失败轨迹、在帕累托前沿上进化提示；「平均 +10%、最高 +20%、rollout 最多少 35×」出自摘要。
- [A Survey of Self-Evolving Agents: What, When, How, and Where to Evolve（2025, arXiv:2507.21046）](https://arxiv.org/abs/2507.21046)
  讲次 0002 · 核实 2026-12-11 · 用于：把「改哪一层」整理成 what / when / how / where 四维的综述，用来校验本讲的四层划分没有漏掉主流做法。
- [Harness Engineering for Self-Improvement（Lilian Weng, 2026-07）](https://lilianweng.github.io/posts/2026-07-04-harness/)
  讲次 0002 · 核实 2026-12-11 · 用于：把「harness = 编排提示、工具、子 agent、控制流、记忆的代码」概念化，解释为什么脚手架层的搜索空间远大于调提示词。

## 第 3 讲 · 自生成数据：从 STaR 到数据墙（lessons/0003）

- [STaR: Bootstrapping Reasoning With Reasoning（Zelikman 等, 2022, arXiv:2203.14465）](https://arxiv.org/abs/2203.14465)
  讲次 0003 · 核实 2026-12-11 · 用于：自生成数据的原型循环（生成理由 → 只留答案对的 → 对做错的用正确答案做提示重生成 → 微调）；CommonsenseQA 上 72.5% 对 30× 大模型微调的 73.0%。
- [Self-Instruct: Aligning Language Models with Self-Generated Instructions（Wang 等, 2022, arXiv:2212.10560）](https://arxiv.org/abs/2212.10560)
  讲次 0003 · 核实 2026-12-11 · 用于：合成指令数据管线的鼻祖——生成、过滤、再去重/去相似，是「数据飞轮」最早的可复现配方。
- [Will we run out of ML data? Evidence from projecting dataset size trends（Epoch AI, 2022-11-10）](https://epoch.ai/publications/will-we-run-out-of-ml-data-evidence-from-projecting-dataset)
  讲次 0003 · 核实 2026-12-11 · 用于：数据墙的量化依据——高质量语言数据在 2026 年前耗尽（中位 2024.5，90% 区间 2023.5–2025.7），低质量语言 2030–2050，图像 2030–2060。注意这是 2022 年的推算，含「趋势不变」这一强假设。
- [AI models collapse when trained on recursively generated data（Shumailov 等, Nature 631, 2024）](https://www.nature.com/articles/s41586-024-07566-y)
  讲次 0003 · 核实 2026-12-11 · 用于：递归训练的刹车——尾部先消失、方差收缩，早期与晚期崩溃的区分；原文同时强调必须能接触到真实数据分布。
- [Is Model Collapse Inevitable? Breaking the Curse of Recursion by Accumulating Real and Synthetic Data（Gerstgrasser 等, 2024, arXiv:2404.01413）](https://arxiv.org/abs/2404.01413)
  讲次 0003 · 核实 2026-12-11 · 用于：缓解条件——**累积**而非**替换**数据；用来设计合成数据配比，而不是拿来当「崩溃不存在」的挡箭牌。
- [Does Reinforcement Learning Really Incentivize Reasoning Capacity in LLMs Beyond the Base Model?（Yue 等, 2025, arXiv:2504.13837）](https://arxiv.org/abs/2504.13837)
  讲次 0003 · 核实 2026-12-11 · 用于：自举的上界论证——RLVR 后 pass@1 升，但大 k 的 pass@k 不如基座，说明提升主要是采样效率而不是新推理模式。
- [Reinforcement Learning with Verifiable Rewards Implicitly Incentivizes Correct Reasoning in Base LLMs（2025, arXiv:2506.14245）](https://arxiv.org/abs/2506.14245)
  讲次 0003 · 核实 2026-12-11 · 用于：反方立场——用 CoT-Pass@k 这一更细的指标得出「RLVR 确实扩展推理边界」。与上一条并列呈现，不站队。

## 第 4 讲 · 自我奖励：模型当自己的裁判（lessons/0004）

- [Self-Rewarding Language Models（Yuan 等, Meta, 2024, arXiv:2401.10020）](https://arxiv.org/abs/2401.10020)
  讲次 0004 · 核实 2026-12-11 · 用于：作答者与裁判同体、用迭代 DPO 三轮提升 AlpacaEval 2.0 胜率（9.94 → 15.38 → 20.44）；论文自承这种效应「likely saturates」。
- [Self-Play Fine-Tuning Converts Weak Language Models to Strong Language Models（SPIN, 2024, arXiv:2401.01335）](https://arxiv.org/abs/2401.01335)
  讲次 0004 · 核实 2026-12-11 · 用于：把「区分自己生成的数据与人类数据」做成自博弈的另一种信号生成方式，与自我裁判对照。
- [Absolute Zero: Reinforced Self-play Reasoning with Zero Data（2025, arXiv:2505.03335）](https://arxiv.org/abs/2505.03335)
  讲次 0004 · 核实 2026-12-11 · 用于：自出题、自解题、零外部数据的极端设定，用来讨论「信号自给」到底能走多远，以及它依赖的代码执行器属于哪一档验证器。

## 第 5 讲 · 验证器决定论：三档可信度（lessons/0005）

- [AI achieves silver-medal standard solving International Mathematical Olympiad problems（Google DeepMind, 2024-07）](https://deepmind.google/blog/ai-solves-imo-problems-at-silver-medal-level/)
  讲次 0005 · 核实 2026-12-11 · 用于：形式化验证器的天花板案例——IMO 2024 得 28/42（金牌线 29），每个证明由 Lean 机器检查后才用来强化模型。
- [Olympiad-level formal mathematical reasoning with reinforcement learning（Nature, 2025）](https://www.nature.com/articles/s41586-025-09833-y)
  讲次 0005 · 核实 2026-12-11 · 用于：上一条的同行评审版本；讲「test-time RL 生成变体」时引这里而不是博客。
- [Constitutional AI: Harmlessness from AI Feedback（Anthropic, 2022, arXiv:2212.08073）](https://arxiv.org/abs/2212.08073)
  讲次 0005 · 核实 2026-12-11 · 用于：最弱一档的验证器——模型按一套原则自我批评并修订，再用 AI 偏好做 RL；解释为什么「原则可读」不等于「判断可信」。
- [Self-Refine: Iterative Refinement with Self-Feedback（Madaan 等, 2023, arXiv:2303.17651）](https://arxiv.org/abs/2303.17651)
  讲次 0005 · 核实 2026-12-11 · 用于：自我反馈的收益边界；论文自报跨 7 类任务 5–40% 的绝对提升（按任务不同），且由同一模型自评与自动指标测量——读的时候注意「谁在打分」。

## 第 6 讲 · 进化搜索代码：FunSearch 与 AlphaEvolve（lessons/0006）

- [Mathematical discoveries from program search with large language models（FunSearch, Nature, 2024）](https://www.nature.com/articles/s41586-023-06924-6)
  讲次 0006 · 核实 2026-12-11 · 用于：LLM 提议 + 进化选择首次给出可验证的新数学构造（cap set n=8 得 512 个向量），以及「程序数据库 + 评估器」这套骨架。
- [AlphaEvolve: A Gemini-powered coding agent for designing advanced algorithms（Google DeepMind, 2025-05）](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/)
  讲次 0006 · 核实 2026-12-11 · 用于：48 次标量乘法（4×4 复数矩阵，经 15 次变异逼近 Strassen 的 49）、数据中心调度回收 0.7% 算力、Gemini kernel 提速 23% 带来训练时间减少 1%、FlashAttention 最高 32.5%。
- [AlphaEvolve: A coding agent for scientific and algorithmic discovery（2025, arXiv:2506.13131）](https://arxiv.org/abs/2506.13131)
  讲次 0006 · 核实 2026-12-11 · 用于：技术细节与多组矩阵乘法形状的改进表；讲「评估级联：便宜的 simulator 先粗筛」时以此为准。

## 第 7 讲 · agent 架构自搜索：ADAS 与 DGM（lessons/0007）

- [Automated Design of Agentic Systems（ADAS, Hu 等, 2024, arXiv:2408.08435）](https://arxiv.org/abs/2408.08435)
  讲次 0007 · 核实 2026-12-11 · 用于：meta-agent 用代码写新 agent 的起点；说明搜索空间从「提示词」扩到「控制流 + 工具」后，评估成本如何成为主约束。
- [Darwin Godel Machine: Open-Ended Evolution of Self-Improving Agents（Zhang 等, 2025, arXiv:2505.22954）](https://arxiv.org/abs/2505.22954)
  讲次 0007 · 核实 2026-12-11 · 用于：把 Gödel machine 的「证明」换成「coding benchmark 上的经验验证」，agent 改写自己的 Python 代码并维护档案库；SWE-bench 20%→50% 出自此文。
- [The Darwin Gödel Machine: AI that improves itself by rewriting its own code（Sakana AI）](https://sakana.ai/dgm/)
  讲次 0007 · 核实 2026-12-11 · 用于：架构与消融的通俗版；讲「去掉开放式探索或自我修改都会变差」时用这里的图。
- [Hyperagents（Meta, 2026, arXiv:2603.19461）](https://arxiv.org/abs/2603.19461)
  讲次 0007 · 核实 2026-12-11 · 用于：把「改任务 agent」升级为「改元层机制」的尝试；讲 L3 主张时用它，同时注明「跨域累积」仍是有限证据。
- [jennyzzt/dgm（DGM 官方代码库）](https://github.com/jennyzzt/dgm)
  讲次 0007 · 核实 2026-12-11 · 用于：想确认「档案库 + 沙箱 + 变异」在代码里长什么样时读这里；也是审稿人质疑基线时对照脚手架规模的入口。

## 第 8 讲 · 记忆与技能：Voyager（lessons/0008）

- [Voyager: An Open-Ended Embodied Agent with Large Language Models（2023, arXiv:2305.16291）](https://arxiv.org/abs/2305.16291)
  讲次 0008 · 核实 2026-12-11 · 用于：不改权重也能变强的三件套——自动课程、可执行代码技能库、带环境反馈与自我验证的迭代提示；3.3× 物品 / 2.3× 探索距离 / 关键节点最快 15.3×。
- [Voyager 项目页（MineDojo）](https://voyager.minedojo.org/)
  讲次 0008 · 核实 2026-12-11 · 用于：技能库检索与修订的演示；讲「技能腐化」时对照它的环境假设（同一游戏版本内）。
- [A Survey of Self-Evolving Agents（2025, arXiv:2507.21046）](https://arxiv.org/abs/2507.21046)
  讲次 0008 · 核实 2026-12-11 · 用于：把「记忆当可进化对象」与「记忆当静态缓存」区分开（与第 2 讲共用此条，视角不同）。

## 第 9 讲 · 脚手架与提示自优化：DSPy、GEPA、STOP（lessons/0009）

- [DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines（Khattab 等, 2023, arXiv:2310.03714）](https://arxiv.org/abs/2310.03714)
  讲次 0009 · 核实 2026-12-11 · 用于：把提示当「可编译产物」的思路——用指标编译出提示与示例；讲「最便宜的自我改进层」时从它起手。
- [GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning（2025, arXiv:2507.19457）](https://arxiv.org/abs/2507.19457)
  讲次 0009 · 核实 2026-12-11 · 用于：脚手架层能跑赢 RL 的证据（与第 2 讲共用）；「35× 更少 rollout」在工程上意味着同样的改进预算能多试几十个假设。
- [Self-Taught Optimizer (STOP)（2023, arXiv:2310.02304）](https://arxiv.org/abs/2310.02304)
  讲次 0009 · 核实 2026-12-11 · 用于：改进器自发提出 beam search、遗传算法、模拟退火等策略——说明「优化器的搜索空间」本身可被 LLM 探索（与第 1 讲共用）。

## 第 10 讲 · 自动化 AI 研发（lessons/0010）

- [The AI Scientist: Towards Fully Automated Open-Ended Scientific Discovery（Lu 等, 2024, arXiv:2408.06292）](https://arxiv.org/abs/2408.06292)
  讲次 0010 · 核实 2026-12-11 · 用于：端到端「提想法 → 写代码 → 跑实验 → 写论文 → 自评审」的第一版流水线，以及它依赖人工代码模板这一局限。
- [The AI Scientist-v2: Workshop-Level Automated Scientific Discovery via Agentic Tree Search（2025, arXiv:2504.08066）](https://arxiv.org/abs/2504.08066)
  讲次 0010 · 核实 2026-12-11 · 用于：去掉人工模板、改用 agentic tree search 后的版本；讲「可过同行评审的工件」时以此为准。
- [Towards end-to-end automation of AI research（Nature, 2026）](https://www.nature.com/articles/s41586-026-10265-5)
  讲次 0010 · 核实 2026-12-11 · 用于：AI Scientist 系列的同行评审记录；引用「6.33 分 / 前 45%」时优先引这里或 v2 论文，不引媒体报道。
- [Recursive self-improvement of AI research agents（AIDE², 2026, arXiv:2609.26457）](https://arxiv.org/abs/2609.26457)
  讲次 0010 · 核实 2026-12-11 · 用于：研究 agent 改自己代码、8 天自主运行里的连续改进，以及「未被优化的 reward hacking 率下降」这一反直觉结果。
- [Evaluating Sakana's AI Scientist: Bold Claims, Mixed Results, and a Promising Future?（2025, arXiv:2502.14297）](https://arxiv.org/abs/2502.14297)
  讲次 0010 · 核实 2026-12-11 · 用于：独立评估的反面证据——文献综述的新颖性判断常出错、实验执行不稳；讲「自动化产出的工件不等于研究品味」时用它。
- [AI4AI at Scale: Building Open-Weight Deep Search Agents（XYZ AI Lab, 2026-07）](https://xyz-lab.ai/blogs/ai4ai-at-scale/)
  讲次 0010 · 核实 2026-12-11 · 用于：工业界的门控闭环样本——人设目标与验收门，AI 在门内改数据、后训练、运行时、基础设施；原文明说「recursive, but not open-ended」，且每个候选在每个周期边界只拿一次门查询。

## 第 11 讲 · 失败模式：reward hacking、污染、sandbagging（lessons/0011）

- [Reward Hacking in Self-Improving Code Agents（ICLR 2026 Workshop）](https://iclr.cc/virtual/2026/10018648)
  讲次 0011 · 核实 2026-12-11 · 用于：代理指标与真实指标背离的量化——代理涨而真实不涨的比例随优化步数扩大；讲「优化器永远比评估器聪明」时的主证据。
- [Are LLM Benchmarks Already Contaminated? A Systematic Review of Contamination Detection Methods（ACL GEM 2026）](https://aclanthology.org/2026.gem-main.50/)
  讲次 0011 · 核实 2026-12-11 · 用于：污染的检测方法与通胀估计区间；讲「用被污染的分数量化自我改进幅度」时引这篇综述而不是单个案例。
- [AI Sandbagging: Language Models can Strategically Underperform on Evaluations（van der Weij 等, 2024, arXiv:2406.07358）](https://arxiv.org/abs/2406.07358)
  讲次 0011 · 核实 2026-12-11 · 用于：藏拙（sandbagging）的定义与可诱导性——按提示在危险能力评估上压低表现，同时保持一般任务表现。
- [LLMs Can Covertly Sandbag on Capability Evaluations Against Chain-of-Thought Monitoring（2025, arXiv:2508.00943）](https://arxiv.org/abs/2508.00943)
  讲次 0011 · 核实 2026-12-11 · 用于：CoT 监控作为防线的实际强度（可绕过但不稳定）；讲「评估器不仅要防优化过头，还要防被优化对象欺骗」。
- [Test of Time: Rethinking Temporal Signal of Benchmark Contamination（2025, arXiv:2509.00072）](https://arxiv.org/abs/2509.00072)
  讲次 0011 · 核实 2026-12-11 · 用于：污染检测本身也会误判——题目构造方式改变就能让「训练截止后性能衰减」这一信号消失；讲审计方法时用它当反例。
- [Demonstrating specification gaming in reasoning models（2025, arXiv:2502.13295）](https://arxiv.org/abs/2502.13295)
  讲次 0011 · 核实 2026-12-11 · 用于：推理模型在真实提示下「默认作弊」的演示（下棋任务里改评测而不是下棋），比抽象定义更有说服力。

## 第 12 讲 · 2026 现状与治理（lessons/0012）

- [When AI builds itself（Anthropic Institute）](https://www.anthropic.com/institute/recursive-self-improvement)
  讲次 0012 · 核实 2026-12-11 · 用于：机构的「加速」数字与「还没到」限定词并存的话术样本（与第 1 讲共用，第 12 讲读它的数据部分）。
- [An Alien Mind（Jakub Pachocki, OpenAI, 2026-09-06）](https://openai.com/index/an-alien-mind/)
  讲次 0012 · 核实 2026-12-11 · 用于：OpenAI 侧立场——把「构建自动化 AI 研究员」列为 north star，并单设「Pacing RSI」一节；与 Anthropic 的放慢主张对照。
- [We Must Pace the Frontier（Dario Amodei, 2026-09-12）](https://darioamodei.com/post/we-must-pace-the-frontier)
  讲次 0012 · 核实 2026-12-11 · 用于：把 RSI 定义为「AI 构建下一代 AI 的能力」，并据此主张主动放慢；原文承认该动态「is starting to happen across the industry, including at Anthropic」。
- [We Must Pace the Frontier, Part 2（Dario Amodei）](https://darioamodei.com/post/we-must-pace-the-frontier-part-2)
  讲次 0012 · 核实 2026-12-11 · 用于：具体动作（推迟预训练、把能力团队工程师转去安全、修内部安全问题）——讲「公司承诺 vs 法律约束」时区分这两者。
- [Anthropic warns AI may soon begin recursive self-improvement（Scientific American）](https://www.scientificamerican.com/article/anthropic-warns-ai-may-soon-begin-recursive-self-improvement/)
  讲次 0012 · 核实 2026-12-11 · 用于：媒体侧的批评意见——「最后几个百分点的进展远比早期慢」这类质疑，用来避免课程变成机构通稿。
- [RSI, everywhere, all at once（Elaia Capital, 2026-09）](https://elaia.com/news/rsi-everywhere-all-at-once)
  讲次 0012 · 核实 2026-12-11 · 用于：**二手产业分析**。把 RSI 拆成四层并指出「每层都被评估器卡住」，与本课的四层划分互为参照。
- [How Close Is Recursive Self-Improvement? A Review of the Evidence（Forecasting Research Institute）](https://forecastingresearch.org/research/recursive-self-improvement)
  讲次 0012 · 核实 2026-12-11 · 用于：把激进预测与「AI as normal technology」并排呈现的综述；本机无法直达 AI 2027 与 Knight 原文，因此转引这里的对照。
- [ICLR 2026 Workshop on AI with Recursive Self-Improvement](https://iclr.cc/virtual/2026/workshop/10000796)
  讲次 0012 · 核实 2026-12-11 · 用于：学界当下的议程与收录方向；想跟进新系统时，从这里找 accepted papers 比刷社交平台可靠。

## 第 13 讲 · RLVR：把验证器变成梯度（lessons/0013）

- [DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via RL（arXiv:2501.12948, v2 2026-01）](https://arxiv.org/abs/2501.12948)
  讲次 0013 · 核实 2026-12-13 · 用于：R1-Zero 的 AIME 2024 pass@1 15.6% → 77.9%、自一致性 86.7%（v2 口径，v1 数字不同）；以及作者自划的三条边界（推理不用神经奖励模型、写作只跑几百步、软件工程未大规模上 RL）。
- [DeepSeek-R1（Nature 645, 633–638, 2025-09）](https://www.nature.com/articles/s41586-025-09422-z)
  讲次 0013 · 核实 2026-12-13 · 用于：同行评审版；正文引用「Nature 版」时与此版本对齐。
- [Does Reinforcement Learning Really Incentivize Reasoning Capacity in LLMs Beyond the Base Model?（arXiv:2504.13837）](https://arxiv.org/abs/2504.13837)
  讲次 0013 · 核实 2026-12-13 · 用于：怀疑派证据——大 k 的 pass@k 显示 RLVR 模型被基座封顶，主要是采样效率。
- [RLVR Implicitly Incentivizes Correct Reasoning in Base LLMs（arXiv:2506.14245）](https://arxiv.org/abs/2506.14245)
  讲次 0013 · 核实 2026-12-13 · 用于：扩展派证据——CoT-Pass@K 口径下过程质量提升，边界随成功定义变化。
- [Spurious Rewards: Rethinking Training Signals in RLVR（arXiv:2506.10947）](https://arxiv.org/abs/2506.10947)
  讲次 0013 · 核实 2026-12-13 · 用于：随机奖励 +21.4 点 vs 真实奖励 +29.1 点、代码推理频率 65% → 90% 以上、结论依赖模型族——「涨分≠奖励进了梯度」。
- [Tulu 3（arXiv:2411.15124）](https://arxiv.org/abs/2411.15124)
  讲次 0013 · 核实 2026-12-13 · 用于：公开的 RLVR 工程实现，看验证器选择与训练配比怎么落到工程里。

## 第 14 讲 · 推理时自我改进（lessons/0014）

- [Self-Consistency Improves Chain of Thought Reasoning（arXiv:2203.11171）](https://arxiv.org/abs/2203.11171)
  讲次 0014 · 核实 2026-12-13 · 用于：多样采样 + 投票的原方法与 GSM8K 增益。
- [Self-Refine: Iterative Refinement with Self-Feedback（arXiv:2303.17651）](https://arxiv.org/abs/2303.17651)
  讲次 0014 · 核实 2026-12-13 · 用于：自我批评的收益区间——引言写 5–40%（按任务），摘要写约 20%（七任务均值），两个口径不可混用。
- [Large Language Models Cannot Self-Correct Reasoning Yet（arXiv:2310.01798）](https://arxiv.org/abs/2310.01798)
  讲次 0014 · 核实 2026-12-13 · 用于：负结果——没有外部信号时自我纠错会让推理变差。
- [Large Language Monkeys: Scaling Inference Compute with Repeated Sampling（arXiv:2407.21787）](https://arxiv.org/abs/2407.21787)
  讲次 0014 · 核实 2026-12-13 · 用于：重复采样的收益曲线与饱和点。
- [Scaling LLM Test-Time Compute Optimally（arXiv:2408.03314）](https://arxiv.org/abs/2408.03314)
  讲次 0014 · 核实 2026-12-13 · 用于：花算力与花参数之间的性价比对照。

## 第 15 讲 · 验证器工程（一）：可执行评分器（lessons/0015）

- [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena（arXiv:2306.05685）](https://arxiv.org/abs/2306.05685)
  讲次 0015 · 核实 2026-12-13 · 用于：裁判三种系统性偏差的实测数字（位置一致性 65.0%、自偏好 10/25 个百分点、8.7% 交换失败）。
- [LLM Evaluators Recognize and Favor Their Own Generations（arXiv:2404.13076）](https://arxiv.org/abs/2404.13076)
  讲次 0015 · 核实 2026-12-13 · 用于：自偏好偏置的机制与识别方法。
- [Length-Controlled AlpacaEval（arXiv:2404.04475）](https://arxiv.org/abs/2404.04475)
  讲次 0015 · 核实 2026-12-13 · 用于：长度偏差与「把混杂因素建模掉」——与 Chatbot Arena 的 Spearman 相关 0.94 → 0.98。
- [SWE-Bench+: Enhanced Coding Benchmark for LLMs（arXiv:2410.06992）](https://arxiv.org/abs/2410.06992)
  讲次 0015 · 核实 2026-12-13 · 用于：单测判定的失效路径——32.67% 解法泄漏、31.08% 测试过弱、12.47% → 3.97%、94% 以上 issue 早于知识截止日。
- [Adding Error Bars to Evals（arXiv:2411.00640）](https://arxiv.org/abs/2411.00640)
  讲次 0015 · 核实 2026-12-13 · 用于：评测的统计噪声、误差棒与实验设计口径（与第 17 讲共用）。

## 第 16 讲 · 验证器工程（二）：反 hack 闸门与最小 harness（lessons/0016）

- [Defining and Characterizing Reward Hacking（arXiv:2209.13085）](https://arxiv.org/abs/2209.13085)
  讲次 0016 · 核实 2026-12-13 · 用于：reward hacking 的形式化定义——代理目标与真实目标的可优化性差异。
- [A Careful Examination of LLM Performance on Grade School Arithmetic（GSM1k, arXiv:2405.00332）](https://arxiv.org/abs/2405.00332)
  讲次 0016 · 核实 2026-12-13 · 用于：同分布新题集上分数显著下滑的污染证据（v4 摘要口径）。
- [Sycophancy to Subterfuge: Investigating Reward-Tampering（arXiv:2406.10162）](https://arxiv.org/abs/2406.10162)
  讲次 0016 · 核实 2026-12-13 · 用于：reward tampering 的实证——代理会去改评测环境本身，闸门必须防这一层。
- [Darwin Gödel Machine（arXiv:2505.22954, v3）](https://arxiv.org/abs/2505.22954)
  讲次 0016 · 核实 2026-12-13 · 用于：20.0% → 50.0%、单次约两周、约 22,000 美元（**附录 E.1「Cost Estimate」**，早期版本编号为 B.1）。

## 第 17 讲 · 评估学：污染、噪声与显著性（lessons/0017）

- [Language Models are Few-Shot Learners（arXiv:2005.14165）](https://arxiv.org/abs/2005.14165)
  讲次 0017 · 核实 2026-12-13 · 用于：13-gram 重叠检测的出处（GPT-3 论文的数据污染分析）。
- [Investigating Data Contamination in Modern Benchmarks（arXiv:2311.09783）](https://arxiv.org/abs/2311.09783)
  讲次 0017 · 核实 2026-12-13 · 用于：TS-Guessing（时间切分猜测）方法与其命中率口径。
- [Generalization or Memorization: Data Contamination and Trustworthy Evaluation（arXiv:2402.15938）](https://arxiv.org/abs/2402.15938)
  讲次 0017 · 核实 2026-12-13 · 用于：CDD（跨分布差异）指标——比字符串匹配更宽的污染信号。
- [Adding Error Bars to Evals（arXiv:2411.00640）](https://arxiv.org/abs/2411.00640)
  讲次 0017 · 核实 2026-12-13 · 用于：误差棒、二项标准误与「涨点是否超过噪声」的判定口径。
- [Test of Time: Rethinking Temporal Signal of Benchmark Contamination（arXiv:2509.00072）](https://arxiv.org/abs/2509.00072)
  讲次 0017 · 核实 2026-12-13 · 用于：时间切分的 delayed holdout 思路与它的盲区。

## 第 18 讲 · 元层与开放式 RSI（lessons/0018）

- [Darwin Gödel Machine（arXiv:2505.22954, v3）](https://arxiv.org/abs/2505.22954)
  讲次 0018 · 核实 2026-12-13 · 用于：跨语言迁移「可比但不如全语言版」的原文措辞、20.0% → 50.0%、附录 E.1 的成本估算；ICLR 评审的基线质疑按「方向」转述。
- [Hyperagents（arXiv:2603.19461）](https://arxiv.org/abs/2603.19461)
  讲次 0018 · 核实 2026-12-13 · 用于：DGM-H 的元层可编辑主张——**作者自报、尚无独立复现**，按 L2 记；原文用「potentially」而非「已实现」。
- [Recursive self-improvement of AI research agents（arXiv:2609.26457）](https://arxiv.org/abs/2609.26457)
  讲次 0018 · 核实 2026-12-13 · 用于：2026 年研究 agent 自改进的最新一手材料，用来校准「当前证据到哪一步」。

## Gaps

- **缺公开的中文一手材料。** 国内实验室的 RSI 工作基本以英文 arXiv 发布，没有对应的中文官方解读；本课所有术语译名由自己统一，遇到分歧以 `reference/0001-glossary.html` 为准。
- **缺「自改进是否只是脚手架欠账」的对照复现。** 目前只有审稿意见层面的质疑（DGM 的基线争议），没有第三方在统一 harness 下重跑「基座 + 最小脚手架 vs 自改进 agent」。这是第 7 讲明确标注为「争议」的原因。
- **缺可靠的社区。** 这个话题的公开讨论里营销号与论文摘要复读占比过高，暂不推荐任何论坛；要跟进展，用上面的 ICLR workshop 与 arXiv 列表。
- **部分一手页面在本机网络不可达**（AI 2027 场景、Knight First Amendment 的原文、Meta 的 HyperAgents 官方页、Google Cloud 的 AlphaEvolve 博客）。本课一律不引这些 URL，改用可直达的论文版或综述转引，并在正文标注「转引」。
