# Tasks

## 1. 课程骨架与素材基线

- [x] 1.1 用 `teach` 技能在 `courses/skincare/` 生成 `MISSION.md`（Why / Success looks like / Constraints / Out of scope），验证四个部分齐全且 Constraints 含「教育信息，非皮肤科诊断」与「不给处方药剂量」
- [x] 1.2 确认新课程走现行 `lc-` 片段契约：清理不参与渲染的样式文件、建好 `lessons/reference/learning-records` 目录，并用 `validateLessonFragment` 校验任一既有课程作为基线（退出码 0）
- [x] 1.3 建 `RESOURCES.md` 骨架（列：来源名称、URL、来源类型、用途、实测日期与结果），验证至少预填 5 条即将在正文引用的来源（已实测 14 条 AAD/NHS 页面，均 200）

## 2. 基础护理讲次（1–4）

- [x] 2.1 写第 1 讲「皮肤结构与屏障」（0001），验证正文 2500–4000 字、四段结构齐全、含 ≥1 个使用 `currentColor`/CSS 变量的内联 SVG
- [x] 2.2 写第 2 讲「清洁与表面活性剂」（0002），验证字数与四段结构达标，且给出洗脸频率与肤质匹配的可执行判据
- [x] 2.3 写第 3 讲「保湿与屏障修护」（0003），验证字数与四段结构达标，且区分 humectant/emollient/occlusive 并给出选型判据
- [x] 2.4 写第 4 讲「防晒与光老化」（0004），验证字数与四段结构达标，且讲清 SPF/PA 含义、用量与补涂，不出现品牌或购买链接

## 3. 功效成分与问题皮肤（5–9）

- [x] 3.1 写第 5 讲「功效成分 I：维A类/维C/烟酰胺」（0005），验证每条成分结论标注证据层级，且不出现处方维A酸的浓度/疗程
- [x] 3.2 写第 6 讲「功效成分 II：酸类与美白」（0006），验证给出至少 3 组成分冲突/叠加规则，并标注证据层级
- [x] 3.3 写第 7 讲「痤疮」（0007），验证含至少 4 条就医信号，且明确中重度痤疮需就诊而非自行叠加产品
- [x] 3.4 写第 8 讲「敏感与炎症性皮肤病」（0008），验证覆盖玫瑰痤疮、湿疹、接触性皮炎的识别要点，含至少 4 条就医信号
- [x] 3.5 写第 9 讲「色素与光老化」（0009），验证区分色斑类型与对应处理边界，医美部分只讲适应证与风险、不讲操作细节

## 4. 选品证据、速查与学习记录

- [x] 4.1 写第 10 讲「选品证据与就医边界」（0010），验证给出成分表阅读方法与营销话术识读判据，全课 10 讲编号连续无缺号
- [x] 4.2 写 `reference/0001-active-ingredients.html` 活性成分机制与冲突表，验证覆盖 10 讲提到的全部活性成分，且无品牌名
- [x] 4.3 写 `reference/0002-seek-care.html` 就医信号与停用清单，验证每类问题至少 4 条信号，且单页可在手机上完整浏览
- [x] 4.4 在 `learning-records/` 记录课程计划与实际交付（讲次、字数、来源条数），验证记录与 `lessons/` 实际文件一致

## 5. 收录与验收

- [x] 5.1 在 `courses/categories.json` 的「身体与健康」组登记 `skincare`，并在 `courses` 映射补 `tags`（3–4 个中文短词）与 ≤30 字 `summary`，验证 JSON 可被 `node -e "JSON.parse(...)"` 解析
- [x] 5.2 启动 `node server.mjs`，验证首页「身体与健康」出现皮肤护理课程、课程页可打开、`/api/courses/skincare` 返回 `group`/`tags`/`summary`
- [x] 5.3 运行 `node scripts/export.mjs`，验证 `dist/` 生成成功且包含该课程的讲次与 `files/skincare/` 镜像
- [x] 5.4 运行 `node --test`，验证全量用例通过（基线 49 例，不因本变更增减）
- [x] 5.5 抽查第 4、7 讲与两份 reference：外部链接实测可达、证据标注非空、无品牌推荐与处方药剂量，验证结果写入 `RESOURCES.md` 实测列
- [x] 5.6 运行 `openspec validate add-skincare-course --strict`，验证无 error 与 warning

## Workflow follow-up

- 评审通过后归档该 change，并核对归档后的主 spec 与 `course-catalog` 未被意外改动。
