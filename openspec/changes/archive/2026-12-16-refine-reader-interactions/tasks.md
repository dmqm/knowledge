# Tasks

## 1. 底部主操作纯逻辑

- [x] 1.1 在 `public/route-logic.js` 新增 `readerNextAction({ isLesson, next, done, courseId })`，并在 `tests/route-logic.test.mjs` 覆盖下一讲、跨册、读完本讲、返回课程与非讲义分支；验证：`node --test tests/route-logic.test.mjs` 通过

## 2. chrome 显隐与轻触规则

- [x] 2.1 改造 `public/app.js` 的 `wireReaderChrome()`：滚动只隐藏、不再按方向唤回；移除捕获阶段吞点击；暴露 `show/hide/toggle/isHidden`；验证：`node --test tests/route-logic.test.mjs` 不回归，并在 390px 下验证滚动后顶/底栏不再出现
- [x] 2.2 在 `wireEngineContent()` 与旧 iframe 路径接入轻触规则：非交互正文切换 chrome，链接/折叠标题直接生效，翻页模式左右 22% 翻页、中间切换 chrome；验证：390px 滚动模式与翻页模式手工/无头浏览器检查

## 3. 单一底部主按钮

- [x] 3.1 在 `public/app.js` 用 `readerNextAction()` 渲染单个底部按钮：下一讲点击即乐观完成当前讲并前进，失败回滚并 toast；最后一讲完成/未完成分别显示「返回课程」/「读完本讲」；非讲义不渲染底栏；验证：`node --test` 与 390px 阅读页检查
- [x] 3.2 在 `public/styles.css` 收敛 `.rfoot` 为单一整宽主按钮并移除 `.navbtn`/`.fbtn.done` 旧样式；验证：`node scripts/export.mjs` 退出码 0，320/390px 无溢出、深浅主题可读

## 4. 文档与整体验证

- [x] 4.1 更新 `README.md` 的阅读器交互说明（滚动不唤出工具栏、轻触切换、底部单一主操作），验证：文档描述与实现一致
- [x] 4.2 运行 `node --test`、三项审计脚本（standard/visuals/covers）与 `node scripts/export.mjs`，并用无头浏览器检查阅读页滚动/轻触/底栏；验证：全部退出码 0 且交互符合 delta specs

## Workflow follow-up

- 功能验收后按需执行 OpenSpec archive，把 delta 合并进主规范。
