# AGENTS.md

给在这个仓库里工作的 agent 的说明。

**这是什么**:**拾页**——一个**本地、手机友好**的阅读器(不是编辑器),把 `teach` 技能产出的
多个教学 workspace 聚合到一个入口。纯 Node.js(>=18),**零第三方依赖**——只用内置模块,
加依赖等于改架构,先说明。内容 = `courses/` 下的每个子目录(一门主题/课程)。

## 命令(已实测)

```powershell
node server.mjs                        # http://127.0.0.1:4321
node server.mjs --host 0.0.0.0 --password "xxx"
node --test                            # 全量:177 个用例,约 9s;node scripts/icons.mjs 重生成 PWA 图标
node --test tests/store.test.mjs       # 单文件
node scripts/audit-standard.mjs        # 课程标准:结构/目录/元数据/字数(基线豁免历史欠账)
node scripts/audit-visuals.mjs         # 图表审计:手绘图覆盖率、缺口、违规、提示
node scripts/audit-covers.mjs          # 封面审计:覆盖、唯一性、单色/画布/体积
npm run audit                          # 课程标准 + 图表 + 封面 三项审计一起跑
node scripts/export.mjs                # 生成 dist/(静态发布产物)
npx --yes serve dist                   # 本地预览静态版
```

`package.json` 映射 `start / export / test / audit / check`;没有 build、lint、typecheck、codegen 步骤。
课程标准与流程见 `docs/course-standard.md`(新课程必须遵守,`scripts/standard-baseline.json`
只冻结历史欠账且只减不增)。CI(`.github/workflows/pages.yml`)用 Node 22,`main` 上 push 先跑
全量测试、课程标准审计、图表审计与封面审计,再导出并发布到 Pages;任一失败即停止发布。

## 分层(不看代码就会猜错的)

- `server.mjs` — 唯一服务入口:配置加载、鉴权、路由、静态文件。
- `lib/scan.mjs` 扫描/读取/搜索主题;`lib/store.mjs` 进度存储;`lib/auth.mjs` 会话;
  `lib/md.mjs` Markdown;`lib/safe-path.mjs` **路径包含判断,服务器与导出器共用**。
- `public/route-logic.js` — 无 DOM 的纯路由/URL 帮助函数,**浏览器与 `node --test` 都 import**。
  新增导航/URL 逻辑放这里,别写进 `app.js`,否则测不了。
- `public/figure-scale.js` — 由 `viewBox` 与最小字号计算 SVG 的窄屏 `min-width`,
  同样浏览器与测试共用;阅读器注入讲义后调用,别在 CSS 里按宽度前缀写死。
- `tests/*.test.mjs` — 全 `node:test`;`tests/helpers.mjs` 会起真实 HTTP 服务(临时端口 +
  `os.tmpdir()` 下的临时目录)。
- `docs/superpowers/` — 历史设计文档(如 Pages 发布设计),不是规范,以代码为准。

## 改动时的硬约束

- **安全不变量,不许放松**:课程 id 必须是 `courses/` 下的单段目录名;校验走
  `isSafeCourseId()`(拒绝点开头、`..`、原型键、Windows 设备名/保留字符)。
  所有路径判断用 `lib/safe-path.mjs` 的 `realPath()` + `isSameOrInside()`
  (**realpath 包含关系**,不是字符串前缀),无法解析时失败即拒绝。新代码不要自己写
  `startsWith`。
- **`public/index.html` 里四个绝对路径字面量**(`href="/assets/styles.css"`、`/assets/favicon.svg`、
  `/assets/apple-touch-icon.png`、`src="/assets/app.js"`)是 `scripts/export.mjs` 用 `.replace()`
  改写的锚点;字符串对不上会**抛错中断 CI**。改 head / script 标签时保持原样,别顺手改成相对路径。
- 静态版靠导出时写入的 `assets/config.js`(`window.__LC_STATIC__ = true;`)切换数据源。
  改前端时两种模式都要能跑:静态模式不许依赖服务器 API,服务器模式不许依赖静态 JSON。
- 导出目标目录不许与仓库任意顶层目录重叠(`export.mjs` 会抛);镜像整门课到 `files/<id>/`
  时跳过点开头、`*.bak`、`_originals/`。
- 进度写入必须串行化 + 原子替换;`progress.json` 损坏时备份并**显式告警**,不许静默合并。
- `config.json` 存在但损坏 → 拒绝启动,不得退化成无密码。`data/`(progress.json、secret)、
  `config.json`、`dist/`、`courses/.trash/` 已 gitignore,不要 `-f` 加进来。

