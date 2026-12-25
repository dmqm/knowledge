# AI 图片生成资源清单（RESOURCES.md）

本课所有关键结论、模型版本、许可与平台规则都从下面这些来源推出，不凭记忆写。每条注明**标题、URL、对应讲次、核实日期、证据层级**与用途。全部 URL 于 **2026-12-11** 用桌面浏览器 UA 逐条实测（先 HEAD，失败再 GET，跟随重定向），只保留返回 2xx 的条目。

证据层级只有四档，正文引用时按这四档标注：

1. **论文**：同行评议的会议/期刊论文，或作者公开的技术报告（arXiv 版本）。技术报告说明「作者怎么做、报告了什么数字」，不等于独立评测。
2. **官方文档 / 项目仓库**：模型方或工具方的文档、README、许可文件、系统要求。用于确认「这个模型/工具声明支持什么、许可怎么写」。
3. **第三方基准 / 机构报告**：学术基准（GenEval、T2I-CompBench++、HPSv2、ImageReward、HEIM、GenImage）与机构报告（NIST、美国版权局、C2PA）。用于横向比较与合规背景。
4. **厂商宣称**：产品页、发布博客里的能力声明与「商用安全」承诺。只用于说明「厂商自称什么」，不当作独立结论。

> **未收录说明（2026-12-11 实测）**：`huggingface.co`、`docs.midjourney.com`、`www.reddit.com`、`civitai.com`、`lmarena.ai`、`artificialanalysis.ai` 在本机网络下连接超时；`www.midjourney.com`、`platform.openai.com/docs`、`www.pnas.org` 返回 403 挑战页。因此：模型权重与许可以 **GitHub 官方仓库** 替代 Hugging Face 页面；Midjourney 只在选型矩阵中作为闭源产品示例，不给具体参数、价格与文档链接；社区类资源暂缺，见文末「缺口」。这不是说这些来源不可信，而是本课不引用**未实测可达**的链接。

## 第 1 讲 · 生成原理与能力边界（lessons/0001）

