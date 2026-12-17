# Tasks

## 1. 课程骨架与来源底稿

- [x] 1.1 创建 `courses/sleep-health/` 教学 workspace，写 `MISSION.md`（Why / Success looks like / Constraints / Out of scope + 12 讲讲次结构表）；验收：四个二级标题齐全，结构表讲次与 `sleep-health-curriculum` 一致
- [x] 1.2 按 `RESOURCES-FORMAT` 写 `RESOURCES.md`，列出指南、系统综述与主源候选，含核查日期与状态字段；验收：至少 8 条来源条目，覆盖睡眠时长、CBT-I、昼夜节律、咖啡因与睡眠呼吸问题
- [x] 1.3 建 `lessons/`、`reference/`、`learning-records/` 目录并确认门户扫描可见新课程；验收：`Get-ChildItem courses\sleep-health -Recurse` 路径齐全，本地 `GET /api/courses` 或扫描函数返回 `sleep-health`

## 2. 机制与输入（第 1–4 讲）

- [x] 2.1 写 `lessons/0001-sleep-systems.html`（睡眠压力、昼夜节律、睡眠结构与功能）；验收：正文 2500–4000 字，含机制 SVG、对照表与检索练习，`node --input-type=module` 内容契约校验通过
- [x] 2.2 写 `lessons/0002-sleep-need-and-debt.html`（睡眠需要、个体差异、睡眠债与补觉边界）；验收：字数与可视化达标，引用指南并有主源，外部链接实测可达
- [x] 2.3 写 `lessons/0003-light-and-circadian.html`（晨光、晚间光、褪黑素与生物钟）；验收：字数与可视化达标，SVG 无硬编码颜色，含至少一道检索练习
- [x] 2.4 写 `lessons/0004-caffeine-alcohol-nicotine.html`（咖啡因半衰期、酒精与尼古丁对睡眠结构的影响）；验收：字数与可视化达标，不出现药物或补剂剂量方案，外部链接实测可达

## 3. 环境、行为与测量（第 5–6 讲）

- [x] 3.1 写 `lessons/0005-sleep-environment.html`（温度、噪声、光线、床与入睡条件）；验收：字数与可视化达标，建议均为可执行行为而非产品推荐
- [x] 3.2 写 `lessons/0006-sleep-tracking.html`（手环、睡眠分期、趋势与真正有用的指标）；验收：字数与可视化达标，明确消费级设备不能诊断，含设备选择判据

## 4. 失眠、CBT-I 与节律（第 7–9 讲）

- [x] 4.1 写 `lessons/0007-insomnia-mechanism.html`（3P 模型、过度觉醒与维持因素）；验收：字数与可视化达标，区分短期失眠与慢性失眠，含就医信号
- [x] 4.2 写 `lessons/0008-cbti-core-methods.html`（刺激控制、睡眠限制、认知干预与实施顺序）；验收：字数与可视化达标，给出可执行步骤与停止条件，声明不替代专业 CBT-I
- [x] 4.3 写 `lessons/0009-circadian-problems.html`（晚睡型、轮班、跨时区与安全风险）；验收：字数与可视化达标，含轮班驾驶/操作机械风险提示与求助路径

## 5. 疾病边界、共病与个人方案（第 10–12 讲）

- [x] 5.1 写 `lessons/0010-sleep-apnea-red-flags.html`（打鼾、憋醒、日间嗜睡、血压难控与就医路径）；验收：字数与可视化达标，明确课程不能诊断睡眠呼吸暂停，列出至少 5 条红旗
- [x] 5.2 写 `lessons/0011-sleep-health-bidirectional.html`（睡眠与情绪、代谢、免疫的双向关系）；验收：字数与可视化达标，回链心理学两讲，不重复情绪调节练习
- [x] 5.3 写 `lessons/0012-personal-sleep-plan.html`（基线记录、单一变量实验、两周复盘与求助决策链）；验收：字数与可视化达标，含可直接照做的两周方案模板与停止条件

## 6. 速查与学习记录

- [x] 6.1 写 `reference/0001-sleep-hygiene-evidence.html`（常见睡眠卫生建议的证据分级与适用边界）；验收：内容契约校验通过，与正文结论一致，至少一张内联 SVG
- [x] 6.2 写 `reference/0002-cbti-worksheet.html`（睡眠日记、刺激控制、睡眠限制与复盘工作表）；验收：内容契约校验通过，与第 8、12 讲互链
- [x] 6.3 写 `learning-records/0001-course-baseline.md`（课程基线、关键结论与待核查问题）；验收：含日期、主题、结论与后续核查项

## 7. 分类登记与集成验收

- [x] 7.1 更新 `courses/categories.json`：在「身体与健康」分组追加 `sleep-health`，新增 3 个 tags 与不超过 30 字的 summary；验收：JSON 解析通过，`node --test tests/catalog.test.mjs` 通过，首页分组包含该课程
- [x] 7.2 逐条复核 12 讲与 `RESOURCES.md` 的外部链接，记录可达性并替换失效项；验收：无 4xx/5xx、连接失败或反爬挑战页，核查结果已写入 `RESOURCES.md`
- [x] 7.3 全量内容检查：12 讲字数均在 2500–4000 字，每讲至少 1 个 SVG 与 1 个表格/结构化块，至少 1 讲有 3 个可视化块；验收：统计脚本输出全部通过，`node scripts/migrate-lesson.mjs --check --course sleep-health` 退出码 0
- [x] 7.4 回归与双模式验证：运行 `node --test`、`node scripts/export.mjs`，并本地启动服务检查课程详情、逐讲打开与静态导出；验收：测试全绿，导出成功，服务器模式与静态模式均能列出并打开 `sleep-health`
- [x] 7.5 内容边界复核：确认第 1、2、11 讲只回链心理学两讲而不重复其认知表现、情绪调节与方法清单；验收：抽查三讲无整段重复，相对链接目标存在

## Workflow follow-up

- 完成 review 后运行 `openspec validate add-sleep-health-course --strict`，通过后再归档变更。
- 交付期内不 push；等用户确认后随 `main` push 发布 Pages。
