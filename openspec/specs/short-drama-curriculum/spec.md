# short-drama-curriculum Specification

## Purpose

为 knowledge 门户定义「短剧制作」综合课程的结构、12 讲范围、单讲内容与证据标准、平台规则与合规边界，以及材料完整性与门户收录要求，使一门覆盖选题到发行全链路、可被机器验收与人工抽查的课程能被稳定生成与长期维护。

## Requirements

### Requirement: 课程构成与讲次范围

`courses/short-drama/` SHALL 由 12 讲组成，文件为 `lessons/0001–0012-*.html`，编号连续；主题依次为：短剧形态与商业模式、观众与题材、选题与合规、剧本结构、人物与台词、分镜与竖屏镜头、制片流程与预算、拍摄现场、剪辑与试剪、声音与配乐、投流与发行、合规版权与复盘。

#### Scenario: 课程完整存在

- **WHEN** 门户扫描 `courses/short-drama/` 目录
- **THEN** `lessons/` 下恰有 12 个 html，编号 0001–0012 连续且无缺号

#### Scenario: 主题顺序

- **WHEN** 按文件名排序检查 12 讲
- **THEN** 每讲主题与规定序列一致，认知与剧本在前、拍摄与后期居中、发行与复盘在末

### Requirement: 单讲内容标准

每讲正文 SHALL 为 2500–4000 字简体中文，按「机制—证据—决策链—常见误区」组织，且 SHALL 至少包含一个内联 SVG 示意图。

#### Scenario: 字数与结构

- **WHEN** 检查任意一讲正文
- **THEN** 字数落在 2500–4000 字之间，且可识别出机制、证据、决策链、常见误区四个部分

#### Scenario: SVG 约束

- **WHEN** 检查任意一讲页面
- **THEN** 至少存在一个内联 SVG，且 SVG 不含硬编码颜色值，使用 `currentColor` 或 CSS 变量

### Requirement: 证据与来源纪律

每个关键行业数字、平台规则与外部 URL SHALL 标注来源与核实日期，并可追溯到平台官方文档、行业报告或可复核的公开数据；只有从业者经验支撑的说法 SHALL 明确标注为经验并给出已知分歧；外部 URL SHALL 逐条实测可达，不可达的 SHALL 移除或替换。

#### Scenario: 链接实测

- **WHEN** 抽查任意一讲的外部链接
- **THEN** 每条都有可达性核实记录，且不存在 4xx/5xx、连接失败或反爬挑战页

#### Scenario: 平台规则时效

- **WHEN** 检查引用平台分账、投流或审核规则的段落
- **THEN** 每处都写明来源与核实日期，并提示平台规则会变化、以官方最新文档为准

### Requirement: 合规与版权边界

课程 SHALL 将内容定位为创作与制作教育，不提供规避平台审核、刷量、搬运洗稿或侵犯版权的方法；涉及备案、版权采购、演员肖像与音乐授权时，SHALL 引导读者走正规授权与合同流程。

#### Scenario: 审核与流量作弊

- **WHEN** 检查涉及平台审核或流量获取的讲次
- **THEN** 页面不出现绕过审核、伪造数据或搬运他人内容的具体操作步骤

#### Scenario: 版权与授权

- **WHEN** 检查涉及剧本、音乐、素材或演员的讲次
- **THEN** 页面给出可执行的授权或合同提示，而非只写「注意版权」

### Requirement: 课程材料完整性

课程 SHALL 包含 `MISSION.md`（Why / Success looks like / Constraints / Out of scope 四部分）、`RESOURCES.md`、至少一份 `reference/*.html` 速查与至少一条 `learning-records/*.md`。

#### Scenario: MISSION 结构

- **WHEN** 检查 `courses/short-drama/MISSION.md`
- **THEN** 四个部分齐全，且内容与本课程主题一致

#### Scenario: 速查与记录

- **WHEN** 检查课程目录
- **THEN** `reference/` 至少 1 个 html，`learning-records/` 至少 1 条 md

### Requirement: 门户收录与分类

`courses/short-drama/` SHALL 被门户自动扫描收录；`courses/categories.json` SHALL 在「影视与创作」分组中登记 `short-drama`。

#### Scenario: 自动收录

- **WHEN** 启动门户服务
- **THEN** 短剧课程出现在课程列表，且可打开 MISSION 与各讲

#### Scenario: 分类登记

- **WHEN** 检查 `courses/categories.json`
- **THEN** 存在名为「影视与创作」的分组，且其 `courses` 数组包含 `short-drama`

### Requirement: 课程递进与学习成功标准

课程 SHALL 按「认知与商业 → 剧本创作 → 拍摄制作 → 后期 → 发行与复盘」由浅到深排列；完成后学习者 SHALL 能拆解一部短剧的题材与结构、写出带钩子与付费卡点的分集大纲、列出可执行的低成本拍摄方案，并说明投流与分账的基本判断依据。

#### Scenario: 递进顺序

- **WHEN** 检查 12 讲的排列
- **THEN** 认知与剧本类讲次在前，拍摄与后期居中，发行、合规与复盘在末

#### Scenario: 学习成功标准

- **WHEN** 学习者完成课程
- **THEN** 能用自己的话说明一个短剧项目从选题到上线的关键节点，并为自己的项目指出下一步该做的验证
