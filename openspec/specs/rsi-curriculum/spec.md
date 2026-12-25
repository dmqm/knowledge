# rsi-curriculum Specification

## Purpose

为 knowledge 门户定义「RSI（递归自我改进）」课程的结构、讲次范围、内容与来源标准，使一门基于实测调研、从机制到治理的 12 讲课程可被稳定生成、验收与长期维护。

## Requirements

### Requirement: 课程构成与讲次范围

`courses/rsi/` SHALL 由 18 讲组成，文件为 `lessons/0001–0018-*.html`，编号连续；主题依次为：定义与判定、四个作用面、自生成数据、自我奖励、验证器、进化搜索代码、agent 架构搜索、记忆与技能、脚手架自优化、自动化 AI 研发、失败模式、2026 现状与治理、RLVR、推理时自我改进、验证器工程（一）、验证器工程（二）与最小 harness、评估学、元层与开放式 RSI。

#### Scenario: 课程完整存在

- **WHEN** 门户扫描 `courses/rsi/` 目录
- **THEN** `lessons/` 下恰有 18 个 html，编号 0001–0018 连续且无缺号

#### Scenario: 主题顺序

- **WHEN** 按文件名排序检查 18 讲
- **THEN** 0001 为定义讲、0012 为治理讲、0013 起依次为 RLVR、推理时自我改进、验证器工程（一）、验证器工程（二）、评估学、元层与开放式 RSI，且 0018 为末讲

#### Scenario: 存量讲次不重排

- **WHEN** 对比本次变更前后的 `lessons/` 目录
- **THEN** 0001–0012 的 12 个文件名逐字节不变，新增内容仅以 0013–0018 追加

### Requirement: 单讲内容标准

每讲正文 SHALL 为 2500–6000 字简体中文，其中 0013–0018 SHALL 不少于 3000 字；按「机制—真实案例—决策链—失败模式」组织，且 SHALL 至少包含一个内联 SVG 示意图。

#### Scenario: 字数与结构

- **WHEN** 检查任意一讲正文
- **THEN** 字数落在 2500–6000 字之间（0013–0018 不低于 3000 字），且可识别出机制、真实案例、决策链、失败模式四个部分

#### Scenario: SVG 约束

- **WHEN** 检查任意一讲页面
- **THEN** 至少存在一个内联 SVG，且 SVG 不包含硬编码颜色值，使用 `currentColor` 或 CSS 变量

#### Scenario: 工程讲次含可执行步骤

- **WHEN** 检查 0015、0016 两讲
- **THEN** 每讲至少给出一段可直接照做的步骤（评分器骨架或 harness 骨架），步骤与 `reference/0003-experiment-ladder.html` 的对应级别一致，不出现「选择一个合适的评测框架」这类不可执行的建议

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

课程 SHALL 包含 `MISSION.md`（Why / Success looks like / Constraints / Out of scope 四部分）、`RESOURCES.md`（覆盖 0001–0018 全部讲次）、至少 3 份 `reference/*.html`（术语表、判断框架、实验阶梯）与至少 3 条 `learning-records/*.md`。

#### Scenario: MISSION 结构

- **WHEN** 检查 `courses/rsi/MISSION.md`
- **THEN** 四个部分齐全，且讲数（18 讲）、速查份数（3 份）与结构表与 `lessons/`、`reference/` 实际文件一致

#### Scenario: 速查与记录

- **WHEN** 检查课程目录
- **THEN** `reference/` 恰有 3 个 html 且含实验阶梯，`learning-records/` 至少 3 条 md，其中一条记录本次扩写的决策与未验证假设

#### Scenario: 资源清单覆盖新讲

- **WHEN** 检查 `RESOURCES.md` 的章节标题
- **THEN** 存在覆盖 0013–0018 的六个讲次小节，每节至少一条带核实日期的来源

### Requirement: 门户收录与分类

`courses/rsi/` SHALL 被门户自动扫描收录；`courses/categories.json` SHALL 在「智能与未来」分组中登记 `rsi`。

#### Scenario: 自动收录

- **WHEN** 启动门户服务
- **THEN** RSI 课程出现在课程列表，且可打开 MISSION 与各讲

#### Scenario: 分类登记

- **WHEN** 检查 `courses/categories.json`
- **THEN** 存在名为「智能与未来」的分组，且其 `courses` 数组包含 `rsi`

### Requirement: 课程递进与学习成功标准

课程 SHALL 按「定义 → 机制 → 系统 → 失败模式 → 治理 → 机制与工程深挖」由浅到深排列，深挖段以存量讲次的概念为前提、不重新定义；完成后学习者 SHALL 能判定系统是否属于 RSI、区分四个作用面、评估验证器可信度、识别至少三种失败模式，并能写出一个抗 hack 的评分器、在 CI 中挂一个带预算与回滚的最小自改进环、对一份「跨域自改进」声明给出独立复现标准。

#### Scenario: 递进顺序

- **WHEN** 检查 18 讲的排列
- **THEN** 定义类讲次在前、治理类讲次在 0012、工程深挖类讲次在 0013–0018，且 0013 开头一段明确回扣第 4、5 讲

#### Scenario: 学习成功标准

- **WHEN** 学习者完成课程
- **THEN** 能用自己的话解释 RSI 的判定标准，并为一个具体场景指出应改哪一层、其验证器属于哪一档

#### Scenario: 工程能力验收

- **WHEN** 学习者完成 0015–0017 与实验阶梯
- **THEN** 能提交一份包含评分器、held-out 集、预算上限、回滚方式与一次噪声基线测量的实验记录，且能据此判断一次「涨点」是否超过噪声

### Requirement: 实验阶梯速查

`reference/0003-experiment-ladder.html` SHALL 提供 L0–L5 六级实验阶梯；每级 SHALL 包含目标、最小实现、验收判据、预算上限、失败信号、对应讲次六项；单级任务 SHALL 可在一周内以单机加公开模型 API 完成，不依赖自建训练集群。

#### Scenario: 六级完整

- **WHEN** 打开实验阶梯页
- **THEN** 存在 L0–L5 连续六级，级别名称与主旨可辨识，不缺级

#### Scenario: 每级六字段

- **WHEN** 检查任意一级
- **THEN** 目标、最小实现、验收判据、预算上限、失败信号、对应讲次六项齐全，验收判据以可运行的检查表述（如「评分器在 held-out 上的通过率」），不写「理解」「掌握」这类不可验收措辞

#### Scenario: 与讲次对应

- **WHEN** 检查各级的「对应讲次」字段
- **THEN** 每级至少引用 0015、0016、0017 中的一讲，且被引用的讲次内能找到指向该级的回链
