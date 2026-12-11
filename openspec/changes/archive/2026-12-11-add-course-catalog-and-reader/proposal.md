# Proposal

## Why

门户已从最初的几门课程增长到 19 门（其中「情感与关系」是 6 门系列课）。现有分类只有 `courses/categories.json` 的「组名 → 课程 id」一层：一门课只能落在一个组、没有标签和摘要、课程之间没有任何关联；首页仍是单层卡片网格加分类 chip。阅读器只有「继续阅读」、上一讲/下一讲和字号缩放，缺少书架、阅读统计与排版偏好。内容密度已经超过「课程清单」的承载方式，现在需要把门户向「可分类、可关联、可持续阅读」的阅读器推进。

## What Changes

- 分类与元数据模型：保持文件式 `courses/categories.json`，扩展为可选的分组描述/排序/颜色，以及课程标签、一句话摘要、系列与关联声明；只有旧 `groups[].courses` 的文件继续可用。
- 扫描与出口：`scanCourses` 统一解析分类、标签、摘要与关联；`/api/courses`、`/api/courses/:id` 与静态 `api/courses.json`、`api/courses/<id>.json` 同步返回新字段，静态模式不依赖服务器 API。
- 首页书架：在保留分类筛选的基础上增加「在读 / 未读 / 已完成」阅读清单视图，按最近阅读排序，并支持标签筛选与课程摘要展示。
- 课程关联：同一分类或共享标签自动推导「相关课程」；元数据中可显式声明「系列 / 上一篇 / 下一篇 / 相关」，课程页展示关联课程。
- 阅读器增强：阅读器内增加课程目录与当前位置（上一讲/下一讲已有，补目录入口）；首页或课程页增加轻量阅读统计（已读讲数、连续阅读天数、完成比例）；阅读器增加字号、行距、阅读宽度等排版偏好并持久化。
- 静态导出与测试同步：导出器写入同样的分类、标签、关联与统计所需数据；新增或更新 `node:test` 覆盖旧格式兼容、关联推导、服务器与静态输出一致性。

## Capabilities

### New Capabilities

- `course-catalog`: 课程目录的分类、标签、摘要、系列与关联规则，以及服务器与静态两种模式下的统一输出。
- `reader-experience`: 书架与阅读清单、阅读统计、阅读器内目录与上下讲、排版偏好。

### Modified Capabilities

<!-- 现有 `intimate-relationships-series` 的「门户收录与分类」要求仍由兼容旧格式的 categories.json 满足，本次不修改其需求。 -->

## Impact

- `courses/categories.json`：格式演进，新增字段可选，旧文件可继续工作。
- `lib/scan.mjs`：分类、标签、摘要与关联解析。
- `server.mjs`：`/api/courses`、`/api/courses/:id` 返回新增字段。
- `scripts/export.mjs`：静态 `api/courses.json`、`api/courses/<id>.json` 与搜索索引保持同步。
- `public/app.js`、`public/styles.css`、`public/route-logic.js`：首页书架、标签筛选、课程页关联、阅读器目录与排版偏好。
- `tests/*`：新增分类兼容、关联推导、导出一致性用例。
- 无第三方依赖变化；服务器模式与静态模式必须同时可用。
