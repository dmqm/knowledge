# Proposal

## Why

《日常摄影实践》已完成 23 讲扩写，但深度审计发现三类结构性缺口，且都不是"字数不够"：单讲体量 22/23 讲已达 `.LESSON-SPEC.md:62` 的 3000–8000 字标准，问题在单讲完整性与素材多样性——

1. `0009-two-cameras.html` 只有 1998 字（低于本课程自身下限），且其"器材分工"段落与 `0018-a-photographic-project.html:148-159` 成段重复，同一判断出现两个出处。
2. `0002 / 0007 / 0008` 的 `.card` 内容是概念卡与话术卡，不是 `.LESSON-SPEC.md:77` 要求的动手练习块；其中 0007 是全课最长讲之一（6233 字）却没有拍摄任务。
3. 真实照片只覆盖 8 讲，7 张公有领域作品被跨讲引用 12 次（兰格/海因、亚当斯、迈布里奇各重复三轮），另外 15 讲无真实照片，与 `MISSION.md:28`「真实照片 + 内联 SVG」的定位不符；而 `photography-curriculum` 现有 spec 明文禁止新增图片文件，等于把问题固化成了规范。

口径冻结在 23 讲 + 4 份速查之后，现在是补齐这四项、而不是重写课程的时候。

## What Changes

- **0009 补足与去重**：改写为 ≥3000 字，删去与 0018 重复的器材分工段落，只保留一个权威出处（分工判断留在 0009，0018 改为一句回指），并补上缺的"两台机各自的失败模式"一节。
- **0002 / 0007 / 0008 增加练习块**：各补一个 `.card` 动手练习，含具体任务、可量化的完成标准和时长估计，与全课其余 20 讲的练习块同构。
- **新增 6–8 张公有领域照片**：落 `assets/img/_originals/`（原图）与 `assets/img/opt/`（640/1000 webp + jpg），在 `assets/CREDITS.md` 登记作者、作品名、来源页与许可；优先投向光线、构图、人像、街拍、食物、近摄、输出这 6–8 讲，每张配一段"这张图在教你什么"的解读，不做无解读的凑数配图。
- **修改 spec 的素材约束**：把"只复用已登记作品、不得新增图片文件"改为"允许新增、但必须来自公有领域并在 CREDITS.md 登记、外部来源页实测可达"。
- **口径同步**：`MISSION.md`、`NOTES.md`、`.LESSON-SPEC.md` 同步图片策略与单讲下限；`RESOURCES.md` 登记新增作品的来源页。
- **明确不做**：不新增讲次，不改 23 讲 + 4 速查结构，不触碰阅读器与服务端代码，不引入非公有领域素材。

## Capabilities

### New Capabilities

（无）

### Modified Capabilities

- `photography-curriculum`: 修改「素材与事实约束」——允许新增已登记的公有领域作品并扩展图片覆盖范围；新增「单讲练习块」与「跨讲不成段重复」两条要求，使 0009 的体量缺口与 0002/0007/0008 的练习缺口成为可校验约束，而非一次性修补。

## Impact

- 内容文件：`courses/photography/lessons/0009-two-cameras.html`、`0018-a-photographic-project.html`（去重回指）、`0002` / `0007` / `0008`（练习块），以及 6–8 讲的新增图片引用。
- 素材文件：`courses/photography/assets/img/_originals/`、`assets/img/opt/`、`assets/CREDITS.md`、`RESOURCES.md`。
- 口径文件：`courses/photography/MISSION.md`、`NOTES.md`、`.LESSON-SPEC.md`。
- 规范：`openspec/specs/photography-curriculum/spec.md`（archive 时同步）。
- 外部依赖：新增照片的公有领域来源页需联网实测可达；不引入任何构建依赖。
