    const GUIDE_NOTE = '评估基于厂商定位、模型档位、公开资料与常见使用体验整理，是定性参考而非精确跑分；模型版本迭代快，请以实际体验为准。'

    const MODEL_GUIDES = {
      deepseek: {
        label: 'DeepSeek · 深度求索',
        intro: 'DeepSeek 是深度求索推出的模型系列，靠开源权重和很低的 API 价格出圈。V3/V4 代起在数学、代码和中文长文上表现稳定，常被当作高性价比的日常主力。',
        strengths: ['数学与逻辑推理扎实，擅长分步骤分析问题', '代码生成、改错和阅读代码的能力突出', '中文表达自然，写作、总结不僵硬', 'API 价格低，开源权重可自行部署'],
        limits: ['以文本为主，图片理解能力弱', '官方服务高峰期容易限流或变慢', '知识截止时间较早，最新信息需要靠搜索工具补足'],
        ratings: { reasoning: 4.6, coding: 4.5, chinese: 4.6, multimodal: 1.5, speed: 4.0, value: 4.8 },
        verdict: '综合能力接近一线闭源模型，但成本和门槛低很多，适合写代码、改文档、做分析。如果任务强依赖图片或实时资讯，需要搭配多模态或搜索能力。',
      },
      zhipu: {
        label: '智谱 AI · GLM / Z.ai',
        intro: '智谱 AI 源自清华系团队，GLM 系列是国产大模型里迭代最勤的系列之一，覆盖闭源 API、开源权重和 Z.ai 海外版，主打中文理解与工具调用。',
        strengths: ['中文理解、写作与知识问答稳', '函数调用 / 工具调用（Agent 场景）成熟', '开源型号丰富，价格亲民'],
        limits: ['极限逻辑推理通常略逊于 DeepSeek 等头部', '不同 GLM 版本能力差距较大，要看具体型号', '纯文本版不支持图片，多模态需选专门的视觉版'],
        ratings: { reasoning: 4.2, coding: 4.0, chinese: 4.5, multimodal: 2.8, speed: 4.0, value: 4.4 },
        verdict: '务实型“全能选手”：中文和工具调用是强项，价格友好。日常办公、写报告和搭 Agent 工具链都很合适；高难度数学或算法题不如头部推理模型稳。',
      },
      kimi: {
        label: '月之暗面 · Kimi',
        intro: 'Kimi 是月之暗面（Moonshot AI）的模型系列，以长上下文和中文写作出名。K2/K3 代加强了推理与 Agent 工具调用能力，并开放了部分权重。',
        strengths: ['长文、长对话和资料整理能力强', '中文写作自然，语气稳', '针对 Agent 工具调用做了优化'],
        limits: ['多模态能力一般，图片理解有限', '代码能力中上，极致算法题不如专业推理模型', '热门时段容易排队或限流'],
        ratings: { reasoning: 4.2, coding: 3.9, chinese: 4.6, multimodal: 2.4, speed: 3.8, value: 4.2 },
        verdict: '适合“读长文 + 写中文 + 调工具”的组合任务，是处理报告、论文、合同的好选择；纯代码竞赛或重度数学推理不是它的主场。',
      },
      qwen: {
        label: '阿里通义 · Qwen',
        intro: '通义千问（Qwen）是阿里的大模型系列，开源型号从端侧小尺寸到旗舰大模型一应俱全，是国内开源生态最完整的一支。',
        strengths: ['中英文都扎实，能力均衡、没有明显短板', 'Qwen-Coder 等代码模型口碑好', '尺寸档位多，从本地小模型到云端旗舰都有'],
        limits: ['不同尺寸差距极大，小参数版处理复杂任务吃力', '多模态要选 VL / Omni 等专门版本', '系列型号太多，选择成本高'],
        ratings: { reasoning: 4.2, coding: 4.3, chinese: 4.5, multimodal: 3.4, speed: 4.1, value: 4.6 },
        verdict: '能力均衡、生态最全，适合把中文、代码和工具调用放在一起用；只要挑对尺寸档（小参数偏轻量、Max/Plus 偏强），是通用性很强的选择。',
      },
      doubao: {
        label: '字节跳动 · 豆包',
        intro: '豆包（Doubao）是字节跳动的大模型系列，背靠火山引擎，主打中文日常交互、多模态和低延迟，App 端用户量很大。',
        strengths: ['中文口语化和日常问答自然', '响应快，视觉、语音等多模态配套全', '与字节生态结合方便'],
        limits: ['开放权重少，第三方评测相对少', '复杂推理和长链条任务不算顶尖'],
        ratings: { reasoning: 4.0, coding: 3.8, chinese: 4.5, multimodal: 4.0, speed: 4.3, value: 4.2 },
        verdict: '偏“大众助手”定位：日常问答、内容创作和多模态体验顺手；硬核代码与复杂推理建议和头部推理模型配合使用。',
      },
      minimax: {
        label: 'MiniMax',
        intro: 'MiniMax 是国产大模型公司，系列模型以长上下文、推理和 Agent 能力见长，同时做语音、视频和陪伴类产品。',
        strengths: ['长上下文与复杂指令跟随不错', '中文创意写作、角色对话自然', '多模态产品线齐全'],
        limits: ['代码与严谨逻辑推理中上，不算最顶尖', '不同产品线命名容易混'],
        ratings: { reasoning: 4.0, coding: 3.8, chinese: 4.3, multimodal: 3.6, speed: 3.8, value: 4.1 },
        verdict: '适合长文本、创意写作和需要多模态配套的场景；纯工程编码或极限推理可以换更专精的模型。',
      },
      stepfun: {
        label: '阶跃星辰 · StepFun',
        intro: '阶跃星辰是国产“多模态 + 端侧”路线的代表之一，Step 系列覆盖语言、视觉、语音和图像生成。',
        strengths: ['多模态与语音结合好', '响应速度较快', '中文理解流畅'],
        limits: ['纯文本复杂推理和代码属于中上水平', '生态与第三方评测数量不及头部'],
        ratings: { reasoning: 3.8, coding: 3.6, chinese: 4.2, multimodal: 3.8, speed: 4.0, value: 4.1 },
        verdict: '偏多模态和实时交互的实用型模型，用来做语音、视觉类应用省事；纯代码和深度推理表现中规中矩。',
      },
      hunyuan: {
        label: '腾讯 · 混元',
        intro: '混元（Hunyuan）是腾讯的大模型系列，覆盖开源轻量型号（Hy 系列）到云端大模型，中文内容与腾讯生态整合较多。',
        strengths: ['中文表达稳定，适合内容与办公场景', '有开源轻量型号，推理成本低', '微信、腾讯云生态资源多'],
        limits: ['复杂推理和代码不是第一梯队', '开源型号偏轻量，能力上限有限'],
        ratings: { reasoning: 3.8, coding: 3.7, chinese: 4.3, multimodal: 3.2, speed: 3.9, value: 4.1 },
        verdict: '中文办公和内容生成够用，轻量开源版适合本地或低成本部署；需要高难度推理或编码时建议搭配其他模型。',
      },
      mimo: {
        label: '小米 · MiMo',
        intro: 'MiMo 是小米推出的模型系列，走轻量高效路线，尺寸不大，但推理与代码能力在同量级里比较能打；Flash 版本偏快速响应。',
        strengths: ['同尺寸里推理、代码表现不错', '响应快、资源占用低', '适合端侧或高并发轻量任务'],
        limits: ['上下文窗口和综合知识广度不如大杯模型', '多模态能力有限', '较新的系列，长期稳定性数据还不多'],
        ratings: { reasoning: 3.7, coding: 3.8, chinese: 3.9, multimodal: 2.6, speed: 4.3, value: 4.3 },
        verdict: '“小而快”的代表：日常问答、简单代码补全和批量小任务性价比高；复杂的多步骤推理或超大项目建议换更大模型。',
      },
      longcat: {
        label: '美团 · LongCat',
        intro: 'LongCat 是美团推出的大模型系列，主打超长上下文（可达百万 token 级）和通用对话，在免费通道里也能用到。',
        strengths: ['超长上下文，适合整本书或大仓库级别的输入', '中文与通用对话均衡', '免费渠道可零成本试用'],
        limits: ['视觉能力弱或不可靠（部分渠道标称支持但实际可能报错）', '生态和第三方评测较少，稳定性需实测'],
        ratings: { reasoning: 3.7, coding: 3.6, chinese: 4.0, multimodal: 2.6, speed: 3.8, value: 4.2 },
        verdict: '长文档处理是最大卖点；普通问答和写代码中规中矩。要喂长资料且预算有限时值得一试，做多模态任务先小测。',
      },
      openai: {
        label: 'OpenAI · GPT',
        intro: 'OpenAI 的 GPT 系列是目前综合能力最强的闭源模型之一，工具生态（函数调用、代码解释器、多模态）最成熟。',
        strengths: ['综合能力全面，推理、代码、写作都强', '多模态、语音与工具生态成熟', '指令遵循稳定'],
        limits: ['价格相对较高', '国内直连成本高，通常要 API 或聚合渠道', '高峰期偶尔会变慢或表现波动'],
        ratings: { reasoning: 4.8, coding: 4.6, chinese: 4.3, multimodal: 4.5, speed: 3.9, value: 3.0 },
        verdict: '预算充足且需要“什么都行”的稳定表现，GPT 系列是省心选择；如果只是中文日常或轻量编码，国产模型性价比更高。',
      },
      anthropic: {
        label: 'Anthropic · Claude',
        intro: 'Claude 是 Anthropic 的模型系列，在编码、长文理解和复杂指令遵循上口碑极好，很多开发者把它当作写代码的首选。',
        strengths: ['代码生成、重构与调试能力顶尖', '长文阅读与写作细腻', '指令遵循和安全性好'],
        limits: ['价格偏贵，订阅额度容易触顶', '部分敏感话题会更保守地拒绝', '多模态以图片理解为主，弱于 Gemini'],
        ratings: { reasoning: 4.7, coding: 4.9, chinese: 4.3, multimodal: 4.0, speed: 3.6, value: 2.9 },
        verdict: '重度写代码、改大项目或处理长文档时非常值得；但成本和配额要规划，日常小任务用国产模型更划算。',
      },
      google: {
        label: 'Google · Gemini',
        intro: 'Gemini 是 Google DeepMind 的多模态原生模型系列，以超大上下文窗口、图片/视频理解和快速度著称。',
        strengths: ['原生多模态，图像、视频、文档理解强', '上下文窗口大，适合超长输入', 'Flash 档速度快、价格低'],
        limits: ['中文表达偶有翻译腔', '复杂代码细节有时不如 Claude', '国内访问和合规门槛高'],
        ratings: { reasoning: 4.5, coding: 4.3, chinese: 4.1, multimodal: 4.8, speed: 4.3, value: 3.9 },
        verdict: '需要看图、看视频或一次性塞大量资料时最合适；纯中文写作或精细改代码，建议和 Claude、DeepSeek 对比着用。',
      },
      meta: {
        label: 'Meta · Llama',
        intro: 'Llama 是 Meta 的开源权重模型系列，生态庞大、可自部署，很多第三方服务都基于它微调。',
        strengths: ['开源可自托管，数据可控、边际成本低', '社区微调版本多', '英文能力扎实'],
        limits: ['中文与复杂推理通常不如一线闭源模型', '官方版本多模态能力有限', '需要自己准备算力'],
        ratings: { reasoning: 3.9, coding: 3.8, chinese: 3.6, multimodal: 3.1, speed: 4.0, value: 4.4 },
        verdict: '适合有私有化部署需求或想自己微调的团队；直接拿来当日常中文助手，体验一般不如国产或闭源模型。',
      },
      mistral: {
        label: 'Mistral AI',
        intro: 'Mistral 是欧洲的开源模型公司，模型偏“小而高效”，Mixtral 等 MoE 架构很有代表性。',
        strengths: ['轻量高效，推理成本低', '英文和欧洲语言好', '开源协议较宽松'],
        limits: ['中文能力明显弱于国产模型', '复杂推理和代码一般', '生态以海外为主'],
        ratings: { reasoning: 3.8, coding: 3.7, chinese: 3.3, multimodal: 3.1, speed: 4.2, value: 4.2 },
        verdict: '适合英文、多语言或预算敏感的轻量任务；中文场景不建议作为主力。',
      },
      xai: {
        label: 'xAI · Grok',
        intro: 'Grok 是 xAI 的模型系列，接入 X 平台实时信息，以推理能力和鲜明的个性出名。',
        strengths: ['推理与知识面广，能用 X 平台实时信息', '响应较快', '多模态在逐步完善'],
        limits: ['生态和工具链不如 OpenAI、Anthropic 成熟', '中文表达不如国产模型自然', '稳定性与合规政策多变'],
        ratings: { reasoning: 4.3, coding: 4.0, chinese: 3.9, multimodal: 3.6, speed: 4.0, value: 3.5 },
        verdict: '关注海外实时话题或 X 生态时值得用；中文写作、国内开发场景不是首选。',
      },
      nvidia: {
        label: 'NVIDIA · Nemotron',
        intro: 'Nemotron 是 NVIDIA 发布的开源模型系列，面向企业私有化与本地推理，常搭配 RTX 显卡部署。',
        strengths: ['开源可控，方便本地部署', '英文和代码基础不错', '与 NVIDIA 推理栈适配好'],
        limits: ['中文优化一般', '生态以英文为主', '轻量型号复杂推理有限'],
        ratings: { reasoning: 3.7, coding: 3.6, chinese: 3.5, multimodal: 3.3, speed: 3.9, value: 4.2 },
        verdict: '有 NVIDIA 硬件或私有部署需求时合适；直接用于中文日常办公表现一般。',
      },
      groq: {
        label: 'Groq',
        intro: 'Groq 是以 LPU 硬件提供超高速推理的服务平台，上面通常跑开源模型（如 Llama、Qwen 等），速度是最大卖点。',
        strengths: ['响应极快，适合实时交互', '价格通常较低', '接口兼容 OpenAI 格式'],
        limits: ['实际能力取决于所跑的模型本身', '可选模型和上下文受平台限制', '中文和多模态支持看具体模型'],
        ratings: { reasoning: 3.7, coding: 3.6, chinese: 3.6, multimodal: 3.0, speed: 4.9, value: 4.1 },
        verdict: '对速度敏感（如语音对话、批量生成）时体验很好；模型能力上限取决于它背后跑的那款开源模型。',
      },
      yi: {
        label: '零一万物 · Yi',
        intro: 'Yi 系列是零一万物推出的模型，早期以中英双语和开源著称，后续更新节奏放缓。',
        strengths: ['中英双语均衡', '开源版可自行部署', '长文写作尚可'],
        limits: ['版本更新慢，已不是第一梯队', '多模态和工具调用偏弱', '生态活跃度下降'],
        ratings: { reasoning: 3.6, coding: 3.5, chinese: 3.9, multimodal: 2.4, speed: 4.0, value: 4.0 },
        verdict: '老牌的“够用型”模型，已有部署可以继续用；新项目建议优先考虑更新更活跃的系列。',
      },
      flint: {
        label: 'Flint · Kilo 生态',
        intro: 'Flint 是 Kilo Code（开源 AI 编程工具）生态里提供的模型，常见为 40B 量级的免费版本，定位偏代码与通用对话。',
        strengths: ['代码补全、解释和小范围改错较顺手', '免费可用，成本低', '响应较快'],
        limits: ['40B 级体量，复杂架构设计和长链条推理能力有限', '中文和世界知识一般', '生态较新，第三方评测少'],
        ratings: { reasoning: 3.4, coding: 3.7, chinese: 3.0, multimodal: 1.3, speed: 4.1, value: 4.4 },
        verdict: '作为免费用用的“随手编码助手”合格，适合小脚本、小改动和代码解释；复杂项目仍需换更大的模型。',
      },
      muse: {
        label: 'Muse · 实验向轻量模型',
        intro: 'Muse 是免费通道里的实验 / 轻量模型代号，公开资料很少，定位偏快速对话。',
        strengths: ['响应轻快', '免费使用'],
        limits: ['公开评测与文档少', '复杂任务能力未知'],
        ratings: { reasoning: 3.5, coding: 3.6, chinese: 3.5, multimodal: 2.0, speed: 4.0, value: 4.2 },
        verdict: '当作“尝鲜型”模型更合适：简单对话可以，重要任务建议选择资料透明的主流模型。',
      },
    }

    /* ---------- Concise real-world usage feel: curated first, evidence-based inference for the rest ---------- */

    const FEEL_UPDATED = '2026-12'
    const FEEL_LEVELS = {
      high: { label: '多源印证', evidence: '官方 / 榜单 / 社区口碑' },
      mid: { label: '有依据推断', evidence: '官方资料 / 榜单 / 同系列口碑' },
      infer: { label: '推断', evidence: '官方规格 / 同系列资料' },
      limited: { label: '资料有限', evidence: '公开规格' },
      rules: { label: '榜单 + 官方资料' },
      product: { label: '产品机制' },
    }

    const USAGE_FEELS = {
      'deepseek-v41-flash': {
        feel: '便宜、快、上下文大，读长文、整理资料、改小脚本很顺手，是典型的高频主力替补；难题容易答得浅，长链路任务别硬撑。',
        bestFor: '日常问答、长文档总结、脚本与代码小改',
        avoid: '高难度推理、复杂重构和多步 Agent 任务',
        level: 'high',
      },
      'deepseek-v4-pro': {
        feel: '同代旗舰，复杂任务和 Agent 编程更有底气，输出比 Flash 慢一些；实测分项不全，实际强度建议自己拿难题验一下。',
        bestFor: '复杂代码、Agent 编程、质量优先任务',
        avoid: '高频简单问答（成本与速度不划算）',
        level: 'mid',
        evidence: '官方定位 / Arena / 同系列资料',
      },
      'deepseek-v4-flash': {
        feel: '上一代轻量档，低价渠道下当零成本替补很合适；简单问答和格式整理够用，复杂任务容易漏条件。',
        bestFor: '简单问答、批量文本整理、低风险试错',
        avoid: '正式工作、复杂推理与长代码',
        level: 'mid',
        evidence: '官方定位 / 同系列推断',
      },
      'deepseek-v31-terminus': {
        feel: '老一代通用模型，代码阅读和评审场景还稳，接口成熟；作为日常主力已经明显偏旧。',
        bestFor: '代码评审裁判、固定批量检查',
        avoid: '日常主力、复杂推理与多模态',
        level: 'mid',
        evidence: '官方定位 / 渠道用途',
      },
      'kimi-k32-flash': {
        feel: '轻量档里少见的强代码与推理，价格低、支持图片和 1M 上下文，写代码和改文档都很能打；免费通道容易排队，极限难题仍差一档。',
        bestFor: '日常写代码、改文档、长上下文问答',
        avoid: '超难推理、对可用性要求极高的关键任务',
        level: 'high',
      },
      'kimi-k31-pro': {
        feel: '国产里硬实力和数据都靠前，复杂代码、长文分析稳；速度慢、价格比 Flash 贵不少，适合高价值任务而不是高频聊天。',
        bestFor: '复杂代码、长文分析、质量优先任务',
        avoid: '高频日常问答、预算敏感场景',
        level: 'high',
      },
      'kimi-k3': {
        feel: '对话和中文写作体验讨喜，长文能力继承 Kimi 优势；实测分项缺失、价格偏贵且速度一般，选型时不如 K3.1 Pro / K3.2 Flash 确定。',
        bestFor: '中文长文写作、对话体验',
        avoid: '需要可核对硬指标的选型、重度高频调用',
        level: 'mid',
        evidence: '官方定位 / Arena',
      },
      'kimi-k26': {
        feel: '上一代 Kimi，中文长文底子还在，也能读图；推理和代码已落后于 K3 系，新任务没必要优先。',
        bestFor: '已有配置下的中文长文、轻度看图',
        avoid: '新项目选型、复杂代码与推理',
        level: 'infer',
        evidence: '官方资料 / 历史口碑',
      },
      'kimi-k25': {
        feel: '偏老的多模态 Kimi，截图和文档照片能看，中文写作仍可用；推理、代码和速度都不占优，只适合当备选。',
        bestFor: '需要图片输入且不想换渠道的中文任务',
        avoid: '复杂推理、代码和追求效率的场景',
        level: 'infer',
        evidence: '官方资料 / 同系列推断',
      },
      'glm-54': {
        feel: '中文、工具调用和日常开发都稳，支持图片/视频和百万级上下文，响应也顺；综合实力离头部还有距离，价格不算便宜。',
        bestFor: '中文办公、工具调用、日常开发',
        avoid: '追求极限推理或极致性价比',
        level: 'high',
      },
      'glm-53': {
        feel: '文本对话很讨喜，Arena 偏好分高，中文交流顺；只支持纯文本、价格偏高，综合排名有数据缺失水分。',
        bestFor: '高质量中文对话、文本写作',
        avoid: '看图、多模态、追求硬核推理',
        level: 'mid',
        evidence: '榜单（Arena）/ 官方资料',
      },
      'glm-53-flash': {
        feel: '便宜、能看图/视频、上下文长，日常聊天和资料整理顺滑；复杂推理和代码偏弱，速度也一般，适合预算敏感用户。',
        bestFor: '中文对话、资料整理、轻量多模态',
        avoid: '复杂推理、难题、重度代码',
        level: 'high',
      },
      'glm-53-flashx': {
        feel: '轻量便宜、支持看图，想低成本用多模态可以试；缺少实测数据，稳定性和复杂任务能力未知，别当主力。',
        bestFor: '低成本轻量看图、日常问答',
        avoid: '主力使用、复杂任务与关键决策',
        level: 'infer',
        evidence: '官方定位 / 同系列推断',
      },
      'glm-51': {
        feel: '老一代 GLM，对话底子还在，速度不慢；缺硬分项、价格接近新旗舰，新任务直接看 5.4 / 5.3 更合适。',
        bestFor: '已有配置下的中文问答、工具调用',
        avoid: '新项目选型、性价比敏感场景',
        level: 'infer',
        evidence: '官方资料 / 同系列推断',
      },
      'glm-5': {
        feel: '更老的 GLM，中文理解和基础对话还能用，速度尚可；推理和代码偏弱，同价位有更新选择。',
        bestFor: '低成本中文文本备用',
        avoid: '复杂推理、代码、新任务首选',
        level: 'infer',
        evidence: '官方资料 / 同系列推断',
      },
      'glm-47': {
        feel: '低价文本备用，中文问答写作还能应付；不支持图片，推理和代码明显落后，对能力有要求就别用。',
        bestFor: '低成本纯文本问答、简单写作',
        avoid: '图片、复杂推理、代码',
        level: 'infer',
        evidence: '官方资料 / 历史定位',
      },
      'glm-5v-turbo': {
        feel: '专攻图片和视频理解的视觉模型，看截图、图表、视频内容合适，响应较快；纯文本推理和代码不是它的事。',
        bestFor: '图片/视频理解、截图与图表分析',
        avoid: '纯文本推理、代码、通用主力',
        level: 'mid',
        evidence: '官方定位 / 同系列口碑',
      },
      'qwen4-max': {
        feel: '国产旗舰里硬实力靠前，中英文均衡，代码和图片/视频都支持，约 1M 上下文；价格不低，综合分数据不完整。',
        bestFor: '多模态通用任务、复杂代码、长文',
        avoid: '预算极敏感、只需要简单问答',
        level: 'high',
        evidence: '榜单 / 官方资料',
      },
      'qwen38-max': {
        feel: '上一代 Qwen 旗舰，对话偏好和中文知识面不错，长上下文与多模态有基础；价格更高、速度更慢，新任务优先 Qwen4-Max。',
        bestFor: '已有渠道下的中文长文、多模态任务',
        avoid: '新任务首选、追求性价比与速度',
        level: 'mid',
        evidence: '榜单（Arena）/ 官方资料',
      },
      'qwen38-flash': {
        feel: '便宜、支持图片/视频和长上下文，中文基础稳；缺实测分、复杂任务会吃力，适合低风险轻任务。',
        bestFor: '低成本中文问答、轻量多模态',
        avoid: '复杂推理、代码、关键任务',
        level: 'infer',
        evidence: '官方定位 / 同系列推断',
      },
      'qwen36-plus': {
        feel: '中杯均衡型，中文问答稳、看图看视频、价格便宜；代际较旧且无实测，复杂任务上限有限。',
        bestFor: '低成本中文通用问答、轻量多模态',
        avoid: '高强度主力、复杂推理与代码',
        level: 'infer',
        evidence: '官方资料 / 同系列推断',
      },
      'qwen35': {
        feel: '老一代 Qwen，便宜且支持多模态输入，中文基础可用；推理和代码落后，只适合当替补。',
        bestFor: '低成本中文基础问答',
        avoid: '复杂任务、新任务主力',
        level: 'infer',
        evidence: '官方资料 / 历史定位',
      },
      'mimo-v26-pro': {
        feel: '价格低、多模态齐全（图/音/视频）、约 1M 上下文，日常聊天和写作很顺手；硬推理和复杂代码偏弱，速度也偏慢。',
        bestFor: '低价多模态问答、日常聊天与写作',
        avoid: '硬核代码、数学推理、长链路 Agent',
        level: 'high',
        evidence: '榜单 / 官方资料',
      },
      'mimo-v26-flash': {
        feel: '价格极低甚至免费，能看音频/视频/图片，基础对话可用；速度偏慢，复杂任务能力弱，只适合轻量问答。',
        bestFor: '零成本轻量多模态问答',
        avoid: '复杂代码、推理、重要决策',
        level: 'mid',
        evidence: '榜单（Arena）/ 官方资料',
      },
      'minimax-m4': {
        feel: '国产旗舰里性价比很突出，硬分接近 Kimi K3.1 Pro，支持图/视频、速度约 91 tok/s，价格更低；对话偏好稍弱，Agent 实测有限。',
        bestFor: '写代码、通用分析、性价比旗舰',
        avoid: '极度看重对话偏好或 Agent 实测',
        level: 'high',
      },
      'minimax-m31-flash': {
        feel: '便宜、快、支持图/视频和约 1M 上下文；核心实测缺失，同价位 Kimi K3.2 Flash 更确定，适合已有稳定渠道时备用。',
        bestFor: '低成本轻量多模态、快速问答',
        avoid: '关键任务、需要硬指标支撑的选型',
        level: 'infer',
        evidence: '官方资料 / 同系列推断',
      },
      'minimax-m3': {
        feel: '上一代 MiniMax，响应快、便宜、支持多模态；对话偏好与复杂任务偏弱，新选择优先 M4。',
        bestFor: '快速轻任务、低成本多模态问答',
        avoid: '复杂推理、代码、新任务主力',
        level: 'infer',
        evidence: '榜单 / 官方资料',
      },
      'minimax-m27': {
        feel: '老一代 MiniMax，低价文本备用，响应较快；不支持图片，推理和代码弱。',
        bestFor: '低成本文本问答备用',
        avoid: '图片、复杂任务、主力使用',
        level: 'infer',
        evidence: '官方资料 / 历史定位',
      },
      'doubao-2-0-mini': {
        feel: '豆包中文口语化好、响应快，适合零成本日常问答；没有实测分，复杂推理和代码吃力。',
        bestFor: '日常中文问答、简单高频任务',
        avoid: '代码、严肃分析、复杂推理',
        level: 'infer',
        evidence: '官方定位 / 豆包系口碑',
      },
      'doubao-seed-20-code': {
        feel: '面向代码生成和修复的专精模型，写小项目、补全改错成本低；无公开实测，复杂架构和多模态能力未知。',
        bestFor: '低成本代码补全、小项目、改错',
        avoid: '复杂跨文件重构、通用写作、多模态',
        level: 'infer',
        evidence: '官方定位 / 渠道资料',
      },
      'doubao-seed-21-pro': {
        feel: '豆包 Seed 系旗舰，中文表达和日常任务体验好，工具生态完整；缺公开硬分，硬核代码和数学能力要自己实测。',
        bestFor: '豆包生态、中文任务、综合日常使用',
        avoid: '需要硬指标保证的代码/数学难题',
        level: 'infer',
        evidence: '官方定位 / 生态资料',
      },
      'doubao-seed-21-turbo': {
        feel: '响应快、支持图/视频，中文交互自然；无实测分且轻量档硬推理与代码有限，适合日常快速问答。',
        bestFor: '快速中文问答、轻量多模态',
        avoid: '复杂推理、长代码、关键任务',
        level: 'infer',
        evidence: '官方资料 / 同系列推断',
      },
      'doubao-seed-22-turbo': {
        feel: '较新的豆包轻量档，中文问答和改写顺手，渠道倍率低；缺实测分，复杂推理和长代码弱。',
        bestFor: '低成本中文问答、改写、轻任务',
        avoid: '复杂推理、长代码、质量优先任务',
        level: 'infer',
        evidence: '官方资料 / 同系列推断',
      },
      'spark-x26': {
        feel: '讯飞星火轻量档，速度和成本友好，中文日常对话可用；资料少、能力上限低，只当随手备用。',
        bestFor: '轻量中文问答、低风险简单任务',
        avoid: '正式任务、复杂推理与代码',
        level: 'infer',
        evidence: '官方资料 / 同系列推断',
      },
      'hy4': {
        feel: '混元上一代通用模型，AA 32 / 代码 38 在中档里可核对，价格不高、能看图；同价位 Kimi K3.2 Flash 更强更便宜，除非偏好混元渠道。',
        bestFor: '混元渠道下的中文通用问答、轻量看图',
        avoid: '高性价比选型、难题与复杂代码',
        level: 'high',
        evidence: '榜单 / 官方资料',
      },
      'hy4-flash': {
        feel: '混元轻量档，成本低、中文对话基础可用；AA 22 偏低且数据少，适合当低成本备用而非主力。',
        bestFor: '低成本中文轻任务',
        avoid: '主力使用、代码与复杂推理',
        level: 'mid',
        evidence: '榜单（AA）/ 官方资料',
      },
      'nemotron-35-super-vl': {
        feel: '速度极快、价格极低/免费、能看图看视频，还开源可私有化；智能水平偏低，适合批量简单视觉任务。',
        bestFor: '批量简单视觉识别、私有化部署、高速轻任务',
        avoid: '复杂推理、数学、严肃代码',
        level: 'high',
        evidence: '榜单 / 开源资料',
      },
      'nemotron-35-lightning': {
        feel: '几乎免费、速度取向的极轻模型，只适合简单文本处理；能力未知且不支持图片。',
        bestFor: '极低成本简单文本处理',
        avoid: '难题、代码、多模态',
        level: 'infer',
        evidence: '官方资料 / 同系列推断',
      },
      'nemotron-3-ultra': {
        feel: '参数大、开源可私有化、上下文长且可免费使用；但 Arena 偏低、缺硬分，属于“大杯但表现待验证”。',
        bestFor: '开源私有化、长上下文试水',
        avoid: '需要硬指标保证的主力任务',
        level: 'mid',
        evidence: '榜单（Arena）/ 官方资料',
      },
      'nemotron-3-nano-omni': {
        feel: '免费开源的小型全模态模型，能看音频/图片/视频，简单多模态问答够用；知识与复杂推理有限。',
        bestFor: '免费/私有化的简单多模态问答',
        avoid: '复杂任务、严肃代码、知识密集任务',
        level: 'infer',
        evidence: '官方资料 / 开源资料',
      },
      'muse-ember-11': {
        feel: '轻量档里 AA 37 / 代码 42 很能打，价格低、速度约 283 tok/s，模态齐全；免费渠道有地区限制，Arena 数据缺失。',
        bestFor: '高性价比轻量主力、多模态日常任务',
        avoid: '对可用性和地区稳定性要求高的关键任务',
        level: 'high',
        evidence: '榜单 / 官方资料',
      },
      'sensenova-69-flash': {
        feel: '商汤 Flash 轻量模型，免费渠道零成本，中文对话和日常问答顺；没有实测分，推理和代码有限。',
        bestFor: '免费中文日常问答、轻任务',
        avoid: '复杂推理、代码、关键任务',
        level: 'infer',
        evidence: '官方资料 / 免费渠道信息',
      },
      'sensenova-68-flash-lite': {
        feel: '超轻量免费模型，响应快，只适合简单中文对话；能力上限低，复杂任务不要用。',
        bestFor: '零成本简单中文问答',
        avoid: '任何复杂或正式任务',
        level: 'infer',
        evidence: '官方资料 / 渠道信息',
      },
      'step-5': {
        feel: '阶跃星辰均衡型，AA 36 / 代码 43、速度约 165 tok/s、支持图片/视频和长上下文；对话偏好和稳定性一般，离国产头部还有差距。',
        bestFor: '快速通用问答、轻中度代码、多模态',
        avoid: '高难推理、对对话体验要求高的场景',
        level: 'high',
        evidence: '榜单 / 官方资料',
      },
      'flint': {
        feel: '免费的随手编码助手，256K 上下文、可调思考档位；体量小，复杂架构和长链路推理有限，中文知识一般。',
        bestFor: '免费写小脚本、代码问答、读中等文件',
        avoid: '复杂项目架构、长链路推理、中文长文',
        level: 'mid',
        evidence: '官方资料 / 免费渠道信息',
      },
      'muse-wonder': {
        feel: '对话和写作体验顶尖（Arena 1513.8），AA 40 / 代码 46，多模态齐全；价格偏贵，综合实力仍低于顶级旗舰。',
        bestFor: '高质量对话、写作、多模态创作',
        avoid: '预算敏感、追求最高综合硬分',
        level: 'high',
      },
      'muse-glimmer': {
        feel: '低价轻量多模态模型，分项完整、能看图/视频；AA 31 / 代码 36 偏低，速度一般，属于普通备用档。',
        bestFor: '低成本轻量看图、普通问答',
        avoid: '复杂推理、代码、主力使用',
        level: 'mid',
        evidence: '榜单 / 官方资料',
      },
      'router': {
        feel: '自动路由省心，不用自己选型号；但每次实际模型可能不同，结果不可复现，重要任务很难判断和追责。',
        bestFor: '完全不想选型、结果不重要的随手提问',
        avoid: '代码、长文、关键任务、需要可复现结果',
        level: 'product',
      },
      'seedance-2-0': {
        feel: '文生/图生视频能力不错，适合短片与素材生成；不是聊天模型，成本高、耗时久，合规和版权要自己把关。',
        bestFor: '短视频、图生视频、素材生成',
        avoid: '文本问答、代码、分析',
        level: 'mid',
        evidence: '官方资料 / 渠道信息',
      },
      'seedance-2-0-fast': {
        feel: '视频生成快速预览档，出片快、成本低，适合先试提示词；画质细节弱于标准版，仍比文本模型慢很多。',
        bestFor: '提示词快速试错、草稿预览',
        avoid: '正式成片、高质量细节要求',
        level: 'mid',
        evidence: '官方资料 / 渠道信息',
      },
      'seedance-2-5': {
        feel: '新一代视频生成，画质和运动一致性更好，适合正式成片；成本和耗时长，非对话模型。',
        bestFor: '正式成片、广告素材',
        avoid: '日常文本问答、代码、低成本草稿',
        level: 'mid',
        evidence: '官方资料 / 渠道信息',
      },
      'big-pickle': {
        feel: '完全免费、能看图、256K 上下文，还能调思考预算；身份与能力不透明、无实测，免费通道稳定性未知，只适合尝鲜。',
        bestFor: '零成本尝鲜、简单看图问答',
        avoid: '正式任务、需要可信来源与稳定性的场景',
        level: 'infer',
        evidence: '官方资料 / 免费渠道信息',
      },
      'iceman-free': {
        feel: '免费、256K 上下文、可调思考预算，但只支持文本且身份不明、无实测；适合零成本简单任务。',
        bestFor: '零成本简单文本处理',
        avoid: '正式任务、图片、需要可靠结果',
        level: 'infer',
        evidence: '免费渠道信息',
      },
      'jev-1-13-free': {
        feel: '免费、能看图、响应轻快；上下文仅约 63K，身份与能力不透明，只适合短问答尝鲜。',
        bestFor: '免费短问答、轻量看图',
        avoid: '长文、正式任务、可靠结果',
        level: 'infer',
        evidence: '免费渠道信息',
      },
      'beam-contributor': {
        feel: '约 1M 上下文、免费、可调思考强度，适合长文本摘要试水；无实测、仅文本、背景资料少，稳定性未知。',
        bestFor: '免费长文本摘要、轻量尝试',
        avoid: '重要任务、图片、需要可验证能力',
        level: 'infer',
        evidence: '免费渠道信息 / 官方规格',
      },
      'glyph-cluster': {
        feel: '免费试用、250K 上下文、多档思考强度；匿名模型能力无法验证，且可能随时下线，只适合尝鲜。',
        bestFor: '尝鲜体验、简单文本问答',
        avoid: '正式任务、长期依赖',
        level: 'infer',
        evidence: '免费渠道信息',
      },
      'intellect-4': {
        feel: '免费开源、约 1M 上下文、可调思考档位，长文处理可以试；缺实测、仅文本，推理和代码水平未知。',
        bestFor: '长文试水、开源/免费探索',
        avoid: '需要可靠能力保证的代码与推理',
        level: 'infer',
        evidence: '官方资料 / 开源信息',
      },
      'lfm-3-1-7b': {
        feel: '1.7B 极轻模型，可端侧运行、免费、256K 上下文；知识、推理和代码都很有限，只适合演示或极简单任务。',
        bestFor: '端侧演示、极简单文本任务',
        avoid: '正式工作、知识问答、代码',
        level: 'infer',
        evidence: '官方资料 / 开源规格',
      },
      'solar-mini-45': {
        feel: '免费轻量模型，AA 23 有单项实测、512K 上下文；只有文本、能力偏低，适合免费备用。',
        bestFor: '免费轻量文本问答',
        avoid: '难题、代码、多模态',
        level: 'mid',
        evidence: '榜单（AA）/ 官方资料',
      },
      'particle-1': {
        feel: '免费、能看图、约 1M 上下文，适合免费看图与长文本尝鲜；无实测、轻量定位，推理和代码未知。',
        bestFor: '免费看图、长文轻量试水',
        avoid: '正式任务、复杂推理与代码',
        level: 'infer',
        evidence: '官方资料 / 免费渠道信息',
      },
      'toolcall': {
        feel: '专门面向工具/函数调用的免费模型，约 977K 上下文；思考常开、输出上限 16K，通用问答和写作能力未知，只适合工具调用原型。',
        bestFor: '工具调用原型、函数调用实验',
        avoid: '日常聊天、写作、长输出任务',
        level: 'mid',
        evidence: '官方定位 / 渠道资料',
      },
      'kilo-flint': {
        feel: '完全免费的随手编程助手，256K 上下文、可调思考档位；体量小，复杂架构和长链路推理有限。',
        bestFor: '免费写脚本、代码问答、读中等文件',
        avoid: '复杂项目架构、长链路推理',
        level: 'mid',
        evidence: '官方资料 / 免费渠道信息',
      },
    }

    const FEEL_RULES = [
      {
        re: /(^|[^a-z0-9])hy[._-]?4[._-]?1[._-]?flash([^a-z0-9]|$)|hunyuan[^a-z0-9]*4[._-]?1[^a-z0-9]*flash/,
        data: {
          feel: '倾向执行型选手：办公文件、网页操作、多步电脑任务很积极，能自己往下推进；但语言组织和长对话一致性较弱，容易答得急、前后对不上。',
          bestFor: '电脑操作、PPT/Word/表格编辑、多步自动化任务',
          avoid: '长对话讨论、严谨写作、需要反复推敲的方案',
          level: 'mid',
          evidence: '官方发布 / 实测报道 / 社区反馈',
        },
      },
    ]

    const FAMILY_FEELS = {
      deepseek: { feel: '长文、代码和中文表达稳，价格低，是很多人的日常主力；高峰期偶尔限流，难题上限不如海外顶级旗舰', bestFor: '写代码、改文档、长文分析', avoid: '强依赖图片或实时资讯的任务' },
      zhipu: { feel: '中文理解、写作和工具调用顺手，价格友好；极限推理通常略逊于头部，版本间差距较大', bestFor: '中文办公、报告撰写、Agent 工具链', avoid: '高难数学或算法题、需要强视觉的任务' },
      kimi: { feel: '长文阅读、中文写作和 Agent 工具调用是主场；多模态一般，热门时段可能排队', bestFor: '长文资料整理、中文写作、调工具', avoid: '极限代码竞赛、重度看图任务' },
      qwen: { feel: '中英文均衡、尺寸档位全，代码和工具调用都有底子；不同尺寸差距大，看具体型号再选', bestFor: '中文通用问答、代码、轻量多模态', avoid: '拿小参数版硬扛复杂任务' },
      doubao: { feel: '中文口语化和日常问答自然，响应快、多模态配套全；复杂推理和长链条任务不算顶尖', bestFor: '中文日常助手、内容创作、多模态体验', avoid: '硬核代码、复杂推理与长链路 Agent' },
      minimax: { feel: '长上下文、创意写作和 Agent 能力不错，多模态产品线全；代码和严谨推理中上，不算最顶尖', bestFor: '长文本、创意写作、多模态配套', avoid: '纯工程编码、极限推理' },
      stepfun: { feel: '多模态和实时交互顺手，中文理解流畅、响应较快；纯文本复杂推理和代码中规中矩', bestFor: '语音/视觉交互、中文实时问答', avoid: '深度推理、大型代码工程' },
      hunyuan: { feel: '中文办公和内容生成稳，轻量开源型号成本低；复杂推理和代码不是第一梯队，不同型号取向差异大', bestFor: '中文办公、内容生成、低成本部署', avoid: '高难推理、复杂编码任务' },
      mimo: { feel: '同尺寸里推理和代码比较能打，响应快、资源占用低；上下文和知识广度不如大杯，多模态有限', bestFor: '端侧、高并发轻任务、日常问答', avoid: '超大项目、复杂多步推理' },
      longcat: { feel: '超长上下文是最大卖点，中文和通用对话均衡；视觉较弱，生态和评测少，稳定性要实测', bestFor: '整本书/大仓库级长文处理', avoid: '多模态、需要成熟生态保障的任务' },
      openai: { feel: '综合能力全面，推理、代码、写作和多模态都成熟，指令跟随稳；价格相对高，偶尔会波动', bestFor: '质量优先的通用任务、复杂工程与多模态', avoid: '预算极紧、只需要中文轻量问答' },
      anthropic: { feel: '代码、长文写作和指令遵循口碑突出，风格细腻稳健；价格偏高，部分场景速度一般', bestFor: '复杂代码、长文写作、严谨分析', avoid: '追求极低价或极速响应' },
      google: { feel: '原生多模态和超长上下文强，看图文、视频和整仓资料顺手；不同档位能力差距大，旗舰偏贵', bestFor: '多模态理解、超长输入、通用复杂任务', avoid: '预算敏感、只看纯文本轻任务' },
      meta: { feel: '开源可自托管、社区微调多，英文和代码基础扎实；中文和部分专业任务不如闭源头部', bestFor: '开源私有化、英文任务、社区生态', avoid: '强中文办公、需要开箱即用的顶尖中文体验' },
      mistral: { feel: '轻量高效、推理成本低，英文和欧洲语言好，接口兼容性好；中文与超难任务不是强项', bestFor: '低成本英文任务、批量处理、轻量部署', avoid: '中文长文、极限推理' },
      xai: { feel: '推理与知识面广，能结合 X 平台实时信息，响应较快；多模态还在完善，中文表现不如国产头部稳', bestFor: '实时资讯、通用推理、英文问答', avoid: '强中文写作、复杂多模态任务' },
      nvidia: { feel: '开源可控、方便本地部署，英文和代码基础不错，与 NVIDIA 推理栈适配好；智能上限和中文一般', bestFor: '本地/私有化部署、批量轻任务、英文问答', avoid: '高难推理、中文写作' },
      groq: { feel: '响应极快、价格低，适合实时交互和高吞吐批量调用；模型能力取决于具体型号，复杂任务上限有限', bestFor: '实时交互、低延迟批量任务', avoid: '需要深度思考的高难任务' },
      yi: { feel: '中英双语均衡、开源可自部署，长文写作尚可；生态和更新节奏弱于一线大厂', bestFor: '双语问答、开源部署、长文写作', avoid: '追求最新旗舰能力与完善工具生态' },
      flint: { feel: '免费的随手编码助手，响应快、成本为零；体量小，复杂架构和长链路推理有限', bestFor: '小脚本、代码解释、轻量改错', avoid: '复杂项目架构、长链路推理' },
      muse: { feel: '偏实验向的轻量模型，响应轻快、免费尝鲜；公开资料少，复杂任务能力不确定', bestFor: '简单对话、尝鲜试用', avoid: '重要任务、复杂推理与代码' },
    }

    function feelLevelInfo(level) {
      return FEEL_LEVELS[level] || FEEL_LEVELS.infer
    }

    function inferredUsageFeel(guideKey, metric, flags, free) {
      const fam = FAMILY_FEELS[guideKey] || null
      const signals = []
      if (flags.light) signals.push('实际用起来响应快、成本低，适合高频轻任务，复杂推理和长代码容易力不从心')
      else if (flags.flagship) signals.push('能力上限偏高，适合难题和质量优先任务，代价是更慢、更贵')
      else if (flags.reasoning) signals.push('更愿意分步推理，难题更稳，但输出偏长、简单问题会显得啰嗦')
      else if (flags.coder) signals.push('针对代码补全、改错和生成做过优化，通用写作和多模态可能弱一些')
      else if (metric && metric.measured && metric.composite !== null && metric.composite >= 48) signals.push('综合实测处在第一梯队，复杂任务更有底气')
      else if (metric && metric.measured && metric.composite !== null && metric.composite >= 34) signals.push('综合实测属于日常够用的一档')
      else if (metric && metric.aa !== null && metric.aa < 25) signals.push('实测智能指数偏低，适合简单任务而非硬推理')
      else if (metric && metric.speed !== null && metric.speed >= 150) signals.push('响应速度是明显优点，适合高频调用')
      if (metric && metric.code !== null && metric.code >= 45) signals.push('代码分项突出，写代码和改错是强项')
      if (metric && metric.ctxK && metric.ctxK >= 500) signals.push('长上下文适合整本书或大仓库级别的输入')
      if (free && !signals.some(s => s.includes('免费'))) signals.push('免费通道零成本，但可能限流或排队')
      if (!fam && (metric == null || !metric.orModel)) {
        return {
          feel: '公开资料较少，暂时只能确认它是一款常规对话模型；具体强弱和稳定性建议先用低风险任务实测。',
          bestFor: '低风险日常问答与简单文本处理',
          avoid: '关键任务、复杂推理、代码与多模态',
          level: 'limited',
          levelLabel: feelLevelInfo('limited').label,
          evidence: '公开规格',
          updated: FEEL_UPDATED,
        }
      }
      const base = fam ? fam.feel : '公开资料较少，只能按通用模型看待'
      const extra = signals.filter(s => !base.includes(s)).slice(0, 1).join('；')
      let bestFor = fam ? fam.bestFor : '日常问答与简单文本任务'
      let avoid = fam ? fam.avoid : '关键任务、复杂推理与代码'
      if (flags.light && !bestFor.includes('轻')) bestFor += '、轻量高频调用'
      if (flags.flagship && !bestFor.includes('难')) bestFor += '、复杂与质量优先任务'
      if (flags.reasoning && !bestFor.includes('推理')) bestFor += '、分步推理难题'
      if (flags.coder && !bestFor.includes('代码')) bestFor += '、代码补全与改错'
      if (flags.light) avoid += '；复杂推理与长代码'
      if (flags.flagship) avoid += '；高频简单问答（慢且贵）'
      if (flags.reasoning) avoid += '；简单问题（输出偏长）'
      return {
        feel: `${base}${extra ? '；' + extra : ''}。`,
        bestFor,
        avoid,
        level: fam ? 'infer' : 'limited',
        levelLabel: feelLevelInfo(fam ? 'infer' : 'limited').label,
        evidence: fam ? '官方规格 / 同系列资料' : '公开规格',
        updated: FEEL_UPDATED,
      }
    }

    function usageFeelFor(profileKey, guideKey, metric, flags, free, entry) {
      let item = profileKey && USAGE_FEELS[profileKey] ? USAGE_FEELS[profileKey] : null
      if (!item) {
        const m = (entry && entry.model) || {}
        const hay = lower([m.id, m.name, profileKey || '', guideKey || ''].filter(Boolean).join(' '))
        for (const rule of FEEL_RULES) {
          if (rule.re.test(hay)) { item = rule.data; break }
        }
      }
      if (!item) return inferredUsageFeel(guideKey, metric, flags, free)
      const info = feelLevelInfo(item.level || 'mid')
      return {
        feel: item.feel,
        bestFor: item.bestFor || '',
        avoid: item.avoid || '',
        level: item.level || 'mid',
        levelLabel: info.label || '有依据推断',
        evidence: item.evidence || info.evidence || '官方资料 / 榜单',
        updated: FEEL_UPDATED,
      }
    }

    const GUIDE_ALIASES = {
      kilo: 'flint',
      kilocode: 'flint',
      'zero-one': 'yi',
      '01-ai': 'yi',
      '01ai': 'yi',
      'meta-llama': 'meta',
    }

    function detectTierFlags(entry) {
      const m = entry.model || {}
      const text = lower([m.name, m.id, m.modelId].filter(Boolean).join(' '))
      const has = re => re.test(text)
      const light = has(/(^|[^a-z])(flash|flashx|mini|lite|light|lightning|air|nano|tiny|small|haiku|instant|fast|turbo|spark)([^a-z]|$)/)
      const flagship = !light && has(/(^|[^a-z])(pro|max|ultra|opus|plus|super|large|heavy)([^a-z]|$)/)
      const reasoning = has(/(^|[^a-z])(r1|r2|reasoner|reasoning|thinking|think|qwq)([^a-z]|$)/)
        || /\bo[1-9]\b/.test(text)
      const coder = has(/(^|[^a-z])(coder|code|coding|devstral|codex)([^a-z]|$)/)
      const small = has(/(^|[^a-z\d])([1-9]|[1-3][0-9]|40|70)b([^a-z]|$)/)
      return { light, flagship, reasoning, coder, small }
    }

    function resolveGuideKey(entry) {
      const classification = entry.classification || {}
      const candidates = [
        entry.vendor && entry.vendor.key,
        classification.vendor && classification.vendor.key,
        classification.platformKey,
        classification.section === 'deepseek' ? 'deepseek' : '',
      ]
      for (const candidate of candidates) {
        const key = normalizeBrandKey(candidate)
        const guideKey = GUIDE_ALIASES[key] || key
        if (guideKey && Object.prototype.hasOwnProperty.call(MODEL_GUIDES, guideKey)) return guideKey
      }
      const m = entry.model || {}
      const hay = lower([m.name, m.id, m.modelId, entry.groupName].filter(Boolean).join(' '))
      for (const [key, , , re] of VENDOR_RULES) {
        if (re.test(hay)) {
          const guideKey = GUIDE_ALIASES[key] || key
          if (Object.prototype.hasOwnProperty.call(MODEL_GUIDES, guideKey)) return guideKey
        }
      }
      return ''
    }

    function ratingWord(value) {
      if (value >= 4.5) return '强'
      if (value >= 3.8) return '较强'
      if (value >= 3.0) return '中等'
      if (value >= 2.2) return '偏弱'
      return '弱'
    }

    function clampRating(value) {
      return Math.round(Math.max(0.8, Math.min(5, value)) * 10) / 10
    }

    /** Context window in K, read from runtime fields or the provider description line. */
    function readModelContextK(entry) {
      const m = entry.model || {}
      const desc = typeof m.description === 'string' ? m.description : ''
      const match = /(\d+(?:\.\d+)?)\s*([km])\s*(?:token)?\s*context/i.exec(desc)
      if (match) return Math.round(parseFloat(match[1]) * (match[2].toLowerCase() === 'm' ? 1024 : 1))
      const raw = Number(m.contextWindow ?? (m.context && m.context.contextWindow))
      if (Number.isFinite(raw) && raw > 0) return Math.round(raw / 1024)
      return null
    }

    /**
     * Which input modalities this exact route declares.
     * true = supported, false = explicitly not supported, null = channel did not say.
     */
    function readModelModalities(entry) {
      const m = entry.model || {}
      const desc = typeof m.description === 'string' ? m.description : ''
      const arrText = values => Array.isArray(values) ? values.map(x => lower(x)).join(' ') : ''
      const declared = [
        arrText(m.inputModalities),
        arrText(m.input),
        arrText(m.modalities && m.modalities.input),
        arrText(m.modalities),
      ].filter(Boolean).join(' ')
      const d = lower(desc)
      let image = null
      if (/image|vision|图片|视觉|多模态/.test(declared)) image = true
      else if (/text|文本/.test(declared)) image = false
      if (image === null) {
        if (m.vision === true) image = true
        else if (m.vision === false) image = false
      }
      if (image === null) {
        if (/vision|image|图片|视觉|多模态/i.test(desc)) image = true
        else if (/text[\s-]*input|text[\s-]*only|仅文本|纯文本/i.test(desc)) image = false
      }
      const audio = m.audio === false ? false : (m.audio === true || /audio|音频|语音输入/.test(declared + ' ' + d)) ? true : null
      const video = m.video === false ? false : (m.video === true || /video|视频输入/.test(declared + ' ' + d)) ? true : null
      return { text: true, image, audio, video }
    }

    function modalityWord(value) {
      if (value === true) return '支持'
      if (value === false) return '不支持'
      return '未声明'
    }
