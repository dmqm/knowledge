# Design

> 内容范围与动机见 [proposal.md](./proposal.md)，此处只写 How。现有行为契约见
> `openspec/specs/reader-experience/spec.md` 与 `openspec/specs/course-catalog/spec.md`。

## Context

- 仓库实测（2026-12-11）：20 门课有 `lessons/`，讲义正文 224 个 HTML、`reference/` 44 个，合计 **268 个待迁移文件**（proposal 的「约 300 讲」按此实数执行）。`node --test` 现状 **74 用例全绿**。
- 现阅读器是「加壳」：父页渲染 chrome，讲义以同源 iframe 加载；字号靠 `body.style.zoom`、行距/页宽靠注入 `<style id="lc-reader-prefs">`、主题靠把 `data-theme` 写进 iframe 文档（`syncReaderTheme`）、讲义自带 chrome 靠注入 `lc-embed` 样式隐藏。所有手段都是**事后打补丁**，这是无法统一排版的根因。
- 讲义实态（抽样 photography / thinking-fast-and-slow）：每课独立 `assets/style.css`，正文里混着 `kicker`/`lede`/`toc`/`card`/`pill` 等私有类、内联 SVG 引用课程样式里的 `.s-rule`/`.f-wash` 等类、`<picture>` 外链课程内图片、讲间相对链接。内容本身语义化程度高，**可机械剥离**。
- teach 技能（`C:\Users\admin\.agents\skills\teach\SKILL.md`）约定「每课一个自含 HTML + 共享 workspace 样式表」——新契约要改的正是这一条。
- 硬约束（不可协商，后文不再重复论证）：零第三方依赖；服务器与静态导出行为一致；移动端优先；`public/index.html` 四个绝对路径锚点不动；现有 74 用例口径不放松。

## Goals / Non-Goals

**Goals:**

- 讲义内容与版式彻底分离：新讲义只写结构化正文（含内联 SVG），排版由阅读器引擎统一接管。
- 268 个存量文件全部迁到新契约，分批、每批可独立验收、可回滚，迁移期旧格式始终可渲染。
- 沉浸阅读：字体、段距、页宽、翻页模式、纸张主题、chrome 自动隐藏全部引擎级控制。
- 书架像书：由 title/tags/color/series 生成的排版封面，零新图片资产。

**Non-Goals:**

- 不做服务器端渲染管线或新 API：新格式仍以原始文件形式经现有 `/files/<course>/<kind>/<file>` 路径与静态镜像提供。
- 不改文件名与目录结构：`progress.json` 的键就是文件名，改名等于清空用户进度，MUST NOT 发生。
- 不迁移 `MISSION.md`/`RESOURCES.md`/`NOTES.md`/`learning-records/*.md`：它们已是 Markdown 且由 `renderMarkdown` 在父页渲染，本就是「内容无版式」的。
- 不在本 change 里删除旧格式渲染代码：legacy 管线保留到全部迁完，清理是后续独立 change。
- 不做跨课程全文重排、批注、TTS 等阅读器功能扩张。

## Decisions

### Decision 1：新讲义内容契约 —— 语义 HTML 片段（semantic HTML fragment）

**选型**：`lessons/*.html` 与 `reference/*.html` 保持 `.html` 扩展名与现有路径不变，但内容是「无版式的正文片段」：

```html
<!-- lc-lesson v1 -->
<h1>曝光三角：光的三条闸门</h1>
<p class="lc-lede">画面有多亮，从来不是相机替你决定的事……</p>
<p>先看一张照片。</p>
<h2>光走到画面里，要过三道关</h2>
<figure class="lc-fig">
  <svg viewBox="0 0 400 300" role="img" aria-labelledby="fig-1">
    <title id="fig-1">曝光三角：三个旋钮指向同一个结果</title>
    <rect x="140" y="12" width="120" height="48" rx="10" fill="currentColor" opacity="0.08" … />
  </svg>
  <figcaption><b>怎么读：</b>三个旋钮都指向同一个结果……</figcaption>
</figure>
<dl><dt>光圈</dt><dd>……</dd></dl>
<table>……</table>
<aside class="lc-note">……</aside>
```

规则冻结：

