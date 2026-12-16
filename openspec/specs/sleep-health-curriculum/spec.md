# sleep-health-curriculum Specification

## Purpose

为 knowledge 门户定义「睡眠健康」课程的结构、12 讲范围、内容与证据标准、医疗安全边界及门户收录规则，使读者能从睡眠机制走到可执行的行为干预，并知道何时必须求助专业医疗。

## Requirements

### Requirement: 课程构成与讲次顺序

`courses/sleep-health/` SHALL 由 12 讲组成，文件为 `lessons/0001–0012-*.html`，编号连续无缺号；主题依次为睡眠系统、睡眠需要与睡眠债、光与生物钟、咖啡因酒精与尼古丁、睡眠环境与行为线索、睡眠监测、失眠机制、CBT-I 核心方法、昼夜节律问题、睡眠呼吸问题与就医信号、睡眠与身心健康、个人睡眠方案。

#### Scenario: 课程完整存在

- **WHEN** 门户扫描 `courses/sleep-health/`
- **THEN** `lessons/` 下恰有 12 个 html，编号 0001–0012 连续且无缺号

#### Scenario: 由机制走向行动

- **WHEN** 按文件名顺序检查 12 讲
- **THEN** 前六讲先建立机制与测量，后六讲进入失眠、节律、呼吸问题、共病与个人方案

### Requirement: 单讲内容与可视化标准

每讲正文 SHALL 为 2500–4000 字简体中文，按「机制—证据—决策链—常见误区」组织；每讲 SHALL 至少包含 1 个内联 SVG 和 1 个表格或结构化对照块，且至少 1 讲包含 3 个可视化块。

#### Scenario: 字数与结构达标

- **WHEN** 检查任意一讲正文
- **THEN** 正文字数落在 2500–4000 字之间，且可识别出机制、证据、决策链与常见误区四个部分

#### Scenario: 可视化块达标

- **WHEN** 检查任意一讲页面
- **THEN** 至少存在 1 个带图注的内联 SVG 和 1 个表格或结构化对照块，且图示紧邻所解释的机制

#### Scenario: SVG 合规

- **WHEN** 检查任意一讲的内联 SVG
- **THEN** SVG 使用 `currentColor` 或既有 `lc-svg-*` 词汇，无硬编码颜色、外部样式或脚本依赖

### Requirement: 检索练习与主源

每讲 SHALL 包含至少 1 处先回忆后揭晓的静态检索练习，并推荐至少 1 个可核实的主源；练习答案解析 MUST 直接可见或位于 `<details>` 展开内容中。

#### Scenario: 检索练习存在

- **WHEN** 检查任意一讲
- **THEN** 页面含一道自测题，正确答案在展开后明确标出，且解析说明为什么错

#### Scenario: 主源可追溯

- **WHEN** 检查任意一讲推荐的外部资源
- **THEN** 至少有一条链接指向专业学会、指南、系统综述或同行评议研究

### Requirement: 证据与来源纪律

关键机制、数字和干预建议 SHALL 可追溯到睡眠医学指南、专业学会共识、系统综述或同行评议研究；仅有小样本、个体经验或厂商材料支撑的说法 SHALL 标注证据性质与局限，SHALL NOT 把单一研究写成共识。

#### Scenario: 证据分级

- **WHEN** 检查涉及睡眠时长、补觉、咖啡因半衰期或 CBT-I 效果的段落
- **THEN** 正文能指出依据属于指南、系统综述、单项研究还是经验判断

#### Scenario: 外链核实

- **WHEN** 抽查任意一讲的外部链接
- **THEN** 每条都有可达性核实记录，不存在凭记忆编造或已失效的 URL

### Requirement: 医疗安全边界

课程 SHALL 定位为健康教育而非诊断或治疗处方；涉及持续失眠、明显日间嗜睡、打鼾伴憋醒、血压难控、倒班驾驶风险、抑郁或自伤风险时，SHALL 引导读者就医或联系专业机构，SHALL NOT 给出可自行执行的处方药、镇静剂或补剂治疗方案。

#### Scenario: 呼吸问题红旗

- **WHEN** 读者在课程中对照打鼾、憋醒、晨起头痛与日间嗜睡等症状
- **THEN** 页面明确说明这些是就医评估信号，而不是可自行用 App 或器械确诊的结论

