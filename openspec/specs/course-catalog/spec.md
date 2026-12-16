# course-catalog Specification

## Purpose

定义拾页如何从内容目录推导课程分类、标签、摘要与课程间关联，并让服务器与静态导出使用同一套目录语义。

## Requirements

### Requirement: 分类配置向后兼容

系统 SHALL 继续接受只包含 `groups[].name` 与 `groups[].courses` 的 `courses/categories.json`，并 SHALL 在新字段缺失时使用默认值；配置缺失或无法解析时，所有课程 SHALL 归入「更多主题」且扫描不得失败。

#### Scenario: 旧格式文件继续工作

- **WHEN** `categories.json` 只有 `groups[].name` 和 `groups[].courses`
- **THEN** 首页按原有分组显示课程，且不出现解析错误

#### Scenario: 分类配置损坏

- **WHEN** `categories.json` 不是合法 JSON
- **THEN** 课程仍被扫描并归入「更多主题」，扫描与静态导出继续完成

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

### Requirement: 课程标签与摘要

系统 SHALL 支持在 `courses` 映射中为课程声明 `tags`（字符串数组）与 `summary`（一句话摘要）；未声明的课程 SHALL 仍正常显示；引用不存在课程的元数据 SHALL 被忽略，不得产生幽灵课程。

#### Scenario: 标签筛选

- **WHEN** 课程声明 `tags: ["投资", "商业"]`，用户在首页选择「投资」
- **THEN** 该课程出现在筛选结果中

#### Scenario: 幽灵课程被忽略

- **WHEN** `courses` 映射包含一个不在 `courses/` 目录中的课程 id
- **THEN** 首页与 API 都不出现该课程

### Requirement: 自动关联推导

系统 SHALL 为每门课程推导相关课程：同分组优先，其次共享标签；结果 SHALL 排除自身、去重，并在同分时保持稳定顺序；结果数量 SHALL 有上限（默认 5 门）。

#### Scenario: 同分组课程互相关联

- **WHEN** 两门课程属于同一分组且没有共享标签
- **THEN** 两门课的相关课程列表中都包含对方

#### Scenario: 共享标签跨分组关联

- **WHEN** 两门课程分属不同分组但共享一个标签
- **THEN** 两门课的相关课程列表中都包含对方

#### Scenario: 没有关联

- **WHEN** 课程既无同组课程也无共享标签
- **THEN** 其相关课程列表为空，课程页隐藏关联区域

### Requirement: 人工关联声明

课程元数据 SHALL 支持 `series`、`prev`、`next` 与 `related`；显式声明 SHALL 优先于自动推导；指向不存在课程的声明 SHALL 被忽略；`prev` 与 `next` SHALL 在目标课程上形成可导航的相邻关系。

#### Scenario: 显式系列与相邻篇

- **WHEN** 课程 A 声明 `next: "b"`，课程 B 声明 `prev: "a"`
- **THEN** 课程页显示 A 的下一篇为 B、B 的上一篇为 A

#### Scenario: 无效目标被忽略

- **WHEN** 课程声明 `related: ["not-exist"]`
- **THEN** 该关联不渲染，页面不报错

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
