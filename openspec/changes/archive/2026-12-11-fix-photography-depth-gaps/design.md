# Design

## Context

现状与动机见 `proposal.md`。以下只列实现这条路径需要的事实：

- 课程已有完整的前端约定：图片用 `<figure><picture>`，webp 两档（640/1000）+ jpg 兜底，`<figcaption>` 里先给作品名与作者年份、再给一段解读（例：`0006-light-direction-and-texture.html` 中 Cameron 达尔文肖像）。新照片必须复用这套结构与 `assets/style.css` 既有类名。
- 仓库**没有**图片处理脚本，现有 `assets/img/opt/` 的 webp 是历史一次生成的；本次不引入 JS 依赖，在 apply 时用本机 Pillow 13 或 ffmpeg（本机无 ImageMagick）生成，命令写进 RESOURCES.md。
- 现有作品复用情况（实测）：兰格、海因在 0007 与 0021 各出现一次；亚当斯在 0006/0008/0016；迈布里奇在 0003/0018。这与新加的「同一作品不超过 2 讲」冲突，必须在本次一并拆开。
- `0009-two-cameras.html` 的 h2 结构为 7 节，缺「两台机各自的失败模式」；`0018:148-159` 的分工叙述与 `0009:110-159` 重复。
- `.LESSON-SPEC.md:77` 规定每讲结构为 h2 → 一个 `.card` 练习 → `.quiz` 三自测；现有 0002/0007/0008 的 `.card` 不是练习。

## Goals / Non-Goals

**Goals**

- 让 23 讲在「练习块」「不重复」「作品复用上限」三条上一致，而不只是修好被点名的 4 讲。
- 新照片的选择标准是可教学性（能指着图讲清一个判断），不是有名。

**Non-Goals**

- 不改阅读器渲染逻辑、不改 `public/` 与 `server.mjs`；图片仍是相对路径静态资源。
- 不重新压缩现有 7 件作品（除非拆分复用需要换图）。
- 不在本次重写 30 天练习清单；新练习块不得与清单既有任务重复。

## Decisions

### 1. 新增 6 件作品，其中 1 件用于消除超额复用

实测现有作品的跨讲分布：`adams-mt-williamson` 在 0006/0008/0016 三讲，`lange` 与 `hine` 各在 0007/0021 两讲，`muybridge` 在 0003/0018 两讲。按「同一作品不超过 2 讲」的口径，只有亚当斯超额，其余两讲即合规，不做无谓替换。

| 讲次 | 处置 | 用途 |
|---|---|---|
| 0005 构图四个决定 | 新增 1 件 | 用一张能看清"主体/前景/背景层级"的纪实作品讲取景取舍 |
| 0008 选片与影调 | 替换亚当斯 | 现有亚当斯跨 3 讲；0008 改用一张高反差、适合讲影调取舍的作品（0006/0016 保留亚当斯） |
| 0015 构图进阶 | 新增 1 件 | 讲重复、对称、引导线 |
| 0019 近摄小物 | 新增 1 件 | 讲尺度与细节 |
| 0020 饭桌食物 | 新增 1 件 | 讲顶光/侧光对食物质感的影响 |
| 0022 输出与打印 | 新增 1 件 | 讲纸张/反差在成片上的表现 |

合计 6 件新增（5 件投向无照片的讲次，1 件替换 0008）。改完后每件作品被引讲次 ≤2。

**备选**：一次性新增 15 件覆盖全部讲次——被否，器材/流程类讲次找不到贴切作品，会变成凑数配图，且仓体膨胀。

### 2. 素材来源与许可判定

只用三类来源，且页面自身标注公有领域：Library of Congress（明确 "Public Domain"）、MoMA/大都会的 Open Access、Wikimedia Commons 上 PD-old / PD-US 作品。判定时读来源页的许可字段，不靠二手转载；每件在 `assets/CREDITS.md` 记作者、作品名、年份、来源页、许可标识。来源页在 apply 时用 HTTP 实测，记入 `RESOURCES.md`。

