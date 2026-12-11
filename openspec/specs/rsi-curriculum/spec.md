# rsi-curriculum Specification

## Purpose

为 knowledge 门户定义「RSI（递归自我改进）」课程的结构、讲次范围、内容与来源标准，使一门基于实测调研、从机制到治理的 12 讲课程可被稳定生成、验收与长期维护。

## Requirements

### Requirement: 课程构成与讲次范围

`courses/rsi/` SHALL 由 12 讲组成，文件为 `lessons/0001–0012-*.html`，编号连续；主题依次为：定义与判定、四个作用面、自生成数据、自我奖励、验证器、进化搜索代码、agent 架构搜索、记忆与技能、脚手架自优化、自动化 AI 研发、失败模式、2026 现状与治理。

#### Scenario: 课程完整存在

- **WHEN** 门户扫描 `courses/rsi/` 目录
- **THEN** `lessons/` 下恰有 12 个 html，编号 0001–0012 连续且无缺号

#### Scenario: 主题顺序

- **WHEN** 按文件名排序检查 12 讲
- **THEN** 每讲主题与规定序列一致，定义讲在首、治理讲在末

### Requirement: 单讲内容标准

每讲正文 SHALL 为 2500–4000 字简体中文，按「机制—真实案例—决策链—失败模式」组织，且 SHALL 至少包含一个内联 SVG 示意图。

#### Scenario: 字数与结构

- **WHEN** 检查任意一讲正文
- **THEN** 字数落在 2500–4000 字之间，且可识别出机制、真实案例、决策链、失败模式四个部分

#### Scenario: SVG 约束

- **WHEN** 检查任意一讲页面
- **THEN** 至少存在一个内联 SVG，且 SVG 不包含硬编码颜色值，使用 `currentColor` 或 CSS 变量

### Requirement: 来源与事实纪律

课程中每个关键数字、论文结论与外部 URL SHALL 可追溯到一手来源；外部 URL SHALL 逐条实测可达，不可达的 SHALL 移除或替换；调研 memo 只作线索，不得直接当作已核实结论。

#### Scenario: 链接实测

- **WHEN** 抽查任意一讲的外部链接
- **THEN** 每条都有可达性核实记录，且不存在 4xx/5xx、连接失败或反爬挑战页

#### Scenario: 数字可追溯

- **WHEN** 检查课程中的关键数字（如 AlphaEvolve 48 次乘法、DGM 的 SWE-bench 20→50）
- **THEN** 能指出对应的论文或官方页面，而非仅凭记忆

#### Scenario: memo 不直引

- **WHEN** 检查课程来源标注
- **THEN** 不出现以「调研 memo 已验证」作为唯一依据的引用，课程内链接均重新核实

### Requirement: 课程材料完整性

课程 SHALL 包含 `MISSION.md`（Why / Success looks like / Constraints / Out of scope 四部分）、`RESOURCES.md`、至少一份 `reference/*.html` 速查与至少一条 `learning-records/*.md`。

#### Scenario: MISSION 结构

- **WHEN** 检查 `courses/rsi/MISSION.md`
- **THEN** Why、Success looks like、Constraints、Out of scope 四个部分齐全，且内容与本课程主题一致

#### Scenario: 速查与记录

- **WHEN** 检查课程目录
- **THEN** `reference/` 至少 1 个 html，`learning-records/` 至少 1 条 md

### Requirement: 门户收录与分类

`courses/rsi/` SHALL 被门户自动扫描收录；`courses/categories.json` SHALL 在「智能与未来」分组中登记 `rsi`。

#### Scenario: 自动收录

- **WHEN** 启动门户服务
- **THEN** RSI 课程出现在课程列表，且可打开 MISSION 与各讲

#### Scenario: 分类登记

- **WHEN** 检查 `courses/categories.json`
- **THEN** 存在名为「智能与未来」的分组，且其 `courses` 数组包含 `rsi`

### Requirement: 课程递进与学习成功标准

课程 SHALL 按「定义 → 机制 → 系统 → 失败模式 → 治理」由浅到深排列；完成后学习者 SHALL 能够判定一个系统是否属于 RSI、区分四个作用面、评估验证器可信度，并识别至少三种失败模式。

#### Scenario: 递进顺序

- **WHEN** 检查 12 讲的排列
- **THEN** 定义类讲次在前、治理类讲次在后，机制与系统讲次居中

#### Scenario: 学习成功标准

- **WHEN** 学习者完成课程
- **THEN** 能用自己的话解释 RSI 的判定标准，并为一个具体场景指出应改哪一层、其验证器属于哪一档
