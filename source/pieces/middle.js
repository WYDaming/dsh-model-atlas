    const NAV_ITEMS = [
      { key: 'all', label: '全部模型', icon: 'grid' },
      { key: 'favorites', label: '收藏', icon: 'star' },
      { key: 'recent', label: '最近使用', icon: 'clock' },
      { type: 'separator' },
      { key: 'deepseek', label: 'DeepSeek 账号', icon: 'deepseek' },
      { key: 'eac', label: 'EAC 账号', icon: 'eac' },
      { key: 'account', label: '账号渠道', icon: 'account' },
      { key: 'api', label: '我的 API', icon: 'api' },
      { key: 'vendor', label: '模型厂商', icon: 'vendor' },
      { key: 'swarm', label: 'Swarm 编排', icon: 'swarm' },
    ]

    /** Source directories switch to folders once their model count exceeds 12 (i.e. >= 13). */
    const ADAPTIVE_FOLDER_SECTIONS = ['deepseek', 'eac', 'account', 'api', 'vendor']
    const ADAPTIVE_FOLDER_THRESHOLD = 13
    /** Inside an API provider folder, switch to brand subfolders when the raw model count exceeds 12. */
    const API_BRAND_FOLDER_THRESHOLD = 12
    const VIEW_MODE_KEY = 'dsh-model-atlas:view-mode:v1'
    /** Shared collator: identical zh-CN ordering to localeCompare('zh-CN'), ~8x faster. */
    const ZH_COLLATOR = (() => {
      try { return new Intl.Collator('zh-CN') } catch { return null }
    })()

    function compareZh(a, b) {
      const sa = String(a || '')
      const sb = String(b || '')
      if (sa === sb) return 0
      return ZH_COLLATOR ? ZH_COLLATOR.compare(sa, sb) : (sa < sb ? -1 : 1)
    }

    function readStorage(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key)
        if (!raw) return fallback
        const value = JSON.parse(raw)
        return Array.isArray(value) ? value : fallback
      } catch {
        return fallback
      }
    }

    function writeStorage(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value))
      } catch {
        /* localStorage is optional; the picker remains usable. */
      }
    }

    function readObjectStorage(key) {
      try {
        const raw = window.localStorage.getItem(key)
        if (!raw) return {}
        const value = JSON.parse(raw)
        return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
      } catch {
        return {}
      }
    }

    /** Coarse reasoning-strength lane shared across providers (ids/localized names differ). */
    function effortBucket(level) {
      const id = lower(level && (level.id ?? level))
      const name = lower(textOf(level && level.name))
      const s = `${id} ${name}`
      if (/(extra[_\s-]?high|xhigh|max|ultra|highest|极[高強强]|最[高強强])/.test(s)) return 'xhigh'
      if (/(off|none|disabled|关闭|停用)/.test(s)) return 'off'
      if (/(high|高)/.test(s)) return 'high'
      if (/(medium|balanced|normal|default|中|均衡|标准)/.test(s)) return 'medium'
      if (/(low|light|minimal|低|轻)/.test(s)) return 'low'
      return ''
    }

    /**
     * Pick the effort a model switch should submit without a second click:
     * this model's last choice -> current effort when the target supports it
     * -> global preferred lane -> catalog default.
     */
    function resolveEffort(options) {
      const { efforts, defaultEffort, modelKey, effortMap, globalPref, currentEffort } = options
      if (!Array.isArray(efforts) || efforts.length === 0) return undefined
      const findExact = value => value === undefined || value === null || value === ''
        ? undefined
        : efforts.find(level => String(level.id) === String(value))
      const findBucket = bucket => bucket
        ? efforts.find(level => effortBucket(level) === bucket)
        : undefined
      const saved = effortMap[modelKey]
      let hit = findExact(saved && saved.id) || findBucket(saved && saved.bucket)
      if (!hit && currentEffort) {
        hit = findExact(currentEffort) || findBucket(effortBucket({ id: currentEffort }))
      }
      if (!hit && globalPref) {
        hit = findExact(globalPref.id) || findBucket(globalPref.bucket)
      }
      if (!hit) hit = findExact(defaultEffort)
      if (!hit) hit = efforts[0]
      return hit ? hit.id : undefined
    }

    function textOf(value) {
      if (value === null || value === undefined) return ''
      if (typeof value === 'string') return value
      if (typeof value === 'number' || typeof value === 'boolean') return String(value)
      if (typeof value === 'object') {
        if (typeof value.zh === 'string') return value.zh
        if (typeof value['zh-CN'] === 'string') return value['zh-CN']
        if (typeof value.en === 'string') return value.en
        if (typeof value.default === 'string') return value.default
        if (typeof value.text === 'string') return value.text
      }
      return ''
    }

    function lower(value) {
      return String(value ?? '').toLowerCase()
    }

    function humanizeId(id) {
      const clean = String(id || '')
        .replace(/^https?:\/\//, '')
        .split(/[?#]/)[0]
        .split('/').filter(Boolean).pop() || clean
      const base = clean.replace(/[-_:.]+/g, ' ').trim()
      if (!base) return '未命名平台'
      return base.split(/\s+/).map(word => {
        if (/^(api|url|id|cn|ai|gpt|glm|kimi|qwen|eac|kilo|ofm)$/i.test(word)) return word.toUpperCase()
        if (/^\d/.test(word)) return word
        return word.charAt(0).toUpperCase() + word.slice(1)
      }).join(' ')
    }

    function platformLabel(key, fallback) {
      const k = String(key || '').trim()
      if (!k) return fallback || '其他平台'
      return PLATFORM_LABELS[k.toLowerCase()] || PLATFORM_LABELS[k] || fallback || humanizeId(k)
    }

    function firstPathSegment(id) {
      const s = String(id || '')
      const m = s.match(/^(?:account|subscription):([^/:\s]+)/i)
      if (m) return m[1]
      const slash = s.indexOf('/')
      if (slash > 0) return s.slice(0, slash)
      const colon = s.indexOf(':')
      if (colon > 0 && !/^\d+$/.test(s.slice(0, colon))) return s.slice(0, colon)
      return ''
    }

    function detectVendor(entry) {
      const hay = lower([
        entry.model.name,
        entry.model.id,
        entry.model.modelId,
        entry.model.providerId,
        entry.group.name,
      ].filter(Boolean).join(' '))
      for (const [key, name, color, re] of VENDOR_RULES) {
        if (re.test(hay)) return { key, name, color, short: name.slice(0, 1) }
      }
      const p = entry.model.providerId || firstPathSegment(entry.model.id) || entry.group.id
      const label = platformLabel(p, entry.group.name)
      return {
        key: lower(p) || 'other',
        name: label,
        color: '#8E8E93',
        short: label.replace(/[^A-Za-z0-9\u4e00-\u9fa5]/g, '').slice(0, 1).toUpperCase() || 'M',
      }
    }

    function isFreeModel(entry, classification) {
      const m = entry.model
      const id = String(m.id || '')
      const name = textOf(m.name)
      const badgeText = textOf(m.badge?.text)
      if (/免费|限免|free/i.test(badgeText)) return true
      if (m.channel === 'kilo') return true
      if (classification?.section === 'eac') return /(^|[-_/:])free([-_/:]|$)/i.test(id)
      const bare = id.split('/').pop().replace(/:(free)$/i, '-$1')
      if (ALWAYS_FREE.has(bare) || ALWAYS_FREE.has(id)) return true
      if (/(^|[-_/:])free([-_/:]|$)/i.test(id)) return true
      if (/\(.*free.*\)|免费/i.test(name)) return true
      return false
    }

    function classifyEntry(group, model) {
      const gid = lower(group.id)
      const mid = String(model.id || '')
      const lid = lower(mid)
      const gname = textOf(group.name)
      const mname = textOf(model.name)
      const accountProvider = model.accountProvider || model.subscriptionProvider || ''
      const providerId = model.providerId || ''
      const first = firstPathSegment(mid)

      if (gid === 'deepseek-account' || model.accountProvider === 'deepseek-account' || lid.startsWith('deepseek-account:')) {
        return { section: 'deepseek', platformKey: 'deepseek-account', platformName: 'DeepSeek 账号' }
      }

      const explicitEac = model.channel === 'eac'
        || gid === 'eac_models'
        || providerId === 'eac_models'
        || /(^|\/)eac_models\//.test(lid)
        || /(^|\/)eac\//.test(lid)
        || lid.startsWith('eac:')
        || /^eac[-_/]/.test(lid)
      if (explicitEac) {
        return { section: 'eac', platformKey: 'eac', platformName: 'EAC 账号' }
      }

      const explicitAccount = model.accountChannel === true
        || !!accountProvider
        || model.channel === 'subscription'
        || !!model.subscriptionId
        || mid.startsWith('account:')
        || mid.startsWith('subscription:')
        || ACCOUNT_PROVIDERS.has(gid)
        || ACCOUNT_PROVIDERS.has(first)
        || ACCOUNT_HINTS.test(gid) && ACCOUNT_HINTS.test(gname)
      if (explicitAccount) {
        const key = accountProvider || (mid.startsWith('account:') || mid.startsWith('subscription:') ? first : gid) || 'account'
        return { section: 'account', platformKey: lower(key), platformName: platformLabel(key) }
      }

      const explicitApi = gid === 'deepseek-official'
        || model.channel === 'aggregate'
        || API_PROVIDER_HINTS.test(gid)
        || API_PROVIDER_HINTS.test(gname)
        || (providerId && API_PROVIDER_HINTS.test(providerId))
      if (explicitApi) {
        const key = providerId
          || (model.channel === 'aggregate' ? first : '')
          || (gid === 'deepseek-official' ? 'deepseek' : gid)
          || first
          || 'custom-api'
        return { section: 'api', platformKey: lower(key), platformName: platformLabel(key, gname) }
      }

      if (gid === 'our-free-model' || gid === 'our_free_model' || model.channel === 'kilo' || model.channel === 'eac') {
        const vendor = detectVendor({ group, model })
        return { section: 'vendor', platformKey: vendor.key, platformName: vendor.name, vendor }
      }

      // DSH native custom providers are API routes. Unknown account plugins are
      // still caught above by their provider id/name; anything left is grouped
      // as a connected endpoint rather than duplicated under a fake vendor.
      if (first && API_PROVIDER_HINTS.test(first)) {
        return { section: 'api', platformKey: lower(first), platformName: platformLabel(first) }
      }

      const vendor = detectVendor({ group, model })
      const looksLikeNativeApi = gid && gid !== 'default' && !/^(dsh|deepseek-harness|agent)/.test(gid)
      if (looksLikeNativeApi) {
        return { section: 'api', platformKey: lower(gid), platformName: platformLabel(gid, gname) }
      }
      return { section: 'vendor', platformKey: vendor.key, platformName: vendor.name, vendor }
    }

    function flattenGroups(state) {
      const entries = []
      for (const group of state.groups || []) {
        for (const model of group.models || []) {
          const classification = classifyEntry(group, model)
          const vendor = classification.vendor || detectVendor({ group, model })
          const key = `${group.id}::${model.id}`
          entries.push({
            key,
            providerId: group.id,
            groupName: group.name,
            model,
            classification,
            vendor,
            free: isFreeModel({ group, model }, classification),
            searchText: lower([
              model.name, model.id, model.description, group.name,
              classification.platformName, classification.section,
              vendor.name, model.accountProvider, model.providerId,
            ].filter(Boolean).join(' ')),
          })
        }
      }
      return entries
    }

    function matchesQuery(entry, query) {
      const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
      return tokens.every(token => entry.searchText.includes(token))
    }

    function sectionLabel(section) {
      const item = NAV_ITEMS.find(x => x.key === section)
      return item ? item.label : section
    }

    function groupByPlatform(entries, titlePrefix) {
      const map = new Map()
      for (const entry of entries) {
        const c = entry.classification
        const key = `${c.section}:${c.platformKey}`
        if (!map.has(key)) {
          map.set(key, {
            key,
            title: titlePrefix ? `${titlePrefix} · ${c.platformName}` : c.platformName,
            entries: [],
          })
        }
        map.get(key).entries.push(entry)
      }
      return [...map.values()]
    }

    function sortFlatEntries(list) {
      return [...list].sort((a, b) => {
        const ra = isRouterEntry(a) ? 1 : 0
        const rb = isRouterEntry(b) ? 1 : 0
        if (ra !== rb) return ra - rb
        const pa = (a.classification && a.classification.platformName) || ''
        const pb = (b.classification && b.classification.platformName) || ''
        return compareZh(pa, pb) || compareZh(textOf(a.model.name), textOf(b.model.name))
      })
    }

    function buildFlatSection(nav, list) {
      const sorted = sortFlatEntries(list)
      return sorted.length ? [{ key: `flat:${nav}`, title: `${sectionLabel(nav)} · ${sorted.length} 款`, entries: sorted }] : []
    }

    function buildSections(nav, query, entries, favKeys, recentKeys) {
      let list = entries
      if (query) list = list.filter(e => matchesQuery(e, query))

      if (query) {
        const order = { deepseek: 0, eac: 1, account: 2, api: 3, vendor: 4 }
        const sorted = [...list].sort((a, b) => {
          const sa = order[a.classification.section] ?? 9
          const sb = order[b.classification.section] ?? 9
          if (sa !== sb) return sa - sb
          return compareZh(a.classification.platformName, b.classification.platformName) || compareZh(textOf(a.model.name), textOf(b.model.name))
        })
        return groupByPlatform(sorted, '')
      }

      if (nav === 'favorites') {
        const map = new Map(entries.map(e => [e.key, e]))
        list = favKeys.map(k => map.get(k)).filter(Boolean)
        return list.length ? [{ key: 'favorites', title: '收藏', entries: list }] : []
      }
      if (nav === 'recent') {
        const map = new Map(entries.map(e => [e.key, e]))
        list = recentKeys.map(k => map.get(k)).filter(Boolean)
        return list.length ? [{ key: 'recent', title: '最近使用', entries: list }] : []
      }
      if (nav === 'all') {
        const order = ['deepseek', 'eac', 'account', 'api', 'vendor']
        return order.flatMap(section => {
          const scoped = entries.filter(e => e.classification.section === section)
          if (!scoped.length) return []
          if (section === 'deepseek' || section === 'eac') {
            return [{ key: section, title: sectionLabel(section), entries: scoped }]
          }
          return groupByPlatform(scoped, '')
        })
      }

      const scoped = list.filter(e => e.classification.section === nav)
      if (ADAPTIVE_FOLDER_SECTIONS.includes(nav)) return buildFlatSection(nav, scoped)
      return groupByPlatform(scoped, '')
    }

    /* ---------- Company folders for 账号渠道 / 模型厂商 ---------- */

    const COMPANY_RULES = [
      [/(^|[^a-z])(trae|bytedance)|字节|doubao|seed(?!ance)/i, 'bytedance', '字节'],
      [/loomy|iflytek|讯飞|星火|spark/i, 'iflytek', '讯飞'],
      [/raccoon|sensetime|商汤|sensenova/i, 'sensetime', '商汤'],
      [/zcode|zhipu|智谱|glm/i, 'zhipu', '智谱'],
      [/minimax|海螺/i, 'minimax', 'MiniMax'],
      [/deepseek|深度求索/i, 'deepseek', 'DeepSeek'],
      [/moonshot|kimi|月之暗面/i, 'moonshot', '月之暗面'],
      [/qwen|tongyi|通义|alibaba|阿里/i, 'alibaba', '阿里'],
      [/mimo|xiaomi|小米/i, 'xiaomi', '小米'],
      [/stepfun|阶跃/i, 'stepfun', '阶跃'],
      [/hunyuan|(^|[^a-z])hy([^a-z]|$)|混元|tencent|腾讯/i, 'tencent', '腾讯'],
      [/nvidia|nemotron/i, 'nvidia', 'NVIDIA'],
      [/openrouter/i, 'openrouter', 'OpenRouter'],
    ]

    const GENERIC_VENDOR_NAME = /^(our[\s-]*free[\s-]*model|kilo|kilo[\s-]*auto|unknown|其他|未知)$/i

    const COMPANY_BRANDS = {
      bytedance: { icon: 'doubao', color: '#3B7CFF' },
      iflytek: { icon: 'iflytek', color: '#1E7BFF' },
      sensetime: { icon: 'sensenova', color: '#5B2AD8' },
      minimax: { icon: 'minimax', color: '#FF6B35' },
      zhipu: { icon: 'zhipu', color: '#2F6BFF' },
      deepseek: { icon: 'deepseek', color: '#4D6BFE' },
      moonshot: { icon: 'kimi', color: '#1783FF' },
      alibaba: { icon: 'qwen', color: '#615CED' },
      xiaomi: { icon: 'mimo', color: '#FF8A00' },
      stepfun: { icon: 'stepfun', color: '#00A67E' },
      tencent: { icon: 'hunyuan', color: '#0EA5E9' },
      nvidia: { icon: 'nvidia', color: '#76B900' },
      openrouter: { icon: 'openrouter', color: '#C8FF00' },
      flint: { icon: 'recursive', color: '#14B8A6' },
      kiloauto: { icon: 'kilocode', color: '#22C55E' },
      liquid: { icon: 'liquid', color: '#3B82F6' },
      particleai: { icon: 'particle', color: '#8B5CF6' },
      primeintellect: { icon: 'primeintellect', color: '#6366F1' },
      reflection: { icon: 'reflection', color: '#1E3207' },
      scaledown: { icon: 'scaledown', color: '#1D9BF0' },
      stealth: { icon: 'stealth', color: '#475569' },
      upstage: { icon: 'upstage', color: '#805DFA' },
      muse: { icon: 'meta', color: '#0082FB' },
      unattributed: { short: '未', color: '#8E8E93' },
    }
    const COMPANY_FALLBACK_COLORS = ['#4D6BFE', '#0EA5E9', '#14B8A6', '#F59E0B', '#8B5CF6', '#EC4899', '#F05A28', '#22C55E']

    function companyBrand(key, label) {
      const id = lower(key).replace(/^[vx]:/, '')
      const normalized = normalizeBrandKey(id)
      if (COMPANY_BRANDS[id]) return COMPANY_BRANDS[id]
      if (COMPANY_BRANDS[normalized]) return COMPANY_BRANDS[normalized]
      let hash = 0
      for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) >>> 0
      const color = COMPANY_FALLBACK_COLORS[hash % COMPANY_FALLBACK_COLORS.length]
      if (normalized && Object.prototype.hasOwnProperty.call(BRAND_ICONS, normalized)) return { icon: normalized, color }
      const name = textOf(label).trim()
      const words = name.split(/\s+/).filter(Boolean)
      const short = /^[A-Za-z0-9]/.test(name) && words.length > 1
        ? words.map(word => word[0]).join('').slice(0, 2).toUpperCase()
        : /^[A-Za-z0-9]/.test(name)
          ? name.slice(0, 2).toUpperCase()
          : name.slice(0, 1) || 'M'
      return { short, color }
    }

    function humanizeVendorKey(raw) {
      return String(raw || '')
        .split(/[-_/\s]+/)
        .filter(Boolean)
        .map(word => {
          if (!/^[a-z0-9]+$/i.test(word)) return word
          const up = word[0].toUpperCase() + word.slice(1)
          return up === 'Ai' ? 'AI' : up === 'Vl' ? 'VL' : up
        })
        .join(' ')
    }

    function companyOf(entry) {
      const c = entry.classification || {}
      const m = entry.model || {}
      const isAccount = c.section === 'account'
      const hay = lower(isAccount
        ? [entry.groupName, c.platformName, c.platformKey, entry.providerId].filter(Boolean).join(' ')
        : [c.vendorKey, entry.vendor && entry.vendor.key, c.vendorName, entry.vendor && entry.vendor.name, c.platformKey, c.platformName, entry.groupName, m.name].filter(Boolean).join(' '))
      for (const [re, key, label] of COMPANY_RULES) {
        if (re.test(hay)) return { key, label }
      }
      if (isAccount) {
        const paren = (String(entry.groupName || '').match(/\(([^()]{1,14})\)/g) || [])
          .map(s => s.slice(1, -1))
          .find(x => !/modlens/i.test(x))
        if (paren) return { key: `x:${lower(paren).replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '')}`, label: paren }
        const label = String(entry.groupName || '')
          .replace(/\(modlens vision\)/gi, '')
          .replace(/\s*account\s*/i, ' ')
          .trim() || c.platformName || '其他渠道'
        return { key: `x:${lower(label).replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '')}`, label }
      }
      const vendorName = (entry.vendor && entry.vendor.name) || c.vendorName || ''
      const platformName = c.platformName || ''
      const named = [vendorName, platformName].find(x => x && !GENERIC_VENDOR_NAME.test(x))
      const rawKey = c.vendorKey || (entry.vendor && entry.vendor.key) || c.platformKey || ''
      if (!rawKey || /^our[\s-]*free/i.test(rawKey)) return { key: 'v:unattributed', label: '未注明厂商' }
      const label = named || humanizeVendorKey(rawKey) || platformName || '未注明厂商'
      return { key: `v:${lower(rawKey).replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '')}`, label }
    }

    function buildCompanyFolders(entries, section) {
      const map = new Map()
      for (const entry of entries) {
        if (entry.classification.section !== section) continue
        const company = companyOf(entry)
        let folder = map.get(company.key)
        if (!folder) {
          folder = { key: company.key, label: company.label, brand: companyBrand(company.key, company.label), entries: [], platforms: new Set(), vendors: new Set() }
          map.set(company.key, folder)
        }
        folder.entries.push(entry)
        folder.platforms.add(entry.classification.platformName)
        const vendorName = (entry.vendor && entry.vendor.name) || entry.classification.vendorName || ''
        if (vendorName && !GENERIC_VENDOR_NAME.test(vendorName)) folder.vendors.add(vendorName)
      }
      return [...map.values()]
        .map(folder => {
          let sub = ''
          if (section === 'account') {
            const onlyPlatform = [...folder.platforms][0] || ''
            sub = folder.platforms.size > 1 ? `${folder.platforms.size} 个渠道` : (onlyPlatform === folder.label ? '' : onlyPlatform)
          } else if (folder.vendors.size > 1) {
            sub = `${folder.vendors.size} 个厂商`
          } else if (folder.label === '未注明厂商') {
            sub = [...folder.platforms][0] || '来源未注明'
          } else {
            const onlyVendor = [...folder.vendors][0] || ''
            sub = onlyVendor === folder.label ? '' : onlyVendor
          }
          return {
            key: folder.key,
            label: folder.label,
            brand: folder.brand,
            entries: folder.entries,
            platformCount: folder.platforms.size,
            vendorCount: folder.vendors.size,
            sub,
          }
        })
        .sort((a, b) => b.entries.length - a.entries.length || compareZh(a.label, b.label))
    }

    function folderBrandFor(key, label) {
      const hay = lower(`${key} ${label}`)
      for (const [re, ruleKey] of COMPANY_RULES) {
        if (re.test(hay)) return companyBrand(ruleKey, label)
      }
      return companyBrand(key, label)
    }

    const BRAND_RULE_META = new Map(VENDOR_RULES.map(([key, name, color]) => [key, { key, label: name, color }]))

    function brandFolderBrand(vendor) {
      const key = lower(vendor && vendor.key)
      const meta = BRAND_RULE_META.get(key)
      const normalized = normalizeBrandKey(key)
      const explicit = COMPANY_BRANDS[key] || COMPANY_BRANDS[normalized]
      if (explicit && explicit.icon) {
        return { icon: explicit.icon, color: (meta && meta.color) || explicit.color || (vendor && vendor.color) || '#8E8E93' }
      }
      if (normalized && BRAND_ICONS[normalized]) {
        return { icon: normalized, color: (meta && meta.color) || (vendor && vendor.color) || '#8E8E93' }
      }
      const label = (meta && meta.label) || (vendor && vendor.name) || key || '其他'
      return { short: label.slice(0, 1), color: (meta && meta.color) || (vendor && vendor.color) || '#8E8E93' }
    }

    function buildBrandFolders(entries, section) {
      const list = entries || []
      if (section !== 'api' || list.length <= API_BRAND_FOLDER_THRESHOLD) return []
      const map = new Map()
      for (const entry of list) {
        const vendor = entry.vendor || {}
        const rawKey = lower(vendor.key)
        const known = BRAND_RULE_META.has(rawKey)
        const groupKey = known ? rawKey : 'other'
        let folder = map.get(groupKey)
        if (!folder) {
          const meta = known ? BRAND_RULE_META.get(groupKey) : null
          const label = known ? meta.label : '其他'
          folder = {
            key: `b:${groupKey}`,
            label,
            brand: known ? brandFolderBrand(vendor) : { short: '其', color: '#8E8E93' },
            entries: [],
            sub: '',
          }
          map.set(groupKey, folder)
        }
        folder.entries.push(entry)
      }
      if (map.size < 2) return []
      return [...map.values()].sort((a, b) => {
        if (a.key === 'b:other') return 1
        if (b.key === 'b:other') return -1
        return b.entries.length - a.entries.length || compareZh(a.label, b.label)
      })
    }

    function buildPlatformFolders(entries, section) {
      const map = new Map()
      for (const entry of entries) {
        if (entry.classification.section !== section) continue
        const c = entry.classification || {}
        const key = String(c.platformKey || lower(entry.providerId || entry.groupName || 'unknown'))
        const label = c.platformName || entry.groupName || sectionLabel(section) || '未命名渠道'
        let folder = map.get(key)
        if (!folder) {
          folder = { key: `p:${section}:${key}`, label, brand: folderBrandFor(key, label), entries: [], groups: new Set() }
          map.set(key, folder)
        }
        folder.entries.push(entry)
        if (entry.groupName) folder.groups.add(entry.groupName)
      }
      return [...map.values()]
        .map(folder => {
          const groups = [...folder.groups]
          let sub = ''
          if (groups.length > 1) sub = `${groups.length} 个渠道`
          else if (groups.length === 1 && groups[0] !== folder.label) sub = groups[0]
          return {
            key: folder.key,
            label: folder.label,
            brand: folder.brand,
            entries: folder.entries,
            platformCount: 1,
            vendorCount: 0,
            sub,
          }
        })
        .sort((a, b) => b.entries.length - a.entries.length || compareZh(a.label, b.label))
    }

    function buildFolderSections(folder) {
      if (!folder) return []
      const groups = new Map()
      for (const entry of folder.entries) {
        const platform = entry.classification.platformName || '默认渠道'
        if (!groups.has(platform)) groups.set(platform, [])
        groups.get(platform).push(entry)
      }
      const byRouterThenName = (a, b) => {
        const ra = isRouterEntry(a) ? 1 : 0
        const rb = isRouterEntry(b) ? 1 : 0
        if (ra !== rb) return ra - rb
        return compareZh(textOf(a.model.name), textOf(b.model.name))
      }
      if (groups.size <= 1) {
        const rawOnly = [...groups.keys()][0]
        const only = rawOnly && !GENERIC_VENDOR_NAME.test(rawOnly) ? rawOnly : ''
        const title = only && only !== folder.label
          ? `${folder.label} · ${only} · ${folder.entries.length} 款`
          : `${folder.label} · ${folder.entries.length} 款`
        const list = [...folder.entries].sort((a, b) => (compareZh(a.classification.platformName, b.classification.platformName)) || byRouterThenName(a, b))
        return [{ key: `folder:${folder.key}`, title, entries: list }]
      }
      return [...groups.entries()].map(([platform, list]) => {
        const clean = !GENERIC_VENDOR_NAME.test(platform) && platform
        return {
          key: `folder:${folder.key}:${platform}`,
          title: clean && platform !== folder.label ? `${platform} · ${list.length} 款` : `${folder.label} · ${list.length} 款`,
          entries: [...list].sort(byRouterThenName),
        }
      })
    }

    function Icon({ name, size = 15, className = '' }) {
      const common = {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        className: `dsmc-icon ${className}`,
        'aria-hidden': true,
      }
      const paths = {
        grid: h(React.Fragment, null,
          h('rect', { x: 3, y: 3, width: 7, height: 7, rx: 2 }),
          h('rect', { x: 14, y: 3, width: 7, height: 7, rx: 2 }),
          h('rect', { x: 3, y: 14, width: 7, height: 7, rx: 2 }),
          h('rect', { x: 14, y: 14, width: 7, height: 7, rx: 2 })),
        star: h('path', { d: 'M12 3.5l2.65 5.37 5.92.86-4.29 4.18 1.01 5.9L12 17.02l-5.29 2.79 1.01-5.9-4.29-4.18 5.92-.86L12 3.5z' }),
        clock: h(React.Fragment, null,
          h('circle', { cx: 12, cy: 12, r: 8.5 }),
          h('path', { d: 'M12 7.5V12l3 2' })),
        deepseek: h(React.Fragment, null,
          h('path', { d: 'M5 15c1.5-5 4.5-8 8-8 2.2 0 3.7 1 4.5 2.5C19 9 20 8 21 7c-.4 4.8-2.7 9.2-7.2 10.6C9.7 18.8 6.5 17.7 5 15z' }),
          h('circle', { cx: 14.5, cy: 11, r: 1, fill: 'currentColor', stroke: 'none' })),
        eac: h(React.Fragment, null,
          h('path', { d: 'M4 7h16M4 12h16M4 17h10' }),
          h('circle', { cx: 18, cy: 17, r: 2.2 })),
        account: h(React.Fragment, null,
          h('circle', { cx: 12, cy: 8, r: 3.5 }),
          h('path', { d: 'M5 20c.8-3.4 3.5-5 7-5s6.2 1.6 7 5' })),
        team: h(React.Fragment, null,
          h('circle', { cx: 9, cy: 8, r: 2.8 }),
          h('path', { d: 'M3.5 19c.5-3.1 2.6-4.8 5.5-4.8s5 1.7 5.5 4.8' }),
          h('path', { d: 'M16 5.8a2.6 2.6 0 0 1 0 4.9' }),
          h('path', { d: 'M17.4 14.5c2 .5 3.2 2.1 3.6 4.5' })),
        api: h(React.Fragment, null,
          h('path', { d: 'M8 8l-4 4 4 4M16 8l4 4-4 4M13 5l-2 14' })),
        vendor: h(React.Fragment, null,
          h('path', { d: 'M4 8l8-4 8 4-8 4-8-4z' }),
          h('path', { d: 'M4 12l8 4 8-4M4 16l8 4 8-4' })),
        swarm: h(React.Fragment, null,
          h('circle', { cx: 12, cy: 12, r: 2.5 }),
          h('circle', { cx: 5, cy: 5.5, r: 2 }),
          h('circle', { cx: 19, cy: 5.5, r: 2 }),
          h('circle', { cx: 12, cy: 20, r: 2 }),
          h('path', { d: 'M6.8 7.3L10.3 10.2M17.2 7.3l-3.5 2.9M12 14.5V18' })),
        chevron: h('path', { d: 'M6 9l6 6 6-6' }),
        search: h(React.Fragment, null,
          h('circle', { cx: 11, cy: 11, r: 6.5 }),
          h('path', { d: 'M16 16l4 4' })),
        close: h('path', { d: 'M6 6l12 12M18 6L6 18' }),
        check: h('path', { d: 'M5 12.5l4.2 4L19 7' }),
        info: h(React.Fragment, null,
          h('circle', { cx: 12, cy: 12, r: 9 }),
          h('path', { d: 'M12 11v5.2M12 7.6v.1' })),
        back: h('path', { d: 'M14.5 6l-6 6 6 6' }),
        spark: h(React.Fragment, null,
          h('path', { d: 'M11 3.5l1.75 4.35 4.35 1.75-4.35 1.75L11 15.7l-1.75-4.35L4.9 9.6l4.35-1.75L11 3.5z' }),
          h('path', { d: 'M18 14.5l.85 2.15 2.15.85-2.15.85L18 20.5l-.85-2.15-2.15-.85 2.15-.85L18 14.5z' })),
        warning: h(React.Fragment, null,
          h('path', { d: 'M12 4l8.5 15H3.5L12 4z' }),
          h('path', { d: 'M12 10v4M12 17.2v.1' })),
        refresh: h(React.Fragment, null,
          h('path', { d: 'M19.5 12a7.5 7.5 0 1 1-2.2-5.3' }),
          h('path', { d: 'M19.5 4.5v4.2h-4.2' })),
        compare: h(React.Fragment, null,
          h('rect', { x: 4, y: 5, width: 6.2, height: 14, rx: 1.8 }),
          h('rect', { x: 13.8, y: 5, width: 6.2, height: 14, rx: 1.8 })),
        sort: h(React.Fragment, null,
          h('path', { d: 'M4 7h16M7 12h10M10 17h4' })),
        folder: h('path', { d: 'M3.5 7.2c0-1 .8-1.8 1.8-1.8h4.1l1.8 2h7.5c1 0 1.8.8 1.8 1.8v7.6c0 1-.8 1.8-1.8 1.8H5.3c-1 0-1.8-.8-1.8-1.8V7.2z' }),
        probe: h(React.Fragment, null,
          h('circle', { cx: 12, cy: 12, r: 8.2 }),
          h('circle', { cx: 12, cy: 12, r: 3.4, opacity: .55 }),
          h('path', { d: 'M12 12l4.8-4.8' }),
          h('circle', { cx: 12, cy: 12, r: 1.1, fill: 'currentColor', stroke: 'none' })),
      }
      return h('svg', common, paths[name] || paths.grid)
    }

    function BrandMark({ entry, size = 28 }) {
      const iconKey = resolveBrandKey(entry)
      const fallback = entry.classification.section === 'api'
        ? { short: platformLabel(entry.classification.platformKey).slice(0, 1), color: '#5E5CE6' }
        : entry.classification.section === 'account'
          ? { short: platformLabel(entry.classification.platformKey).slice(0, 1), color: '#30B0C7' }
          : entry.classification.section === 'eac'
            ? { short: 'E', color: '#FF9F0A' }
            : entry.classification.section === 'deepseek'
              ? { short: 'D', color: '#4D6BFE' }
              : entry.vendor
      const short = textOf(fallback.short) || 'M'
      const brandColor = fallback.color || '#8E8E93'
      if (iconKey) {
        return h('span', {
          className: 'dsmc-brand dsmc-brand-icon',
          style: {
            width: size,
            height: size,
            '--dsmc-brand': brandColor,
          },
          'aria-hidden': true,
        }, h('img', {
          className: 'dsmc-brand-img',
          src: BRAND_ICONS[iconKey],
          alt: '',
          draggable: false,
        }))
      }
      return h('span', {
        className: 'dsmc-brand',
        style: {
          width: size,
          height: size,
          '--dsmc-brand': brandColor,
        },
        'aria-hidden': true,
      }, short.toUpperCase())
    }
