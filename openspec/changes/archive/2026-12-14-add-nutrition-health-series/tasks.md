# Tasks

## 1. 基线与边界

- [x] 1.1 核对内容契约与扫描规则：阅读 `public/content-contract.js`、`lib/scan.mjs` 与 `tests/content-contract.test.mjs`，确认允许元素、角色类、SVG 类、禁止项与 strict 导出行为；验收：能列出讲义白名单与 `node scripts/export.mjs` 的失败条件
- [x] 1.2 建立 20 讲内容地图：为每讲写一句「只负责什么 / 不负责什么 / 交叉链接到哪门课」，覆盖 `glucose-revolution`、`fasting-power`、`fitness`、`psychology-07-habits`；验收：20 行齐全，且控糖、断食、训练营养三处没有重复展开
- [x] 1.3 建立共享来源表并实测链接：收录中国居民膳食指南、WHO、DASH/地中海研究、系统综述与关键试验；验收：每条 URL 返回 200 或稳定 DOI 页面，记录核查日期与证据等级
- [x] 1.4 建立临时审计脚本：统计每讲字数、SVG 的 `viewBox`/`title`/`figcaption`、硬编码颜色、外部链接数量；验收：对 `courses/fitness/lessons` 跑通并能报告异常

## 2. 营养学基础：课程材料

- [x] 2.1 写 `courses/nutrition-foundations/MISSION.md`：含 Why / Success looks like / Constraints / Out of scope，明确教育信息定位与不替代医疗；验收：四部分齐全且与 10 讲范围一致
- [x] 2.2 写 `courses/nutrition-foundations/RESOURCES.md`：按指南/学会共识、系统综述、单项研究、经验分级，记录核查日期；验收：至少 10 条来源，每条有用途说明
- [x] 2.3 写 `courses/nutrition-foundations/reference/0001-nutrient-cheatsheet.html`：宏量营养素、纤维、微量营养素速查；验收：符合 lc-lesson v1 契约，含至少 1 个内联 SVG
- [x] 2.4 写 `courses/nutrition-foundations/reference/0002-label-evidence-checklist.html`：食品标签与证据分级检查表；验收：符合契约，含可打印的检查清单
- [x] 2.5 写 `courses/nutrition-foundations/learning-records/0001-course-plan.md`：记录课程目标、内容地图与边界；验收：含目标、边界、讲次顺序三部分

## 3. 营养学基础：10 讲

- [x] 3.1 写 `0001-how-nutrition-evidence-works.html`：研究类型、混杂、相对风险与绝对风险、新闻标题为何反复；验收：2500–4000 字，含 SVG 与自测，外链已实测
- [x] 3.2 写 `0002-energy-balance-and-weight.html`：能量平衡、食物热效应、能量密度、体重波动；验收：2500–4000 字，含 SVG 与自测，不重复 fitness 的训练内容
- [x] 3.3 写 `0003-protein-needs-and-quality.html`：蛋白质需求、氨基酸评分、动植物来源、分配；验收：2500–4000 字，含 SVG 与自测，不展开训练营养方案
- [x] 3.4 写 `0004-carbohydrates-sugar-fiber.html`：糖、淀粉、纤维、升糖质量、全谷物；验收：2500–4000 字，含 SVG 与自测，不重复控糖课的餐后曲线
- [x] 3.5 写 `0005-dietary-fat-and-lipids.html`：饱和/单不饱和/多不饱和/反式脂肪、血脂、必需脂肪酸；验收：2500–4000 字，含 SVG 与自测，外链已实测
- [x] 3.6 写 `0006-vitamins-and-minerals.html`：缺乏与过量、常见误区、特殊人群风险；验收：2500–4000 字，含 SVG 与自测，不给出疾病治疗剂量
- [x] 3.7 写 `0007-food-labels-and-portions.html`：配料表、NRV、份量、营销词、外包装陷阱；验收：2500–4000 字，含 SVG 与自测，给出可操作读标签顺序
- [x] 3.8 写 `0008-cooking-processing-and-retention.html`：烹调方式、营养保留、加工等级、食品安全；验收：2500–4000 字，含 SVG 与自测，区分「加工」与「超加工」
- [x] 3.9 写 `0009-supplements-evidence-and-risk.html`：补剂证据、剂量、相互作用、监管差异；验收：2500–4000 字，含 SVG 与自测，不推荐任何品牌或单品
- [x] 3.10 写 `0010-building-a-plate.html`：餐盘法、一日三餐组合、预算与备餐、个人检查清单；验收：2500–4000 字，含 SVG 与自测，能直接用于明天的一餐
- [x] 3.11 跑本课验收：用临时审计脚本检查 10 讲字数与 SVG，运行 `node scripts/export.mjs`；验收：10/10 通过，导出日志包含 `nutrition-foundations` 且讲义数正确

## 4. 健康饮食模式：课程材料

