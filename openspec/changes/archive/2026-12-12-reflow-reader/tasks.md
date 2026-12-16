# Tasks

## 1. 契约与校验（Phase 0，无内容改动）

- [x] 1.1 新建 `lib/content-contract.mjs`：`lc-lesson v1` 标记判定（无标记 / `<!doctype` / `<html` 开头判旧）、`validateLessonFragment(raw)` 白名单校验（元素、属性、`lc-*` 角色类、SVG 规则）、零依赖净化器纯函数。验证：新增 `tests/content-contract.test.mjs` 覆盖标记判定、白名单外元素、禁属性、`lc-` 外 class、SVG 词汇、净化剥 `script/style/on*/style=` 及 3–5 条注入样本；`node --test` 全绿（74 基线不删不改）
- [x] 1.2 接入服务器与导出：扫描遇校验失败的新格式讲义按旧格式路径渲染并告警（不 500）；导出 strict 校验失败中断。验证：单测覆盖容错与中断两分支，`node --test` 全绿

## 2. 重排版引擎（Phase 0）

- [x] 2.1 双管线改造：新格式讲义 fetch→净化→注入父页阅读容器渲染；旧格式讲义走原 iframe 路径一行不改；滚动位置恢复机制沿用。验证：`node --test` 全绿 + Playwright 对旧格式讲（走原路径）与新格式 fixture 讲（走引擎）各冒烟一次
- [x] 2.2 paged 翻页：纯 CSS 多栏 + scroll-snap 栏对齐；超高图/超宽表按讲退回滚动并记忆；paged 下点击正文两侧翻页。验证：Playwright 滚动/翻页/溢出退回三场景冒烟
- [x] 2.3 纸张主题：阅读容器 `data-paper`（auto/warm/sepia/dark），全局 `data-theme` 不动，SVG 经变量跟随。验证：双 paper 切换冒烟 + SVG 跟随截图
- [x] 2.4 chrome 自动隐藏：下滑或 2.5s 无交互淡出、上滑/点击唤回、文本选区期间不隐藏。验证：Playwright 三态冒烟
- [x] 2.5 偏好 v2：`lc:reader-prefs` 升级为 `{v:2,fontStep,lineHeight,measure,paper,pageMode}`，v1 就近迁移与非法钳制经升级版 `resolveReaderPrefs`。验证：`tests/reader-logic.test.mjs` 扩展旧值迁移、非法钳制、paper/pageMode 用例，全量 `node --test` 全绿

## 3. 书架封面（Phase 0）

- [x] 3.1 生成式排版封面：由 `id/title/tags/color/series` 生成，`hash(id)` 确定性布局变体；在读大卡置顶 + 分组书架行 + 系列摞放可展开；零新字段零图片资产。验证：Playwright 双模式冒烟（封面确定性、在读大卡、系列摞放、320px 无溢出），首页封面网格渲染抽查 ≤100ms
- [x] 3.2 Phase 0 收口：无任何讲义迁移时阅读路径与现状等价。验证：全量 `node --test` 全绿、旧讲义照旧打开、双模式端到端冒烟

## 4. 试点批（Phase 1，photography 单课）

- [x] 4.1 新建 `scripts/migrate-lesson.mjs`：`--course/--all/--dry-run/--check` 四旗标；含字数守恒断言（≥98%）与相对链接存在断言；幂等。验证：对 photography `--dry-run` 产出报告，`--check` 对未迁移文件退出非零
- [x] 4.2 试点迁移 photography（lessons + reference 全部文件）：三条验收命令（`--check --course photography` 归零、`node --test` 全绿、`node scripts/export.mjs` 成功）+ 抽 2 讲 × 双端（手机/桌面）× 双纸（warm/dark）× 双模式（scroll/paged）目检。验证：命令退出码全 0，目检通过后该批独立 commit
- [x] 4.3 teach 约定更新（`C:\Users\admin\.agents\skills\teach\`）：新增 `LESSON-CONTENT-FORMAT.md`（契约全文），`SKILL.md` 的 Lessons/Assets 两节改为「讲义为正文片段、不携带样式」，经 skill-creator 更新并核对 `.skill-lock.json`。验证：按新约定手写一篇最小示例讲义并通过 `--check`

## 5. 批量迁移（Phase 2，批次 1–7，每批 ≤3 门课，在读优先排序）

- [x] 5.1 批次 1 迁移（≤3 门课，试点后按在读优先排序选定）：转换 → `--check --course` 归零 → `node --test` 全绿 → export 成功 → 每课抽 2 讲双端双纸目检 → 独立 commit
- [x] 5.2 批次 2 迁移（≤3 门课）：同批次 1 验收口径
- [x] 5.3 批次 3 迁移（≤3 门课）：同批次 1 验收口径
- [x] 5.4 批次 4 迁移（≤3 门课）：同批次 1 验收口径
- [x] 5.5 批次 5 迁移（≤3 门课）：同批次 1 验收口径
- [x] 5.6 批次 6 迁移（≤3 门课）：同批次 1 验收口径
- [x] 5.7 批次 7 迁移（收尾批，268 文件全部迁完）：同批次 1 验收口径

## 6. 收尾（Phase 3）

- [x] 6.1 完成判定三命令：`node scripts/migrate-lesson.mjs --check --all` 退出码 0、`node --test` 全绿、`node scripts/export.mjs` 成功。验证：三条命令退出码全 0
- [x] 6.2 迁移脚本收口：移除转换路径仅保留 `--check`（validator 长期保留供 teach 新产出守门）。验证：`--check --all` 仍退出码 0，`node --test` 全绿
- [x] 6.3 全站端到端 + 移动端实机抽查（含 iOS standalone 主题切换）+ 推送发布。验证：双模式 Playwright 全绿、实机过目、CI success

## Workflow follow-up

- 全部完成后经用户复核归档（`openspec archive`）。
- legacy iframe 管线的移除另立 change，本 change 不做。
- 推送口径默认沿用上一轮授权模式（验收通过后推送触发 Pages CI 发布）；如需改为「全部完成再一次性推送」，apply 前说一声即可。
