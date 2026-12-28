# Design

## Context

阅读器由 `public/app.js` 的 `renderReader()`、`wireReaderChrome()`、`wireEngineContent()` 与 `public/styles.css` 的 reader 区块共同实现。现有 chrome 以滚动方向判断显隐，底栏固定渲染三个按钮（上一讲、完成切换、下一讲）；这套行为来自历史上“先让按钮不消失”的补丁，而不是手机阅读的实际手势模型。

## Goals / Non-Goals

**Goals:**

- 阅读手势只服务阅读：滚动不唤出 chrome，滚动方向不再参与显隐决策。
- 显隐由明确的轻触控制；交互元素 clicked 时直接生效。
- 底部只保留“继续/收尾”一个动作；下一讲即完成当前讲。
- 保持现有进度存储、路由、合订本跨册与滚动位置恢复语义。

**Non-Goals:**

- 不改 `progress.json` / `localStorage` 数据结构，不改服务端接口。
- 不重做顶栏信息架构或排版偏好面板。
- 不引入触摸手势库、动画库或新依赖。
- 不自动在滚动到底时标记完成；完成只由用户点「下一讲/读完本讲」触发。

## Decisions

### 1. 滚动只隐藏，轻触才切换

`wireReaderChrome()` 的 `onScroll` 在滚动模式下发现有效位移就调用 `hide()`，且隐藏后直接忽略后续滚动；不再根据 `delta < 0` 调用 `show()`。轻触非交互正文调用 `toggle()`，键盘事件与选区激活仍调用 `show()` 作为可达性兜底。这样向上回看、向下推进都不会突然出现顶/底栏。

- 备选：保留“向上滚动唤回”只去掉首次点击吞点击——仍会在回看段落时弹出工具栏，违背本轮目标。
- 备选：工具栏常驻——占用屏幕且长期遮挡正文。

### 2. 隐藏态不吞点击，交互元素优先

删除旧的捕获阶段 `onChromeClick`。正文点击统一判断目标是否命中 `a[href]`、`button`、`summary`、表单控件或 `[role="button"]`：命中则交给原逻辑（链接跳转、折叠展开）；未命中才切换 chrome。翻页模式下左右 22% 仍翻页，中间区域切换 chrome；翻页本身不改变 chrome 显隐。

- 备选：隐藏态第一次任意点击先唤回——链接需要点两次，且手机阅读里最容易误触的正是正文链接。

### 3. 底栏单一主操作由纯函数决定

新增 `public/route-logic.js` 的 `readerNextAction({ isLesson, next, done, courseId })`：

- 非讲义或缺失数据 → `null`；
- 有下一讲 → `{ kind: 'next', label: '下一讲' | '下一讲 · 第 N 册', title }`；
- 无下一讲且未完成 → `{ kind: 'finish', label: '读完本讲' }`；
- 无下一讲且已完成 → `{ kind: 'return', label: '返回课程' }`。

`app.js` 只负责把 kind 映射为按钮行为。纯函数放 `route-logic.js` 是为了让浏览器与 `node --test` 共用，避免这类状态分支再次只靠手测。

### 4. 「下一讲」立即前进，进度异步落盘

点击「下一讲」（或桌面按 `ArrowRight`）时，先同步乐观写入 `state.progress[file] = { status: 'done' }`，再立即 `go(readerHash(...))` 到下一讲；`setProgress()` 在后台请求。失败时回滚 `state.progress` 并 toast 提示，但不阻塞已经发生的阅读前进。`setProgress()` 在写入成功后再清一次 `groupDetailCache`，避免跨册切换时缓存到旧进度。

- 备选：等待接口成功再导航——本地/静态模式没问题，但网络慢时“下一讲”明显卡手。
- 备选：不落完成状态，只在课程页手动勾选——回到读者不想管理“已读”状态的原问题。

### 5. 非讲义不渲染底栏

参考资料与学习记录没有“下一讲/完成”语义，`renderReader()` 直接不输出 `.rfoot`。这比渲染一排 disabled 按钮更干净，也避免遮挡这些页面的末尾内容。

## Risks / Trade-offs

- [轻触正文切换可能误触] → 只有 `click` 且未命中交互元素/选区时才切换；滚动不会产生 click，长按选区由 `selectionchange` 固定显示。
- [阅读中工具栏隐藏后找不到入口] → 轻触正文即可唤回；键盘按键也会唤回；课程信息/目录入口保持原位。
- [进度保存失败但用户已前进] → 回滚本地状态并明确 toast，不把失败包装成完成；课程页仍可重新勾选。
- [翻页模式中间轻触与翻页冲突] → 继续使用左右 22% 翻页区，中间 56% 才切换 chrome，并排除交互元素与选区。
- [旧规范与新行为冲突] → 通过本变更的 delta specs 覆盖 `reflow-reader` 与 `reader-experience` 对应要求，避免继续沿用“上滑唤回/三按钮底栏”。

## Migration Plan

1. 先在 `route-logic.js` 落 `readerNextAction` 与单测。
2. 再改 `wireReaderChrome` 与内容点击规则，最后改底栏渲染/交互和 CSS。
3. 运行 `node --test`、`node scripts/export.mjs`，并用手机宽度无头截图验证工具栏隐藏、轻触唤回、链接直达与底栏单按钮。
4. 回滚：均为前端源码改动，无数据迁移；`git revert` 对应提交即可恢复旧 chrome 与三按钮底栏。
