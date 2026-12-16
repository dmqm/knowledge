# 拾页 · Shiye

一个**本地、手机友好**的阅读器：把你用 [`teach`](../../.agents/skills/teach) 技能产出的多个教学
workspace 聚合到一个入口，在 iPhone（Safari）上随手翻开、按图读完。

- 纯 **Node.js**，零第三方依赖（用内置 `http`）。
- 自动扫描 `courses/` 下的每个子目录（有 `MISSION.md` 或 `lessons/` 即视为一个主题）。
- 书架：首页默认是单本书封面墙，按分类分组、可筛选在读/未读/已完成与标签；右上角可切到合订本视图。阅读器滚到讲末继续下滑自动进入下一讲（单本内连续，跨册会明确提示），讲首继续上滑回到上一讲；分类总览在 `#/g/<id>`。
- 阅读：讲义、参考资料、学习记录、资源、备注。
- 计划：每讲标注字数与预计阅读时长（按 300 字/分钟估算），课程页一键继续。
- 可视化：每门课的路线图与机制图，先看结构，再读细节。
- 白天 / 夜间两种阅读模式，右上角一键切换，选择记在本地；首次打开跟随系统。
- 管理：学习进度标记、全站搜索、新建 / 删除主题。
- 默认**只监听本机**；要跨设备访问时显式开启局域网 / 加密码。

## 快速开始

```powershell
# 在本目录（C:\Users\admin\knowledge）下
node server.mjs
```

然后浏览器打开 <http://127.0.0.1:4321>。
Windows 上也可以双击 `start.cmd`。

## 在 iPhone 上访问

**方式一（推荐，安全）：局域网 + 密码**

```powershell
node server.mjs --host 0.0.0.0 --password "你的密码"
```

在手机浏览器访问 `http://<电脑局域网IP>:4321`，输入密码即可。
查电脑局域网 IP：`ipconfig` 看 `IPv4 地址`（形如 `192.168.x.x`）。
> 前提：手机与电脑在同一 Wi-Fi；Windows 防火墙需放行 Node（首次运行会弹窗，选"允许"）。

**方式二：随时随地（出门 / 4G-5G）** — 用隧道，无需公网 IP、不必暴露端口：

