# AI 小说写作资源清单（RESOURCES.md）

本课所有关于模型能力、失败模式、写作手艺、出版与版权事实的关键陈述，都从下面这些来源推出，而不是凭印象写。每条给出**标题、URL、对应讲次、核实日期、证据层级**与用途；同一讲次内按「先机制、后手艺、再案例」排序。

所有 URL 于 **2026-12-11** 由本机 Node 26 脚本逐条请求实测（先 HEAD，非 2xx 或 405 再 GET，浏览器 UA），只收录返回 2xx 且正文不是反爬挑战页 / 地区封锁页的地址。本次共 50 条、50 个 URL，失败 0。实测中不可用的域名（如维基百科、Google 系文档、Purdue OWL、Reddit 与部分写作中心）会返回连接超时、ECONNRESET 或 403 挑战页，**一律不收录**；Anthropic 文档站在本机返回 200 但正文是「App unavailable in region」，按不可用处理。

证据层级只用下面几档，正文引用时必须标出所属档：

1. **官方文档** —— 模型或工具厂商的官方文档、发布页与规格表（OpenAI、微软 Azure/Foundry 的 OpenAI 文档、DeepSeek、Obsidian、GitHub、Git、Ollama）。
2. **可复现评测** —— 有公开方法与数据的评测论文。本课引用的 arXiv 论文均为**预印本，未经同行评议**，讲义引用时注明「预印本」并区分「论文自己的实验结论」与「厂商宣称」。
3. **同行评议** —— ACL Anthology 收录的 ACL / EMNLP 会议论文。
4. **出版行业规范** —— 美国版权局、联邦公报、作者协会、编剧工会等机构的政策文件、指南与合同立场。**这些不是法律意见**，只用来讲原则、流程与提问方式。
5. **写作手艺经典** —— Project Gutenberg 收录的一手文本（原著译本），用于讲结构、文体与修辞的传统依据；它们是手艺共识，不是实验证据。
6. **社区经验** —— 写作社群的公开教程（Scribophile Academy，有署名作者但非学术证据）。只用于可操作技巧与行业惯例，冲突时以更高层级为准。

> 说明：本清单刻意不引「一键生成小说」「绕过检测」类内容，也不收录无法验证的营销页。模型能力与定价会变，讲次 0001 与 0011 的条目维护时优先复核；复核方法就是重跑这份清单的测链脚本。

## 第 1 讲 · 模型能力边界与失败模式（lessons/0001）

