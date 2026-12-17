# fitness-curriculum Specification
## Purpose

为 knowledge 门户定义「健身锻炼（减脂塑形）」课程的结构、10 讲范围、单讲内容与证据标准、健康安全边界与商业中立性要求，以及材料完整性与门户收录规则，使一门以训练生理与循证方法为依据、能区分有效方法与营销话术的课程可以被稳定生成、验收与维护。

## Requirements
### Requirement: 课程构成与讲次范围

`courses/fitness/` SHALL 由 10 讲组成，文件为 `lessons/0001–0010-*.html`，编号连续无缺号；主题依次为：训练与体成分基础、能量平衡与热量缺口、抗阻训练基础、抗阻训练计划变量、有氧与日常活动、训练营养 I（蛋白质与恢复）、训练营养 II（碳水与减脂期安排）、身体成分测量、减脂平台与常见误区、安全与长期坚持。

#### Scenario: 课程完整存在

- **WHEN** 门户扫描 `courses/fitness/` 目录
- **THEN** `lessons/` 下恰有 10 个 html，编号 0001–0010 连续且无缺号

#### Scenario: 主题顺序

- **WHEN** 按文件名排序检查 10 讲
- **THEN** 机制与能量基础在前，抗阻与有氧训练居中，营养、测量、误区与安全在末

### Requirement: 单讲内容标准

每讲正文 SHALL 为 2500–4000 字简体中文，按「机制—证据—决策链—常见误区」组织，且 SHALL 至少包含一个内联 SVG 示意图。

#### Scenario: 字数与结构

- **WHEN** 检查任意一讲正文
- **THEN** 字数落在 2500–4000 字之间，且可识别出机制、证据、决策链、常见误区四个部分

#### Scenario: SVG 约束

- **WHEN** 检查任意一讲页面
- **THEN** 至少存在一个内联 SVG，且 SVG 不含硬编码颜色值，使用 `currentColor` 或 CSS 变量

### Requirement: 证据与来源纪律

关键机制、训练建议与数字 SHALL 可追溯到运动生理教材、专业学会共识或同行评议研究；仅有个体经验、教练主张或厂商材料支撑的说法 SHALL 标注来源性质并写明已知分歧；外部 URL SHALL 逐条实测可达，不可达的 SHALL 移除或替换。

#### Scenario: 链接实测

- **WHEN** 抽查任意一讲的外部链接
- **THEN** 每条都有可达性核实记录，且不存在 4xx/5xx、连接失败或反爬挑战页

#### Scenario: 证据分级

- **WHEN** 检查涉及训练方法或营养建议的段落
- **THEN** 每条能指出依据属于指南、同行评议研究、小样本试验还是经验/厂商主张，后两者不冒充共识

### Requirement: 健康安全边界

课程 SHALL 定位为教育信息而非个体化训练或医疗处方；凡涉及既有伤病、急性疼痛、麻木放射、心血管或代谢疾病、妊娠、进食障碍与极端节食，SHALL 引导读者寻求医生或专业人员，且 SHALL NOT 给出可自行执行的药物方案或长期低于基础代谢的热量方案。

#### Scenario: 伤病与疼痛内容

- **WHEN** 检查抗阻训练与安全讲次
- **THEN** 页面含明确就医或求助提示，且不给出针对具体伤病的诊断或康复处方

#### Scenario: 极端减脂内容

- **WHEN** 检查热量缺口与减脂平台讲次
- **THEN** 不出现鼓励长期极低热量、催吐、利尿剂或减脂药物的内容，并对相关风险作出警示

### Requirement: 商业中立性

课程 SHALL NOT 推荐具体品牌、器械、补剂单品或购买链接；方法与营养讲解 SHALL 以机制、证据等级与可执行判据为主，价格与效果 SHALL NOT 被表述为相关；涉及器械或补剂时 SHALL 给出选择判据而非购物清单。

#### Scenario: 无带货内容

- **WHEN** 检查全部 10 讲
- **THEN** 不出现品牌推荐、联盟链接或「闭眼入」类购买指令

#### Scenario: 器械与补剂判据

- **WHEN** 检查训练器材或蛋白质补充相关段落
- **THEN** 给出的是必要性、替代方案与剂量区间判据，而非指定产品

### Requirement: 课程材料完整性

课程 SHALL 包含 `MISSION.md`（Why / Success looks like / Constraints / Out of scope 四部分）、`RESOURCES.md`、至少两份 `reference/*.html` 速查与至少一条 `learning-records/*.md`。

#### Scenario: MISSION 结构

- **WHEN** 检查 `courses/fitness/MISSION.md`
- **THEN** 四个部分齐全，且内容与减脂塑形主题一致

#### Scenario: 速查与记录

- **WHEN** 检查课程目录
- **THEN** `reference/` 至少 2 个 html，`learning-records/` 至少 1 条 md

### Requirement: 门户收录与分类

`courses/fitness/` SHALL 被门户自动扫描收录；`courses/categories.json` SHALL 在「身体与健康」分组中登记 `fitness`，并在 `courses` 映射中提供 `tags` 与一句话 `summary`。

#### Scenario: 自动收录

- **WHEN** 启动门户服务或导出静态版
- **THEN** 健身锻炼课程出现在课程列表，且可打开 MISSION 与各讲

#### Scenario: 分类登记

- **WHEN** 检查 `courses/categories.json`
- **THEN** 「身体与健康」分组的 `courses` 包含 `fitness`，且 `courses.fitness` 有 `tags` 与 `summary`

### Requirement: 学习递进与成功标准

课程 SHALL 按「机制与能量基础 → 抗阻与有氧训练 → 训练营养 → 测量与调整 → 安全与长期」由浅到深排列；完成后学习者 SHALL 能解释能量平衡与肌肉保留机制、设计一份包含抗阻训练与有氧的周计划、用可观察数据判断是否需要调整，并识别需要就医或求助的情况。

#### Scenario: 递进顺序

- **WHEN** 检查 10 讲的排列
- **THEN** 机制与基础训练讲次在前，测量、误区与安全讲次在末

#### Scenario: 学习成功标准

- **WHEN** 学习者完成课程
- **THEN** 能说明减脂期为何要保留抗阻训练、指出两个常见训练计划错误，并判断一条健身广告属于机制可信、证据不足还是纯营销
