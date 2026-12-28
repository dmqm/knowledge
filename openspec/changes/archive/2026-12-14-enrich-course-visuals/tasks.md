# Tasks

## 1. 工具、基线与契约

- [x] 1.1 新增 `scripts/audit-visuals.mjs`（零依赖，支持 `--json`、`--course`、`--baseline`、`--verbose`）；验收：基线报告 48 门有讲义课程、512 讲、原缺口 234 讲。
- [x] 1.2 新增 `tests/audit-visuals.test.mjs` 覆盖缺口、图注、写死颜色、`viewBox`、字号与课程覆盖；验收：`node --test tests/audit-visuals.test.mjs` 全绿。
- [x] 1.3 新增 `scripts/add-visual-roadmaps.mjs`，从每讲真实 `<h2>` 生成可主题化的路线图并幂等插入；验收：`node --test tests/add-visual-roadmaps.test.mjs` 全绿。
- [x] 1.4 在 `README.md` 记录审计命令，并给 `public/styles.css` 补图表/图注移动端可读性样式；验收：样式只改现有 `lc-fig` 规则，不新增角色类。
- [x] 1.5 全量契约检查：全部讲义（最终 528 讲）通过 `validateLessonFragment`；验收：`invalid=0`，阅读器不再因新图回退 iframe。

## 2. 批次 A：投资财富

- [x] 2.1 `duan-yongping`：8 个缺口讲各补 1 张路线图；验收：`--course duan-yongping` 无缺口且 coverage ok。
- [x] 2.2 `investing-foundations`：8 个缺口讲各补 1 张路线图；验收：`--course investing-foundations` 无缺口。
- [x] 2.3 `company-analysis`：1 个缺口讲补图，并选 1 讲补定制机制图；验收：`--course company-analysis` 无缺口且 coverage ok。
- [x] 2.4 `index-funds-and-allocation`：1 个缺口讲补图，并选 1 讲补定制机制图；验收：`--course index-funds-and-allocation` 无缺口。
- [x] 2.5 `bonds-rates-and-macro`：3 个缺口讲各补 1 张路线图；验收：`--course bonds-rates-and-macro` 无缺口。
- [x] 2.6 `personal-finance-planning`：选 1 讲补「两张表恒等式」机制图；验收：`--course personal-finance-planning` 无缺口且 coverage ok。
- [x] 2.7 `real-estate-investing`：选 1 讲补「三个收益率」瀑布图；验收：`--course real-estate-investing` 无缺口且 coverage ok。
- [x] 2.8 `too-big-to-fail`：11 个缺口讲各补 1 张路线图；验收：`--course too-big-to-fail` 无缺口。

## 3. 批次 B：心理学

- [x] 3.1 `psychology-01-foundations`：7 个缺口讲各补 1 张路线图；验收：`--course psychology-01-foundations` 无缺口。
- [x] 3.2 `psychology-02-social-influence`：7 个缺口讲各补 1 张路线图；验收：`--course psychology-02-social-influence` 无缺口。
- [x] 3.3 `psychology-03-emotion-regulation`：7 个缺口讲各补 1 张路线图；验收：`--course psychology-03-emotion-regulation` 无缺口。
- [x] 3.4 `psychology-04-personality`：5 个缺口讲各补 1 张路线图；验收：`--course psychology-04-personality` 无缺口。
- [x] 3.5 `psychology-05-development`：9 个缺口讲各补 1 张路线图；验收：`--course psychology-05-development` 无缺口。
- [x] 3.6 `psychology-06-clinical`：8 个缺口讲各补 1 张路线图；验收：`--course psychology-06-clinical` 无缺口。
- [x] 3.7 `psychology-07-habits`：3 个缺口讲补图，其中成瘾讲补「想要 vs 喜欢」机制图；验收：`--course psychology-07-habits` 无缺口。

## 4. 批次 C：亲密关系

- [x] 4.1 `intimate-relationships-01-foundations`：9 个缺口讲各补 1 张路线图；验收：`--course intimate-relationships-01-foundations` 无缺口。
- [x] 4.2 `intimate-relationships-02-self`：选 1 讲补「触发—自动反应—事后解释」回路图；验收：`--course intimate-relationships-02-self` 无缺口且 coverage ok。
- [x] 4.3 `intimate-relationships-03-dynamics`：11 个缺口讲各补 1 张路线图；验收：`--course intimate-relationships-03-dynamics` 无缺口。
- [x] 4.4 `intimate-relationships-04-skills`：11 个缺口讲各补 1 张路线图；验收：`--course intimate-relationships-04-skills` 无缺口。
- [x] 4.5 `intimate-relationships-05-marriage`：11 个缺口讲各补 1 张路线图；验收：`--course intimate-relationships-05-marriage` 无缺口。
- [x] 4.6 `intimate-relationships-06-long-term`：10 个缺口讲各补 1 张路线图；验收：`--course intimate-relationships-06-long-term` 无缺口。

## 5. 批次 D：产品运营

