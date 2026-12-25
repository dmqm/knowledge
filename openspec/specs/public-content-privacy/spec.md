# public-content-privacy Specification

## Purpose

定义「拾页」公开仓库内容的隐私边界：课程、笔记、学习记录、设计文档与归档规格中不得携带维护者个人身份、本机路径、会话标识与个人背景线索；课程只能使用示例设备与通用读者画像；图片元数据与密钥不越过公开边界。

## Requirements

### Requirement: 公开内容不得含本机与账号标识

公开仓库中的 tracked 文本 SHALL NOT 包含带 OS 用户名的绝对路径、个人账号或站点用户名、个人邮箱/手机号、会话 ID 或直接用户原话；跨机器引用的位置 SHALL 使用 `~/`、`%TEMP%`、仓库相对路径或占位符，会话复盘 SHALL 使用匿名标签。

#### Scenario: 本机路径与用户名不出现

- **WHEN** 对 tracked 文本搜索 `C:\Users\`、`/Users/`、`/home/` 与带用户名的 `AppData` 路径（排除测试样例）
- **THEN** 无匹配结果，文档中仅保留 `~/...`、`%TEMP%\opencode\...` 等通用写法

#### Scenario: 账号与会话标识不出现

- **WHEN** 搜索个人 GitHub 账号、`ses_` 前缀会话 ID 与个人站点 URL
- **THEN** 无匹配结果，站点地址使用 `<你的用户名>.github.io` 占位符，会话复盘使用「会话 A–F」等匿名标签

### Requirement: 个人背景事实中性化

课程 `MISSION.md`、`NOTES.md`、`RESOURCES.md`、`learning-records/` 与 `openspec/` 中的维护者个人背景 SHALL NOT 作为事实写入；涉及人物关系、职业、设备持有、自托管环境、年龄家庭或健康动机时，MUST 改写为通用读者画像或中性的课程缘起。具体设备型号 MAY 作为课程示例设备保留，但 MUST NOT 写成「你手上的」「器材只有这两台」等个人持有表述。

#### Scenario: 关系与称呼中性化

- **WHEN** 检查 `her-portrait` 的 `MISSION.md`、`NOTES.md`、`courses/categories.json` 摘要与讲义文案
- **THEN** 不出现「女朋友」；课程显示名为《拍她：日常人像的摄影师视角》，摘要为「日常人像：取景、姿势、表情与现场引导」，正文使用「身边的人 / 被摄者」

#### Scenario: 职业与环境背景中性化

- **WHEN** 检查 `product-for-engineers`、`webrtc`、`technopoly` 与 `intimate-relationships-*` 的笔记、学习记录与 MISSION
- **THEN** 不出现「后端开发 / 架构师」「NAS、Docker、Tailscale」「用户当前在恋爱关系中」等个人背景陈述，改为通用读者假设或课程定位

#### Scenario: 示例设备仍可教学

- **WHEN** 检查摄影、取景与人像课程中 iPhone Air 与 DJI Osmo Pocket 4 的规格与操作段落
- **THEN** 机型名称与参数保留，表述为「本课的两台示例机」，且不声称读者必须持有该设备

### Requirement: 图片元数据与密钥边界

tracked 图片 SHALL 只包含公有领域/CC0 作品的署名与 ICC 配置元数据，MUST NOT 携带维护者设备的 GPS、序列号或个人作者信息；tracked 文本 MUST NOT 包含 API key、密码、token 或真实联系邮箱，`config.json`、`data/`、`dist/` 继续由 `.gitignore` 排除。

#### Scenario: 图片元数据检查通过

- **WHEN** 扫描课程与 `public/` 下全部 JPEG/PNG/WebP 的 APP/EXIF/XMP 元数据
- **THEN** 只出现公有领域作品说明与 ICC profile 标记，不出现 GPS 坐标、相机序列号或个人作者字段

#### Scenario: 密钥不进入公开仓库

- **WHEN** 对 tracked 文本搜索常见密钥前缀、密码与邮箱模式（排除测试样例）
- **THEN** 无真实密钥或真实联系邮箱匹配，本地配置与进度数据不在 `git ls-files` 中
