# Tasks

## 1. 骨架与分类登记（P0）

- [x] 1.1 创建 7 个课程目录 `courses/psychology-0N-<slug>/`，各写 `MISSION.md`（Why / Success looks like / Constraints / Out of scope + 讲次结构表），Constraints 固定含：研究来源与年份、复现争议与效应量标注、不做个案诊断、危机给大陆可用求助渠道；验收：7 份 MISSION 四个二级标题齐全，结构表讲次与 spec 一致
- [x] 1.2 每门课写 `RESOURCES.md`（按 RESOURCES-FORMAT，列出计划引用的来源与核实日期字段）；验收：7 份文件存在，每份至少 3 条来源条目
- [x] 1.3 更新 `courses/categories.json`：`groups` 加「心理学」（order 3.5、color mind、description ≤30 字），`series[]` 加 7 门按 01→07 顺序，`courses` 加 7 条 tags（2–4 个）与 summary（≤30 字）；验收：`node -e "JSON.parse(...)"` 解析通过，`node --test tests/catalog.test.mjs` 通过，本地启动后首页出现「心理学」分组

## 2. P1：psychology-01-foundations（10 讲）

- [x] 2.1 生成 `reference/0001-core-concepts.html`（核心概念表：感知/注意/记忆/条件反射/图式）；验收：含内联 SVG、无禁用标签
- [x] 2.2 生成 `reference/0002-study-planner.html`（基于证据的学习策略清单与排期模板）；验收：与 0010 讲互链
- [x] 2.3 用 `teach` 生成 `lessons/0001-psychology-as-science.html`（可证伪、效应量、复现危机、伪心理学识别）；验收：正文 2500–4000 字 + 内联 SVG（currentColor）+ 无 `<style>/<script>/style=/on*`
- [x] 2.4 用 `teach` 生成 `lessons/0002-perception-as-prediction.html`（自上而下加工与预测加工入门）
- [x] 2.5 用 `teach` 生成 `lessons/0003-attention-and-blindness.html`（选择性注意、非注意盲视、变化盲视）
- [x] 2.6 用 `teach` 生成 `lessons/0004-memory-encoding-storage-retrieval.html`（编码特异性、提取练习）
- [x] 2.7 用 `teach` 生成 `lessons/0005-memory-reconstruction-forgetting.html`（重构记忆、目击者证据、遗忘曲线）
- [x] 2.8 用 `teach` 生成 `lessons/0006-classical-operant-conditioning.html`（经典与操作性条件反射、强化程式）
- [x] 2.9 用 `teach` 生成 `lessons/0007-concepts-schemas-problem-solving.html`（概念、图式、功能固着、问题表征）
- [x] 2.10 用 `teach` 生成 `lessons/0008-judgment-heuristics-biases.html`（启发式与偏误的机制与实验来源，回链 `thinking-fast-and-slow`，不重复其决策清单）
- [x] 2.11 用 `teach` 生成 `lessons/0009-consciousness-sleep-cognition.html`（昼夜节律、睡眠分期与认知表现）
- [x] 2.12 用 `teach` 生成 `lessons/0010-evidence-based-study-strategies.html`（间隔重复、提取练习、交错练习、回链 reference 0002）
- [x] 2.13 课程验收：讲数 10、每讲字数/禁用标签/外链核实通过，`node --test` 与 `node scripts/export.mjs` 通过

## 3. P2：psychology-03-emotion-regulation（11 讲）

- [x] 3.1 生成 `reference/0001-emotion-regulation-menu.html`（调节策略对照表：重评/抑制/正念/行为激活）
- [x] 3.2 用 `teach` 生成 `lessons/0001-emotion-appraisal.html`（评价理论与情绪成分）
- [x] 3.3 用 `teach` 生成 `lessons/0002-emotion-functions.html`（情绪的功能与分类，避免正负二分）
- [x] 3.4 用 `teach` 生成 `lessons/0003-stress-hpa-axis.html`（应激反应、HPA 轴、慢性压力）
- [x] 3.5 用 `teach` 生成 `lessons/0004-anxiety-mechanism.html`（威胁检测、回避与安全行为）
- [x] 3.6 用 `teach` 生成 `lessons/0005-depression-mechanism.html`（心理与生物机制，明确非诊断）
- [x] 3.7 用 `teach` 生成 `lessons/0006-cbt-cognitive-triangle.html`（认知三角、行为激活、证据边界）
- [x] 3.8 用 `teach` 生成 `lessons/0007-reappraisal-vs-suppression.html`（Gross 模型与策略效果）
- [x] 3.9 用 `teach` 生成 `lessons/0008-mindfulness-acceptance-evidence.html`（正念与接纳，标注证据等级与局限）
- [x] 3.10 用 `teach` 生成 `lessons/0009-sleep-exercise-emotion.html`（睡眠、运动与情绪的因果证据）
- [x] 3.11 用 `teach` 生成 `lessons/0010-self-help-plan.html`（自助方案设计与复盘模板）
- [x] 3.12 用 `teach` 生成 `lessons/0011-crisis-recognition-help-seeking.html`（危机识别、求助时机、热线与就医路径）
- [x] 3.13 课程验收：讲数 11、每讲过渡自然且与 06 临床课边界不重叠，全部检查通过