- [x] 4.1 写 `courses/healthy-eating-patterns/MISSION.md`：含四部分，明确从指南到餐桌的目标与医疗边界；验收：四部分齐全且与 10 讲范围一致
- [x] 4.2 写 `courses/healthy-eating-patterns/RESOURCES.md`：指南、DASH/地中海、钠糖、超加工、肠道菌群来源分级；验收：至少 10 条来源，每条有用途说明与核查日期
- [x] 4.3 写 `courses/healthy-eating-patterns/reference/0001-diet-patterns-compare.html`：中国居民膳食指南、DASH、地中海模式对比；验收：符合契约，含至少 1 个对比表与 1 个 SVG
- [x] 4.4 写 `courses/healthy-eating-patterns/reference/0002-eating-out-playbook.html`：外食、外卖、聚餐的钠糖与份量决策；验收：符合契约，含场景清单
- [x] 4.5 写 `courses/healthy-eating-patterns/learning-records/0001-course-plan.md`：记录课程目标、内容地图与边界；验收：含目标、边界、讲次顺序三部分

## 5. 健康饮食模式：10 讲

- [x] 5.1 写 `0001-dietary-guidelines-and-patterns.html`：中国居民膳食指南、DASH、地中海模式的共同点与差异；验收：2500–4000 字，含 SVG 与自测，外链已实测
- [x] 5.2 写 `0002-sodium-and-blood-pressure.html`：钠来源、血压机制、减钠策略、外食陷阱；验收：2500–4000 字，含 SVG 与自测，含就医提示
- [x] 5.3 写 `0003-added-sugar-and-sugary-drinks.html`：添加糖、含糖饮料、替代策略、甜味剂证据；验收：2500–4000 字，含 SVG 与自测，不重复控糖课
- [x] 5.4 写 `0004-ultra-processed-food.html`：NOVA 分类、机制、证据争议、食品环境；验收：2500–4000 字，含 SVG 与自测，区分相关性与因果性
- [x] 5.5 写 `0005-heart-healthy-eating.html`：脂肪质量、纤维、植物性食物、血脂与心血管结局；验收：2500–4000 字，含 SVG 与自测，外链已实测
- [x] 5.6 写 `0006-metabolic-health-and-diet-patterns.html`：胰岛素抵抗、饮食模式、体重与运动协同；验收：2500–4000 字，含 SVG 与自测，只链接不重复控糖课
- [x] 5.7 写 `0007-gut-microbiome-evidence.html`：菌群、纤维、发酵食品、益生菌证据边界；验收：2500–4000 字，含 SVG 与自测，不夸大因果
- [x] 5.8 写 `0008-sustainable-weight-management.html`：能量缺口、饮食结构、蛋白质与纤维、防反弹；验收：2500–4000 字，含 SVG 与自测，不重复 fitness 训练计划
- [x] 5.9 写 `0009-eating-out-and-social-scenes.html`：外卖、聚餐、旅行、加班场景的决策顺序；验收：2500–4000 字，含 SVG 与自测，给出至少 5 个中国场景
- [x] 5.10 写 `0010-habits-and-environment.html`：行为改变、环境设计、复盘、长期维持；验收：2500–4000 字，含 SVG 与自测，链接 `psychology-07-habits` 不重复理论
- [x] 5.11 跑本课验收：用临时审计脚本检查 10 讲字数与 SVG，运行 `node scripts/export.mjs`；验收：10/10 通过，导出日志包含 `healthy-eating-patterns` 且讲义数正确

## 6. 门户元数据

- [x] 6.1 更新 `courses/categories.json` 的「身体与健康」分组：加入两门课；验收：JSON 可解析，分组 `courses` 包含两个 id
- [x] 6.2 更新 `courses/categories.json` 的 `series` 与 `courses` 映射：新增「饮食与健康」系列、2–4 个标签、≤30 字摘要、指向三门旧课的 `related`；验收：系列顺序正确，字段齐全
- [x] 6.3 验证真实目录：用临时 Node 脚本调用 `scanCourses` 检查两门课的 `group`、`series`、`prev`/`next`、`related` 与讲数；验收：输出与预期一致，无幽灵课程

## 7. 集成验收

- [x] 7.1 全量内容契约：运行 `node scripts/export.mjs`；验收：20 讲全部通过 strict 校验，导出成功
- [x] 7.2 全量测试：运行 `node --test`；验收：全部用例通过
- [x] 7.3 静态产物检查：检查 `dist/api/courses.json`、两门课的 `dist/api/courses/<id>.json`、`dist/files/<id>/lessons/` 与 `dist/api/search-index.json`；验收：课程、20 讲、速查与搜索条目齐全
- [x] 7.4 移动端抽查：用 390px 宽度打开首页、系列内两门课与各一讲；验收：系列导航可见，表格与 SVG 不溢出，正文可读
- [x] 7.5 边界与链接终检：抽查血糖、断食、训练营养三处无重复展开；重新检查所有外部 URL；验收：无重复教学段落，链接无 4xx/5xx
  - 备注：FDA 标签页对 `curl` 返回反爬 apology 页，已用无头 Edge 验证真实浏览器标题为 `How to Understand and Use the Nutrition Facts Label | FDA`；其余 28/29 条 curl 直连 2xx/3xx。

## Workflow follow-up

- 计划评审通过后，按 OpenSpec 流程归档本次 change。
- 归档前运行 `openspec validate add-nutrition-health-series`。
