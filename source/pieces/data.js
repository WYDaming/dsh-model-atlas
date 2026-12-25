/* ---------- Public benchmark data: host proxy, embedded snapshot, scoring ---------- */

    const LEADERBOARD_ROUTE = '/dsh-model-atlas/data'
    const LEADERBOARD_BASELINE = __BASELINE_JSON__

    const SCORE_WEIGHTS = [
      { key: 'aa', label: 'AA 智能指数', short: 'AA', weight: 0.5, hint: 'Artificial Analysis Intelligence Index（0–100）' },
      { key: 'agent', label: 'Agent 任务', short: 'Agent', weight: 0.2, hint: '当前公开源暂无可用分项' },
      { key: 'arena', label: 'Arena 对弈', short: 'Arena', weight: 0.2, hint: 'Arena Elo 换算：(Elo − 1000) ÷ 6' },
      { key: 'code', label: '代码能力', short: '代码', weight: 0.1, hint: 'Coding Index（0–100）' },
    ]

    const TIER_ADJUST = [
      ['light', '轻量档', -8],
      ['flagship', '旗舰档', 4],
      ['reasoning', '推理档', 2],
      ['coder', '代码专精', 0],
      ['free', '免费通道', -4],
    ]

    function clampNumber(value, min, max) {
      return Math.max(min, Math.min(max, value))
    }

    function finiteNumber(value) {
      if (value === null || value === undefined || value === '') return null
      const n = Number(value)
      return Number.isFinite(n) ? n : null
    }

    function normalizeBoardRow(row) {
      if (!row || typeof row !== 'object') return null
      const id = typeof row.id === 'string' ? row.id : ''
      const name = typeof row.name === 'string' ? row.name : id
      if (!id && !name) return null
      return {
        id,
        name,
        vendor: typeof row.vendor === 'string' ? row.vendor : '',
        arena: finiteNumber(row.arena),
        aa: finiteNumber(row.aa),
        coding: finiteNumber(row.coding),
        priceIn: finiteNumber(row.priceIn),
        priceOut: finiteNumber(row.priceOut),
        ttft: finiteNumber(row.ttft),
        speed: finiteNumber(row.speed),
        ctxK: finiteNumber(row.ctxK),
        released: typeof row.released === 'string' ? row.released : '',
      }
    }

    function normalizeOrRow(row) {
      if (!row || typeof row !== 'object' || typeof row.id !== 'string') return null
      return {
        id: row.id,
        name: typeof row.name === 'string' ? row.name : row.id,
        created: finiteNumber(row.created),
        ctxK: finiteNumber(row.ctxK),
        in: Array.isArray(row.in) ? row.in.map(x => lower(x)).filter(Boolean) : [],
        out: Array.isArray(row.out) ? row.out.map(x => lower(x)).filter(Boolean) : [],
        priceIn: finiteNumber(row.priceIn),
        priceOut: finiteNumber(row.priceOut),
        aa: finiteNumber(row.aa),
        openWeight: row.openWeight === true,
      }
    }

    function decodeBaseline(raw) {
      const empty = { fetchedAt: null, sources: {}, board: [], models: [], baseline: true, stale: false }
      if (!raw || typeof raw !== 'object') return empty
      const board = (Array.isArray(raw.board) ? raw.board : []).map(r => normalizeBoardRow({
        id: r[0], name: r[1], arena: r[2], aa: r[3], coding: r[4],
        priceIn: r[5], priceOut: r[6], ttft: r[7], speed: r[8], ctxK: r[9], released: r[10],
      })).filter(Boolean)
      const models = (Array.isArray(raw.models) ? raw.models : []).map(r => normalizeOrRow({
        id: r[0], in: r[1], out: r[2], ctxK: r[3], priceIn: r[4], priceOut: r[5], aa: r[6],
      })).filter(Boolean)
      return { fetchedAt: raw.fetchedAt || null, sources: raw.sources || {}, board, models, baseline: true, stale: false }
    }

    function normalizePayload(payload) {
      if (!payload || typeof payload !== 'object') return null
      const board = (Array.isArray(payload.board) ? payload.board : []).map(normalizeBoardRow).filter(Boolean)
      const models = (Array.isArray(payload.models) ? payload.models : []).map(normalizeOrRow).filter(Boolean)
      if (board.length === 0 && models.length === 0) return null
      return {
        fetchedAt: typeof payload.fetchedAt === 'string' ? payload.fetchedAt : null,
        sources: payload.sources && typeof payload.sources === 'object' ? payload.sources : {},
        board,
        models,
        baseline: false,
        stale: payload.stale === true || payload.cache === 'stale',
      }
    }

    const BENCH_BASELINE_DATA = decodeBaseline(LEADERBOARD_BASELINE)
    let benchState = {
      data: BENCH_BASELINE_DATA,
      status: 'baseline',
      error: '',
      refreshing: false,
      liveAt: 0,
      lastAttemptAt: 0,
    }
    let benchInflight = null
    const benchListeners = new Set()

    function pushBench(next) {
      benchState = { ...benchState, ...next }
      for (const listener of benchListeners) {
        try { listener() } catch { /* one faulty subscriber must not block the rest */ }
      }
    }

    function subscribeBench(listener) {
      benchListeners.add(listener)
      return () => benchListeners.delete(listener)
    }

    function getBenchSnapshot() {
      return benchState
    }

    function refreshBenchmark(force) {
      if (benchInflight) return benchInflight
      pushBench({
        refreshing: true,
        status: benchState.liveAt > 0 ? benchState.status : 'loading',
        lastAttemptAt: Date.now(),
      })
      benchInflight = (async () => {
        try {
          const res = await fetch(`${LEADERBOARD_ROUTE}${force ? '?force=1' : ''}`, {
            headers: { accept: 'application/json' },
            cache: 'no-store',
          })
          if (!res.ok) throw new Error(`榜单接口 HTTP ${res.status}`)
          const payload = await res.json()
          const data = normalizePayload(payload)
          if (!payload || payload.ok === false || !data) {
            throw new Error((payload && payload.error) || '榜单接口没有返回有效数据')
          }
          pushBench({
            data,
            status: 'live',
            error: '',
            refreshing: false,
            liveAt: Date.now(),
          })
          return data
        } catch (error) {
          pushBench({
            status: 'error',
            error: error instanceof Error ? error.message : String(error),
            refreshing: false,
          })
          return null
        } finally {
          benchInflight = null
        }
      })()
      return benchInflight
    }

    /* ---------- Key normalization: catalog entry <-> leaderboard model ---------- */

    const NORM_MODEL_KEY_CACHE = new Map()
    function normModelKey(value) {
      const raw = String(value ?? '')
      const cached = NORM_MODEL_KEY_CACHE.get(raw)
      if (cached !== undefined) return cached
      let s = lower(raw)
      s = s.replace(/\(modlens vision\)/g, '')
      s = s.replace(/[·•]\s*x[\d.]+(?:\s*→\s*x?[\d.]+)?/g, '')
      s = s.replace(/[·•]\s*免费/g, '')
      s = s.split('/').pop() || ''
      s = s.replace(/^~/, '').replace(/^sn-/, '')
      s = s.replace(/^multimodal_image_/, '')
      s = s.replace(/:(free|batch|tee)$/, '')
      s = s.replace(/[-_](free|latest)$/, '')
      const key = s.replace(/[^a-z0-9]+/g, '')
      NORM_MODEL_KEY_CACHE.set(raw, key)
      return key
    }

    function modelLookupKeys(id, name) {
      const keys = new Set()
      const add = (raw, dateAware) => {
        const rawText = String(raw ?? '')
        let key = normModelKey(rawText)
        if (!key) return
        keys.add(key)
        const stripped = stripVariantSuffix(key)
        if (stripped && stripped !== key) keys.add(stripped)
        if (dateAware && /(20\d{2}[-_]?\d{2}[-_]?\d{2}|\d{2}-\d{2})$/i.test(rawText.trim())) {
          const noDate = key.replace(/\d{4,8}$/, '')
          if (noDate && noDate !== key) keys.add(noDate)
        }
      }
      add(id, true)
      add(name, true)
      return keys
    }

    function stripVariantSuffix(key) {
      return key.replace(/\d(high|low|medium|xhigh|thinking|reasoning)$/, m => m.replace(/(high|low|medium|xhigh|thinking|reasoning)$/, ''))
    }

    function canonicalModelKey(id, name) {
      const base = normModelKey(id) || normModelKey(name)
      return base ? stripVariantSuffix(base) : ''
    }

    const MODEL_KEY_ALIASES = {
      deepseekflash: 'deepseekv41flash1214',
      deepseekv31: 'deepseekv31terminus',
    }

    const ENTRY_LOOKUP_CACHE = new WeakMap()
    function entryLookupKeys(entry) {
      if (entry && typeof entry === 'object') {
        const cached = ENTRY_LOOKUP_CACHE.get(entry)
        if (cached) return cached
      }
      const m = entry.model || {}
      const keys = new Set()
      for (const k of modelLookupKeys(m.id, m.name)) {
        keys.add(k)
        if (MODEL_KEY_ALIASES[k]) keys.add(MODEL_KEY_ALIASES[k])
      }
      // Provider-internal snapshot ids carry odd prefixes; the display name is authoritative.
      const nameKey = normModelKey(m.name)
      if (nameKey) keys.add(nameKey)
      const result = [...keys]
      if (entry && typeof entry === 'object') ENTRY_LOOKUP_CACHE.set(entry, result)
      return result
    }

    function isRouterEntry(entry) {
      const m = entry.model || {}
      const id = lower(m.id)
      const name = lower(textOf(m.name))
      if (id === 'auto' || id === 'kilo-auto/free' || id === 'openrouter/free' || id === 'openrouter/auto') return true
      if (/自动$/.test(name) && entry.classification && entry.classification.platformKey === 'loomy') return true
      return false
    }

    function nonChatInfo(entry) {
      const m = entry.model || {}
      const hay = lower([m.id, m.name, m.description].filter(Boolean).join(' '))
      if (/seedance/.test(hay)) {
        return {
          kind: 'video',
          label: '视频生成模型',
          note: '这是文生视频 / 图生视频模型，不是对话模型：它不能用来回答问题或写代码，榜单的智能指数、代码分与 Arena 对话评分也不适用于它，因此不参与综合评分和选型推荐。',
        }
      }
      if (isRouterEntry(entry)) {
        return {
          kind: 'router',
          label: '自动路由',
          note: '这是一个自动路由入口：每次请求会按可用性和价格转发到不同模型，输出并不固定，无法给出稳定的能力分。需要可比较的结果时请直接选择具体型号。',
        }
      }
      return null
    }

    /* ---------- Benchmark universe: merge sources, compute scores and ranks ---------- */

    function rowHas(metric, key) {
      if (key === 'aa') return metric.aa !== null
      if (key === 'code') return metric.code !== null
      if (key === 'arena') return metric.arena !== null
      return false
    }

    const BENCH_VIEW_CACHE = new WeakMap()
    function buildBenchView(data) {
      const source = data || BENCH_BASELINE_DATA
      if (source && typeof source === 'object') {
        const cached = BENCH_VIEW_CACHE.get(source)
        if (cached) return cached
      }
      const rows = new Map()
      const boardIndex = new Map()
      const orIndex = new Map()
      const boardRowAlias = new Map()

      const ensureRow = (key, seed) => {
        let row = rows.get(key)
        if (!row) {
          row = {
            key,
            name: seed.name || '',
            vendor: seed.vendor || '',
            aa: null, code: null, arena: null, arenaNorm: null,
            speed: null, ttft: null, priceIn: null, priceOut: null,
            ctxK: null, in: [], out: [], openWeight: false, released: '',
            fromBoard: false, fromOr: false,
            composite: null, coverage: 0, measured: false, missing: [],
            rank: null, aaRank: null, codeRank: null, arenaRank: null, speedRank: null, valueRank: null,
            valueScore: null, valueRaw: null, valueFree: false, blended: null,
          }
          rows.set(key, row)
        }
        return row
      }

      for (const b of source.board) {
        const keys = modelLookupKeys(b.id, b.name)
        const primary = canonicalModelKey(b.id, b.name)
        if (!primary) continue
        for (const k of keys) if (!boardIndex.has(k)) boardIndex.set(k, b)
        const row = ensureRow(primary, { name: b.name, vendor: b.vendor })
        row.fromBoard = true
        if (!row.name) row.name = b.name
        if (!row.vendor && b.vendor) row.vendor = b.vendor
        row.aa = b.aa ?? row.aa
        row.code = b.coding ?? row.code
        row.arena = b.arena ?? row.arena
        row.speed = b.speed ?? row.speed
        row.ttft = b.ttft ?? row.ttft
        row.priceIn = b.priceIn ?? row.priceIn
        row.priceOut = b.priceOut ?? row.priceOut
        row.ctxK = b.ctxK ?? row.ctxK
        row.released = b.released || row.released
        row.boardKey = primary
        for (const k of keys) if (!boardRowAlias.has(k)) boardRowAlias.set(k, row)
        if (!boardRowAlias.has(primary)) boardRowAlias.set(primary, row)
      }

      for (const m of source.models) {
        const keys = modelLookupKeys(m.id, m.name)
        const primary = canonicalModelKey(m.id, m.name)
        if (!primary) continue
        for (const k of keys) if (!orIndex.has(k)) orIndex.set(k, m)
        let row = rows.get(primary)
        if (!row) {
          // An OpenRouter entry may correspond to an existing board row under an alias.
          for (const k of keys) {
            const candidate = boardRowAlias.get(k)
            if (candidate && candidate.boardKey) { row = candidate; break }
          }
        }
        if (!row) row = ensureRow(primary, { name: m.name, vendor: '' })
        row.fromOr = true
        if (!row.name) row.name = m.name
        if (row.aa === null) row.aa = m.aa
        if (row.ctxK === null) row.ctxK = m.ctxK
        if (row.priceIn === null) row.priceIn = m.priceIn
        if (row.priceOut === null) row.priceOut = m.priceOut
        if (row.in.length === 0) row.in = m.in.slice()
        if (row.out.length === 0) row.out = m.out.slice()
        row.openWeight = row.openWeight || m.openWeight
        if (!row.orKey) row.orKey = primary
      }

      const list = [...rows.values()]
      for (const row of list) {
        row.arenaNorm = row.arena !== null ? clampNumber((row.arena - 1000) / 6, 0, 100) : null
        const contributors = []
        if (row.aa !== null) contributors.push(['aa', 0.5, row.aa])
        if (row.code !== null) contributors.push(['code', 0.1, row.code])
        if (row.arenaNorm !== null) contributors.push(['arena', 0.2, row.arenaNorm])
        const weightSum = contributors.reduce((sum, item) => sum + item[1], 0)
        row.coverage = Math.round(weightSum * 100) / 100
        row.missing = []
        if (row.aa === null) row.missing.push('AA')
        if (row.code === null) row.missing.push('代码')
        if (row.arenaNorm === null) row.missing.push('Arena')
        if (contributors.length >= 2) {
          const weighted = contributors.reduce((sum, item) => sum + item[1] * item[2], 0)
          row.composite = Math.round((weighted / weightSum) * 10) / 10
          row.measured = true
        } else {
          row.composite = null
          row.measured = false
        }
        const blendedIn = row.priceIn === null ? null : row.priceIn
        const blendedOut = row.priceOut === null ? null : row.priceOut
        if (blendedIn !== null || blendedOut !== null) {
          const pin = blendedIn ?? blendedOut ?? 0
          const pout = blendedOut ?? blendedIn ?? 0
          row.blended = Math.round((pin * 0.75 + pout * 0.25) * 1e4) / 1e4
        }
      }

      const assignRank = (filter, valueOf, setter, ascending) => {
        const pool = list.filter(filter)
        pool.sort((a, b) => ascending ? valueOf(a) - valueOf(b) : valueOf(b) - valueOf(a))
        pool.forEach((row, index) => { row[setter] = index + 1 })
        return pool.length
      }

      const measuredRows = list.filter(r => r.measured && r.composite !== null)
      assignRank(r => r.measured && r.composite !== null, r => r.composite, 'rank', false)
      const aaTotal = assignRank(r => r.aa !== null, r => r.aa, 'aaRank', false)
      const codeTotal = assignRank(r => r.code !== null, r => r.code, 'codeRank', false)
      const arenaTotal = assignRank(r => r.arena !== null, r => r.arena, 'arenaRank', false)
      const speedTotal = assignRank(r => r.speed !== null && r.speed > 0, r => r.speed, 'speedRank', false)

      // Value index: composite / blended price (3:1 input:output), log-normalised 0–100.
      const paid = []
      for (const row of measuredRows) {
        if (row.blended === null) continue
        if (row.blended <= 0.0001) {
          row.valueFree = true
          row.valueRaw = null
          row.valueScore = 100
        } else {
          row.valueRaw = row.composite / row.blended
          paid.push(row)
        }
      }
      if (paid.length > 0) {
        const logs = paid.map(r => Math.log10(Math.max(r.valueRaw, 0.01)))
        const min = Math.min(...logs)
        const max = Math.max(...logs)
        for (const row of paid) {
          const t = max - min < 0.0001 ? 1 : (Math.log10(Math.max(row.valueRaw, 0.01)) - min) / (max - min)
          row.valueScore = Math.round(clampNumber(5 + t * 90, 0, 100))
        }
      }
      const valueTotal = assignRank(r => r.valueScore !== null, r => r.valueScore, 'valueRank', false)

      const rowAliasIndex = new Map()
      const setAlias = (alias, row) => {
        if (!alias) return
        const existing = rowAliasIndex.get(alias)
        if (!existing || (!existing.measured && row.measured)) rowAliasIndex.set(alias, row)
      }
      for (const row of list) {
        if (!row.key) continue
        setAlias(row.key, row)
        for (const k of modelLookupKeys(row.key, row.name)) setAlias(k, row)
      }

      const result = {
        source,
        rows,
        boardIndex,
        orIndex,
        rowAliasIndex,
        measuredTotal: measuredRows.length,
        totals: { aa: aaTotal, code: codeTotal, arena: arenaTotal, speed: speedTotal, value: valueTotal },
        generatedAt: Date.now(),
      }
      if (source && typeof source === 'object') BENCH_VIEW_CACHE.set(source, result)
      return result
    }

    /* ---------- Entry metric: match a catalog route to the benchmark universe ---------- */

    function findFirstIndexed(index, keys) {
      for (const key of keys) {
        if (index.has(key)) return index.get(key)
      }
      return null
    }

    function findEntryRow(entry, view, precomputedKeys) {
      const keys = precomputedKeys || entryLookupKeys(entry)
      let fallback = null
      for (const key of keys) {
        const row = view.rows.get(key)
        if (!row) continue
        if (row.measured) return row
        if (!fallback) fallback = row
      }
      const aliasIndex = view.rowAliasIndex
      if (aliasIndex) {
        for (const key of keys) {
          const row = aliasIndex.get(key)
          if (!row) continue
          if (row.measured) return row
          if (!fallback) fallback = row
        }
      }
      return fallback
    }

    function parseChannelInput(desc) {
      const d = lower(desc)
      if (!d) return null
      const mods = []
      const vision = /vision\s*\+\s*text\s*input/.test(d) || /vision\s*input/.test(d) || /image\s*\+\s*text\s*input/.test(d)
      if (vision) mods.push('image')
      if (/text\s*input/.test(d) || vision || /text/.test(d)) mods.push('text')
      if (/audio\s*input/.test(d)) mods.push('audio')
      if (/video\s*input/.test(d)) mods.push('video')
      if (mods.length === 0) return null
      return {
        raw: String(desc).split('·')[0].trim(),
        mods: [...new Set(mods)],
      }
    }

    function flagsOf(entry, flags) {
      return flags || detectTierFlags(entry)
    }

    function tierLabelOf(flags, free) {
      if (flags.light) return '轻量快速档'
      if (flags.flagship) return '旗舰档'
      if (flags.reasoning) return '深度推理档'
      if (flags.coder) return '代码专精档'
      return free ? '免费通道' : '主力通用档'
    }

    function familyKeyOf(entry, guideKey) {
      const m = entry.model || {}
      const id = normModelKey(m.id)
      const name = normModelKey(m.name)
      const both = `${id} ${name}`
      if (/deepseek/.test(both)) return 'deepseek'
      if (/kimi/.test(both)) return 'kimi'
      if (/glm|zhipu/.test(both)) return 'glm'
      if (/qwen/.test(both)) return 'qwen'
      if (/mimo/.test(both)) return 'mimo'
      if (/minimax/.test(both) || /^(m4|m3|m31|m27)$/.test(id)) return 'minimax'
      if (/doubao|seed|spark/.test(both)) return 'doubao'
      if (/hy4|hy3|hy\d|hunyuan/.test(both)) return 'hunyuan'
      if (/nemotron/.test(both)) return 'nemotron'
      if (/step/.test(both)) return 'stepfun'
      if (/sensenova/.test(both)) return 'sensenova'
      if (/flint/.test(both)) return 'flint'
      if (/muse/.test(both)) return 'muse'
      if (/solar/.test(both)) return 'solar'
      if (/lfm|liquid/.test(both)) return 'liquid'
      return guideKey || entry.vendor && entry.vendor.key || 'other'
    }

    function tierAdjustFor(targetFlags, anchorFlags, targetFree, anchorFree) {
      let adjust = 0
      const parts = []
      if (targetFlags.light && !anchorFlags.light) { adjust += -8; parts.push('轻量档 −8') }
      if (targetFlags.flagship && !anchorFlags.flagship) { adjust += 4; parts.push('旗舰档 +4') }
      if (targetFlags.reasoning && !anchorFlags.reasoning) { adjust += 2; parts.push('推理档 +2') }
      if (targetFlags.coder && !anchorFlags.coder) { adjust += 0; parts.push('代码专精 ±0') }
      if (targetFree && !anchorFree) { adjust += -4; parts.push('免费通道 −4') }
      return { adjust, parts }
    }

    function familyAnchorsFor(view) {
      if (view.familyAnchors) return view.familyAnchors
      const map = new Map()
      for (const row of view.rows.values()) {
        if (!row.measured || row.composite === null) continue
        if (row.coverage < 0.6) continue
        const rowEntry = { model: { id: row.key, name: row.name } }
        const rowFamily = familyKeyOf(rowEntry, resolveGuideKey(rowEntry))
        const rowFlags = detectTierFlags(rowEntry)
        const list = map.get(rowFamily)
        if (list) list.push({ row, flags: rowFlags })
        else map.set(rowFamily, [{ row, flags: rowFlags }])
      }
      view.familyAnchors = map
      return map
    }

    function buildEstimate(entry, view, flags) {
      const family = familyKeyOf(entry, resolveGuideKey(entry))
      const rawAnchors = (familyAnchorsFor(view).get(family) || []).slice()
      const solid = rawAnchors.filter(item => !item.flags.small)
      const anchors = solid.length ? solid : rawAnchors
      anchors.sort((a, b) => b.row.composite - a.row.composite)
      let anchor = null
      if (anchors.length > 0) {
        if (flags.light) {
          const lightAnchors = anchors.filter(item => item.flags.light)
          const pool = lightAnchors.length ? lightAnchors : anchors
          anchor = pool[pool.length - 1]
        } else if (flags.flagship) {
          anchor = anchors[0]
        } else {
          const nonLight = anchors.filter(item => !item.flags.light)
          anchor = nonLight.length ? nonLight[0] : anchors[0]
        }
      }
      if (anchor) {
        const anchorRow = anchor.row
        const anchorFlags = anchor.flags
        const anchorFree = /free|免费/.test(`${anchorRow.key} ${anchorRow.name}`)
        const { adjust, parts } = tierAdjustFor(flagsOf(entry, flags), anchorFlags, !!entry.free, anchorFree)
        const value = Math.round(clampNumber(anchorRow.composite + adjust, 20, 95) * 10) / 10
        return {
          value,
          confidence: anchors.length >= 2 ? 'medium' : 'low',
          anchorName: anchorRow.name,
          anchorScore: anchorRow.composite,
          anchorRank: anchorRow.rank,
          adjust,
          adjustParts: parts,
          family,
          reason: `${anchorRow.name} 实测 ${anchorRow.composite}${parts.length ? ` · ${parts.join(' · ')}` : ' · 同档位'}`
        }
      }
      const { adjust, parts } = tierAdjustFor(flagsOf(entry, flags), { light: false, flagship: false, reasoning: false, coder: false }, !!entry.free, false)
      const value = Math.round(clampNumber(45 + adjust, 20, 95) * 10) / 10
      return {
        value,
        confidence: 'low',
        anchorName: '',
        anchorScore: null,
        anchorRank: null,
        adjust,
        adjustParts: parts,
        family,
        reason: `暂无同族实测模型，按基准 45${parts.length ? ` · ${parts.join(' · ')}` : ''}`
      }
    }

    function createMetric(entry, view) {
      const m = entry.model || {}
      const keys = entryLookupKeys(entry)
      const board = findFirstIndexed(view.boardIndex, keys)
      const orModel = findFirstIndexed(view.orIndex, keys)
      const row = findEntryRow(entry, view, keys)
      const nonChat = nonChatInfo(entry)
      const flags = detectTierFlags(entry)
      const desc = typeof m.description === 'string' ? m.description : ''
      const runtimeCtxK = readModelContextK(entry)

      const aa = row && row.aa !== null ? row.aa : (board && board.aa !== null && board.aa !== undefined ? board.aa : (orModel && orModel.aa !== null && orModel.aa !== undefined ? orModel.aa : null))
      const code = board && board.coding !== null && board.coding !== undefined ? board.coding : (row && row.code !== null ? row.code : null)
      const arena = board && board.arena !== null && board.arena !== undefined ? board.arena : (row && row.arena !== null ? row.arena : null)
      const arenaNorm = arena !== null ? clampNumber((arena - 1000) / 6, 0, 100) : null
      const speed = board ? board.speed : null
      const priceIn = board && board.priceIn !== null ? board.priceIn : (row && row.priceIn !== null ? row.priceIn : (orModel ? orModel.priceIn : null))
      const priceOut = board && board.priceOut !== null ? board.priceOut : (row && row.priceOut !== null ? row.priceOut : (orModel ? orModel.priceOut : null))
      const ctxK = (row && row.ctxK) || (board && board.ctxK) || (orModel && orModel.ctxK) || runtimeCtxK || null

      const measured = !!(row && row.measured && row.composite !== null)
      const metric = {
        entryKey: entry.key,
        name: textOf(m.name) || m.id || '未知模型',
        keys,
        board,
        orModel,
        row,
        identityKey: row ? `row:${row.key}` : (keys[0] ? `key:${keys[0]}` : `entry:${entry.key}`),
        flags,
        free: !!entry.free,
        nonChat,
        aa,
        code,
        arena,
        arenaNorm,
        speed,
        priceIn,
        priceOut,
        ctxK,
        composite: measured ? row.composite : null,
        coverage: measured ? row.coverage : 0,
        missing: measured ? row.missing.slice() : [],
        rank: measured ? row.rank : null,
        measuredTotal: view.measuredTotal,
        totals: view.totals,
        aaRank: row ? row.aaRank : null,
        codeRank: row ? row.codeRank : null,
        arenaRank: row ? row.arenaRank : null,
        speedRank: row ? row.speedRank : null,
        valueScore: measured ? row.valueScore : null,
        valueRank: measured ? row.valueRank : null,
        valueFree: measured ? row.valueFree : false,
        valueRaw: measured ? row.valueRaw : null,
        measured,
        estimated: false,
        estimate: null,
        metricCount: [aa, code, arena].filter(v => v !== null).length,
        channelInput: parseChannelInput(desc),
        runtimeCtxK,
      }

      if (!nonChat && !measured) {
        metric.estimated = true
        metric.estimate = buildEstimate(entry, view, flags)
      }
      return metric
    }

    function buildEntryMetrics(entries, view) {
      const map = new Map()
      for (const entry of entries) map.set(entry.key, createMetric(entry, view))
      return map
    }

    function scoreText(metric) {
      if (!metric) return '—'
      if (metric.nonChat) return '不计分'
      if (metric.measured) return metric.composite.toFixed(1)
      if (metric.estimated) return metric.estimate.value.toFixed(1)
      if (metric.aa !== null) return `AA ${metric.aa}`
      return '—'
    }

    function scoreRankText(metric) {
      if (!metric) return ''
      if (metric.measured) return `第 ${metric.rank} 名`
      if (metric.estimated) return metric.estimate.confidence === 'low' ? '低置信估算' : '估算'
      return ''
    }

    function formatPrice(value) {
      if (value === null || value === undefined) return '暂无'
      if (value <= 0.0001) return '免费'
      if (value < 0.01) return `$${value.toFixed(4).replace(/0+$/, '').replace(/\.$/, '')}`
      return `$${Number(value.toFixed(2))}`
    }

    function formatContext(ctxK) {
      if (!ctxK) return '未知'
      if (ctxK >= 1000) return `${Math.round(ctxK / 1024 * 10) / 10}M`
      return `${Math.round(ctxK)}K`
    }

    function formatDate(value, withTime) {
      if (!value) return '未知时间'
      const d = new Date(value)
      if (Number.isNaN(d.getTime())) return String(value)
      const pad = n => String(n).padStart(2, '0')
      const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
      return withTime ? `${date} ${pad(d.getHours())}:${pad(d.getMinutes())}` : date
    }

    function modalityCapability(metric) {
      if (!metric || !metric.orModel) return null
      return { in: new Set(metric.orModel.in), out: new Set(metric.orModel.out) }
    }

    function modalityRows(metric) {
      const cap = modalityCapability(metric)
      const channel = metric && metric.channelInput ? new Set(metric.channelInput.mods) : null
      const channelMap = { text: 'text', image: 'image', audio: 'audio', video: 'video', file: 'file' }
      const names = [
        ['text', '文本'],
        ['image', '图片'],
        ['audio', '音频'],
        ['video', '视频'],
        ['file', '文件'],
      ]
      const input = names.map(([key, label]) => ({
        key,
        label,
        capability: cap ? cap.in.has(key) : null,
        channel: channel ? channel.has(key) : null,
      }))
      const output = names.map(([key, label]) => ({
        key,
        label,
        capability: cap ? cap.out.has(key) : null,
        channel: null,
      }))
      return {
        input,
        output,
        hasCapability: !!cap,
        channelRaw: metric && metric.channelInput ? metric.channelInput.raw : '',
      }
    }

    /* ---------- Per-model profiles: plain-language background, trade-offs, verdict ---------- */

    const MODEL_PROFILES = {
      'deepseek-v41-flash': {
        intro: 'DeepSeek V4.1 Flash 是深度求索面向日常高频使用推出的轻量旗舰：在保持较快输出（榜单约 186–260 tok/s）和极低价格（约 $0.3 / $1.2 每百万 token）的同时，给了 100 万 token 级上下文，并支持图片与文本输入。榜单上它的 AA 智能指数约 31–36、代码分 35–39，属于“够用且便宜”的一档，不是冲榜选手。1214 版是较新的快照，分数比早期版本高约 5 分。',
        strengths: ['价格极低、速度快，适合每天大量调用', '超长上下文（约 1M）且支持图片输入，读长文、看截图方便', '代码分 35–39，日常脚本、改错和读代码够用'],
        limits: ['AA 智能指数与 Arena 排名暂时落后于一线模型，复杂推理会吃力', 'Arena 对话评分暂未收录，长链条 Agent 任务表现缺少实测', '免费通道常有限流，重要任务建议走付费 API'],
        verdict: '性价比和长上下文是它的核心价值：日常问答、整理资料、写小工具非常合适；遇到难题、复杂重构或多步推理，切到 Pro / 旗舰档更稳。',
      },
      'deepseek-v4-pro': {
        intro: 'DeepSeek V4 Pro 是 V4 代的旗舰，渠道描述明确写着“更强的 Agent 编程、知识与困难推理，适合复杂或质量优先的任务，价格更高”。公开榜单目前只收录了它的 Arena Elo（约 1463.8，换算约 77 分），AA 智能指数和代码分还没录入，因此综合分只能靠同族实测推算。',
        strengths: ['定位为同代旗舰，复杂任务和 Agent 编程能力上限更高', 'Arena 实测约 1463.8，处于中上水平且已有真人偏好数据', '仍走 DeepSeek 的低价路线（约 $1.3 / $4 每百万 token），比海外旗舰便宜很多'],
        limits: ['AA 与代码分暂缺，综合分是估算值，可信度低于有完整分项的模型', '输出速度约 89 tok/s，不如 Flash 档轻快', '第三方多模态与 Agent 分项目前没有公开数据'],
        verdict: '如果任务难度和正确率优先，它是 DeepSeek 系里更合理的选择；但在意“分数可核对”时，先知道它的综合分是估算，最好用自己的难题实测后再长期使用。',
      },
      'deepseek-v4-flash': {
        intro: 'DeepSeek V4 Flash 是上一代轻量档，在 DSH 里主要以折扣倍率渠道出现（x0.2），适合几乎零成本地完成简单对话和批量处理。公开榜单没有它的有效分项，因此只能按同族轻量档估算。',
        strengths: ['折扣倍率低，试错成本很小', 'Flash 定位响应快，适合简单问答与格式化整理', '与 V4.1 系列用法一致，迁移无门槛'],
        limits: ['属于上一代版本，综合能力弱于 V4.1 Flash', '没有任何实测分项，估算分仅供参考', '复杂任务容易漏条件或答得浅'],
        verdict: '把它当成“零成本的轻量替补”即可；正式工作和有难度的任务优先选 V4.1 Flash 或更新型号。',
      },
      'deepseek-v31-terminus': {
        intro: 'DeepSeek V3.1 Terminus 是较早一代的通用模型，在 DSH 里有的渠道把它用作代码评审裁判（code-review-judge），说明其代码阅读与判断仍可用。它在公开榜单上没有当前分项，能力按老一代中档估算。',
        strengths: ['代码阅读、评审类任务有明确使用场景', '老模型接口稳定，适合做固定裁判或批量检查', '中文表达自然'],
        limits: ['代际较旧，推理和代码上限明显低于 V4 系列', '上下文与多模态不支持当前主流用法', '没有实测数据，无法与其他模型定量比较'],
        verdict: '只建议在“代码评审裁判”这类固定岗位继续使用；作为日常主力，应换到 V4.1 或同代更强型号。',
      },
      'kimi-k32-flash': {
        intro: 'Kimi K3.2 Flash 是月之暗面新一代轻量模型，也是目前性价比最突出的型号之一：榜单实测 AA 43、代码 47，综合 43.7 分排第 21，几乎追平许多大杯模型，而价格只要约 $0.3 / $1.2 每百万 token，DSH 的 Trae 渠道还提供免费额度。代价是 Arena 对话评分和速度暂未收录。',
        strengths: ['AA 43 / 代码 47，轻量档里少见的强代码与推理表现', '价格很低且渠道有免费标记，日常使用零负担', '支持图片输入，长上下文约 1M'],
        limits: ['Arena 评分和输出速度暂无实测，长对话偏好未知', '免费通道容易排队或限流，重要任务不要完全依赖', '比顶级旗舰（AA 60+）仍差一个档次，超难任务不够稳'],
        verdict: '目前最值得作为默认主力的免费/低价模型之一：写代码、改文档、日常问答都能打；需要极限正确率时再切到 Pro / 旗舰档。',
      },
      'kimi-k31-pro': {
        intro: 'Kimi K3.1 Pro 是 K3 代的旗舰，榜单实测 AA 43、代码 47、Arena 1488（换算 81.3），综合 53.1 分排第 14，是国产模型里实测排名最高的一档。它支持图片和视频输入、1.05M 上下文，但调用价格约 $2 / $10，且输出速度只有约 33 tok/s，是目前测得较慢的型号之一。',
        strengths: ['综合实测第 14，国产模型中位置最靠前，Arena 1488 说明真人对话偏好也不错', 'AA 43 / 代码 47，复杂写代码和长文分析有底子', '支持图片、视频输入与百万级上下文'],
        limits: ['价格比 Flash 档高 6–8 倍，重度使用成本明显', '输出速度约 33 tok/s，长回答等待感强', '仍不是 AA 60+ 的海外顶级档，极限任务有差距'],
        verdict: '想要“国产里最强且数据可核对”，它是当前优先项；适合复杂代码、长文分析等少数高价值任务，日常高频问答还是交给 K3.2 Flash 更划算。',
      },
      'kimi-k3': {
        intro: 'Kimi K3 是 K3 代的标准版，榜单目前只有 Arena 实测：1487.5（换算 81.3），与 K3.1 Pro 几乎持平，说明真人对话偏好很强；但 AA 智能指数和代码分暂缺，综合分为同族估算。价格约 $3 / $15，速度约 53 tok/s。',
        strengths: ['Arena 1487.5，对话与写作偏好分很高', '标准版定位，综合能力预期与 K3.1 Pro 接近', '长上下文与中文表达继承 Kimi 系列优势'],
        limits: ['AA 与代码分未录入，综合分只能估算', '价格偏贵且速度只有约 53 tok/s', '缺少多模态与 Agent 的公开分项'],
        verdict: '对话体验值得肯定，但没有完整实测分时就别把它当“确定性更强”的选择；要可核对的分数优先 K3.1 Pro，要便宜优先 K3.2 Flash。',
      },
      'kimi-k26': {
        intro: 'Kimi K2.6 是上一代通用模型，榜单只有 Arena 实测 1461.6（换算约 77 分），AA 与代码分未收录。价格约 $0.95 / $4、速度约 75 tok/s，属于“老将仍可用，但已不是首选”的位置。',
        strengths: ['Arena 1461.6，尚可的对话偏好分', '价格比 K3 旗舰低，中文长文能力仍有底子', '支持图片输入'],
        limits: ['代际落后于 K3 系列，推理和代码上限较低', '缺少 AA 与代码实测，无法精确比较', '上下文与效率不占优'],
        verdict: '已有配置可以继续用，新任务建议直接上 K3.2 Flash（更便宜更强）或 K3.1 Pro（更强）。',
      },
      'kimi-k25': {
        intro: 'Kimi K2.5 是更早一代的 Kimi 模型，DSH 里同时存在普通版与多模态图片版（multimodal_image_kimi-k2.5）。OpenRouter 档案显示支持图片输入，但没有榜单分项，综合分只能按老一代中档估算。',
        strengths: ['多模态版本支持图片输入，能处理截图与文档照片', '中文长文写作仍可用', '渠道倍率较低'],
        limits: ['代际较旧，推理与代码明显弱于 K3 系列', '无实测分项，能力无法量化', '速度和上下文均不突出'],
        verdict: '仅在需要图片输入且不想换渠道时作为备选；日常任务用 K3.2 Flash 更合适。',
      },
      'glm-54': {
        intro: 'GLM-5.4 是智谱目前的最新主力，榜单实测 AA 37、代码 43，综合 38.0 分排第 26；速度约 100 tok/s，价格约 $1.4 / $4.4，支持图片与视频输入、约 1.05M 上下文。它的分项均衡但没有特别拔尖的一项，Arena 暂未收录。',
        strengths: ['AA 37 / 代码 43，日常开发与问答都够稳', '支持图片、视频输入，百万级上下文', '速度约 100 tok/s，响应体验不错'],
        limits: ['综合第 26，明显落后于同榜头部（60+）', 'Arena 未收录，对话偏好缺少实测', '价格不算便宜，性价比不如 Flash 档'],
        verdict: '适合作为稳定的日常主力或备选；如果追求“更强”，同门的 GLM-5.3 Arena 更高（但 AA 缺失），跨厂则看 Kimi K3.1 Pro / Qwen4 Max。',
      },
      'glm-53': {
        intro: 'GLM-5.3 在榜单上的位置很特殊：Arena 实测高达 1482.7（换算 80.5），代码分 34，但 AA 智能指数暂缺。按已有分项重新归一后综合 65.0 分、排第 5，不过权重覆盖率只有 30%，排名对“缺 AA”非常敏感。它只支持文本输入，价格约 $1.4 / $4.4。',
        strengths: ['Arena 1482.7，真人对话偏好分处于第一梯队', '代码分 34，基础编程可用', '速度约 96 tok/s，体验流畅'],
        limits: ['AA 智能指数缺失，综合分覆盖率仅 30%，第 5 名有水分', '仅支持文本输入，不能读图', '价格高于同门 Flash，性价比一般'],
        verdict: 'Arena 高说明它“聊起来讨喜”，但综合第 5 不能当作真实实力第 5；把它当高质量文本对话模型可以，重要选型请等 AA 数据补齐或参考 GLM-5.4。',
      },
      'glm-53-flash': {
        intro: 'GLM-5.3 Flash 是智谱的轻量档，三项实测齐全：AA 26、代码 32、Arena 1474.1（换算 79.0），综合 40.0 分排第 25。价格约 $0.15 / $0.5（渠道折扣后更低），但速度只有约 63 tok/s，支持图片和视频输入。Arena 明显高于 AA，属于“对话体验好于硬推理”的类型。',
        strengths: ['价格很低，且实测分项完整、可核对', 'Arena 1474 较高，日常聊天和写作顺滑', '支持图片、视频输入，约 1M 上下文'],
        limits: ['AA 26 偏低，复杂推理和难题正确率有限', '速度约 63 tok/s，长输出等待偏久', '代码 32，只适合轻量编码'],
        verdict: '预算敏感、以对话和资料整理为主时很划算；需要硬核推理或复杂代码，换 GLM-5.4 或 Kimi K3.2 Flash。',
      },
      'glm-53-flashx': {
        intro: 'GLM-5.3 FlashX 是 Flash 的衍生轻量档，OpenRouter 档案显示支持图片和视频输入、约 1M 上下文，价格约 $0.37 / $1.25。榜单没有它的任何有效分项，综合分按同族轻量档估算，实际能力需要自己小测。',
        strengths: ['支持图片、视频输入，上下文长', 'FlashX 定位轻量，价格较低', '同门 GLM-5.3 系列对话体验口碑较好'],
        limits: ['没有任何实测分项，估算值不确定性高', 'Flash 系 AA 普遍偏低，复杂任务能力有限', '渠道资料较少，稳定性未知'],
        verdict: '仅建议在需要“便宜 + 看图”时作为备选，先用一两个实际任务验证；不要把它当主力。',
      },
      'glm-51': {
        intro: 'GLM-5.1 是上一代 GLM 主力，榜单仅收录 Arena 1465.1（换算 77.5），AA 与代码分缺失，价格约 $1.19 / $3.74，速度约 105 tok/s。代际上已被 GLM-5.3 / 5.4 取代。',
        strengths: ['Arena 1465，对话偏好尚可', '速度约 105 tok/s，响应不慢', 'GLM 系中文与工具调用基础较好'],
        limits: ['缺少 AA 与代码实测，综合分只能估算', '价格接近新旗舰，性价比不高', '代际落后，新任务不建议优先'],
        verdict: '老配置可继续用；新选择直接看 GLM-5.4（分项完整）或 GLM-5.3（Arena 更高）。',
      },
      'glm-5': {
        intro: 'GLM-5 是更早一代的 GLM 模型，榜单同样只有 Arena 1457.4（换算约 76 分），AA 与代码分缺失，价格约 $1 / $3.2，速度约 106 tok/s。',
        strengths: ['Arena 1457，基础对话能力仍可用', '速度约 106 tok/s', '中文理解稳定'],
        limits: ['代际更旧，硬推理与代码较弱', '只有单项实测，综合分为估算', '同价位已有更强的新型号'],
        verdict: '除非已有固定渠道或脚本依赖，否则不建议作为新任务首选。',
      },
      'glm-47': {
        intro: 'GLM-4.7 是较早一代的智谱模型，在 DSH 里以较低倍率出现。OpenRouter 显示它只支持文本输入，榜单没有分项，综合分按老一代中档估算。',
        strengths: ['渠道倍率低，成本小', '中文问答与写作仍可用', '文本任务稳定'],
        limits: ['代际较旧，推理与代码明显落后', '不支持图片输入', '无实测数据，无法定量比较'],
        verdict: '只适合作为低成本文本备用；需要能力保证时选 GLM-5.4 或 GLM-5.3 Flash。',
      },
      'glm-5v-turbo': {
        intro: 'GLM-5V-Turbo 是智谱的视觉向轻量模型，OpenRouter 档案显示支持图片、文本和视频输入，约 1M 上下文，价格约 $1.2 / $4。榜单没有分项，综合分按视觉轻量档估算。',
        strengths: ['原生面向图片、视频理解，适合看截图、图表和视频内容', 'Turbo 档响应较快', '上下文长'],
        limits: ['没有公开实测分，视觉理解准确率未知', '纯文本推理和代码不是它的重点', '价格在轻量档里不算便宜'],
        verdict: '需要“看视频/看复杂图”时可以针对性地选它；普通文本与代码任务别用它。',
      },
      'qwen4-max': {
        intro: 'Qwen4-Max 是阿里通义的旗舰，实测 AA 39、代码 46，综合 40.2 分排第 24；速度约 84 tok/s，价格约 $1.5 / $4.5，支持图片、视频输入和约 1M 上下文。Arena 对话评分暂未收录，是它综合分没能更高的主要原因。',
        strengths: ['AA 39 / 代码 46，硬实力在国产旗舰里靠前', '支持图片、视频输入，上下文约 1M', '中英文均衡，通用性好'],
        limits: ['Arena 未收录，综合分覆盖率仅 60%', '综合排名第 24，与头部 60+ 有明显差距', '价格不算低，性价比不如 Kimi K3.2 Flash'],
        verdict: '需要国产、支持多模态且代码强的旗舰时可选；但综合分不如 Kimi K3.1 Pro，预算敏感则看 Flash。',
      },
      'qwen38-max': {
        intro: 'Qwen3.8-Max 是上一代 Qwen 旗舰，榜单只有 Arena 1484.1（换算 80.7），AA 与代码分暂缺，价格约 $2 / $6，速度约 70 tok/s。',
        strengths: ['Arena 1484，对话偏好分很高', '中文表达与知识面扎实', '支持长上下文与多模态（渠道口径）'],
        limits: ['缺 AA 与代码分，综合分只能估算', '价格比 Qwen4-Max 还高，速度更慢', '代际落后于 Qwen4'],
        verdict: '已有渠道可以继续用；新任务优先 Qwen4-Max 或 Kimi K3.1 Pro。',
      },
      'qwen38-flash': {
        intro: 'Qwen3.8-Flash 是 Qwen3.8 代的轻量模型，OpenRouter 显示支持图片与视频输入、约 1M 上下文，但榜单没有任何分项，综合分按同族轻量档估算。渠道倍率很低（x0.08），适合零成本试用。',
        strengths: ['倍率低、价格便宜', '支持图片与视频输入，上下文长', '中文基础能力稳定'],
        limits: ['无实测分，能力不确定性高', 'Flash 档面对复杂推理与代码会吃力', 'Arena/AA 均未收录'],
        verdict: '低成本轻任务可试；需要数据可核对时选 Kimi K3.2 Flash。',
      },
      'qwen36-plus': {
        intro: 'Qwen3.6-Plus 是上一代的中杯模型，OpenRouter 显示支持图片与视频输入。榜单没有分项，综合分按老一代中档估算，渠道倍率较低。',
        strengths: ['中杯定位，均衡且便宜', '支持图片、视频输入', '中文与通用问答稳定'],
        limits: ['代际较旧，复杂推理与代码上限有限', '没有实测分项', '不适合当高强度主力'],
        verdict: '作为低价备用可以；主力建议选 Qwen4-Max 或 Kimi K3.2 Flash。',
      },
      'qwen35': {
        intro: 'Qwen3.5-Plus 是更早一代的 Qwen 中杯模型，OpenRouter 档案显示支持图片与视频输入，无榜单分项，综合分按老一代中档估算。',
        strengths: ['渠道倍率低，成本小', '支持图片、视频输入', '中文基础能力可用'],
        limits: ['代际较旧，能力落后于 Qwen4 系列', '没有实测分项，无法定量比较', '复杂任务容易答浅'],
        verdict: '仅建议作为低成本替补，不值得作为主力。',
      },
      'mimo-v26-pro': {
        intro: 'MiMo V2.6 Pro 是小米的大杯模型，榜单三项完整：AA 27、代码 31、Arena 1480.5（换算 80.1），综合 40.8 分排第 23。它的 Arena 很高但 AA 只有 27，说明“对话讨喜、硬推理一般”；价格约 $0.43 / $0.87 很便宜，支持图片、视频、音频输入。',
        strengths: ['Arena 1480.5，对话与写作偏好分很高', '价格很低，且支持音频、视频、图片多模态输入', '约 1M 上下文'],
        limits: ['AA 27 / 代码 31 偏低，难题和复杂代码不稳', '输出速度约 50 tok/s，偏慢', '模型规模较小，长链条 Agent 任务吃力'],
        verdict: '低价多模态与日常聊天的好选择；硬核代码、数学推理请换 Kimi K3.1 Pro 或头部旗舰。',
      },
      'mimo-v26-flash': {
        intro: 'MiMo V2.6 Flash 是 MiMo 的轻量档，榜单只有 Arena 1449.7（换算 75.0），AA 与代码分未收录，价格约 $0.14 / $0.28 很便宜，速度约 39 tok/s 偏慢；支持图片、视频、音频输入，Free 渠道可免费用。',
        strengths: ['价格极低，免费渠道可零成本使用', '支持音频、视频、图片多模态输入', 'Arena 1449.7，基础对话可用'],
        limits: ['AA 与代码分缺失，综合分只能估算', '速度约 39 tok/s，等待感明显', '轻量档，复杂推理与代码能力弱'],
        verdict: '只适合低成本、轻量的多模态问答；不要用于复杂代码或重要决策。',
      },
      'minimax-m4': {
        intro: 'MiniMax-M4 是 MiniMax 的新旗舰，实测 AA 43、代码 46、Arena 1458.6（换算 76.4），综合 51.7 分排第 16；速度约 91 tok/s，价格约 $0.8 / $3.1，支持图片、视频输入和约 1M 上下文，属于国产第一梯队。',
        strengths: ['AA 43 / 代码 46，硬实力国产靠前，综合第 16', '支持图片、视频输入，速度约 91 tok/s', '价格比 Kimi K3.1 Pro 便宜一半以上'],
        limits: ['Arena 1458.6 低于 Kimi K3.1 Pro（1488），对话偏好稍弱', 'AA 43 距离海外头部 60+ 仍有差距', '复杂 Agent 场景实测数据有限'],
        verdict: '国产旗舰里性价比很好的选择：硬分与 Kimi K3.1 Pro 接近、价格更低，适合写代码与通用分析；追求对话体验可对比 Kimi。',
      },
      'minimax-m31-flash': {
        intro: 'MiniMax M3.1 Flash 是轻量档，榜单里只给出价格（约 $0.15 / $0.6）和速度（约 129 tok/s），AA、代码、Arena 全部缺失，因此只能是低置信估算。OpenRouter 显示支持图片与视频输入。',
        strengths: ['价格低，速度约 129 tok/s 较快', '支持图片、视频输入', '支持约 1M 上下文'],
        limits: ['三项核心实测全部缺失，估算最不可靠', '轻量档，复杂任务能力有限', '同价位 Kimi K3.2 Flash 有完整实测，明显更值得选'],
        verdict: '除非你已有稳定免费渠道，否则没有理由优先于 Kimi K3.2 Flash；把它放在备选即可。',
      },
      'minimax-m3': {
        intro: 'MiniMax M3 是上一代模型，榜单只有 Arena 1432.2（换算 72.0），AA 与代码分缺失，价格约 $0.3 / $1.2，速度约 141 tok/s，支持图片、视频输入。',
        strengths: ['速度约 141 tok/s，响应快', '价格低', '支持多模态输入'],
        limits: ['Arena 1432 偏低，且没有 AA/代码实测', '代际落后于 M4', '复杂推理与代码能力有限'],
        verdict: '老配置可留作快速轻任务；新选择优先 MiniMax-M4 或 Kimi K3.2 Flash。',
      },
      'minimax-m27': {
        intro: 'MiniMax M2.7 是较早一代模型，渠道倍率低（x0.27），OpenRouter 显示仅支持文本输入，榜单没有分项，综合分按老一代中档估算。',
        strengths: ['倍率低，使用成本小', '文本对话基础稳定', '响应较快'],
        limits: ['代际较旧，推理与代码较弱', '不支持图片输入', '无实测分项'],
        verdict: '仅适合低成本文本备用，不建议作为主力。',
      },
      'doubao-2-0-mini': {
        intro: '豆包 2.0 Mini 是字节的轻量小模型，在 DSH 的账号渠道出现。公开榜单没有收录豆包系列，OpenRouter 也没有对应档案，因此综合分只能按“无同族实测”的低置信方法估算，模态信息以渠道实际能力为准。',
        strengths: ['字节豆包系中文口语化好，响应快', 'Mini 定位成本低，适合简单高频任务', '与火山生态集成方便'],
        limits: ['没有任何公开实测分项，估算置信度低', '小参数模型处理复杂推理和代码吃力', '多模态支持情况需以具体渠道说明为准'],
        verdict: '当零成本的日常问答助手可以；写代码或做严肃分析请用有实测数据的模型（如 Kimi K3.2 Flash）。',
      },
      'doubao-seed-20-code': {
        intro: 'Doubao-Seed-2.0-Code（含 Seed-Code）是字节面向编程的专精模型，在 DSH 的 Trae 渠道以较低倍率提供。它没有出现在公开榜单中，综合分按“代码专精”低置信估算。',
        strengths: ['针对代码生成、补全与修复优化', '渠道倍率低，写小项目成本小', '中文注释与文档理解尚可'],
        limits: ['无公开实测分项，代码能力无法与 Kimi/DeepSeek 定量比较', '专精模型通用写作与多模态较弱', '复杂架构和跨文件重构能力未知'],
        verdict: '只建议作为低成本代码辅助试用；需要可靠代码能力时，实测代码 47 的 Kimi K3.1 Pro / K3.2 Flash 更稳。',
      },
      'doubao-seed-21-pro': {
        intro: 'Doubao-Seed-2.1-Pro 是字节豆包 Seed 2.1 代的旗舰，渠道倍率约 x0.8。它没有进入公开榜单，OpenRouter 也没有对应数据，综合分只能按旗舰档低置信估算。',
        strengths: ['豆包 Seed 系旗舰定位，综合能力上限较高', '中文表达和日常任务体验好', '字节生态与工具配套完整'],
        limits: ['缺少任何公开实测分项，估算不确定性高', '速度与成本可能不如 Flash 档', '硬核代码与数学推理没有第三方数据支撑'],
        verdict: '想用豆包生态可以试，但在意“更强”需要自己实测对比；可核对的头部选择仍是 Kimi K3.1 Pro、MiniMax-M4 等。',
      },
      'doubao-seed-21-turbo': {
        intro: 'Doubao-Seed-2.1-Turbo 是豆包 Seed 2.1 的轻量加速档，OpenRouter 档案显示支持图片与视频输入、价格约 $0.5 / $2.5，但榜单没有分项，综合分按轻量档低置信估算。',
        strengths: ['Turbo 定位响应快', '支持图片、视频输入', '豆包系中文交互自然'],
        limits: ['没有实测分项，估算置信度低', '轻量档硬推理与代码有限', '价格不算特别便宜'],
        verdict: '适合日常快速问答与轻量多模态；重要任务换有实测分项的模型。',
      },
      'doubao-seed-22-turbo': {
        intro: 'Doubao-Seed-2.2-Turbo 是豆包 Seed 2.2 代的轻量加速档，渠道倍率低（约 x0.22 折后 x0.11）。公开榜单未收录豆包系列，综合分按轻量档低置信估算。',
        strengths: ['较新代的 Turbo 轻量档，响应快', '渠道倍率很低，成本友好', '中文日常问答与改写顺手'],
        limits: ['无公开实测分，无法证明比 2.1 更强', '轻量档不擅长复杂推理和长代码', '多模态支持需看渠道说明'],
        verdict: '低成本日常可用；要能力保证请回到有实测数据的国产轻量强者 Kimi K3.2 Flash。',
      },
      'spark-x26': {
        intro: 'Spark X2.6 是豆包渠道里的 Spark 系轻量模型，倍率低。它没有出现在公开榜单或 OpenRouter 档案里，综合分按轻量档低置信估算。',
        strengths: ['轻量定位，速度和成本友好', '中文日常对话可用', '适合低风险简单任务'],
        limits: ['无任何公开实测数据', '能力上限低', '多模态与上下文信息未知'],
        verdict: '只当随手问答的轻量备用；正式任务不推荐。',
      },
      'hy4': {
        intro: 'Hy4 是腾讯混元的新一代模型，榜单实测 AA 32、代码 38，综合 33.0 分排第 33；Arena 暂未收录。速度约 96 tok/s，价格约 $0.83 / $2.5，OpenRouter 显示支持图片输入。',
        strengths: ['AA 32 / 代码 38，中上水平且分项可核对', '价格在国产中档里不高', '支持图片输入'],
        limits: ['综合第 33，落后于同价位 Kimi K3.2 Flash（第 21）', 'Arena 缺失，对话偏好未知', '未进第一梯队，难题能力有限'],
        verdict: '中规中矩的国产选择；同价位 Kimi K3.2 Flash 明显更强更便宜，除非你有混元渠道偏好。',
      },
      'hy4-flash': {
        intro: 'Hy4 Flash 是混元的轻量档，OpenRouter 有 AA 实测 22（DSH 渠道）；由于只有单项分项，无法形成综合实测分，综合分按同族轻量档估算。支持图片与文本输入。',
        strengths: ['轻量档，成本低', 'OpenRouter 有 AA 22 的单项实测', '中文对话基础可用'],
        limits: ['AA 22 偏低，且只有一项实测', '轻量档不擅长代码与复杂推理', 'Arena 与代码分缺失'],
        verdict: '低成本轻任务备用；不建议作为主力。',
      },
      'nemotron-35-super-vl': {
        intro: 'NVIDIA Nemotron 3.5 Super VL 是开源视觉语言模型，实测 AA 仅 13、代码 22、Arena 1415.5（换算 69.3），综合 28.2 分排第 37；但速度高达约 370 tok/s，价格约 $0.15 / $0.5，且 Kilo 渠道有免费版，支持图片与视频输入。',
        strengths: ['速度约 370 tok/s，是榜单最快的模型之一', '价格极低且提供免费渠道', '支持图片、视频输入，适合本地/私有化部署（开源权重）'],
        limits: ['AA 13 / 代码 22，智能水平明显偏低', '不适合复杂推理、数学与严肃代码', '开源模型对部署硬件有要求'],
        verdict: '它的价值是“快、免费、能看图”，适合批量简单视觉任务；需要智力时别用它。',
      },
      'nemotron-35-lightning': {
        intro: 'Nemotron 3.5 Lightning 是 NVIDIA 的超轻量档，OpenRouter 显示仅支持文本输入、价格极低（约 $0.025 / $0.1，免费渠道），但榜单没有分项，综合分按轻量档估算。',
        strengths: ['价格几乎可以忽略', 'Lightning 定位速度极快', '开源权重，可本地部署'],
        limits: ['无实测分项，能力未知', '仅文本输入，不支持图片', '轻量档复杂任务能力弱'],
        verdict: '只适合极低成本的简单文本处理；不要用于难题或代码。',
      },
      'nemotron-3-ultra': {
        intro: 'Nemotron 3 Ultra 是 NVIDIA 的大杯开源模型（型号名显示 550B 总参 / A55B 激活），榜单仅收录 Arena 1426.8（换算 71.1），AA 与代码分缺失，但提供约 977K 上下文，Kilo 渠道可免费用。',
        strengths: ['参数规模大，开源可私有化', '上下文接近 1M', '免费渠道可用，零成本'],
        limits: ['Arena 1426.8 偏低，且缺 AA/代码实测', '速度约 144 tok/s 尚可，但智力表现不明', '仅文本输入'],
        verdict: '大杯但缺少硬分项支撑，先小测再决定；日常选择没必要优先。',
      },
      'nemotron-3-nano-omni': {
        intro: 'Nemotron 3 Nano Omni 30B A3B 是 NVIDIA 的小尺寸全模态开源模型（型号名含 30B 总参 / A3B 激活、omni、reasoning），支持文本、音频、图片、视频输入，免费渠道提供。榜单无分项，综合分按小尺寸轻量档估算。',
        strengths: ['支持音频、图片、视频输入，模态最全', '免费且开源，可本地部署', '带 reasoning 能力，适合简单多模态问答'],
        limits: ['30B 级小模型，知识与复杂推理有限', '无公开实测分项', 'Arena/AA 均未收录'],
        verdict: '想要“免费 + 多模态”的私有化小模型可以试；复杂任务不要期待。',
      },
      'muse-ember-11': {
        intro: 'Muse Ember 1.1 是 Meta 的轻量模型，榜单实测 AA 37、代码 42，综合 37.8 分排第 27；速度高达约 283 tok/s，价格低至约 $0.07 / $0.35，支持图片、视频、音频、文件输入。DSH 的免费渠道（部分区域受限）也能用到它。',
        strengths: ['AA 37 / 代码 42，对轻量档来说很强', '价格极低且速度约 283 tok/s，性价比突出', '模态丰富：图片、视频、音频、文件输入'],
        limits: ['Arena 缺失，覆盖率仅 60%', '综合第 27，距离头部仍有差距', '免费渠道受地区限制'],
        verdict: '如果你能稳定访问它的免费渠道，它是非常划算的轻量主力；否则 Kimi K3.2 Flash 更稳定。',
      },
      'sensenova-69-flash': {
        intro: 'SenseNova-6.9-Flash 是商汤日日新的轻量模型，在 DSH 里由 Raccoon 渠道免费提供。公开榜单与 OpenRouter 均未收录，综合分按轻量档低置信估算。',
        strengths: ['免费渠道，零成本', '商汤系中文与视觉背景，日常对话顺', 'Flash 定位响应快'],
        limits: ['没有任何公开实测分项，估算最不可靠', '轻量档推理与代码能力有限', '第三方资料少'],
        verdict: '免费尝鲜可以；重要任务选有实测分项的 Kimi K3.2 Flash。',
      },
      'sensenova-68-flash-lite': {
        intro: 'SenseNova-6.8-Flash-Lite 是商汤的上一代超轻量模型，Raccoon 渠道免费。没有任何公开实测数据，综合分按轻量档低置信估算。',
        strengths: ['免费', '超轻量，响应快', '简单中文对话够用'],
        limits: ['Lite 档能力很有限', '无实测分项', '复杂任务不可用'],
        verdict: '只适合零成本简单问答。',
      },
      'step-5': {
        intro: 'Step-5（Preview）是阶跃星辰的新旗舰，榜单三项齐全：AA 36、代码 43、Arena 1448.2（换算 74.7），综合 46.6 分排第 18；速度约 165 tok/s，价格约 $1 / $2.7，支持图片、视频输入和约 1M 上下文。',
        strengths: ['AA 36 / 代码 43，硬分不错', '速度约 165 tok/s，响应快', '支持图片、视频输入，上下文长'],
        limits: ['Arena 1448 偏低，对话偏好一般', 'Preview 版本稳定性未知', '综合第 18，与国产头部（Kimi、MiniMax）有差距'],
        verdict: '性能均衡、速度快的国产中上选择；想要更高综合分看 Kimi K3.1 Pro / MiniMax-M4。',
      },
      'flint': {
        intro: 'Flint 是 Kilo Code 生态里的开源编程模型（V1.1，约 40B 量级），Kilo 渠道免费提供，支持 256K 上下文与多档思考强度。它不在公开榜单中，综合分按代码向、免费档估算。',
        strengths: ['完全免费，适合随手编程与小脚本', '256K 上下文，能读较大文件', '支持思考档位，简单任务可关掉思考提速'],
        limits: ['体量较小，复杂架构与长链路推理有限', '无公开实测分项，能力无法量化', '中文与世界知识一般'],
        verdict: '免费的“随手编码助手”合格；复杂项目请用 Kimi K3.1 Pro / K3.2 Flash。',
      },
      'muse-wonder': {
        intro: 'Muse Wonder 是 Meta 的高阶模型，实测 AA 40、代码 46、Arena 1513.8（换算 85.6），综合 52.2 分排第 15，Arena 是榜单最高之一；价格约 $4 / $20、速度约 115 tok/s，支持图片、视频、音频、文件输入。',
        strengths: ['Arena 1513.8 很高，对话与写作体验顶尖', 'AA 40 / 代码 46，硬实力也不错', '多模态输入齐全'],
        limits: ['价格较贵（$4 / $20）', 'AA 40 距离顶级 60+ 有差距', '国内渠道可能不便宜或不可用'],
        verdict: '如果你重视对话体验且预算够，它是很强的一档；但同榜 GPT-6.3 Astra / Claude 系列综合更高。',
      },
      'muse-glimmer': {
        intro: 'Muse Glimmer 1.5 是 Meta 的轻量模型，实测 AA 31、代码 36，综合 31.8 分排第 34；价格约 $0.3 / $1.2，速度约 72 tok/s，支持图片、视频输入。',
        strengths: ['价格低，分项完整可核对', '支持图片、视频输入', '轻量档里表现中规中矩'],
        limits: ['AA 31 / 代码 36 偏低', '速度约 72 tok/s 一般', '无 Arena 实测'],
        verdict: '普通轻量备用；同价位 Kimi K3.2 Flash 明显更强。',
      },
      'router': {
        intro: '这是渠道提供的自动路由入口，不是你手动指定的一款模型：系统会按可用性、价格或策略把请求转发给不同模型。它的输出质量与速度随转发目标变化，无法给出稳定评分。',
        strengths: ['不用纠结型号，系统自动选可用渠道', '某些情况下能省去手动切换', '适合无所谓结果一致性的随手提问'],
        limits: ['每次回答的模型可能不同，结果不可复现', '无法判断实际用了哪款模型及其强弱', '涉及代码、长文、多模态时可能被路由到不合适的模型'],
        verdict: '仅在完全不想选型、结果也不重要时使用；需要可控和可比较时请直接选择具体模型。',
      },
      'seedance-2-0': {
        intro: 'Seedance 2.0 是字节跳动的视频生成模型，不是对话模型：它根据文字或图片生成视频片段，没有“回答问题、写代码”的能力，因此不参与本插件的综合评分与选型推荐。',
        strengths: ['文生视频 / 图生视频能力强，适合短片与素材生成', 'Loomy 渠道可直接调用', '与豆包系中文提示词配合好'],
        limits: ['不是聊天模型，不能用于代码、问答与分析', '生成视频成本高、耗时远长于文本', '内容合规与版权需自行把关'],
        verdict: '需要生成视频时选它；需要文本、代码或图片理解时请回到对话模型。',
      },
      'seedance-2-0-fast': {
        intro: 'Seedance 2.0 Fast 是 Seedance 2.0 的加速版视频生成模型，用画质和细节换取更快的出片速度；同样不是对话模型，不参与综合评分。',
        strengths: ['出片速度比标准版快', '适合快速预览提示词效果', '成本相对标准版低'],
        limits: ['画质与细节弱于 Seedance 2.0', '非对话模型，不参与评分', '仍比文本模型慢很多'],
        verdict: '先用它快速试提示词，确定方向后再用标准版/2.5 出成片。',
      },
      'seedance-2-5': {
        intro: 'Seedance 2.5 是字节最新一代视频生成模型，定位更高画质与更强镜头控制，同样属于视频生成而非对话模型，不参与本插件的综合评分。',
        strengths: ['新一代视频生成，画质与运动一致性更好', '适合正式成片与广告素材', 'Loomy 渠道可用'],
        limits: ['非对话模型，不能用于问答与代码', '成本与耗时最高', '需要自己把控提示词与合规'],
        verdict: '要成片质量选它；日常文本任务请用对话模型。',
      },
      'big-pickle': {
        intro: 'Big Pickle 是免费渠道里的匿名/实验模型代号，公开资料很少。渠道说明显示它支持图片与文本输入、256K 上下文、可调思考预算，但没有公开榜单数据，综合分只能按免费轻量档低置信估算。',
        strengths: ['完全免费', '支持图片输入，256K 上下文', '可调思考预算，简单任务可提速'],
        limits: ['身份、厂商与真实能力都不透明', '无任何公开实测分项', '免费通道限流，稳定性未知'],
        verdict: '尝鲜可以；不要把它当作可依赖的主力。',
      },
      'iceman-free': {
        intro: 'Iceman Free 是免费渠道里的匿名文本模型，说明显示支持文本输入、256K 上下文、可调思考预算，没有公开评测数据，综合分按免费轻量档估算。',
        strengths: ['免费使用', '256K 上下文', '可调思考预算'],
        limits: ['模型身份与能力未知', '仅文本输入，不支持图片', '无实测分项，结果不稳定'],
        verdict: '只适合零成本简单文本任务。',
      },
      'jev-1-13-free': {
        intro: 'Jev 1.13 Free 是免费渠道提供的匿名模型，支持图片与文本输入，但上下文只有约 63K，且没有公开评测数据，综合分按免费轻量档估算。',
        strengths: ['免费', '支持图片输入', '轻量响应快'],
        limits: ['上下文仅约 63K，读长文受限', '身份与能力不透明', '无实测分项'],
        verdict: '短问答尝鲜可用，不适合长文与正式任务。',
      },
      'beam-contributor': {
        intro: 'Kilo Beam 1.0 Contributor（reflection/beam-contributor）是 Kilo 生态里的免费/贡献者模型，说明显示支持约 1M 上下文、文本输入和多档思考强度。榜单没有分项，综合分按免费档低置信估算。',
        strengths: ['上下文约 1M，适合长文本', '免费渠道可用', '可调思考强度'],
        limits: ['无公开实测数据', '仅文本输入', '模型背景资料少，稳定性未知'],
        verdict: '长文摘要类轻任务可以试；重要任务选有数据支撑的型号。',
      },
      'glyph-cluster': {
        intro: 'Kilo Glyph Cluster（stealth/glyph-cluster）是 Kilo 提供的匿名/隐身模型，说明显示文本输入、250K 上下文、思考档位可调。没有公开榜单数据，综合分按低置信估算。',
        strengths: ['免费试用', '250K 上下文', '支持多档思考强度'],
        limits: ['匿名模型，能力无法验证', '仅文本输入', '可能随时下线或变更'],
        verdict: '仅作尝鲜，不建议用于正式任务。',
      },
      'intellect-4': {
        intro: 'Kilo INTELLECT-4（prime-intellect/intellect-4）是 Prime Intellect 的开源模型，免费提供，说明显示支持约 1M 上下文、文本输入和多档思考强度。榜单无分项，综合分按免费档估算。',
        strengths: ['免费且开源', '上下文约 1M', '支持思考档位调节'],
        limits: ['无公开实测分项', '仅文本输入', '推理与代码水平未知'],
        verdict: '长文处理可尝鲜；需要稳定能力选 Kimi K3.2 Flash。',
      },
      'lfm-3-1-7b': {
        intro: 'Kilo LFM3-1.7B 是 Liquid AI 的 1.7B 超小模型，免费提供，说明显示支持 256K 上下文与多档思考强度。体量极小，榜单无分项，综合分按超轻量档估算。',
        strengths: ['参数量仅 1.7B，极轻、可在端侧运行', '免费', '上下文 256K'],
        limits: ['1.7B 体量，知识、推理与代码能力都很有限', '仅文本输入', '无实测分项'],
        verdict: '只适合端侧演示或极简单任务，不要用于正式工作。',
      },
      'solar-mini-45': {
        intro: 'Kilo Solar Mini 4.5 是 Upstage 的轻量模型，OpenRouter 有 AA 单项实测 23（无代码与 Arena，故没有综合实测分），免费提供，说明显示支持 512K 上下文。综合分按低置信估算。',
        strengths: ['免费', 'AA 23 有单项实测，比纯黑盒稍可靠', '512K 上下文'],
        limits: ['AA 23 偏低，且只有一项实测', '仅文本输入', '轻量档复杂任务能力弱'],
        verdict: '免费轻量备用；不要用于难题。',
      },
      'particle-1': {
        intro: 'Kilo Particle-1（particle-ai/particle-1）是免费提供的轻量多模态模型，说明显示支持图片与文本输入、约 1M 上下文与多档思考强度。榜单无分项，综合分按免费轻量档估算。',
        strengths: ['免费', '支持图片输入', '上下文约 1M'],
        limits: ['无公开实测数据', '轻量定位，推理与代码能力未知', '输出仅文本'],
        verdict: '免费看图/长文尝鲜可用，正式任务请选有实测的模型。',
      },
      'toolcall': {
        intro: 'Kilo Toolcall（scaledown/toolcall）是 ScaleDown 的工具调用向模型，免费提供，说明显示支持约 977K 上下文、思考常开、默认 16K 输出上限。榜单无分项，综合分按免费档估算。',
        strengths: ['免费', '专门面向工具/函数调用', '上下文约 977K'],
        limits: ['思考常开且输出上限 16K，速度与长度受限', '无公开实测分项', '通用问答与写作能力未知'],
        verdict: '只在搭工具调用原型时试；日常主力选通用模型。',
      },
      'kilo-flint': {
        intro: 'Flint 是 Kilo Code 生态里的开源编程模型（V1.1，约 40B 量级），Kilo 渠道免费提供，支持 256K 上下文与多档思考强度。它不在公开榜单中，综合分按代码向、免费档估算。',
        strengths: ['完全免费，适合随手编程与小脚本', '256K 上下文，能读较大文件', '支持思考档位，简单任务可关掉思考提速'],
        limits: ['体量较小，复杂架构与长链路推理有限', '无公开实测分项，能力无法量化', '中文与世界知识一般'],
        verdict: '免费的“随手编码助手”合格；复杂项目请用 Kimi K3.1 Pro / K3.2 Flash。',
      },
    }

    const PROFILE_RULES = [
      [/seedance[-_ ]?2[-_.]?5/, 'seedance-2-5'],
      [/seedance[-_ ]?2[-_.]?0[-_ ]?fast/, 'seedance-2-0-fast'],
      [/seedance/, 'seedance-2-0'],
      [/qwen4[-_ ]?max|sn[-_]?qwen4/, 'qwen4-max'],
      [/qwen3[-_.]?8[-_ ]?max/, 'qwen38-max'],
      [/qwen3[-_.]?8[-_ ]?flash/, 'qwen38-flash'],
      [/qwen3[-_.]?6[-_ ]?plus/, 'qwen36-plus'],
      [/qwen3[-_.]?5/, 'qwen35'],
      [/glm[-_ ]?5[-_.]?3[-_ ]?flashx/, 'glm-53-flashx'],
      [/glm[-_ ]?5[-_.]?3[-_ ]?flash/, 'glm-53-flash'],
      [/glm[-_ ]?5[-_.]?4/, 'glm-54'],
      [/glm[-_ ]?5[-_.]?3/, 'glm-53'],
      [/glm[-_ ]?5[-_.]?1/, 'glm-51'],
      [/glm[-_ ]?5v/, 'glm-5v-turbo'],
      [/glm[-_ ]?5(?![\d.])/, 'glm-5'],
      [/glm[-_ ]?4[-_.]?7/, 'glm-47'],
      [/deepseek[-_ ]?(?:v)?4[-_.]?1[-_ ]?flash[-_ ]?1214|sn[-_]?deepseek[-_ ]?(?:v)?4[-_.]?1[-_ ]?flash[-_ ]?1214/, 'deepseek-v41-flash'],
      [/deepseek[-_ ]?(?:v)?4[-_.]?1[-_ ]?flash|deepseek[-_ ]?flash/, 'deepseek-v41-flash'],
      [/deepseek[-_ ]?(?:v)?4[-_ ]?pro/, 'deepseek-v4-pro'],
      [/deepseek[-_ ]?(?:v)?4[-_ ]?flash/, 'deepseek-v4-flash'],
      [/deepseek[-_ ]?(?:v)?3[-_.]?1|code[-_ ]?review[-_ ]?judge/, 'deepseek-v31-terminus'],
      [/kimi[-_ ]?k?3[-_.]?2[-_ ]?flash/, 'kimi-k32-flash'],
      [/kimi[-_ ]?k?3[-_.]?1[-_ ]?pro/, 'kimi-k31-pro'],
      [/kimi[-_ ]?k3(?![\d.])/, 'kimi-k3'],
      [/kimi[-_ ]?k?2[-_.]?6/, 'kimi-k26'],
      [/kimi[-_ ]?k?2[-_.]?5/, 'kimi-k25'],
      [/mimo[-_ ]?v?2[-_.]?6[-_ ]?pro/, 'mimo-v26-pro'],
      [/mimo[-_ ]?v?2[-_.]?6[-_ ]?flash/, 'mimo-v26-flash'],
      [/(^|[^a-z0-9])minimax[-_ ]?m?4([^0-9]|$)|(^|[^a-z0-9])m4([^0-9]|$)/, 'minimax-m4'],
      [/(^|[^a-z0-9])minimax[-_ ]?m?3[-_.]?1[-_ ]?flash|(^|[^a-z0-9])m3[-_.]?1[-_ ]?flash/, 'minimax-m31-flash'],
      [/(^|[^a-z0-9])minimax[-_ ]?m?3([^0-9.]|$)|(^|[^a-z0-9])m3([^0-9.]|$)/, 'minimax-m3'],
      [/minimax[-_ ]?m?2[-_.]?7/, 'minimax-m27'],
      [/seed[-_ ]?2[-_.]?2[-_ ]?turbo/, 'doubao-seed-22-turbo'],
      [/seed[-_ ]?2[-_.]?1[-_ ]?pro/, 'doubao-seed-21-pro'],
      [/seed[-_ ]?2[-_.]?1[-_ ]?turbo/, 'doubao-seed-21-turbo'],
      [/seed[-_ ]?2[-_.]?0[-_ ]?code|doubao[-_ ]?seed[-_ ]?code/, 'doubao-seed-20-code'],
      [/doubao[-_ ]?2[-_.]?0[-_ ]?mini/, 'doubao-2-0-mini'],
      [/spark[-_ ]?x?2[-_.]?6/, 'spark-x26'],
      [/hy4[-_ ]?flash/, 'hy4-flash'],
      [/hy4(?![\d.])/, 'hy4'],
      [/nemotron[-_ ]?3[-_.]?5[-_ ]?super[-_ ]?vl/, 'nemotron-35-super-vl'],
      [/nemotron[-_ ]?3[-_.]?5[-_ ]?lightning/, 'nemotron-35-lightning'],
      [/nemotron[-_ ]?3[-_ ]?ultra/, 'nemotron-3-ultra'],
      [/nemotron[-_ ]?3[-_ ]?nano[-_ ]?omni/, 'nemotron-3-nano-omni'],
      [/muse[-_ ]?ember/, 'muse-ember-11'],
      [/muse[-_ ]?wonder/, 'muse-wonder'],
      [/muse[-_ ]?glimmer/, 'muse-glimmer'],
      [/sensenova[-_ ]?6[-_.]?9/, 'sensenova-69-flash'],
      [/sensenova[-_ ]?6[-_.]?8/, 'sensenova-68-flash-lite'],
      [/step[-_ ]?5/, 'step-5'],
      [/flint/, 'flint'],
      [/big[-_ ]?pickle/, 'big-pickle'],
      [/iceman/, 'iceman-free'],
      [/jev[-_ ]?1[-_.]?13/, 'jev-1-13-free'],
      [/beam[-_ ]?contributor|reflection.*beam/, 'beam-contributor'],
      [/glyph[-_ ]?cluster/, 'glyph-cluster'],
      [/intellect[-_ ]?4/, 'intellect-4'],
      [/lfm[-_ ]?3|1[-_.]?7b/, 'lfm-3-1-7b'],
      [/solar[-_ ]?mini/, 'solar-mini-45'],
      [/particle[-_ ]?1/, 'particle-1'],
      [/toolcall/, 'toolcall'],
    ]

    function resolveProfileKey(entry) {
      const m = entry.model || {}
      const nonChat = nonChatInfo(entry)
      if (nonChat && nonChat.kind === 'router') return 'router'
      const cleanText = s => lower(s)
        .replace(/[·•]\s*x[\d.]+(?:\s*→\s*x?[\d.]+)?/g, '')
        .replace(/[·•]\s*免费/g, '')
      const variants = []
      for (const raw of [m.id, m.name]) {
        const text = cleanText(raw).replace(/[_\s]+/g, '-')
        if (text) variants.push(text)
        const norm = normModelKey(raw)
        if (norm) variants.push(norm)
      }
      const hay = variants.join(' ')
      for (const [re, key] of PROFILE_RULES) {
        if (re.test(hay)) return key
      }
      return ''
    }

    function resolveProfile(entry) {
      const key = resolveProfileKey(entry)
      return key ? MODEL_PROFILES[key] || null : null
    }

    function familyFallbackGuide(entry) {
      const guideKey = resolveGuideKey(entry)
      const family = guideKey ? MODEL_GUIDES[guideKey] : null
      const m = entry.model || {}
      const flags = detectTierFlags(entry)
      const free = !!entry.free
      const name = textOf(m.name) || m.id || '未知模型'
      const vendorName = textOf(entry.vendor && entry.vendor.name)
        || textOf(entry.classification && entry.classification.platformName)
        || '未知厂商'
      const tierLabel = tierLabelOf(flags, free)
      const tierIntro = flags.light
        ? '这一款是轻量快速档（名称带 Flash / Mini / Lightning 等标识）：优先响应速度和低成本，复杂推理会做取舍。'
        : flags.flagship
          ? '这一款是旗舰档（名称带 Pro / Max / Ultra / Opus 等标识）：能力上限更高，通常更慢、更贵。'
          : flags.reasoning
            ? '这一款偏深度推理（名称带 R1 / Thinking / Reasoner 等标识）：先推理再作答，适合难题，等待更久。'
            : flags.coder
              ? '这一款偏代码（名称带 Coder / Codex 等标识）：针对编程场景做过优化。'
              : ''
      const strengths = []
      const limits = []
      if (family) {
        strengths.push(...family.strengths)
        limits.push(...family.limits)
      } else {
        strengths.push('可完成日常对话与常规任务')
        limits.push('内置资料库暂无该型号的详细口碑，中文、代码等具体表现需要实测')
      }
      if (flags.light) {
        strengths.push('响应快、单次成本低，适合高频使用')
        limits.push('复杂推理、长链路规划或大型重构不如同系列旗舰档')
      } else if (flags.flagship) {
        strengths.push('系列里能力上限较高，适合难任务')
        limits.push('响应相对慢，费用消耗更快')
      } else if (flags.reasoning) {
        strengths.push('更愿意分步推理，难题正确率更高')
        limits.push('输出更长、等待更久，简单问题会显得啰嗦')
      } else if (flags.coder) {
        strengths.push('针对编程、代码补全与修错优化')
        limits.push('通用写作和多模态能力可能被弱化')
      }
      if (free) {
        strengths.push('免费使用，零成本试错')
        limits.push('免费通道常有限流或排队，不适合关键任务')
      }
      return {
        intro: `${family ? family.intro + ' ' : ''}「${name}」来自${vendorName}，定位为${tierLabel}。${tierIntro}`,
        strengths: [...new Set(strengths)].slice(0, 4),
        limits: [...new Set(limits)].slice(0, 4),
        verdict: family ? family.verdict : `对这款模型保持“先试再用”的态度：先用一两件低风险任务（总结、改错、简单脚本）观察输出质量，再决定是否长期使用。`,
        known: !!family,
      }
    }

    const GUIDE_CACHE = new WeakMap()

    function buildModelGuide(entry, metric) {
      if (entry && typeof entry === 'object') {
        const hit = GUIDE_CACHE.get(entry)
        if (hit && hit.metric === metric) return hit.guide
      }
      const guide = computeModelGuide(entry, metric)
      if (entry && typeof entry === 'object') GUIDE_CACHE.set(entry, { metric, guide })
      return guide
    }

    function computeModelGuide(entry, metric) {
      const m = entry.model || {}
      const desc = typeof m.description === 'string' ? m.description : ''
      const name = textOf(m.name) || m.id || '未知模型'
      const vendorName = textOf(entry.vendor && entry.vendor.name)
        || textOf(entry.classification && entry.classification.platformName)
        || '未知厂商'
      const profileKey = resolveProfileKey(entry)
      const profile = profileKey ? MODEL_PROFILES[profileKey] || null : null
      const fallback = familyFallbackGuide(entry)
      const flags = detectTierFlags(entry)
      const free = !!entry.free
      const guideKey = resolveGuideKey(entry)
      const usageFeel = usageFeelFor(profileKey, guideKey, metric, flags, free, entry)
      const tierLabel = tierLabelOf(flags, free)
      const effortNames = (m.reasoning && Array.isArray(m.reasoning.efforts) ? m.reasoning.efforts : [])
        .map(level => textOf(level.name) || humanizeId(level.id))
        .filter(Boolean)
      const contextK = metric && metric.ctxK ? metric.ctxK : readModelContextK(entry)
      const modalities = modalityRows(metric)
      const facts = [
        ['来源', entry.classification?.platformName || vendorName],
        contextK ? ['上下文', formatContext(contextK)] : null,
        effortNames.length ? ['推理强度', effortNames.join(' / ')] : null,
        ['计费', free ? '免费通道' : (metric && metric.priceIn !== null ? `${formatPrice(metric.priceIn)} / ${formatPrice(metric.priceOut)} 每百万` : '按渠道计费')],
      ].filter(Boolean)
      const tagline = `${profile ? vendorName : (textOf(entry.vendor && entry.vendor.name) || vendorName)} · ${tierLabel}${free ? ' · 免费' : ''}`
      return {
        name,
        tagline,
        intro: profile ? profile.intro : fallback.intro,
        strengths: profile ? profile.strengths : fallback.strengths,
        limits: profile ? profile.limits : fallback.limits,
        verdict: profile ? profile.verdict : fallback.verdict,
        known: !!profile,
        facts,
        familyKey: guideKey,
        modalityInfo: modalities,
        contextK,
        usageFeel,
        note: profile
          ? '评价综合公开榜单与型号定位整理，尽量不吹不黑；模型版本迭代快，请以实际体验为准。'
          : '该型号暂无逐型号档案，以上由同系列资料与档位推断，仅供参考。',
      }
    }

    function siblingModels(entry, metric, view, entries) {
      if (!metric || !view) return []
      const family = familyKeyOf(entry, resolveGuideKey(entry))
      const seen = new Set([metric.identityKey])
      const peers = []
      for (const other of entries) {
        const om = view.entryMetrics && view.entryMetrics.get(other.key)
        if (!om || om.nonChat || !om.measured || om.identityKey === metric.identityKey) continue
        const of = familyKeyOf(other, resolveGuideKey(other))
        if (of !== family) continue
        if (seen.has(om.identityKey)) continue
        seen.add(om.identityKey)
        peers.push({ name: other.model.name, composite: om.composite, rank: om.rank })
      }
      peers.sort((a, b) => b.composite - a.composite)
      return peers.slice(0, 5)
    }

    /* ---------- Selection advisor: measured first, estimates listed separately ---------- */

    const ADVISOR_SCENARIOS = [
      {
        key: 'balanced',
        label: '不知道选啥，按综合最强',
        note: '直接按实测综合分排序（AA 50% + Arena 20% + 代码 10%，Agent 暂无数据源后按已有权重重新归一）。只推荐有完整实测的模型，估算模型单列。',
        score: m => m.measured ? m.composite : null,
        reason: m => `综合 ${m.composite.toFixed(1)} 分 · 第 ${m.rank}/${m.measuredTotal}`,
      },
      {
        key: 'coding',
        label: '写代码 / 改 bug',
        note: '代码分项占 55%、综合分占 45%；只推荐代码分有实测的模型。代码分来自公开 Coding Index。',
        score: m => m.measured && m.code !== null ? m.code * 0.55 + m.composite * 0.45 : null,
        reason: m => `代码 ${m.code}（第 ${m.codeRank}） · 综合 ${m.composite.toFixed(1)}（第 ${m.rank}）`,
      },
      {
        key: 'reasoning',
        label: '难题 / 数学推理',
        note: 'AA 智能指数占 70%、综合分占 30%；只推荐 AA 有实测的模型。',
        score: m => m.measured && m.aa !== null ? m.aa * 0.7 + m.composite * 0.3 : null,
        reason: m => `AA ${m.aa}（第 ${m.aaRank}） · 综合 ${m.composite.toFixed(1)}（第 ${m.rank}）`,
      },
      {
        key: 'docs',
        label: '读长文 / 总结资料',
        note: '综合分与上下文长度各占一半；上下文越长越适合整本书、整仓库级别的输入。',
        score: m => {
          if (!m.measured || !m.ctxK) return null
          const ctxNorm = clampNumber(Math.log(Math.max(m.ctxK, 32) / 32) / Math.log(1024 / 32), 0, 1) * 100
          return m.composite * 0.5 + ctxNorm * 0.5
        },
        reason: m => `综合 ${m.composite.toFixed(1)}（第 ${m.rank}） · 上下文 ${formatContext(m.ctxK)}`,
      },
      {
        key: 'vision',
        label: '看图 / 理解图片',
        note: '只列出明确支持图片输入的模型，再按实测综合分排序；渠道声明 vision 也计入。',
        requireImage: true,
        score: m => m.measured ? m.composite : null,
        reason: m => `综合 ${m.composite.toFixed(1)}（第 ${m.rank}） · 支持图片输入`,
      },
      {
        key: 'cheap',
        label: '省钱 / 高性价比',
        note: '性价比 = 综合分 ÷ 混合价（输入 3 : 输出 1）后归一化到 0–100，并优先免费渠道。',
        score: m => m.measured && m.valueScore !== null ? m.valueScore : null,
        reason: m => `性价比 ${m.valueScore}${m.valueFree ? '（免费）' : ''}（第 ${m.valueRank}） · 综合 ${m.composite.toFixed(1)} · 输入 ${formatPrice(m.priceIn)} / 输出 ${formatPrice(m.priceOut)}`,
      },
      {
        key: 'free',
        label: '不花钱，只挑免费的',
        note: '只在带“免费”标签或渠道标免费的模型里按实测综合分排序；没有实测的免费模型单列在下方。',
        freeOnly: true,
        score: m => m.measured ? m.composite : null,
        reason: m => `综合 ${m.composite.toFixed(1)}（第 ${m.rank}） · 免费渠道`,
      },
      {
        key: 'quick',
        label: '日常快问快答',
        note: '输出速度占 55%、综合分占 45%；只推荐速度有实测的模型，适合随手问两句。',
        score: m => {
          if (!m.measured || m.speed === null) return null
          const speedNorm = clampNumber(m.speed / 300, 0, 1) * 100
          return speedNorm * 0.55 + m.composite * 0.45
        },
        reason: m => `${Math.round(m.speed)} tok/s（第 ${m.speedRank}） · 综合 ${m.composite.toFixed(1)}（第 ${m.rank}）`,
      },
    ]

    function entrySupportsImage(entry, metric) {
      if (metric.channelInput && metric.channelInput.mods.includes('image')) return true
      if (metric.orModel && metric.orModel.in.includes('image')) return true
      const desc = lower(entry.model && entry.model.description || '')
      return /vision|image|图片|视觉/.test(desc)
    }

    function recommendModels(entries, scenario, currentKey, view, limit = 4) {
      if (!view || !view.entryMetrics) return { measured: [], estimated: [] }
      const scored = []
      const estimated = []
      for (const entry of entries) {
        const metric = view.entryMetrics.get(entry.key)
        if (!metric || metric.nonChat) continue
        if (scenario.freeOnly && !entry.free) continue
        if (scenario.requireImage && !entrySupportsImage(entry, metric)) continue
        if (metric.measured) {
          const score = scenario.score(metric)
          if (score === null || !Number.isFinite(score)) continue
          scored.push({ entry, metric, score, reason: scenario.reason(metric) })
        } else if (metric.estimated) {
          estimated.push({ entry, metric, score: metric.estimate.value, reason: metric.estimate.reason })
        }
      }
      const channelBonus = (item) => (item.entry.key === currentKey ? 0.6 : 0) + (item.entry.free ? 0.25 : 0)
      scored.sort((a, b) => (b.score - a.score) || (channelBonus(b) - channelBonus(a)))
      const seen = new Set()
      const picked = []
      for (const item of scored) {
        if (seen.has(item.metric.identityKey)) continue
        seen.add(item.metric.identityKey)
        picked.push(item)
        if (picked.length >= limit) break
      }
      estimated.sort((a, b) => b.score - a.score)
      const estSeen = new Set(seen)
      const estPicked = []
      for (const item of estimated) {
        if (estSeen.has(item.metric.identityKey)) continue
        estSeen.add(item.metric.identityKey)
        // Skip estimates that duplicate a model family already recommended by a measured score.
        if (picked.some(p => familyKeyOf(p.entry, resolveGuideKey(p.entry)) === familyKeyOf(item.entry, resolveGuideKey(item.entry))
          && lower(p.entry.model.name).replace(/[^a-z0-9]/g, '') === lower(item.entry.model.name).replace(/[^a-z0-9]/g, ''))) continue
        estPicked.push(item)
        if (estPicked.length >= 3) break
      }
      return { measured: picked, estimated: estPicked }
    }