## 4. P3：psychology-02-social-influence（10 讲）

- [x] 4.1 生成 `reference/0001-influence-principles.html`（影响力原则与对应防御清单）
- [x] 4.2 用 `teach` 生成 `lessons/0001-social-psychology-and-situation.html`（情境力量、经典实验与复现争议）
- [x] 4.3 用 `teach` 生成 `lessons/0002-conformity-obedience.html`（规范性/信息性影响、服从的边界条件）
- [x] 4.4 用 `teach` 生成 `lessons/0003-persuasion-paths.html`（中枢/边缘路径与说服要素）
- [x] 4.5 用 `teach` 生成 `lessons/0004-influence-principles.html`（互惠、承诺一致、社会证明、稀缺）
- [x] 4.6 用 `teach` 生成 `lessons/0005-social-identity-groups.html`（社会认同、内群体偏好、去个体化）
- [x] 4.7 用 `teach` 生成 `lessons/0006-prejudice-stereotypes.html`（偏见形成、维持与干预证据）
- [x] 4.8 用 `teach` 生成 `lessons/0007-attribution-biases.html`（基本归因错误、自利偏差、归因的文化差异）
- [x] 4.9 用 `teach` 生成 `lessons/0008-cognitive-dissonance.html`（认知失调与态度改变）
- [x] 4.10 用 `teach` 生成 `lessons/0009-bystander-prosocial-aggression.html`（旁观者效应、亲社会与攻击）
- [x] 4.11 用 `teach` 生成 `lessons/0010-persuasion-in-marketing-and-identifying-manipulation.html`（营销与舆情案例、识别操纵）
- [x] 4.12 课程验收：讲数 10，实验类讲次均标注复现状态，全部检查通过

## 5. P4：psychology-07-habits（10 讲）

- [x] 5.1 生成 `reference/0001-behavior-change-worksheet.html`（30 天方案工作表：线索/替代行为/环境/复发预案）
- [x] 5.2 用 `teach` 生成 `lessons/0001-habit-loop.html`（线索-惯常-奖赏回路与神经机制）
- [x] 5.3 用 `teach` 生成 `lessons/0002-cues-context.html`（情境提示、习惯与目标的关系）
- [x] 5.4 用 `teach` 生成 `lessons/0003-behavior-change-models.html`（Fogg、COM-B、阶段模型的适用边界）
- [x] 5.5 用 `teach` 生成 `lessons/0004-procrastination-emotion.html`（拖延作为情绪调节问题）
- [x] 5.6 用 `teach` 生成 `lessons/0005-phone-shortvideo-mechanism.html`（可变比率强化、无限滚动与注意力设计）
- [x] 5.7 用 `teach` 生成 `lessons/0006-addiction-bio-psych.html`（物质与行为成瘾的生物学与心理机制）
- [x] 5.8 用 `teach` 生成 `lessons/0007-self-control-evidence.html`（意志力损耗争议与替代解释）
- [x] 5.9 用 `teach` 生成 `lessons/0008-environment-design.html`（环境设计与摩擦成本）
- [x] 5.10 用 `teach` 生成 `lessons/0009-lapse-relapse.html`（失误、复发与坚持策略）
- [x] 5.11 用 `teach` 生成 `lessons/0010-30-day-plan.html`（个人方案设计与复盘，回链 reference 0001）
- [x] 5.12 课程验收：讲数 10，成瘾讲次含求助指引，全部检查通过

## 6. P5：psychology-05-development（10 讲）

- [x] 6.1 生成 `reference/0001-development-milestones.html`（毕生发展阶段与关键任务表）
- [x] 6.2 用 `teach` 生成 `lessons/0001-development-methods-nature-nurture.html`（横断/纵向、双生子研究、先天后天）
- [x] 6.3 用 `teach` 生成 `lessons/0002-infancy-attachment-temperament.html`（依恋类型与气质交互，伴侣依恋回链亲密关系 01）
- [x] 6.4 用 `teach` 生成 `lessons/0003-piaget-vygotsky.html`（认知发展阶段与最近发展区）
- [x] 6.5 用 `teach` 生成 `lessons/0004-language-development.html`（语言习得机制与关键期争议）
- [x] 6.6 用 `teach` 生成 `lessons/0005-school-age-executive-function-peers.html`（执行功能、同伴关系与学业）
- [x] 6.7 用 `teach` 生成 `lessons/0006-adolescent-brain-risk.html`（青春期大脑发育与风险行为）
- [x] 6.8 用 `teach` 生成 `lessons/0007-early-adulthood-intimacy-career.html`（成年早期任务与埃里克森框架的局限）
- [x] 6.9 用 `teach` 生成 `lessons/0008-midlife-generativity.html`（中年生成性与中年危机再审视）
- [x] 6.10 用 `teach` 生成 `lessons/0009-aging-cognition-socioemotional.html`（认知老化、社会情绪选择理论）
- [x] 6.11 用 `teach` 生成 `lessons/0010-lifespan-view-of-self.html`（用毕生视角理解自己、孩子与父母）
- [x] 6.12 课程验收：讲数 10，依恋讲不重复亲密关系系列内容，全部检查通过

