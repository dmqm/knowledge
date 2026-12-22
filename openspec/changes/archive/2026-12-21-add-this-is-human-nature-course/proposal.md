# Proposal

## Why

用户希望在「拾页」增加 王心傲《这就是人性：人间生存的醒脑指南》这本书的课程。现有 B 哲学与心理分组已有《思考，快与慢》和七门心理学系列课，但缺一门从日常处世、关系与自我认知出发、把流行读物的洞察放回心理学证据中检验的课程。本书观点鲜明、金句密集，也夹杂大量无法检验的经验断言；课程的价值不在于复述金句，而在于把每章拆成「可用的洞察 / 需要限定的经验法则 / 过度概括」三类，让读者能在关系、谈判与自我管理中真正用上，同时不被操控话术带着走。

## What Changes

- 新增课程 `courses/this-is-human-nature/`（《这就是人性：人间生存的醒脑指南》，10 讲），归入现有 `b-philosophy-psychology`（B 哲学与心理，B84）分组：
  - 0001 读法：全书地图与三类主张（可检验知识 / 经验法则 / 情绪金句）
  - 0002 人性的底色：善恶之外、自利与亲社会、斯坦福监狱实验的复现争议
  - 0003 痛苦与期待：期望落差、控制圈、对己对人的期待管理
  - 0004 弱者思维与比较：社会比较、相对剥夺、可控归因与理由化
  - 0005 关系的价值交换：社会交换、互惠规范、公平理论、谈钱与熟人成本
  - 0006 能量与关系主动权：价值、供求、权力与声望两条路径
  - 0007 红灯思维与逆向思考：习惯性反驳、缓冲期、逆向证伪
  - 0008 读懂对方：萨提亚冰山、认知地图、共情与「读心术」边界
  - 0009 讨好、边界与自律：讨好型模式、拒绝技能、健康自律与自我惩罚
  - 0010 处世与边界：成事、做人与谦逊、接纳 vs 认命、操纵与影响的伦理界线、30 天实践
- 每讲遵守既有 `lesson-content` 契约：`<!-- lc-lesson v1 -->` 片段、正文 2500–4000 字、至少 1 张手绘内联 SVG、至少 1 个表格/结构化对照块、1 处 `<details>` 检索练习、至少 1 条已核实可达的主源链接；全书 10 讲均含手绘机制图。
- 课程配套：`MISSION.md`、`RESOURCES.md`、`NOTES.md`、`learning-records/0001-mission-and-scope.md`、两份参考速查（`reference/0001-core-concepts.html`、`reference/0002-reading-and-practice-checklist.html`）与独立 `cover.svg`。
- `courses/categories.json`：`b-philosophy-psychology.courses` 末尾追加 `this-is-human-nature`；`courses{}` 增加该课的 `tags` 与 `summary`（及与 `thinking-fast-and-slow`、`psychology-02-social-influence` 的 `related`）。不加入「心理学」系列，保持该书作为独立单书的定位。
- `tests/covers.test.mjs`：仓库内课程总数断言由 55 更新为 56（新增 1 门课程的必然结果）；不改其他测试、服务端与依赖。

## Capabilities

### New Capabilities

- `human-nature-curriculum`: 《这就是人性》课程（`this-is-human-nature`）的构成与边界（10 讲 + 2 份速查）、批判性阅读立场、可执行练习与证据限定、可视化与元数据登记规则。

### Modified Capabilities

- 无。`course-catalog`、`course-groups`、`lesson-content`、`lesson-visuals` 与 `course-covers` 的既有规则全部复用，不改变语义。

## Impact

- 新增目录 `courses/this-is-human-nature/`（10 讲、2 份参考、1 份学习记录、MISSION/RESOURCES/NOTES、cover.svg）。
- 修改 `courses/categories.json`（1 个分组追加课程、1 条 `courses{}` 元数据）。
- 不影响服务端、前端、测试与依赖；`npm run audit`、`node --test` 与 `node scripts/export.mjs` 必须通过。
- 外部链接只引用已核验可达的书籍页面、百科/书评页或同行评议文献，逐条记录核实状态。
