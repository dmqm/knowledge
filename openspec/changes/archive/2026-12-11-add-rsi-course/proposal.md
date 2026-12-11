# Proposal

## Why

用户持续关注 RSI（Recursive Self-Improvement，递归自我改进），已产出一份 9052 字、63 个来源逐条实测的调研 memo（`C:\Users\admin\AppData\Local\Temp\opencode\rsi-research\memo.md`），结论是这一主题足以支撑「整本书深度」的课程。knowledge 门户现有 13 门课，但没有覆盖 AI 前沿方向的课程；2025–2026 正是 RSI 从论文概念进入工程实践（AlphaEvolve、DGM、GEPA、SEAL、自动化 AI 研发）的时间窗，现在把调研沉淀成课，比继续散落在会话里更有价值。

## What Changes

- 新增课程 `courses/rsi/`，按 `teach` 规范包含 `MISSION.md`、`lessons/0001–0012`、`reference/`、`RESOURCES.md`、`learning-records/`，共 12 讲。
- 12 讲覆盖：①RSI 的定义与判定标准（Gödel machine → STOP）；②四个作用面（权重/脚手架/记忆/环境）；③自生成数据与数据墙；④自我奖励的饱和；⑤验证器三档可信度（Lean/单测/LLM-judge）；⑥进化搜索代码（FunSearch/AlphaEvolve）；⑦agent 架构自搜索（ADAS/DGM）；⑧记忆与技能（Voyager）；⑨脚手架与提示自优化（DSPy/GEPA/STOP）；⑩自动化 AI 研发（AI Scientist/AIDE²）；⑪失败模式（reward hacking/污染/sandbagging）；⑫2026 现状与治理。
- `courses/categories.json` 新增分组「智能与未来」并登记 `rsi`；**BREAKING** 无，纯新增。
- 每讲正文 2500–4000 字，按「机制—真实案例—决策链—失败模式」组织，至少一个内联 SVG（不写死颜色），外部来源逐条复核可达。
- 不涉及 `server.mjs`、`lib/`、`public/` 的代码变更；不新增依赖、不引入构建步骤；门户扫描与静态导出自动收录新 html。

## Capabilities

### New Capabilities

- `rsi-curriculum`: 定义 RSI 课程的结构与讲次范围、单讲内容与来源标准、调研底稿与课程的关系，以及门户收录与分类要求。

### Modified Capabilities

（无。现有 spec 仅 `intimate-relationships-series`，本次不改变其任何要求。）

## Impact

- 新增 `courses/rsi/MISSION.md`、`lessons/0001–0012-*.html`、`reference/*.html`、`RESOURCES.md`、`learning-records/*.md`
- 修改 `courses/categories.json`（新增「智能与未来」分组）
- 调研底稿位于仓库外临时目录，实施时只作来源线索；课程内每个外链仍需逐条实测，不直接引用 memo 的验证结论
- 无服务端 / 前端 / 依赖变化；实施依赖 `teach` 技能，验收依赖 `node --test`、`node scripts/export.mjs` 与链接实测
