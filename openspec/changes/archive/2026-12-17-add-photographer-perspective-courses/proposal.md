# Proposal

## Why

门户的《日常摄影实践》是 23 讲的教材式原理课，覆盖曝光、器材与通用构图，但缺两块真正到了现场才会用到的能力：面对女朋友这个具体的人，怎么取景、怎么引导姿势与表情、怎么安排一次拍摄；以及不限定拍人时，作为摄影师怎么看待风景、城市、街头、静物与夜景的取景。用户明确要求两门偏实践的「摄影师视角」课程，并且课程里要有真实示例图片与可执行的现场练习。

现在做的时机：课程目录的 `j-art` 分组、`lesson-content` 片段契约、`lesson-visuals` 可视化密度审计、`course-covers` 封面审计和静态导出都已稳定，新增课程只需在内容与元数据层落地，不需要改动服务端、路由或依赖。

## What Changes

- 新增两门实践导向课程，合计 26 讲，全部归入现有 `j-art`（J 艺术，中图法 J4）分组：
  - `her-portrait`《拍她：给女朋友拍照的摄影师视角》（13 讲 + 3 份速查）：摄影师视角、开拍前准备、穿搭妆发、现场用光、取景、静态姿势、动作与互动、表情、45 分钟现场引导、室内与户外夜景场景、选片交付复盘。
  - `framing-eye`《取景：摄影师的观看课》（13 讲 + 3 份速查）：观看方式、光线先于构图、距离与焦段、构图秩序、减法与边界、前景中景背景、色彩影调、风景、城市建筑、街头、静物食物、夜景天气、从单张到系列。
- 每讲采用 `<!-- lc-lesson v1 -->` 片段：正文 2500–4000 字；每讲至少 1 张手绘内联 SVG 与 1 个表格/图块；每讲一个真实照片案例（PD/CC0）或裁切对照、一个可勾选实拍验收任务与 `<details>` 自测。
- 课程资产：`courses/<id>/MISSION.md`、`lessons/*.html`、`reference/*.html`、`learning-records/*.md`、`RESOURCES.md`、`NOTES.md`、`cover.svg`、`assets/CREDITS.md` 与 `assets/img/`（仅已核验 PD/CC0 作品，记录来源、许可与可达状态）。
- `courses/categories.json`：`j-art` 的 `courses` 追加两门课；`courses{}` 新增两门课的 `tags` 与 `summary`；新增 `series[]`「摄影师的视角」按 `framing-eye` → `her-portrait` 串联（可选阅读顺序）。
- 不改 `server.mjs`、`lib/*`、`public/*`、`tests/*`；零新增依赖。

## Capabilities

### New Capabilities

- `photographer-perspective-curriculum`: 两门「摄影师视角」课程的构成与边界（`her-portrait` 13 讲、`framing-eye` 13 讲）、实践导向的讲义结构与验收标准、真实 PD/CC0 案例与 SVG 可视化约束、元数据登记与阅读顺序。

### Modified Capabilities

- 无。既有 `course-catalog`、`lesson-content`、`lesson-visuals` 与 `course-covers` 的规则全部复用，不改变其语义。

## Impact

- `courses/her-portrait/`、`courses/framing-eye/` 两个新课程目录（各 13 讲 + 3 份速查 + MISSION/RESOURCES/NOTES/learning-records/cover/assets）。
- `courses/categories.json`：`j-art.courses` 追加 2 项、`courses{}` 追加 2 条、`series[]` 追加 1 条。
- 不改服务端、前端、测试与依赖；`node --test` 基线不减少；`npm run audit` 与 `node scripts/export.mjs` 必须通过。
- 图片只收录已核验可达的 PD/CC0 作品，逐张登记；不提交任何私人照片。