#### Scenario: 失眠与情绪风险

- **WHEN** 课程涉及长期失眠合并情绪低落、绝望或自伤想法
- **THEN** 页面给出立即联系专业人员或当地急救/危机支持的指引，并声明课程不替代专业干预

#### Scenario: 不提供药物方案

- **WHEN** 检查全部 12 讲
- **THEN** 不出现可照做的处方药、镇静剂、褪黑素剂量方案或停药建议

### Requirement: 商业中立性

课程 SHALL NOT 推荐具体睡眠产品、品牌、可穿戴设备型号、补剂单品或购买链接；涉及设备与补剂时 SHALL 给出选择判据、证据边界与替代方案，不得把价格或营销话术当作效果证据。

#### Scenario: 无带货内容

- **WHEN** 检查全部 12 讲
- **THEN** 不出现品牌推荐、联盟链接或「必买」类购买指令

#### Scenario: 设备只给判据

- **WHEN** 检查睡眠监测与睡眠环境相关段落
- **THEN** 正文说明设备能测什么、不能测什么，以及何时不值得为此付费

### Requirement: 与既有课程的内容边界

本课程 SHALL NOT 重复 `psychology-01-foundations` 的睡眠与认知表现主线，也 SHALL NOT 重复 `psychology-03-emotion-regulation` 的睡眠与情绪调节主线；交叉主题 SHALL 只从睡眠健康机制切入，并回链对应课程。

#### Scenario: 认知表现只作背景

- **WHEN** 检查睡眠系统或睡眠债相关讲次
- **THEN** 认知表现只用于解释睡眠不足的后果，不重复心理学基础课的注意、记忆与任务安排清单

#### Scenario: 情绪调节不重复

- **WHEN** 检查睡眠与身心健康相关讲次
- **THEN** 该讲聚焦双向机制与求助边界，不重复情绪调节课的认知重评、正念与行为激活练习

### Requirement: 课程材料完整性

课程 SHALL 包含 `MISSION.md`（Why / Success looks like / Constraints / Out of scope 四部分）、`RESOURCES.md`、至少 2 份 `reference/*.html` 速查与至少 1 条 `learning-records/*.md`。

#### Scenario: MISSION 结构完整

- **WHEN** 检查 `courses/sleep-health/MISSION.md`
- **THEN** 四个二级标题齐全，且内容与睡眠健康主题一致

#### Scenario: 速查与记录存在

- **WHEN** 检查课程目录
- **THEN** `reference/` 至少 2 个 html，`learning-records/` 至少 1 条 md

### Requirement: 门户收录与分类

`courses/sleep-health/` SHALL 被门户自动扫描收录；`courses/categories.json` SHALL 在「身体与健康」分组中登记 `sleep-health`，并在 `courses` 映射中提供 2–4 个 `tags` 与不超过 30 字的 `summary`。

#### Scenario: 自动收录

- **WHEN** 启动门户服务或导出静态版
- **THEN** 睡眠健康课程出现在「身体与健康」分组，且可打开 MISSION 与全部讲次

#### Scenario: 分类登记

- **WHEN** 检查 `courses/categories.json`
- **THEN** 「身体与健康」分组的 `courses` 包含 `sleep-health`，且 `courses.sleep-health` 有合法 `tags` 与 `summary`

### Requirement: 学习递进与成功标准

课程 SHALL 按「睡眠机制 → 测量 → 行为干预 → 节律与疾病边界 → 个人方案」由浅到深排列；完成后学习者 SHALL 能解释睡眠压力与昼夜节律、识别失眠的维持因素、执行一套 CBT-I 风格的自助步骤、判断何时需要就医，并写出一份可复盘的两周睡眠方案。

#### Scenario: 机制与干预衔接

- **WHEN** 学习者完成前八讲
- **THEN** 能用睡眠压力、昼夜节律与过度觉醒解释自己的睡眠问题，并说明刺激控制与睡眠限制分别改变什么

#### Scenario: 个人方案可执行

- **WHEN** 学习者完成第 12 讲
- **THEN** 能写出一份含基线记录、单一变量调整、复盘日期与停止条件的两周方案

#### Scenario: 求助边界清晰

- **WHEN** 学习者完成课程
- **THEN** 能列出至少 4 条应就医的睡眠信号，并说明课程不能替代诊断、药物管理或专业 CBT-I
