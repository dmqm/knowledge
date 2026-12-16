# Tasks

## 1. 准备与基线

- [x] 1.1 确认 `teach` 技能可用：用 `skill` 工具加载 `teach`；若注册表不可用，读取 `C:\Users\admin\.agents\skills\teach\SKILL.md` 并确认步骤可执行。验证：能完整拿到该技能的操作流程
- [x] 1.2 记录门户基线：在仓库根运行 `node --test`，确认全部用例通过；运行 `node server.mjs` 冒烟后停止。验证：测试退出码 0，首页可访问
- [x] 1.3 准备内容核验命令（讲数 / 单讲字数 / SVG 数量 / 外链清单），在现有课程上试跑。验证：统计结果与已知数据一致（如 `thinking-fast-and-slow` 为 14 讲）

## 2. 第一批：课程 1–2

- [x] 2.1 课程 1 MISSION：在 `courses/intimate-relationships-01-foundations/` 用 `teach` 建立 `MISSION.md`（Why / Success looks like / Constraints / Out of scope），主题为入门与共同语言。验证：四部分齐全，内容与 spec 的入门课范围一致
- [x] 2.2 课程 1 讲次：生成 10 讲，覆盖情感教育迷思、爱情三角、四种依恋类型、依恋可变性、关系阶段、中国式脚本；逐讲自检字数 2500–4000、≥1 内联 SVG、外链可达。验证：`lessons/` 下 10 个 HTML，自检全部通过
- [x] 2.3 课程 2：在 `courses/intimate-relationships-02-self/` 用 `teach` 建立 MISSION 并生成 11 讲，覆盖原生家庭、自我价值、需求、边界、情绪调节、触发点、独生子女 421、性别角色、自我分化。验证：`lessons/` 下 11 个 HTML，自检全部通过
- [x] 2.4 第一批验收：启动门户确认两门课出现在列表并可打开，每门抽查 2 讲通读。验证：页面正常、抽查无事实性错误与排版问题

## 3. 第二批：课程 3–4

- [x] 3.1 课程 3：在 `courses/intimate-relationships-03-dynamics/` 建立 MISSION 并生成 11 讲，覆盖健康判据、信任、尊重、PUA/煤气灯、冷暴力与强化控制、四骑士、权力、隐私、自我损耗、沉没成本、离开决策。验证：`lessons/` 下 11 个 HTML，自检全部通过
- [x] 3.2 课程 4：在 `courses/intimate-relationships-04-skills/` 建立 MISSION 并生成 15 讲，覆盖非暴力沟通、讲感受、倾听、冲突流程、修复、道歉与原谅、金钱、性、家务、期待管理、异地、伴侣家人、关系仪式、理性与感性整合、主动增进亲密（回应性、自我暴露、情感账户）。验证：`lessons/` 下 15 个 HTML，自检全部通过
- [x] 3.3 第二批验收：门户冒烟；抽查沟通、冲突与增进亲密讲次中的练习可操作性。验证：每讲至少一个可执行练习，抽查通过

## 4. 第三批：课程 5–6

- [x] 4.1 课程 5：在 `courses/intimate-relationships-05-marriage/` 建立 MISSION 并生成 11 讲，覆盖婚姻契约、彩礼、婚房、婚礼与两家人、家庭边界、催婚催生、生育、城市选择、婚前清单、财产法律、离婚冷静期；法规表述标注核实日期。验证：`lessons/` 下 11 个 HTML，抽查 3 处法规表述与现行《民法典》一致
- [x] 4.2 课程 6：在 `courses/intimate-relationships-06-long-term/` 建立 MISSION 并生成 13 讲，覆盖长期维护、伴侣之爱、倦怠与中年、育儿、出轨 2 讲、家暴、成瘾与求助、分手、离婚 2 讲、单身与再婚、关系体检。验证：`lessons/` 下 13 个 HTML，危机类讲次含专业求助渠道
- [x] 4.3 第三批验收：门户冒烟；抽查家暴、成瘾、离婚等敏感内容的措辞与求助指引。验证：无猎奇化表述，求助渠道可用

## 5. 集成与全量验收

- [x] 5.1 分类登记：在 `courses/categories.json` 新增「情感与关系」分组并登记 6 个课程 slug。验证：JSON 可解析，首页显示该分组且含 6 门课
- [x] 5.2 全量质量审计：对 71 讲运行讲数 / 字数 / SVG / 外链统计。验证：每讲 2500–4000 字、每讲至少 1 个 SVG、外链清单无失效链接
- [x] 5.3 中国国情覆盖核对：检索催婚、彩礼、婚房、双方家庭边界、城乡与代际差异、杀猪盘/PUA、离婚冷静期。验证：每项至少在一讲中被实质性讨论
- [x] 5.4 门户回归：运行 `node --test`、`node server.mjs` 冒烟、`node scripts/export.mjs`。验证：三条命令退出码均为 0

## Workflow follow-up

- 全部任务完成后运行 `openspec validate add-intimate-relationships-series --strict`，通过后执行 `openspec archive add-intimate-relationships-series` 归档 change。
- 提交 6 个课程目录与 `courses/categories.json`；push 后由 Pages CI 自动发布静态版。
