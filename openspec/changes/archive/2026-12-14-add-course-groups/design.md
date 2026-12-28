# Design

## Context

见 `proposal.md` 的 Why。当前实现的约束：

- `courses/categories.json` 已有 `groups[]`（首页分区）、`series[]`（课程级顺序）和 `courses{}`（标签/摘要/关联）；`groups[].courses` 已有声明顺序，但没有稳定 `id` 与组级学习语义。
- 目录与详情由 `lib/scan.mjs` 的 `buildCourseSummary` / `buildCourseDetail` 统一生成；`server.mjs` 与 `scripts/export.mjs` 共用同一套 builder，必须继续保持字段一致。
- 进度有两种来源但结构一致：服务器 `progress.json` 按 `courseId -> lessons[file]` 存，静态模式 `localStorage` 的 `lc:progress` 同构；最近阅读 `lc:last-read` 按 `courseId -> { file, y, at }` 存在浏览器。
- 阅读路由固定为 `#/read/<courseId>/<kind>/<file>`；课程页 `#/c/<courseId>`；`public/route-logic.js` 同时被浏览器与 `node --test` 引入。
- 工作区有并行的书架网格（`refactor-library-grid`）与封面（`add-course-covers`）改动：封面由 `courses/<id>/cover.svg` 与 `public/cover-art.js` 提供，首页使用 `.book-grid` / 封面卡类名。本次实现必须增量复用这些结构，不覆盖并行改动。
- 安全约束：所有课程 id 走 `isSafeCourseId()`，路径判断走 `lib/safe-path.mjs` 的 realpath 包含关系；静态导出会按 id 写文件，组 id 也必须先验证为安全单段名。

## Goals / Non-Goals

**Goals:**

- 18 个现有分组全部升级为可学习的课程组合订本：稳定 id、有序册序、组级目录/总览页、组级进度与续读。
- 服务器与静态导出共享同一套课程组 builder 与 JSON 形状，静态模式不依赖任何新服务器 API。
- 阅读器在现有 `#/read/...` 路由不变的前提下获得跨册连续翻页与合订本目录，保证搜索、深链与既有课程页不失效。
- 不新增依赖，不改课程正文、`content-contract`、`progress.json` 结构和写接口。

**Non-Goals:**

- 不重新划分 18 个分组的主题边界，不合并或删除现有课程；仅补全 `id`、顺序与元数据。
- 不做组级间隔重复、学习计划、笔记或跨组推荐算法。
- 不让课程组成为唯一入口：课程页、课程级系列 `series[]`、课程级相关课程与搜索继续工作。
- 不新增服务端进度写入或组级进度文件；组进度永远现算。

## Decisions

### 1. 课程组仍是 `groups[]`，不引入第二套 collection 数据

`groups[]` 的 `courses` 顺序直接作为合订本册序，新增 `id` 字段。理由：

- 现有 53 门课已全部登记在 `groups[]`，升级现有结构比重建 `collections[]` 更少迁移成本，也不会产生「分组与课程组」两套重叠概念。
- 旧配置只有 `name`/`courses` 时仍可工作：`id` 缺省按 `slugify(name)` 推导，若为空/不安全/冲突则回退为 `group-<序号>` 并追加去重后缀；`id` 统一经 `isSafeCourseId()` 校验，保证可作为 API 路由段与静态文件名。
- `series[]` 保留原语义（课程级系列名与 prev/next 来源），不强制并入课程组；现有关于 `series` 的规格继续成立。课程组阅读顺序只由 `groups[].courses` 决定。
- 未登记课程在有内容时形成合成组 `{ id: "more", name: "更多主题", order: MAX, color: null }`；没有未登记课程时不输出该组。

### 2. 组级字段与 builder 形状

`lib/scan.mjs` 归一化 `catalog.groups`，并为每个成员课程写入 `groupId`、`groupIndex`、`groupTotal`。`buildGroups(catalog, courses)` 返回组摘要列表：

```js
{ id, name, description, order, color, courses: [courseId...], courseCount, lessonCount }
```

`courses` 只保留真实存在且去重后的成员，顺序即册序；`courseCount` / `lessonCount` 由真实课程统计，避免幽灵成员。`buildCourseSummary` / `buildCourseDetail` 增加 `groupId`、`groupIndex`、`groupTotal`，保留原有 `group` 名称字段以兼容现有调用方。

