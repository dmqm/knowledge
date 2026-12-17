# Design

## Context

见 `proposal.md`。现状要点（实测，file:line 见 `C:\Users\admin\AppData\Local\Temp\opencode\reader-audit\findings.md`）：

- 路由只有三种：`#/c/<id>`（课程页）、`#/read/<id>/<kind>/<file>`（阅读页，由 `public/route-logic.js` 的 `readerHash()` 生成）、`#/search`。书架卡写死 `#/c/<id>`（`app.js:936-938`）。
- 服务器课程列表只输出 `lastLesson`，没有 `firstLesson`，也没有 `lessons`（`lib/scan.mjs:630-653`）；静态首页列表带 `lessons`（文件名数组）。
- 浏览器本地已有 `lc:last-read`（`{id, file, title, y, at}`）与 `lc:reader-restore`（跨文档返回用），续读目标可以从这两处推导（`app.js:149-192`）。
- chrome 由 `wireReaderChrome()` 的 2.5s 定时器隐藏（`app.js:1935`），隐藏态 `pointer-events: none`（`styles.css:1621-1622`）。
- 图标四个文件，`export.mjs:228-241` 依赖 `index.html` 里五个固定字符串，拷贝名单在 `:257-268`。

## Goals / Non-Goals

**Goals:**

- 书架与相关课程的点击一步到阅读页，落点确定且可测试。
- chrome 在静止时永远可点；隐藏只由滚动方向触发。
- 续读位置写读一致，不再被 0 覆盖。
- 图标四件套风格一致、可重复生成、文件名不变。

**Non-Goals:**

- 不改进度的存储格式、不同步到服务器。
- 不做 44px 触控目标、a11y 焦点管理、搜索结果截断、`document.title` 这些本轮未入选的条目。
- 不移除 `#/c/<id>` 路由，也不改 `export.mjs` 的字符串锚点。

## Decisions

### 1. 落点计算放进 `route-logic.js` 纯函数

新增 `resumeFile(course, lastRead)`：有 `lc:last-read[id].file` 且（能校验时）仍在该课文件列表内 → 用它；否则 `course.firstLesson`；再否则 `course.lessons[0]`。书架卡与相关课程都调用它生成 `readerHash()`。

- 理由：`app.js` 不能被 `node --test` 导入，落点是本轮的核心行为，必须可单测。
- 备选：直接在 `app.js` 里拼字符串——已有一处写死 `#/c/` 的历史，不再重复。
- 备选：全部改成 `lastLesson`（上次文件的最后一讲）——语义错误，用户要的是上次读到哪。

### 2. 目录字段加 `firstLesson`

`buildCourseSummary()` 输出 `firstLesson: files[0] || null`，`done` 逻辑不动；服务器与静态导出同源，天然一致。`lastLesson` 保留，兼容未知调用方。

- 理由：服务器列表模式没有 `lessons`，不新增字段就只能回课程页取首讲。
- 备选：给服务器列表补 `lessons`——会让 `GET /api/courses` 体积随讲义数线性增长，且现有静态首页已经这么干了，但服务器没必要。

### 3. 返回与「课程信息」的语义

- 阅读器「‹ 返回」→ 书架（`#/`）；若来源是站内课程页则用 `history.back()` 保留浏览器历史。
- 阅读器新增「课程信息」按钮 → `#/c/<id>`。
- 课程页的「返回阅读」与相关课程点击 → `resumeFile()` 生成的阅读 hash，位置由 `lc:last-read.y` 恢复。

- 理由：用户明确「目录页没价值」，返回不该再落到目录；但目录页的 mission/参考/学习记录必须还有入口，所以降级为按钮。
- 备选：把课程信息做成阅读器抽屉——要搬 mission/参考/学习记录三块渲染逻辑，超出本轮范围。

### 4. chrome 只按滚动方向显隐

`wireReaderChrome()` 删除 `arm()`/`HIDE_DELAY` 定时器；`hide()` 只由 scroll 方向触发（已有 `lastY` 判断可复用），`show()` 由向上滚动、点击、键盘触发。隐藏态保留 `opacity/translateY`，但 `pointer-events: none` 只加在工具栏自身；`.reader` 上挂捕获阶段的 click，`chrome-hidden` 时第一次点击只 `show()` 并 `preventDefault()+stopPropagation()`，不翻页不跳链。

- 理由：定时器是「按钮不显示」的直接原因；隐藏态点击穿透会让正文链接被误触，捕获阶段拦截最省事。
- 备选：保持定时器、只去掉 `pointer-events: none`——静止时按钮仍然不可见，用户还是要先滚动。
- 备选：全屏时另开一套逻辑——真问题是定时器，不分全屏/非全屏。

### 5. 续读位置写读一致

进入阅读页时，若没有可信的 `restore.y`，**不写入** last-read（不再 `rememberY(0, true)`）；只在用户真正滚动后（`shouldSaveY` 阈值）与离开页面时写入真实位置。离开时先取 `activeReaderY()` 再清空引用；`pagehide`/`visibilitychange(hidden)` 增加一次强制 flush。

- 理由：`rememberY(restore ? restore.y : 0, true)` 把「进入」当成「读到了 0」，后续任何一次失败 flush 都会把这个 0 固化。
- 备选：仅修 flush 顺序——掩盖不了进入时写 0 的问题。

### 6. 图标由 `scripts/icons.mjs` 程序化生成

用 1024px 画布、4× 超采样绘制圆角底 + 左右书页 + 中缝 + 书签，按需缩放输出 180/192/512 PNG；PNG 编码只依赖 `node:zlib` 的 `deflateSync` 与手写 CRC32。`favicon.svg` 用同一组几何常量手写（圆角 22%、中缝 ≥ 4/64），与 PNG 保持同源参数。

- 理由：仓库零依赖是硬约束；PNG 只需 RGBA + zlib，不需要 canvas。
- 备选：引入 `sharp`——违反零依赖，需先改架构约定。
- 备选：手绘 PNG 提交后不管——下次再改图标又会走样，且无法验证安全区。

## Risks / Trade-offs

- [隐藏态首次点击被吞] → 只在 `chrome-hidden` 时拦截一次，可见状态点击完全透传；用 320/390 宽与 paged 模式各测一次。
- [服务器列表新增字段破坏旧测试] → `firstLesson` 是追加字段，现有断言多为字段子集；补一条静态/服务器一致性断言。
- [图标生成脚本与 SVG 漂移] → 几何常量在 `icons.mjs` 里定义并注释对应 SVG 路径；导出后用 PNG 像素检查中缝宽度兜底。
- [返回语义变化让老书签困惑] → `#/c/<id>` 保持可直达；只在书架/相关课程入口改落点。
- [位置恢复依赖布局稳定] → 引擎管线在 `requestAnimationFrame` 后应用 `restoreY`，与现有 `pendingScroll` 逻辑一致；legacy iframe 继续等 `load` 后滚动。

## Migration Plan

1. 先落后端字段（`firstLesson`）与纯函数（`resumeFile`）+ 单测，前后端同时可用。
2. 再改书架/相关课程入口与阅读器返回、课程信息按钮。
3. 然后改 chrome 与续读位置，最后换图标。
4. 回滚：全部为源码改动，`git revert` 对应提交即可；无数据迁移，`lc:last-read` 旧值继续可读。

## Open Questions

无。
