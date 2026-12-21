# human-nature-curriculum Specification

## Purpose

为「拾页」定义《这就是人性：人间生存的醒脑指南》课程（`courses/this-is-human-nature/`）的构成、批判性阅读立场、单讲结构、可视化与证据纪律、练习与伦理边界，以及分类登记规则，确保课程把流行读物中的洞察落成可检验、可执行的行动，而不是复述金句。

## Requirements

### Requirement: 课程构成与讲次顺序

`courses/this-is-human-nature/` SHALL 由 10 讲组成，文件为 `lessons/0001–0010-*.html`，编号连续无缺号，依次为：读法与全书地图、人性底色与情境、期待与痛苦、弱者思维与比较归因、关系的价值交换、能量与关系主动权、红灯思维与逆向思考、冰山与读懂他人、讨好边界与自律、处世伦理与行动。课程 SHALL 配 2 份 `reference/*.html`、至少 1 篇 `learning-records/*.md`、`MISSION.md`、`RESOURCES.md`、`NOTES.md` 与 `cover.svg`。

#### Scenario: 课程完整存在

- **WHEN** 门户扫描 `courses/this-is-human-nature/`
- **THEN** `lessons/` 下恰有 10 个 html，编号 0001–0010 连续且无缺号

#### Scenario: 配套文件齐全

- **WHEN** 检查课程目录
- **THEN** 存在 `MISSION.md`、`RESOURCES.md`、`NOTES.md`、`cover.svg`、至少 2 份 `reference/*.html` 与至少 1 份 `learning-records/*.md`

### Requirement: 分类登记与元数据

`courses/categories.json` SHALL 在 `b-philosophy-psychology.courses` 末尾登记一次 `this-is-human-nature`，并在 `courses.this-is-human-nature` 提供 2–4 个短标签与不超过 30 字的 `summary`；该课 SHALL NOT 加入「心理学」系列，`related` 只能引用已存在的课程 id。

#### Scenario: 恰好登记一次

- **WHEN** 运行 `node --test tests/catalog.test.mjs`
- **THEN** `this-is-human-nature` 只出现在 `b-philosophy-psychology` 分组一次，且元数据校验通过

#### Scenario: 不污染既有系列

- **WHEN** 检查 `series[]` 中「心理学」系列的 `courses`
- **THEN** 仍为原有 7 门 `psychology-01`–`07`，不含 `this-is-human-nature`

### Requirement: 批判性阅读立场

每讲 SHALL 以书中对应章节的观点为引子，并把书中主张区分为「有研究支撑的机制」「可操作的经验法则」「需要限定的过度概括」三类；对引用心理学实验或经典研究（如斯坦福监狱实验、权力姿势、成长型思维）的讲次，SHALL 说明复现状况或证据边界，SHALL NOT 把书中金句当作已证实的科学结论。

#### Scenario: 情景实验讲次给出复现争议

- **WHEN** 检查 0002 讲关于斯坦福监狱实验的段落
- **THEN** 正文说明原实验的方法学批评与后续复现/档案研究结论，并据此限定「不要试探人性」的适用范围

#### Scenario: 经验法则标注适用条件

- **WHEN** 检查任意一讲中源自书中的处世建议
- **THEN** 正文给出至少一个适用条件或反例，而不是无条件断言

### Requirement: 单讲内容与可视化标准

每讲 SHALL 遵守 `lesson-content` 契约（首个非空白内容为 `<!-- lc-lesson v1 -->`），正文 SHALL 为 2500–4000 字；每讲 SHALL 至少包含 1 张手绘内联 SVG 与 1 个表格或结构化对照块，全部 10 讲均含手绘机制图；SVG SHALL 使用 `currentColor` / `lc-svg-*`，不得写死颜色、行内样式或脚本。

#### Scenario: 字数与契约通过

- **WHEN** 运行内容契约校验与 `node scripts/audit-standard.mjs --course this-is-human-nature`
- **THEN** 10 讲均通过契约且正文字数落在 2500–4000 之间

#### Scenario: 可视化覆盖达标

- **WHEN** 运行 `node scripts/audit-visuals.mjs --course this-is-human-nature`
- **THEN** 无问题项，手绘机制图覆盖率不低于 60%，每讲至少 2 个可视化块

### Requirement: 检索练习与可核实主源

每讲 SHALL 含至少 1 处先回忆后揭晓的 `<details>` 检索练习，正确项用 `<b>` 标出且解析可见；每讲 SHALL 推荐至少 1 条外部主源，且每个被引用的外部 URL MUST 在 `RESOURCES.md` 中记录为已核实可达。

#### Scenario: 练习格式合规

- **WHEN** 检查任意一讲的自测块
- **THEN** 存在 `<details>` 与 `<summary>`，展开后有带 `<b>` 的正确项和解释性解析

#### Scenario: 外链均有核实记录

- **WHEN** 抽查讲义中的外部链接
- **THEN** `RESOURCES.md` 中能找到对应条目与核实状态

### Requirement: 伦理边界与非操纵定位

课程 SHALL 明确区分「影响」与「操纵」，SHALL NOT 教授欺骗、PUA、情感操控或规避法律与道德的手段；涉及「吊胃口」「装」「逆向操控」等书中表述时，SHALL 给出伦理边界与对他人的尊重前提；涉及被欺凌、暴力或持续精神伤害时，SHALL 提示寻求专业或机构帮助，SHALL NOT 将伤害归咎于受害者。

#### Scenario: 操控类主题被限定

- **WHEN** 检查 0008 或 0010 讲中关于「吊胃口」「装」或关系博弈的段落
- **THEN** 正文说明哪些做法越界、为什么不建议使用，并给出尊重对方的替代表达

#### Scenario: 伤害归因不落回受害者

- **WHEN** 检查 0009 讲引用「被欺负是你允许的」的段落
- **THEN** 正文区分「可练习的边界」与「施害者责任」，并给出遭遇持续欺凌时的求助路径