## 加课程 / 写内容

内容只能由 agent 用 `teach` 技能生成,**不要手写文件,也不走界面**(界面没有"新建"入口):

1. 工作目录切到 `courses/<主题>/` 跑 `teach`,产出 `MISSION.md`、`lessons/*.html`、
   `reference/*.html`、`learning-records/*.md`;含 `MISSION.md` 或 `lessons/` 即被自动收录。
2. 要分组就把目录名加进 `courses/categories.json` 的 `groups[].courses`(该文件要提交);
   数组顺序就是合订本的册序与阅读顺序;没登记的落到首页「更多主题」。
   分组按《中国图书馆分类法》(中图法) 组织,**新课程必须归入下列现有分组之一**,追加到该组
   `courses` 末尾;只有 12 组都不合适时才按中图法基本大类新建组:

   | 组 id | 组名 | 中图类 | 范围 |
   | --- | --- | --- | --- |
   | `a-marxism-mao` | A 马克思主义与毛泽东思想 | A4 | 《毛泽东选集》精读 |
   | `b-philosophy-psychology` | B 哲学与心理 | B84 | 心理学、认知与决策偏误 |
   | `c-society-relationships` | C 社会与关系 | C913.1 | 亲密关系、婚姻与家庭 |
   | `f-economy-finance` | F 经济与金融 | F0/F8 | 经济学、投资、金融与房产 |
   | `f27-business-operations` | F27 企业与运营 | F27 | 产品、运营与公司分析 |
   | `g-culture-sports` | G 文化与体育 | G206/G8 | 媒介批判、传播与体育健身 |
   | `i-literature` | I 文学 | I054 | 小说与写作 |
   | `j-art` | J 艺术 | J4/J9 | 摄影、影视与短剧 |
   | `r-medicine-health` | R 医学与健康 | R1 | 营养、代谢、护肤与睡眠 |
   | `s-agriculture-life` | S 农业与生活 | S829 | 宠物照护 |
   | `t-computing-communication` | T 计算机与通信 | TP18/TP391/TN919 | AI、图像生成与实时通信 |
   | `u-transport` | U 交通运输 | U471 | 驾驶与出行 |

   组名保留 `类号 + 中文类名`,本组 `description` 以 `中图法 <类号>：` 开头;不要自造
   「AI」之类独立大类——人工智能属 TP18,归 T;计算机应用属 TP39;计算数学属 O24。
   新建组时 id 用小写安全 slug,`node --test tests/catalog.test.mjs` 会校验每门课恰好登记一次。
3. 想临时不发布也不出现在列表:目录名以 `.` 开头(扫描跳过)。
4. 每门课必须有一张 `cover.svg`(独立、不重样):`viewBox="0 0 100 100"`,只画白色
   (`#fff`)并用透明度做层次;前端把它当 CSS 遮罩染成分组色,所以**不要写主题色、渐变、
   `<text>`、`<script>`、`<image>` 或外链**。改完跑 `node scripts/audit-covers.mjs`。
5. 新课程与新增讲义必须满足课程标准(全文与流程见 `docs/course-standard.md`):
   课程目录要有 `MISSION.md`、`lessons/`、`reference/`、`learning-records/`、`cover.svg`;
   讲义首个非空白内容必须是 `<!-- lc-lesson v1 -->` 并通过内容契约;单讲正文字数
   2500–4000 字(`lib/scan.mjs` 的 `words` 口径);`categories.json` 里 `tags` 2–4 个短词、
   `summary` ≤30 字。提交前必须通过 `npm run audit`(或 `node scripts/audit-standard.mjs
   --course <id>`),CI 会强制跑测试 + 三项审计。`scripts/standard-baseline.json` 只豁免
   历史课程已存在的字数/reference/learning-records 欠账,基线只减不增,新课程与新讲义
   永远不在豁免内;`--update-baseline` 只能清理过期条目。
