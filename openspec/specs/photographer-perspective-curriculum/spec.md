# photographer-perspective-curriculum Specification

## Purpose

定义门户新增的两门「摄影师视角」实践课程《拍她：给女朋友拍照的摄影师视角》（`her-portrait`）与《取景：摄影师的观看课》（`framing-eye`）的构成、实践导向讲义结构、真实案例与素材许可、资产完整性与隐私边界，使它们能被现有目录、阅读器、审计与静态导出直接收录而不改变既有系统语义。

## Requirements

### Requirement: 两门课程的结构与登记

两门课程 SHALL 各自拥有 `MISSION.md`、连续编号的 13 讲 `lessons/*.html`、3 份 `reference/*.html`、至少 1 篇 `learning-records/*.md`、`RESOURCES.md`、`NOTES.md`、唯一 `cover.svg` 与 `assets/CREDITS.md`，并 SHALL 恰好登记在 `courses/categories.json` 的 `j-art` 分组一次；`courses{}` 中 SHALL 提供 2–4 个短标签与不超过 30 字的 summary，`series[]` SHALL 以「摄影师的视角」按 `framing-eye` → `her-portrait` 声明阅读顺序。

#### Scenario: 目录与结构表一致

- **WHEN** 校验两门课的 `MISSION.md` 结构表与 `courses/<id>/lessons/` 文件名前缀
- **THEN** 两者讲次集合完全一致，均为 0001–0013，无缺讲、无重号、无未登记讲次

#### Scenario: 元数据登记通过标准审计

- **WHEN** 运行 `node scripts/audit-standard.mjs`
- **THEN** 两门课均出现在 `j-art` 分组中且只登记一次，`tags`、`summary`、分组字段与课程 id 全部通过校验

#### Scenario: 既有课程不受影响

- **WHEN** 合并前后运行 `node --test`
- **THEN** 既有测试全部通过，通过用例数不减少

### Requirement: 实践导向的单讲结构

每讲讲义 SHALL 为 `<!-- lc-lesson v1 -->` 语义片段，正文 2500–4000 字，SHALL 包含一个真实案例或一步现场决策拆解、至少 2 个可视化块（其中至少 1 张手绘内联 SVG）、恰好一个可执行的实拍任务块（含任务描述、可观察的验收标准与时长或张数要求），以及至少 1 个 `<details>` 自测；练习 MUST 只依赖课程限定的 iPhone Air 与 DJI Osmo Pocket 4 或常见家居、户外环境。

#### Scenario: 单讲字数与契约达标

- **WHEN** 审计脚本检查任一新增讲义
- **THEN** 文件首个非空白内容为 `<!-- lc-lesson v1 -->`，`validateLessonFragment` 通过，字数在 2500–4000 之间

#### Scenario: 可视化与练习达标

- **WHEN** 对每讲讲义统计 SVG、带表头表格与 figure 图注
- **THEN** 每讲至少 2 个可视化块、至少 1 张手绘 SVG、figure 均有 `figcaption`，且含一个带验收标准的实拍任务与至少一个 `<details>`

#### Scenario: 纯理论或纯清单页被拒绝

- **WHEN** 某讲只有概念说明与知识点罗列，没有案例拆解、现场步骤或实拍验收
- **THEN** 该讲不符合本能力要求，须补足案例与可执行任务

### Requirement: 真实案例与素材许可

课程真实照片 SHALL 只使用来源页明确标注公有领域（PD）或 CC0 的作品，逐张登记作者、作品名、年份、来源页与许可于 `assets/CREDITS.md`，并在 `RESOURCES.md` 记录实测可达状态；同一作品被引用的讲次 MUST NOT 超过 2 讲；每张照片 MUST 配 `figcaption` 说明作者、年份与「这张图在教什么」；图解 SHALL 优先使用内联 SVG 且不写死颜色。

#### Scenario: 未登记或非自由许可图片被拒绝

- **WHEN** 检查任意新增照片文件
- **THEN** 它能在 `assets/CREDITS.md` 找到对应条目，来源页许可为 PD 或 CC0，且来源页实测可达

#### Scenario: 照片带解读且复用有限

- **WHEN** 抽查任一讲中的 `<img>` 或 `<picture>`
- **THEN** 图片有 `alt` 与含作者/年份/读法的 `figcaption`，同一作品未在超过 2 讲中重复出现

#### Scenario: 现代情侣场景的素材边界

- **WHEN** 某现代场景（咖啡馆、街头、夜景等）没有合适的 PD/CC0 真实照片
- **THEN** 该讲使用 SVG 机位/分镜示意与实拍任务，不引用版权不明的图片或冒充纪实的生成图

### Requirement: 事实与器材口径一致

课程中涉及器材能力的断言 SHALL 与 `courses/photography/NOTES.md` 已核对的 iPhone Air（单摄 26mm、2× 裁切 52mm、无人像专业长焦）与 DJI Osmo Pocket 4 单摄版（等效 20mm、f/2.0、1 英寸传感器、拍照 1/8000–4 s、ISO 50–12800、最近对焦 0.2 m）口径一致，MUST NOT 编造规格、菜单项或统计数据；外部链接 MUST 实测可达并优先复用已有 `RESOURCES.md` 中已核验的链接。

#### Scenario: 器材描述可追溯

- **WHEN** 抽查任一讲关于焦段、光圈、快门、ISO、补光灯或格式的表述
- **THEN** 该表述与既有核对记录一致，不出现两台机没有的镜头、光圈可调或未确认的菜单项

#### Scenario: 外部链接可核验

- **WHEN** 检查新增的外部链接
- **THEN** 链接来自已实测可达来源或本次实测返回 200，并在 `RESOURCES.md` 留有核实记录

### Requirement: 隐私、伦理与交付

课程 SHALL 在拍人与街拍相关内容中明确同意与隐私边界：不提交或示范任何私人照片，发布她的照片须经本人同意，被拒绝拍摄时停止，不拍陌生儿童；最终交付 SHALL 引导读者按同意范围分享与保存照片。

#### Scenario: 拍她课程的隐私边界

- **WHEN** 审阅 `her-portrait` 的交付与发布相关讲次
- **THEN** 内容明确要求在发布前征得被摄者同意、尊重不想公开的照片，并说明练习照片留在个人设备而非公开仓库

#### Scenario: 街头与公共场景边界

- **WHEN** 审阅 `framing-eye` 的街头讲次
- **THEN** 内容包含可问先问、被拒绝即停止、不拍陌生儿童与不发布可识别人身份的敏感信息等可执行规则

### Requirement: 门户与静态导出兼容

新增课程 SHALL 被现有扫描器识别并按 `j-art` 分组展示，`her-portrait` 与 `framing-eye` 的封面、讲义、参考页与相对链接 MUST 同时兼容本地服务器与 `scripts/export.mjs` 生成的静态站；新增内容 MUST NOT 要求修改 `server.mjs`、`lib/*`、`public/*` 或 `tests/*` 的既有行为。

#### Scenario: 静态导出成功

- **WHEN** 运行 `node scripts/export.mjs`
- **THEN** 退出码为 0，产出包含两门课的全部讲义、参考页、封面与图片资源，且 `api/courses.json` 中两门课归属 `j-art`

#### Scenario: 审计全套通过

- **WHEN** 运行 `npm run audit` 与 `node --test`
- **THEN** 课程标准审计、图表审计、封面审计与全量测试均通过
