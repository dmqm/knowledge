# Design

## Context

讲义是 `<!-- lc-lesson v1 -->` 语义片段，元素与 class 受 `public/content-contract.js` 白名单约束；SVG 只能使用 `currentColor` 与 `lc-svg-*` 词汇，样式由 `public/styles.css` 统一接管。课程内容由 `courses/<id>/lessons/*.html` 直接伺服，服务器模式与静态导出消费同一份原文，因此图示必须是**离线可用的内联 SVG**，不能引入图片资产、脚本或外部字体。

2026-12-14 的基线：46 门课程、497 讲；451 讲只有 1 张 SVG，46 讲有 2 张以上；251 讲含表格；234 讲「只有 1 张 SVG 且没有表格」。逐讲正文已较长（平均约 4100 字），图示必须帮助压缩理解成本，而不是增加装饰。

## Goals / Non-Goals

**Goals:**

- 用现有 `figure` / `figcaption` / `table` / `lc-card` 词汇完成改造，不扩白名单。
- 每讲达到 2 个可视化块的基线；234 个缺口讲各补至少 1 张机制图。
- 每门课程至少 1 讲有 2 张以上 SVG。
- 审计可重复、可定位到文件，作为 apply 与归档的硬门槛。

**Non-Goals:**

- 不重写讲义正文、不新增课程、不改 `MISSION.md` 与课程元数据。
- 不做交互式图表、动画、Canvas、第三方图表库或构建期图片生成。
- 不改阅读器 API、导出器路径规则、进度存储或鉴权。
- 不为「每讲都必须 2 张 SVG」而给表格硬凑图；表格可作为一个可视化块。

## Decisions

### Decision 1：只改内容，不扩内容契约

新增图示全部使用现有角色类：`figure.lc-fig`、`figcaption`、`table`、`lc-svg-line/fill/muted/accent/danger`。不新增 `lc-` 类、不改 `content-contract.js` 的 `ROLE_CLASSES` / `SVG_CLASSES` / 元素白名单。

理由：白名单是服务器、导出器、迁移脚本与测试共用的安全不变量；为了配色或布局扩词汇，会把一次内容改造变成跨模块契约变更。现有词汇已足够表达流程、对比、时间线与分层。备选方案是新增 `lc-chart-*` 类，但收益低、回归面大，放弃。

### Decision 2：六类图形语法与放置规则

新增图示按内容选择语法：

1. **机制流程**：输入 → 环节 → 输出，方框 + 箭头 + 环节标签。
2. **判断链 / 决策树**：条件 → 分支 → 结果，菱形或分支箭头。
3. **对比矩阵**：两个维度四象限或两列对照，标出误判区。
4. **时间线 / 因果链**：横向或纵向节点，标出转折点。
5. **数量关系**：柱、折线、区间或比例条；必须有单位/基准/来源或「示意」标注。
6. **分层结构**：金字塔、嵌套框或层级带，说明各层职责。

放置：紧跟引出该机制的段落之后，或该节第一个案例之前；全文结尾只放「整合图」，不重复正文已说过的清单。每节最多 1 张图，避免手机端连续多图。

### Decision 3：图注固定三段式

`figcaption` 按「图在讲什么 → 怎么读 → 结论/常见误读」写，控制在 60–160 字。图注不是图片说明，而是把图翻译回决策语言；没有图注的 figure 直接判违规。

### Decision 4：SVG 模板与可访问性

统一使用 `viewBox="0 0 720 H"`（H 取 240–420），`role="img"`，`<title id="...">` 加 `aria-labelledby`；线条 `stroke="currentColor"`，填充 `fill="currentColor"` 配 `fill-opacity`，颜色只用 `lc-svg-*` 类。正文 `font-size` 不小于 11；箭头 marker 的 `id` 在文件内唯一。禁止 `style=`、外部 `url(...)`、`#hex` / `rgb()` / `hsl()` 字面颜色。

理由：手机端 720 宽在 390px 视口下会缩放到约 54%，11px 字号实际约 6px，已接近下限；再小就不可读。`max-height: 60vh` 由现有 CSS 保证，图示高度不超过 420 可避免被压扁。复杂图在窄屏保留 560px 最小宽度、允许图内横向滚动，页面本身不横向溢出；图注追加「可左右滑动」提示。存量图里有大量 8–9px 辅助标签，审计把它们记为提示而非错误；新增图一律用 11 以上，7px 及以下才算错误。

### Decision 5：审计脚本而非人工清单

新增 `scripts/audit-visuals.mjs`（零依赖，复用 `public/content-contract.js` 的 `validateLessonFragment`）：

- 遍历 `courses/*/lessons/*.html`，跳过点开头目录。
- 统计每讲 SVG、带 `<th>` 的 table、figure/figcaption、h2 与去标签字数。
- 逐个 SVG 检查 `viewBox`、`role="img"`、`<title>`/`aria-label`、`fill`/`stroke`/`stop-color` 字面颜色、`font-size < 11`。
- 判定缺口：可视化块 < 2，或 SVG < 1，或 figure 无 figcaption。
- 输出按课程汇总与违规明细；`--json` 输出机器可读；有违规或缺口时退出码非零。
- 支持 `--course <id>` 与 `--baseline`（只输出基线统计，不因缺口失败），便于分批 apply。

备选方案是写一次性人工清单，无法在 46 门课、497 讲上稳定复现，放弃。

### Decision 6：九个主题批次，逐课验收

| 批次 | 课程 |
| --- | --- |
| A 投资财富 | duan-yongping、investing-foundations、company-analysis、index-funds-and-allocation、bonds-rates-and-macro、personal-finance-planning、real-estate-investing、too-big-to-fail |
| B 心理 | psychology-01…07（7 门） |
| C 亲密关系 | intimate-relationships-01…06（6 门） |
| D 产品运营 | product-for-engineers、product-ops-01…06（7 门） |
| E 影像美学 | photography、ai-image-generation、short-drama、skincare |
| F 技术媒介 | ai-coding、ai-novel-writing、webrtc、technopoly、amusing-ourselves-to-death、disappearance-of-childhood |
| G 健康生活 | fitness、fasting-power、glucose-revolution、pets |
| H 思想经济 | wealth-of-nations、thinking-fast-and-slow、inside-the-system |
| I RSI | rsi |

每批完成后跑 `node scripts/audit-visuals.mjs --course <id>` 与对应课程抽查；全批完成后跑全量审计。批次之间可独立回滚，不共享临时文件。

## Risks / Trade-offs

- **图示变成装饰** → 每张图必须对应一个机制/判断；图注写「怎么读」，审计抽查无法量化但任务验收要求人工读一遍。
- **手机端字太小** → 统一 720 宽、字号 ≥11、控制节点数量；长流程拆成上下两段而不是继续加宽。
- **数量图编造数据** → 只用正文已有数字，缺数据时画结构图或标「示意」，任务里明确禁止补造统计。
- **正文被压缩** → 改造前后用去标签字数对比，低于 98% 即失败；占位符 `{{...}}` 用脚本比对。
- **497 讲一次改完不可控** → 九个批次逐课提交；每批审计归零再进入下一批。
- **白名单误伤** → 只用现有词汇；改造后跑 `node --test` 覆盖内容契约，导出器再兜底。
