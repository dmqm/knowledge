# nutrition-health-series Specification

## Purpose

为 knowledge 门户定义「饮食与健康」两门系列课的内容边界、讲次结构、证据与安全标准、材料完整性、门户收录与学习成功标准，使一套面向日常决策、能区分指南共识与营销话术的营养课程可以被稳定生成、验收与维护。

## Requirements

### Requirement: 系列课程构成

「饮食与健康」系列 SHALL 由 `nutrition-foundations`（营养学基础）与 `healthy-eating-patterns`（健康饮食模式）两门课程组成，每门 SHALL 为 10 讲，合计 20 讲；讲义文件 SHALL 位于 `courses/<id>/lessons/`，编号 `0001–0010` 连续无缺号。

#### Scenario: 两门课程完整存在

- **WHEN** 门户扫描 `courses/` 目录
- **THEN** `nutrition-foundations` 与 `healthy-eating-patterns` 均被识别，且各自 `lessons/` 下恰有 10 个 html 文件

#### Scenario: 讲次编号连续

- **WHEN** 按文件名排序检查任意一门课的讲义
- **THEN** 文件名从 `0001-` 到 `0010-` 连续，无重复、缺号或额外讲次

#### Scenario: 系列阅读顺序

- **WHEN** 检查 `courses/categories.json` 的 `series` 条目
- **THEN** 存在「饮食与健康」系列，课程顺序为先 `nutrition-foundations` 后 `healthy-eating-patterns`

### Requirement: 营养学基础主题范围

`nutrition-foundations` SHALL 覆盖以下 10 个主题，并按由基础到应用的顺序排列：营养研究如何得出结论；能量平衡与体重；蛋白质需求与质量；碳水、糖与膳食纤维；膳食脂肪与血脂；维生素与矿物质；食品标签、配料表与份量；烹调、加工与营养保留；补剂证据与风险；把营养知识组合成一日三餐。

#### Scenario: 主题覆盖完整

- **WHEN** 检查 `nutrition-foundations` 的 10 讲标题与正文
- **THEN** 上述 10 个主题均有独立讲次，且没有用同一讲重复覆盖两个主题

#### Scenario: 基础到应用递进

- **WHEN** 按编号顺序阅读 `nutrition-foundations`
- **THEN** 研究方法与能量、宏量营养素在前，标签、烹调、补剂与餐盘组合在后

### Requirement: 健康饮食模式主题范围

`healthy-eating-patterns` SHALL 覆盖以下 10 个主题，并按由指南到场景的顺序排列：中国居民膳食指南与 DASH/地中海模式；钠与血压；添加糖与含糖饮料；超加工食品与食品环境；心血管健康饮食；血糖与代谢健康的饮食模式；肠道菌群与发酵食品的证据边界；可持续体重管理与饮食结构；外食、外卖与社交场景；长期行为改变与环境设计。

#### Scenario: 主题覆盖完整

- **WHEN** 检查 `healthy-eating-patterns` 的 10 讲标题与正文
- **THEN** 上述 10 个主题均有独立讲次，且覆盖至少三种可比较的饮食模式

#### Scenario: 本地场景可用

- **WHEN** 检查外食、外卖与日常餐盘相关讲次
- **THEN** 课程使用中国读者熟悉的主食、豆制品、蔬菜、烹调油、盐与外卖场景给出决策示例，而非只引用西式餐单

### Requirement: 与现有健康课程的边界

两门新课 SHALL NOT 重复 `glucose-revolution` 的血糖曲线与 CGM 操作、`fasting-power` 的断食方案与机制、`fitness` 的训练计划与训练营养细节；需要引用时 SHALL 只取结论并链接对应课程，把篇幅留给营养基础、饮食模式与场景决策。

#### Scenario: 控糖内容不重复

- **WHEN** 检查血糖与代谢健康相关讲次
- **THEN** 不重新讲解餐后血糖曲线、进食顺序技巧或 CGM 数据解读，只讨论饮食模式与代谢健康的关系并链接 `glucose-revolution`

#### Scenario: 断食与训练内容不重复

- **WHEN** 检查体重管理、蛋白质或碳水相关讲次
- **THEN** 不给出断食时间表或训练计划，只说明日常营养原则，并链接 `fasting-power` 或 `fitness`

### Requirement: 单讲内容标准

每讲正文 SHALL 为 2500–4000 字简体中文，按「机制—证据—决策链—常见误区或场景应用」组织；每讲 SHALL 至少包含一个带 `viewBox`、`title` 与图注的内联 SVG 示意图，且 SVG SHALL NOT 写死颜色值。

#### Scenario: 字数与结构

- **WHEN** 检查任意一讲正文
- **THEN** 正文字数落在 2500–4000 字之间，且可识别出机制、证据、决策链与误区或场景应用四个部分

#### Scenario: 图示可读且可主题化

- **WHEN** 检查任意一讲页面
- **THEN** 至少存在一个内联 SVG，包含 `viewBox`、`title` 与 `figcaption`，且颜色使用 `currentColor` 或 CSS 变量

#### Scenario: 移动端阅读

- **WHEN** 在手机宽度下打开任意一讲
- **THEN** 正文段落简短、表格可横向滚动或收窄显示、SVG 不溢出容器，单讲阅读时间约 10 分钟

### Requirement: 证据与来源纪律

关键机制、营养建议与数字 SHALL 可追溯到膳食指南、WHO 或专业学会共识、系统综述或同行评议研究；仅有小样本试验、个体经验或厂商材料支撑的说法 SHALL 标注证据等级与已知分歧；外部 URL SHALL 逐条实测可达并记录核查日期，不可达的 SHALL 移除或替换。

