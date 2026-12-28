# skincare-curriculum Specification

## Purpose

为 knowledge 门户定义「皮肤护理」课程的结构、10 讲范围、单讲内容与证据标准、医疗安全边界与商业中立性要求，以及材料完整性与门户收录规则，使一门以皮肤科机制为依据、能区分证据与营销话术的课程可以被稳定生成、验收与维护。

## Requirements

### Requirement: 课程构成与讲次范围

`courses/skincare/` SHALL 由 10 讲组成，文件为 `lessons/0001–0010-*.html`，编号连续无缺号；主题依次为：皮肤结构与屏障、清洁与表面活性剂、保湿与屏障修护、防晒与光老化、功效成分 I（维A类/维C/烟酰胺）、功效成分 II（酸类与美白）、痤疮、敏感与炎症性皮肤病、色素与光老化、选品证据与就医边界。

#### Scenario: 课程完整存在

- **WHEN** 门户扫描 `courses/skincare/` 目录
- **THEN** `lessons/` 下恰有 10 个 html，编号 0001–0010 连续且无缺号

#### Scenario: 主题顺序

- **WHEN** 按文件名排序检查 10 讲
- **THEN** 结构与基础护理在前、功效成分居中、问题皮肤与选品证据在末

### Requirement: 单讲内容标准

每讲正文 SHALL 为 2500–4000 字简体中文，按「机制—证据—决策链—常见误区」组织，且 SHALL 至少包含一个内联 SVG 示意图。

#### Scenario: 字数与结构

- **WHEN** 检查任意一讲正文
- **THEN** 字数落在 2500–4000 字之间，且可识别出机制、证据、决策链、常见误区四个部分

#### Scenario: SVG 约束

- **WHEN** 检查任意一讲页面
- **THEN** 至少存在一个内联 SVG，且 SVG 不含硬编码颜色值，使用 `currentColor` 或 CSS 变量

### Requirement: 证据与来源纪律

关键机制、成分结论与数字 SHALL 可追溯到皮肤科教材、专业学会指南或同行评议研究；仅有个体经验或厂商材料支撑的说法 SHALL 标注为经验或厂商声明并写明已知分歧；外部 URL SHALL 逐条实测可达，不可达的 SHALL 移除或替换。

#### Scenario: 链接实测

- **WHEN** 抽查任意一讲的外部链接
- **THEN** 每条都有可达性核实记录，且不存在 4xx/5xx、连接失败或反爬挑战页

#### Scenario: 证据分级

- **WHEN** 检查涉及成分功效的建议
- **THEN** 每条能指出依据属于指南、同行评议研究、小样本试验还是厂商宣传，后两者不冒充共识

### Requirement: 医疗安全边界

课程 SHALL 定位为教育信息而非皮肤科诊断；凡涉及处方药（维A酸、外用激素、抗生素）、中重度痤疮、玫瑰痤疮与疑似皮肤病变，SHALL 引导读者就医，且 SHALL NOT 给出可自行执行的处方药剂量或疗程方案。

#### Scenario: 处方药内容

- **WHEN** 检查涉及维A酸、激素或抗生素的讲次
- **THEN** 页面含明确就医提示，且不出现具体处方药浓度、剂量或使用周期

#### Scenario: 就医信号

- **WHEN** 检查「痤疮」与「敏感与炎症性皮肤病」两讲
- **THEN** 各列出至少 4 条需要就诊的可观察信号，并说明自行处理的风险

### Requirement: 商业中立性

课程 SHALL NOT 推荐具体品牌、单品或购买链接；成分讲解 SHALL 以机制、证据等级与刺激性为主，价格与功效 SHALL NOT 被表述为相关；涉及产品剂型选择时 SHALL 给出可自检的判据而非购物清单。

#### Scenario: 无带货内容

- **WHEN** 检查全部 10 讲
- **THEN** 不出现品牌名推荐、联盟链接或「闭眼入」类购买指令

#### Scenario: 剂型判据

- **WHEN** 检查防晒或保湿讲次
- **THEN** 给出的是用量、补涂、肤感与成分判据，而非指定产品

### Requirement: 课程材料完整性

课程 SHALL 包含 `MISSION.md`（Why / Success looks like / Constraints / Out of scope 四部分）、`RESOURCES.md`、至少两份 `reference/*.html` 速查与至少一条 `learning-records/*.md`。

#### Scenario: MISSION 结构

- **WHEN** 检查 `courses/skincare/MISSION.md`
- **THEN** 四个部分齐全，且内容与皮肤护理主题一致

#### Scenario: 速查与记录

- **WHEN** 检查课程目录
- **THEN** `reference/` 至少 2 个 html，`learning-records/` 至少 1 条 md

### Requirement: 门户收录与分类

`courses/skincare/` SHALL 被门户自动扫描收录；`courses/categories.json` SHALL 在「身体与健康」分组中登记 `skincare`，并在 `courses` 映射中提供 `tags` 与一句话 `summary`。

#### Scenario: 自动收录

- **WHEN** 启动门户服务或导出静态版
- **THEN** 皮肤护理课程出现在课程列表，且可打开 MISSION 与各讲

#### Scenario: 分类登记

- **WHEN** 检查 `courses/categories.json`
- **THEN** 「身体与健康」分组的 `courses` 包含 `skincare`，且 `courses.skincare` 有 `tags` 与 `summary`

### Requirement: 学习递进与成功标准

课程 SHALL 按「皮肤结构与屏障 → 基础护理（清洁/保湿/防晒）→ 功效成分 → 问题皮肤 → 选品与证据」由浅到深排列；完成后学习者 SHALL 能解释屏障功能与成分作用机制、为自己设计一套不冲突的日常流程、识别需要就医的情况，并说明至少三种常见护肤说法为何缺乏证据。

#### Scenario: 递进顺序

- **WHEN** 检查 10 讲的排列
- **THEN** 结构与基础护理类讲次在前，问题皮肤与选品证据在末

#### Scenario: 学习成功标准

- **WHEN** 学习者完成课程
- **THEN** 能用自己的话说明清洁、保湿、防晒各自解决什么问题，指出两条活性成分的冲突用法，并判断一条护肤广告属于机制可信、证据不足还是纯营销
