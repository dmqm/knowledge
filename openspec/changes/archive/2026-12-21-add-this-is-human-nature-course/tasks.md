# Tasks

## 1. 课程骨架与元数据

- [x] 1.1 创建 `courses/this-is-human-nature/`，写 `MISSION.md`、`NOTES.md`、`RESOURCES.md`、`learning-records/0001-mission-and-scope.md`，并在 `RESOURCES.md` 登记书籍元数据与已核实的心理学证据链接
- [x] 1.2 修改 `courses/categories.json`：`b-philosophy-psychology.courses` 末尾追加 `this-is-human-nature`，`courses{}` 增加 `tags`（2–4 个短词）、`summary`（≤30 字）与 `related`（`thinking-fast-and-slow`、`psychology-02-social-influence`）
- [x] 1.3 绘制独立 `cover.svg`（100×100、仅白色与透明度、≤12 KB、≤160 元素、哈希不与现有封面重复）

## 2. 讲义写作（10 讲，并行分工）

- [x] 2.1 `lessons/0001-read-the-book-with-x-ray.html`：全书地图、三类主张（可检验知识 / 经验法则 / 情绪金句）、批判性阅读方法
- [x] 2.2 `lessons/0002-human-nature-is-situational.html`：第 1 章前半——善恶之外、自利与亲社会、斯坦福监狱实验的方法学批评与复现争议
- [x] 2.3 `lessons/0003-expectation-and-suffering.html`：第 1 章后半——期望落差、控制圈、对己与对人的期待管理
- [x] 2.4 `lessons/0004-scarcity-comparison-and-attribution.html`：第 2 章——弱者思维、社会比较与相对剥夺、可控归因与理由化
- [x] 2.5 `lessons/0005-relationships-are-exchange.html`：第 3 章前半——社会交换、互惠规范、公平理论、谈钱、熟人成本
- [x] 2.6 `lessons/0006-value-and-energy-in-relationships.html`：第 3 章后半 + 第 7 章「值钱」——价值、供求、权力与声望两条路径、关系主动权
- [x] 2.7 `lessons/0007-red-light-thinking-and-inversion.html`：第 4 章——红灯思维、缓冲期、人与事分开、逆向思考与证伪
- [x] 2.8 `lessons/0008-iceberg-and-reading-people.html`：第 5 章——萨提亚冰山、三种期待、认知地图、共情与「读心术」边界、伦理限定
- [x] 2.9 `lessons/0009-people-pleasing-and-self-discipline.html`：第 6 章 + 第 8 章「被欺负是你允许的」——讨好模式、拒绝技能、健康自律与自我惩罚、施害者责任与求助
- [x] 2.10 `lessons/0010-put-it-to-work-ethically.html`：第 7–9 章 + 总结——成事、做人与谦逊、接纳 vs 认命、操纵与影响的界线、30 天实践计划

## 3. 参考速查与学习记录

- [x] 3.1 `reference/0001-core-concepts.html`：九章核心概念速查（书中命题 → 心理学对应 → 可执行动作 → 证据提醒）
- [x] 3.2 `reference/0002-reading-and-practice-checklist.html`：批判性阅读清单 + 关系与边界自查 + 30 天练习表

## 4. 质量门禁与验收

- [x] 4.1 10 讲逐篇通过 `validateLessonFragment` 契约校验，正文均落在 2500–4000 字
- [x] 4.2 `node scripts/audit-standard.mjs --course this-is-human-nature` 通过
- [x] 4.3 `node scripts/audit-visuals.mjs --course this-is-human-nature` 通过（手绘机制图覆盖率 ≥60%，无问题项）
- [x] 4.4 `node scripts/audit-covers.mjs` 通过
- [x] 4.5 `tests/covers.test.mjs` 课程总数断言更新为 56；全量 `npm run audit`、`node --test`、`node scripts/export.mjs` 通过
- [x] 4.6 核对所有外链在 `RESOURCES.md` 有可达性记录；检查伦理边界与 `categories.json` 登记恰好一次

## 5. 归档

- [x] 5.1 提交变更并运行 `openspec archive add-this-is-human-nature-course` 同步规格
