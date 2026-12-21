# mao-selected-works-curriculum Specification

## Purpose

定义门户中《〈毛泽东选集〉1–5 卷精读》五门分卷课程（`mao-selected-works-01` 至 `mao-selected-works-05`，共 57 讲）的构成、五卷覆盖与版本口径、讲义结构与可视化、来源核验与批判性阅读，以及它们在 `courses/categories.json` 中归入中图法 A 类分组 `a-marxism-mao` 并由系列「《毛泽东选集》五卷精读」按 01→05 串联的登记方式，使课程能被现有目录、阅读器、审计与静态导出直接收录而不改变既有系统语义。

## Requirements

### Requirement: 课程结构与中图法 A 类登记

课程系列 SHALL 由五门分卷课程 `mao-selected-works-01`、`mao-selected-works-02`、`mao-selected-works-03`、`mao-selected-works-04`、`mao-selected-works-05` 组成，分别对应《毛泽东选集》第一至第五卷，讲数依次为 11、11、11、12、12（共 57 讲）；每门课程 SHALL 拥有 `MISSION.md`、连续编号的 `lessons/*.html`、2 份 `reference/*.html`、至少 1 篇 `learning-records/*.md`、`RESOURCES.md`、`NOTES.md` 与唯一 `cover.svg`，并 SHALL 恰好登记在 `courses/categories.json` 的新分组 `a-marxism-mao` 一次；`series[]` SHALL 以「《毛泽东选集》五卷精读」按 01→05 顺序串联；每门课 SHALL 提供 2–4 个短标签（每个 ≤8 字）与不超过 30 字的 summary。

#### Scenario: 目录与结构一致

- **WHEN** 校验 `courses/mao-selected-works-01` 至 `-05` 的目录与讲次编号
- **THEN** 五门课均具备 `MISSION.md`、`NOTES.md`、`RESOURCES.md`、2 份参考页、至少 1 篇学习记录、唯一封面与连续编号讲义（11/11/11/12/12 讲），旧的单门 `courses/mao-selected-works/` 不再存在

#### Scenario: 目录登记通过标准审计

- **WHEN** 运行 `node scripts/audit-standard.mjs`
- **THEN** 五门课在 `a-marxism-mao` 分组中按 01→05 顺序各出现一次，`series[]` 顺序正确，`tags`、`summary` 与分组字段全部通过校验

#### Scenario: 既有课程与测试不受影响

- **WHEN** 合并前后运行 `node --test`
- **THEN** 既有测试全部通过，通过用例数不减少

### Requirement: 五卷覆盖与版本口径

五门分卷课程 SHALL 按人民出版社通行版本逐卷覆盖《毛泽东选集》1–5 卷：第一至第四卷（1991 年第 2 版，第一版 1951–1960 年陆续出版）与第五卷（1977 年 4 月出版，收录 1949 年 9 月至 1957 年著作，1991 年第二版不再收录）；每卷课程 SHALL 覆盖本卷全部篇目的主题脉络或核心篇目（第一卷 18 篇、第二卷 40 篇、第三卷 31 篇另附《关于若干历史问题的决议》、第四卷 70 篇、第五卷 70 篇），篇名、写作时间、卷次与篇数 MUST 与已核验的公开目录一致，MUST NOT 编造原文引语、页码或未核实的统计；第五卷课程 SHALL 明确出版背景与资料边界。

#### Scenario: 卷次与篇目准确

- **WHEN** 抽查任一分卷课程引用的篇名、写作时间、卷次与篇数
- **THEN** 与共产党员网第一至第四卷目录页、山东科技党建第五卷目录页或中央党史和文献研究院公开文章一致，无张冠李戴

#### Scenario: 版本差异被明确指出

- **WHEN** 审阅第五卷课程或任一卷的导读讲
- **THEN** 明确说明第五卷 1977 年出版、收录 1949–1957 年著作、1991 年第二版不再收录，不把五卷当作同一版次的连续出版物

### Requirement: 讲义契约、字数与可视化

每讲讲义 SHALL 为 `<!-- lc-lesson v1 -->` 语义片段，正文 2500–4000 字（`lib/scan.mjs` 的 `countUnits` 口径），SHALL 包含至少 2 个可视化块且至少 1 张手绘内联 SVG、至少 1 个带表头的表格、至少 1 个 `<details>` 自测与 1 个主源链接；SVG MUST 使用 `viewBox`、`role="img"`、可访问名称、不写死颜色且字号 ≥10；`figure` MUST 有 `figcaption`；禁止 `div`/`span`、行内样式、脚本与白名单外元素。

#### Scenario: 单讲契约与字数达标

- **WHEN** 运行 `node scripts/audit-standard.mjs` 与 `validateLessonFragment`
- **THEN** 57 讲全部通过内容契约且字数都在 2500–4000 之间

#### Scenario: 可视化与自测达标

- **WHEN** 运行 `node scripts/audit-visuals.mjs`
- **THEN** 五门课均无缺口、无问题；每讲至少 1 张手绘 SVG 与 1 个带表头表格，覆盖率 100%

### Requirement: 来源核验与批判性阅读

`RESOURCES.md` SHALL 列出课程使用的可信来源并标注实测可达状态，课程外部链接 MUST 来自已实测返回 200 的页面（共产党员网分卷页、中央党史和文献研究院文章、共产党员网原文页等），MUST NOT 凭记忆编造 URL；讲解 SHALL 区分历史语境、原著论点与后世解读，不把历史文本简化为口号，并在方法论与实际应用之间给出清晰的迁移边界。

#### Scenario: 外部链接可核验

- **WHEN** 检查五门课程中出现的每个外部 URL
- **THEN** 它出现在对应课程的 `RESOURCES.md` 中，且在 2026-12-21/22 实测可达（HTTP 200）

#### Scenario: 批判性阅读要求

- **WHEN** 审阅各卷导读、第五卷相关讲次与收尾讲
- **THEN** 内容包含版本/出版背景说明、历史语境与当代迁移的边界，并给出可执行的阅读与笔记方法，而非结论式口号

### Requirement: 门户与静态导出兼容

五门分卷课程 SHALL 被现有扫描器识别并按 `a-marxism-mao` 分组与系列顺序展示，讲义、参考页与封面 MUST 同时兼容本地服务器与 `scripts/export.mjs` 生成的静态站；新增内容 MUST NOT 要求修改 `server.mjs`、`lib/*`、`public/*` 或 `tests/*` 的既有行为（仅允许更新封面审计测试中的真实课程计数）。

#### Scenario: 静态导出成功

- **WHEN** 运行 `node scripts/export.mjs`
- **THEN** 退出码为 0，产出包含五门课的全部讲义、参考页与封面资源，且 `api/courses.json` 中五门课归属 `a-marxism-mao`、系列顺序为 01→05

#### Scenario: 审计与静态导出通过

- **WHEN** 运行 `npm run audit` 与 `node --test`
- **THEN** 课程标准审计、图表审计、封面审计与全量测试均通过
