# Design

## 布局：一面墙，而不是一叠书架

分组横向书架的问题是每多一个分组就多一条横向滚动条，桌面端每行只放得下 4–5 本且上下堆十几条。改成单一 `.book-grid`（`repeat(auto-fill, minmax(148px,1fr))`，≥700px）后：

- 1280px：主区 962px，5 列，每本 179×251（`aspect-ratio: 5/7`）。
- 390px：3 列，每本约 112×157。
- 53 门课不再分成 18 段滚动上下文，一屏能扫 10–15 本。

桌面在左侧放 `.lib-rail`（220px，`position: sticky`，`max-height: calc(100vh - 24px)` 内部滚动），把状态、标签、分组收进一个固定区域；手机隐藏 rail 边框，退化为原来的横向 tab + chip。

## 排序

`libraryGridHTML()` 的排序键：

1. `state.groups` 中的分组顺序（`categories.json` 的 `groups[]`，未登记分组垫底）；
2. 同一系列内按 `series.index`（第 1 册 → 第 n 册）；
3. 其余保持扫描器给出的最近阅读顺序（`shown` 的顺序）。

这保证「历史一组、心理一组、身体一组」在视觉上成块，系列不乱序，同组内的最近阅读仍然优先。

## 系列摞放与筛选

`pile = !(homeFilter || homeTag || homeShelf !== 'all')`。未筛选时，同一系列的 2 册以上摞成一个「+n」；筛选时全部平铺，因为读者此刻要看的正是被筛出来的那几本（例如标签「亲密关系」命中 6 册，摞放只会露出 1 本）。筛选结果为空时沿用已有空状态。

## 摘要与移动端

`coverBody()` 在封面中部渲染 `summary`（≤30 字，已有目录字段）。桌面 10.5px / 4 行；<700px 时整段隐藏：112px 宽的封面放不下「小标题 + 标题 + 摘要 + 标签」四层，`-webkit-line-clamp` 被 flex 压缩时会裁出半行字，看起来像渲染坏了。窄屏只保留小标题、标题、标签。

## 兼容性

`libraryGridHTML` 只消费现有首页 payload 字段（`group / series / summary / done / total`），服务器模式与静态模式共用；`state.groups` 缺失时按「更多主题」兜底，与旧 `categories.json` 兼容。
