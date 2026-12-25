# Proposal

## Why

用户要系统、深入地学习 AI 小说写作，但门户现有 21 门课没有覆盖「用 AI 写小说」这一实践领域。网络上的相关材料大多停留在工具评测、零散提示词或「一键生成小说」的营销话术，缺少一条从构思、大纲、成稿到改稿的完整流水线，也没有讲清模型的失败模式、一致性问题与创作主权。需要一门实战导向的课程，把小说手艺与 AI 协作流程组织成可跟做、可复用、可自检的工作流。

## What Changes

- 新增课程 `courses/ai-novel-writing/`，按 `teach` 规范产出 `MISSION.md`、12 讲 `lessons/*.html`、`reference/*.html`、`RESOURCES.md`、`learning-records/*.md`。
- 12 讲按实战流水线组织：模型能力边界与失败模式 → 故事构件 → 设定圣经 → 构思与选题 → 大纲工程 → 人物与对话 → 场景写作 → 文风控制 → 长文连续性与一致性 → 分层改稿 → 工具链与自动化 → 伦理、版权与创作主权。
- 每讲 2500–4000 字、至少一张内联 SVG、四段式（机制 / 证据 / 决策链 / 常见误区），并附可直接复制的提示词模板或自检清单，让学习者能对真实项目逐步跟做。
- 产出一份「提示词与流程速查卡」与一份「改稿检查清单」作为 `reference/`，覆盖全流程复用。
- `courses/categories.json` 新增分组「写作与创作」并登记 `ai-novel-writing`（省略 `color`，回退中性色）。
- **BREAKING**：无。
- 不改 `server.mjs`、`lib/`、`public/`、`scripts/`，不改既有课程；不新增依赖或构建步骤。

## Capabilities

### New Capabilities

- `ai-novel-writing-curriculum`: 定义 AI 小说写作课的 12 讲结构、每讲可跟做的实战交付物（提示词模板与自检清单）、证据与来源纪律、AI 写作的能力边界与创作伦理约束，以及门户收录与章节导航要求。

### Modified Capabilities

无。新增分组与课程登记不改变 `course-catalog` 的任何既有要求；课程结构由本 change 的 curriculum spec 承载。

## Impact

- 新增 `courses/ai-novel-writing/MISSION.md`、`lessons/0001–0012-*.html`、`reference/*.html`、`RESOURCES.md`、`learning-records/*.md`
- 修改 `courses/categories.json`：新增「写作与创作」分组并登记课程（`color` 省略，走中性色回退）
- 无代码 / 前端 / 构建变化；内容由 `teach` 技能生成，验收依赖 `node --test` 与 `node scripts/export.mjs`
- 与在途 `reflow-reader` 的关系：本课按当前 `teach` 旧格式（自包含 HTML）产出，待其批量迁移时一并纳入；不代做格式迁移