**备选**：只扩展现有 7 件作品——被否，正是要解决的问题。

### 3. 图片处理流程（不新增依赖）

原图落 `assets/img/_originals/<slug>.<ext>`，用 Pillow 生成 `opt/<slug>-640.webp`、`<slug>-1000.webp` 与 `<slug>.jpg`（jpg 长边 1280，质量 82）。命令形如：

```
python -c "from PIL import Image;im=Image.open('<src>').convert('RGB');w,h=im.size
for n,q in ((640,78),(1000,78)):
    im.resize((n,round(h*n/w)),Image.LANCZOS).save(f'opt/<slug>-{n}.webp','WEBP',quality=q)
im.resize((1280,round(h*1280/w)),Image.LANCZOS).save('opt/<slug>.jpg','JPEG',quality=82,optimize=True)"
```

单张 webp ≤120 KB、jpg ≤250 KB；超出则降质量重跑。本机无 ImageMagick，ffmpeg 作为备选方案，不引入 npm 依赖。

### 4. HTML 结构对齐现有约定

新照片复用 `<figure><picture><source type="image/webp" srcset="...640.webp 640w, ...1000.webp 1000w" sizes="(max-width: 720px) 100vw, 704px"><img src="...jpg" width height loading="lazy" decoding="async" alt="中文描述"></picture><figcaption><b>作品名</b>——作者 摄于 年份。解读……</figcaption></figure>`。`width`/`height` 取 jpg 实际像素，避免布局跳动；`alt` 写画面内容，不写「一张照片」。

### 5. 0009 补足与 0018 去重

0009 新增一节「两台机各自的失败模式」（iPhone Air 的数码裁切与夜景涂抹、Pocket 4 的云台漂移与低光噪点），配一张 SVG，正文补到 3200 字以上；`0018:148-159` 改为一段回指，指向 0009 的权威段落，只保留本周排期需要的机器选择结论。

**备选**：把分工搬去 0018——被否，0009 就是以器材为题的讲次，权威出处应在这里。

### 6. 练习块补写

0002（用不同光圈拍同一组静物，比较背景可辨程度）、0007（同一被摄者，换三种光线方向各一张）、0008（从本人相册里删掉一半、再挑十张），每个带完成标准与 15–20 分钟时长，格式与其余 20 讲一致；写前查 `reference/0004-30-day-practice.html`，避免与既有日任务重复。

## Risks / Trade-offs

- [公有领域判定错误] → 只接受来源页自带 PD 标识的三类机构；拿不准的换作品，不在 CREDITS 里写推测性许可。
- [新增图片拖大仓库] → 体积硬上限 + 只保留原图与三档产物；导出时 `_originals/` 已被 export.mjs 跳过。
- [「成段重复」判定主观] → 用段落级三句以上 n-gram 比对做机械筛查，只处理机器能指出的段落，不做全课文风重写。
- [新照片与讲次知识点不贴合] → 每条新增必须有解读句；解读写不出具体判断的照片直接换。
- [改动既有公开契约?] 无：课程内容是静态文件，接口与数据结构不变。

## Migration Plan

1. 先补 0009 + 0018 去重 + 三个练习块（纯文本改动，可独立验收）。
2. 再落 7 件作品（图片 + 引用 + CREDITS + RESOURCES）。
3. 最后同步 MISSION/NOTES/.LESSON-SPEC 口径，跑 `node --test` 与 `node scripts/export.mjs`。

回滚：全部为 git 可回滚文件，无数据迁移；图片回滚时同时删 `_originals` 与 `opt` 对应文件。

## Open Questions

- 7 件作品的具体选件在 apply 时定，但必须满足上面第 2 条的许可与可达条件；若某讲找不到贴合作品，优先改用 SVG 图解并在 tasks 中记为「未配图，理由」。