6. `teach` / `show-me` 不在技能默认列表,装在 `C:\Users\admin\.agents\skills\` 下。

`courses/categories.json` 是全部课程元数据的唯一入口(该文件要提交),新字段全部可选,
旧版只有 `groups[].name/courses` 的文件继续可用:

```json
{
  "groups": [
    {
      "id": "b-philosophy-psychology",
      "name": "B 哲学与心理",
      "description": "中图法 B84：认知偏误与心理学七讲",
      "order": 1,
      "color": "mind",
      "courses": ["thinking-fast-and-slow", "psychology-01-foundations"]
    }
  ],
  "series": [
    {
      "name": "情感与关系",
      "courses": ["intimate-relationships-01-foundations", "intimate-relationships-02-self"]
    }
  ],
  "courses": {
    "duan-yongping": {
      "tags": ["投资", "商业"],
      "summary": "把「买股票就是买公司」拆成判断顺序",
      "related": ["inside-the-system"]
    }
  }
}
```

- `groups[]`:每个分组就是一个课程组/合订本。`id` 是稳定、安全、唯一的单段名,用于
  `#/g/<id>` 路由与静态 `api/groups/<id>.json` 文件名;缺省时按名称确定性推导。
  `courses` 的数组顺序就是册序与连续阅读顺序,不存在或重复的课程会被忽略。
  `description` 是首页与总览页的组说明(≤30 字);`order` 决定分组先后(缺省按数组顺序);
  `color` 只能取 `wealth / economy / mind / body / aesthetic / media / net`,缺省或未知 token
  回退中性色,新增分组不要再往 `public/app.js` 里加颜色常量。
  未登记到任何分组的课程只会在存在时归入末尾的合成组 `id: "more"`(「更多主题」)。
- `series[]`:顶层数组,`courses` 的顺序就是阅读顺序,扫描器据此推导每门课的 `prev`/`next`
  与 `series` 名称/序号,不必逐课手写;6 门亲密关系课就是这样登记的。
- `courses`:按课程 id 声明 `tags`(2–4 个中文短词)与一句话 `summary`(≤30 字);
  `related` 是人工强关联(同组与共享标签已自动补齐,这里只写确有把握的跨组关联),
  `prev`/`next` 可覆盖系列推导值。引用不存在的 id 会被忽略,不会产生幽灵课程。

内容标准:**一开始就按整本书深度写**,单讲正文 2500–4000 字,讲「机制 + 真实案例 + 决策链」;
每页配内联 SVG 示意图(离线可用、跟随主题、**不写死颜色**);外部资源 URL 必须查证可达,
不许凭记忆编。

## 课程组 / 合订本

- `lib/scan.mjs` 的 `buildGroups(catalog, courses)` 输出目录里的 `groups` 摘要(含 `id`、
  `courses`、`courseCount`、`lessonCount`);`buildGroupDetail(group, courses)` 输出组详情与
  按册序展平的讲义序列。`GET /api/courses` 与静态 `api/courses.json` 顶层都返回 `groups`;
  课程摘要与详情透传 `group`、`groupId`、`groupIndex`、`groupTotal`。
- `GET /api/groups/:id` 与静态 `api/groups/<id>.json` 是同一份组详情结构(静态版不带进度);
  `id` 必须经 `isSafeCourseId()` 校验,非法返回 400,不存在返回 404。静态导出写组文件前
  同样校验 id 安全且不重复。
- 路由:`#/g/<id>` 是课程组总览页(组说明、整组进度、按册目录、主入口);阅读路由仍是
  `#/read/<courseId>/<kind>/<file>`,不把组 id 塞进 URL。阅读器目录按册分组,上一讲/下一讲
  跨册连续,首尾按钮禁用;参考资料与学习记录仍在当前课程内。
- 组进度、完成状态与续读目标全部由既有单课进度(`progress.json` / 静态 `localStorage`)与
  `lastRead` 现算,不新增写接口,也不改 `progress.json` 结构。`public/route-logic.js` 里的
  `groupStats` / `groupResumeTarget` / `groupLessonNav` / `groupMatchesTag` /
  `groupMatchesStatus` 是浏览器与测试共用的纯函数。

## Windows 坑

- 命令走 PowerShell,复杂引号容易搞乱 → 把命令写成临时 `.mjs` 脚本再 `node` 跑。
- 读写文本显式 UTF-8;大段内容别一次 `write`,分块写。
- `core.autocrlf` 会造成「`git status` 有改动、`git diff` 为空」的假改动,先看 diff 再决定。
- `git push` 的凭据来自仓库本地 `.git/config` 的 `credential.helper`(一个包装脚本,指向 Git 自带的
  GCM)。`credential.helper` 的值会被按空格切开,所以**不能直接写带空格的路径**,要用无空格的
  包装脚本转发。

## 协作偏好

- 默认直接做完、给结果,不逐步征求意见;需要澄清时一次问完。
- 用户常在手机上看 push 后的站点,而不是本地预览。
- 不打印密钥/密码;不修改 `.env`;破坏性命令先说明再执行;不为通过检查造假。
