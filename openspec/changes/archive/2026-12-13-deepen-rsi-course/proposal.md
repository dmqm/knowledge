# Proposal

## Why

《深入 RSI：递归自我改进》已按 12 讲收官，定位是「只教怎么判断，不教怎么搭」。用户是软件开发职业，明确要求把课程往深里做，且方向是两条并进：机制层（RLVR 与推理时自改进）与动手层（验证器工程、最小自改进环、评估与污染）。现有 12 讲在三处留下可兑现的缺口：第 4 讲只讲自我奖励停在「弱 RSI」，没有讲把它变成梯度的 RLVR；第 5 讲给了验证器三档，但没有讲「一个不被 hack 的评分器怎么写出」；第 11 讲讲了污染与 reward hacking 的现象，但没有讲污染检测、噪声地板与显著性判定的方法。两条 `learning-records` 未关闭假设（开放式 RSI 的证据现状、2026 系统成本口径）也正好由新增的评估讲与元层讲承接。RSI 课程已于 2026-12-11 归档、主规格已同步，当前没有在跑的 rsi 变更，是扩写的合适时机。

## What Changes

- **BREAKING（课程结构）**：课程从 12 讲扩到 18 讲，新增 6 讲追加在 `0013–0018`，不改动存量 12 讲的编号与文件名：
  - 0013 RLVR：把验证器变成梯度——可验证奖励强化学习的边界与争议
  - 0014 推理时自我改进：self-consistency、self-critique、best-of-n 的收益曲线与饱和点
  - 0015 验证器工程（一）：从模糊目标到可执行评分器（单测、property-based、held-out、LLM-as-judge 校准）
  - 0016 验证器工程（二）：反 hack 闸门与最小自改进 harness（提案→评测→准入→回滚→预算→日志）
  - 0017 评估学：基准污染检测、噪声地板、统计显著性与可复现清单
  - 0018 元层与开放式 RSI：跨域迁移、元层累积的证据现状与独立复现标准
- 新增第 3 份速查 `reference/0003-experiment-ladder.html`：L0–L5 实验阶梯，每级给「目标、最小实现、验收判据、预算上限、失败信号、对应讲次」，与 0015/0016/0017 挂钩，不占讲次。
- `MISSION.md` 更新：讲数 12 → 18、「2 份速查」→ 3 份、结构表新增「机制与工程深挖 0013–0018」段落；`Success looks like` 增补两条（能写出一个抗 hack 的评分器；能把一个自改进环挂进 CI 并设定预算与回滚）；`Out of scope` 把「不教怎么搭流水线」放宽为「只教最小可跑环，不教生产级分布式训练、算力集群与托管平台搭建」，「不涉及交易指标 RSI」「不预测 AGI 时间线」「不逐条解读监管文本」维持不变。
- `lessons/0012` 尾页「课程结束」改为指向 0013；0018 尾页标注课程结束并回指实验阶梯。
- `RESOURCES.md` 增补 0013–0018 六节来源；`learning-records/` 增补本次扩写的决策与未验证假设记录。
- 分三批交付：P1（MISSION 口径 + 0013 + 0015）、P2（0014 + 0016）、P3（0017 + 0018 + 实验阶梯 + 全量收口）。
- 不涉及 `server.mjs`、`lib/`、`public/` 与 `courses/categories.json` 的改动；门户扫描与静态导出自动收录新 html。

## Capabilities

### New Capabilities

（无。）

### Modified Capabilities

- `rsi-curriculum`: 讲次范围由 12 讲扩到 18 讲并新增六讲主题清单；新增「实验阶梯速查」要求；单讲内容标准补充新增讲次的字数与结构要求；学习成功标准增补「写出抗 hack 评分器」与「把环挂进 CI」两条验收。

## Impact

- 修改 `courses/rsi/MISSION.md`、`courses/rsi/RESOURCES.md`、`courses/rsi/lessons/0012-state-and-governance-2026.html`（尾页串联）
- 新增 `courses/rsi/lessons/0013–0018` 六个 html、`courses/rsi/reference/0003-experiment-ladder.html`
- 新增/更新 `courses/rsi/learning-records/` 若干条
- 无服务端 / 前端代码变更，无依赖变化；门户扫描、分类登记（已登记 `rsi`）与静态导出逻辑无需改动
- 实施依赖 `teach` 技能；验收依赖 `node --test`、`node scripts/export.mjs` 与逐讲外链实测
