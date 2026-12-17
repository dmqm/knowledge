# Tasks

## 1. 阅读器越界翻讲

- [x] 1.1 在 `public/route-logic.js` 用 `readerEdgeTarget({ edge, isLesson, prev, next })` 替换旧底栏动作，覆盖下一讲、上一讲、结束、首尾边界、非讲义与畸形目标；验证：`node --test tests/route-logic.test.mjs` 通过
- [x] 1.2 在 `public/app.js` 实现 `wireReaderEdgeScroll()`：已到边缘后才累计越界量，触摸 `56px` / 滚轮 `80px` 阈值、`700ms` 冷却、选区取消与翻页模式横向越界；验证：手机视口下讲末短滑停留、长滑进入下一讲顶部、讲首上滑回到上一讲底部
- [x] 1.3 向上一讲底部恢复使用 `OPEN_AT_END` 哨兵并在布局测量后无动画定位；验证：连续上滑可逐讲回退，翻页模式落到最后一页
- [x] 1.4 删除 `public/app.js` 的底部操作栏标记与 `public/styles.css` 的 `.rfoot` / `.fbtn` 规则，仅保留顶栏与进度线；验证：讲义与参考资料页面均无底部按钮
- [x] 1.5 合订本越界跨册并完善首尾边界：册末继续下滑进入下一册第一讲，末册末讲完成后提示并返回课程页，首册首讲上滑不越界；验证：跨册路径与组末路径浏览器检查通过

## 2. 首页书卡紧凑布局

- [x] 2.1 在 `public/styles.css` 把 `.book-grid.group-grid` 手机端改为三列并收紧桌面自动列宽；验证：`390px` 一行 3 张、`1280px` 至少 4 张且无横向溢出
- [x] 2.2 在 `@media (max-width: 699px)` 压缩 `.group-card` 间距、封面比例与字号，并隐藏组描述和封面内进度条；验证：`390×844` 下首屏可见书籍数量明显增加且文字不裁切

## 3. 文档与回归验收

- [x] 3.1 更新 `README.md` 的阅读器手势与书架说明，去掉底部「下一讲」描述；验证：文档与当前交互一致
- [x] 3.2 运行 `node --test`、`node scripts/audit-standard.mjs`、`node scripts/audit-visuals.mjs`、`node scripts/audit-covers.mjs` 与 `node scripts/export.mjs`；验证：全部退出码为 0，导出 53 个主题 / 578 篇讲义
- [x] 3.3 用无头浏览器在 `390×844` 验收滚动与翻页两种模式的越界翻讲、选区与冷却保护、非讲义不跳转、无 `.rfoot` / `#r-next-action`；验证：控制台无未捕获错误

## Workflow follow-up

- 归档后核对 `openspec/specs/` 中不再残留底部主操作按钮或手机两列书卡的旧要求。
