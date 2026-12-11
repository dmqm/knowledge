# 宠物课工作笔记（NOTES.md）

**格式基线（2026-12-11 确认）：本课程采用「现有 teach 讲义格式」产出，即自包含 HTML 文件 + `../assets/style.css` 共享样式 + 可选内联 SVG，不采用 `reflow-reader` 计划的「内容与版式分离」新格式。** 理由有三条：一、`openspec/changes/reflow-reader/` 目前只有 proposal / design / tasks，`tasks.md` 全部未勾选，仓库里还没有 `lib/content-contract.mjs`，也没有任何 `lc-lesson v1` 标记的讲义；新格式的判定器、净化器、迁移脚本都尚未存在。二、`teach` 技能（`C:\Users\admin\.agents\skills\teach\`）当前约定的就是「自包含 HTML 讲义」，本课程按技能现状产出才能被门户直接扫描、被静态导出直接复制。三、`proposal.md` 已写明：新格式若先落地则按新格式，否则按现有格式产出并纳入 `reflow-reader` 的存量迁移批次。因此本课是**存量课程**，等 `reflow-reader` 落地后与其余 20 门课同批迁移；迁移责任不在本课程。

## 术语约定

讲义与 `reference/0001-glossary.html` 保持同一套用词，首次出现时中英并列，之后只用中文：

| 中文 | 英文 / 缩写 | 说明 |
| --- | --- | --- |
| 体况评分 | body condition score, BCS | 一律用 9 分制，写「BCS 5/9」 |
| 胃扩张-扭转 | gastric dilatation-volvulus, GDV | 不写「胃扭转」单指，避免与单纯的扩张混淆 |
| 猫下泌尿道综合征 | feline lower urinary tract disease, FLUTD | 尿闭是其中的急症表现，单独说明 |
| 甲亢 | hyperthyroidism | 猫的甲状腺功能亢进 |
| 正向强化 | positive reinforcement | 加一个刺激使行为增加；不写作「正向训练」以外的泛称 |
| 负向惩罚 | negative punishment | 撤走一个刺激使行为减少；与「负强化」严格区分 |
| 社会化窗口 | socialization period | 幼犬约 3–12 周龄；部分文献上限延到 16 周，写区间 |
| 五域模型 | Five Domains model | 营养、环境、健康、行为互动、心理状态五个域 |
| 环境丰容 | environmental enrichment | 让环境提供物种典型行为的出口 |

## 写作规格指针

- 单讲写作规格：`courses/pets/.LESSON-SPEC.md`（结构、字数、SVG、零 JS、医疗安全边界都在里面）。
- 已核实外链与证据层级：`courses/pets/RESOURCES.md`，每条注明讲次、核实日期、证据层级。
- 12 讲结构与分批边界：`courses/pets/learning-records/0001-course-plan.md`。

## 其他约定

- 所有医疗内容只作教育信息，涉及疾病、用药、急诊一律写「请就医 / 联系兽医」，不给处方药剂量。
- 争议项（生骨肉、无谷粮、绝育时点、惩罚式训练）并列立场，不单边下结论。
- 页面不引入 JS，测验用原生 `<details>`；SVG 不写死颜色，只用 style.css 已有 class。
- 本课面向中文读者，法规部分以中国《动物防疫法》为基线，同时说明各地细则不同；成本口径优先引用有年份、有货币单位的公开测算（PDSA 2024 年英镑口径），并明确换算与时效限制。
