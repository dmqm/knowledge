# Spec Delta

## MODIFIED Requirements

### Requirement: 分组元数据

每个分组 SHALL 支持可选 `id`、`description`、`order`、`color` 与有序 `courses`；`id` SHALL 是稳定、安全、组内唯一的字符串，缺省时按确定性规则推导；`courses` 的声明顺序 SHALL 作为合订本的册序与阅读顺序；`order` 决定分组先后，`color` 决定课程与组卡片的色调，未知或缺失的 `color` SHALL 回退到中性色；分组描述 SHALL 在首页与课程组总览页展示。

#### Scenario: 分组按 order 排序并显示描述

- **WHEN** 两个分组分别声明 `order: 1` 与 `order: 2`，第一个分组带 `description`
- **THEN** 首页先显示 order 较小的一组，并展示该组描述

#### Scenario: 未知颜色回退

- **WHEN** 分组声明了不在颜色表中的 `color`
- **THEN** 该组课程与组卡片使用中性色，页面不报错

#### Scenario: 分组声明 id 与册序

- **WHEN** 分组声明 `id: "investing"` 且 `courses: ["a", "b", "c"]`
- **THEN** 目录中的该组 id 为 `investing`，三册按 a、b、c 排序，课程的 `groupIndex` 分别为 1、2、3

### Requirement: 统一目录输出

服务器 `GET /api/courses` 与静态 `api/courses.json` SHALL 返回相同的目录字段：`id`、`title`、`group`、`groupId`、`groupIndex`、`groupTotal`、`tags`、`summary`、`series`、`related`、`counts`、`done`、`total`、`lastLesson`、`mtime`；并在顶层 `groups` 返回相同结构的课程组列表（含 `id`、`name`、`description`、`order`、`color`、`courses`、`courseCount`、`lessonCount`）；两种模式对同一内容 SHALL 产生等价结果。

#### Scenario: 服务器与静态输出一致

- **WHEN** 同一份内容分别由服务器和静态导出提供
- **THEN** 目录字段名称与语义一致，课程组列表与课程的 `groupId`/`groupIndex`/`groupTotal` 一致，静态模式不依赖服务器 API

#### Scenario: 目录携带课程组列表

- **WHEN** 扫描包含 18 个分组的 53 门课程
- **THEN** `groups` 按 `order` 稳定返回 18 项，每项含有效 id、有序课程 id 列表、课程数与讲数

### Requirement: 课程详情关联字段

服务器 `GET /api/courses/:id` 与静态课程详情 SHALL 包含 `group`、`groupId`、`groupIndex`、`groupTotal`、`tags`、`summary`、`series`、`prev`、`next` 与 `related`，供课程页与阅读器直接渲染，不要求前端再取一次课程列表。

#### Scenario: 深链直接打开课程页

- **WHEN** 用户直接打开某课程详情页
- **THEN** 详情数据已包含分组、课程组册序、标签、摘要与关联，课程页无需额外请求即可渲染

#### Scenario: 阅读器识别课程组

- **WHEN** 阅读器加载一门属于多册课程组的课程详情
- **THEN** 详情中的 `groupId` 可用于获取课程组详情并构建合订本目录
