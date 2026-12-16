# Design

## Decision 1：隐藏态用绝对定位让出空间，而不是卸载条栏

- **做法**：`.reader.chrome-hidden` 下 `.rbar` / `.rfoot` / `.rprog` 改为 `position: absolute`，正文容器自动成为唯一流内子元素。
- **理由**：现有实现刻意不卸载条栏（淡出而非消失），是为了避免阅读中重排闪烁；直接 `display: none` 会造成同样甚至更大的跳动。绝对定位保留 DOM 与过渡，只让布局让出空间。
- **代价**：让出空间会让正文顶边上移约 63px。为此 `wireReaderChrome()` 的 `setHidden()` 在切换前后读正文容器 `getBoundingClientRect().top`，把差值补偿进 `scrollTop` 并同步 `lastY`，实测锚点行 `y=115` 在隐藏/唤回前后不变。
- **被否**：`max-height: 0` 折叠（需要按设备预估条栏高度，安全区与 400px 断点都会漂移）；用 `negative margin` 加 JS 量高（同样要量，且多一份尺寸同步逻辑）。

## Decision 2：翻页阅读面按 `--lc-measure` 收窄并居中

- **做法**：`.reader[data-page-mode="paged"] .lc-scroll { width: min(100%, calc(var(--lc-measure, 720px) + 40px)); margin-inline: auto; }`；`applyEnginePrefs()` 同时把 `--lc-measure` 写到 `.reader`（它原本只在 `.lc-content` 上，阅读面与底栏读不到）。
- **理由**：纯 CSS 多栏按 `column-width = 容器宽` 分栏，桌面视口直接把栏宽喂成 1400–2500px；收窄容器即可让一页回到阅读宽度，不改多栏、吸附与翻页逻辑。手机视口小于上限，`min()` 使其行为完全不变。
- **代价**：桌面两端出现不可点的空白边；翻页点击区仍在阅读面内（左右 22%），与「点书页两侧翻页」一致。

## Decision 3：吸附轨道总宽改为量正文列

- **做法**：`total = content.scrollWidth + padding-left`，不再用 `scroll.scrollWidth`。
- **理由**：`scrollWidth` 把上一次生成的 `.lc-snap` 轨道也算进去，重建时旧宽成为下限，轨道只能变大；正文列宽才是真实分栏总宽。改为量正文后，窗口缩小、切宽度档位或旋转设备都得到与栏数一致的吸附点。
- **附带**：`count` 仍按 `round((total + gap) / step)`，与原有末页吸附取值保持一致。
