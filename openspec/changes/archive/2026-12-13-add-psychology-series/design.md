# Design

## Context

见 `proposal.md` 的 Why。约束来自既有实现与内容标准：

- 课程收录只认 `courses/<id>/` 下的 `MISSION.md` 或 `lessons/`（`lib/scan.mjs:188-193`），目录名以 `.` 开头才跳过；7 门课一旦写入 `MISSION.md` 就会出现在首页，交付期内不接受「先占位再慢慢填」的长期空课。
- `teach` 技能一次只产出一讲 HTML，按 `lessons/0001-<dash-case>.html` 递增，节内容契约禁止 `<style>/<script>/style=/on*`、class 限 `lc-` 白名单、SVG 用 `currentColor`。
- 系列课的 prev/next 与序号由 `series[].courses` 顺序推导（`lib/scan.mjs:442-454`），显式 `prev/next` 优先级更高但本 change 不需要。
- 分组 `order` 用 `Number.isFinite` 判定并做数值减法排序（`lib/scan.mjs:394,397`），允许小数；`color` 只认 `wealth/economy/mind/body/aesthetic/media/net`，未知回退中性色。
- `categories.json` 的引用是「归一化 + 忽略」而非拒绝（`lib/scan.mjs:285-301`），无效 slug 不产生幽灵课程。

## Goals / Non-Goals

**Goals:**

- 7 门课、71 讲在既有 `teach` 布局与内容契约下可独立验收、可中断续跑。
- 阅读顺序（01→07）由 `series[]` 决定，不依赖目录 mtime 或文件系统顺序。
- 证据与伦理守则写进每门课的 `MISSION.md` Constraints，使其成为每讲验收的一部分，而不是靠事后检查。

**Non-Goals:**

- 不改 `lib/scan.mjs`、`public/*`、`server.mjs`：分组、系列、标签、摘要、相关课程全部由既有语义承担。
- 不做心理测评工具、不做交互问卷、不接入任何外部心理服务 API。
- 不为 7 门课写自动化内容生成脚本：内容由 agent 用 `teach` 逐讲产出，脚本只做验收（字数、禁用标签、外链可达）。

## Decisions

### 1. 七门课切分与编号

按用户选定方向一门一课，id 采用 `psychology-0N-<slug>`，与亲密关系系列 `intimate-relationships-01-foundations` 同构，排序即阅读顺序：

| 编号 | 目录 | 讲数 | 定位 |
|---|---|---|---|
| 01 | `psychology-01-foundations` | 10 | 认知机制底座（感知/注意/记忆/学习/思维/睡眠） |
| 02 | `psychology-02-social-influence` | 10 | 情境力量、说服与群体 |
| 03 | `psychology-03-emotion-regulation` | 11 | 情绪、压力、自助调节与求助时机 |
| 04 | `psychology-04-personality` | 9 | 特质、动机、测评争议 |
| 05 | `psychology-05-development` | 10 | 毕生发展 |
| 06 | `psychology-06-clinical` | 11 | 异常心理与治疗体系、如何求助 |
| 07 | `psychology-07-habits` | 10 | 习惯回路与行为改变 |

备选是合并为 5 门（把 04 人格并入 02 社会、05 发展并入 03 情绪），被否决：两门课各自有独立的研究传统与决策用途，合并会让单课超过 15 讲、破坏「一门课一个可判定目标」的结构。71 讲与亲密关系系列（71 讲）、投资系列（72 讲）同量级，符合门户已有体量。

### 2. 交付批次与阅读顺序分离

阅读顺序固定按编号；交付顺序按「先能独立使用」排：P1 01 基础 → P2 03 情绪（最可实践）→ P3 02 社会 → P4 07 习惯 → P5 05 发展 → P6 06 临床（伦理审查最严，放后）→ P7 04 人格。每批完成即可本地预览，不阻塞后续批次。

### 3. 分组与系列登记

- 新分组「心理学」：`order: 3.75`（在建的「产品与运营」组已占用 3.5，本组排在其后、`order: 4` 的「身体与健康」之前），`color: "mind"`（复用既有 token，不新增颜色常量），`description` ≤30 字。
- `series[]` 新增一条「心理学」，`courses` 按 01→07 排列；prev/next 与「系列第 N 门」全部由 `applyCatalog` 推导，不写显式 `prev/next`。
- `courses` 映射每门课写 2–4 个中文 tags 与 ≤30 字 summary；`related` 只登记确有把握的跨组关联（如 03↔`thinking-fast-and-slow`、05↔亲密关系 01、07↔`fitness`），其余交给自动推导（同组 +2 / 共享标签 +1，上限 5）。

### 4. 三门新课之间的主题边界

- 03 情绪课讲「识别 + 调节 + 何时求助」，不教诊断与疗法比较；06 临床课讲「症状谱系 + 疗法机制 + 求助路径」，不教自助技术；07 习惯课讲「行为改变机制 + 环境设计」，不重复 03 的情绪调节。交叉处互相回链，避免同一讲内容在三门课里出现三次。
- 01 的判断与偏误讲只讲机制与实验来源，决策清单回链 `thinking-fast-and-slow`；05 的依恋讲只讲发展研究与气质交互，伴侣依恋测评回链亲密关系 01。

### 5. 证据与伦理守则的落地方式

每门课 `MISSION.md` 的 Constraints 固定含四条：引用研究标注来源与年份、复现争议与效应量必须标注、不做个案诊断或治疗建议、涉及危机给中国大陆可用求助渠道。06 临床课额外要求每讲末尾有「求助资源」块；03 情绪课在危机识别讲给出同样内容。验收时对 06 全线检索「求助」与「不替代」关键词，命中率不足即不通过。

### 6. 验收脚本边界

`node --test`（112 用例基线）、`node scripts/export.mjs`、`grep` 检查禁用标签与外链格式。字数检查用 Node 脚本统计正文文本长度；外链可达性用 `Invoke-WebRequest -Method Head` 抽查，结果记入该课 `RESOURCES.md`。不新增测试文件，避免把内容验收变成脆弱的断言。

## Risks / Trade-offs

- [71 讲体量大、周期长] → 按批次交付，tasks.md 以单讲 checkbox 记录进度，中断后可从未勾选项续跑；每批完成即跑全量测试与导出。
- [心理内容被误当诊断或治疗建议] → 伦理守则写进 MISSION Constraints；06 每讲强制求助块；正文不写「你有 X 障碍」式表述，只描述症状与就诊路径。
- [经典研究复现争议被当成定论] → 01/02/04/07 涉及从众、启动效应、意志力损耗的讲次必须标注复现状态；RESOURCES.md 记录来源与核实日期。
- [首页组内按 mtime 倒序，与 01→07 顺序不一致] → 既有行为（情感与关系组同样如此），系列导航由 `series[]` 的 prev/next 承担，首页顺序不改；如需固定顺序可另开 change。
- [order 3.75 依赖数值比较] → 已核实 `lib/scan.mjs:394,397` 用 `Number.isFinite` + 减法排序；若未来收紧为整数校验需同时调整本组 order。
- [空课占位影响手机端阅读] → 交付期内不 push，`dist/` 不提交；MISSION 与首批讲次同批写入，避免长期 0 讲的空壳。

## Migration Plan

无数据迁移。回滚 = 删除 7 个课程目录 + 还原 `courses/categories.json`（git checkout 该文件），无需涉及服务端或数据库。