- [x] 5.1 `product-for-engineers`：1 个缺口讲补「功能工厂 vs 结果回路」对比图；验收：`--course product-for-engineers` 无缺口且 coverage ok。
- [x] 5.2 `product-ops-01-foundations`：选 1 讲补「三层指标树」；验收：`--course product-ops-01-foundations` 无缺口且 coverage ok。
- [x] 5.3 `product-ops-02-user-operations`：选 1 讲补「RFM 四象限」；验收：`--course product-ops-02-user-operations` 无缺口且 coverage ok。
- [x] 5.4 `product-ops-03-content-operations`：选 1 讲补「供给—匹配—消费」漏斗；验收：`--course product-ops-03-content-operations` 无缺口且 coverage ok。
- [x] 5.5 `product-ops-04-activity-operations`：选 1 讲补「目标—机制—真指标」匹配图；验收：`--course product-ops-04-activity-operations` 无缺口且 coverage ok。
- [x] 5.6 `product-ops-05-growth-experiments`：选 1 讲补「假设—随机—对照—单变量」实验链；验收：`--course product-ops-05-growth-experiments` 无缺口且 coverage ok。
- [x] 5.7 `product-ops-06-community-operations`：2 个缺口讲各补 1 张路线图；验收：`--course product-ops-06-community-operations` 无缺口。

## 6. 批次 E：影像美学

- [x] 6.1 `photography`：已有 23 讲双图，审计通过；验收：`--course photography` 无缺口且无违规。
- [x] 6.2 `ai-image-generation`：9 个缺口讲各补 1 张路线图；验收：`--course ai-image-generation` 无缺口。
- [x] 6.3 `short-drama`：4 个缺口讲各补 1 张路线图；验收：`--course short-drama` 无缺口。
- [x] 6.4 `skincare`：8 个缺口讲各补 1 张路线图，并修正 2 处 7px 字号；验收：`--course skincare` 无缺口且无字号错误。

## 7. 批次 F：技术媒介

- [x] 7.1 `ai-coding`：补「验收单四格」机制图；验收：`--course ai-coding` 无缺口且 coverage ok。
- [x] 7.2 `ai-novel-writing`：已有双图与三块讲义，审计通过；验收：`--course ai-novel-writing` 无缺口。
- [x] 7.3 `webrtc`：补「100 ms 延迟预算」图；验收：`--course webrtc` 无缺口且 coverage ok。
- [x] 7.4 `technopoly`：8 个缺口讲各补 1 张路线图；验收：`--course technopoly` 无缺口。
- [x] 7.5 `amusing-ourselves-to-death`：10 个缺口讲各补 1 张路线图；验收：`--course amusing-ourselves-to-death` 无缺口。
- [x] 7.6 `disappearance-of-childhood`：8 个缺口讲各补 1 张路线图；验收：`--course disappearance-of-childhood` 无缺口。

## 8. 批次 G：健康生活

- [x] 8.1 `fitness`：补「缺口大小 vs 代价」图；验收：`--course fitness` 无缺口且 coverage ok。
- [x] 8.2 `fasting-power`：7 个缺口讲各补 1 张路线图；验收：`--course fasting-power` 无缺口。
- [x] 8.3 `glucose-revolution`：7 个缺口讲各补 1 张路线图；验收：`--course glucose-revolution` 无缺口。
- [x] 8.4 `pets`：4 个缺口讲各补 1 张路线图；验收：`--course pets` 无缺口。
- [x] 8.5 `sleep-health`：补「睡眠压力 × 昼夜节律」24 小时曲线；验收：`--course sleep-health` 无缺口且 coverage ok。
- [x] 8.6 `nutrition-foundations`：随全量路线图补齐缺口；验收：`--course nutrition-foundations` 无缺口且 coverage ok。
- [x] 8.7 `healthy-eating-patterns`：8 讲均为单图加表格，强制给首讲补 1 张路线图；验收：`--course healthy-eating-patterns` 无缺口且 coverage ok。

## 9. 批次 H：思想经济

- [x] 9.1 `wealth-of-nations`：11 个缺口讲各补 1 张路线图；验收：`--course wealth-of-nations` 无缺口。
- [x] 9.2 `thinking-fast-and-slow`：11 个缺口讲各补 1 张路线图；验收：`--course thinking-fast-and-slow` 无缺口。
- [x] 9.3 `inside-the-system`：5 个高标题密度讲各补 1 张定制机制图；验收：`--course inside-the-system` 无缺口且 coverage ok。

## 10. 批次 I：RSI 与全量验收

- [x] 10.1 `rsi`：4 个缺口讲各补 1 张路线图；验收：`--course rsi` 无缺口。
- [x] 10.2 全量审计归零；验收：`node scripts/audit-visuals.mjs` 退出码 0，缺口 0、违规 0。
- [x] 10.3 全量测试与静态导出；验收：`node --test` 125 项全绿，`node scripts/export.mjs` 成功导出 49 主题 / 528 讲。
- [x] 10.4 手机端抽查 3 门课（duan-yongping、fitness、inside-the-system）的图表在 390px 视口可辨；验收：页面无横向溢出，复杂图在图内横向滚动且图注可读。

## Workflow follow-up

- 代码与内容验收后，用 `openspec archive enrich-course-visuals` 归档并同步 `lesson-visuals` 主规格。
- 归档前确认 `git status` 只包含本变更相关文件，排除 `data/`、`dist/` 与 `courses/.trash/`。
