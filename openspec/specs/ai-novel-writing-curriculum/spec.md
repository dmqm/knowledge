# ai-novel-writing-curriculum Specification

## Purpose

为 knowledge 学习门户定义一门以实战工作流为主的「AI 小说写作」课程：用 12 讲把模型能力边界、小说手艺与可复用的人机协作流水线组织成可跟做、可自检、可长期复用的学习路径，并约束证据来源与创作伦理边界。

## Requirements

### Requirement: 课程结构与讲次范围

`courses/ai-novel-writing/` SHALL 由 12 讲组成，文件为 `lessons/0001–0012-*.html`，讲次主题依次为：模型能力边界与失败模式、故事构件、设定圣经、构思与选题、大纲工程、人物与对话、场景写作、文风控制、长文连续性与一致性、分层改稿、工具链与自动化、伦理与创作主权。

#### Scenario: 课程完整性

- **WHEN** 门户扫描 `courses/ai-novel-writing/` 目录
- **THEN** `lessons/` 中恰好存在 12 个 html 文件，编号 0001–0012 连续且无缺号

#### Scenario: 讲次递进

- **WHEN** 按文件名顺序阅读 12 讲
- **THEN** 内容从「判断模型能做什么」推进到「独立完成并修订一部短篇」，工具链与伦理主题位于流水线之后

### Requirement: 每讲可跟做的实战交付物

每讲 SHALL 包含至少一个可直接复制使用的实战交付物，形式为提示词模板、流程步骤或自检清单，并与该讲主题对应；交付物 SHALL 能让学习者在自己的小说项目上执行，而不是只读的概念介绍。

#### Scenario: 提示词模板可复制

- **WHEN** 学习者阅读「大纲工程」或「场景写作」等任一讲
- **THEN** 页面中存在带占位符的提示词模板或分步操作清单，可直接粘贴到主流对话模型使用

#### Scenario: 交付物与主题对应

- **WHEN** 检查任一讲
- **THEN** 该讲的实战交付物覆盖本讲主题（如设定讲给设定表模板、改稿讲给分层修订清单）

### Requirement: 讲次内容标准

每讲正文 SHALL 为 2500–4000 字简体中文，可识别出「机制 / 证据 / 决策链 / 常见误区」四部分，并 SHALL 至少包含一张内联 SVG 示意图；SVG SHALL 使用 CSS 变量或既有类名着色，不写死颜色值。

#### Scenario: 篇幅与结构

- **WHEN** 抽取任一讲统计正文
- **THEN** 字数在 2500–4000 之间，四个部分均有可识别的小节或段落

#### Scenario: 图解约束

- **WHEN** 检查任一讲页面
- **THEN** 至少存在一张内联 SVG，且不含 `#xxxxxx`、`rgb(` 或具名颜色值

### Requirement: 证据与来源纪律

涉及模型能力、上下文长度、失败模式、出版与版权事实的关键陈述 SHALL 可追溯到可访问的一手来源或权威文档；外部 URL SHALL 在交付前实测可达并记录核实日期；SHALL NOT 凭记忆编造论文、引文、URL 或具体数值。

#### Scenario: 外链实测

- **WHEN** 交付任一讲或 `RESOURCES.md`
- **THEN** 每个外部 URL 均经过请求验证，无 4xx/5xx、连接失败或反爬挑战页

#### Scenario: 能力断言可回源

- **WHEN** 某讲断言某模型在长文一致性或指令遵循上的具体表现
- **THEN** 该断言注明来源（官方文档、评测或可复现实验）与日期；无法回源的经验判断显式标注为经验

### Requirement: 创作伦理与责任边界

课程 SHALL 明确 AI 是写作工具而非作者替身，讲解署名、版权、训练数据来源与平台披露要求；SHALL NOT 提供抄袭、洗稿、冒充在世作者或规避版权检测的操作指引；SHALL NOT 将 AI 输出宣称为可保证出版或可直接商用。

#### Scenario: 伦理讲覆盖

- **WHEN** 阅读「伦理与创作主权」一讲
- **THEN** 页面讨论署名与版权归属、平台/出版方披露要求、模仿在世作者风格的边界，并给出可执行的自我约束清单

#### Scenario: 不提供规避手段

- **WHEN** 检索全部 12 讲
- **THEN** 不出现抄袭、洗稿、规避 AI 检测或冒充他人的操作步骤

### Requirement: 课程配套与门户收录

课程 SHALL 包含 `MISSION.md`（Why / Success looks like / Constraints / Out of scope 四部分）、`RESOURCES.md`、至少 2 份 `reference/*.html` 速查（提示词与流程速查卡、改稿检查清单）与至少 1 条 `learning-records/*.md`；`courses/categories.json` SHALL 在「写作与创作」分组中登记 `ai-novel-writing`。

#### Scenario: MISSION 结构

- **WHEN** 打开 `courses/ai-novel-writing/MISSION.md`
- **THEN** 四个部分齐全且与本课程定位一致

#### Scenario: 门户自动收录

- **WHEN** 启动门户
- **THEN** 课程出现在课程列表的「写作与创作」分组，且可从 MISSION 进入

### Requirement: 学习成果标准

完成课程后，学习者 SHALL 能独立完成一条从构思到改稿的 AI 辅助小说流水线：写出可执行的故事引擎与章节大纲、维护设定与连续性、按结构/语言分层修订，并能说明所用模型的失败模式与人工接管点。

#### Scenario: 端到端产出

- **WHEN** 学习者按 12 讲流程完成练习
- **THEN** 能拿出一部有完整大纲、至少一个成稿章节与一份改稿记录的短篇项目

#### Scenario: 判断力

- **WHEN** 面对模型生成的一段正文
- **THEN** 能指出其中的套路化表达、前后矛盾或人物失真，并说明用哪一层修订或人工写作解决
