# Tasks

## 1. 课程组数据与扫描归一化

- [x] 1.1 整理 `courses/categories.json`：为 18 个分组补稳定 `id`、描述/顺序/颜色与阅读顺序，确认 53 门课全部且仅属于一个分组，保留既有 `series[]` 与 `courses{}` 元数据；验证：用脚本或测试断言无重复/未登记课程、所有 group id 唯一且安全
- [x] 1.2 `lib/scan.mjs`：`readCatalog` 归一化分组 `id`（显式优先、缺省确定推导、非法/重复回退），`buildGroups(catalog, courses)` 输出 `id/name/description/order/color/courses/courseCount/lessonCount` 并生成 `more` 兜底组；验证：`node --test tests/catalog.test.mjs` 新增用例通过
- [x] 1.3 `lib/scan.mjs`：`applyCatalog` 为课程写入 `groupId`/`groupIndex`/`groupTotal`，`buildCourseSummary` / `buildCourseDetail` 透传这些字段且保持旧字段不变；验证：新增/更新 `tests/catalog.test.mjs` 覆盖册序、幽灵成员与旧配置

## 2. 课程组详情与双模式接口

- [x] 2.1 `lib/scan.mjs`：新增 `buildGroupDetail(group, courses)`，输出组元数据、`counts`、按册序的课程（含 `lessons` 的 `file/title/words`）与展平讲义序列；验证：单测覆盖册序、展平顺序、空组与缺失课程
- [x] 2.2 `server.mjs`：新增 `GET /api/groups/:id`，用安全 id 校验 + `buildGroupDetail` + 既有 store 进度只读返回，非法 id 返回 400、不存在返回 404；`GET /api/courses` 顶层返回新 `groups` 与课程组字段；验证：`tests/server-security.test.mjs` / 新增接口测试通过
- [x] 2.3 `scripts/export.mjs`：顶层 `api/courses.json` 使用同一 `groups` 结构，逐组写 `api/groups/<id>.json`，写前确认 id 安全且不重复；验证：导出测试检查文件存在、字段与服务器等价，且 `node scripts/export.mjs` 成功

## 3. 课程组纯函数与路由

- [x] 3.1 `public/route-logic.js`：新增 `groupHash`、扩展 `readerReturnHash` 识别 `/g/<id>`，补齐 `groupStats`、`groupResumeTarget`、`groupLessonNav`、组筛选/标签匹配纯函数；验证：`node --test tests/route-logic.test.mjs tests/reader-logic.test.mjs` 覆盖聚合进度、续读目标、跨册边界、标签命中与返回路由
- [x] 3.2 `public/app.js`：`parseHash` / `render` 接入 `#/g/<id>` 路由，并实现课程组详情加载与模块级缓存（服务器 `/api/groups/:id`、静态 `api/groups/<id>.json`）；验证：冷打开 `#/g/<id>` 两种模式均可渲染，未知 id 显示空态

## 4. 首页课程组书架

- [x] 4.1 `public/app.js` / `public/styles.css`：在现有 `.book-grid` 与封面机制上增量改为课程组卡片网格（组名、描述、册数、讲数、整组进度、确定性/叠放封面），复用 `cover-art.js` 与并行书架改动，不覆盖当前工作区改动；验证：服务器与静态首页结构一致、无 console 错误
- [x] 4.2 首页在读卡、点击与统计切到组级语义：在读卡显示最近阅读课程组/当前册/讲题，点击组卡走组续读目标直接进阅读器，顶部统计与状态 tab 按组聚合；验证：手工/无头浏览器验证有进度组直达续读、无进度组直达第一册第一讲、已完成组显示再读
- [x] 4.3 首页筛选改为组级：状态、分组 chip、标签 chip 作用于课程组（任一课程命中标签即整组命中），计数显示组数与 `筛选结果 · n 组`，清除筛选恢复全部组；验证：筛选/空态/清除筛选在 390px 与桌面宽度下无溢出

## 5. 课程组总览页与入口

- [x] 5.1 `public/app.js` / `public/styles.css`：实现 `#/g/<id>` 总览页（组说明、整组进度、册数/讲数/时长、主入口按钮、按册课程与讲次列表、每讲完成态与点击进阅读器）；验证：冷打开、有进度续读、已完成再读、未知组空态均正常
- [x] 5.2 课程页与阅读器接入组入口：课程页展示课程组名称与册序并可进入总览页；阅读器目录抽屉头部提供「合订本总览」，从课程页/总览页返回阅读器时恢复原讲义与滚动位置；验证：返回路径与 `readerReturnHash` 测试通过

## 6. 合订本阅读器

- [x] 6.1 阅读器加载当前课程所属组详情，构建按册分组的合订本目录（当前册展开、当前讲高亮、跨册点击跳转）与全局位置显示，单册组行为与原课程目录一致；验证：多册组目录与全局 `n / m` 在服务器/静态两种模式一致
- [x] 6.2 阅读器上一讲/下一讲改为跨册连续导航，目标携带 `courseId + file`，`r-done` 与 `lastRead` 始终写目标课程；合订本首尾按钮禁用，参考资料/学习记录保持课程内范围；验证：单测覆盖跨册边界与同名文件不串课，浏览器验证跨册翻页和完成状态

## 7. 文档与集成验收

- [x] 7.1 更新 `README.md` 与 `AGENTS.md`：补充课程组/合订本数据字段、`#/g/<id>` 路由、`GET /api/groups/:id` 与静态 `api/groups/<id>.json`、以及全书架/组进度语义；验证：文档中的命令与接口与实际一致
- [x] 7.2 运行全量验证：`node --test`、`node scripts/audit-visuals.mjs`、`node scripts/audit-covers.mjs`、`node scripts/export.mjs` 全部成功，并检查 390px / 1280px 首页、组总览页、跨册阅读器与返回路径无回归
- [x] 7.3 复核并行改动：确认未覆盖 `refactor-library-grid`、`add-course-covers`、`add-driving-skills-series` 的工作区改动，课程正文、封面资产与 `progress.json` 格式未被破坏

## Workflow follow-up

- 验收通过后运行 `openspec archive add-course-groups` 更新主 specs（新增 `course-groups`，同步 `course-catalog` 与 `reader-experience`）。
- 用户确认后再提交并推送 `main`，由 Pages 审计与导出流程发布。
