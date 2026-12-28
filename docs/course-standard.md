# 课程标准与流程

拾页收录的每一门课都要符合这里的标准。标准由脚本自动检查，`main` 分支的
GitHub Actions 在构建静态站之前强制跑一遍；任一硬性规则不通过，就不会发布。

## 一、标准清单

### 1. 课程目录

- 路径：`courses/<id>/`，`<id>` 必须是单段安全目录名（不以 `.` 开头、不含路径分隔符或
  Windows 保留字符、不是设备名），一门课一个目录。
- 必须包含：
  - `MISSION.md`（非空，由 `teach` 产出）；
  - `lessons/*.html`（至少 1 讲）；
  - `reference/*.html`（至少 1 篇参考资料）；
  - `learning-records/*.md`（至少 1 篇学习记录）；
  - `cover.svg`（独立封面，见第 4 条）。
- `courses/` 下不以 `.` 开头的目录都必须是一门口径完整的课程；不想公开的草稿用 `.` 开头。

### 2. 目录登记与元数据（`courses/categories.json`）

- 每门课**恰好登记一次**，归入现有 12 个按中图法组织的分组之一，追加到该组
  `courses` 末尾；只有 12 组都不合适时才按中图法基本大类新建分组。
- 分组字段：
  - `id`：安全、唯一的单段 slug；
  - `name`：`类号 + 中文类名`，例如 `B 哲学与心理`、`F27 企业与运营`；
  - `description`：必须以 `中图法 ` 开头，不超过 30 字；
  - `color`：只能是 `wealth / economy / mind / body / aesthetic / media / net`；
  - `courses`：非空数组，成员都是已存在的课程。
- `courses{}` 里每门课必须有：
  - `tags`：2–4 个短词，每个不超过 8 字；
  - `summary`：一句话，不超过 30 字。
- 分组、系列、`courses{}` 的 `related` 不许引用不存在的课程 id。

### 3. 讲义内容

- 文件首个非空白内容必须是 `<!-- lc-lesson v1 -->`，并通过
  `public/content-contract.js` 的 `validateLessonFragment` 校验（白名单元素、无行内样式/事件、
  SVG 不写死颜色、URL 安全等）。导出器同样以它为准。
- **单讲正文字数 2500–4000 字**。字数口径与阅读器卡片一致：`lib/scan.mjs` 的 `countUnits`
  统计结果（每个汉字计 1，连续的拉丁字母/数字串计 1）。
- 可视化（`scripts/audit-visuals.mjs`）：
  - 每讲至少 2 个可视化块且至少有 1 张内联 SVG；
  - 每门课至少 60% 的讲义含手绘机制图（「本讲路线」图不计入手绘）；
  - 每个 `<svg>` 有 `viewBox`、`role="img"`、可访问名称；`<figure>` 有 `<figcaption>`；
  - SVG 不写死颜色，字号不小于 8（建议 ≥10），无行内 `style`、无重复 `id`。
- 外部资源 URL 必须实际查证可达，不许凭记忆编（这一条由人工在提交前核对）。

### 4. 封面（`courses/<id>/cover.svg`）

由 `scripts/audit-covers.mjs` 检查：`viewBox="0 0 100 100"`、只画白色并用透明度分层、
不含文字/渐变/脚本/外链/事件属性、不超过 12 KB 与 160 个元素，且每门课的封面互不重复。

## 二、新课程的标准流程

1. 在 `courses/<id>/` 下运行 `teach` 生成内容，确认产出 `MISSION.md`、`lessons/`、
   `reference/`、`learning-records/`；不要手写文件，也不走界面。
2. 新增一张独立 `cover.svg`。
3. 在 `courses/categories.json` 把 `<id>` 追加进某个现有分组的 `courses`，并在 `courses{}`
   补上 `tags` 与 `summary`。
4. 本地跑门禁，全部通过再提交：

   ```powershell
   node scripts/audit-standard.mjs --course <id>   # 边写边查单门课
   npm run audit                                   # 标准 + 图表 + 封面 三项审计
   npm test                                        # 全量测试（含真实目录契约）
   ```

5. `git commit && git push`。GitHub Actions 会依次跑测试、三项审计和静态导出；
   任何一步失败都不会发布。

## 三、标准审计命令

```powershell
node scripts/audit-standard.mjs                 # 全量检查，失败退出码 1
node scripts/audit-standard.mjs --course rsi    # 只看一门课（全局目录问题仍会显示）
node scripts/audit-standard.mjs --json          # 机器可读
node scripts/audit-standard.mjs --verbose       # 同时列出基线豁免明细
npm run audit                                   # 三项审计一起跑
```

审计失败时按输出里的 `文件 [code] 说明` 逐条修：结构缺失补文件、目录问题改
`categories.json`、`lesson-contract` 看 `public/content-contract.js` 的报错、`lesson-words`
把正文调整到 2500–4000 字、图表/封面问题分别按两套审计的提示修。

## 四、历史欠账基线

标准建立前已经存在的历史欠账冻结在 `scripts/standard-baseline.json`，只包含三类可豁免项：

- `lesson-words`：历史讲义字数不在 2500–4000；
- `missing-reference`：历史课程缺 `reference/`；
- `missing-learning-records`：历史课程缺 `learning-records/`。

基线规则：

- 只对文件里 `legacyCourses` 列出的历史课程生效；**新课程永远不在 `legacyCourses` 里**，
  新课程的任何违规都直接失败。
- 基线**只减不增**：`legacyCourses` 与豁免条目不会因为新内容自动扩大；
  `node scripts/audit-standard.mjs --update-baseline` 只会清理已经不再违规的过期条目，
  存在硬性违规时拒绝写入。
- 新讲义即使加在历史课程里，也不在豁免名单中，同样要遵守字数与契约标准。
- 修完历史欠账后删掉对应文件即可；可以跑一次 `--update-baseline` 把基线同步缩小。
