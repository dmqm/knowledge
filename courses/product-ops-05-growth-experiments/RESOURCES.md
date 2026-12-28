# 数据分析与增长实验 · Resources

> 事实纪律：讲义里关于机制、规则、案例的断言，都应能在这里找到出处；找不到出处就不写。
>
> 核实日期：**2026-12-13**。核实方式：本机 Node.js `fetch`（跟随重定向、桌面版 User-Agent、25 秒超时），记录 HTTP 状态与页面 `<title>`；PDF 记录内容类型与文件头。下表只保留最终可达的结果。

## 第 1 讲 · 数据素养与口径对齐

- [Interpret your retention analysis — Amplitude Docs](https://amplitude.com/docs/analytics/charts/retention-analysis/retention-analysis-interpret)
  - 核实：`200`，标题 `Interpret your retention analysis | Amplitude Docs`；正文含「users return to your product after they trigger an initial event」。
  - 用途：说明留存的「起始事件 / 回访事件」是参数，而不是固定定义——支撑「工具默认口径不同」。
  - 注意：**厂商产品文档**，不是方法论研究；讲义只引用它的定义方式，不引用任何基准数值。
- [Retention — Mixpanel Docs](https://docs.mixpanel.com/docs/reports/retention)
  - 核实：`200`，标题 `Retention - Mixpanel`。
  - 用途：与 Amplitude 交叉印证「留存报告必须选择回访事件与留存类型」。
  - 注意：厂商文档，同上。

## 第 2 讲 · 四类基本分析

- [Interpret your funnel analysis — Amplitude Docs](https://amplitude.com/docs/analytics/charts/funnel-analysis/funnel-analysis-interpret)
  - 核实：`200`，标题 `Interpret your funnel analysis | Amplitude Docs`。
  - 用途：漏斗的「有序步骤 + 转化窗口」两个必填参数，以及解读时的常见误区。
  - 注意：厂商文档；讲义只引用参数定义，不引用其示例数字。
- [Funnels — Mixpanel Docs](https://docs.mixpanel.com/docs/reports/funnels)
  - 核实：`200`，标题 `Funnels - Mixpanel`。
  - 用途：交叉印证漏斗需要步骤与窗口设定。
  - 注意：厂商文档。

## 第 3 讲 · 假设驱动与实验设计

- [A/B Testing: How to Get It Right — HBR, 2017-09](https://hbr.org/2017/09/the-surprising-power-of-online-experiments)
  - 核实：`200`，页面标题 `A/B Testing: How to Get It Right`（印刷版标题为 “The Surprising Power of Online Experiments”）；公开预览段落含「At Google and Bing, only about 10% to 20% of experiments generate positive results. At Microsoft as a whole, one-third prove effective, one-third have neutral results, and one-third have negative results.」
  - 用途：公开案例（附链接），支撑「专家对想法的判断力很差、必须靠实验」与第 8 讲的「失败实验也要归档」。
  - 注意：**正文在付费墙内，可见部分只有摘要与开头**；上述两句与「each conduct more than 10,000 online controlled experiments annually」均可在页面源码内嵌的正文中核对。讲义只引用这几句与 Bing 标题实验的方向性结论，不引用文章其余细节。作者为 Ron Kohavi 与 Stefan Thomke（HBR 2017 年 9–10 月号）。
- [Refuted Causal Claims from Observational Studies — Experiment Guide](https://experimentguide.com/refuted_observational_studies/)
  - 核实：`200`，标题 `Refuted Observational Studies – Experiment Guide`；正文含「correlations are a great source of hypotheses… causal claims based on observations alone should have a lower level of trust than properly run randomized controlled experiments」。
  - 用途：说明观察性因果（即使控制了多个因素）可信度低于随机实验。
  - 注意：站点是 Kohavi 等著《Trustworthy Online Controlled Experiments》的配套页；该页另提供 PDF/Word 版本，但需口令，讲义未使用。

## 第 4 讲 · 样本量与显著性的直觉

- [How Not To Run an A/B Test — Evan Miller](https://www.evanmiller.org/how-not-to-run-an-ab-test.html)
  - 核实：`200`，标题 `How Not To Run an A/B Test – Evan Miller`；正文含查看次数与所需报告显著性的对照表（1 次 → 2.9%，2 次 → 2.2%，3 次 → 1.8%，5 次 → 1.4%，10 次 → 1.0%）。
  - 用途：偷看 / 提前停止会放大假阳性率，以及上表数字。
  - 注意：**个人技术博客**，但表格可复核、结论与统计常识一致；讲义按原表引用，未扩展。
- [Statement on p-Values — American Statistical Association, 2016](https://www.amstat.org/asa/files/pdfs/p-valuestatement.pdf)
  - 核实：`200`，`application/pdf`，文件头 `%PDF-`（约 242 KB）。
  - 用途：p 值不能衡量「假设为真的概率」、不能衡量效应大小或重要性、只按阈值决策会丢失信息等原则。
  - 注意：**声明性质的文件**，不是教程；讲义只转述其原则方向，不逐条引用原文。
- [The fickle P value generates irreproducible results — Nature Methods, 2015](https://www.nature.com/articles/nmeth.3288)
  - 核实：`200`，标题 `The fickle P value generates irreproducible results | Nature Methods`。
  - 用途：p 值在重复实验间波动很大，因此应报告效应量与置信区间。
  - 注意：**方法学评论**；正文可能部分在付费墙内，讲义只引用其标题与核心论点（该论点在摘要与标题中可见）。
- [Sample Size Calculator — Evan Miller](https://www.evanmiller.org/ab-testing/sample-size.html)
  - 核实：`200`，标题 `Sample Size Calculator (Evan’s Awesome A/B Tools)`。
  - 用途：把讲义的近似式（n ≈ 16·p(1−p)/δ²）换成精确计算。
  - 注意：工具页；讲义的近似式是教学简化，正式计算以工具或平台为准。

## 第 5 讲 · 实验结果误读

- [Simpson’s Paradox — Stanford Encyclopedia of Philosophy](https://plato.stanford.edu/entries/paradox-simpson/)
  - 核实：`200`，标题 `Simpson’s Paradox (Stanford Encyclopedia of Philosophy)`；正文表格含 Simpson (1951) 原始算例：合并 50% vs 50%，男性约 61% vs 57%，女性约 44% vs 40%，N=52（男 20、女 32）。
  - 用途：辛普森悖论的公开数值案例（讲义表格与插图均按该表）。
  - 注意：**哲学百科条目**，不是运营案例；讲义只借用其数值算例与「分组变量同时影响分组与结果」的机制，不引用其对因果解释的哲学讨论。
- [Survivorship Bias: The Tale of Forgotten Failures — Farnam Street](https://fs.blog/survivorship-bias/)
  - 核实：`200`，标题 `Survivorship Bias: The Tale of Forgotten Failures`；正文含 Abraham Wald、二战飞机与「返航飞机只是样本的一部分」的叙述。
  - 用途：幸存者偏差的公开案例（Wald 与飞机加固）。
  - 注意：**科普文章**，Wald 故事的细节在不同版本中略有差异（如具体机构名称）；讲义只写「哥伦比亚大学研究组」与「返航飞机不能代表全部」，不引用具体弹孔数量或加固后的效果数字。
- [Novelty effects: Everything you need to know — Statsig](https://www.statsig.com/perspectives/novelty-effects)
  - 核实：`200`，标题 `Novelty effects: Everything you need to know`；正文含「Novelty effects are treatment effects. They should not be corrected with statistical methods. The most effective way… is to examine the time series of treatment effects.」
  - 用途：新奇效应的定义与识别方式（看时间序列）。
  - 注意：**实验平台的内容文章**，含产品推广；讲义只引用其定义与识别建议，不引用其客户案例。
- [What is Multiple Comparisons? — Analytics ToolKit](https://www.analytics-toolkit.com/glossary/multiple-comparisons/)
  - 核实：`200`，标题 `What is Multiple Comparisons? | Glossary of online controlled experiments. | Analytics ToolKit`；正文含 Family-Wise Error Rate、Bonferroni、Dunnett 等条目。
  - 用途：多重比较导致族错误率上升，需要校正。
  - 注意：**术语表条目**；讲义只引用概念，不引用其计算示例。

## 第 6 讲 · AARRR 与增长循环

- [AARRR Pirate Metrics Framework — ProductPlan](https://www.productplan.com/glossary/aarrr-framework/)
  - 核实：`200`，标题 `AARRR Pirate Metrics Framework | Glossary | ProductPlan`；正文含「acquisition, activation, retention, referral, and revenue」。
  - 用途：AARRR 五阶段的公开定义。
  - 注意：**产品管理术语表**，不是原始论文；McClure 2007 年的原始表述未核到可访问的一手页面（SlideShare 本机不可达），讲义因此只写「最初由 Dave McClure 在 2007 年提出」这一广为记载的归属，不引用其原始幻灯片内容。
- [A/B Testing: How to Get It Right — HBR, 2017-09](https://hbr.org/2017/09/the-surprising-power-of-online-experiments)（同上）
  - 用途：作为「增长模型必须被实验检验」的旁证；不引用具体公司案例。

## 第 7 讲 · 渠道 ROI 与 CAC/LTV

- [LTV:CAC Ratio — Geckoboard](https://www.geckoboard.com/best-practice/kpi-examples/ltv-cac-ratio/)
  - 核实：`200`，标题 `LTV:CAC Ratio | KPI examples | Geckoboard`；正文含「Average MRR per account × (1/monthly churn) × gross margin (%) = LTV」等公式。
  - 用途：LTV 含毛利率的算法、LTV:CAC 比值的读法。
  - 注意：**BI 厂商的 KPI 示例页**，不是研究；讲义只引用公式结构，不引用其行业基准。
- [CAC Payback Period — Geckoboard](https://www.geckoboard.com/best-practice/kpi-examples/cac-payback-period/)
  - 核实：`200`，标题 `CAC Payback Period | KPI examples | Geckoboard`；正文含「Divide the customer acquisition cost by the average revenue per account multiplied by gross margin percent」。
  - 用途：回本周期的算法（CAC ÷（ARPA × 毛利率）= 月数）。
  - 注意：页面另给出「12 个月内回本」等经验区间与一位投资人的引语，**属于行业经验而非定律**；讲义明确不把它当标准。
- [Attribution Modeling: Types, Examples & How to Choose — AppsFlyer](https://www.appsflyer.com/glossary/attribution-modeling/)
  - 核实：`200`，标题 `Attribution Modeling: Types, Examples &amp; How to Choose`；正文列出单触点（first-touch、last-touch、last non-direct click）、规则型多触点（linear、time-decay、position-based / U-shaped、W-shaped）与算法型（data-driven）。
  - 用途：归因模型的分类与各自偏误。
  - 注意：**归因服务商的内容页**，有产品立场；讲义只引用模型分类与偏误描述，不引用其效果数据。

## 第 8 讲 · 实验运营与实验台账

- [A/B Testing: How to Get It Right — HBR, 2017-09](https://hbr.org/2017/09/the-surprising-power-of-online-experiments)（同上）
  - 用途：大规模实验组织与「三分之一有效、三分之一无差异、三分之一变差」的命中率，支撑「失败实验必须归档」。
- [Experiment Guide](https://experimentguide.com/)
  - 核实：`200`，标题 `Experiment Guide – Accelerate innovation using trustworthy online controlled experiments`。
  - 用途：《Trustworthy Online Controlled Experiments》配套站点，作为实验方法的总入口（含 FAQ、被推翻的观察性结论清单）。
  - 注意：站点本身是书籍配套，不是同行评议论文；讲义只把它作为延伸阅读。

## 第 9 讲 · 看板与报表搭建

- [Anomaly Monitor — Datadog Docs](https://docs.datadoghq.com/monitors/types/anomaly/)
  - 核实：`200`，标题 `Anomaly Monitor`；正文含算法选项 `basic`、`agile`、`robust` 与 `hourly / daily / weekly` 季节性设置。
  - 用途：模型型异常检测的实现方式（学习正常波动范围，再判断偏离）。
  - 注意：**厂商产品文档**；讲义只借用其算法分类，不评估其效果。
- [Dashboards: Making Charts and Graphs Easier to Understand — NN/g](https://www.nngroup.com/articles/dashboards-preattentive/)
  - 核实：`200`，标题 `Dashboards: Making Charts and Graphs Easier to Understand - NN/G`；正文含运营看板 vs 分析看板、前注意处理、线性 vs 面积编码等小节。
  - 用途：看板分类与视觉编码原则。
  - 注意：**UX 研究机构的科普文章**，案例为界面分析；讲义只引用原则，不引用其具体实验数字。

## 第 10 讲 · 用数据汇报与推动决策

- [The Minto Pyramid Principle — Barbara Minto](https://www.barbaraminto.com/)
  - 核实：`200`，标题 `Barbara Minto`；正文含「your thinking will be easy for a reader to grasp if you present the ideas organized as a pyramid under a single point」与 SCQ Framework 说明。
  - 用途：结论先行 / 金字塔结构的原始出处。
  - 注意：**作者官方站点**，带课程与书籍销售；讲义只引用其结构表述，不引用课程内容。
- [storytelling with data](https://www.storytellingwithdata.com/)
  - 核实：`200`，标题 `storytelling with data`。
  - 用途：数据可视化与汇报表达的延伸资源。
  - 注意：**商业培训站点**；讲义只作为延伸阅读，不引用其具体方法或案例。

## Gaps 与排除项

- **Wikipedia 本机不可达**：`en.wikipedia.org` 与 `zh.wikipedia.org` 均 `fetch failed`（TypeError）。因此辛普森悖论、幸存者偏差等词条一律改用斯坦福哲学百科、Farnam Street 等可核实来源。
- **Google 系文档不可达**：`support.google.com`、`thinkwithgoogle.com` 均 `fetch failed`。归因与看板部分改用 AppsFlyer、Datadog、NN/g 的文档与文章。
- **Cloudflare 拦截（403）**：`forentrepreneurs.com`（David Skok 的 SaaS 指标长文）、`britannica.com`、`cxl.com`、`simplypsychology.org`、`statisticshowto.com`。这些都没有被引用；LTV/CAC 与回本周期改用 Geckoboard 的公式页。
- **SlideShare 不可达**：McClure 的 “Startup Metrics for Pirates” 原始幻灯片 `fetch failed`，因此 AARRR 的出处只写公开术语表的定义，并注明原始一手页未核到。
- **JS 渲染导致正文不可提取**：`reforge.com/blog/growth-loops`、`brianbalfour.com/four-fits-growth-framework`、`hbr.org/2013/06/before-you-make-that-big-decision` 返回 `200` 但正文需浏览器渲染，无法核实具体表述，**一律未在讲义中引用**（仅在写作阶段作为背景阅读）。
- **NN/g 的两条猜测链接 404**：`/articles/novelty-effect/`、`/articles/survivorship-bias/` 均返回 `404`；新奇效应改用 Statsig，幸存者偏差改用 Farnam Street。
- **Cambridge 书籍页 500**：`cambridge.org` 的《Trustworthy Online Controlled Experiments》页面返回 `500`，改用其配套站 `experimentguide.com`。
- **没有核到一手的「行业基准值」**：例如「LTV/CAC 应该大于 3」「CAC 回本应在 12 个月内」这类说法，均来自厂商或投资人经验，缺可复核口径；讲义一律标注为经验区间，不作为判定标准。
- **未覆盖**：统计推断的完整推导、CUPED 等方差缩减技术、归因模型训练、实验平台工程实现、投放账户操作、法律意见。