- [GPT-4（OpenAI 官方发布页）](https://openai.com/index/gpt-4-research/)
  讲次 0001 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：本讲「能力断言必须回源」的示范条目——官方在同一页既写基准表现，也写局限（幻觉、上下文窗口、不能从交互中持续学习）。讲义只引局限段落，不引具体分数。
- [Foundry Models sold by Azure（微软官方模型目录）](https://learn.microsoft.com/en-us/azure/ai-services/openai/concepts/models)
  讲次 0001 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：「同一模型族的不同版本，上下文窗口与最大输出并不相同」这一事实基准。本讲只用它的规格字段（上下文、输出上限、模态），并把核对日期写在断言旁。
- [Prompt engineering techniques（微软官方提示词指南）](https://learn.microsoft.com/en-us/azure/ai-services/openai/concepts/prompt-engineering)
  讲次 0001 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：区分「模型能力不足」与「指令没写清」——官方列出的 system 消息、few-shot 示例、grounding、明确输出结构，正是本讲失败诊断表的第一层排查项。
- [A Survey on Hallucination in Large Language Models（arXiv 2311.05232，预印本）](https://arxiv.org/abs/2311.05232)
  讲次 0001 · 核实 2026-12-11 · 证据层级：可复现评测（综述，未同行评议）· 用于：失败模式的分类学（事实冲突、凭空捏造、无关输出）与检测/缓解手段的索引。本讲把它当「地图」用，具体数字一律回到原始实验，不引综述里的二手结论。

## 第 2 讲 · 故事构件（lessons/0002）

- [The Poetics of Aristotle（Project Gutenberg 全文）](https://www.gutenberg.org/ebooks/1974)
  讲次 0002 · 核实 2026-12-11 · 证据层级：写作手艺经典 · 用于：情节作为故事的骨架、或然律与必然律、突转与发现。本讲用它说明「结构先于辞藻」，并明确这是转译本、年代久远，只取结构性概念，不把其中的体裁分类当现代规范。
- [The Parts of a Story: 10 Critical Elements of a Story Explained（Scribophile Academy）](https://www.scribophile.com/academy/the-parts-of-a-story-10-critical-elements-of-a-story-explained)
  讲次 0002 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：主角、目标、冲突、赌注、弧光等构件的可操作清单；本讲「故事引擎」模板的字段来源之一，字段顺序按本课流水线重排，不照抄。
- [What is Plot? Definition, Examples & 10+ Types of Story Plots（Scribophile Academy）](https://www.scribophile.com/academy/what-is-plot)
  讲次 0002 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：情节是「因果链」而不是「事件清单」这一判据，以及常见情节类型的读者预期。本讲用它做「你的三句话里有没有因为所以」的自检。
- [What is Conflict in a Story? Definition & 4 Types of Conflict（Scribophile Academy）](https://www.scribophile.com/academy/what-is-conflict)
  讲次 0002 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：冲突的四种来源（人与人、人与自我、人与社会、人与自然/技术）与「冲突必须有代价」。本讲要求故事引擎的「阻力」字段能落到其中一类。

## 第 3 讲 · 设定圣经（lessons/0003）

- [Worldbuilding: The Ultimate Guide (Plus a Template)（Scribophile Academy）](https://www.scribophile.com/academy/what-is-worldbuilding)
  讲次 0003 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：世界规则的写法与「过度设定」的典型症状；本讲的设定表字段（规则、代价、禁止项、读者已知/角色已知）在此基础上去掉了纯装饰性条目。
- [What is Verisimilitude? The Secret Ingredient to Any Great Story（Scribophile Academy）](https://www.scribophile.com/academy/what-is-verisimilitude-the-secret-ingredient-to-any-great-story)
  讲次 0003 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：可信感来自「具体 + 后果一致」，而不是设定数量。本讲用它反驳「设定越多越真实」的常见误区。
- [Internal links（Obsidian 官方帮助）](https://help.obsidian.md/links)
  讲次 0003 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：用双向链接与别名维护设定库的具体做法（人物条目 ↔ 章节条目），以及「链接即一致性检查」的操作路径。工具无关版本见讲义正文。
- [About repositories（GitHub 官方文档）](https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories)
  讲次 0003 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：为什么设定圣经要放进版本库——每次修改都有提交记录，改设定时能查到「哪一章之前是按旧规则写的」。本讲只讲概念，不绑定 GitHub 托管。

## 第 4 讲 · 构思与前提（lessons/0004）

- [How to Write a Logline for a Book（Scribophile Academy）](https://www.scribophile.com/academy/how-to-write-a-logline-for-a-book)
  讲次 0004 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：logline 的四要素（主角、目标、障碍、利害）与常见写法。本讲的「10 个前提变体」提示词要求每个变体都能压成一句 logline，判据来自这里。
- [How to Pitch a Book Idea to a Literary Agent（Scribophile Academy）](https://www.scribophile.com/academy/the-pitch)
  讲次 0004 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：提案里的卖点、可比较作品（comps）与读者定位。本讲把它改造成「前提压力测试」的市场预期维度：这个点子像谁、卖给谁、凭什么现在写。
- [What Makes a Good Story? 15 Elements Your Story Needs (and 3 to Avoid!)（Scribophile Academy）](https://www.scribophile.com/academy/what-makes-a-good-story)
  讲次 0004 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：筛选前提变体时的判据清单，以及三类要避免的问题（无代价、主角被动、主题先行）。本讲要求淘汰时写下违反了哪一条，而不是凭感觉删。

## 第 5 讲 · 大纲工程（lessons/0005）

- [How to Write a Plot Outline: 7 Approaches to Outlining（Scribophile Academy）](https://www.scribophile.com/academy/how-to-write-a-plot-outline)
  讲次 0005 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：七种大纲法的适用场景与取舍。本讲不推荐「唯一正确」的大纲法，而要求按项目长度与改稿预算选一种。
- [How to Plot a Story Using the Snowflake Method（Scribophile Academy）](https://www.scribophile.com/academy/how-to-plot-a-story-using-the-snowflake-method)
  讲次 0005 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：逐层扩展（一句话 → 一段 → 人物 → 场景）的展开顺序。本讲的「AI 生成 + 人工裁剪」流程直接借这个层级：每层只让模型扩展一层。
- [The Three-Act Structure: What It Is and How to Write It, with Examples（Scribophile Academy）](https://www.scribophile.com/academy/what-is-the-three-act-structure)
  讲次 0005 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：三幕与转折点的位置参照。本讲用它做「章节钩子是否落在转折点上」的检查，不把三幕当唯一结构。
- [How to Outline a Novel: The Complete Guide（Scribophile Academy）](https://www.scribophile.com/academy/how-to-outline-a-novel)
  讲次 0005 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：从前提、人物到章节的大纲流程与常见坑（章章平铺、钩子全在结尾、伏笔无回收）。本讲缺口检查表以它的坑位为底稿。
- [Re3: Generating Longer Stories With Recursive Reprompting and Revision（arXiv 2210.06774，预印本）](https://arxiv.org/abs/2210.06774)
  讲次 0005 · 核实 2026-12-11 · 证据层级：可复现评测（预印本）· 用于：「先生成计划、再逐段扩写、最后检索式重写」能提升长文连贯性这一机制证据。本讲据此解释为什么必须把大纲当上下文反复注入，而不是一次性生成全书。

## 第 6 讲 · 人物与对话（lessons/0006）

- [What Are Character Arcs and How to Write Them, with Examples（Scribophile Academy）](https://www.scribophile.com/academy/what-are-character-arcs-and-how-to-write-them-with-examples)
  讲次 0006 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：正向弧、负向弧、平弧的区分与触发事件。本讲要求人物卡必须写「变化前 / 变化后 / 触发事件」，字段来自这里。
- [How to Write Dialogue: Rules, Examples, and 8 Tips for Engaging Dialogue（Scribophile Academy）](https://www.scribophile.com/academy/how-to-write-dialogue)
  讲次 0006 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：对话的信息投放、潜台词与「别让人物互相解释设定」。本讲对话诊断清单的前五条以此改写。
- [Personalizing Dialogue Agents: I have a dog, do you have pets too?（arXiv 1801.07243，预印本）](https://arxiv.org/abs/1801.07243)
  讲次 0006 · 核实 2026-12-11 · 证据层级：可复现评测（预印本）· 用于：人物设定（persona）进入对话后模型经常不一致、跑偏或复读。本讲据此解释「人物卡为什么要短、要可检索、要每轮复述关键项」。
- [RECAP: Retrieval-Enhanced Context-Aware Prefix Encoder for Personalized Dialogue Response Generation（ACL 2023）](https://aclanthology.org/2023.acl-long.468/)
  讲次 0006 · 核实 2026-12-11 · 证据层级：同行评议 · 用于：把人物设定与前文当作可检索上下文，能改善个性化与一致性。本讲用它支持「检索式人物卡」的做法，同时提醒这是研究系统的结论，不等于产品开箱即用。

## 第 7 讲 · 场景写作（lessons/0007）

- [Formula and the 3-Minute Scene（Scribophile Academy）](https://www.scribophile.com/academy/formula-and-the-3-minute-scene)
  讲次 0007 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：场景单元的目标—冲突—转折结构，以及短场景的写作公式。本讲「场景细纲」模板的四行（目标、阻碍、转折、余波）由它改写。
- [Using the Subtext of Body Language in Storytelling（Scribophile Academy）](https://www.scribophile.com/academy/using-the-subtext-of-body-language-in-storytelling)
  讲次 0007 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：用身体语言承载潜台词，替代「他感到很紧张」式直述。本讲讲「生成后先删什么」时用它做示范。
- [Place in Fiction: The Power of Setting as Character（Scribophile Academy）](https://www.scribophile.com/academy/place-in-fiction)
  讲次 0007 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：地点如何参与冲突（限制行动、提供资源、暴露阶层）。本讲要求场景细纲里写「地点制造了什么麻烦」。
- [Co-Writing Screenplays and Theatre Scripts with Language Models: An Evaluation by Industry Professionals（arXiv 2209.14958，预印本）](https://arxiv.org/abs/2209.14958)
  讲次 0007 · 核实 2026-12-11 · 证据层级：可复现评测（预印本）· 用于：层级化生成（logline → 人物 → 场景）对可控性的作用，以及行业从业者对小样本输出的评价。本讲同时标注其样本量小、结论不能外推为「AI 能写剧本」。

## 第 8 讲 · 文风控制（lessons/0008）

- [The Elements of Style（Project Gutenberg 全文）](https://www.gutenberg.org/ebooks/37134)
  讲次 0008 · 核实 2026-12-11 · 证据层级：写作手艺经典 · 用于：删冗余、少被动、把否定句改成肯定句等可执行的文体规则。本讲明确这是 1918 年的规范，部分条目已过时（如对被动语态的绝对禁令），只取仍站得住的部分。
- [What is a Writer's Voice & Tips for Finding Your Writing Voice（Scribophile Academy）](https://www.scribophile.com/academy/what-is-a-writers-voice)
  讲次 0008 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：声音由句长、视角、用词与节奏构成，而不是形容词堆叠。本讲的「文风样本卡」字段（句长分布、叙述距离、常用句式）以此为基础。
- [Dialogue Tag Format: What are Speech Tags? With Examples（Scribophile Academy）](https://www.scribophile.com/academy/he-said-she-said-dialog-tags-and-using-them-effectively)
  讲次 0008 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：对话标签的克制用法——模型最容易在这里产出「他咬牙切齿地咆哮道」式的 AI 腔。本讲 AI 腔特征表收录了这一条。
- [Art or Artifice? Large Language Models and the False Promise of Creativity（arXiv 2309.14556，预印本）](https://arxiv.org/abs/2309.14556)
  讲次 0008 · 核实 2026-12-11 · 证据层级：可复现评测（预印本）· 用于：现有「创造力评测」的效度问题，以及模型输出偏套路化的实验观察。本讲讲「AI 腔」时用它当证据，同时说明论文的立场是批评评测方法，不是给模型打分。

## 第 9 讲 · 长文连续性与一致性（lessons/0009）

- [Lost in the Middle: How Language Models Use Long Contexts（arXiv 2307.03172，预印本）](https://arxiv.org/abs/2307.03172)
  讲次 0009 · 核实 2026-12-11 · 证据层级：可复现评测（预印本）· 用于：关键信息位于长上下文中间时准确率明显下降（U 形曲线）。本讲据此要求「设定与前情放在开头和结尾各一遍」。
- [RULER: What's the Real Context Size of Your Long-Context Language Models?（arXiv 2404.06654，预印本）](https://arxiv.org/abs/2404.06654)
  讲次 0009 · 核实 2026-12-11 · 证据层级：可复现评测（预印本）· 用于：标称上下文窗口 ≠ 有效上下文长度；多数模型在远小于标称长度时就开始退化。本讲的「章节摘要链」就是为了压缩所需上下文。
- [LongBench: A Bilingual, Multitask Benchmark for Long Context Understanding（arXiv 2308.14508，预印本）](https://arxiv.org/abs/2308.14508)
  讲次 0009 · 核实 2026-12-11 · 证据层级：可复现评测（预印本）· 用于：中英双语长文本任务的评测结构，用来设计自建一致性小测（同一人物在不同章节的属性是否稳定）。本讲只借评测设计思路，不引用排行榜名次。
- [Long-form factuality in large language models（arXiv 2403.18802，预印本）](https://arxiv.org/abs/2403.18802)
  讲次 0009 · 核实 2026-12-11 · 证据层级：可复现评测（预印本）· 用于：长篇输出的「事实性」如何被拆成可核查的原子声明并逐条判定。本讲把同一思路迁移到小说设定核查：把「人物/时间线/规则」拆成可判真的断言。

## 第 10 讲 · 分层改稿（lessons/0010）

- [Self-Refine: Iterative Refinement with Self-Feedback（arXiv 2303.17651，预印本）](https://arxiv.org/abs/2303.17651)
  讲次 0010 · 核实 2026-12-11 · 证据层级：可复现评测（预印本）· 用于：让模型对自己的输出给反馈再改写，能在部分任务上提升质量，但收益依赖反馈质量与任务类型。本讲据此规定：AI critique 只给「可验证的问题」，不做整体美学判决。
- [Re3: Generating Longer Stories With Recursive Reprompting and Revision（ACL 2022 / EMNLP 2022）](https://aclanthology.org/2022.emnlp-main.296/)
  讲次 0010 · 核实 2026-12-11 · 证据层级：同行评议 · 用于：重写与重排序是长文质量的关键步骤，而不是生成后的可选装饰。本讲的「分层改稿顺序」把结构层放在句子层之前，理由来自这里的实验设计。
- [Ten Points to Revising Your Novel（Scribophile Academy）](https://www.scribophile.com/academy/ten-points-to-revising-your-novel)
  讲次 0010 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：整稿修订的十条检查顺序（先后勤性、再结构、再语言）。本讲四层清单的排序与它一致，但合并了其中的连续性问题。
- [Revising: Improve Your Story Using Paragraphs（Scribophile Academy）](https://www.scribophile.com/academy/revising-improve-your-story-using-paragraphs)
  讲次 0010 · 核实 2026-12-11 · 证据层级：社区经验 · 用于：以段落为单位检查「一段一个动作」与段落间的因果衔接。本讲「句子层」清单的第一条来自这里。

## 第 11 讲 · 工具链与自动化（lessons/0011）

- [Models & Pricing（DeepSeek API 官方文档）](https://api-docs.deepseek.com/quick_start/pricing)
  讲次 0011 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：按 token 计费的口径与缓存命中/未命中的价差。本讲讲成本估算时只给「单价 × 章节 token」的算法，不抄具体价格，因为价格随时变。
- [Token & Token Usage（DeepSeek API 官方文档）](https://api-docs.deepseek.com/quick_start/token_usage)
  讲次 0011 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：token 如何计量、上下文如何占用额度。本讲据此说明「把全书塞进上下文」为什么既贵又不可靠。
- [Multi-round Conversation（DeepSeek API 官方文档）](https://api-docs.deepseek.com/guides/multi_round_chat)
  讲次 0011 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：多轮对话的消息组织方式与上下文累积——每轮都重发历史，成本随轮次增长。本讲据此建议「一章一会话 + 摘要续接」。
- [Pro Git（git 官方书，第二版）](https://git-scm.com/book/en/v2)
  讲次 0011 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：提交、分支、diff 与回滚的最小工作流，用来管理「正文 + 大纲 + 设定」三类文件。本讲只要求掌握本章节的命令，不引入额外工具。
- [Ollama（本地运行开源模型的官方项目页）](https://ollama.com/)
  讲次 0011 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：本地模型的典型用途——离线批量改写、隐私敏感的素材处理。本讲标注它不能替代大模型的判断力，只适合做格式归一与小范围改写。

## 第 12 讲 · 伦理与创作主权（lessons/0012）

- [Copyright and Artificial Intelligence（美国版权局专题页）](https://www.copyright.gov/ai/)
  讲次 0012 · 核实 2026-12-11 · 证据层级：出版行业规范 · 用于：AI 与版权的官方政策入口——报告、登记指南与公众意见汇总。本讲把它当「查最新口径的第一站」，不把它当法律意见。
- [Copyright Registration Guidance: Works Containing Material Generated by Artificial Intelligence（Federal Register，2023-03-21 生效）](https://www.federalregister.gov/documents/2023/03/16/2023-05321/copyright-registration-guidance-works-containing-material-generated-by-artificial-intelligence)
  讲次 0012 · 核实 2026-12-11 · 证据层级：出版行业规范 · 用于：AI 生成材料本身不受版权保护、人类作者的创造性贡献受保护、申请登记时的披露义务。本讲引用时逐条标注原文措辞，并说明只适用美国登记实践。
- [Copyright and Artificial Intelligence, Part 2: Copyrightability（美国版权局报告 PDF）](https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf)
  讲次 0012 · 核实 2026-12-11 · 证据层级：出版行业规范 · 用于：「人类作者」要件的分析框架与提示词本身通常不受保护的判断思路。本讲只取分析框架，不给个案结论。
- [Artificial Intelligence（The Authors Guild 专题页）](https://authorsguild.org/advocacy/artificial-intelligence/)
  讲次 0012 · 核实 2026-12-11 · 证据层级：出版行业规范 · 用于：作者协会的立场与行动——授权、署名、训练数据与集体谈判。本讲用它呈现「创作者一侧」的主张，并与其他立场并列。
- [Artificial Intelligence（WGA 编剧工会 Know Your Rights）](https://www.wga.org/contracts/know-your-rights/artificial-intelligence)
  讲次 0012 · 核实 2026-12-11 · 证据层级：出版行业规范 · 用于：编剧合同里 AI 条款的实际写法——AI 不署名为作者、使用需告知、不得压低最低稿酬。本讲据此说明「合同条款比口头承诺重要」，并明确不构成法律意见。

## 使用方式

1. 写讲义或改稿时，任何超出「常识」的断言先在本表里找条目；找不到就不写，或标为**经验**并写明是自己的观察。
2. 引用时至少保留三样：来源标题、证据层级、核实日期。模型能力与价格的断言还必须写清适用版本。
3. 维护：改动任何 URL 前重跑测链脚本（HEAD → GET，浏览器 UA），把新的核实日期写回本表；4xx/5xx、连接失败、挑战页一律替换，不保留「大概能用」的链接。

相关：[课程使命](MISSION.md) · [提示词与流程速查卡](reference/0001-prompt-workflow-cheatsheet.html) · [改稿检查清单](reference/0002-revision-checklist.html)
