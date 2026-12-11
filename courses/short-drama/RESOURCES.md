# 短剧制作资源清单（RESOURCES.md）

本课所有关键结论、数字与外链都从下面这些来源推出，不凭印象写。每条注明**标题、URL、对应讲次、核实日期、证据层级**与用途。所有 URL 于 **2026-12-11** 用 PowerShell `Invoke-WebRequest` 逐条实测（先 HEAD，失败或需确认正文时改 GET，桌面浏览器 UA），只保留返回 2xx 且能打开正文的条目；4xx/5xx、连接失败与反爬挑战页一律不收录。实测状态码清单见 `C:\Users\admin\AppData\Local\Temp\opencode\short-drama-links-p0.txt`。

证据层级只有五档，正文引用时按这五档标注：

1. **监管文件**：法律、行政法规、部门规章、广电总局通知与办法。用于备案、审核、许可、内容红线的判断。
2. **平台官方文档**：抖音/快手/微信开放平台与巨量引擎的规则、类目、结算文档。用于上线流程、资质、结算与素材规范。
3. **行业报告**：中国网络视听节目服务协会等机构发布的白皮书与研究报告。用于用户规模、题材结构、市场量级，不用于预测单个项目收益。
4. **同行评议或机构**：影视教育机构（StudioBinder、No Film School）的方法论文章、著作权集体管理组织（音著协）的许可说明。用于制作方法与授权路径，不当作行业数据。
5. **从业者经验**：个体或团队经验。正文出现时必须写明「这是经验」，并给出已知分歧。

> 说明：微信 `support.weixin.qq.com` 的短剧组件指引页返回 200 但正文为空（脚本渲染），按「能打开且能读到正文」的标准本次不收录；微信侧的备案与提审要求改用 `developers.weixin.qq.com` 的官方文档条目。`gov.cn` 民法典旧路径（`/xinwen/2020-06/01/content_5516649.htm`）实测 404，改用中央网信办发布的同一全文。

## 第 1 讲 · 短剧是什么与商业模式（lessons/0001）