- [Tailscale](https://tailscale.com)：电脑和 iPhone 各装一个，登录同一账号，用电脑的 Tailscale IP 访问。私网加密，最省心。
- [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/)：`cloudflared tunnel --url http://127.0.0.1:4321` 得到一个临时 HTTPS 地址，可再加 Cloudflare Access 做登录保护。

无论哪种，都**务必设置 `--password`**。

## 发布到 GitHub Pages（手机随时随地阅读）

把拾页发布成一个**只读**静态站点，手机随时能看。阅读进度记在浏览器本地，
`git push` 后自动重新构建发布。

**一次性设置（只做一次）：**

1. 在 GitHub 新建一个 **public** 仓库（例如 `shiye`）。
2. 在本地 `knowledge/` 目录把代码推上去（首次需关联远程仓库）。
3. 仓库 **Settings → Pages → Source** 选 **GitHub Actions**。
4. 等一次 Action 跑完，手机打开 `https://<你的用户名>.github.io/<仓库名>/`。

**以后更新：** 在 `courses/` 里增改内容后 `git commit && git push`，GitHub 会自动重新构建发布。

**本地预览发布效果：**

```powershell
node scripts/export.mjs   # 生成 dist/
npx --yes serve dist      # 用任意静态服务器打开
```

**检查课程图表密度：**

```powershell
node scripts/audit-visuals.mjs                  # 全量：手绘图覆盖率、缺口、违规、提示
node scripts/audit-visuals.mjs --course rsi     # 单门课
node scripts/audit-visuals.mjs --baseline       # 只看基线统计（跳过缺口与覆盖判定）
node scripts/audit-visuals.mjs --json           # 机器可读
node scripts/add-visual-roadmaps.mjs --write --course rsi  # 给单图讲补“本讲路线”
```

审计把「本讲路线」图与手绘机制图分开统计：每门课至少 60% 的讲义要含手绘图，
路线图不计入；报告同时列出手绘图总数与含 2 张以上手绘图的讲数。
`main` 推送触发 Pages 构建时会先跑这条命令，失败即不发布。

**检查封面插图：**

```powershell
node scripts/audit-covers.mjs                   # 全量：覆盖、唯一性、单色/画布/体积
node scripts/audit-covers.mjs --course rsi      # 单门课
node scripts/audit-covers.mjs --json            # 机器可读
```

每门课在 `courses/<id>/cover.svg` 放一张独立封面：`viewBox="0 0 100 100"`、
只画白色、用透明度分层。前端把它当遮罩，用课程的分组色着色，所以深浅主题共用同一张图；
写主题色、渐变、文字或外链会被审计拒绝。Pages 构建会在图表审计之后、导出之前再跑一遍。

**检查课程标准（新课程必须通过）：**

```powershell
node scripts/audit-standard.mjs                 # 结构/目录登记/元数据/字数
node scripts/audit-standard.mjs --course rsi    # 单门课
node scripts/audit-standard.mjs --json          # 机器可读
npm run audit                                   # 标准 + 图表 + 封面 三项审计
npm test                                        # 全量测试
```

标准全文与新增课程流程见 [`docs/course-standard.md`](docs/course-standard.md)。历史课程在
`scripts/standard-baseline.json` 里的欠账可豁免（只减不增），新课程与新讲义一律按标准执行；
Pages 构建会依次跑测试、三项审计，任何一步失败都不会发布。

静态版**只读**：不能新建 / 删除主题（那由 agent 用 `teach` 在本地生成），
进度存在每台设备各自的浏览器里。技术细节见 `AGENTS.md`。

## 用 teach 生成课程内容

每个主题就是 `courses/` 下的一个目录。用 `teach` 技能在那里产出内容即可：

```powershell
# 在 OpenCode 中把工作目录切到某个主题目录，然后运行 /teach
# 例如： C:\Users\admin\knowledge\courses\rust
```

`teach` 会写入 `MISSION.md`、`lessons/*.html`、`reference/*.html`、`learning-records/*.md`
等，拾页会自动收录，无需手动登记。

首页默认按单本书展示，分类与合订本来自 `courses/categories.json` 的课程组。每个分组有稳定的 `id`，
`groups[].courses` 的数组顺序就是册序和连续阅读顺序；组详情、整组进度与续读都由它派生。
新增主题后，把它的目录名按阅读顺序加进某个 `groups[].courses`；没登记的课程只在存在时
落到末尾的「更多主题」。这个文件需要一起提交，静态发布才会拿到同样的分组。

课程组进度从每门课已有的讲义进度聚合，不新增存储格式或写接口：服务器读取 `progress.json`，
静态版读取浏览器本地进度。打开 `#/g/<id>` 可看组说明、整体进度和按册卡片（每册可进单书页或续读）；
单书页 `#/c/<id>` 列出本书目录与本组其它册。阅读器目录默认只列当前这本书，可切到整组合订本；
滚到讲末继续下滑会自动完成当前讲并进入下一讲，跨册时明确提示下一册；在讲首继续上滑回到上一讲末尾，
轻触正文可切换顶栏显隐，`‹ 返回` 回到进入阅读器前的课程页或总览页。
静态导出会写出同样结构的 `api/groups/<id>.json`，并在 `api/courses.json` 顶层发布 `groups`。

## 配置

`config.json`（可被命令行参数与环境变量覆盖，优先级：参数 > 环境变量 > config.json）：

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| `host` | `127.0.0.1` | 监听地址，`0.0.0.0` 表示局域网可达 |
| `port` | `4321` | 端口 |
| `password` | `""` | 访问密码（留空=不校验） |
| `contentRoot` | `./courses` | 课程内容根目录 |

命令行：`--host` `--port` `--password` `--content` `--no-password`
环境变量：`LC_HOST` `LC_PORT` `LC_PASSWORD` `LC_CONTENT_ROOT`

## 目录结构

```
knowledge/
├─ server.mjs          # HTTP 服务 + API + 鉴权
├─ lib/                # scan / store / auth / markdown
├─ public/             # 前端（index.html / app.js / styles.css）
├─ courses/            # 每个子目录 = 一个 teach 主题
│  └─ categories.json  # 课程组/合订本、册序与课程元数据（不提交会全部归到「更多主题」）
├─ data/               # progress.json（进度）、secret（会话密钥）
└─ config.json
```

## HTTP API（供参考 / 二次开发）

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/state` | 登录状态、内容根目录 |
| POST | `/api/login` `{password}` | 登录，下发会话 Cookie |
| POST | `/api/logout` | 退出 |
| GET | `/api/courses` | 全部主题（含进度摘要） |
| GET | `/api/groups/:id` | 课程组详情（按册课程、讲次、组进度） |
| POST | `/api/courses` `{name}` | 新建主题（生成 workspace 骨架） |
| GET | `/api/courses/:id` | 主题详情（含渲染后的 Markdown） |
| DELETE | `/api/courses/:id` | 删除主题（移入 `courses/.trash`） |
| POST | `/api/progress` `{course,file,status}` | 标记讲义 `done` / `none` |
| GET | `/api/search?q=` | 全站搜索 |
| GET | `/files/:id/...` | 讲义 / 参考原件（供阅读器 iframe 加载） |
