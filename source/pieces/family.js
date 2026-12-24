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
