# Design

## Context

参见 `proposal.md` 的动机。当前实现有三个约束决定了方案：

- `lib/scan.mjs` 同时被 `server.mjs` 与 `scripts/export.mjs` 使用，分类解析、课程摘要、详情构建目前分散在扫描器、服务器和导出器三处；任何新字段都必须同时出现在服务器 JSON 与静态 JSON 中。
- `courses/categories.json` 现在只有 `groups[].name` 与 `groups[].courses`，`readCategoryGroups()` 返回「课程 id → 组名/顺序」的 Map；`public/app.js` 里另有一份按组名硬编码的 `CAT_KEY` 颜色映射。
- 进度在服务器模式走 `lib/store.mjs`，在静态模式走 localStorage；最近阅读位置和字号已经是浏览器本地数据（`lc:last-read`、`lc:font-scale`），静态模式没有服务器统计 API 可用。

## Goals / Non-Goals

**Goals:**

- 用一份 `categories.json` 同时表达「分组、标签、摘要、系列、人工关联」，旧格式继续可用。
- 分类与关联的计算在 `lib/scan.mjs` 内完成一次，服务器与静态导出复用同一结果。
- 首页从「课程网格」升级为「书架 + 筛选」，课程页展示关联，阅读器补目录与排版偏好。
- 所有新行为在服务器模式和静态模式一致，不新增第三方依赖。

**Non-Goals:**

- 不做浏览器内的分类管理界面（增删分类、拖拽课程）；内容仍由 agent/文件维护。
- 不改 `teach` 产出的课程目录结构（`MISSION.md`、`lessons/` 等保持原样），元数据集中在 `courses/categories.json`。
- 不做跨设备同步、账号体系或服务端阅读统计 API。
- 不改动既有 `intimate-relationships-series` 规格；它要求的「categories.json 登记 6 门课」仍由新格式满足。

## Decisions

### 1. 扩展 `categories.json`，而不是给每门课加 `META.json`

新格式（所有新字段可选）：

```json
{
  "groups": [
    {
      "name": "财富与社会",
      "description": "……",
      "order": 1,
      "color": "wealth",
      "courses": ["duan-yongping", "inside-the-system"]
    }
  ],
  "series": [
    {
      "name": "情感与关系",
      "courses": ["intimate-relationships-01-foundations", "…"]
    }
  ],
  "courses": {
    "duan-yongping": {
      "tags": ["投资", "商业"],
      "summary": "……",
      "related": ["inside-the-system"],
      "prev": "…",
      "next": "…"
    }
  }
}
```

理由：`categories.json` 已经是内容目录的一部分，随 `courses/` 一起被扫描和静态导出；把标签/摘要/关联放在这里，扫描器只需读一个文件，不必为每门课增加额外文件读取，也不会污染 `teach` workspace。备选方案是每课 `META.json`，文件更内聚但扫描和导出都要新增目录遍历与错误处理，且与「课程目录由 teach 生成」的边界冲突。

兼容规则：

- 缺 `series`、`courses`、`description`、`order`、`color` 都按空/默认处理。
- `groups` 数组顺序仍是默认顺序；显式 `order` 覆盖数组顺序。
- `courses` 映射中不存在于扫描结果的 id 直接忽略；不生成课程。
- 文件缺失或 JSON 非法时退回空目录，课程进入「更多主题」，扫描/导出不失败（与现有行为一致）。

### 2. 系列用顶层 `series` 数组表达，前后篇由顺序推导

`series[].courses` 的顺序就是系列内阅读顺序。扫描器为每门课计算 `series`、`seriesIndex`、`prev`、`next`；`courses` 映射里的显式 `prev` / `next` 覆盖系列推导值，`related` 为附加的人工关联。

理由：6 门系列课如果每门都写 `prev`/`next`，需要维护 12 个字段且容易断链；数组顺序是单一事实源。显式字段仍保留，用于非系列的前后篇或不想按数组顺序的场景。

### 3. 自动关联：同组加权 + 共享标签，显式结果优先

对每门课：

1. 先放入显式 `related`（校验存在、去重、排除自身）。
2. 候选课程按「同分组 +2、每个共享标签 +1」计分；得分相同按 `mtime` 新者优先，再按 id 稳定排序。
3. 追加自动结果直到总数 5 门；显式结果永远排在自动结果之前。

理由：19 门课规模下 O(n²) 可忽略，不需要索引结构；规则可解释，用户添加标签即可改变关联。备选方案是纯手动 `related`，维护成本高；纯自动则无法表达「这两门课就是该一起读」的强关联。

### 4. 统一构建函数，消除服务器/导出重复

在 `lib/scan.mjs` 增加纯函数（或从其中导出）：

- `readCatalog(contentRoot)`：解析 `categories.json`，返回 `{ groups, series, courses, warning }`。
- `applyCatalog(courses, catalog)`：为扫描结果补 `group`、`groupOrder`、`color`、`tags`、`summary`、`series`、`prev`、`next`、`related`。
- `buildCourseSummary(course, extra)`：目录条目统一形状。
- `buildCourseDetail(course, extra)`：课程详情统一形状。

