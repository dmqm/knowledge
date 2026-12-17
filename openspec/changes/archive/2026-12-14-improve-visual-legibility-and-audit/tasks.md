# Tasks

## 1. 窄屏图示可读

- [x] 1.1 新增 `public/figure-scale.js`，实现 `viewBoxWidth()` 与 `figureFloorWidth()`（10px 下限，按最小字号换算），并用 `tests/figure-scale.test.mjs` 覆盖 470/9、720/13、360/12、非法 viewBox 四类输入
- [x] 1.2 在 `public/app.js` 的 `wireEngineContent()` 注入后为每个 figure 内 SVG 写入计算出的 `min-width`，并在 resize/orientationchange 时重算 `is-scrollable`，验证 390px 视口下路线图可滚动且提示出现
- [x] 1.3 更新 `public/styles.css`：删除只匹配 720+fig-* 的旧下限与提示规则，改为 `.lc-fig.is-scrollable figcaption::after`；把翻页回退提示改为「超宽或超高图表」，验证手绘图与路线图共用同一提示
- [x] 1.4 在 `scripts/export.mjs` 的缓存戳与静态复制列表加入 `figure-scale.js`，运行 `node scripts/export.mjs` 后确认 `dist/assets/figure-scale.js` 存在且首页引用带新戳

## 2. 审计口径与门禁

- [x] 2.1 修改 `scripts/audit-visuals.mjs`：统计每讲手绘图/路线图数量，`summarizeCourse()` 新增 `handSvg`、`handLessons`、`handCoverage`、`doubleHand`，`coverageOk` 改为手绘图覆盖率 ≥ 60%，验证 `node scripts/audit-visuals.mjs` 输出 49 门课全部 `ok` 且覆盖率 100%
- [x] 2.2 审计新增同讲重复 `id` 检测并记为违规，验证构造样例被 `tests/audit-visuals.test.mjs` 捕获、真实全量审计违规数为 0
- [x] 2.3 报告与 JSON 增加手绘图列，更新 `README.md` 的命令说明与 `AGENTS.md` 的命令/CI 描述，验证文档中的命令可直接运行
- [x] 2.4 在 `.github/workflows/pages.yml` 的导出步骤前加入 `node scripts/audit-visuals.mjs`，验证工作流 YAML 结构正确且本地同一命令退出码为 0
- [x] 2.5 更新 `tests/audit-visuals.test.mjs` 的 `summarizeCourse` 用例（60%/50%/路线图不计入），运行 `node --test tests/audit-visuals.test.mjs` 全绿

## 3. 内容修复

- [x] 3.1 修复 `courses/intimate-relationships-02-self/lessons/0001-family-of-origin-scripts.html` 中第二个 SVG 的重复 `title` id 与 `aria-labelledby`，运行全量审计确认无 `duplicate-id`

## 4. 验收

- [x] 4.1 运行 `node --test`，确认全部用例通过（不少于 125 个）
- [x] 4.2 运行 `node scripts/audit-visuals.mjs`，确认 0 缺口、0 违规，并记录手绘图覆盖率
- [x] 4.3 运行 `node scripts/export.mjs`，确认 `dist/` 生成成功且 `dist/assets/figure-scale.js` 存在
- [x] 4.4 用 390px 视口实测路线图与 470 宽机制图，确认最小标签不小于 10 CSS px 且滑动提示可见

## Workflow follow-up

- 验收通过后用 `openspec archive improve-visual-legibility-and-audit` 归档，并确认 `openspec/specs/lesson-visuals/spec.md` 已同步。