1. **检测标记**：文件首个非空白内容 MUST 为 `<!-- lc-lesson v1 -->`；含 `<!doctype` 或 `<html` 开头的文件即判定为旧格式。判定函数放 `lib/content-contract.mjs`，server / export / 转换脚本 / 测试共用一份，不许出现第二份判定逻辑。
2. **元素白名单**：`h1–h4, p, a, strong, em, b, i, code, pre, blockquote, ul, ol, li, dl, dt, dd, table, thead, tbody, tfoot, tr, th, td, figure, figcaption, picture, source, img, svg, hr, sup, sub, mark, details, summary, aside`。`id` 仅允许出现在 `<svg>` 内部（marker/defs/aria 引用）与正文锚点。
3. **禁止**：`<style>`、`<link>`、`<script>`、`<iframe>`、`<form>`、`<nav>`、行内 `style=` 属性、`on*` 事件属性、任何非 `lc-` 前缀的 class（`kicker`/`toc` 等旧类不允许出现）。
4. **角色类词汇表**（引擎 CSS 定义，片段只引用不定义）：`lc-lede`（导语）、`lc-fig`（图块）、`lc-note`（旁注/补充框）、`lc-card`（要点卡）、`lc-pill`（术语徽标）。旧类映射：`lede→lc-lede`、`figure→lc-fig`、`card→lc-card`、`pill→lc-pill`；`kicker` 与 `p.toc` 是阅读器已知信息（课程名、第 n 讲、前后讲链接），**转换时丢弃**。
5. **SVG 规则**：MUST NOT 依赖外部样式表；描边/填充用表现属性或 `currentColor`，MAY 使用引擎定义的 SVG 辅助类词汇表（`lc-svg-line / lc-svg-fill / lc-svg-muted` 等少数几个，承担原 `.s-rule/.f-wash/.f-muted` 的职责）。延续现有内容标准「不写死颜色」——SVG 跟随主题由引擎 CSS 的变量驱动。
6. **合法性判定**：`validateLessonFragment(raw) → { ok, errors[] }`（`lib/content-contract.mjs`，零依赖自写检查器）。服务器扫描时校验失败 → 该讲按**旧格式路径**渲染并告警（不 500）；导出 strict 模式校验失败 → **抛错中断导出**（与现有「无法读取讲义」同口径）。
7. **双模式关系**：片段经现有 `/files/` 路径原样伺服、经现有 `files/<id>/` 镜像进静态包，浏览器端 fetch 文本后由引擎渲染。两种模式消费同一 URL，行为差异为零；静态模式不新增任何 JSON 端点。片段被直接打开（不经阅读器）时是无样式但可读的裸 HTML——接受此降级，阅读器是唯一正式入口。

**理由**：存量 268 个文件的本体已是语义 HTML，剥离 `head`/`link`/`nav`/`toc` 即可高保真转换；零依赖前提下 Markdown 需要自写完整渲染器还装不下 `figure/dl/table/内联 SVG` 的语义结构；标题回退链已有现成支撑（`htmlTitle` 无 `<title>` 时回退 `<h1>`），字数统计 `countUnits(stripTags(raw))` 对片段天然成立，扫描层几乎零改动。

**被否选项**：

- **Markdown + 内联 SVG**：`lib/md.mjs` 是轻量渲染器，撑不起 `figure/figcaption`、`dl`、复杂表格与内联 SVG 的完整语义；转换是「HTML→MD→再渲染」两次有损映射，视觉保真与存量迁移成本都劣于直接留 HTML。仅内容作者友好这一项占优，而作者恰恰是 agent（teach），不构成决定性收益。
- **JSON 结构化内容**：讲义正文变成数据，teach 写作摩擦剧增、diff 可读性差、与存量零亲和，是最贵的一条路。
- **整页 HTML + 统一课程样式表**（即「写一份全局 style.css 替换各课的」）：只统一了皮肤，引擎仍无法接管翻页、主题、DOM 级排版，等于重蹈「加壳」覆辙。

**对迁移/回滚的影响**：同一文件名、同一 URL、同一进度键，迁移是**原地格式替换**而非搬迁；回滚 = git revert 该批提交后重导出，进度与链接零损伤。旧格式检测是显式标记而非启发式，不存在「误判成新格式的旧讲义」这类静默错乱。

### Decision 2：重排版引擎 —— 父页 DOM 渲染 + 双翻页模式 + paper 主题层

**选型**：

