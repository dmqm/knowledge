# RESOURCES — product-ops-01-foundations

核实日期：2026-12-13。核实方式：本机直接请求（跟随重定向，普通浏览器 UA），记录 HTTP 状态码并核对页面标题与内容主题是否与引用处一致；标题为站点通用标题、或状态 200 但落到栏目首页的，按不可用处理，已剔除。

## 各讲引用

| 讲次 | 链接 | 用在哪 | 核实结论 |
| --- | --- | --- | --- |
| 0001 | https://mixpanel.com/blog/product-metrics/ | 从度量视角看职能分工 | 200；标题《A Guide to Product Metrics》，内容为产品指标体系 |
| 0001 | https://www.woshipm.com/operate/ | 中文岗位描述与用词差异（栏目页，非单篇） | 200；标题为「产品运营 / 人人都是产品经理」，确认为栏目索引 |
| 0002 | https://www.productplan.com/glossary/aarrr-framework/ | 五模块对应漏斗各段 | 200；标题《AARRR Pirate Metrics Framework | Glossary》 |
| 0002 | https://amplitude.com/blog/funnel-analysis/ | 漏斗分析定义 | 200；标题《What Is Funnel Analysis? Definition, Examples, and Tools》 |
| 0003 | https://mixpanel.com/blog/north-star-metric/ | 北极星与指标树 | 200；标题《What is a North Star metric?》，摘要含 metric trees |
| 0003 | https://mixpanel.com/blog/product-metrics/ | 指标体系分层 | 200；同上 |
| 0004 | https://www.productplan.com/glossary/aarrr-framework/ | 框架原始定义 | 200 |
| 0004 | https://amplitude.com/blog/cohort-analysis/ | 补齐时间维度 | 200；标题《3 Ways to Use Cohort Analysis (Beyond Improving Retention)》 |
| 0005 | https://www.productplan.com/glossary/retention-rate/ | 留存率定义 | 200；标题《Retention Rate | Glossary》 |
| 0005 | https://www.productplan.com/glossary/churn-rate/ | 流失（与留存互为两面） | 200；标题《Churn | Glossary》 |
| 0005 | https://mixpanel.com/blog/retention/ | 队列曲线读法 | 200；标题《A primer on retention analytics for product leaders》 |
| 0005 | https://hbr.org/2003/12/the-one-number-you-need-to-grow | NPS 原始论述 | 200；标题《The One Number You Need to Grow》（HBR 2003-12）；正文可能需订阅 |
| 0006 | https://amplitude.com/blog/data-quality/ | 可信度五维度 | 200；标题《Is Your Data Actually Reliable? 8 Ways to Determine Data Quality》 |
| 0006 | https://amplitude.com/blog/cohort-analysis/ | 口径变更后仍可比较历史 | 200；同上 |
| 0007 | https://www.productplan.com/glossary/customer-acquisition-cost/ | 预算段单位成本 | 200；标题《Customer Acquisition Cost (CAC) | Glossary》 |
| 0007 | https://www.productplan.com/glossary/aarrr-framework/ | 用漏斗定位方案作用段 | 200 |
| 0008 | https://www.productplan.com/glossary/vanity-metrics/ | 虚荣指标 | 200；标题《Vanity Metrics | Glossary》 |
| 0008 | https://www.nngroup.com/articles/vanity-metrics/ | 「会不会因此改变做法」判据 | 200；标题《Vanity Metrics: Add Context to Add Meaning - NN/G》 |
| 0008 | https://www.evanmiller.org/how-not-to-run-an-ab-test.html | 反复偷看抬高假阳性 | 200；标题《How Not To Run an A/B Test》 |
| 0008 | https://www.cac.gov.cn/2021-08/20/c_1631050028355286.htm | 个人信息保护法（默认勾选/同意） | 200；标题《中华人民共和国个人信息保护法_中央网络安全和信息化委员会办公室》 |
| 0009 | https://www.evanmiller.org/ab-testing/sample-size.html | 样本量核对 | 200；标题《Sample Size Calculator》 |
| 0009 | https://mixpanel.com/blog/retention/ | W2 看数 | 200 |
| 0009 | https://amplitude.com/blog/funnel-analysis/ | 定位最薄一段 | 200 |