新增 `buildGroupDetail(group, courses)`：

```js
{
  id, name, description, order, color,
  counts: { courses, lessons, words },
  courses: [
    { id, title, summary, tags, color, cover, counts,
      total, firstLesson, lastLesson,
      lessons: [{ file, title, words }] }
  ],
  lessons: [{ courseId, courseTitle, courseIndex, file, title, words, index }]
}
```

`lessons` 按册序 + 讲次顺序展平，供阅读器跨册翻页与合订本目录直接消费。服务器 `GET /api/groups/:id` 复用 `buildGroupDetail`，额外附带 `progress: { [courseId]: { lessons } }`（来自既有 store，仅读）；静态 `api/groups/<id>.json` 不带进度，由浏览器本地进度现算。`GET /api/courses` 与 `api/courses.json` 顶层 `groups` 使用同一 `buildGroups`。

### 3. 组详情按需加载，不把全站 566 讲塞进首页

- 首页请求 `GET /api/courses` 或 `api/courses.json`，只拿课程列表 + 组摘要，继续维持首屏体积。
- 课程组总览页 `#/g/<id>` 在冷启动时请求组详情；服务器走 `/api/groups/:id`，静态走 `api/groups/<id>.json`。前端用模块级 `Map` 按组 id 缓存，刷新后失效即可，避免在首页预加载全部讲题。
- 阅读器进入某课程时，课程详情先给出 `groupId`；若课程属于多册组，再按需取组详情，构建合订本目录与跨册 prev/next。单册组与非课程组课程直接使用课程内讲义列表。
- 备选方案是把整组合订本数据塞进课程详情或 `/api/courses`。前者会让每次打开讲义都多背一整组数据；后者让首页为 566 讲买单，均不如按需加载。

### 4. 组进度、状态与续读全部是纯函数派生

在 `public/route-logic.js` 增加无 DOM 的纯函数，供浏览器与测试共用：

- `groupStats(courses, progressByCourse)`：汇总组内全部讲义的 `done`/`total`/`pct` 与状态（`unread`/`reading`/`done`），输入允许服务器摘要（`done`/`total`）或静态 `lessons + progress` 形态。
- `groupResumeTarget(groupDetail, lastRead)`：遍历组内课程，取 `lastRead[courseId]` 中 `at` 最新且 `file` 仍在该课程讲义中的记录；没有则取第一册第一讲。输入输出都带 `courseId`，避免不同课程同名文件串课。
- `groupLessonNav(groupDetail, courseId, file)`：返回合订本全局序号、总数、上一讲、下一讲（每个目标都带 `courseId` 与 `file`），边界返回 `null`。
- `groupTagMatch(group, courses, tag)` 与 `sortGroups`：供首页筛选与排序复用。

服务器模式按课程摘要的 `done`/`total` 直接得到组进度；静态模式在 `listCourses` 已按本地进度重算每课 `done`/`total`，同样可用。组总览页需要每讲完成态时，服务器用组详情返回的 `progress`，静态用 `localLessons(courseId)`。不新增任何写入接口，也不改 `progress.json`。

### 5. 阅读路由不变，合订本上下文由课程推出

阅读器继续使用 `#/read/<courseId>/lessons/<file>`，不把组 id 塞进 URL：

- 从首页、搜索、课程页、组总览页进入同一讲的 URL 完全相同，深链与旧书签不失效。
- 阅读器根据当前课程的 `groupId` 加载组详情，得到合订本目录、全局位置与跨册 prev/next；课程内 `reference`/`learning-records` 仍按课程展示。
- `next`/`prev` 变成 `{ courseId, file }` 目标：离开当前课最后一讲时跳到下一册第一讲，跨课程写入的 `lastRead` 始终用目标课程 id。`r-done` 仍写当前课程 + 当前文件。
- 顶栏位置从「课程内进度」切换为合订本全局位置（单册组等价于课程内进度），`title`/`aria-label` 带所属册信息；窄屏仍只显示 `n / m`。目录抽屉按册渲染分组标题与讲次列表，当前册展开/高亮，并在头部提供「合订本总览」入口。
- 备选方案是新增 `#/read/<groupId>/...` 路由；它会让同一讲义出现两个 URL，破坏搜索与既有深链，因此不采用。

### 6. 路由与返回语义

`public/route-logic.js` 扩展：