- **渲染管线**：新格式讲义 fetch 原文 → 零依赖白名单净化器（按 Decision 1 白名单二次过滤，纵深防御）→ 注入父页阅读容器 `#lc-content`。排版全部由 `styles.css` 的 `lc-` 前缀规则接管。**iframe 管线整体退役给 legacy**：新讲义不再进 iframe，`syncReaderTheme`/`hideLessonChrome`/`applyReaderStyle` 的注入时序竞争、跨文档 zoom、iOS 状态栏重载 hack 对新讲义全部消失。旧格式讲义继续走现有 iframe 路径，一行不改。
  - 净化器 MUST 剥离 `script/style/on*/style=`，即使契约已禁止——防御未迁移与手改文件。成本是一次线性扫描，远低于 iframe 加载整页样式表的现状。
  - 不用 Shadow DOM 封装：主题继承（`data-theme` 变量级联）与 `::part` 的复杂度不值得，`lc-` 前缀 + 门户唯一样式表已足够隔离。
- **翻页模式**：双模式并存，用户可选、记忆在偏好里。
  - **滚动（默认）**：移动端优先，保留 iOS 动量滚动与地址栏收缩行为；沿用现有 `READER_RESTORE_KEY` 滚动恢复机制（从 iframe 内滚动改为容器滚动，机制不变）。
  - **左右翻页（paged，opt-in）**：纯 CSS 多栏方案——内容容器定高 `100dvh − chrome`，`column-width: <容器宽>`，横向 scroll-snap `mandatory` 对齐栏边界；`figure/table/svg/dl` 设 `break-inside: avoid`。无 JS 分页、无 DOM 切割。已知局限：极高图或超宽表在栏内溢出时该讲自动退回滚动模式（按讲记忆一次即可，不做复杂检测）。
  - 被否：**JS 按屏切块**——图表/SVG 高度不确定，测量脆弱、维护贵；**只做滚动**——用户明确要「翻页感」；**只做分栏**——移动端长文体验倒退。
- **主题体系**：现有 `data-theme`（light/dark，写在 `<html>`，控制全站）**不动**；阅读器新增 `data-paper` 属性写在阅读容器上，取值 `auto | warm | sepia | dark`：`auto` 跟随全局主题；`warm` 暖白纸、`sepia` 米色护眼、`dark` 纯夜。纸张色板由 `styles.css` 变量定义，SVG 辅助类与 `currentColor` 自动跟随——这正是「内容不带版式」换来的主题自由度。已有七分组色 token 词汇表（`wealth/economy/…`）不新增颜色常量进 `app.js`（遵守 AGENTS 约定）。
- **chrome 自动隐藏**：阅读器顶/底栏在向下滚动或 2.5s 无交互后淡出，向上滚动或点击正文中央唤回；文本选区激活期间 MUST NOT 隐藏（避免挡住选择手柄）。点击两侧边缘 = 前/后翻页（paged 模式下）。
- **偏好升级**：沿用现有迁移模式——同一个 `lc:reader-prefs` 键内加 `v: 2`：
  - v2 schema：`{ v: 2, fontStep: 0|1|2|3, lineHeight: null|1.6|1.8|2.0, measure: null|620|720|840, paper: 'auto'|'warm'|'sepia'|'dark', pageMode: 'scroll'|'paged' }`。
  - 无 `v` 字段即视为 v1，首读迁移并写回：`scale 0.85/1/1.15/1.3 → fontStep 0/1/2/3`；`lineHeight` 直传（1.7→1.8 取最近档）；`measure 640/760/880 → 620/720/840` 取最近档；`paper/pageMode` 缺省 `auto/scroll`。
  - 全部经现有 `resolveReaderPrefs` 式钳制：非法值回退默认、永不抛错——沿用 `reader-experience` spec 的既有 Scenario 口径，74 用例中的偏好用例不放松。

**理由**：加壳问题的本质是「排版主权在讲义文档里」；内容进父页 DOM 后，字号是 CSS 变量而非 zoom 补丁、主题是属性级联而非跨文档注入、翻页是容器布局而非 iframe 内滚动。每一步 hack 的消失都对应一条现有脆弱路径的退役。

**对迁移/回滚的影响**：引擎与 legacy iframe 管线并行，新讲义走新管线、旧讲义走旧管线，**切换按讲生效**——单批迁移失败不影响任何其他讲的渲染路径；引擎本身出问题时，把该讲文件 revert 回旧格式即回到现状行为，无需回滚前端代码。