## 已核实但未采用的候选（避免重复引用）

| 链接 | 状态 | 未采用原因 |
| --- | --- | --- |
| https://www.productplan.com/glossary/lifetime-value/ | 200 | LTV 只在速查页出现，未在讲义正文单独引用 |
| https://www.productplan.com/glossary/net-promoter-score/ | 200 | 同上（NPS 主引用用 HBR 原文） |
| https://www.optimizely.com/optimization-glossary/ab-testing/ | 200 | A/B 完整方法属系列第 5 门，本课只作速查 |
| https://www.optimizely.com/optimization-glossary/statistical-significance/ | 200 | 同上 |
| https://www.nngroup.com/articles/ab-testing/ | 200 | 同上 |
| https://www.interaction-design.org/literature/topics/user-retention | 200（页面已转为设计百科索引） | 内容已非原始主题页，不引用 |

## 核不到 / 已剔除

| 链接 | 结果 | 处理 |
| --- | --- | --- |
| https://en.wikipedia.org/wiki/AARRR 等 Wikipedia 条目 | 连接被拒（本机不可达） | 全部剔除，不引用 |
| https://www.reforge.com/blog/north-star-metric | 404 | 剔除，改用 Mixpanel |
| https://brianbalfour.com/essays/retention | 404 | 剔除 |
| https://andrewchen.com/do-not-be-a-dau-slut/ | 404 | 剔除 |
| https://www.startuplessonslearned.com/2009/07/vanity-metrics.html | 404 | 剔除，改用 ProductPlan / NN/g |
| https://www.productplan.com/glossary/{north-star-metric,vanity-metric,cohort-analysis,kpi,okr,dau,mau}/ | 404 | 剔除（该站仅部分条目存在，逐条实测后只保留 200 的） |
| https://www.productplan.com/glossary/customer-lifetime-value/ | 404 | 剔除，改用 /glossary/lifetime-value/ |
| https://amplitude.com/blog/{north-star-metric,metric-tree,dau-mau,aarrr,retention} | 200 但落到博客首页（soft 404） | 视为不可用，不引用 |
| https://fs.blog/goodharts-law/ 、https://fs.blog/goodhart-s-law/ | 404 | 剔除 |
| https://support.google.com/analytics/answer/12253906 | 请求超时 | 剔除 |
| https://consumerfinance.gov/...wells-fargo... | 403（站点拒绝本机请求） | 剔除，相关论点改用脱敏合成案例 |
| https://www.sec.gov/news/press-release/2020-319 | 403（限流） | 剔除 |
| https://www.gov.cn/xinwen/2021-08/20/content_5632486.htm | 404（页面迁移） | 剔除，改用中央网信办原文 |
| https://review.firstround.com/how-dropbox-grew-3900-percent-in-15-months | 404 | 剔除 |
| https://blog.duolingo.com/streak/ 、/streaks/ | 404 | 剔除 |
| https://segment.com/academy/intro/ 、/collecting-data/ | 200 但已改为 Twilio 通用指南页 | 视为不可用，不引用 |
| https://snowplow.io/blog/what-is-a-tracking-plan/ | 404 | 剔除 |

## 案例来源说明

- 讲义中的案例全部标注为「脱敏合成案例」（0001、0002、0003、0004、0006、0007、0008、0009）——数字为演示推理而设，不对应任何真实公司。
- 0005 的 28% / 41% / 62% 是同一批 1000 名用户在不同口径下的示例计算，属合成示例。
- 公开论述类引用（AARRR、北极星、留存、NPS、虚荣指标、A/B 偷看、PIPL）均附上表中可访问链接；未使用任何未经核实的数据点或公司内部信息。
