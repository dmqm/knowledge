# Tasks

## 1. 目录登记与课程骨架

- [x] 1.1 修改 `courses/categories.json`：新增 `a-marxism-mao` 分组（中图法 A 类、说明 ≤30 字、`color: "mind"`、`order: 0`）并把 `mao-selected-works` 登记进去；`courses{}` 增加 `tags` 与 `summary`。验证：`node scripts/audit-standard.mjs --json` 中目录类问题清零
- [x] 1.2 新建 `courses/mao-selected-works/` 的 `MISSION.md`、`NOTES.md`、`RESOURCES.md`、`learning-records/0001-workspace-setup.md` 与唯一 `cover.svg`。验证：`node scripts/audit-covers.mjs --course mao-selected-works` 通过且封面哈希不与现有课程重复

## 2. 总览与第一卷（0001–0003）

- [x] 2.1 `0001-overview-five-volumes.html`：五卷版本源流、时间线、四层读法与课程路线。验证：契约校验通过、字数 2500–4000、含手绘 SVG 与表格
- [x] 2.2 `0002-volume1-class-and-red-base.html`：阶级分析、农民运动、红色政权与武装割据。验证：篇名/时间与 12371 第一卷目录一致，契约与字数达标
- [x] 2.3 `0003-volume1-practice-and-contradiction.html`：《实践论》《矛盾论》《反对本本主义》与战略问题。验证：契约与字数达标，含机制图

## 3. 第二、三卷（0004–0007）

- [x] 3.1 `0004-volume2-united-front-and-protracted-war.html`：统一战线、持久战、游击战与党的建设。验证：契约与字数达标
- [x] 3.2 `0005-volume2-new-democracy.html`：新民主主义理论。验证：契约与字数达标
- [x] 3.3 `0006-volume3-rectification-and-leadership.html`：整风、文风与领导方法。验证：契约与字数达标
- [x] 3.4 `0007-volume3-mass-line-and-culture.html`：延安文艺座谈会、为人民服务、论联合政府。验证：契约与字数达标

## 4. 第四、五卷与收尾（0008–0012）

- [x] 4.1 `0008-volume4-strategy-and-land-reform.html`：解放战争战略、十大军事原则与土地改革。验证：契约与字数达标
- [x] 4.2 `0009-volume4-party-methods-and-prc.html`：党委会工作方法、七届二中全会与人民民主专政。验证：契约与字数达标
- [x] 4.3 `0010-volume5-early-prc-and-transition.html`：建国初期、抗美援朝、一化三改与宪法。验证：明确第五卷版本背景，契约与字数达标
- [x] 4.4 `0011-volume5-ten-relationships-and-contradictions.html`：《论十大关系》与两类矛盾学说。验证：契约与字数达标
- [x] 4.5 `0012-method-and-reading-guide.html`：贯穿五卷的方法论、批判性阅读与阅读路线。验证：契约与字数达标

## 5. 速查与验收

- [x] 5.1 三份速查：`reference/0001-glossary.html`、`reference/0002-five-volumes-map.html`、`reference/0003-reading-guide.html`；`learning-records/0002-course-built.md` 记录建成基线。验证：契约校验通过，参考页无断链
- [x] 5.2 全量 `npm run audit` 退出码 0；`node --test` 全绿；`node scripts/export.mjs` 成功，`api/courses.json` 中 `mao-selected-works` 归属 `a-marxism-mao`
- [x] 5.3 外链核对：课程所有外部 URL 都在 `RESOURCES.md` 登记且 2026-12-21 实测 200；抽查篇名/时间与已核验目录一致

## Workflow follow-up

- 归档 change：`openspec archive add-mao-selected-works-course`，随后提交并推送由 Pages workflow 发布。
