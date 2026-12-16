# pets-curriculum Specification

## Purpose

为 knowledge 门户定义「养猫养狗」综合课程的结构、12 讲范围、单讲内容与证据标准、医疗安全边界，以及材料完整性与门户收录要求，使一门机制与实操结合、可追溯到兽医与行为学证据的课程能被稳定生成、验收与长期维护。

## Requirements

### Requirement: 课程构成与讲次范围

`courses/pets/` SHALL 由 12 讲组成，文件为 `lessons/0001–0012-*.html`，编号连续；主题依次为：猫狗差异与驯化史、选宠与家庭适配、犬的学习原理与训练、猫的行为与需求、营养与喂养、日常健康管理、常见疾病与急诊决策、行为问题分级干预、训练实操与社会化、环境丰容与生活质量、生命周期与临终决策、动物福利与产业陷阱。

#### Scenario: 课程完整存在

- **WHEN** 门户扫描 `courses/pets/` 目录
- **THEN** `lessons/` 下恰有 12 个 html，编号 0001–0012 连续且无缺号

#### Scenario: 主题顺序

- **WHEN** 按文件名排序检查 12 讲
- **THEN** 每讲主题与规定序列一致，差异与选宠在前、福利与产业批判在末

### Requirement: 单讲内容标准

每讲正文 SHALL 为 2500–4000 字简体中文，按「机制—证据—决策链—常见误区」组织，且 SHALL 至少包含一个内联 SVG 示意图。

#### Scenario: 字数与结构

- **WHEN** 检查任意一讲正文
- **THEN** 字数落在 2500–4000 字之间，且可识别出机制、证据、决策链、常见误区四个部分

#### Scenario: SVG 约束

- **WHEN** 检查任意一讲页面
- **THEN** 至少存在一个内联 SVG，且 SVG 不含硬编码颜色值，使用 `currentColor` 或 CSS 变量

### Requirement: 证据与来源纪律

每个关键数字、疾病结论与外部 URL SHALL 可追溯到兽医专业机构或同行评议研究；只有个体经验支撑的说法 SHALL 明确标注为经验并给出已知分歧；外部 URL SHALL 逐条实测可达，不可达的 SHALL 移除或替换。

#### Scenario: 链接实测

- **WHEN** 抽查任意一讲的外部链接
- **THEN** 每条都有可达性核实记录，且不存在 4xx/5xx、连接失败或反爬挑战页

#### Scenario: 经验与证据区分

- **WHEN** 检查涉及喂养、训练或行为矫正的建议
- **THEN** 每条能指出依据属于专业指南、同行评议研究还是饲养者经验，经验类不冒充共识

### Requirement: 医疗安全边界

课程 SHALL 将内容定位为教育信息而非兽医诊断；凡涉及疾病确诊、急诊处置与处方药，SHALL 引导读者就医，且 SHALL NOT 给出可自行执行的处方药剂量方案。

#### Scenario: 用药与确诊内容

- **WHEN** 检查涉及疾病或用药的讲次
- **THEN** 页面含明确的就医提示，且不出现具体处方药剂量表

#### Scenario: 急诊信号

- **WHEN** 检查「常见疾病与急诊决策」一讲
- **THEN** 列出至少 5 条需要立即就诊的可观察信号，并写明优先联系兽医

### Requirement: 课程材料完整性

课程 SHALL 包含 `MISSION.md`（Why / Success looks like / Constraints / Out of scope 四部分）、`RESOURCES.md`、至少一份 `reference/*.html` 速查与至少一条 `learning-records/*.md`。

#### Scenario: MISSION 结构

- **WHEN** 检查 `courses/pets/MISSION.md`
- **THEN** 四个部分齐全，且内容与本课程主题一致

#### Scenario: 速查与记录

- **WHEN** 检查课程目录
- **THEN** `reference/` 至少 1 个 html，`learning-records/` 至少 1 条 md

### Requirement: 门户收录与分类

`courses/pets/` SHALL 被门户自动扫描收录；`courses/categories.json` SHALL 在「生活与宠物」分组中登记 `pets`。

#### Scenario: 自动收录

- **WHEN** 启动门户服务
- **THEN** 宠物课程出现在课程列表，且可打开 MISSION 与各讲

#### Scenario: 分类登记

- **WHEN** 检查 `courses/categories.json`
- **THEN** 存在名为「生活与宠物」的分组，且其 `courses` 数组包含 `pets`

### Requirement: 课程递进与学习成功标准

课程 SHALL 按「认知差异 → 选择与准备 → 分科照护 → 问题处理 → 生命周期与伦理」由浅到深排列；完成后学习者 SHALL 能解释犬猫行为与营养的关键差异、为一个具体家庭给出选宠与照护判断、识别需就医的信号，并说明至少三种常见误区为何错。

#### Scenario: 递进顺序

- **WHEN** 检查 12 讲的排列
- **THEN** 认知与选择类讲次在前，问题处理居中，生命周期与伦理在末

#### Scenario: 学习成功标准

- **WHEN** 学习者完成课程
- **THEN** 能用自己的话说明猫与狗在社交需求、训练原理、营养需求上的差异，并为一只具体宠物指出下一步该做的检查或训练
