# Proposal

## Why

「拾页」仓库会随 GitHub Pages 公开，`courses/`、`docs/`、`openspec/` 以及各课 `NOTES.md`、`learning-records/` 都随仓库公开。审计发现其中残留维护者的本机路径与用户名、个人站点 URL、会话 ID 与直接引语，以及个人生活、职业、设备和自托管环境等线索；这些信息与课程内容无关，却会长期留在公开仓库中。需要在发布前一次性中性化，并建立可复核的公开内容隐私基线。

## What Changes

- 对全仓库 tracked 文本执行脱敏扫描与替换：
  - `C:\Users\admin\...`、`AppData\Local\Temp\opencode\...` → `~/...`、`%TEMP%\opencode\...`
  - 个人 GitHub 账号与站点 URL → `<你的用户名>` 占位符
  - `ses_*` 会话 ID 与直接用户原话 → 「会话 A–F」等中性标签与间接描述
  - 课程 `MISSION.md`、`NOTES.md`、`learning-records/` 与 `openspec/` 中的个人关系状态、职业、自托管环境、年龄家庭等背景事实 → 面向读者的中性课程定位
  - `her-portrait` 显示名改为《拍她：日常人像的摄影师视角》，`courses/categories.json` 摘要改为日常人像；正文中的「女朋友」改为「身边的人 / 被摄者」
  - 设备型号保留为课程示例设备，去掉「你手上的」「器材只有两台」等个人持有口径
- 不修改 `server.mjs`、`lib/`、`public/`、`scripts/`、`tests/` 与课程知识点；仅改文案、元数据与文档。
- 不新增依赖、不改变站点行为。

## Capabilities

### New Capabilities

- `public-content-privacy`: 公开仓库文本不得携带维护者个人身份、本机路径、会话标识与个人背景线索；课程使用示例设备与通用读者画像；图片元数据与密钥有边界。

### Modified Capabilities

- 无。`course-catalog`、`lesson-content`、`photographer-perspective-curriculum` 等既有能力语义不变，仅课程显示名与摘要文案中性化。

## Impact

- 119 个 tracked 文件（课程 `MISSION.md` / `NOTES.md` / `RESOURCES.md` / `learning-records/`、讲义文案、`docs/superpowers/`、`openspec/` 归档、`README.md`、`AGENTS.md`、`courses/categories.json`）。
- 无服务端、前端、脚本或测试代码改动；`node --test`（177 用例）、`npm run audit` 与 `node scripts/export.mjs` 必须通过。
- 已知残留：公开 git 历史中仍有以真实邮箱提交的记录，需要独立的 git 历史重写方案，不在本次内容脱敏范围内。
