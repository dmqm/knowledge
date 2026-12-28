# intimate-relationships-series Specification

## Purpose

为 knowledge 门户定义「情感与关系」六门系列课的内容边界、讲数、质量与成功标准，使一套结合中国国情、由浅到深的亲密关系课程可以被稳定验收与长期维护。

## Requirements

### Requirement: 系列课程构成

「情感与关系」系列 SHALL 由 6 门课程组成，课程目录与讲数固定为：`intimate-relationships-01-foundations`（10 讲）、`intimate-relationships-02-self`（11 讲）、`intimate-relationships-03-dynamics`（11 讲）、`intimate-relationships-04-skills`（15 讲）、`intimate-relationships-05-marriage`（11 讲）、`intimate-relationships-06-long-term`（13 讲），合计 71 讲。

#### Scenario: 系列课程完整存在

- **WHEN** 门户扫描 `courses/` 目录
- **THEN** 6 门课程目录均被识别，且每门课程的 `lessons/*.html` 数量与规定讲数一致

#### Scenario: 每门课程不少于十讲

- **WHEN** 校验任意一门课程的讲数
- **THEN** 该课程讲数不少于 10 讲

### Requirement: 各课程主题范围

每门课程 SHALL 覆盖其指定主题范围，课程之间不得互相替代主题。

#### Scenario: 入门课主题覆盖

- **WHEN** 检查 `intimate-relationships-01-foundations` 的讲次主题
- **THEN** 覆盖情感教育缺位与常见迷思、爱情三角、四种依恋类型（各一讲）、依恋可变性、关系阶段论、中国式关系脚本

#### Scenario: 自我课主题覆盖

- **WHEN** 检查 `intimate-relationships-02-self` 的讲次主题
- **THEN** 覆盖原生家庭与代际传递、自我价值、需求清单、边界（讨好与拒绝协商）、情绪调节、触发点、独生子女与 421 家庭、性别角色、自我分化

#### Scenario: 关系评估课主题覆盖

- **WHEN** 检查 `intimate-relationships-03-dynamics` 的讲次主题
- **THEN** 覆盖健康关系判据、信任、尊重、PUA 与煤气灯、冷暴力/经济控制/孤立、Gottman 四骑士、关系权力、隐私与空间、自我损耗、沉没成本、离开决策

#### Scenario: 相处技能课主题覆盖

- **WHEN** 检查 `intimate-relationships-04-skills` 的讲次主题
- **THEN** 覆盖非暴力沟通、讲感受、倾听、冲突处理流程、修复尝试、道歉与原谅、金钱观、性与亲密、家务与隐形劳动、期待管理、异地恋、伴侣的家人、关系仪式、理性与感性整合、主动增进亲密（回应性、自我暴露、情感账户）

#### Scenario: 婚姻现实课主题覆盖

- **WHEN** 检查 `intimate-relationships-05-marriage` 的讲次主题
- **THEN** 覆盖婚姻三重契约、彩礼、婚房、婚礼与两家人、家庭边界、催婚催生、生育决策、城市选择、婚前必谈清单、婚前与共同财产、离婚冷静期

#### Scenario: 长期与深水区课主题覆盖

- **WHEN** 检查 `intimate-relationships-06-long-term` 的讲次主题
- **THEN** 覆盖长期维护、伴侣之爱、关系倦怠与中年危机、育儿中的伴侣关系、出轨成因与修复（2 讲）、家庭暴力、成瘾与专业求助、分手心理、离婚（法律与心理，2 讲）、单身与再婚、关系年度体检

### Requirement: 中国国情内容覆盖

系列内容 SHALL 结合中国语境，包含催婚、彩礼、婚房、双方家庭边界、城乡与代际差异、杀猪盘与 PUA、离婚冷静期等主题，且案例与法规表述符合中国大陆现实。

#### Scenario: 中国语境主题检索

- **WHEN** 检索系列全部课程正文与标题
- **THEN** 上述中国语境主题均至少在一讲中被实质性讨论，而非仅提及名词

#### Scenario: 法规表述核对

- **WHEN** 课程提及婚姻相关法律法规（如婚前财产、共同财产、离婚冷静期）
- **THEN** 表述与现行《中华人民共和国民法典》婚姻家庭编一致，并标注核实日期