### Decision 3：存量迁移 —— 零依赖转换脚本 + 课程级分批 + git 为回滚基准

**选型**：

- **脚本**：`scripts/migrate-lesson.mjs`（零依赖 Node，只做字符串/正则级 HTML 剥离，不引解析器）。每文件流程：读原文 → 判定旧格式（否则跳过）→ 截取 `<body>` 内容 → 丢 `<p class="toc">`/`body > nav`/`p.kicker` → 剥 `<style>/<link>/<script>` 与行内 `style=` → 类名映射到 `lc-*` 词汇表 → SVG 类改写为引擎词汇或表现属性 → 顶部写 `<!-- lc-lesson v1 -->` 落盘。`--course <id>`（可重复）、`--all`、`--dry-run`、`--check` 四个旗标。
- **分批**：268 文件按课分 **8 批**：批次 0 = photography 单课试点（媒体最重、SVG 最多，用它把转换器的坑一次踩完）；批次 1–7 每批 ≤3 门课（每批 2 课的留给大课）。批内一门课的失败只阻塞该批，不影响已迁批次。
- **每批验收口径**（全部通过才 push）：
  1. `node scripts/migrate-lesson.mjs --check --course <本批各课>` 退出码 0：标记存在、无白名单外元素、无禁止属性、SVG 无引擎词汇表外的类、**字数守恒断言**（`countUnits(stripTags(新)) ≥ 原文 98%`，防丢内容）、讲间/参考相对链接目标文件存在；
  2. `node --test` 全绿（74 基线 + 新增契约/引擎用例）；
  3. `node scripts/export.mjs` 导出成功（strict 校验含新格式检查）；
  4. 抽样目检：每门课抽 2 讲（首讲 + 一讲含图/表的中段讲），手机宽度 + 桌面宽度、`warm` 与 `dark` 两 paper、滚动 + paged 两模式过目——每批 3 门课即 6 讲 × 双端双纸。全量 268 文件靠断言兜底，不靠目检。
- **回滚**：git 是回滚基准——每批一个 commit（脚本改动若有 + 该批课程内容），`git revert` 该 commit 后重跑导出即回到上一状态。**不**复制原件到 `_originals/`（导出镜像虽已跳过该目录，但 268 个文件的重复会污染仓库；git 历史已提供任意精度恢复）。脚本幂等：对已是新格式的文件 `--check` 直接过、转换跳过，重跑无害。

**被否选项**：

- **手工重写每讲**：300 讲人工重排是数周工作量且不可复核；脚本 + 抽样修订把人力压缩到断言之外的例外。
- **big-bang 一次全迁**：无法定位失败面，回滚粒度是全站。
- **`_originals/` 副本回滚**：仓库体积 ×2，且 git 已覆盖。

**对迁移/回滚的影响**：如上——批次隔离 + git revert + 幂等脚本 + legacy 永不失效，四个性质叠加使「迁移中把站点搞坏」成为不可能事件；已发布静态站只吃验收通过的批次。

### Decision 4：teach 约定更新 —— 新增 LESSON-CONTENT-FORMAT.md + 改 SKILL.md 两节

**选型**：

- **改哪些文件**（`C:\Users\admin\.agents\skills\teach\`）：
  1. 新增 `LESSON-CONTENT-FORMAT.md`：与既有 `MISSION-FORMAT.md`/`LEARNING-RECORD-FORMAT.md` 同族，内容 = Decision 1 的契约全文（标记、白名单、角色类与 SVG 词汇表、示例骨架、validator 用法）。teach 产出讲义时的唯一格式权威。
  2. 修改 `SKILL.md`：`## Lessons` 节——「single self-contained HTML」改为「正文片段，格式见 LESSON-CONTENT-FORMAT.md；排版由学习门户阅读器接管，讲义 MUST NOT 携带样式」；`## Assets` 节——「共享样式表是每个 workspace 的第一个组件」整段作废，改为「`assets/` 只放图片与媒体组件；样式与排版属于阅读器，不属于 workspace」。
  3. `reference/*.html` 的约定随 LESSON-CONTENT-FORMAT.md 同步（同一契约、同一标记）。
- **更新路径**：走 `skill-creator`（AGENTS 全局规则：增删改 skill 必须经它），改完同步核对 `.agents\.skill-lock.json` 中 teach 条目的 hash 登记仍一致。
- **时序**：在批次 0（试点）验收通过后立即更新——此后 teach 新产出的讲义天生合规，不再制造「新欠账」；试点之前若恰好有 teach 产出，走一遍迁移脚本即可。

