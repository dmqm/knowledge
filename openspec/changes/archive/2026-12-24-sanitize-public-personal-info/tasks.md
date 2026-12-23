# Tasks

## 1. 扫描与内容脱敏

- [x] 1.1 用 `git grep` 扫描全仓 tracked 文件：本机绝对路径、OS 用户名、GitHub 账号/站点 URL、`ses_*` 会话 ID、用户原话与个人背景关键词
- [x] 1.2 替换所有 `C:\Users\admin\...`、`AppData\Local\Temp\opencode\...` 路径为 `~/...`、`%TEMP%\opencode\...`
- [x] 1.3 移除个人站点 URL、会话 ID 与直接引语；`docs/superpowers/2026-10-16-通用经验沉淀.md` 重写为中性会话复盘
- [x] 1.4 中性化课程 `MISSION.md`、`NOTES.md`、`RESOURCES.md`、`learning-records/` 与 `openspec/` 中的关系状态、职业、自托管环境、年龄家庭、健康动机等个人背景
- [x] 1.5 将 `her-portrait` 显示名与 `categories.json` 摘要、正文关系称呼改为中性表述；设备型号保留为示例设备
- [x] 1.6 扫描 223 张 tracked 图片，确认无个人 GPS/设备/作者 EXIF，仅保留公有领域作品说明与 ICC 配置

## 2. 验证与 OpenSpec 归档

- [x] 2.1 复扫残留敏感模式，确认 `C:\Users\admin`、`dmqm`、`ses_*`、「女朋友」等不再出现在 tracked 文件
- [x] 2.2 运行 `node --test`（177/177 通过）
- [x] 2.3 运行 `npm run audit`（课程标准、图表、封面审计通过）
- [x] 2.4 运行 `node scripts/export.mjs` 确认静态导出通过
- [x] 2.5 提交变更并归档 OpenSpec change（`openspec archive sanitize-public-personal-info`）
