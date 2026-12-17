# Tasks

## 1. 基础登记与目录骨架

- [x] 1.1 修改 `courses/categories.json`：新增分组「产品与运营」（`order: 3.5`、`color: "mind"`、description ≤30 字），把 `product-for-engineers` 从「认知与工作」移入该组；`series[]` 新增「产品运营」（6 门 01→06）；`courses` 映射新增 6 条 tags + summary。验证：`node -e "JSON.parse(require('fs').readFileSync('courses/categories.json','utf8'))"` 退出码 0，且 `node --test` 112 用例通过
- [x] 1.2 新建 6 个课程目录与 `MISSION.md`（含 Why / Success looks like / Constraints / Out of scope 与讲次结构表）。验证：每份 MISSION 含四个小节标题，`lib/scan.mjs` 扫描后 6 门课出现在 API 列表
- [x] 1.3 写验收脚本 `node` 一次性检查：讲数、编号连续、字数 2500–4000、禁用标签与 `on*`、SVG 硬编码颜色。验证：脚本对当前 6 门空课输出缺失清单且退出码非 0

## 2. P1：01 全局与指标 + 02 用户运营

- [x] 2.1 `product-ops-01-foundations` 写入 9 讲：①运营在做什么 ②模块地图与协作 ③北极星指标与指标树 ④AARRR 与局限 ⑤留存活跃生命周期口径 ⑥指标口径、埋点与可信度 ⑦运营方案结构 ⑧常见误区 ⑨接手模块的 30 天计划。验证：`validateLessonFragment` 全通过、字数达标
- [x] 2.2 `product-ops-02-user-operations` 写入 10 讲：①分层与 RFM ②新用户激活 ③留存干预与习惯期 ④流失预警与召回 ⑤用户旅程与触点 ⑥用户访谈 ⑦激励体系 ⑧高价值用户与 KOC ⑨触达合规边界 ⑩周报与复盘。验证：同上
- [x] 2.3 两门课的 `reference/0001-glossary.html` 与 `RESOURCES.md`（外链抽查记录）。验证：`validateLessonFragment` 对 reference 目录通过，RESOURCES 中每条外链有核实结论
- [x] 2.4 批次验收：`node --test`、`node scripts/export.mjs`、`node server.mjs` 临时端口列表包含两组新课。验证：命令退出码与响应内容

## 3. P2：03 内容运营 + 04 活动运营

- [x] 3.1 `product-ops-03-content-operations` 写入 9 讲：①三段目标 ②选题机制与选题库 ③生产机制与创作者激励 ④质量与审核 ⑤分发与推荐逻辑 ⑥内容消费指标 ⑦矩阵与栏目化 ⑧冷启动 ⑨内容池治理与复盘。验证：契约校验 + 字数
- [x] 3.2 `product-ops-04-activity-operations` 写入 9 讲：①本质与适用场景 ②目标与形式选择 ③策划结构 ④激励设计 ⑤路径与转化漏斗 ⑥预热引爆收尾 ⑦风控与反作弊（不含绕过手法） ⑧复盘与 SOP ⑨完整案例拆解。验证：同上
- [x] 3.3 两门课的 reference 与 RESOURCES.md。验证：同 2.3
- [x] 3.4 批次验收：`node --test`、`node scripts/export.mjs`。验证：退出码 0

## 4. P3：05 数据与增长实验 + 06 社群与私域

- [x] 4.1 `product-ops-05-growth-experiments` 写入 10 讲：①数据素养与口径对齐 ②对比分群漏斗留存 ③假设与实验设计 ④样本量与显著性直觉 ⑤结果误读 ⑥增长模型 ⑦渠道 ROI 与 CAC/LTV ⑧实验台账与运营实践 ⑨看板与报表 ⑩用数据汇报与决策。验证：契约校验 + 字数
- [x] 4.2 `product-ops-06-community-operations` 写入 9 讲：①目标与类型 ②冷启动与种子用户 ③规则角色治理 ④内容与活动节奏 ⑤私域载体选择 ⑥私域旅程与分层触达 ⑦转化时机与合规话术 ⑧数据度量 ⑨规模化与外包。验证：同上
- [x] 4.3 两门课的 reference 与 RESOURCES.md。验证：同 2.3
- [x] 4.4 批次验收：`node --test`、`node scripts/export.mjs`。验证：退出码 0

## 5. 集成验收

- [x] 5.1 全量内容门：56 讲讲数/编号/字数/禁用项/外链检查脚本退出码 0；`node scripts/migrate-lesson.mjs --check --all` 通过
- [x] 5.2 门户行为验证：`node --test` 112 用例通过（不减少）；`node scripts/export.mjs` 成功；静态模式下「产品与运营」分组、6 门课、系列 prev/next 正确
- [x] 5.3 回归：`product-for-engineers` 只改变分组归属，首页可见、元数据与讲次不变

## Workflow follow-up

- 用户确认后 push `main`，由 Pages workflow 自动导出发布。
