# Proposal

## Why

《日常摄影实践》已按 18 讲收官，但盘点发现三处「MISSION 承诺了、正文却没兑现」的空缺（饭桌只有一行表格、打印只有三条 bullet、近摄只有一句 + 一个外链），且课程自 2026-10-24 后再未更新、`learning-records/` 里没有一条真实学习反馈。用户明确要求「深入学习摄影」，并同意把定位从「手机日常记录」放宽到允许更技术、更深的讲次，因此现在是把这些空缺补成正式讲次、并给出一份可立即执行的练习路径的合适时机。

## What Changes

- **BREAKING（课程结构）**：课程从 18 讲扩到 23 讲，新增 5 讲追加在 0019–0023，不改动已有讲次编号与文件名：
  - 0019 近摄与小物（最近对焦距离、Air 26 mm 凑近变形、窗边侧光与背景分离）
  - 0020 饭桌与食物（窗边座位 vs 顶灯、蒸汽与油光的光位、一家人上桌的节奏）
  - 0021 街拍与人文（等待、站位、征询与伦理决策树、抓瞬间的参数）
  - 0022 输出与打印（图幅与 300 dpi、纸种、sRGB 与「印出来发灰」）
  - 0023 单灯补光（**限定「一盏灯 + 现场光」**，机顶/磁吸/单灯，不写双灯与棚拍）
- 新增第 4 份速查 `reference/0004-30-day-practice.html`：30 天练习清单，逐日任务与对应讲次挂钩，不占讲次。
- `MISSION.md` 更新：讲数 18 → 23、「3 份速查」→ 4 份、结构表新增「深入题材 19–23」段落、Why 中补一句「允许超出日常记录、进入技术细节」的定位说明；Out of scope 四类与「不买新器材」维持不变。
- 同批修正课程骨架的过期口径：`NOTES.md:59-60` 的「12 讲」、`NOTES.md:15-16` 的「25 KB/讲」、`.LESSON-SPEC.md:62` 的正文字数上限与 `:99-106` 的串联表、`0018` 尾页的「下一讲：本课程到此结束」。
- 分 3 批交付：P1（30 天清单 + 0019 + 0022）、P2（0020 + 0021）、P3（0023 + 全量口径收口）。
- 不涉及 `server.mjs`、`lib/`、`public/` 的代码变更；不新增图片文件，只复用 `assets/img/` 现有 7 张公有领域作品；`courses/categories.json` 无需改动（课程已登记）。

## Capabilities

### New Capabilities

- `photography-curriculum`: 定义《日常摄影实践》的课程结构完整性、单讲内容与素材标准、练习路径（30 天清单）与文档口径一致性要求。

### Modified Capabilities

（无。项目目前没有任何既有 spec，本次不改变任何已有能力。）

## Impact

- 修改 `courses/photography/MISSION.md`、`NOTES.md`、`.LESSON-SPEC.md`、`lessons/0018-a-photographic-project.html`（尾页与串联）
- 新增 `courses/photography/lessons/0019–0023` 5 个 html、`courses/photography/reference/0004-30-day-practice.html`
- 新增/更新 `courses/photography/learning-records/` 若干条（记录本次扩写决策与未验证假设）
- 无服务端 / 前端代码变更，无依赖变化；门户扫描与静态导出逻辑自动收录新 html
- 实施依赖 `teach` 技能；验收依赖 `node --test` 与 `node scripts/export.mjs`