## 7. P6：psychology-06-clinical（11 讲）

- [x] 7.1 生成 `reference/0001-disorders-and-help.html`（症状谱系速查 + 求助路径，明确非诊断）
- [x] 7.2 生成 `reference/0002-therapy-comparison.html`（CBT/精神动力学/ACT/DBT 机制与证据对照）
- [x] 7.3 用 `teach` 生成 `lessons/0001-abnormality-diagnosis-stigma.html`（诊断标准、边界与污名）
- [x] 7.4 用 `teach` 生成 `lessons/0002-anxiety-disorders.html`（GAD、惊恐、社交焦虑、特定恐惧）
- [x] 7.5 用 `teach` 生成 `lessons/0003-ocd-related.html`（强迫症与相关障碍）
- [x] 7.6 用 `teach` 生成 `lessons/0004-depression-bipolar.html`（抑郁障碍与双相，区分单双相）
- [x] 7.7 用 `teach` 生成 `lessons/0005-trauma-ptsd.html`（创伤反应与 PTSD）
- [x] 7.8 用 `teach` 生成 `lessons/0006-schizophrenia-spectrum.html`（精神分裂症谱系与常见误解）
- [x] 7.9 用 `teach` 生成 `lessons/0007-eating-somatic-symptoms.html`（进食障碍与躯体症状障碍）
- [x] 7.10 用 `teach` 生成 `lessons/0008-therapies-cbt-psychodynamic-act-dbt.html`（疗法机制与证据，回链 reference 0002）
- [x] 7.11 用 `teach` 生成 `lessons/0009-medication-role-misconceptions.html`（药物治疗角色与误解）
- [x] 7.12 用 `teach` 生成 `lessons/0010-choosing-therapist.html`（资质、设置、费用、红线与如何更换）
- [x] 7.13 用 `teach` 生成 `lessons/0011-crisis-resources.html`（危机识别、中国大陆可用求助渠道）
- [x] 7.14 课程验收：讲数 11，每讲含「求助资源」或「不替代专业干预」表述，全文无自我诊断表述，全部检查通过

## 8. P7：psychology-04-personality（9 讲）

- [x] 8.1 生成 `reference/0001-big-five-reference.html`（大五维度与行为样例，不做类型化标签）
- [x] 8.2 用 `teach` 生成 `lessons/0001-traits-vs-situations.html`（特质与情境之争、人-情境交互）
- [x] 8.3 用 `teach` 生成 `lessons/0002-big-five.html`（五维度定义与测量）
- [x] 8.4 用 `teach` 生成 `lessons/0003-personality-stability-change.html`（稳定性、年龄趋势与可塑性）
- [x] 8.5 用 `teach` 生成 `lessons/0004-personality-assessment-validity.html`（信度效度、MBTI 争议、巴纳姆效应）
- [x] 8.6 用 `teach` 生成 `lessons/0005-motivation-self-determination.html`（内在/外在动机、自我决定论）
- [x] 8.7 用 `teach` 生成 `lessons/0006-goals-self-control.html`（目标设定与自控研究，标注争议）
- [x] 8.8 用 `teach` 生成 `lessons/0007-intelligence-general-ability.html`（g 因素、遗传与环境、测验争议）
- [x] 8.9 用 `teach` 生成 `lessons/0008-personality-outcomes.html`（人格与工作、关系、健康的结果关联及效应量）
- [x] 8.10 用 `teach` 生成 `lessons/0009-big-five-in-practice.html`（自我理解与团队协作的用法，禁止贴标签）
- [x] 8.11 课程验收：讲数 9，测评类讲次标注效度与误用风险，全部检查通过

## 9. 集成验收

- [x] 9.1 全量校验讲数与字数：脚本统计 71 个 lesson 正文长度均在 2500–4000 字，编号连续无空号
- [x] 9.2 合规检索：71 讲均无 `<style>`、`<script>`、`style=`、`on*`，SVG 用 `currentColor`；06 与 03 的危机讲次含求助渠道
- [x] 9.3 外链核实：全部外部 URL 以 `Invoke-WebRequest -Method Head` 抽查可达，结果记入各课 `RESOURCES.md`
- [x] 9.4 门户行为：本地启动后「心理学」分组显示 7 门课，`GET /api/courses` 返回系列序号与 prev/next 正确，`related` 无幽灵课程
- [x] 9.5 回归：`node --test` 用例数不少于 112 且全绿，`node scripts/export.mjs` 成功，`git status` 只含预期文件（7 个课程目录 + `categories.json` + 本 change 目录）
- [x] 9.6 内容边界复核：01 与 `thinking-fast-and-slow`、05 与亲密关系系列、03/06/07 相互之间无整讲重复，交叉处有回链

## Workflow follow-up

- 交付期内不 push：等用户确认后随 `main` push 发布 Pages。
- 归档 change 前跑 `openspec validate add-psychology-series --strict`。
