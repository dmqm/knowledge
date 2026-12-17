# Tasks

## 1. 目录登记与课程骨架

- [x] 1.1 修改 `courses/categories.json`：`j-art.courses` 追加 `her-portrait` 与 `framing-eye`；`courses{}` 增加两门课的 `tags`（2–4 个短词）与 `summary`（≤30 字）；`series[]` 新增「摄影师的视角」按 `framing-eye` → `her-portrait` 排列。验证：`node scripts/audit-standard.mjs --json` 中两门课的目录问题清零（讲义文件创建前允许 lesson 类错误）
- [x] 1.2 新建两门课的 `MISSION.md`、`NOTES.md`、`RESOURCES.md`、`learning-records/0001-*.md` 与唯一 `cover.svg`（100×100 白色遮罩、≤12 KB、≤160 元素）。验证：`node scripts/audit-covers.mjs` 对两门课通过且封面哈希不重复
- [x] 1.3 为两门课建立 `assets/CREDITS.md` 与 `assets/img/{_originals,opt}/` 资产目录。验证：每个引用图片均登记作者/作品/年份/许可/来源页与实测状态

## 2. 图片素材采集与加工

- [x] 2.1 用 Commons API 检索并核验 PD/CC0 候选（人像表情/姿势/光位、风景、城市、街拍、静物、食物、夜景等），拒绝非 PD/CC0 与不可达来源；记录到各课 `RESOURCES.md`
- [x] 2.2 用 Pillow 生成每张 `-640.webp`（≤120 KB）、`-1000.webp`（≤120 KB）与 `.jpg`（长边 1280、≤250 KB），保留 `_originals`；校验尺寸与体积
- [x] 2.3 在两门课中按讲引用照片（每讲至少 1 个真实案例图或裁切对照，同一作品引用不超过 2 讲），`figcaption` 写清作者、年份与读法。验证：全量讲义的 `<img>` 均有 alt、CREDITS 覆盖 100%

## 3. 《拍她：给女朋友拍照的摄影师视角》（her-portrait，13 讲）

- [x] 3.1 模块一（0001 摄影师视角、0002 开拍前、0003 穿搭妆发与配色）
- [x] 3.2 模块二（0004 现场用光、0005 取景 I、0006 取景 II）
- [x] 3.3 模块三（0007 静态姿势、0008 动作与互动、0009 表情、0010 现场引导 45 分钟）
- [x] 3.4 模块四（0011 室内场景、0012 户外与夜景、0013 选片轻修交付复盘）
- [x] 3.5 三份速查：`reference/0001-posing-expression-cheatsheet.html`、`0002-light-framing-cheatsheet.html`、`0003-30-day-plan.html`
- [x] 3.6 批次验证：`node scripts/audit-standard.mjs --course her-portrait`、`node scripts/audit-visuals.mjs --course her-portrait` 与契约校验通过

## 4. 《取景：摄影师的观看课》（framing-eye，13 讲）

- [x] 4.1 模块一（0001 摄影师先看什么、0002 光线先于构图、0003 距离与焦段）
- [x] 4.2 模块二（0004 视觉秩序与平衡、0005 减法与边界、0006 前景中景背景、0007 色彩与影调）
- [x] 4.3 模块三（0008 风景自然、0009 城市建筑、0010 街头瞬间）
- [x] 4.4 模块四（0011 静物小物与食物、0012 夜景天气与特殊条件、0013 从单张到系列）
- [x] 4.5 三份速查：`reference/0001-framing-toolbox.html`、`0002-scenes-and-light-cheatsheet.html`、`0003-30-day-eye-training.html`
- [x] 4.6 批次验证：`node scripts/audit-standard.mjs --course framing-eye`、`node scripts/audit-visuals.mjs --course framing-eye` 与契约校验通过

## 5. 集成验收

- [x] 5.1 全量 `npm run audit`（课程标准 + 图表 + 封面）退出码 0
- [x] 5.2 `node --test` 全绿、通过数不低于基线
- [x] 5.3 `node scripts/export.mjs` 成功，`dist/files/` 下两门课的讲义/参考/封面/图片齐全，`api/courses.json` 中两门课归入 `j-art` 且系列顺序正确
- [x] 5.4 抽查奖品/口径：无私人照片、无版权不明图片、器材描述与 `photography/NOTES.md` 一致、外链已在 `RESOURCES.md` 记录可达状态

## Workflow follow-up

- 用户确认后提交并 push，由 Pages workflow 发布；归档 change：`openspec archive add-photographer-perspective-courses`。