#### Scenario: 证据分级

- **WHEN** 检查涉及营养素、饮食模式或健康结局的段落
- **THEN** 每条关键结论能指出依据属于指南/学会共识、系统综述、单项研究、经验还是厂商主张

#### Scenario: 链接核查

- **WHEN** 抽查任意一讲的外部链接
- **THEN** 每条都有可达性核实记录与核查日期，且不存在 4xx/5xx、连接失败或反爬挑战页

#### Scenario: 冲突证据

- **WHEN** 某主题存在互相矛盾的高质量研究
- **THEN** 课程说明分歧来源、适用人群与不确定性，不把单一研究包装成定论

### Requirement: 医疗安全边界

课程 SHALL 定位为教育信息而非个体化营养或医疗处方；涉及糖尿病、高血压、肾病、肝病、心血管疾病、妊娠与哺乳、儿童青少年、进食障碍、食物过敏或正在用药的读者，SHALL 引导其咨询医生或注册营养师；课程 SHALL NOT 给出可自行执行的疾病治疗饮食、药物方案、极端节食或大剂量补剂方案。

#### Scenario: 疾病人群提示

- **WHEN** 检查钠、血糖、体重管理与补剂相关讲次
- **THEN** 页面含明确的就医或注册营养师咨询提示，并说明课程建议不替代个体化治疗

#### Scenario: 极端做法警示

- **WHEN** 检查涉及快速减重、断食或补剂的段落
- **THEN** 不鼓励长期极低热量、催吐、利尿剂、减肥药或超出推荐上限的补剂，并对风险作出警示

### Requirement: 商业中立性

课程 SHALL NOT 推荐具体食品品牌、保健品、补剂单品、代餐或购买链接；SHALL NOT 使用「超级食物」「排毒」「闭眼入」等营销话术；涉及食品选择或补剂时 SHALL 给出成分、剂量区间、证据等级与替代方案等判据，而非购物清单。

#### Scenario: 无带货内容

- **WHEN** 检查全部 20 讲
- **THEN** 不出现品牌推荐、联盟链接、优惠码或「必须购买」类指令

#### Scenario: 补剂只给判据

- **WHEN** 检查补剂相关讲次
- **THEN** 课程说明哪些人可能需要、如何核对剂量与相互作用、何时应咨询专业人员，不指定具体产品

### Requirement: 课程材料完整性

每门课 SHALL 包含 `MISSION.md`（Why / Success looks like / Constraints / Out of scope 四部分）、`RESOURCES.md`、至少两份 `reference/*.html` 速查与至少一条 `learning-records/*.md`；`RESOURCES.md` SHALL 标注证据等级与链接核查日期。

#### Scenario: MISSION 结构

- **WHEN** 检查任意一门新课的 `MISSION.md`
- **THEN** 四个部分齐全，且内容与该课主题、边界和成功标准一致

#### Scenario: 速查与学习记录

- **WHEN** 检查任意一门新课目录
- **THEN** `reference/` 至少 2 个 html，`learning-records/` 至少 1 条 md，`RESOURCES.md` 存在且含核查日期

### Requirement: 门户收录与分类

两门课程 SHALL 被门户自动扫描收录；`courses/categories.json` SHALL 在「身体与健康」分组登记两门课，新增「饮食与健康」系列条目，并在 `courses` 映射中为两门课提供 2–4 个中文 `tags`、不超过 30 字的 `summary` 与指向 `glucose-revolution`、`fasting-power`、`fitness` 的人工 `related`。

#### Scenario: 自动收录

- **WHEN** 启动门户服务或导出静态版
- **THEN** 两门课出现在「身体与健康」分组，且可打开 MISSION、各讲与速查

#### Scenario: 分类与系列登记

- **WHEN** 检查 `courses/categories.json`
- **THEN** 「身体与健康」分组的 `courses` 包含两门新课，`series` 中存在「饮食与健康」且顺序正确，两门课的 `tags`、`summary` 与 `related` 均已填写

#### Scenario: 系列相邻导航

- **WHEN** 打开系列中的任意一门课
- **THEN** 页面显示按系列顺序推导的上一篇或下一篇课程链接

### Requirement: 学习递进与成功标准

系列 SHALL 按「营养学基础 → 健康饮食模式」递进；完成后学习者 SHALL 能解释能量、宏量营养素与微量营养素的基本作用，读懂食品标签与配料表，比较至少三种饮食模式的证据，设计一份符合个人场景的一周饮食框架，并识别需要就医或咨询注册营养师的情况。

#### Scenario: 完成营养学基础

- **WHEN** 学习者完成 `nutrition-foundations`
- **THEN** 能用自己的话解释能量平衡、蛋白质与纤维的作用，读懂一份食品标签，并判断一条补剂广告属于证据充分、证据不足还是营销话术

#### Scenario: 完成健康饮食模式

- **WHEN** 学习者完成 `healthy-eating-patterns`
- **THEN** 能比较 DASH、地中海与中国居民膳食指南的共同点，给出一个降低钠与添加糖的三步方案，并写出一周外食场景下的饮食安排

#### Scenario: 形成个人决策链

- **WHEN** 学习者面对一条新的营养新闻或饮食法宣传
- **THEN** 能按「证据来源—适用人群—剂量与替代—自身场景」四步判断是否值得尝试，并知道何时应停止自行尝试并求助
