# Tasks

## 1. 课程骨架

- [x] 1.1 在 `courses/fitness/` 用 `teach` 技能创建教学 workspace，生成 `MISSION.md`、`RESOURCES.md`、`lessons/`、`reference/`、`learning-records/`、`assets/`；验收：`Get-ChildItem courses\fitness -Recurse` 中上述路径全部存在
- [x] 1.2 撰写 `MISSION.md`，包含 Why / Success looks like / Constraints / Out of scope 四部分且与减脂塑形主题一致；验收：人工核对四个标题齐全、内容与 `fitness-curriculum` 成功标准一致

## 2. 机制与训练基础（第 1–5 讲）

- [x] 2.1 编写 `lessons/0001-*.html`（训练与体成分基础）与 `0002-*.html`（能量平衡与热量缺口），每讲 2500–4000 字、含内联 SVG；验收：`node -e` 统计正文汉字数落在区间内，SVG 不含 `#`/`rgb(` 硬编码颜色
- [x] 2.2 编写 `lessons/0003-*.html`（抗阻训练基础）与 `0004-*.html`（计划变量：强度、容量、频率、渐进超负荷），按「机制—证据—决策链—常见误区」组织；验收：四部分标题均可定位，字数区间达标
- [x] 2.3 编写 `lessons/0005-*.html`（有氧与日常活动：NEAT/LISS/HIIT），给出可自检的取舍判据而非产品推荐；验收：字数与 SVG 达标，页面无品牌或购买链接

## 3. 营养、测量与安全（第 6–10 讲）

- [x] 3.1 编写 `lessons/0006-*.html`（蛋白质与恢复）与 `0007-*.html`（碳水、进食时机与减脂期保肌），只讲与训练直接相关的部分，不重复血糖/断食课程；验收：字数与 SVG 达标，与既有课程重叠内容不超过必要背景
- [x] 3.2 编写 `lessons/0008-*.html`（身体成分测量：体重、围度、体脂与进步判据）与 `0009-*.html`（减脂平台与常见误区），包含可执行的调整决策链；验收：字数与 SVG 达标，误区部分至少列出三种常见说法及反证
- [x] 3.3 编写 `lessons/0010-*.html`（安全、伤病预防、过度训练与长期坚持），含就医信号清单与极端减脂风险警示；验收：页面列出至少 4 条需就医/求助信号，且不出现药物或长期极低热量方案

## 4. 速查与学习记录

- [x] 4.1 编写至少两份 `reference/*.html` 速查（建议：动作模式与常见错误自查表、热量与蛋白质估算速查）；验收：`reference/` 下 html 数量 ≥2，内容与正文结论一致
- [x] 4.2 写至少一条 `learning-records/*.md` 记录学习过程与待验证结论；验收：文件存在且包含日期、主题与结论

## 5. 证据与内容纪律核查

- [x] 5.1 逐条实测 10 讲与 `RESOURCES.md` 中的外部链接，记录可达性结果并移除不可达项；验收：核查记录中无 4xx/5xx，页面内无失效链接
- [x] 5.2 抽查涉及机制与营养数字的段落，标注证据等级（指南/同行评议/小样本/经验或厂商），并核查无品牌、器械、补剂带货内容；验收：抽查记录覆盖至少 10 处结论，grep 未发现品牌推荐或联盟链接

## 6. 门户收录与集成验证

- [x] 6.1 在 `courses/categories.json` 的「身体与健康」分组登记 `fitness`，补充 `courses.fitness` 的 `tags` 与 `summary`，并调整该组 `description` 以覆盖训练；验收：`node -e "JSON.parse(...)"` 解析通过，分组与映射均包含 `fitness`
- [x] 6.2 运行 `node --test`，确认测试全绿且基线不变；验收：退出码 0
- [x] 6.3 启动 `node server.mjs` 核对课程出现在列表并可打开 MISSION 与各讲，再运行 `node scripts/export.mjs` 确认静态版包含该课程；验收：两种模式下课程页均可访问，导出退出码 0

## Workflow follow-up

- 完成 review 后归档变更并核对归档结果。
