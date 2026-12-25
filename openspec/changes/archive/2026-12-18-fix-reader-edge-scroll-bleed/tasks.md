# Tasks

## 1. 到达守卫纯逻辑

- [x] 1.1 在 `public/route-logic.js` 增加 `EDGE_SCROLL_QUIET_MS`、`edgeArrivalOffset()`、`edgeInputGuard()`、`holdEdgeInputGuard()` 与 `edgeInputGuardActive()`，验证滚动/翻页边缘落点与静默窗口状态正确
- [x] 1.2 在 `tests/route-logic.test.mjs` 覆盖下一讲顶部、上一讲底部、滚动/翻页尺寸、连续输入顺延与静默后失效，并运行 `node --test tests/route-logic.test.mjs`

## 2. 翻讲到达滚动隔离

- [x] 2.1 在 `public/app.js` 记录并仅消费匹配目标的越界到达信息，验证普通续读、目录跳转与方向键翻讲不受影响
- [x] 2.2 在 `public/app.js` 实现翻讲到达守卫：捕获阶段阻断残余 `wheel` / `touchmove`、回拉偏离边缘的 `scroll`、静默后释放并接入销毁清理，验证守卫释放后新讲义可正常滚动
- [x] 2.3 用真实浏览器复现连续滚轮越界翻讲，验证下一讲始终停在顶部；等待守卫释放后继续滚动，验证能正常下滚

## 3. 全量回归与交付检查

- [x] 3.1 运行 `node --check public/app.js`、`node --check public/route-logic.js` 与 `node --test`，确认语法与全量测试通过
- [x] 3.2 运行 `npm run audit` 与 `node scripts/export.mjs`，确认课程审计和静态发布产物未受影响

## Workflow follow-up

- 验证通过后归档 `fix-reader-edge-scroll-bleed`，同步 `reader-experience` 主规格。
