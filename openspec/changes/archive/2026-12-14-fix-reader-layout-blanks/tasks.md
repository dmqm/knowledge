# Tasks

## 1. 沉浸态：条栏不再占位

- [x] 1.1 `public/styles.css`：`.reader.chrome-hidden` 下 `.rbar` / `.rfoot` / `.rprog` 改 `position: absolute`（顶栏 `top: 0`、底栏 `bottom: 0`、进度线 `top: 0`），正文容器成为唯一流内子元素
- [x] 1.2 `public/app.js`：`wireReaderChrome()` 抽出 `setHidden()`，切换前后量正文容器 `getBoundingClientRect().top`，把差值补偿进 `scrollTop` 并同步 `lastY`；实测 1920×1080 隐藏态容器 `top 0 → bottom 1080`，唤回前后锚点行 `y=115` 不变
- [x] 1.3 393×852 手机滚动验证：隐藏态正文占满 `0 → 852`，上下无空白带

## 2. 翻页模式：按阅读宽度分栏

- [x] 2.1 `public/styles.css`：`.reader[data-page-mode="paged"] .lc-scroll` 增加 `width: min(100%, calc(var(--lc-measure, 720px) + 40px)); margin-inline: auto`
- [x] 2.2 `public/app.js`：`applyEnginePrefs()` 在 `.reader` 上同步写 `--lc-measure`，供阅读面与底栏读取（内容容器仍保留自己的内联值）
- [x] 2.3 `public/styles.css`：`.rfoot` 增加 `width: 100%; max-width: calc(var(--lc-measure, 720px) + 40px); margin-inline: auto`，宽屏底栏与正文对齐
- [x] 2.4 实测：1440×900 页栏 720px、阅读面 760px 居中；2560×1440 + 840 档页栏 840px；393×852 仍为全宽 353px 栏

## 3. 翻页模式：吸附轨道按当前列重建

- [x] 3.1 `public/app.js`：`buildSnapTrack()` 总宽改为 `content.scrollWidth + padding-left`，不再用会把旧轨道计入的 `scroll.scrollWidth`
- [x] 3.2 实测 1440→900 缩放：正文 5232px / 7 栏，吸附点 7 个（改动前 10 个、末 3 页空白）；滚到末尾仍显示正文
- [x] 3.3 切换阅读宽度档位同样走 `setReaderPageMode()` → `buildSnapTrack()`，无旧轨道残留

## 4. 回归与验收

- [x] 4.1 `node --test` 全量 112 例通过，无失败/跳过
- [x] 4.2 `node scripts/export.mjs` 成功（`public/index.html` 四个替换锚点未触碰）
- [x] 4.3 滚动模式 1920×1080、翻页 1440×900 / 2560×1440、手机 393×852（滚动 + 翻页 + 隐藏唤回）截图核对通过