**被否选项**：

- **只改 SKILL.md 不加 FORMAT 文件**：契约细节（白名单、SVG 词汇表）塞进 SKILL.md 会让技能主体膨胀，且与现有 `*-FORMAT.md` 的组织惯例相悖。
- **让 teach 继续产自含 HTML、门户侧再转换**：每讲都要多一道转换、两份格式真相，长期必漂移。

**对迁移/回滚的影响**：teach 技能是 `C:\Users\admin\.agents\` 下的独立资产，不进本仓库 git；其更新与仓库内迁移解耦，任一侧先/后落地都不阻塞另一侧。回滚 = 恢复 SKILL.md 原文与删除新 FORMAT 文件，无数据面影响。

### Decision 5：书架封面 —— 前端运行时生成式排版封面

**选型**：

- **数据来源**：全部来自现有 `/api/courses`（静态 `api/courses.json`）已发布的字段：`id`、`title`、`tags`、`color`（分组色 token）、`series`（名称/序号/总数）——**零新字段、零新图片资产、零 categories.json 新键**。
- **生成时机**：**前端运行时**渲染（HTML/CSS 由 JS 生成，非构建期产物）。理由：categories.json 改一行（换 tag、换分组色）封面即刻更新，无需重导出；服务器/静态两种模式拿同一份 payload 渲染出完全一致的封面；不产生 `dist/` 里的派生文件。
- **封面形制**：排版式封面 = 课程标题大字（自动断行、按字数缩档）+ 顶部课程名 kicker + tags 徽标 + 分组色纸面/色带 + 系列角标（「共 6 册 · 第 2 册」）。布局变体 2–3 种，由 `hash(id) % N` 确定性选择——同一课永远同一封面，刷新不闪变；不用 `Math.random()`。
- **首页布局**：在读大卡置顶（当前在读课程：大号封面 + 进度条 + 「继续读」直达最近讲）；各分组一排书架行；**系列摞放**：系列内多课封面层叠（首册全露出、后续册露出书脊边），点击展开系列横条进入任一册。
- 颜色不新增常量进 `app.js`：色板全部复用 `styles.css` 现有 token 体系（分组色 7 token + 中性回退）。

**被否选项**：

- **导出时生成封面图片/SVG 文件**：`dist/` 出现派生资产，服务器模式还得再实现一份生成逻辑（双模式两份真相）；categories 微调要重导出。
- **真实封面图（人工上传/抓取）**：违背「不依赖新图片资产」的既定范围。

**对迁移/回滚的影响**：纯前端改动，落在书架渲染函数内；数据层零改动 → 回滚 = revert 前端 commit，与讲义迁移互不牵连。封面在旧格式课与已迁移课上表现一致（它不依赖讲义格式）。

### Decision 6：指标冻结

- **排版质量标准**（引擎 CSS 变量取值，冻结如下）：
  - 字号阶梯：`16 / 18 / 20 / 22 px` 四档，默认 **18px**（移动端优先的中文正文舒适值）；
  - 行距：`1.6 / 1.8 / 2.0`，默认 **1.8**；
  - 页宽档位：`620 / 720 / 840 px`，默认 **720px**，移动端容器 `100% − 2×20px` 内边距；
  - 段距 = 字号的 1.0 倍；图块（figure）左右不超出正文栏；SVG `max-height ≤ 60vh`。
- **迁移完成判定命令**（三条全部满足即完成，写进 tasks 的验收项）：
  1. `node scripts/migrate-lesson.mjs --check --all` 退出码 0（268 文件全合规、旧格式计数为 0）；
  2. `node --test` 全绿（含新增契约校验与引擎用例，74 基线用例不改不删）；
  3. `node scripts/export.mjs` 成功产出完整 `dist/`。
- **性能预算**（量级口径，移动端中档机型）：
  - 单讲原文 ≤ 256KB（现状典型 20–60KB，含内联 SVG）；
  - fetch 完成后净化 + 首屏排版 ≤ 300ms；阅读器打开到正文可读整体不慢于现状 iframe 路径（少一次整页样式表与文档切换，预期更快）；
  - 首页 20 课封面网格渲染 ≤ 100ms（纯 DOM/CSS 生成，无图片请求）。

## Risks / Trade-offs

- **[转换器丢内容]** 268 个文件出自多次不同的 teach 会话，长尾结构超出血样 → [Risk] 字数守恒断言（≥98%）+ 相对链接存在断言兜全量，抽样目检兜视觉；断言失败即阻断该批。
- **[SVG 类改写降保真]** 旧 SVG 依赖课程样式表的类与变量，机械改写可能错色 → [Risk] 引擎 SVG 词汇表覆盖全部既有用法（转换前先普查 268 文件的类使用面）；目检强制双 paper 双端过图。
- **[双管线长期并存]** 迁移期新引擎与 legacy iframe 并行，维护两套阅读路径 → [Trade-off] 接受；这是「单批失败不伤站点」的代价，且 legacy 路径即现状代码、零新成本。迁移完成后清理另立 change。
- **[paged 模式的多栏缺陷]** 超高图、超宽表在 CSS 栏内溢出或截断 → [Risk] `break-inside: avoid` + 单讲自动退回滚动模式；paged 是 opt-in，默认体验不受影响。
- **[iOS 状态栏/chrome 联动]** 新管线里父页即阅读面，现有 `iosNeedsStatusBarReload` 重载 hack 语义变化 → [Risk] 试点批在 iPhone 实机过一遍主题切换与 standalone 模式，异常则 paper 切换沿用现有重载路径。
- **[片段直接打开是裸 HTML]** 经 `/files/` 直开新格式文件无样式 → [Trade-off] 接受降级：阅读器是唯一正式入口，裸 HTML 仍可读、可搜索、可被脚本断言。
- **[偏好迁移错档]** v1→v2 的 scale/measure 档位映射不精确 → [Trade-off] 取最近档足够（用户本来只有 4 档选择），且 v2 面板档位清晰，用户一次点击即可修正。

## Migration Plan

- **Phase 0 —— 引擎与契约（无内容改动）**：`lib/content-contract.mjs`（判定 + 白名单校验 + 净化器纯函数，`node --test` 可测）→ `scripts/migrate-lesson.mjs`（`--dry-run` 先行）→ 阅读器双管线改造（新格式走父页 DOM 引擎，legacy 走原 iframe 路径）→ 偏好 v2 迁移 → 书架封面。此阶段结束时全站行为与现状等价（没有任何讲义是新格式），74 + 新增用例全绿，可独立交付。
- **Phase 1 —— 试点批（photography 单课，约 30 文件）**：转换 → 三条验收命令 → 双端双纸目检 → **通过后立即更新 teach 技能**（Decision 4）。试点暴露的转换器问题在此修完。
- **Phase 2 —— 批次 1–7（每批 ≤3 门课）**：批间无依赖，按「在读优先」排序推进；每批一个 commit，验收口径同上。CI（Pages 工作流）只在 push 后自动导出，未验收批次不 push。
- **Phase 3 —— 收尾**：`--check --all` 归零 + 三条完成判定命令过 → 删除迁移脚本的转换路径仅保留 `--check`（validator 长期保留，teach 新产出靠它守门）→ legacy iframe 管线的移除**另立 change**，本 change 不做。
- **回滚策略**：任一批失败 → `git revert` 该批 commit（脚本幂等，revert 后重跑 `--check` 确认旧格式回归）→ 重导出即恢复发布面。用户进度（文件名键）与链接结构在任何一批的迁移/回滚中均不受影响。Phase 0 的前端部分若出问题，讲义仍全是旧格式 → 站点行为等同现状，revert 前端 commit 即可。

## Open Questions

（均不改变契约与规格，可后置到 tasks 执行时定夺）

1. **paged 模式在移动端是否默认开放？** 试点批在手机实测栏对齐与翻页手感后再定。默认选项：开放但移动端默认 `scroll`，用户可切 `paged` 并记忆。
2. **净化器是否需要在 `node --test` 里加伪造攻击样本（script/style/事件属性注入）？** 倾向加，防回归。默认选项：加 3–5 个注入用例，不动既有 74 条口径。
3. **在读大卡的「继续读」是否直达最近讲义的中途滚动位置（沿用 `READER_RESTORE_KEY`）？** 涉及 sessionStorage 的跨路由语义微调。默认选项：直达该讲但不恢复滚动深度（与现状一致），恢复深度留作后续增强。