- [Denoising Diffusion Probabilistic Models（Ho 等, NeurIPS 2020；arXiv:2006.11239）](https://arxiv.org/abs/2006.11239)
  讲次 0001 · 核实 2026-12-11 · 证据层级：论文 · 用于：扩散模型的「前向加噪 / 反向去噪」框架与噪声预测目标；本讲解释「一次生成 = 几十次去噪」的原始依据。注意：论文的采样步数是 1000 步量级，现代模型用 DDIM、蒸馏或流匹配把步数降下来，不能把 1000 步当成今天的默认值。
- [High-Resolution Image Synthesis with Latent Diffusion Models（Rombach 等, CVPR 2022；arXiv:2112.10752）](https://arxiv.org/abs/2112.10752)
  讲次 0001 · 核实 2026-12-11 · 证据层级：论文 · 用于：在 VAE 潜空间做扩散、用交叉注意力接入文本条件的机制；Stable Diffusion 系「潜空间 + 文本条件」的直接来源。本讲据此说明「像素分辨率」与「潜空间分辨率」不是一回事。
- [Scalable Diffusion Models with Transformers（Peebles & Xie, ICCV 2023；arXiv:2212.09748）](https://arxiv.org/abs/2212.09748)
  讲次 0001 · 核实 2026-12-11 · 证据层级：论文 · 用于：用 Transformer 主干（DiT）替代 U-Net 的可扩展性证据；本讲解释为什么 2023 年后的新模型多转向 DiT/MMDiT 架构。
- [Scaling Rectified Flow Transformers for High-Resolution Image Synthesis（Esser 等, 2024；arXiv:2403.03206）](https://arxiv.org/abs/2403.03206)
  讲次 0001 · 核实 2026-12-11 · 证据层级：论文（技术报告）· 用于：整流流（rectified flow）把生成路径「拉直」、减少采样步数的思路，FLUX 系模型的技术依据；本讲用它对比「扩散」与「流匹配」两种参数化，不把它们说成完全不同的东西。
- [Scaling Autoregressive Models for Content-Rich Text-to-Image Generation（Yu 等, 2022；arXiv:2206.10789）](https://arxiv.org/abs/2206.10789)
  讲次 0001 · 核实 2026-12-11 · 证据层级：论文（技术报告）· 用于：自回归路线（Parti）把图像当 token 序列逐個预测的机制与能力边界；本讲用它说明「为什么自回归在文字与组合推理上有优势，但采样成本与延迟不同」。

## 第 2 讲 · 模型与产品格局及选型（lessons/0002）

- [FLUX 官方仓库（Black Forest Labs）](https://github.com/black-forest-labs/flux)
  讲次 0002 · 核实 2026-12-11 · 证据层级：官方文档 / 项目仓库 · 用于：**开源权重清单与许可的权威口径**——README 表格列出 FLUX.1 [schnell]（Apache-2.0）、FLUX.1 [dev] 系列（FLUX.1-dev 非商用许可）、Fill / Canny / Depth / Redux / Kontext 等工具模型；本讲的「开源不等于可商用」以此为准。
- [Stable Diffusion 3.5 官方仓库（Stability AI）](https://github.com/Stability-AI/sd3.5)
  讲次 0002 · 核实 2026-12-11 · 证据层级：官方文档 / 项目仓库 · 用于：SD3.5 Large / Large-Turbo / Medium 的发布记录（2024-10）、MM-DiT 结构、ControlNet 类型（blur / canny / depth）；代码许可为 MIT，**模型权重许可以仓库 LICENSE 与 Stability 条款为准**，本课不替读者下商用结论。
- [Qwen-Image 官方仓库（阿里通义）](https://github.com/QwenLM/Qwen-Image)
  讲次 0002 · 核实 2026-12-11 · 证据层级：官方文档 / 项目仓库 · 用于：20B MMDiT、中文文字渲染与图像编辑的模型说明；README 明确「Qwen-Image is licensed under Apache 2.0」；新闻区记录 2025-08 首发、2025-12 的 2512 权重与 2026-02 的 2.0 版本（截至 2026-12 的仓库状态）。
- [HunyuanImage-3.0 官方仓库（腾讯混元）](https://github.com/Tencent-Hunyuan/HunyuanImage-3.0)
  讲次 0002 · 核实 2026-12-11 · 证据层级：官方文档 / 项目仓库 · 用于：原生多模态图像生成模型的开源时间线（2025-09 开源、2026-01 发布 Instruct 与蒸馏版本）；**许可条款以仓库 LICENSE 为准**，商用前逐条核对。
- [ComfyUI 官方仓库（Comfy-Org）](https://github.com/Comfy-Org/ComfyUI)
  讲次 0002、0006 · 核实 2026-12-11 · 证据层级：官方文档 / 项目仓库 · 用于：截至 2026-12 官方 README 列出的原生支持模型范围（SD 1.5 / SDXL / SD3.5 / FLUX.1 / FLUX.2 / Qwen Image / Z-Image / Hunyuan Image 2.1 / HiDream / Lumina 2.0 等）；本讲只用它说明「生态里同时存在哪些模型族」，不把列表当能力排名。
- [Black Forest Labs 官网](https://bfl.ai/)
  讲次 0002 · 核实 2026-12-11 · 证据层级：厂商宣称 · 用于：厂商对自身模型定位与产品线的描述（首页可见 FLUX 3 Video 等导航）；只作「厂商自称」引用，能力结论回到论文或第三方基准。
- [可灵 AI 官网](https://klingai.com/)
  讲次 0002 · 核实 2026-12-11 · 证据层级：厂商宣称 · 用于：国产闭源产品的能力声明（截至 2026-12 页面标注 Kling 4.0 / Kling Image 4.0、原生 8K、文字表现等）；这些是营销页表述，本课不把它当独立评测，也不抄价格。
- [即梦 AI 官网](https://jimeng.jianying.com/)
  讲次 0002 · 核实 2026-12-11 · 证据层级：厂商宣称 · 用于：国产闭源产品的功能面向（文生图、局部重绘、扩图、智能画布、中文提示词）；同样只作厂商声明引用，页面上的价格与会员权益不作为课程结论。
- [DALL·E 3（OpenAI 发布页）](https://openai.com/index/dall-e-3/)
  讲次 0002 · 核实 2026-12-11 · 证据层级：厂商宣称 · 用于：闭源产品「更贴提示词」的能力声明；页面同时标注当前图像体验已转到 ChatGPT Images（页面写作 ChatGPT Images 2.5，截至 2026-12），本讲用它说明产品线迭代速度，不引用具体版本能力排名。
- [Holistic Evaluation of Text-to-Image Models（Lee 等, 2023；arXiv:2311.04287）](https://arxiv.org/abs/2311.04287)
  讲次 0002、0004 · 核实 2026-12-11 · 证据层级：第三方基准 · 用于：HEIM 把「对齐、质量、美感、公平、安全」等维度分开评估的框架；本讲用它反驳「一个总分决定选型」，并说明基准本身也有局限（提示集、评审方式、版本时点）。

## 第 3 讲 · 提示词结构与负向提示（lessons/0003）

- [ComfyUI 文生图基础教程（官方文档）](https://docs.comfy.org/tutorials/basic/text-to-image)
  讲次 0003、0006 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：最小文生图管线的节点顺序（模型加载 → 文本编码 → 空 latent → 采样 → 解码 → 保存）与参数位置；本讲据此说明提示词在管线里只是「条件」之一，不是唯一变量。
- [T2I-CompBench++（Huang 等, 2023；arXiv:2307.06350）](https://arxiv.org/abs/2307.06350)
  讲次 0003 · 核实 2026-12-11 · 证据层级：第三方基准 · 用于：把「属性绑定、数量、空间关系、复杂组合」拆开测的组合性基准；本讲用它说明「模型听不懂否定词/数量词」不是玄学，而是可被基准量化的能力缺口。
- [Learning Transferable Visual Models From Natural Language Supervision（Radford 等, ICML 2021；arXiv:2103.00020）](https://arxiv.org/abs/2103.00020)
  讲次 0003 · 核实 2026-12-11 · 证据层级：论文 · 用于：CLIP 文本编码器如何把提示词变成条件向量；本讲解释「同义改写有时等效、有时不等效」的原因（训练分布与 token 化），以及为什么堆同义词不等于加控制。
- [Classifier-Free Diffusion Guidance（Ho & Salimans, 2022；arXiv:2207.12598）](https://arxiv.org/abs/2207.12598)
  讲次 0003 · 核实 2026-12-11 · 证据层级：论文 · 用于：CFG 把「有条件预测」与「无条件预测」相减再放大的机制；本讲据此说明负向提示为什么依赖 CFG、CFG=1 时为何常失效，以及 CFG 过高为何会让画面变硬、变过曝。

## 第 4 讲 · 审美控制（lessons/0004）

- [Human Preference Score v2（Wu 等, 2023；arXiv:2306.09341）](https://arxiv.org/abs/2306.09341)
  讲次 0004 · 核实 2026-12-11 · 证据层级：第三方基准 · 用于：用人类偏好数据训练的可学习评分指标；本讲用它说明「审美可以被部分量化，但偏好模型有自己的偏差」，不能替代具体项目的验收清单。
- [ImageReward（Xu 等, 2023；arXiv:2304.05977）](https://arxiv.org/abs/2304.05977)
  讲次 0004 · 核实 2026-12-11 · 证据层级：第三方基准 · 用于：把人类偏好用于训练与评估的奖励模型；本讲用来说明「自动评分适合做粗筛，不适合做最终验收」。
- [Photorealistic Text-to-Image Diffusion Models with Deep Language Understanding（Saharia 等, 2022；arXiv:2205.11487）](https://arxiv.org/abs/2205.11487)
  讲次 0004 · 核实 2026-12-11 · 证据层级：论文（技术报告）· 用于：Imagen 展示「更大的文本编码器 + 更好的语言理解」对提示词跟随的影响；本讲据此说明「审美控制的第一步是让模型听懂，而不是先加滤镜词」。
- [Holistic Evaluation of Text-to-Image Models（arXiv:2311.04287）](https://arxiv.org/abs/2311.04287)
  讲次 0002、0004 · 核实 2026-12-11 · 证据层级：第三方基准 · 用于：把美感与对齐分开评估；本讲据此设计「先对齐、再审美、后交付」的三段评审，而不是一张总分表。

## 第 5 讲 · 参考图与一致性（lessons/0005）

- [SDEdit: Guided Image Synthesis and Editing with Stochastic Differential Equations（Meng 等, ICLR 2022；arXiv:2108.01073）](https://arxiv.org/abs/2108.01073)
  讲次 0005 · 核实 2026-12-11 · 证据层级：论文 · 用于：图生图的机制——对参考图加噪到某个强度再反向去噪，强度决定「保留多少原图」；本讲解释「重绘幅度」不是风格参数，而是保真度与自由度的交换。
- [IP-Adapter: Text Compatible Image Prompt Adapter for Text-to-Image Diffusion Models（Ye 等, 2023；arXiv:2308.06721）](https://arxiv.org/abs/2308.06721)
  讲次 0005 · 核实 2026-12-11 · 证据层级：论文 · 用于：用图像提示适配器把参考图注入文本条件的方法；本讲用它说明「参考图一致性」与「LoRA 记忆」是两条不同的技术路径。
- [DreamBooth: Fine Tuning Text-to-Image Diffusion Models for Subject-Driven Generation（Ruiz 等, CVPR 2023；arXiv:2208.12242）](https://arxiv.org/abs/2208.12242)
  讲次 0005、0007 · 核实 2026-12-11 · 证据层级：论文 · 用于：用少量主体照片绑定特定标识符、实现主体驱动生成；本讲只讲「为什么少量图能锁住主体」与失败模式，训练细节留给第 7 讲。
- [FLUX 图像编辑文档（官方仓库 docs/image-editing.md）](https://github.com/black-forest-labs/flux/blob/main/docs/image-editing.md)
  讲次 0005、0009 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：FLUX.1 Kontext 系列的图像编辑用法与输入约定；本讲用它说明「指令式编辑」与「蒙版重绘」的分工。
- [Qwen-Image-Edit-2511 发布说明（通义官方博客）](https://qwen.ai/blog?id=qwen-image-edit-2511)
  讲次 0005 · 核实 2026-12-11 · 证据层级：厂商宣称 · 用于：国产开源模型在身份保持与指令编辑上的自我表述；只作厂商声明引用，效果以自己项目的对照测试为准。

## 第 6 讲 · 本地工作流入门（lessons/0006）

- [ComfyUI 官方仓库（Comfy-Org）](https://github.com/Comfy-Org/ComfyUI)
  讲次 0002、0006 · 核实 2026-12-11 · 证据层级：官方文档 / 项目仓库 · 用于：节点图、队列、显存/RAM 管理、模型卸载、量化模型、工作流 JSON 与内嵌元数据等能力；本讲据此说明「为什么工作流本身是可交付物」。
- [ComfyUI 官方文档首页](https://docs.comfy.org/)
  讲次 0006 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：安装、界面、教程与 API 的入口；本讲不抄 UI 路径，只指向文档让读者按当前版本操作。
- [ComfyUI 系统要求（官方文档）](https://docs.comfy.org/installation/system_requirements)
  讲次 0006 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：不同模型规模的显存/内存建议与平台支持；本讲引用其口径时注明「官方建议，实际随模型与分辨率变化」。
- [ComfyUI extra_model_paths.yaml.example（官方仓库）](https://github.com/Comfy-Org/ComfyUI/blob/master/extra_model_paths.yaml.example)
  讲次 0006 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：把模型放在共享目录、避免重复拷贝的配置方式；本讲「模型管理」一节按这个文件讲目录映射。
- [Stable Diffusion WebUI（AUTOMATIC1111）官方仓库](https://github.com/AUTOMATIC1111/stable-diffusion-webui)
  讲次 0006 · 核实 2026-12-11 · 证据层级：官方文档 / 项目仓库 · 用于：另一条常见的本地工作流入口；本讲只用它对比「表单式界面」与「节点图」的心智差异，不教具体按钮。
- [ComfyUI API 示例（官方文档）](https://docs.comfy.org/development/comfyui-server/api-examples)
  讲次 0006、0009 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：把工作流当 API 调用、做批量生成；本讲只用来说明「可复现 = 工作流 JSON + 参数 + 模型版本」。

## 第 7 讲 · LoRA 与微调（lessons/0007）

- [LoRA: Low-Rank Adaptation of Large Language Models（Hu 等, ICLR 2022；arXiv:2106.09685）](https://arxiv.org/abs/2106.09685)
  讲次 0007 · 核实 2026-12-11 · 证据层级：论文 · 用于：低秩增量（A·B）冻结原权重、只训练小矩阵的机制；本讲据此解释「为什么 LoRA 文件小、可叠加、可撤下」，以及 rank 与 alpha 在控制什么。
- [kohya-ss/sd-scripts 官方仓库](https://github.com/kohya-ss/sd-scripts)
  讲次 0007 · 核实 2026-12-11 · 证据层级：官方文档 / 项目仓库 · 用于：SD / SDXL / FLUX 等模型的 LoRA 与微调脚本、数据集配置与常用参数；本讲只讲参数含义与失败判据，不复制整份命令清单。
- [Diffusers DreamBooth 训练示例（Hugging Face）](https://github.com/huggingface/diffusers/tree/main/examples/dreambooth)
  讲次 0007 · 核实 2026-12-11 · 证据层级：官方文档 / 项目仓库 · 用于：DreamBooth / LoRA 训练脚本与数据组织方式；作为 kohya 之外的第二条实现路径，便于读者按自己的栈选择。
- [Lumina-Image 2.0 官方仓库（含 LoRA 示例链接）](https://github.com/Alpha-VLLM/Lumina-Image-2.0)
  讲次 0007 · 核实 2026-12-11 · 证据层级：官方文档 / 项目仓库 · 用于：2B 级模型的轻量微调案例（README 记录 Diffusers 的 LoRA 脚本与 ComfyUI 支持）；本讲用它说明「小模型 + LoRA」在消费级硬件上的可行性边界。

## 第 8 讲 · 结构控制（lessons/0008）

- [Adding Conditional Control to Text-to-Image Diffusion Models（Zhang, Rao, Agrawala, ICCV 2023；arXiv:2302.05543）](https://arxiv.org/abs/2302.05543)
  讲次 0008 · 核实 2026-12-11 · 证据层级：论文 · 用于：ControlNet 复制编码器、用零初始化卷积接入条件图的机制；本讲据此解释「为什么加控制不破坏原模型能力」，以及控制强度为何是折中。
- [ControlNet 官方仓库（lllyasviel）](https://github.com/lllyasviel/ControlNet)
  讲次 0008 · 核实 2026-12-11 · 证据层级：官方文档 / 项目仓库 · 用于：canny / depth / openpose / lineart / normal / segmentation 等预处理器与模型清单；本讲据此说明「同一张参考图，换预处理器等于换控制信号」。
- [ComfyUI ControlNet 教程（官方文档）](https://docs.comfy.org/tutorials/controlnet/controlnet)
  讲次 0008 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：在节点图里接 ControlNet 的最小接线方式与参数位置；本讲不抄界面截图，只讲「条件图 → 预处理器 → ControlNet → 采样器」这条链。
- [FLUX 结构条件文档（官方仓库 docs/structural-conditioning.md）](https://github.com/black-forest-labs/flux/blob/main/docs/structural-conditioning.md)
  讲次 0008 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：FLUX.1 Canny / Depth 系列的结构条件用法；本讲用它说明结构控制并非 SD 独有，FLUX 路线用独立模型或 LoRA 实现。
- [Stable Diffusion 3.5 官方仓库（ControlNets）](https://github.com/Stability-AI/sd3.5)
  讲次 0002、0008 · 核实 2026-12-11 · 证据层级：官方文档 / 项目仓库 · 用于：SD3.5-Large 的 blur / canny / depth ControlNet 发布记录（2024-11）；本讲据此说明「新模型的结构控制往往滞后于基座发布」，选型时要确认控制模型是否齐备。

## 第 9 讲 · 局部编辑与批量筛选（lessons/0009）

- [RePaint: Inpainting using Denoising Diffusion Probabilistic Models（Lugmayr 等, CVPR 2022；arXiv:2201.09865）](https://arxiv.org/abs/2201.09865)
  讲次 0009 · 核实 2026-12-11 · 证据层级：论文 · 用于：局部重绘的机制与「蒙版边缘不一致」问题；本讲据此解释为什么重绘区域要留余量、为什么要羽化蒙版。
- [FLUX Fill 文档（官方仓库 docs/fill.md）](https://github.com/black-forest-labs/flux/blob/main/docs/fill.md)
  讲次 0009 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：FLUX.1 Fill 的局部重绘与扩图用法；本讲用它说明「inpainting / outpainting 在模型层面可以是同一件事」。
- [Real-ESRGAN（Wang 等, ICCV Workshops 2021；arXiv:2107.10833）](https://arxiv.org/abs/2107.10833)
  讲次 0009 · 核实 2026-12-11 · 证据层级：论文 · 用于：真实场景盲超分的退化建模与训练方法；本讲据此说明「超分是生成细节，不是恢复真值」，并给出放大后的验收项。
- [Scaling Up to Excellence: SUPIR（Yu 等, 2024；arXiv:2401.13627）](https://arxiv.org/abs/2401.13627)
  讲次 0009 · 核实 2026-12-11 · 证据层级：论文（技术报告）· 用于：生成式图像恢复的规模化做法；本讲只用它说明「生成式超分可能改动身份与纹理」，不推荐把它当修复证据的工具。
- [ComfyUI API 示例（官方文档）](https://docs.comfy.org/development/comfyui-server/api-examples)
  讲次 0006、0009 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：批量提交工作流、收集输出；本讲「批量与接触表」一节按 API 思路讲参数扫描与命名规范。

## 第 10 讲 · 商业落地与交付（lessons/0010）

- [Adobe Firefly 产品页](https://www.adobe.com/products/firefly.html)
  讲次 0010 · 核实 2026-12-11 · 证据层级：厂商宣称 · 用于：厂商关于「不用用户内容训练」「生成内容可商用」的承诺表述；本课把它当合同与条款问题处理——**厂商承诺不等于对第三方的免责**，商用前仍要读当前条款并保留记录。
- [OpenAI 服务条款](https://openai.com/policies/terms-of-use/)
  讲次 0010、0011 · 核实 2026-12-11 · 证据层级：官方文档（合同条款）· 用于：平台对输出归属的表述（在适用法律允许范围内，用户拥有 Output，平台转让其可能拥有的权利）、输出可能不唯一、不得声称输出由人类生成等限制；本讲据此说明「平台条款是交付链路的一环」。
- [C2PA 官网](https://c2pa.org/)
  讲次 0010、0012 · 核实 2026-12-11 · 证据层级：机构 / 标准组织 · 用于：内容来源与编辑历史（Content Credentials）的开放标准；本讲把「交付时保留来源凭证」列为可选但推荐的交付项。
- [《人工智能生成合成内容标识办法》（国家网信办等，2025-03-14 发布，2025-09-01 施行）](https://www.cac.gov.cn/2025-03/14/c_1743654684782215.htm)
  讲次 0010、0011 · 核实 2026-12-11 · 证据层级：法规 · 用于：显式标识与隐式标识的定义、传播平台核验元数据的义务、用户主动声明的义务；本讲只讲「发布前要确认标识义务」，具体合规判断请咨询专业人士。
- [ComfyUI 工作流库（官方）](https://comfy.org/workflows/)
  讲次 0010 · 核实 2026-12-11 · 证据层级：官方文档 · 用于：把工作流保存为可复用模板、交给同事复现的实践；本讲把「交付工作流 JSON」列为团队交付标准之一。

## 第 11 讲 · 版权、授权与平台规则（lessons/0011）

- [《中华人民共和国著作权法》（2020 年修正，2021-06-01 施行）](https://www.gov.cn/guoqing/2021-10/29/content_5647633.htm)
  讲次 0011 · 核实 2026-12-11 · 证据层级：法规 · 用于：作品的定义（文学、艺术和科学领域内具有独创性并能以一定形式表现的智力成果）、著作权归属与合理使用条款；本讲只引用条文，不对具体 AI 作品下归属结论。
- [《中华人民共和国民法典》人格权编（肖像权，第 1018–1023 条）](https://www.beijing.gov.cn/zhengce/zhengcefagui/202006/t20200602_1913330.html)
  讲次 0011 · 核实 2026-12-11 · 证据层级：法规 · 用于：肖像的定义、未经同意不得制作/使用/公开、利用信息技术手段伪造他人肖像的禁止、合理使用情形；本讲据此给出「真人参考图的同意与授权」清单。
- [《生成式人工智能服务管理暂行办法》（2023-07-13 公布，2023-08-15 施行）](https://www.cac.gov.cn/2023-07/13/c_1690898327029107.htm)
  讲次 0011 · 核实 2026-12-11 · 证据层级：法规 · 用于：面向境内公众提供生成式 AI 服务的训练数据、内容治理与标识要求；本讲只讲与创作者相关的义务边界，不代替合规审查。
- [《互联网信息服务深度合成管理规定》（2022-12-11 发布，2023-01-10 施行）](https://www.cac.gov.cn/2022-12/11/c_1672221949318230.htm)
  讲次 0011 · 核实 2026-12-11 · 证据层级：法规 · 用于：深度合成服务的标识义务、不得删除/篡改/隐匿标识、真实身份信息认证等要求；本讲据此说明「换脸/拟声类内容为何有额外义务」。
- [《人工智能生成合成内容标识办法》（2025-09-01 施行）](https://www.cac.gov.cn/2025-03/14/c_1743654684782215.htm)
  讲次 0010、0011 · 核实 2026-12-11 · 证据层级：法规 · 用于：显式/隐式标识、传播平台核验、用户主动声明、不得恶意删除标识；本讲给出发布前核查项，不下「是否违法」的结论。
- [Copyright and Artificial Intelligence（美国版权局专题页）](https://www.copyright.gov/ai/)
  讲次 0011 · 核实 2026-12-11 · 证据层级：机构报告 · 用于：美国版权局 AI 报告的发布节奏与分册主题（Part 1 数字复制品 2024-07-31；Part 2 可版权性 2025-01-29；Part 3 训练预发布版 2025-05-09）；本讲用它说明「不同法域的处理路径不同」。
- [Copyright and Artificial Intelligence, Part 2: Copyrightability（美国版权局，2025-01-29）](https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf)
  讲次 0011 · 核实 2026-12-11 · 证据层级：机构报告 · 用于：人类作者身份与 AI 辅助创作的可版权性分析；本讲只转述其问题框架（人类贡献到哪一步），不作为中国法下的结论。
- [EU AI Act, Article 50: Transparency Obligations（2026-08-02 起适用）](https://artificialintelligenceact.eu/article/50/)
  讲次 0011 · 核实 2026-12-11 · 证据层级：法规 · 用于：深度伪造内容的披露义务、艺术/创作类内容的披露方式；本讲用来说明「面向欧盟受众发布时的额外披露要求」。
- [OpenAI Usage Policies](https://openai.com/policies/usage-policies/)
  讲次 0011 · 核实 2026-12-11 · 证据层级：官方文档（平台规则）· 用于：平台禁止的用途（冒充、欺骗、侵权、规避审核等）；本讲据此说明「平台规则可能比法律更早约束你的操作」。

## 第 12 讲 · 鉴别、伦理与工作流收口（lessons/0012）

- [Reducing Risks Posed by Synthetic Content（NIST AI 100-4, 2025）](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-4.pdf)
  讲次 0012 · 核实 2026-12-11 · 证据层级：机构报告 · 用于：合成内容溯源与检测技术路径的综述，以及「检测不是单一判据」的机构口径；本讲据此组织「线索 + 局限 + 误判」三段。
- [GenImage: A Million-Scale Benchmark for Detecting AI-Generated Image（Zhu 等, 2023；arXiv:2306.08571）](https://arxiv.org/abs/2306.08571)
  讲次 0012 · 核实 2026-12-11 · 证据层级：第三方基准 · 用于：百万级 AI/真实图像检测基准；本讲用它说明检测器在跨生成器、压缩与后处理下的性能下降，而不是给「检测准确率」的单一数字。
- [Towards Universal Fake Image Detectors that Generalize Across Generative Models（Ojha 等, CVPR 2023；arXiv:2302.10174）](https://arxiv.org/abs/2302.10174)
  讲次 0012 · 核实 2026-12-11 · 证据层级：论文 · 用于：用预训练特征做「通用」假图检测的思路与泛化边界；本讲据此说明「换一个生成器，检测器可能就失灵」。
- [The DeepFake Detection Challenge (DFDC) Dataset（Dolhansky 等, 2020；arXiv:2006.07397）](https://arxiv.org/abs/2006.07397)
  讲次 0012 · 核实 2026-12-11 · 证据层级：第三方基准 · 用于：大规模深伪检测数据集的构建与评测方式；本讲只用它说明「基准性能不等于现实场景性能」。
- [C2PA 技术规范 2.1（官方）](https://c2pa.org/specifications/specifications/2.1/index.html)
  讲次 0012 · 核实 2026-12-11 · 证据层级：机构 / 标准组织 · 用于：内容凭证的清单结构（谁、用什么工具、改了什么）；本讲把「看元数据与凭证」列为鉴别流程的第一步，同时说明元数据可被剥离。
- [LAION-5B: An open large-scale dataset for training next generation image-text models（Schuhmann 等, 2022；arXiv:2210.08402）](https://arxiv.org/abs/2210.08402)
  讲次 0012 · 核实 2026-12-11 · 证据层级：论文 · 用于：大规模图文数据集的组织方式与已知局限；本讲用它讨论训练数据的代表性偏差与创作者权益争议，不下「数据一定侵权」的结论。

## 缺口（Gaps）

- **Midjourney 官方文档与条款**：`www.midjourney.com` 与 `docs.midjourney.com` 对本机自动请求返回 403/超时，无法实测，故本课不收录其链接，也不给具体参数与价格；需要时请在浏览器中自行访问并核对当前条款。
- **Hugging Face 模型卡**：`huggingface.co` 在本机网络连接超时；本课用 GitHub 官方仓库替代模型清单与许可信息。若你的网络可访问 HF，可把模型卡作为补充来源。
- **中文社区**：Reddit、Civitai、LMArena 等社区/榜单在本机不可达，缺少经过验证的中文创作者社区入口；本课不凭印象推荐社区。
- **中国大陆平台的具体发布规范**（电商主图尺寸、社交平台安全区、广告标识细则）：各平台规则更新频繁且常需登录后台查看，本课只给「去后台核对当前规范」的流程，不写会过期的像素与格式数字。
- **检测器的第三方独立评测**：现有基准多由研究者自建，跨模型、跨压缩条件的独立评测仍少；本课因此只讲检测的局限，不给「哪个检测器最准」的排名。

