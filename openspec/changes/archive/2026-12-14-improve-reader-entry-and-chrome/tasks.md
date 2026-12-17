# Tasks

## 1. 目录字段与落点纯函数

- [x] 1.1 在 `lib/scan.mjs` 的 `buildCourseSummary()` 增加 `firstLesson: files[0] || null`，保留 `lastLesson`；在 `tests/scan.test.mjs` 断言有讲义/无讲义两种输出，`node --test tests/scan.test.mjs` 通过
- [x] 1.2 确认 `server.mjs` 的 `GET /api/courses` 与 `scripts/export.mjs` 静态 `api/courses.json` 都透传 `firstLesson`；起服务后 `curl 127.0.0.1:4321/api/courses` 与导出产物 `dist/api/courses.json` 都含该字段
- [x] 1.3 在 `public/route-logic.js` 新增纯函数 `resumeFile(course, lastRead)`：上次读的文件仍在本课列表内则用它，否则 `firstLesson`，再否则列表首项；导出供 `app.js` 与测试共用
- [x] 1.4 在 `tests/route-logic.test.mjs` 覆盖 1.3 的三种分支与「last-read 指向已删除文件」回退，`node --test tests/route-logic.test.mjs` 通过

## 2. 入口改道与课程信息按钮

- [x] 2.1 `app.js` 的 `coverHTML()` 与系列册链接改用 `readerHash(id, 'lessons', resumeFile(...))`，不再写死 `#/c/<id>`；手动点未读课落到首讲、读过两讲的课落到上次文件
- [x] 2.2 课程页的相关课程与系列上下册链接同样改走 `resumeFile()`；手动验证点击后 URL 为 `#/read/...` 且正文渲染
- [x] 2.3 阅读器「‹ 返回」改为回书架（站内历史可用时 `history.back()`），顶栏新增「课程信息」按钮进入 `#/c/<id>`；手动验证从书架进入阅读页后返回不再落到目录页
- [x] 2.4 课程页增加「继续读」入口，使用 `resumeFile()` + `lc:last-read.y` 恢复位置；手动验证从课程页进入阅读页停在上次位置
- [x] 2.5 修复课程页「参考」「学习记录」列表点击：与讲义列表共用同一点击处理器，手动点 `0001-glossary.html` 后 URL 变为对应 `#/read/...`

## 3. chrome 显隐与续读位置

- [x] 3.1 `wireReaderChrome()` 删除 2.5s 空闲定时器，只保留滚动方向触发的 hide/show；静止 5 秒后顶栏「返回」仍可点击
- [x] 3.2 `styles.css` 隐藏态保留 `pointer-events: none` 于工具栏自身，在 `.reader` 捕获阶段监听 click：`chrome-hidden` 时第一次点击只唤回、不翻页不跳链；320px 与 390px 宽各验证一次
- [x] 3.3 进入阅读页时不再 `rememberY(0, true)` 覆盖位置；只在真实滚动后与离开时写 `lc:last-read`，并在 `pagehide`/`visibilitychange(hidden)` 强制 flush；验证：读中段离开再继续读，恢复通知里 `y` 非 0 且页面停在中段
- [x] 3.4 补 `tests/` 中可覆盖的纯逻辑用例（`resumeFile`/位置记录不回退为 0 的判定），`node --test` 全量通过

## 4. 图标重绘与生成脚本

- [x] 4.1 新增 `scripts/icons.mjs`：用 4× 超采样绘制圆角底、书页、中缝与书签，`node:zlib` 手写 PNG 编码，`node scripts/icons.mjs` 生成 180/192/512 三个 PNG 且两次运行字节一致
- [x] 4.2 按同一组几何常量重绘 `public/favicon.svg`（圆角 22%、中缝 ≥4/64、前景位于 80% 安全圆内）
- [x] 4.3 生成后的 PNG 覆盖原文件、文件名不变；`node scripts/export.mjs` 成功且 `dist/assets/` 下四个图标齐全
- [x] 4.4 校验图标：16px 下中缝可见、`icon-512.png` 四角不透明、`public/index.html` 四个字面量与 `site.webmanifest` 引用未变

## 5. 集成验收

- [x] 5.1 `node --test` 全量通过（基线 49 用例 + 本轮新增），无跳过用例
- [x] 5.2 起 `node server.mjs` 与 `npx --yes serve dist` 两种模式，各走一遍：书架点书 → 阅读页 → 课程信息 → 返回阅读 → 继续读恢复位置
- [x] 5.3 手机宽度（320/390）检查顶/底栏静止可见、点得到，隐藏态下滑动与轻触行为符合 spec
