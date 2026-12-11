# Tasks

## 1. 目录模型与共享构建

- [x] 1.1 在 `lib/scan.mjs` 实现 `readCatalog(contentRoot)`：解析 `categories.json` 的 `groups`、`series`、`courses`，兼容只有 `groups[].name/courses` 的旧文件；非法 JSON 返回空目录并带 `warning`。验证：新增 `tests/catalog.test.mjs`，覆盖旧格式、缺失文件、非法 JSON、未知课程 id 四种情况并通过
- [x] 1.2 实现 `applyCatalog(courses, catalog)`：补 `group`、`groupOrder`、`color`、`tags`、`summary`、`series`、`prev`、`next`、`related`。验证：单测断言分组顺序、`order` 覆盖、未知颜色原样透传、没有元数据的课程仍有默认值
- [x] 1.3 实现系列推导与自动关联：`series[].courses` 顺序生成 `prev`/`next`，显式 `prev`/`next` 覆盖；`related` 显式优先，再按「同组 +2、共享标签 +1」补足至 5 门，排除自身、去重、稳定排序。验证：单测覆盖同组、共享标签、显式优先、无效目标、系列首尾边界
- [x] 1.4 从 `lib/scan.mjs` 导出 `buildCourseSummary(course, extra)` 与 `buildCourseDetail(course, extra)`，把 `server.mjs` 与 `scripts/export.mjs` 的重复构建改为调用共享函数。验证：`node --test tests/export-search-index.test.mjs tests/server-security.test.mjs` 通过，且 `rg "function courseSummary" server.mjs scripts/export.mjs` 不再命中两份重复实现
- [x] 1.5 目录载荷输出 `groups` 数组：`/api/courses` 与静态 `api/courses.json` 返回 `groups:[{name,description,order,color}]`（按 order 升序，未声明 order 用数组序，不虚拟「更多主题」），`series` 对象补 `index`（从 1 起）与 `total`。验证：node --test 通过，dist/api/courses.json 与服务器 /api/courses 的 groups/series 形状一致

## 2. 内容迁移与文档

- [x] 2.1 扩展 `courses/categories.json`：为现有 8 个分组补 `description`、`order`、`color`，把 6 门亲密关系课登记到顶层 `series`，为现有 19 门课补 `tags` 与一句话 `summary`。验证：`node -e "JSON.parse(require('fs').readFileSync('courses/categories.json','utf8'))"` 退出码 0，且 `node -e` 打印的课程数与 `courses/` 目录数一致
- [x] 2.2 更新 `AGENTS.md`「加课程 / 写内容」：说明分组、标签、摘要、系列与关联的写法及旧格式兼容。验证：`rg "tags|summary|series" AGENTS.md` 有命中，且文档中的 `categories.json` 示例可被 JSON.parse
- [x] 2.3 扫描迁移结果：运行 `node --test`，并启动 `node server.mjs` 后请求 `/api/courses`，确认每门课都有 `group`，有元数据的课有 `tags`/`summary`，系列课有 `prev`/`next`。验证：命令退出码 0，抽查 3 门课字段符合预期

## 3. 首页书架与课程页关联

- [x] 3.1 在 `public/route-logic.js` 增加纯函数 `shelfStatus(course, progress)`、`sortShelf(courses, lastRead)`、`computeStreak(lastRead, now)`、`resolveReaderPrefs(stored)`。验证：新增 `tests/reader-logic.test.mjs`，覆盖在读/未读/已完成、排序、连续天数跨月、非法偏好回退
- [x] 3.2 改造首页：增加「在读 / 未读 / 已完成」书架切换，保留分组 chip，增加标签筛选、课程摘要与轻量阅读统计（已读讲数、完成比例、连续阅读天数）；空结果展示空状态。验证：`node --test tests/reader-logic.test.mjs` 通过，浏览器中切换书架/标签后卡片与统计同步变化
- [x] 3.3 改造课程页：展示分组、标签、摘要、系列名称与上一/下一讲、相关课程列表；点击相关课程进入课程页；无关联时隐藏区域。验证：深链打开一门系列课与一门无关联课，分别看到系列导航和隐藏状态；静态模式同样通过
- [x] 3.4 首页展示分组描述：选中某分组 chip 时在筛选行下方渲染该分组 description（空则不渲染）；分组列表来自目录载荷 `groups` 数组，两种模式一致。验证：node --test tests/reader-logic.test.mjs 通过，Playwright 冒烟选中带描述分组见描述行、无描述分组不渲染

## 4. 阅读器目录与排版偏好

- [x] 4.1 阅读器增加课程目录入口：显示「第 n 讲 / 共 m 讲」，展开后列出全部讲义并高亮当前讲，点击跳转；首讲上一讲、末讲下一讲保持禁用。验证：打开第 3 讲看到 `3 / 10` 与高亮项；点击第 7 讲后路由和高亮同步
- [x] 4.2 增加排版偏好：字号、行距、阅读宽度，存入 `lc:reader-prefs`，兼容读取旧 `lc:font-scale`；向 iframe 注入样式应用行距/宽度，提供「默认」档；非法存储值回退默认。验证：设置为 120% 与较窄宽度后刷新仍生效；手动写入非法 JSON 后阅读器正常打开
- [x] 4.3 把阅读统计接到最近阅读：书架排序与连续天数随 `lc:last-read` 更新；无进度或损坏进度显示 0 且页面可用。验证：连续两天打开讲义后统计显示 2 天；清空 `lc:progress` 后书架回到未读且不报错

## 5. 静态导出与集成

- [x] 5.1 更新 `scripts/export.mjs`：`api/courses.json` 与 `api/courses/<id>.json` 写出 `group`、`color`、`tags`、`summary`、`series`、`prev`、`next`、`related`；搜索索引不受影响。验证：`node scripts/export.mjs` 退出码 0，`dist/api/courses.json` 中抽查字段与服务器 `/api/courses` 一致
- [x] 5.2 增加/更新导出测试：断言静态目录字段集合与服务器构建函数一致，旧 `categories.json` 仍能导出。验证：`node --test tests/export-search-index.test.mjs tests/export-guard.test.mjs` 通过
- [x] 5.3 静态模式端到端：`node scripts/export.mjs` 后 `npx --yes serve dist`，检查首页书架、标签筛选、课程页关联、阅读器目录与排版偏好均可用。验证：浏览器手动检查通过，控制台无报错
- [x] 5.4 全量回归：`node --test` 全部通过；`node server.mjs` 启动后访问 `/`、`/api/courses`、`/api/search?q=摄影` 均 200。验证：命令退出码 0，测试数不少于现有 49 个

## Workflow follow-up

- 实现完成并满足仓库评审要求后，归档本 change。
- 归档后验证 `openspec/specs/course-catalog/spec.md` 与 `openspec/specs/reader-experience/spec.md` 已生成。
