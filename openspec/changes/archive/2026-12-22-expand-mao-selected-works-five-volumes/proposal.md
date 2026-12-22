# Proposal

## Why

第一版把《毛泽东选集》1–5 卷压缩进 12 讲，用户明确反馈「12 讲完全不够，这是五本书」。五卷各有独立的历史时段、数十篇文献与一整套论证线索，单门 12 讲只能做成走马观花的概览，无法按卷完成精读。需要把课程重构为五卷五门课、共 57 讲的系列。

## What Changes

- 移除单门 `mao-selected-works` 课程，改为五门分卷课程，均归入既有 `a-marxism-mao`（中图法 A4）分组，并用 `series[]`「《毛泽东选集》五卷精读」按卷序串联：
  - `mao-selected-works-01`《第一卷》11 讲（18 篇，1925–1937）
  - `mao-selected-works-02`《第二卷》11 讲（40 篇，1937–1941）
  - `mao-selected-works-03`《第三卷》11 讲（31 篇＋附录，1941–1945）
  - `mao-selected-works-04`《第四卷》12 讲（70 篇，1945–1949）
  - `mao-selected-works-05`《第五卷》12 讲（70 篇，1949–1957，须交代 1977 年出版与 1991 年第二版不再收录的版本边界）
- 每门分卷课程补齐 `MISSION.md`、`NOTES.md`、`RESOURCES.md`、`learning-records/0001-workspace-setup.md`、唯一 `cover.svg`，以及 2 份速查（本卷术语表、本卷篇目地图与阅读路线）。
- `courses/categories.json`：`a-marxism-mao.courses` 替换为五门分卷课程；`courses{}` 增加五门课的 `tags` 与 `summary`；新增 `series[]`「《毛泽东选集》五卷精读」。
- 更新 `tests/covers.test.mjs` 的课程总数（55→60）、`AGENTS.md` 的测试用例数说明。
- 不改 `server.mjs`、`lib/*`、`public/*`、`scripts/*`；零新增依赖。

## Capabilities

### New Capabilities

- 无。

### Modified Capabilities

- `mao-selected-works-curriculum`: 由单门 12 讲课程改为五门分卷课程（57 讲）+ 系列阅读顺序，并补充分卷课程资产、速查与验收要求。

## Impact

- 删除 `courses/mao-selected-works/`；新增 `courses/mao-selected-works-01` 至 `courses/mao-selected-works-05`（合计 57 讲 + 10 份速查 + 支撑文件与 5 张封面）。
- `courses/categories.json`、`tests/covers.test.mjs`、`AGENTS.md`、`docs/course-standard.md` 与 OpenSpec 规格同步更新。
- 不改服务端、前端、脚本与依赖；`npm run audit`、`node --test` 与 `node scripts/export.mjs` 必须通过。