- [国家广播电视总局令第 16 号：微短剧发展管理办法（国务院公报 2026 年第 27 号）](https://www.gov.cn/gongbao/2026/issue_13006/202609/content_7082247.html)
  讲次 0001 · 核实 2026-12-11 · 证据层级：监管文件 · 用于：微短剧的法定定义（单集少于 20 分钟）、一类/二类/三类分类、备案公示与发行许可制度、第二十五条列举的禁止内容。正文引用条款号时以此全文为准；办法 2026-09-01 施行。
- [《中国微短剧行业发展白皮书（2025）》主要发现正式发布（中国网络视听节目服务协会）](http://www.cnsa.cn/art/2025/11/11/art_1955_47836.html)
  讲次 0001 · 核实 2026-12-11 · 证据层级：行业报告 · 用于：2025 年产业量级——相关企业 10.02 万家、预计全年竖屏剧约 4 万部、免费模式占市场约 66.3%、微短剧应用人均单日 120.5 分钟。讲义必须标注「2025 年 1–9 月口径、协会测算」，不当作审计数据。
- [短剧行业解决方案（抖音开放平台）](https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/open-capacity/solutions/vertical/micro-drama)
  讲次 0001 · 核实 2026-12-11 · 证据层级：平台官方文档 · 用于：抖音小程序的短剧链路——内容接入、审核备案、播放、授权分销与变现。用来说明「平台既是播出渠道也是审核与结算节点」，不引具体分账比例。
- [短剧行业解决方案（快手小程序文档）](https://open.kuaishou.com/docs/new_industry_solution/vertical_industry_solution/shortplay_solution)
  讲次 0001 · 核实 2026-12-11 · 证据层级：平台官方文档 · 用于：快手侧的准入与经营流程——需《广播电视节目制作经营许可证》、上线前完成小程序 ICP 备案、接入内容备案审核系统，支持付费订阅与授权分销。文档页标注更新于 2025-03-18。

## 第 2 讲 · 观众、题材与爆款要素（lessons/0002）

- [《精品微短剧创新发展趋势研究报告》发布（中国网络视听节目服务协会，2025-10-20）](http://www.cnsa.cn/art/2025/10/20/art_1955_47709.html)
  讲次 0002 · 核实 2026-12-11 · 证据层级：行业报告 · 用于：用户规模 6.62 亿、2025 年市场规模预计 677 亿元；「442」创作矩阵（强话题、强人设、强节奏、强冲突）；四家平台爱情题材标签占比 61%/63%/39%/40%。讲义只用来说明题材结构与要素假设，不把这些当作因果证明。
- [微短剧：6.96 亿用户「终极刷屏」是什么？（中国网络视听节目服务协会，2025-07-17）](http://www.cnsa.cn/art/2025/7/17/art_1955_47260.html)
  讲次 0002 · 核实 2026-12-11 · 证据层级：行业报告 · 用于：截至 2025 年 6 月用户 6.96 亿；年龄结构 18–30 岁 42.5%、40–59 岁 36.7%、60 岁以上 15.8%；以及红果短剧提到的「1–2 万元/分钟」精品成本区间（转述，需标明是平台方说法）。讲义用它讨论「受众不是单一人群」，不引单个爆款做归因。

## 第 3 讲 · 选题与合规边界（lessons/0003）

- [国家广播电视总局办公厅关于进一步加强网络微短剧管理 实施创作提升计划有关工作的通知（广电办发〔2022〕345 号）](https://www.nrta.gov.cn/art/2022/12/27/art_113_63062.html)
  讲次 0003 · 核实 2026-12-11 · 证据层级：监管文件 · 用于：小程序类微短剧专项整治的起点与创作提升计划；说明「题材红线不是平台自定，而是监管要求层层落地」。引用时注意该通知已被后续文件细化，不与 2026 年办法混用。
- [国家广播电视总局办公厅关于进一步统筹发展和安全促进网络微短剧行业健康繁荣发展的通知（广电办发〔2024〕35 号）](https://www.nrta.gov.cn/art/2025/2/5/art_113_70148.html)
  讲次 0003 · 核实 2026-12-11 · 证据层级：监管文件 · 用于：分类分层审核的具体门槛——重点微短剧（特殊题材或总投资 100 万元及以上等）、普通微短剧（30 万–100 万元）、其他微短剧（不足 30 万元且非重点推荐）；备案号格式与「2024-06-01 起未审核备案不得上网」。这是判断自己项目走哪条审核路径的主依据。
- [国家广播电视总局办公厅关于印发《「微短剧精品创作传播计划」实施方案》的通知（广电办发〔2026〕123 号）](https://www.nrta.gov.cn/art/2026/5/26/art_113_73378.html)
  讲次 0003 · 核实 2026-12-11 · 证据层级：监管文件 · 用于：监管鼓励的创作方向（「五个一批」、现实题材、传统文化、文旅融合等）与扶持申报机制。用来说明「选题合规不只是避雷，也包括对上鼓励方向」，不承诺入选。

## 第 4 讲 · 剧本结构：钩子、冲突与付费卡点（lessons/0004）

- [Three Act Structure in Film: Definition and Examples（StudioBinder）](https://studiobinder.com/blog/three-act-structure)
  讲次 0004 · 核实 2026-12-11 · 证据层级：同行评议或机构（影视教育机构）· 用于：三幕结构（建置、对抗、结局）与情节点位置；作为分集大纲的骨架参照。讲义需说明这是商业片常用模型，不是唯一正确结构。
- [8 Sequence Structure: The Ultimate Screenwriting Technique（StudioBinder）](https://studiobinder.com/blog/8-sequence-structure)
  讲次 0004 · 核实 2026-12-11 · 证据层级：同行评议或机构（影视教育机构）· 用于：把第二幕拆成八个序列，解决「中段塌陷」；对应短剧里 8–12 集的分段升级写法。
- [How to Write a Script Outline for Film and TV（StudioBinder）](https://studiobinder.com/blog/script-outline-template)
  讲次 0004 · 核实 2026-12-11 · 证据层级：同行评议或机构（影视教育机构）· 用于：大纲的字段与 beat 拆分方法；讲义据此给出一张可直接填写的分集大纲表（集号、钩子、冲突、反转、集末悬念、卡点）。

## 第 5 讲 · 人物、关系与台词（lessons/0005）

- [6 Essential Screenwriting Tips for Writing Better Movie Dialogue（StudioBinder）](https://studiobinder.com/blog/6-essential-screenwriting-tips-for-writing-better-movie-dialogue)
  讲次 0005 · 核实 2026-12-11 · 证据层级：同行评议或机构（影视教育机构）· 用于：台词要服务人物与冲突、避免「信息播报式」对白；讲义把它转成「一句台词删三个字」的改写练习。
- [How to Write Dialogue: Examples & Techniques（StudioBinder）](https://studiobinder.com/blog/how-to-write-dialogue-in-a-story)
  讲次 0005 · 核实 2026-12-11 · 证据层级：同行评议或机构（影视教育机构）· 用于：潜台词、目标—障碍—策略的对话设计；讲义用同一场景的「扁平版 / 有潜台词版」做前后对比。

## 第 6 讲 · 分镜与竖屏镜头语言（lessons/0006）

- [How to Shoot Vertical Video: Dimensions & Size Guide（StudioBinder）](https://studiobinder.com/blog/vertical-video)
  讲次 0006 · 核实 2026-12-11 · 证据层级：同行评议或机构（影视教育机构）· 用于：9:16 竖屏的画幅、分辨率与构图差异（人物占画面比例、头部留白、字幕安全区）；讲义据此给出竖屏分镜的取景检查项。
- [Storyboard Composition: Layout, Format, and Framing（StudioBinder）](https://www.studiobinder.com/blog/storyboard-composition-techniques/)
  讲次 0006 · 核实 2026-12-11 · 证据层级：同行评议或机构（影视教育机构）· 用于：景别、机位角度、构图与运动的标注方法；分镜表字段以此为准。
- [Shot List vs Storyboard — And Why You Need Both（StudioBinder）](https://www.studiobinder.com/blog/shot-list-vs-storyboard/)
  讲次 0006 · 核实 2026-12-11 · 证据层级：同行评议或机构（影视教育机构）· 用于：分镜管画面、镜头清单管执行（场次、镜号、景别、器材、预估时长）；讲义据此设计一张竖屏短剧镜头清单。

## 第 7 讲 · 制片流程、预算与排期（lessons/0007）

- [Film Budget Planning: How to Budget a Script Breakdown（StudioBinder）](https://studiobinder.com/blog/film-budget-planning-how-to-effectively-budget-a-script-breakdown)
  讲次 0007 · 核实 2026-12-11 · 证据层级：同行评议或机构（影视教育机构）· 用于：从剧本拆解出预算科目（场景、天数、人员、器材、交通、后期），以及「每日页数」估算工期；讲义据此给低成本项目的预算表结构，具体单价由读者按当地询价填写。
- [Short Film Planning: Complete Guide to Pre-Production（StudioBinder）](https://studiobinder.com/blog/making-short-film-pre-production)
  讲次 0007 · 核实 2026-12-11 · 证据层级：同行评议或机构（影视教育机构）· 用于：前期筹备清单——剧本定稿、勘景、选角、通告、器材与保险；讲义把它裁剪成「2–5 人小团队版」。
- [剧目提审（微信开放文档 · 短剧媒资管理）](https://developers.weixin.qq.com/miniprogram/dev/server/API/minidrama/auditdrama/api_auditdrama.html)
  讲次 0007 · 核实 2026-12-11 · 证据层级：平台官方文档 · 用于：提审时要提交的资质与材料——剧目资质为发行许可证/广电备案截图，或（制作成本 100 万元以内）《成本配置比例情况报告》，平台审核后下发备案号。用来说明「预算与备案材料是同一件事的两面」。

## 第 8 讲 · 拍摄现场：灯光、收音与调度（lessons/0008）

- [Film Lighting: The Ultimate Guide（StudioBinder）](https://studiobinder.com/blog/film-lighting-techniques)
  讲次 0008 · 核实 2026-12-11 · 证据层级：同行评议或机构（影视教育机构）· 用于：光的四个可调维度（数量、方向、性质、颜色）与硬光/柔光差异；讲义据此给「一间出租屋 + 两盏灯」的最小布光。
- [Three-Point Video Lighting: Key, Fill, & Backlight Setup（StudioBinder）](https://studiobinder.com/blog/three-point-lighting-setup)
  讲次 0008 · 核实 2026-12-11 · 证据层级：同行评议或机构（影视教育机构）· 用于：主光、辅光、轮廓光的作用与常见错误；讲义说明短剧对白场景为什么优先保证「脸看得清、眼睛有光」。
- [Field Audio 101: Your Guide to Getting Pro Sound on Set（No Film School）](https://nofilmschool.com/2018/07/field-audio-pro-sound)
  讲次 0008 · 核实 2026-12-11 · 证据层级：同行评议或机构（影视教育机构）· 用于：挑杆话筒的指向、距离与「话筒视角」；讲义把「对白清楚」列为现场第一优先级，并给出录环境声（room tone）的习惯。

## 第 9 讲 · 剪辑、节奏与试剪（lessons/0009）

- [6 「Rules」 for Good Cutting According to Walter Murch（No Film School）](https://nofilmschool.com/2016/11/6-rules-good-cutting-according-oscar-winning-editor-walter-murch)
  讲次 0009 · 核实 2026-12-11 · 证据层级：同行评议或机构（影视教育机构）· 用于：Murch 的剪辑六准则及权重（情感 51%、故事 23%、节奏 10%、视线跟踪 7%、二维平面 5%、三维空间 4%）；讲义据此说明「先保情感与故事，再谈炫技转场」。
- [10 Things That Will Help Improve the Pacing of Your Scenes（No Film School）](https://nofilmschool.com/2017/11/10-things-will-help-improve-pacing-your-scenes)
  讲次 0009 · 核实 2026-12-11 · 证据层级：同行评议或机构（影视教育机构）· 用于：快慢节奏的适用场景、用镜头时长与信息密度调节观感；讲义据此给出「每 15 秒一个信息变化」的试剪检查法。

## 第 10 讲 · 声音、配乐与音乐授权（lessons/0010）

- [中华人民共和国著作权法（2020 年修正，中国人大网）](http://npc.gov.cn/c2/c30834/202011/t20201119_308796.html)
  讲次 0010 · 核实 2026-12-11 · 证据层级：监管文件（法律）· 用于：使用他人作品应当同著作权人订立许可使用合同并支付报酬、著作权归属；讲义据此解释为什么「标注来源」不等于「获得授权」。
- [著作权集体管理条例（2013 修订，国务院公报）](https://www.gov.cn/gongbao/content/2014/content_2692718.htm)
  讲次 0010 · 核实 2026-12-11 · 证据层级：监管文件（行政法规）· 用于：集体管理组织经授权集中行使权利、与使用者订立书面许可合同并收取使用费，收费标准考虑使用时间/方式/地域/权利种类；讲义说明商用短剧应走「词曲许可 + 录音制品许可」两条线，具体费率与流程以集体管理组织当期书面答复为准。
- [4 Pro Tips That Will Help You Get Better Sound on Location（No Film School）](https://nofilmschool.com/2018/08/4-pro-tips-will-help-you-get-better-sound-location)
  讲次 0010 · 核实 2026-12-11 · 证据层级：同行评议或机构（影视教育机构）· 用于：现场收音与后期降噪的衔接——能现场录好就不要指望后期救；讲义据此安排「先对白、后音乐」的混音顺序。

## 第 11 讲 · 投流、发行与分账（lessons/0011）

- [关于微短剧广告素材管理规范的公告（巨量引擎，2025-08-22）](https://www.oceanengine.com/publicity/1211)
  讲次 0011 · 核实 2026-12-11 · 证据层级：平台官方文档 · 用于：投放素材的底线——禁止用与正片无关的猎奇、色情擦边、血腥暴力内容引流，违规主体会被清退；讲义据此说明「素材可以抓人，但不能骗点击」。
- [【短剧、小说行业】抖音小程序分佣比例调整通知（抖音开放平台，2024-06-03）](https://developer.open-douyin.com/forum/bulletin/post/665d6c605eaaf48630d540c4)
  讲次 0011 · 核实 2026-12-11 · 证据层级：平台官方文档 · 用于：分佣/分账口径示例——2024-06-07 起，推广计划渠道下短剧、小说行业新任务的普通任务分佣比例从 1%–29% 调整为 70%，专属任务 70%–90%，且仅对新任务生效。讲义必须写明「这是 2024 年该平台该渠道的规则，比例会变，以当期后台为准」。
- [短剧类小程序运营规范（抖音开放平台）](https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/operation/industry-norm/1/short-drama-app-operation)
  讲次 0011 · 核实 2026-12-11 · 证据层级：平台官方文档 · 用于：上线前的功能与体验要求——类目资质、保证金、支付与客服、付费须知、价格透明、自动续费与未成年人退款；讲义据此列一张「上架前自检表」。
- [微短剧交易纠纷处理细则（微信开放文档）](https://developers.weixin.qq.com/miniprogram/product/jiaoyilei/duanjuxize93410.html)
  讲次 0011 · 核实 2026-12-11 · 证据层级：平台官方文档 · 用于：付费短剧的交易纠纷处理原则与开发者举证责任；讲义用来说明「退款与客诉是发行成本的一部分，不是意外」。

## 第 12 讲 · 合规、版权、合同与复盘（lessons/0012）

- [中华人民共和国著作权法（2020 年修正，2021-06-01 施行，中国人大网）](http://npc.gov.cn/c2/c30834/202011/t20201119_308796.html)
  讲次 0012 · 核实 2026-12-11 · 证据层级：监管文件 · 用于：著作权归属、许可与转让、信息网络传播权、合理使用边界；讲义据此说明「买了小说改编权」与「买到全部财产权」不是一回事。
- [中华人民共和国民法典（中央网络安全和信息化委员会办公室发布全文）](https://www.cac.gov.cn/2020-06/01/c_15925617772683193.htm)
  讲次 0012 · 核实 2026-12-11 · 证据层级：监管文件 · 用于：第一千零一十八条至第一千零一十九条的肖像权规则——未经同意不得制作、使用、公开他人肖像，且不再以「营利目的」为构成要件；讲义据此说明演员肖像授权必须单独写进合同。
- [国家广播电视总局召开微短剧专项治理推进会（国家广播电视总局）](https://www.nrta.gov.cn/col/col112/art/2026/art_b3d6552e972a4bdaaf1143659e9e9fd7.html)
  讲次 0012 · 核实 2026-12-11 · 证据层级：监管文件 · 用于：监管态势——加快制定《微短剧发展管理办法》实施细则、依法规范管理与系统治理；讲义用来说明「复盘要把监管变化列为外部变量」。

## 缺口（Gaps）

- **分账比例的官方公开页零散**：各平台的分账/分佣规则多在后台或招商文档里，公开可长期引用的稳定页面很少；本课只收录能实测打开的通知与规范，比例一律要求读者以当期后台为准。
- **投流成本缺少权威公开口径**：CPM、付费转化成本等数字多来自服务商与从业者分享，缺少可复核的官方统计；本课因此只讲 CVR/ROI 的计算口径与判断顺序，不给「行业平均成本」。
- **竖屏表演与竖屏导演的中文教材级资源少**：现有可靠材料多为英文影视教育站点与平台文档，中文侧以从业者经验为主；本课在这些段落显式标注「经验」，并提示与已知分歧。
- **地方备案细则未逐一核实**：各省广电主管部门的实施细则与材料清单可能不同，本课只给国家层面的要求与「向属地主管部门核对」的动作，不替代属地咨询。
