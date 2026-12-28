# Design

## Context

仓库已有 53 门课程、`j-art` 分组与 `photography`（23 讲，旧格式）都稳定运行；`lesson-content` 契约要求新讲义用 `<!-- lc-lesson v1 -->` 片段，`lesson-visuals` 要求每讲 ≥2 可视化块且 ≥60% 讲义含手绘 SVG，`course-covers` 要求唯一单色 `cover.svg`，`audit-standard` 对新课程严格执行 2500–4000 字与必填结构。本次只在内容与 `courses/categories.json` 元数据层新增两门课程，不改代码路径。

## Goals / Non-Goals

**Goals:**
- 交付两门可在线/静态阅读、可被三项审计与全量测试直接收录的 13 讲实践课程。
- 每讲有真实案例或裁切对照、内联 SVG 机制图、实拍任务与验收标准，能直接带着手机出门用。
- 图片只用已核验的 PD/CC0 作品，逐张登记并可追溯来源；SVG 不写死颜色、跟随主题。

**Non-Goals:**
- 不修改 `server.mjs`、`lib/*`、`public/*`、`tests/*`、`scripts/*` 与依赖。
- 不重写旧 `photography` 课程的 23 讲，不把它迁成新格式。
- 不提交任何用户或他人的私人照片；不使用版权不明网图或伪装成实拍的生成图。

## Decisions

### 1. 两门独立课程 + 可选 series

`her-portrait` 解决「人」的引导，`framing-eye` 解决「画面」的判断；各自 13 讲，互不依赖。`categories.json` 的 `series[]` 增加「摄影师的视角」按 `framing-eye` → `her-portrait` 排列，使课程页的 prev/next 串联；不新建分组，两门课都追加到 `j-art.courses` 末尾。备选方案是并入 `photography` 作为 0024–0049，但与旧课程「日常摄影实践」的通用定位冲突且旧格式难统一，故不采用。

### 2. 统一的单讲骨架

每讲固定 `h1 → lc-lede → 痛点场景 → 核心判断（h2 × 3–5）→ 案例拆解 + figure → 现场步骤/话术表 → lc-card 实拍任务（任务/验收/时长）→ details 自测`。案例拆解每讲至少一处 `<figure>`（真实 PD/CC0 照片或 SVG 机制图），每讲至少 1 张 `lc-svg-*` 风格的手绘 SVG 与 1 个带 `<thead>`/`<th scope>` 的表格；SVG 只用 `currentColor`、`fill-opacity`/`stroke-opacity` 与 `url(#id)` 本地 marker，字号 ≥11，`viewBox`、`role="img"`、`aria-labelledby` 指向 `<title>`。不使用 `div`/`span`/行内 `style`。

### 3. 真实照片的许可与加工

- 来源：Wikimedia Commons 文件页（`extmetadata` 的 `LicenseShortName` 为 `Public domain` 或 `CC0`）、大都会博物馆 Open Access（CC0）、美国国会图书馆 FSA/OWI（PD）。每个候选先用 Commons API 核对许可与来源页，再下载 1280px 缩略图到工作区临时目录。
- 加工：Pillow 生成 `assets/img/opt/<slug>-640.webp`、`<slug>-1000.webp`（宽度 640/1000，q78 起逐档降到 ≤120 KB）与 `<slug>.jpg`（长边 1280，q82 起降到 ≤250 KB），`_originals/<slug>.jpg` 保留原图；`width`/`height` 按 jpg 成片像素填写。
- 登记：`assets/CREDITS.md` 逐张写作者、作品、年份、许可、来源页与实测状态；`RESOURCES.md` 记录搜索/核验日期与链接清单。同一作品全课程引用 ≤2 讲。
- 现代场景无合适 PD/CC0 时，使用 SVG 俯视/分镜图 + 本讲实拍任务，不硬凑图片。

### 4. 封面与个人资料

两门课各画一张 100×100 白色遮罩 `cover.svg`（≤12 KB、≤160 元素）：`her-portrait` 用取景框四角 + 人像半身 + 对焦框；`framing-eye` 用眼睛/取景框 + 山形与画幅边界，与现有 53 张不同。`learning-records/` 各写 1 篇建立课程基线与范围决策；`NOTES.md` 记录器材口径、来源策略与用户偏好（手机阅读、偏实践、示例图片）。

### 5. 写作方式

为保证 26 讲在统一风格下可控交付，按课程与模块分批直接写文件，每批写完立刻跑 `node scripts/audit-standard.mjs --course <id>`、`node scripts/audit-visuals.mjs --course <id>` 与契约校验，发现问题在本批修正；最后统一登记封面、跑全量 `npm run audit`、`node --test`、`node scripts/export.mjs`。

## Risks / Trade-offs

- [26 讲篇幅大、易触发字数上下限] → 每讲初稿按约 3000–3500 字目标写；用 `countUnits` 审计逐个校准，低于 2500 补案例/步骤，高于 4000 精简复述。
- [PD/CC0 现代人像稀少] → 以经典 PD 案例讲通用判断 + SVG 分镜补现代场景，并在 CREDITS 中如实标注作品年代与题材；不冒充当代实拍。
- [Wikimedia 缩略图 URL 或许可差异] → 逐张用 API 读取 `LicenseShortName` 与 1280px 直链，下载后验证文件可打开；驳回非 PD/CC0 项。
- [新增内容可能让静态导出/测试超时] → 图片控制在单张体积红线内（webp ≤120 KB、jpg ≤250 KB），总共约 20–30 张；导出后确认退出码 0。
