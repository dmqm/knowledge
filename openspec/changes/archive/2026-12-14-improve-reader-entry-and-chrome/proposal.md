# Proposal

## Why

用户（主要在手机上使用）反馈三处不符合阅读器习惯的问题：站点图标粗糙、点书先落到目录页、阅读页顶/底栏会自己消失且点不到。逐条核查后确认：图标与顶/底栏是真缺陷；「目录页没价值」不成立——目录页是 mission、参考资料、学习记录、系列上下册的唯一入口——真正的毛病是**入口顺序反了**。同时实测到三条每次阅读都会踩到的缺陷：继续读永远从顶部开始、目录页「参考」列表点不动、讲义 404 静默空白。

## What Changes

- **站点图标**：重绘 `favicon.svg`（统一圆角与安全区，加粗在 16px 下会糊的中缝），新增零依赖生成脚本 `scripts/icons.mjs`（内置 `zlib` 手写 PNG），重新生成 `apple-touch-icon.png` / `icon-192.png` / `icon-512.png`；**文件名全部不变**，因此 `scripts/export.mjs` 的五个整串替换锚点与拷贝名单无需改动。
- **书架直达阅读页**：书架卡、系列册、系列上下册、相关课程点击后 SHALL 直接进入阅读页，优先落到最近未读讲，没有进度则落首讲；课程目录页保留为二级页面，通过阅读器顶栏的「课程信息」入口进入（那里仍承载 mission、参考、学习记录、系列导航）。
- **新增 `firstLesson` 目录字段**：服务器 `GET /api/courses` 与静态 `api/courses.json` 一并输出，供书架计算首讲，不依赖已废弃的「目录页」中转。
- **阅读页 chrome 显隐**：去掉 2.5 秒空闲自动隐藏，改为只随滚动方向显隐（向下滚隐藏、向上滚或轻触正文唤回）；隐藏态不拦截正文点击。**BREAKING**：原来的「空闲即隐藏」契约失效，阅读页在静止时保持工具栏可见。
- **继续读恢复位置**：进入阅读页时写入真实阅读位置，不再在每次 flush 时把 `y` 覆盖成 0。
- **目录页 tab 修复**：「参考」「学习记录」列表项与讲义列表一样可点击进入阅读页。
- **讲义 404 显式失败**：讲义/参考文件加载失败时显示错误与重试，不再撤掉遮罩后留一片空白。

## Capabilities

### New Capabilities

- `site-identity`: 站点图标与 PWA 资产的视觉一致性、尺寸/安全区约束，以及零依赖生成与文件名稳定性。

### Modified Capabilities

- `reader-experience`: 书架与相关课程的点击目标改为阅读页；阅读器提供课程信息入口；返回与续读位置的语义调整。
- `reflow-reader`: 顶/底栏只看滚动方向显隐，取消空闲自动隐藏，隐藏态不拦截正文点击。

## Impact

- 前端：`public/app.js`（书架卡片链接、阅读器入口与返回、续读位置、目录页 tab、404 处理）、`public/styles.css`（chrome 隐藏态、图标尺寸相关样式）、`public/favicon.svg`、三个 PNG。
- 后端/扫描：`lib/scan.mjs`（`buildCourseSummary` 增加 `firstLesson`）、`server.mjs`（接口字段透传）、`scripts/export.mjs`（静态目录输出同字段；图标锚点保持）。
- 新增脚本：`scripts/icons.mjs`（一次性生成 PNG，仅用 Node 内置模块）。
- 测试：`tests/` 下 route-logic / scan / export / reader 相关用例需补充 `firstLesson`、入口跳转、chrome 显隐与续读位置断言。
- 不改动：`public/index.html` 四个绝对路径字面量、`site.webmanifest` 的图标路径、进度存储格式、`courses/categories.json` 结构。