### Requirement: 内容质量标准

每讲正文 SHALL 为 2500–4000 字简体中文，按「机制 + 真实案例 + 决策链」组织，每讲 SHALL 至少包含一个内联 SVG 示意图且不写死颜色，外部资源链接 SHALL 逐条核实可达。

#### Scenario: 单讲字数与结构

- **WHEN** 检查任意一讲正文
- **THEN** 正文字数落在 2500–4000 字之间，且可识别出机制说明、真实案例、决策链三个部分

#### Scenario: 示意图要求

- **WHEN** 检查任意一讲页面
- **THEN** 至少存在一个内联 SVG 示意图，且 SVG 不包含硬编码的颜色值

#### Scenario: 外部链接核实

- **WHEN** 检查任意一讲中的外部资源 URL
- **THEN** 每个 URL 均有可达性核实记录，不存在凭记忆编造的链接

### Requirement: 课程递进与 MISSION

系列内部 6 门课 SHALL 按由浅到深排列，每门课内部讲次 SHALL 按由浅到深排序；每门课 SHALL 包含 `MISSION.md`，含 Why、Success looks like、Constraints、Out of scope 四个部分。

#### Scenario: 课程与讲次排序

- **WHEN** 检查系列课程列表与单门课讲次列表
- **THEN** 课程编号 01 至 06 与讲次编号均体现认知深度的递进，从概念理解逐步走向长期关系与危机处理

#### Scenario: MISSION 结构完整

- **WHEN** 检查任意一门课的 `MISSION.md`
- **THEN** 文件包含 Why、Success looks like、Constraints、Out of scope 四个部分，且内容与该课程主题一致

### Requirement: 学习成功标准

完成系列后，学习者 SHALL 能够：识别自己的依恋类型与触发点并进行情绪调节；使用沟通与冲突流程把冲突谈成；依据健康关系判据评估关系是否值得长期投入；就婚姻现实议题形成个人立场与谈判方案；主动运用回应性、自我暴露与情感账户等机制增进亲密。

#### Scenario: 依恋与情绪调节

- **WHEN** 学习者完成「看懂自己」课程
- **THEN** 能说出自己的依恋类型、主要触发点与至少两种情绪调节方法

#### Scenario: 冲突处理

- **WHEN** 学习者完成「相处能力」课程
- **THEN** 能按非暴力沟通与冲突处理流程完整处理一次真实分歧

#### Scenario: 关系评估

- **WHEN** 学习者完成「看懂关系」课程
- **THEN** 能用健康判据与自我损耗评估对一段关系给出有依据的判断

#### Scenario: 婚姻议题决策

- **WHEN** 学习者完成「走向婚姻」课程
- **THEN** 能就钱、房、双方家庭、生育、异地等议题写出自己的立场与谈判要点

#### Scenario: 主动增进亲密

- **WHEN** 学习者完成「相处能力」课程
- **THEN** 能设计并执行至少两项增进亲密的日常实践，如回应式倾听、分层自我暴露、每周关系 check-in

### Requirement: 边界与求助指引

课程内容 SHALL NOT 提供个案心理咨询或法律意见；涉及家庭暴力、成瘾、严重心理危机等情形时，SHALL 给出专业求助渠道与法律途径指引。

#### Scenario: 危机情形指引

- **WHEN** 课程内容涉及家暴、成瘾或严重心理危机
- **THEN** 该讲包含专业求助渠道（如心理援助热线、法律援助）与安全建议，并明确课程不替代专业干预

### Requirement: 门户收录与分类

6 门课程目录 SHALL 位于 `courses/` 下并被门户自动收录；`courses/categories.json` SHALL 在「情感与关系」分组中登记全部 6 门课程。

#### Scenario: 门户自动收录

- **WHEN** 启动门户服务
- **THEN** 6 门课程出现在课程列表中，且各自可打开 MISSION 与讲次

#### Scenario: 分类登记

- **WHEN** 检查 `courses/categories.json`
- **THEN** 存在名为「情感与关系」的分组，且 `courses` 数组包含全部 6 个课程 slug
