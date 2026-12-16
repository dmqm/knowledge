# Proposal

## Why

「身体与健康」分组已有控糖、断食、健身与护肤四门课，但缺少一条从营养学基础到长期饮食模式的系统路径。读者容易在单一食物、短期饮食法和营销话术之间摇摆，难以判断膳食指南、食品标签、补剂与「超级食物」说法各自有多少证据。现在补两门系列课，把「机制—证据—决策链」落到日常餐桌，并与现有课程形成明确分工。

## What Changes

- 新增 `courses/nutrition-foundations/`（营养学基础，10 讲）：营养研究如何得出结论、能量与体重、蛋白质、碳水与纤维、膳食脂肪、微量营养素、食品标签与份量、烹调与加工、补剂证据、把知识组合成一餐。
- 新增 `courses/healthy-eating-patterns/`（健康饮食模式，10 讲）：中国居民膳食指南与 DASH/地中海模式、钠与血压、添加糖与含糖饮料、超加工食品、心血管健康饮食、血糖与代谢健康、肠道菌群证据边界、可持续体重管理、外食与外卖场景、长期行为改变。
- 两门课均按既有课程材料标准交付：`MISSION.md`、`RESOURCES.md`、至少 2 份 `reference/*.html`、至少 1 条 `learning-records/*.md`；每讲 2500–4000 字简体中文，至少 1 张内联 SVG，外部链接逐条核实可达。
- 在 `courses/categories.json` 的「身体与健康」分组登记两门课，新增 `series` 条目「饮食与健康」固定阅读顺序，并补充 `tags`、`summary` 与跨课程 `related`。
- 明确与 `glucose-revolution`、`fasting-power`、`fitness` 的边界：不重复控糖曲线与 CGM 操作、不教断食方案、不展开训练计划；新课程只讲营养基础、饮食模式与场景决策。
- 课程定位为教育信息，不提供个体化医疗或营养处方；涉及疾病、妊娠、进食障碍、药物与极端节食时引导就医或咨询注册营养师。

## Capabilities

### New Capabilities

- `nutrition-health-series`: 定义「饮食与健康」两门系列课的构成、每讲主题、内容与证据标准、医疗安全边界、商业中立性、材料完整性、门户收录、系列导航与学习成功标准。

### Modified Capabilities

（无。本次只新增课程内容与目录元数据，不改变课程目录、阅读器、导出或内容格式契约的系统行为。）

## Impact

- `courses/nutrition-foundations/`：10 讲、MISSION、RESOURCES、至少 2 份速查与 1 条学习记录。
- `courses/healthy-eating-patterns/`：10 讲、MISSION、RESOURCES、至少 2 份速查与 1 条学习记录。
- `courses/categories.json`：新增两门课程的分类、标签、摘要、关联与系列顺序。
- 不新增第三方依赖，不改 `server.mjs`、导出流程、前端路由或内容契约白名单。
- 验收使用 `node --test`、`node scripts/export.mjs` 与内容契约校验，确保服务器模式与静态导出都能收录并渲染新课。