- `groupHash(groupId)` → `#/g/<encodeSegment(groupId)>`。
- `readerReturnHash(fromPath)` 识别 `/c/<id>` 与 `/g/<id>`，分别返回课程页或课程组总览页；其余（首页、搜索、深链）仍返回首页。
- 渲染路由新增 `#/g/<id>`；组 id 非法或不存在时显示明确空态与返回首页按钮。
- 阅读器新增进入组总览的入口（目录抽屉头部「合订本总览」）；课程页的课程组徽章/册序也链接到总览页。

### 7. 首页以课程组卡为主单位，过滤在组层进行

在当前并行工作中的 `.book-grid` / 封面样式上增量实现，不另起一套视觉系统：

- `paintHome` 先用 `state.groups` + 课程列表构造组卡片数据（组内课程、整组进度、状态、最近阅读、封面候选），再用组级筛选与排序渲染 `.book-grid`。
- 组卡复用现有封面卡视觉：有 `cover.svg` 时用 `cover-art.js` 显示首册封面，并可叠放前 2–3 册的封面边缘表示多册；无封面时退化为排版式组封面（组名 + 册数 + 进度）。不新增图片资产。
- 点击组卡走 `groupResumeHash` 直接进阅读器；在读置顶卡展示组封面、整组进度、当前册与当前讲题，继续走原 `stashRestoreAndGo` 恢复滚动。
- 状态筛选按组状态；分组 chip 仍按组名筛选；标签 chip 的计数按「包含该标签课程的组数」统计，组内任一课命中即保留整组。计数行显示组数，筛选时显示 `筛选结果 · n 组` 并提供清除入口。
- 课程级封面墙/系列摞放不再作为首页主视图；课程级卡片继续用于课程组总览页的册列表、搜索结果与相关课程。

### 8. `courses/categories.json` 全量整理

为 18 个现有分组补英文稳定 `id`，按阅读顺序排列多课程组的 `courses`（例如投资理财从入门到房产、心理学 01→07、产品与运营、亲密关系 01→06、驾驶 01→04、身体与健康把营养两课相邻），并确认 53 门课全部且仅属于一个组。保留既有 `series[]` 条目与 `courses{}` 元数据，避免破坏其他规格和课程级导航。

### 9. 静态导出安全与一致性

`scripts/export.mjs` 对每个组写 `api/groups/<id>.json`，写前再次确认 id 为安全单段且不重复；若存在组 id 冲突在扫描阶段已去重。导出测试校验：

1. `api/courses.json` 的 `groups` 与服务器 `GET /api/courses` 等价；
2. 每个组详情文件存在且与服务器 `GET /api/groups/:id` 等价（除服务器侧进度字段外）；
3. 静态模式下的组页面/阅读器只依赖 `api/*.json` 与 `files/`。

## Risks / Trade-offs

- **并行改动冲突** → 首页与封面正在被其他 change 修改。实现前先读取当前 `public/app.js` / `styles.css` 的最终形态，在其函数与类名上做小步增量补丁，不整段重写首页；必要时用现有 `.book-grid`、封面类与 `cover-art.js`，并跑现有 `node --test` 与导出回归。
- **旧配置/旧客户端兼容** → 保留 `group` 字符串、`series`、`prev`/`next`、`related` 等既有字段；只新增字段。缺少 `id` 的旧 `categories.json` 自动推导 id，缺失/损坏目录退回 `more` 组。
- **首页信息密度下降或增加** → 组卡信息比课程卡多（描述、册数、讲数、进度），需控制手机 2 列时的字号与行数，避免 18 张组卡在 390px 上过高；样式上限制描述行数并保持封面比例。
- **跨册翻页的进度归属** → 用 `{ courseId, file }` 目标而非裸文件名，传入 `setProgress` / `lastRead` 前始终取目标课程 id，避免同名 `0001.html` 串课。
- **组详情请求开销** → 组详情按需加载并按组缓存；服务器端只读该组相关课程或一次扫描结果，避免重复读取全部 566 讲正文。
- **组 id 变化导致旧链接失效** → 正式 `categories.json` 写显式 id；缺省推导 id 仅用于旧文件。改名不改 id。
- **单册组与「更多主题」** → 单册组仍显示为 1 册合订本，首页组数从 53 课压到约 18 组；未分组课程才有 `more` 组，不制造空组。
