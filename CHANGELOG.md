# Changelog

## 0.5.1

- 为模型厂商、账号渠道和 API 提供商补齐品牌标识：讯飞、商汤、Kilo Code、Liquid、Particle AI、Prime Intellect、Reflection、ScaleDown、Upstage、Flint（Recursive）等不再使用字母占位图。
- 扩充常见 API 提供商的内置图标：SiliconCloud、Cline、Ollama、LM Studio、Azure AI、Vertex AI、Bedrock、Cerebras、SambaNova、Fireworks、Together、DeepInfra、Novita、Chutes、Nebius、Hyperbolic、Lambda、Cohere、Perplexity、百度、ModelScope、Replicate、Hugging Face、Cloudflare、GitHub Copilot、vLLM、New API、Open WebUI、Poe、百川、零一万物、Arcee、Parasail、Featherless、Poolside、Windsurf、火山引擎等。
- 公司文件夹与 API 文件夹统一从品牌别名表自动匹配图标；Stealth 这类匿名代号使用中性隐身标识，Our Free Model 使用专属 ∞ 标识，不再显示单字母占位块。

## 0.5.0

- 来源分类支持自适应文件夹：DeepSeek 账号、EAC 账号、账号渠道、我的 API、模型厂商按原始模型总数切换，≥ 15 款显示文件夹网格，< 15 款平铺成一列。
- 「我的 API」每个 API 一个文件夹；DeepSeek / EAC 账号按渠道 / 平台分文件夹；账号渠道与模型厂商沿用公司母文件夹。
- 搜索或筛选激活时直接展示平铺结果，清空后回到文件夹网格；探测、可用数、仅看可用、文件夹内搜索范围等逻辑同步适用于所有自适应文件夹。

## 0.4.1

- 可用性探测支持全量模型：不再限制前 50 款；文件夹网格视图下可直接探测当前分类全部模型，文件夹内探测整个文件夹，「全部模型」探测全部模型。
- 探测并发提高到 4，运行中可取消；重复点击时优先处理未检测/已过期的模型。

## 0.4.0

- 新增模型可用性探测：账号池零成本预检 + 最小请求探活 + 结果 TTL 缓存。
- 新增状态点、异常标签、文件夹可用数、「仅看可用」筛选、详情页「测试这个模型」。
- 新增「探测」工具栏按钮与检测进度/取消。
- 搜索筛选、选型助手、并排对比、逐型号详解、推理强度坞等既有功能保留。

## 0.3.x

- 键盘导航、搜索与筛选、文件夹内搜索范围切换、对比托盘、自定义毛玻璃提示。
- 性能优化：`React.memo`、稳定回调、延迟提示去重、降低毛玻璃开销。

## 0.2.x

- 公开榜单综合分、逐型号详解、输入/输出模态、选型助手、三款并排对比。
- 账号渠道与模型厂商按公司归档为文件夹，我的 API 保持平铺。