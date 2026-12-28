# ai-image-generation-curriculum Specification

## Purpose

为 knowledge 门户定义《AI 图片生成》课程的结构、12 讲范围、单讲内容与事实时效标准、安全合规边界及材料完整性要求，使一门从生成机制到可控出图的课程能被稳定生成、验收与长期维护。

## Requirements

### Requirement: 课程构成与讲次范围

`courses/ai-image-generation/` SHALL 由 12 讲组成，文件为 `lessons/0001–0012-*.html`，编号连续；主题依次为：生成原理与能力边界、模型与产品格局及选型、提示词结构与负向提示、审美控制、参考图与一致性、本地工作流入门、LoRA 与微调、结构控制、局部编辑与批量筛选、商业落地与交付、版权合规与平台规则、AI 图鉴别与创作伦理。

#### Scenario: 课程完整存在

- **WHEN** 门户扫描 `courses/ai-image-generation/` 目录
- **THEN** `lessons/` 下恰有 12 个 html，编号 0001–0012 连续且无缺号

#### Scenario: 主题顺序

- **WHEN** 按文件名排序检查 12 讲
- **THEN** 原理与选型在前，提示词、审美与工作流居中，商业落地、合规与伦理在末

### Requirement: 单讲内容标准

每讲正文 SHALL 为 2500–4000 字简体中文，按「机制—证据—决策链—常见误区」组织，且 SHALL 至少包含一个内联 SVG 示意图。

#### Scenario: 字数与结构

- **WHEN** 检查任意一讲正文
- **THEN** 字数落在 2500–4000 字之间，且可识别出机制、证据、决策链、常见误区四个部分

#### Scenario: SVG 约束

- **WHEN** 检查任意一讲页面
- **THEN** 至少存在一个内联 SVG，且 SVG 不含硬编码颜色值，使用 `currentColor` 或 CSS 变量

### Requirement: 事实时效与来源纪律

模型与产品名称、版本号、价格、平台规则等易变事实 SHALL 标注核实日期并给出来源；厂商宣称与独立评测 SHALL 区分标注；外部 URL SHALL 逐条实测可达，不可达的 SHALL 移除或替换。

#### Scenario: 易变事实标注

- **WHEN** 检查涉及模型能力、价格或平台规则的段落
- **THEN** 每处易变事实带有「截至 YYYY-MM」口径或核实日期，且能指出来源

#### Scenario: 厂商宣称区分

- **WHEN** 检查模型能力对比的结论
- **THEN** 标明该结论属于厂商宣称、第三方评测还是课程实测，不把厂商宣传当作独立结论

#### Scenario: 链接实测

- **WHEN** 抽查任意一讲的外部链接
- **THEN** 每条都有可达性核实记录，且不存在 4xx/5xx、连接失败或反爬挑战页

### Requirement: 安全与合规边界

课程 SHALL 将内容定位为教育与操作信息而非法律意见；涉及版权、商用授权、肖像权与深度伪造时 SHALL 引导读者核实授权与平台规则，并 MUST NOT 提供规避内容审核、伪造他人身份或生成违法内容的操作步骤。

#### Scenario: 合规提示

- **WHEN** 检查涉及商用、版权或真人肖像的讲次
- **THEN** 页面含明确的授权与平台规则核实提示，并说明本课程不构成法律意见

#### Scenario: 禁止性内容

- **WHEN** 检索全课程是否出现规避审核或伪造身份的教程
- **THEN** 不存在可执行的规避审核、伪造他人身份或生成违法内容的步骤

### Requirement: 动手练习与可复现产出

每讲 SHALL 至少包含一个可执行练习，给出输入、步骤与完成判据；课程 SHALL 至少提供一份端到端参考工作流，覆盖从需求到成图的完整链路。

#### Scenario: 练习可执行

- **WHEN** 检查任意一讲的练习块
- **THEN** 能指出现成的输入、可照做的步骤与可观察的完成判据

#### Scenario: 端到端流程

- **WHEN** 检查 `reference/` 下的工作流材料
- **THEN** 至少一份覆盖「需求拆解 → 模型选择 → 提示词/参考图 → 生成 → 筛选与修正」的完整链路

### Requirement: 课程材料完整性

课程 SHALL 包含 `MISSION.md`（Why / Success looks like / Constraints / Out of scope 四部分）、`RESOURCES.md`、至少两份 `reference/*.html` 速查与至少一条 `learning-records/*.md`。

#### Scenario: MISSION 结构

- **WHEN** 检查 `courses/ai-image-generation/MISSION.md`
- **THEN** 四个部分齐全，且内容与本课程主题一致

#### Scenario: 速查与记录

- **WHEN** 检查课程目录
- **THEN** `reference/` 至少 2 个 html，`learning-records/` 至少 1 条 md

### Requirement: 门户收录与分类

`courses/ai-image-generation/` SHALL 被门户自动扫描收录；`courses/categories.json` SHALL 在「AI 创作」分组中登记 `ai-image-generation`，并声明课程标签、摘要与与 `photography` 的人工关联。

#### Scenario: 自动收录

- **WHEN** 启动门户服务
- **THEN** AI 图片生成课程出现在课程列表，且可打开 MISSION 与各讲

#### Scenario: 分类登记

- **WHEN** 检查 `courses/categories.json`
- **THEN** 存在名为「AI 创作」的分组，其 `courses` 包含 `ai-image-generation`，且该课程的 tags、summary 与 related 可被读取

### Requirement: 课程递进与学习成功标准

课程 SHALL 按「原理 → 选型 → 控制 → 工作流 → 应用与伦理」由浅到深排列；完成后学习者 SHALL 能解释生成模型的能力边界、为一个具体场景选择模型与工作流、产出可复现的出图流程，并说明至少三类版权或合规风险。

#### Scenario: 递进顺序

- **WHEN** 检查 12 讲的排列
- **THEN** 原理与选型类讲次在前，控制与工作流居中，商业、合规与伦理在末

#### Scenario: 学习成功标准

- **WHEN** 学习者完成课程
- **THEN** 能用自己的话说明扩散与自回归路线的差异，并为「电商主图」「角色一致性」「局部修改」三类需求各自给出可执行的模型与工作流选择
