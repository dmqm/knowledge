# Tasks

## 1. 单讲补齐与去重

- [x] 1.1 改写 `lessons/0009-two-cameras.html`：新增「两台机各自的失败模式」一节（含 1 张 SVG），删去与 0018 重复的分工叙述；验收：`node -e "const s=require('fs').readFileSync('courses/photography/lessons/0009-two-cameras.html','utf8').replace(/<svg[\s\S]*?<\/svg>/gi,'').replace(/<[^>]+>/g,'');console.log((s.match(/[\u4e00-\u9fa5]/g)||[]).length)"` ≥ 3200，且 SVG 数 ≥ 3
- [x] 1.2 把 `lessons/0018-a-photographic-project.html:148-159` 的分工叙述改为一句回指（链接到 0009 对应锚点）；验收：`Select-String 0018 -Pattern 'iPhone Air 的位置|Osmo Pocket 4 的位置'` 无匹配，且存在指向 0009 的链接
- [x] 1.3 为 `0002` / `0007` / `0008` 各新增一个 `.card` 练习块（任务 + 可量化完成标准 + 时长）；写前查 `reference/0004-30-day-practice.html` 避免重复；验收：每讲 `class="card"` 中恰有一个以「练习（」开头，且三讲任务文本互不相同

## 2. 作品替换与新增

- [x] 2.1 按 design.md 第 1 节选定 6 件公有领域作品，逐件实测来源页可达并记入 `courses/photography/RESOURCES.md`；验收：`RESOURCES.md` 含 6 条新记录，每条有来源 URL 与许可标识，抽查 3 条 `curl -I` 返回 200
- [x] 2.2 下载原图到 `assets/img/_originals/`，用 Pillow 或 ffmpeg 生成 640/1000 webp 与 jpg（本机无 ImageMagick）；验收：6 件各 4 个文件齐全，webp ≤120 KB、jpg ≤250 KB
- [x] 2.3 把 0008 的亚当斯引用替换为选定作品，保证每件作品被引讲次 ≤2；验收：全课检索各作品 slug，任一不超过 2 个讲次
- [x] 2.4 在 0005 / 0015 / 0019 / 0020 / 0022 插入新照片 `<figure>`（结构照 design.md 第 4 节），每张配一段解读；验收：五讲各新增 1 个 `<figure>`，`<figcaption>` 内含作品名、作者年份与解读句
- [x] 2.5 在 `assets/CREDITS.md` 登记 6 件新作品的作者、作品名、年份、来源页与许可；验收：`CREDITS.md` 条目数与原图文件数一致，逐条可对上

## 3. 口径与文档同步

- [x] 3.1 修改 `MISSION.md`、`NOTES.md`、`.LESSON-SPEC.md` 中「只复用已登记作品 / 不得新增图片文件」的表述为「允许新增公有领域作品并登记」，并写清单讲练习与字数下限；验收：`Select-String -Path courses/photography/*.md -Pattern '不得新增图片'` 无匹配
- [x] 3.2 更新 `RESOURCES.md` 的素材来源小节，汇总本次新增作品的获取方式；验收：新增 6 条与 2.1 记录一致

## 4. 集成验收

- [x] 4.1 逐讲机械校验：23 讲各含 1 个练习块、3 个 `<details>`、≥2 个 `<svg>`、正文 3000–8000 字；验收：写一次性 `node -e` 检查脚本跑出 23/23 通过，输出落 `AppData\Local\Temp\opencode\20261211-photography-depth\verify.txt`
- [x] 4.2 段落级重复筛查（连续三句以上相似）；验收：脚本输出无三讲以上重复段落，命中项已改写
- [x] 4.3 跑 `node --test` 与 `node scripts/export.mjs`；验收：测试全绿、导出无异常，`dist/` 中新增图片可见
- [x] 4.4 跑 `openspec validate deepen-photography-course --strict`；验收：退出码 0

## Workflow follow-up

- 变更验收通过后，按 OpenSpec 流程 archive，把 delta 合并进 `openspec/specs/photography-curriculum/spec.md`。
