# AI 图片生成课工作笔记（NOTES.md）

**格式基线（2026-12-11 确认）：本课程采用「现有 teach 讲义格式」产出，即自包含 HTML + `../assets/style.css` 共享样式 + 内联 SVG，不采用 `reflow-reader` 计划的「内容与版式分离」新格式。** 理由：一、`reflow-reader` 仍在途——截至 2026-12-11，其 `tasks.md` 18 项中仅 5 项勾选，改造 `teach` 技能约定（4.3）与 photography 试点迁移（4.2）均未完成，新格式尚未成为仓库内讲义的既成标准；二、`teach` 技能当前约定的就是自包含 HTML 讲义，按现状产出才能被门户扫描与静态导出直接收录；三、`proposal.md` 已写明「新格式先落地则按新格式，否则按现有格式并纳入存量迁移批次」。因此本课是**存量课程**，等 `reflow-reader` 落地后与其他课程同批迁移，迁移责任不在本课。

## 术语约定

讲义与四份速查保持同一套用词，首次出现时中英并列，之后只用中文：

| 中文 | 英文 / 缩写 | 说明 |
| --- | --- | --- |
| 扩散模型 | diffusion model | 通过学习「逐步去噪」来生成数据的模型族 |
| 潜在扩散 | latent diffusion, LDM | 在变分自编码器的潜空间里去噪，Stable Diffusion 系的基础 |
| 去噪步 | denoising step / timestep | 采样过程中的一次迭代；步数不是越多越好 |
| 采样器 / 调度器 | sampler / scheduler | 决定每步如何更新噪声估计；两者常被合称 |
| 无分类器引导 | classifier-free guidance, CFG | 用「有提示」与「无提示」两次预测的差放大条件；CFG 过高会硬化画面 |
| 种子 | seed | 决定初始噪声；同种子 + 同参数才可能复现 |
| 提示词 | prompt | 文本条件；结构比形容词堆叠更重要 |
| 负向提示 | negative prompt | 反向条件；在 CFG≈1 或蒸馏模型中常无效 |
| 图生图 | image-to-image, img2img | 以参考图加噪后重新去噪 |
| 重绘幅度 | denoising strength | img2img 中保留原图的比例，越高改动越大 |
| 局部重绘 | inpainting | 只在蒙版区域去噪 |
| 扩图 | outpainting | 向画布外延展并补全 |
| 超分 | super-resolution | 提升分辨率；生成式超分会「补细节」而非还原真值 |
| 低秩适配 | LoRA | 用低秩增量微调模型，文件小、可叠加 |
| 结构控制 | ControlNet / structural conditioning | 用边缘、深度、姿态等条件图约束构图 |
| 自回归 | autoregressive | 按 token 序列逐个预测，Parti、部分多模态模型属此路线 |
| 多模态 | multimodal | 同一模型同时处理文本与图像输入/输出 |
| 一致性 | consistency | 同一角色或风格跨图保持稳定 |
| 内容凭证 | Content Credentials / C2PA | 在文件元数据中记录来源与编辑链的开放标准 |
| 显式标识 / 隐式标识 | explicit / implicit label | 中国《标识办法》的两类标识：可见提示与文件元数据 |

## 写作规格指针

- 单讲写作规格：`courses/ai-image-generation/.LESSON-SPEC.md`（四段式、字数、SVG、练习、事实口径）。
- 已核实外链与证据层级：`courses/ai-image-generation/RESOURCES.md`，每条注明讲次、核实日期、证据层级。
- 12 讲结构与分批边界：`courses/ai-image-generation/learning-records/0001-course-plan.md`。

## 其他约定

- 内容定位是教育与操作信息，**不构成法律意见**；版权、肖像、平台规则只给核实路径与来源，不下结论。
- 不提供规避内容审核、伪造他人身份、生成违法内容的步骤；不做「检测器绕过」类内容。
- 易变事实（模型版本、价格、平台规则）一律带「截至 2026-12」口径；厂商宣称与第三方评测分开标注。
- 页面不引入 JS，测验用原生 `<details>`；SVG 只用 style.css 已有 class，不写死颜色。
- 主轴是开源本地栈（SDXL / SD3.5 / FLUX.1 / Qwen-Image + ComfyUI），闭源产品只作选型对照，不抄价格表。
