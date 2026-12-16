# Tasks

## 1. 骨架与口径修正（P0，先做，否则新讲无入口）

- [x] 1.1 改 `MISSION.md`：讲数 18 → 23、速查 3 → 4、结构表新增「深入题材 19–23」段落、Why 补一句「允许超出日常记录的深度」；验收：`Select-String -Path courses/photography/MISSION.md -Pattern "23 讲","0019"` 均有命中，且 Out of scope 四行原样保留
- [x] 1.2 改 `.LESSON-SPEC.md`：正文字数区间改为 3000–8000 并注明存量 0005/0007 不回溯；串联表补 0019–0023；验收：文件内 `Select-String -Pattern "3000","8000","0023"` 均命中
- [x] 1.3 改 `lessons/0018-a-photographic-project.html` 尾页，「下一讲」由「本课程到此结束」改为指向 0019；验收：`Select-String -Path lessons/0018-*.html -Pattern "0019"` 命中且不再含「本课程到此结束」
- [x] 1.4 改 `NOTES.md`：`:59-60` 的「12 讲」改为「23 讲」、`:15-16` 的「25 KB/讲」改为实测区间；验收：课程目录内检索「12 讲」无作为当前口径的命中
- [x] 1.5 跑一次导出确认骨架可解析：`node scripts/export.mjs`；验收：命令退出码 0，导出统计的讲义数等于 lessons 目录 html 数

## 2. P1：练习清单 + 两讲（0019 近摄、0022 打印）

- [x] 2.1 用 `teach` 生成 `reference/0004-30-day-practice.html`：四阶段 30 天逐日任务，每天含任务/参数提示/只看一件事/对应讲次/打卡位；验收：页面内有 30 个可辨识的日任务，每个都带至少一个讲次编号，断网打开正常显示
- [x] 2.2 用 `teach` 生成 `lessons/0019-close-up-and-small-objects.html`：最近对焦距离、Air 26 mm 凑近变形、窗边侧光与背景分离；验收：正文 ≥3000 字、内联 SVG ≥2、`<details>` 恰好 3 个、375 px 视口无横向滚动
- [x] 2.3 用 `teach` 生成 `lessons/0022-output-and-printing.html`：图幅与 300 dpi、纸种、sRGB 与「印出来发灰」、打一张给家人；验收：同上体量检查，且正文不含具体店铺/打印机型号
- [x] 2.4 复核 2.1–2.3 的外链与器材断言：验收：逐条 `Invoke-WebRequest -Method Head` 实测（不可达则移除或替换），器材描述能追溯到厂商规格页或 `NOTES.md`，不出现机内菜单项断言
- [x] 2.5 确认未新增图片文件：`git status --porcelain courses/photography/assets/img`；验收：输出为空，新讲图片引用均已在 `assets/CREDITS.md` 登记
- [x] 2.6 写 `learning-records/` 一条：记录本次扩写决策、`0002:7-8` 第 (2) 条仍未关闭、P2/P3 的反馈闸门；验收：文件存在且明确写出「未验证假设」与「反馈条件」

## 3. P2：题材两讲（0020 饭桌、0021 街拍）

> 开工前提：2.6 的反馈闸门已满足（用户至少跑完清单前 7 天并给出一次反馈）。

- [x] 3.1 用 `teach` 生成 `lessons/0020-table-and-food.html`：窗边座位 vs 顶灯、蒸汽与油光的光位、一家人上桌的节奏；验收：体量与配图同 2.2，且任务描述可在饭桌上直接执行
- [x] 3.2 用 `teach` 生成 `lessons/0021-street-and-humanity.html`：等待、站位、征询与伦理决策树、抓瞬间参数；验收：体量与配图同 2.2，且伦理部分给出可执行的「拍/不拍/先问」判断，不复述 0007
- [x] 3.3 复核 3.1–3.2 外链与器材断言（同 2.4 标准）；验收：无不可达外链、无机内菜单项断言
- [x] 3.4 确认 0020/0021 的上一讲/下一讲串联指向正确（0019→0020→0021→0022）；验收：逐篇检查导航链接，无断链、无 404

## 4. P3：单灯补光 + 边界收口

> 开工前提：同 P2 的反馈闸门。

- [x] 4.1 用 `teach` 生成 `lessons/0023-single-light-fill.html`：限定一盏灯 + 现场光，灯位/距离/柔化三组示意；验收：体量与配图同 2.2，正文明确写「本讲不涉及双灯与棚拍」
- [x] 4.2 边界扫描：验收：逐篇检索 0019–0023 是否出现「双灯/三灯/柔光箱/棚拍/胶片冲洗/暗房/接单报价/批量预设/换天合成」，命中即改写或删除
- [x] 4.3 末讲收口：0023 尾页标注课程结束并回指 30 天清单；验收：`Select-String -Path lessons/0023-*.html -Pattern "0004"` 命中

## 5. 集成验收

- [x] 5.1 结构与串联一致性：按 `MISSION.md` 结构表逐条核对 23 讲与 4 份速查逐一存在、编号连续；验收：核对表无缺项，0018→0019→…→0023 首尾链接闭合
- [x] 5.2 口径一致性：验收：课程目录内检索「12 讲」「18 讲」「25 KB」无作为当前口径的命中
- [x] 5.3 全量测试与导出：`node --test`、`node scripts/export.mjs`；验收：测试全通过（49 个用例基线不减少），导出退出码 0，导出的课程页数与讲次数对得上
- [x] 5.4 静态版手测：`npx --yes serve dist` 后打开摄影课；验收：23 讲可点开、清单页可读、375 px 无横向滚动
- [x] 5.5 提交前复查工作区：`git status`；验收：只包含本次预期的课程文件与 `openspec/changes/deepen-photography-course/`，无其他改动混入

## Workflow follow-up

- 用户确认交付后再归档本 change（`openspec archive deepen-photography-course`）。
- 归档后按 `openspec validate --strict` 复查 spec 是否随归档进入主 spec。