`server.mjs` 的 `courseSummary()` 与 `export.mjs` 的 `courseSummary()` 改为调用同一函数；详情同理。`server.mjs` 传入服务器进度，`export.mjs` 传入空进度和讲义文件名列表，字段名与语义保持一致。

理由：现在两份 `courseSummary` 已经形状接近但不完全一致（静态版多 `lessons` 文件名），新增标签/关联后继续复制会漂移。共享构建函数是最小改动。

### 5. 颜色 token 由目录声明，前端只做回退

`groups[].color` 取固定 token：`wealth`、`economy`、`mind`、`body`、`aesthetic`、`media`、`net`、`other`。前端用 `c.color || legacyCatKey(c.group) || 'other'` 生成 `--cat-*`；未知 token 在 `courseCat()` 中回退 `other`。现有 `CAT_KEY` 保留为旧配置的回退表，新配置优先用 `color`。

理由：分组名和颜色耦合在 `app.js` 里，新增分组必须改代码；把颜色放进目录后，新增分组只需改 JSON。保留旧映射避免迁移期间已有分组失色。

### 6. 书架状态与统计放在 `public/route-logic.js`

新增纯函数（浏览器与 `node --test` 共用）：

- `shelfStatus(course, progress)`：返回 `reading` / `unread` / `done`。
- `sortShelf(courses, lastRead)`：按最近阅读时间倒序，未读按 `mtime` 倒序。
- `computeStreak(lastRead, now)`：按本地日期（`YYYY-MM-DD`）去重，从今天或昨天向前数连续天数。
- `resolveReaderPrefs(stored)`：校验并合并字号、行距、阅读宽度，非法值回退默认。

首页状态只存在内存：`state.shelf`（`reading|unread|done|all`）、`state.tagFilter`、沿用现有 `homeFilter`。不新增路由，避免分享链接和静态模式额外处理。

理由：这些逻辑有明确输入输出，放纯模块才能被现有测试覆盖；`app.js` 继续只负责 DOM。

### 7. 阅读器排版偏好通过注入 style 应用

现有字号用 `body.style.zoom`。新增：

- `lc:reader-prefs` 存 `{ scale, lineHeight, measure }`；旧 `lc:font-scale` 继续读取并迁移。
- 字号仍用 `zoom`；行距与阅读宽度通过向 iframe 注入 `<style id="lc-reader-prefs">` 实现：`body { line-height: … !important; max-width: …; margin-left: auto; margin-right: auto; }`。
- 提供「默认」档（不注入），避免破坏讲义原有版式；跨域文档注入失败时静默跳过。

理由：讲义是独立 HTML、样式多用 px，直接改外层无法生效；注入 style 是唯一不改课程文件的通用手段。备选方案是逐课改 CSS，不可维护。

### 8. 静态模式数据全部来自 JSON

`export.mjs` 写出的 `api/courses.json` 与 `api/courses/<id>.json` 包含与服务器相同的新字段；阅读统计、书架状态、最近阅读和排版偏好全部在浏览器计算/存储，静态站点不新增接口。

## Risks / Trade-offs

- **分类文件损坏被静默忽略** → 现有行为是静默回退；本次让 `readCatalog` 返回 `warning`，服务器启动日志与导出日志打印一次，避免用户以为标签生效了。
- **两份 JSON 再次漂移** → 用共享 `buildCourseSummary` / `buildCourseDetail`，并加一条测试直接比较服务器与导出字段集合。
- **阅读宽度注入破坏讲义版式** → 默认「自动/关闭」，只改 `line-height` 与 `max-width`，提供一键恢复默认；在 photography 与 webrtc 两类版式上人工验证。
- **连续天数受时区影响** → 用本地日期字符串而非 UTC 时间戳；测试固定 `now` 与本地日期。
- **标签膨胀** → 标签是自由文本，先不建受控词表；首页按出现频率排序，重复标签在展示层去重。
- **静态导出体积** → 新字段都是短字符串/数组，19 门课量级可忽略。

## Migration Plan

1. 先把 `readCategoryGroups` 替换为 `readCatalog` + `applyCatalog`，保持旧 `categories.json` 不变跑通现有测试。
2. 扩展 `courses/categories.json`：为现有 8 个分组补 `description` / `order` / `color`，把 6 门亲密关系课登记到 `series`，为 19 门课补 `tags` 与 `summary`。
3. 更新服务器与导出器使用共享构建函数，补测试。
4. 前端先接目录字段（卡片标签/摘要、课程页关联），再加书架与统计，最后加阅读器目录与排版偏好。
5. 回滚：`categories.json` 新字段均可选，删掉即回到旧行为；前端按 `c.tags || []` 等默认值渲染，不需要回滚代码。
