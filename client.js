/* DSH Model Atlas v1.5.2 — a lightweight, configurable model picker for DSH NEXT. */
window.__ModuleLoader__.load({
  id: '@local/dsh-model-atlas',
  factory(require) {
    const React = require('react')
    const ReactDOM = require('react-dom')
    const h = React.createElement
    const { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } = React

    const MODULE_ID = '@local/dsh-model-atlas'
    const FAV_KEY = 'dsh-model-atlas:favorites:v1'
    const RECENT_KEY = 'dsh-model-atlas:recent:v1'
    const EFFORT_MAP_KEY = 'dsh-model-atlas:efforts:v1'
    const EFFORT_PREF_KEY = 'dsh-model-atlas:effort-pref:v1'
    const SETTINGS_KEY = 'dsh-model-atlas:settings:v2'
    const HIDDEN_KEY = 'dsh-model-atlas:hidden:v1'
    const SOURCE_OVERRIDE_KEY = 'dsh-model-atlas:source-override:v1'
    const MAX_RECENT = 8
    const STAGE_HEIGHT = 96
    const PROBE_ROUTE = '/dsh-model-atlas/probe'

    const SIZE_PRESETS = {
      compact: { width: 620, height: 420 },
      standard: { width: 742, height: 482 },
      wide: { width: 880, height: 560 },
    }

    const DEFAULT_SETTINGS = {
      theme: 'auto',
      size: 'standard',
      density: 'comfortable',
      glass: 'medium',
      animation: 'silky',
      showEffort: true,
      showTeam: true,
      showFavorites: true,
      showRecent: true,
      showTags: true,
      showProbe: true,
      keyboard: true,
      hotkey: true,
      autofocus: true,
      closeOnSelect: true,
      groupBy: 'source',
      askEffort: true,
      confirmSingleEffort: false,
      fxExit: true,
      fxOrigin: true,
      fxSlide: true,
      fxFlip: true,
      fxStagger: true,
      fxDip: true,
      fxGlint: true,
      fxMagnet: true,
      fxPress: true,
      fxMicro: true,
    }

    const ENUM_SETTINGS = {
      theme: ['auto', 'light', 'dark'],
      size: ['compact', 'standard', 'wide'],
      density: ['comfortable', 'compact'],
      glass: ['off', 'light', 'medium', 'strong'],
      animation: ['off', 'snappy', 'bouncy', 'silky'],
      groupBy: ['source', 'vendor'],
    }

    const BOOL_SETTINGS = [
      'showEffort', 'showTeam', 'showFavorites', 'showRecent', 'showTags', 'showProbe',
      'keyboard', 'hotkey', 'autofocus', 'closeOnSelect', 'askEffort', 'confirmSingleEffort',
      'fxExit', 'fxOrigin', 'fxSlide', 'fxFlip', 'fxStagger', 'fxDip', 'fxGlint', 'fxMagnet', 'fxPress', 'fxMicro',
    ]

    /* ---------- v1.3 motion detail switches (individually toggleable + profiles) ---------- */

    const FX_KEYS = ['fxExit', 'fxOrigin', 'fxSlide', 'fxFlip', 'fxStagger', 'fxDip', 'fxGlint', 'fxMagnet', 'fxPress', 'fxMicro']

    const FX_PRESETS = {
      all: { fxExit: true, fxOrigin: true, fxSlide: true, fxFlip: true, fxStagger: true, fxDip: true, fxGlint: true, fxMagnet: true, fxPress: true, fxMicro: true },
      lite: { fxExit: true, fxOrigin: true, fxSlide: true, fxFlip: false, fxStagger: false, fxDip: false, fxGlint: false, fxMagnet: false, fxPress: true, fxMicro: false },
      off: { fxExit: false, fxOrigin: false, fxSlide: false, fxFlip: false, fxStagger: false, fxDip: false, fxGlint: false, fxMagnet: false, fxPress: false, fxMicro: false },
    }

    const FX_PROFILE_OPTIONS = [
      { id: 'all', label: '全部' },
      { id: 'lite', label: '精简' },
      { id: 'custom', label: '自定义' },
      { id: 'off', label: '关闭' },
    ]

    function deriveFxProfile(settings) {
      const s = settings || {}
      if (FX_KEYS.every(k => !!s[k])) return 'all'
      if (FX_KEYS.every(k => !s[k])) return 'off'
      if (FX_KEYS.every(k => !!s[k] === FX_PRESETS.lite[k])) return 'lite'
      return 'custom'
    }

    const THEME_OPTIONS = [
      { id: 'auto', label: '自动' },
      { id: 'light', label: '浅色' },
      { id: 'dark', label: '深色' },
    ]
    const SIZE_OPTIONS = [
      { id: 'compact', label: '紧凑' },
      { id: 'standard', label: '标准' },
      { id: 'wide', label: '宽' },
    ]
    const DENSITY_OPTIONS = [
      { id: 'comfortable', label: '舒适' },
      { id: 'compact', label: '紧凑' },
    ]
    const GLASS_OPTIONS = [
      { id: 'off', label: '关闭', hint: '纯色平面，零额外绘制。' },
      { id: 'light', label: '轻', hint: '细腻渐变 + 极淡磨砂颗粒，几乎不改变原来的干净感。' },
      { id: 'medium', label: '中', hint: '冷灰渐变 + 细噪点磨砂 + 1px 内描边，所有浮层统一质感（推荐）。' },
      { id: 'strong', label: '重', hint: '更深的渐变、更明显的磨砂颗粒与更亮的边界，磨砂感最强。' },
    ]
    const ANIMATION_OPTIONS = [
      { id: 'off', label: '关闭', hint: '瞬间出现，零动画。适合追求绝对速度。' },
      { id: 'snappy', label: '轻快', hint: '约 110ms 的微缩放淡入，干脆利落（Raycast 风格）。' },
      { id: 'bouncy', label: 'Q弹', hint: '约 420ms 的弹性过冲回弹，带一点俏皮（iOS 风格）。' },
      { id: 'silky', label: '丝滑', hint: '约 260ms 的苹果式缓动 + 列表逐行浮现（macOS 菜单风格）。' },
    ]
    const GROUP_BY_OPTIONS = [
      { id: 'source', label: '连接来源' },
      { id: 'vendor', label: '模型厂商' },
    ]

    /* ---------- connection-source classification ----------
       Sources: 免费模型 / WorkBuddy / 渠道账号 / 我的 API.
       Order of ids is also the display order of the big groups in the list. */

    const SOURCE_IDS = ['free', 'workbuddy', 'channel', 'api']
    const SOURCE_LABELS = {
      free: '免费模型',
      workbuddy: 'WorkBuddy',
      channel: '渠道账号',
      api: '我的 API',
    }
    const WORKBUDDY_GROUP_IDS = new Set(['workbuddy', 'workbuddy-global', 'workbuddy-ai', 'workbuddy-intl'])
    const FREE_GROUP_IDS = new Set(['our-free-model', 'our-free-model-region', 'our_free_model', 'opencode-zen-free', 'zen-free', 'opencode-free'])
    const CHANNEL_GROUP_IDS = new Set([
      // OFM channel-pack: OpenCode / LobsterAI / Qoder / TRAE / Cline / Loomy / Raccoon / ZCode / MiniMax / Gemini
      'opencode', 'lobsterai', 'qoder', 'qodercn', 'qoder-cn', 'qoder-team', 'qwenwork', 'qwenwork-enterprise', 'qwenwork-intl',
      'trae', 'trae-cn', 'trae-global', 'trae-ide', 'trae-solo', 'trae-growth',
      'cline', 'loomy', 'raccoon', 'zcode', 'minimax', 'minimaxintl', 'minimax-global', 'minimax-code', 'gemini',
      // OFM extensions / hosted products
      'agy-cli', 'atomcode', 'autoclaw', 'copilot', 'gemini-web', 'grok', 'gumloop', 'joycode', 'kimi-work', 'kiro', 'v0', 'zed',
      'agnes', 'agnes-cn', 'eac', 'eac_models', 'eac-models',
      // legacy account channels
      'codex', 'claude', 'chatgpt', 'openai-codex', 'cursor', 'windsurf',
    ])

    function classifySource(input) {
      const entry = input || {}
      const gid = lower(entry.providerId)
      const gname = lower(entry.providerName)
      const mname = String(entry.modelName === null || entry.modelName === undefined ? '' : entry.modelName)
      const mid = lower(entry.modelId)
      if (WORKBUDDY_GROUP_IDS.has(gid) || /workbuddy/.test(gid) || /workbuddy/.test(gname)) return 'workbuddy'
      const ofmFree = FREE_GROUP_IDS.has(gid) || /^our[-_]free[-_]model/.test(gid)
      if (ofmFree) {
        // EAC co-pay models share the Our Free Model routes but are named "EAC <model>".
        if (/^EAC[\s·:：_-]/.test(mname) || mid.startsWith('eac:') || mid.startsWith('eac-') || /(^|\/)eac_models\//.test(mid)) return 'channel'
        return 'free'
      }
      if (CHANNEL_GROUP_IDS.has(gid)) return 'channel'
      // deepseek-official / deepseek-account / user-configured APIs (e.g. 火山方舟) and any unknown route fall here.
      return 'api'
    }

    /* ---------- storage ---------- */

    function normalizeSettings(raw) {
      const next = { ...DEFAULT_SETTINGS }
      if (raw && typeof raw === 'object') {
        for (const key of Object.keys(ENUM_SETTINGS)) {
          if (ENUM_SETTINGS[key].includes(raw[key])) next[key] = raw[key]
        }
        for (const key of BOOL_SETTINGS) {
          if (typeof raw[key] === 'boolean') next[key] = raw[key]
        }
      }
      return next
    }

    function readJsonStorage(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key)
        return raw === null ? fallback : JSON.parse(raw)
      } catch {
        return fallback
      }
    }

    function writeJsonStorage(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value))
        return true
      } catch {
        return false
      }
    }

    function readStringList(key) {
      const value = readJsonStorage(key, [])
      return Array.isArray(value) ? value.filter(item => typeof item === 'string') : []
    }

    function readObjectStorage(key) {
      const value = readJsonStorage(key, {})
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
    }

    function readSettings() {
      return normalizeSettings(readJsonStorage(SETTINGS_KEY, null))
    }

    /* ---------- text + reasoning effort helpers ---------- */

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
      return String(value === null || value === undefined ? '' : value).toLowerCase()
    }

    /** Coarse reasoning-strength lane shared across providers (ids/localized names differ). */
    function effortBucket(level) {
      const id = lower(level && (level.id !== undefined ? level.id : level))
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
      const findExact = value => (value === undefined || value === null || value === ''
        ? undefined
        : efforts.find(level => String(level.id) === String(value)))
      const findBucket = bucket => (bucket
        ? efforts.find(level => effortBucket(level) === bucket)
        : undefined)
      const saved = effortMap && effortMap[modelKey]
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

    /* ---------- availability probe (host route: zero background polling, on-demand only) ---------- */

    const PROBE_TTL_MS = {
      available: 10 * 60 * 1000,
      rate_limited: 3 * 60 * 1000,
      busy: 3 * 60 * 1000,
      timeout: 3 * 60 * 1000,
      unavailable: 5 * 60 * 1000,
      auth: 10 * 60 * 1000,
      unsupported: 10 * 60 * 1000,
    }

    const PROBE_LABELS = {
      available: '可用',
      rate_limited: '限流中',
      busy: '繁忙',
      timeout: '超时',
      unavailable: '不可用',
      auth: '凭据不可用',
      unsupported: '不支持探测',
    }

    const PROBE_TONES = {
      available: 'ok',
      rate_limited: 'warn',
      busy: 'warn',
      timeout: 'bad',
      unavailable: 'bad',
      auth: 'bad',
      unsupported: 'idle',
    }

    function effectiveProbeState(record, now) {
      if (!record || typeof record.state !== 'string') return 'unknown'
      const at = Number(record.at) || 0
      if (at <= 0) return 'unknown'
      const expiresAt = Number.isFinite(record.expiresAt)
        ? record.expiresAt
        : at + (PROBE_TTL_MS[record.state] || PROBE_TTL_MS.unavailable)
      const stamp = now === undefined ? Date.now() : now
      if (stamp >= expiresAt) return 'expired'
      return record.state
    }

    function probeSummary(state, record) {
      if (state === 'probing') return { state, tone: 'probing', label: '探测中', detail: '正在探测…' }
      if (state === 'unknown') return { state, tone: 'idle', label: '未探测', detail: '尚未检测 · 点「探测」查看当前可用性' }
      if (state === 'expired') return { state, tone: 'idle', label: '已过期', detail: '上次结果已过期 · 点「探测」重新检测' }
      const label = PROBE_LABELS[state] || state
      const bits = [label]
      if (record && Number.isFinite(record.latencyMs)) bits.push(`响应 ${record.latencyMs} ms`)
      if (record && record.source === 'account') bits.push('账号池预检')
      if (record && record.detail) bits.push(String(record.detail))
      return { state, tone: PROBE_TONES[state] || 'idle', label, detail: bits.join(' · ') }
    }

    async function fetchJsonWithTimeout(url, options, timeoutMs) {
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), timeoutMs || 8000)
      try {
        const res = await fetch(url, { ...(options || {}), signal: ctrl.signal })
        let json = null
        try { json = await res.json() } catch { json = null }
        return { ok: res.ok, status: res.status, json }
      } finally {
        clearTimeout(timer)
      }
    }

    function fetchProbeHealth(jobId) {
      const url = PROBE_ROUTE + (jobId ? `?job=${encodeURIComponent(jobId)}` : '')
      return fetchJsonWithTimeout(url, { headers: { accept: 'application/json' } }, 8000)
        .then(r => r.json)
        .catch(() => null)
    }

    function postProbe(body) {
      return fetchJsonWithTimeout(PROBE_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      }, 12000)
        .then(r => r.json || { ok: false, error: `HTTP ${r.status}` })
        .catch(err => ({ ok: false, error: err && err.message ? err.message : String(err) }))
    }

    /* ---------- icons ---------- */

    const ICON_PATHS = {
      search: [['circle', { cx: 11, cy: 11, r: 7 }], ['path', { d: 'M16.5 16.5 21 21' }]],
      sliders: [
        ['path', { d: 'M4 7h9' }], ['path', { d: 'M17 7h3' }], ['circle', { cx: 15, cy: 7, r: 2 }],
        ['path', { d: 'M4 17h3' }], ['path', { d: 'M11 17h9' }], ['circle', { cx: 9, cy: 17, r: 2 }],
      ],
      star: [['path', { d: 'M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z' }]],
      check: [['path', { d: 'M5 12.5l4.2 4.2L19 7' }]],
      chevron: [['path', { d: 'M6 9l6 6 6-6' }]],
      close: [['path', { d: 'M6 6l12 12' }], ['path', { d: 'M18 6L6 18' }]],
      more: [
        ['circle', { cx: 5, cy: 12, r: 1.5, fill: 'currentColor', stroke: 'none' }],
        ['circle', { cx: 12, cy: 12, r: 1.5, fill: 'currentColor', stroke: 'none' }],
        ['circle', { cx: 19, cy: 12, r: 1.5, fill: 'currentColor', stroke: 'none' }],
      ],
      back: [['path', { d: 'M14.5 6L8.5 12l6 6' }]],
      pulse: [['path', { d: 'M2.5 12h4l2.5-8 4.5 16 2.5-8h5.5' }]],
      team: [
        ['circle', { cx: 9, cy: 8.2, r: 3.2 }],
        ['path', { d: 'M3 20c.4-3.4 2.9-5.4 6-5.4s5.6 2 6 5.4' }],
        ['circle', { cx: 17, cy: 9.4, r: 2.4 }],
        ['path', { d: 'M16.6 14.8c2.2.4 3.9 2 4.4 4.4' }],
      ],
      copy: [
        ['rect', { x: 9, y: 9, width: 11, height: 11, rx: 2.5 }],
        ['path', { d: 'M5 15V6.5A2.5 2.5 0 0 1 7.5 4H16' }],
      ],
      hide: [
        ['path', { d: 'M3 3l18 18' }],
        ['path', { d: 'M10.6 5.2A10.6 10.6 0 0 1 12 5c5 0 8.5 4.4 9.5 7-.4 1-1.3 2.5-2.6 3.9' }],
        ['path', { d: 'M6.4 6.9C4.6 8.2 3.2 10.1 2.5 12c1 2.6 4.5 7 9.5 7 1.7 0 3.2-.5 4.5-1.2' }],
        ['circle', { cx: 12, cy: 12, r: 2.6 }],
      ],
      folder: [['path', { d: 'M3.5 7.5A2.5 2.5 0 0 1 6 5h3.2l2 2.4H18a2.5 2.5 0 0 1 2.5 2.5v6.6A2.5 2.5 0 0 1 18 19H6a2.5 2.5 0 0 1-2.5-2.5z' }]],
      tag: [
        ['path', { d: 'M20.2 13.1 13 20.3a1.8 1.8 0 0 1-2.6 0L4 13.9V5a1 1 0 0 1 1-1h8.9l6.3 6.3a2 2 0 0 1 0 2.8z' }],
        ['circle', { cx: 8.6, cy: 8.6, r: 1.35 }],
      ],
    }

    function Icon({ name, size = 16, className, style }) {
      const parts = ICON_PATHS[name] || []
      return h('svg', {
        className: 'ma-icon' + (className ? ' ' + className : ''),
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.9,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        focusable: 'false',
        style,
      }, parts.map((part, index) => h(part[0], { key: index, ...part[1] })))
    }

    /* ---------- small primitives ---------- */

    const BRAND_COLORS = ['#5b8def', '#8b5cf6', '#0ea5e9', '#14b8a6', '#f59e0b', '#ef4444', '#ec4899', '#6366f1', '#22c55e', '#f97316']

    function brandColor(id) {
      let hash = 0
      const s = String(id || '')
      for (let i = 0; i < s.length; i += 1) hash = (hash * 31 + s.charCodeAt(i)) >>> 0
      return BRAND_COLORS[hash % BRAND_COLORS.length]
    }

    /* BrandMark lives in pieces-v2/brand.js (model-vendor icon with colored-initial fallback). */

    function Spinner({ size = 14, className }) {
      return h('span', {
        className: 'ma-spinner' + (className ? ' ' + className : ''),
        style: { width: size, height: size },
        'aria-hidden': true,
      })
    }

    function Segmented({ value, options, onChange, ariaLabel, disabled, slide }) {
      const segRef = useIndicatorGroup(value, slide !== false)
      return h('div', { ref: segRef, className: 'ma-seg', role: 'group', 'aria-label': ariaLabel },
        h('span', { className: 'ma-indicator', 'aria-hidden': true }),
        options.map(opt => h('button', {
          key: opt.id,
          type: 'button',
          className: 'ma-seg-btn' + (opt.id === value ? ' is-active' : ''),
          'aria-pressed': opt.id === value,
          'data-ma-slide': opt.id === value ? '1' : undefined,
          disabled: !!disabled,
          onClick: () => { if (opt.id !== value) onChange(opt.id) },
        }, opt.label)))
    }

    function Toggle({ checked, onChange, label }) {
      return h('button', {
        type: 'button',
        role: 'switch',
        'aria-checked': !!checked,
        'aria-label': label,
        className: 'ma-switch' + (checked ? ' is-on' : ''),
        onClick: () => onChange(!checked),
      }, h('span', { className: 'ma-switch-thumb' }))
    }

    /* ---------- motion helpers (v1.3) ---------- */

    // Exit durations (ms) per animation preset. `off` exits instantly.
    const EXIT_MS = { off: 0, snappy: 100, bouncy: 180, silky: 150 }

    function exitMsFor(animation) {
      return EXIT_MS[animation] === undefined ? EXIT_MS.silky : EXIT_MS[animation]
    }

    // Keep a node mounted long enough to play its exit animation.
    // Returns [mounted, closing]. Re-opening mid-exit cancels the timer and restores the node.
    function usePresence(shown, exitMs) {
      const [mounted, setMounted] = useState(!!shown)
      const [closing, setClosing] = useState(false)
      const timerRef = useRef(0)
      useLayoutEffect(() => {
        if (shown) {
          window.clearTimeout(timerRef.current)
          timerRef.current = 0
          setMounted(true)
          setClosing(false)
          return undefined
        }
        if (!mounted) return undefined
        const ms = Math.max(0, Number(exitMs) || 0)
        if (ms <= 0) {
          setMounted(false)
          setClosing(false)
          return undefined
        }
        setClosing(true)
        timerRef.current = window.setTimeout(() => {
          timerRef.current = 0
          setMounted(false)
          setClosing(false)
        }, ms)
        return () => window.clearTimeout(timerRef.current)
      }, [shown, exitMs])
      useEffect(() => () => window.clearTimeout(timerRef.current), [])
      return [mounted, closing]
    }

    // Track whether the last interaction came from the keyboard (indicator jumps instantly, no slide).
    let MA_LAST_INPUT_KBD = false
    if (typeof window !== 'undefined' && !window.__maInputTrackBound) {
      window.__maInputTrackBound = true
      window.addEventListener('keydown', (event) => {
        if (!event.metaKey && !event.ctrlKey && !event.altKey) MA_LAST_INPUT_KBD = true
      }, true)
      window.addEventListener('pointerdown', () => { MA_LAST_INPUT_KBD = false }, true)
    }

    // Measure the active `[data-ma-slide="1"]` child and feed its box to the sliding .ma-indicator.
    // First placement is instant; later moves animate unless driven by the keyboard or resize.
    function useIndicatorGroup(activeKey, enabled) {
      const on = enabled !== false
      const nodeRef = useRef(null)
      const [node, setNode] = useState(null)
      const ref = useCallback((el) => {
        nodeRef.current = el
        setNode(el)
      }, [])
      const place = useCallback((animate) => {
        const c = nodeRef.current
        if (!c) return
        const btn = c.querySelector('[data-ma-slide="1"]')
        if (!btn || !btn.offsetWidth) return
        c.style.setProperty('--ma-ind-x', btn.offsetLeft + 'px')
        c.style.setProperty('--ma-ind-y', btn.offsetTop + 'px')
        c.style.setProperty('--ma-ind-w', btn.offsetWidth + 'px')
        c.style.setProperty('--ma-ind-h', btn.offsetHeight + 'px')
        if (!animate || MA_LAST_INPUT_KBD) c.style.setProperty('--ma-ind-d', '0ms')
        else c.style.removeProperty('--ma-ind-d')
      }, [])
      useLayoutEffect(() => {
        const c = nodeRef.current
        if (!c) return
        if (!on) {
          c.removeAttribute('data-ma-ind-ready')
          c.style.removeProperty('--ma-ind-x')
          c.style.removeProperty('--ma-ind-y')
          c.style.removeProperty('--ma-ind-w')
          c.style.removeProperty('--ma-ind-h')
          c.style.removeProperty('--ma-ind-d')
          return
        }
        const first = !c.hasAttribute('data-ma-ind-ready')
        place(!first)
        c.setAttribute('data-ma-ind-ready', '1')
      }, [activeKey, node, place, on])
      useEffect(() => {
        if (!node || !on) return undefined
        let raf = 0
        const onResize = () => {
          if (raf) return
          raf = window.requestAnimationFrame(() => { raf = 0; place(false) })
        }
        window.addEventListener('resize', onResize)
        return () => {
          if (raf) window.cancelAnimationFrame(raf)
          window.removeEventListener('resize', onResize)
        }
      }, [node, place, on])
      return ref
    }

/* ---------- brand icons + model-vendor detection (restored from v0.10.0) ---------- */

/* Vendor/platform labels, vendor regex rules, inlined brand SVG data-URIs and aliases.
   BrandMark now resolves the icon from the MODEL's own vendor first, then the provider. */
    const PLATFORM_LABELS = {
      deepseek: 'DeepSeek',
      'deepseek-official': 'DeepSeek API',
      'deepseek-account': 'DeepSeek 账号',
      openai: 'OpenAI',
      anthropic: 'Anthropic',
      claude: 'Anthropic',
      google: 'Google',
      gemini: 'Google Gemini',
      moonshot: 'Kimi',
      kimi: 'Kimi',
      zhipu: '智谱 GLM',
      zai: 'Z.AI',
      'zai-org': 'Z.AI',
      alibaba: '阿里通义',
      alibaba_cloud: '阿里通义',
      qwen: 'Qwen',
      dashscope: '阿里通义',
      bytedance: '火山引擎',
      doubao: '豆包',
      ark: '火山方舟',
      minimax: 'MiniMax',
      minimaxintl: 'MiniMax',
      stepfun: '阶跃星辰',
      nvidia: 'NVIDIA',
      meta: 'Meta',
      mistral: 'Mistral',
      xai: 'xAI',
      grok: 'xAI',
      groq: 'Groq',
      openrouter: 'OpenRouter',
      siliconflow: '硅基流动',
      trae: 'Trae',
      qoder: 'Qoder',
      qodercn: 'Qoder CN',
      lobsterai: 'LobsterAI',
      cline: 'Cline',
      loomy: 'Loomy',
      raccoon: 'Raccoon',
      zcode: 'ZCode',
      eac: 'EAC',
      eac_models: 'EAC',
      kilo: 'Kilo',
      ofm_local: '本地模型',
      our_free_model: 'Our Free Model',
      'our-free-model': 'Our Free Model',
    }

    const VENDOR_RULES = [
      ['deepseek', 'DeepSeek', '#4D6BFE', /deepseek/],
      ['openai', 'OpenAI', '#10A37F', /(^|[^a-z])(gpt|o[1-9]|chatgpt|openai)/],
      ['anthropic', 'Anthropic', '#D97757', /claude|anthropic/],
      ['google', 'Google', '#4285F4', /gemini|google|gemma/],
      ['kimi', 'Kimi', '#111111', /kimi|moonshot/],
      ['zhipu', '智谱', '#2F6BFF', /glm|zhipu|zai/],
      ['qwen', 'Qwen', '#615CED', /qwen|qwq|qwen3|alibaba|dashscope/],
      ['doubao', '豆包', '#3B7CFF', /doubao|seed-|bytedance|volc|ark/],
      ['minimax', 'MiniMax', '#FF6B35', /minimax|abab/],
      ['stepfun', '阶跃', '#00A67E', /step[-_ ]?fun|step-\d|stepfun/],
      ['nvidia', 'NVIDIA', '#76B900', /nemotron|nvidia/],
      ['meta', 'Meta', '#0082FB', /llama|meta/],
      ['mistral', 'Mistral', '#FF7000', /mistral|mixtral/],
      ['xai', 'xAI', '#111111', /grok|xai/],
      ['groq', 'Groq', '#F55036', /groq/],
      ['longcat', 'LongCat', '#7C5CFF', /longcat/],
      ['mimo', 'MiMo', '#FF8A00', /mimo|xiaomi/],
      ['muse', 'Muse', '#8B5CF6', /muse/],
      ['flint', 'Flint', '#14B8A6', /flint/],
      ['hy', '混元', '#0EA5E9', /hunyuan|hy\d|hy-/],
      ['yi', '零一万物', '#6366F1', /(^|[-_])yi[-_ ]|01\.ai/],
    ]

    const BRAND_ICONS = {
    deepseek: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkRlZXBTZWVrPC90aXRsZT48cGF0aCBkPSJNMjMuNzQ4IDQuNDgyYy0uMjU0LS4xMjQtLjM2NC4xMTMtLjUxMi4yMzQtLjA1MS4wMzktLjA5NC4wOS0uMTM3LjEzNi0uMzcyLjM5Ny0uODA2LjY1Ny0xLjM3My42MjYtLjgyOS0uMDQ2LTEuNTM3LjIxNC0yLjE2My44NDgtLjEzMy0uNzgyLS41NzUtMS4yNDgtMS4yNDctMS41NDgtLjM1Mi0uMTU2LS43MDgtLjMxMS0uOTU1LS42NS0uMTcyLS4yNDEtLjIxOS0uNTEtLjMwNS0uNzc0LS4wNTUtLjE2LS4xMS0uMzIzLS4yOTMtLjM1LS4yLS4wMzEtLjI3OC4xMzYtLjM1Ni4yNzYtLjMxMy41NzItLjQzNCAxLjIwMi0uNDIyIDEuODQuMDI3IDEuNDM2LjYzMyAyLjU4IDEuODM4IDMuMzkzLjEzNy4wOTMuMTcyLjE4Ny4xMjkuMzIzLS4wODIuMjgtLjE4LjU1Mi0uMjY2LjgzMy0uMDU1LjE3OS0uMTM3LjIxNy0uMzI5LjE0YTUuNTI2IDUuNTI2IDAgMDEtMS43MzYtMS4xOGMtLjg1Ny0uODI4LTEuNjMxLTEuNzQyLTIuNTk3LTIuNDU4YTExLjM2NSAxMS4zNjUgMCAwMC0uNjg5LS40NzFjLS45ODUtLjk1Ny4xMy0xLjc0My4zODgtMS44MzYuMjctLjA5OC4wOTMtLjQzMi0uNzc5LS40MjgtLjg3Mi4wMDQtMS42Ny4yOTUtMi42ODcuNjg0YTMuMDU1IDMuMDU1IDAgMDEtLjQ2NS4xMzcgOS41OTcgOS41OTcgMCAwMC0yLjg4My0uMTAyYy0xLjg4NS4yMS0zLjM5IDEuMTAyLTQuNDk3IDIuNjIzQy4wODIgOC42MDYtLjIzMSAxMC42ODQuMTUyIDEyLjg1Yy40MDMgMi4yODQgMS41NjkgNC4xNzUgMy4zNiA1LjY1MyAxLjg1OCAxLjUzMyAzLjk5NyAyLjI4NCA2LjQzOCAyLjE0IDEuNDgyLS4wODUgMy4xMzMtLjI4NCA0Ljk5NC0xLjg2LjQ3LjIzNC45NjIuMzI3IDEuNzguMzk3LjYzLjA1OSAxLjIzNi0uMDMgMS43MDUtLjEyOC43MzUtLjE1Ni42ODQtLjgzNy40MTktLjk2MS0yLjE1NS0xLjAwNC0xLjY4Mi0uNTk1LTIuMTEzLS45MjYgMS4wOTYtMS4yOTYgMi43NDYtMi42NDIgMy4zOTItNy4wMDMuMDUtLjM0Ny4wMDctLjU2NSAwLS44NDUtLjAwNC0uMTcuMDM1LS4yMzcuMjMtLjI1NmE0LjE3MyA0LjE3MyAwIDAwMS41NDUtLjQ3NWMxLjM5Ni0uNzYzIDEuOTYtMi4wMTUgMi4wOTMtMy41MTcuMDItLjIzLS4wMDQtLjQ2Ny0uMjQ3LS41ODh6TTExLjU4MSAxOGMtMi4wODktMS42NDItMy4xMDItMi4xODMtMy41Mi0yLjE2LS4zOTIuMDI0LS4zMjEuNDcxLS4yMzUuNzYzLjA5LjI4OC4yMDcuNDg2LjM3MS43MzkuMTE0LjE2Ny4xOTIuNDE2LS4xMTMuNjAzLS42NzMuNDE2LTEuODQyLS4xNC0xLjg5Ny0uMTY3LTEuMzYxLS44MDItMi41LTEuODYtMy4zMDEtMy4zMDctLjc3NC0xLjM5My0xLjIyNC0yLjg4Ny0xLjI5OC00LjQ4Mi0uMDItLjM4Ni4wOTMtLjUyMi40NzctLjU5MmE0LjY5NiA0LjY5NiAwIDAxMS41MjktLjAzOWMyLjEzMi4zMTIgMy45NDYgMS4yNjUgNS40NjggMi43NzQuODY4Ljg2IDEuNTI1IDEuODg3IDIuMjAyIDIuODkxLjcyIDEuMDY2IDEuNDk0IDIuMDgyIDIuNDggMi45MTQuMzQ4LjI5Mi42MjUuNTE0Ljg5MS42NzctLjgwMi4wOS0yLjE0LjExLTMuMDU0LS42MTR6bTEtNi40NGEuMzA2LjMwNiAwIDAxLjQxNS0uMjg3LjMwMi4zMDIgMCAwMS4yLjI4OC4zMDYuMzA2IDAgMDEtLjMxLjMwNy4zMDMuMzAzIDAgMDEtLjMwNC0uMzA4em0zLjExIDEuNTk2Yy0uMi4wODEtLjM5OS4xNTEtLjU5LjE2YTEuMjQ1IDEuMjQ1IDAgMDEtLjc5OC0uMjU0Yy0uMjc0LS4yMy0uNDctLjM1OC0uNTUyLS43NThhMS43MyAxLjczIDAgMDEuMDE2LS41ODhjLjA3LS4zMjctLjAwOC0uNTM3LS4yMzktLjcyNy0uMTg3LS4xNTYtLjQyNi0uMTk5LS42ODgtLjE5OWEuNTU5LjU1OSAwIDAxLS4yNTQtLjA3OGMtLjExLS4wNTQtLjItLjE5LS4xMTQtLjM1OC4wMjgtLjA1NC4xNi0uMTg2LjE5Mi0uMjEuMzU2LS4yMDIuNzY3LS4xMzYgMS4xNDYuMDE2LjM1Mi4xNDQuNjE4LjQwOCAxLjAwMS43ODIuMzkxLjQ1MS40NjIuNTc2LjY4NS45MTQuMTc2LjI2NS4zMzYuNTM3LjQ0NS44NDguMDY3LjE5NS0uMDE5LjM1NC0uMjUuNDUyeiIgZmlsbD0iIzRENkJGRSI+PC9wYXRoPjwvc3ZnPg==',
    zhipu: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlpoaXB1PC90aXRsZT48cGF0aCBkPSJNMTEuOTkxIDIzLjUwM2EuMjQuMjQgMCAwMC0uMjQ0LjI0OC4yNC4yNCAwIDAwLjI0NC4yNDkuMjQuMjQgMCAwMC4yNDUtLjI0OS4yNC4yNCAwIDAwLS4yMi0uMjQ3bC0uMDI1LS4wMDF6TTkuNjcxIDUuMzY1YTEuNjk3IDEuNjk3IDAgMDExLjA5OSAyLjEzMmwtLjA3MS4xNzItLjAxNi4wNC0uMDE4LjA1NGMtLjA3LjE2LS4xMDQuMzItLjEwNC40OTgtLjAzNS43MS40NyAxLjI3OSAxLjE4NiAxLjMxNGguMzY2YzEuMzA5LjA1MyAyLjMzOCAxLjE3MyAyLjI4NiAyLjUyMy0uMDUyIDEuMzMyLTEuMTUyIDIuMzgtMi40NzggMi4zMjdoLS4xNzRjLS43MTUuMDE4LTEuMjc0LjY0LTEuMjM5IDEuMzY4IDAgLjEyNC4wMTguMjMuMDUzLjMzNy4yMDkuMzczLjU0LjY1OC45Ni44Ljc1LjIzIDEuNTE3LS4xMjUgMS45LS43ODJsLjAxOC0uMDM1Yy40MDItLjY0IDEuMTctLjk2IDEuOTItLjcxMS44NTQuMjg0IDEuMzc4IDEuMjI2IDEuMDk5IDIuMTY3YTEuNjYxIDEuNjYxIDAgMDEtMi4wNzcgMS4xMDIgMS43MTEgMS43MTEgMCAwMS0uOTA3LS43MTFsLS4wMTctLjAzNWMtLjItLjMyMy0uNDYzLS41OC0uODUxLS43MTFsLS4wNTYtLjAxOGExLjY0NiAxLjY0NiAwIDAwLTEuOTU0Ljc0NiAxLjY2IDEuNjYgMCAwMS0xLjA2NS43NjQgMS42NzcgMS42NzcgMCAwMS0xLjk4OS0xLjI3OWMtLjIwOS0uOTA2LjMzMi0xLjgzIDEuMjU3LTIuMDQzYTEuNTEgMS41MSAwIDAxLjI5Ni0uMDM1aC4wMThjLjY4LS4wNzEgMS4xNTEtLjYyMiAxLjExNi0xLjMzM2ExLjMwNyAxLjMwNyAwIDAwLS4yMjctLjY5MyAyLjUxNSAyLjUxNSAwIDAxLS4zNjYtMS40MDMgMi4zOSAyLjM5IDAgMDEuMzY2LTEuMjA4Yy4xNC0uMTk1LjIxLS40NDQuMjI3LS42OTMuMDE4LS43MS0uNTA2LTEuMjYxLTEuMTg2LTEuMzMybC0uMDctLjAxOGExLjQzIDEuNDMgMCAwMS0uMjk5LS4wN2wtLjA1LS4wMTlhMS43IDEuNyAwIDAxLTEuMDQ3LTIuMTE0IDEuNjggMS42OCAwIDAxMi4wOTQtMS4xMDF6bS01LjU3NSAxMC4xMWMuMjYtLjI2NC42MzktLjM2Ny45OTQtLjI3LjM1NS4wOTYuNjMzLjM3OS43MjguNzQuMDk1LjM2Mi0uMDA3Ljc0OC0uMjY3IDEuMDEzLS40MDIuNDEtMS4wNTMuNDEtMS40NTUgMGExLjA2MiAxLjA2MiAwIDAxMC0xLjQ4MnptMTQuODQ1LS4yOTRjLjM1OS0uMDkuNzM4LjAyNC45OTIuMjk3LjI1NC4yNzQuMzQ0LjY2NS4yMzcgMS4wMjUtLjEwNy4zNi0uMzk2LjYzNC0uNzU2LjcxOC0uNTUxLjEyOC0xLjEtLjIyLTEuMjMtLjc4MWExLjA1IDEuMDUgMCAwMS43NTctMS4yNnptLS4wNjQtNC4zOWMuMzE0LjMyLjQ5Ljc1My40OSAxLjIwNiAwIC40NTItLjE3Ni44ODYtLjQ5IDEuMjA2LS4zMTUuMzItLjc0LjUtMS4xODUuNS0uNDQ0IDAtLjg3LS4xOC0xLjE4NC0uNWExLjcyNyAxLjcyNyAwIDAxMC0yLjQxMiAxLjY1NCAxLjY1NCAwIDAxMi4zNjkgMHptLTExLjI0My4xNjNjLjM2NC40ODQuNDQ3IDEuMTI4LjIxOCAxLjY5MWExLjY2NSAxLjY2NSAwIDAxLTIuMTg4LjkyM2MtLjg1NS0uMzYtMS4yNi0xLjM1OC0uOTA3LTIuMjI4YTEuNjggMS42OCAwIDAxMS4zMy0xLjAzOGMuNTkzLS4wOCAxLjE4My4xNjkgMS41NDcuNjUyem0xMS41NDUtNC4yMjFjLjM2OCAwIC43MDguMi44OTIuNTI0LjE4NC4zMjQuMTg0LjcyNCAwIDEuMDQ4YTEuMDI2IDEuMDI2IDAgMDEtLjg5Mi41MjRjLS41NjggMC0xLjAzLS40Ny0xLjAzLTEuMDQ4IDAtLjU3OS40NjItMS4wNDggMS4wMy0xLjA0OHptLTE0LjM1OCAwYy4zNjggMCAuNzA3LjIuODkxLjUyNC4xODQuMzI0LjE4NC43MjQgMCAxLjA0OGExLjAyNiAxLjAyNiAwIDAxLS44OTEuNTI0Yy0uNTY5IDAtMS4wMy0uNDctMS4wMy0xLjA0OCAwLS41NzkuNDYxLTEuMDQ4IDEuMDMtMS4wNDh6bTEwLjAzMS0xLjQ3NWMuOTI1IDAgMS42NzUuNzY0IDEuNjc1IDEuNzA2cy0uNzUgMS43MDUtMS42NzUgMS43MDUtMS42NzQtLjc2My0xLjY3NC0xLjcwNWMwLS45NDIuNzUtMS43MDYgMS42NzQtMS43MDZ6bS0yLjYyNi0uNjg0Yy4zNjItLjA4Mi42NTMtLjM1Ni43NjEtLjcxOGExLjA2MiAxLjA2MiAwIDAwLS4yMzgtMS4wMjggMS4wMTcgMS4wMTcgMCAwMC0uOTk2LS4yOTRjLS41NDcuMTQtLjg4MS43LS43NTIgMS4yNTcuMTMuNTU4LjY3NS45MDcgMS4yMjUuNzgzem0wIDE2Ljg3NmMuMzU5LS4wODcuNjQ0LS4zNi43NS0uNzJhMS4wNjIgMS4wNjIgMCAwMC0uMjM3LTEuMDE5IDEuMDE4IDEuMDE4IDAgMDAtLjk4NS0uMzAxIDEuMDM3IDEuMDM3IDAgMDAtLjc2Mi43MTdjLS4xMDguMzYxLS4wMTcuNzU0LjIzOSAxLjAyOC4yNDUuMjYzLjYwNi4zNzcuOTUzLjMwNWwuMDQzLS4wMXpNMTcuMTkgMy41YS42MzEuNjMxIDAgMDAuNjI4LS42NGMwLS4zNTUtLjI3OS0uNjQtLjYyOC0uNjRhLjYzMS42MzEgMCAwMC0uNjI4LjY0YzAgLjM1NS4yOC42NC42MjguNjR6bS0xMC4zOCAwYS42MzEuNjMxIDAgMDAuNjI4LS42NGMwLS4zNTUtLjI4LS42NC0uNjI4LS42NGEuNjMxLjYzMSAwIDAwLS42MjguNjRjMCAuMzU1LjI3OS42NC42MjguNjR6bS01LjE4MiA3Ljg1MmEuNjMxLjYzMSAwIDAwLS42MjguNjRjMCAuMzU0LjI4LjYzOS42MjguNjM5YS42My42MyAwIDAwLjYyNy0uNjA2bC4wMDEtLjAzNGEuNjIuNjIgMCAwMC0uNjI4LS42NHptNS4xODIgOS4xM2EuNjMxLjYzMSAwIDAwLS42MjguNjRjMCAuMzU1LjI3OS42NC42MjguNjRhLjYzMS42MzEgMCAwMC42MjgtLjY0YzAtLjM1NS0uMjgtLjY0LS42MjgtLjY0em0xMC4zOC4wMThhLjYzMS42MzEgMCAwMC0uNjI4LjY0YzAgLjM1NS4yOC42NC42MjguNjRhLjYzMS42MzEgMCAwMC42MjgtLjY0YzAtLjM1NS0uMjc5LS42NC0uNjI4LS42NHptNS4xODItOS4xNDhhLjYzMS42MzEgMCAwMC0uNjI4LjY0YzAgLjM1NC4yNzkuNjM5LjYyOC42MzlhLjYzMS42MzEgMCAwMC42MjgtLjY0YzAtLjM1NS0uMjgtLjY0LS42MjgtLjY0em0tLjM4NC00Ljk5MmEuMjQuMjQgMCAwMC4yNDQtLjI0OS4yNC4yNCAwIDAwLS4yNDQtLjI0OS4yNC4yNCAwIDAwLS4yNDQuMjQ5YzAgLjE0Mi4xMjIuMjQ5LjI0NC4yNDl6TTExLjk5MS40OTdhLjI0LjI0IDAgMDAuMjQ1LS4yNDhBLjI0LjI0IDAgMDAxMS45OSAwYS4yNC4yNCAwIDAwLS4yNDQuMjQ5YzAgLjEzMy4xMDguMjM2LjIyMy4yNDdsLjAyMS4wMDF6TTIuMDExIDYuMzZhLjI0LjI0IDAgMDAuMjQ1LS4yNDkuMjQuMjQgMCAwMC0uMjQ0LS4yNDkuMjQuMjQgMCAwMC0uMjQ0LjI0OS4yNC4yNCAwIDAwLjI0NC4yNDl6bTAgMTEuMjYzYS4yNC4yNCAwIDAwLS4yNDMuMjQ4LjI0LjI0IDAgMDAuMjQ0LjI0OS4yNC4yNCAwIDAwLjI0NC0uMjQ5LjI1Mi4yNTIgMCAwMC0uMjQ0LS4yNDh6bTE5Ljk5NS0uMDE4YS4yNC4yNCAwIDAwLS4yNDUuMjQ4LjI0LjI0IDAgMDAuMjQ1LjI1LjI0LjI0IDAgMDAuMjQ0LS4yNS4yNTIuMjUyIDAgMDAtLjI0NC0uMjQ4eiIgZmlsbD0iIzM4NTlGRiIgZmlsbC1ydWxlPSJub256ZXJvIj48L3BhdGg+PC9zdmc+',
    kimi: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPktpbWk8L3RpdGxlPjxwYXRoIGQ9Ik0yMS44NDYgMGExLjkyMyAxLjkyMyAwIDExMCAzLjg0NkgyMC4xNWEuMjI2LjIyNiAwIDAxLS4yMjctLjIyNlYxLjkyM0MxOS45MjMuODYxIDIwLjc4NCAwIDIxLjg0NiAweiIgZmlsbD0iIzE3ODNGRiI+PC9wYXRoPjxwYXRoIGQ9Ik0xMS4wNjUgMTEuMTk5bDcuMjU3LTcuMmMuMTM3LS4xMzYuMDYtLjQxLS4xMTYtLjQxSDE0LjNhLjE2NC4xNjQgMCAwMC0uMTE3LjA1MWwtNy44MiA3Ljc1NmMtLjEyMi4xMi0uMzAyLjAxMy0uMzAyLS4xNzlWMy44MmMwLS4xMjctLjA4My0uMjMtLjE4NS0uMjNIMy4xODZjLS4xMDMgMC0uMTg2LjEwMy0uMTg2LjIzVjE5Ljc3YzAgLjEyOC4wODMuMjMuMTg2LjIzaDIuNjljLjEwMyAwIC4xODYtLjEwMi4xODYtLjIzdi0zLjI1YzAtLjA2OS4wMjUtLjEzNS4wNjktLjE3OGwyLjQyNC0yLjQwNmEuMTU4LjE1OCAwIDAxLjIwNS0uMDIzbDYuNDg0IDQuNzcyYTcuNjc3IDcuNjc3IDAgMDAzLjQ1MyAxLjI4M2MuMTA4LjAxMi4yLS4wOTUuMi0uMjN2LTMuMDZjMC0uMTE3LS4wNy0uMjEyLS4xNjQtLjIyN2E1LjAyOCA1LjAyOCAwIDAxLTIuMDI3LS44MDdsLTUuNjEzLTQuMDY0Yy0uMTE3LS4wNzgtLjEzMi0uMjc5LS4wMjgtLjM4MXoiIGZpbGw9ImN1cnJlbnRDb2xvciI+PC9wYXRoPjwvc3ZnPg==',
    qwen: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlF3ZW48L3RpdGxlPjxwYXRoIGQ9Ik0xOS43MTMgMi44MjVoLTUuOTA3YzAtLjI1MS0uMDY2LS41MDMtLjE5Ni0uNzI4TDEyLjgxOS43MjhBMS40NiAxLjQ2IDAgMCAwIDExLjU1OSAwaC0xLjU4Yy0uNTIgMC0xIC4yNzUtMS4yNi43MjhsLTIuNDIgNC4xOWExLjQ1IDEuNDUgMCAwIDAgMCAxLjQ1M2wuNzkxIDEuMzdjLjI2LjQ0OC43NC43MjcgMS4yNi43MjdoMTEuMzZjLjUyIDAgMS0uMjc1IDEuMjYtLjcyOGwuNzktMS4zN2ExLjQ1IDEuNDUgMCAwIDAgMC0xLjQ1MWwtLjc5LTEuMzdhMS40NiAxLjQ2IDAgMCAwLTEuMjYtLjcyOHpNLjE5NSA5LjkwNWwyLjk1MSA1LjExNWExLjQ2IDEuNDYgMCAwIDAtLjUzMS41MzFsLS43OTEgMS4zN2ExLjQ1IDEuNDUgMCAwIDAgMCAxLjQ1MmwuNzkgMS4zN2MuMjYuNDQ4Ljc0LjcyNyAxLjI2LjcyN2g0Ljg0Yy41MiAwIDEtLjI3NSAxLjI2LS43MjhsLjc5LTEuMzdhMS40NSAxLjQ1IDAgMCAwIDAtMS40NTFMNS4wODYgNy4wODNhMS40NiAxLjQ2IDAgMCAwLTEuMjYtLjcyOGgtMS41OGMtLjUyIDAtMSAuMjc2LTEuMjYuNzI4bC0uNzkgMS4zN2ExLjQ1IDEuNDUgMCAwIDAgMCAxLjQ1Mm0xNS44ODggMTMuMzY3IDIuOTUxLTUuMTE1Yy4yMTcuMTI1LjQ2OS4xOTYuNzI4LjE5NmgxLjU4MmMuNTIgMCAxLS4yNzUgMS4yNi0uNzI4bC43OS0xLjM3YTEuNDUgMS40NSAwIDAgMCAwLTEuNDUxbC0yLjQyLTQuMTkxYTEuNDYgMS40NiAwIDAgMC0xLjI1OS0uNzI4aC0xLjU4MmMtLjUyIDAtMSAuMjc2LTEuMjU5LjcyOGwtNS42NzggOS44MzhhMS40NSAxLjQ1IDAgMCAwIDAgMS40NTJsLjc5IDEuMzdjLjI2LjQ0OC43NC43MjcgMS4yNi43MjdoMS41ODJjLjUyIDAgMS0uMjc1IDEuMjYtLjcyOHoiIGZpbGw9IiMwODJkZmYiPjwvcGF0aD48L3N2Zz4=',
    doubao: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkRvdWJhbzwvdGl0bGU+PHBhdGggZD0iTTUuMzEgMTUuNzU2Yy4xNzItMy43NSAxLjg4My01Ljk5OSAyLjU0OS02LjczOS0zLjI2IDIuMDU4LTUuNDI1IDUuNjU4LTYuMzU4IDguMzA4djEuMTJDMS41MDEgMjEuNTEzIDQuMjI2IDI0IDcuNTkgMjRhNi41OSA2LjU5IDAgMDAyLjItLjM3NWMuMzUzLS4xMi43LS4yNDggMS4wMzktLjM3OC45MTMtLjg5OSAxLjY1LTEuOTEgMi4yNDMtMi45OTItNC44NzcgMi40MzEtNy45NzQuMDcyLTcuNzYzLTQuNWwuMDAyLjAwMXoiIGZpbGw9IiMxRTM3RkMiPjwvcGF0aD48cGF0aCBkPSJNMjIuNTcgMTAuMjgzYy0xLjIxMi0uOTAxLTQuMTA5LTIuNDA0LTcuMzk3LTIuOC4yOTUgMy43OTIuMDkzIDguNzY2LTIuMSAxMi43NzNhMTIuNzgyIDEyLjc4MiAwIDAxLTIuMjQ0IDIuOTkyYzMuNzY0LTEuNDQ4IDYuNzQ2LTMuNDU3IDguNTk2LTUuMjE5IDIuODItMi42ODMgMy4zNTMtNS4xNzggMy4zNjEtNi42NmEyLjczNyAyLjczNyAwIDAwLS4yMTYtMS4wODR2LS4wMDJ6IiBmaWxsPSIjMzdFMUJFIj48L3BhdGg+PHBhdGggZD0iTTE0LjMwMyAxLjg2N0MxMi45NTUuNyAxMS4yNDggMCA5LjM5IDAgNy41MzIgMCA1Ljg4My42NzcgNC41NDUgMS44MDcgMi43OTEgMy4yOSAxLjYyNyA1LjU1NyAxLjUgOC4xMjV2OS4yMDFjLjkzMi0yLjY1IDMuMDk3LTYuMjUgNi4zNTctOC4zMDcuNS0uMzE4IDEuMDI1LS41OTUgMS41NjktLjgyOSAxLjg4My0uODAxIDMuODc4LS45MzIgNS43NDYtLjcwNi0uMjIyLTIuODMtLjcxOC01LjAwMi0uODctNS42MTdoLjAwMXoiIGZpbGw9IiNBNTY5RkYiPjwvcGF0aD48cGF0aCBkPSJNMTcuMzA1IDQuOTYxYTE5OS40NyAxOTkuNDcgMCAwMS0xLjA4LTEuMDk0Yy0uMjAyLS4yMTMtLjM5OC0uNDE5LS41ODYtLjYyMmwtMS4zMzMtMS4zNzhjLjE1MS42MTUuNjQ4IDIuNzg2Ljg2OSA1LjYxNyAzLjI4OC4zOTUgNi4xODUgMS44OTggNy4zOTYgMi44LTEuMzA2LTEuMjc1LTMuNDc1LTMuNDg3LTUuMjY2LTUuMzIzeiIgZmlsbD0iIzFFMzdGQyI+PC9wYXRoPjwvc3ZnPg==',
    minimax: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPk1pbmltYXg8L3RpdGxlPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0ibG9iZS1pY29ucy1taW5pbWF4LV9SXzBfIiB4MT0iMCUiIHgyPSIxMDAuMTgyJSIgeTE9IjUwLjA1NyUiIHkyPSI1MC4wNTclIj48c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjRTIxNjdFIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjRkU2MDNDIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHBhdGggZD0iTTE2LjI3OCAyYzEuMTU2IDAgMi4wOTMuOTI3IDIuMDkzIDIuMDd2MTIuNTAxYS43NC43NCAwIDAwLjc0NC43MDkuNzQuNzQgMCAwMC43NDMtLjcwOVY5LjA5OWEyLjA2IDIuMDYgMCAwMTIuMDcxLTIuMDQ5QTIuMDYgMi4wNiAwIDAxMjQgOS4xdjYuNTYxYS42NDkuNjQ5IDAgMDEtLjY1Mi42NDUuNjQ5LjY0OSAwIDAxLS42NTMtLjY0NVY5LjFhLjc2Mi43NjIgMCAwMC0uNzY2LS43NTguNzYyLjc2MiAwIDAwLS43NjYuNzU4djcuNDcyYTIuMDM3IDIuMDM3IDAgMDEtMi4wNDggMi4wMjYgMi4wMzcgMi4wMzcgMCAwMS0yLjA0OC0yLjAyNnYtMTIuNWEuNzg1Ljc4NSAwIDAwLS43ODgtLjc1My43ODUuNzg1IDAgMDAtLjc4OS43NTJsLS4wMDEgMTUuOTA0QTIuMDM3IDIuMDM3IDAgMDExMy40NDEgMjJhMi4wMzcgMi4wMzcgMCAwMS0yLjA0OC0yLjAyNlYxOC4wNGMwLS4zNTYuMjkyLS42NDUuNjUyLS42NDUuMzYgMCAuNjUyLjI4OS42NTIuNjQ1djEuOTM0YzAgLjI2My4xNDIuNTA2LjM3Mi42MzguMjMuMTMxLjUxNC4xMzEuNzQ0IDBhLjczNC43MzQgMCAwMC4zNzItLjYzOFY0LjA3YzAtMS4xNDMuOTM3LTIuMDcgMi4wOTMtMi4wN3ptLTUuNjc0IDBjMS4xNTYgMCAyLjA5My45MjcgMi4wOTMgMi4wN3YxMS41MjNhLjY0OC42NDggMCAwMS0uNjUyLjY0NS42NDguNjQ4IDAgMDEtLjY1Mi0uNjQ1VjQuMDdhLjc4NS43ODUgMCAwMC0uNzg5LS43OC43ODUuNzg1IDAgMDAtLjc4OS43OHYxNC4wMTNhMi4wNiAyLjA2IDAgMDEtMi4wNyAyLjA0OCAyLjA2IDIuMDYgMCAwMS0yLjA3MS0yLjA0OFY5LjFhLjc2Mi43NjIgMCAwMC0uNzY2LS43NTguNzYyLjc2MiAwIDAwLS43NjYuNzU4djMuOGEyLjA2IDIuMDYgMCAwMS0yLjA3MSAyLjA0OUEyLjA2IDIuMDYgMCAwMTAgMTIuOXYtMS4zNzhjMC0uMzU3LjI5Mi0uNjQ2LjY1Mi0uNjQ2LjM2IDAgLjY1My4yOS42NTMuNjQ2VjEyLjljMCAuNDE4LjM0My43NTcuNzY2Ljc1N3MuNzY2LS4zMzkuNzY2LS43NTdWOS4wOTlhMi4wNiAyLjA2IDAgMDEyLjA3LTIuMDQ4IDIuMDYgMi4wNiAwIDAxMi4wNzEgMi4wNDh2OC45ODRjMCAuNDE5LjM0My43NTguNzY3Ljc1OC40MjMgMCAuNzY2LS4zMzkuNzY2LS43NThWNC4wN2MwLTEuMTQzLjkzNy0yLjA3IDIuMDkzLTIuMDd6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtbWluaW1heC1fUl8wXykiIGZpbGwtcnVsZT0ibm9uemVybyI+PC9wYXRoPjwvc3ZnPg==',
    stepfun: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlN0ZXBmdW48L3RpdGxlPjxwYXRoIGQ9Ik0yMi4wMTIgMGgxLjAzMnYuOTI3SDI0di45NjhoLS45NTZWMy43OGgtMS4wMzJWMS44OTZoLTEuODc4di0uOTdoMS44NzhWMHpNMi42IDEyLjM3MVYxLjg3aC45Njl2MTAuNTAyaC0uOTd6bTEwLjQyMy42NmgxMC45NXYuOTE4aC02LjIwOHY5LjU3OWgtNC43NDJWMTMuMDN6TTUuNjI5IDMuMzMzdjEyLjM1NkgwdjQuNTFoMTAuMzg2VjhMMjAuODU5IDhsLS4wMDMtNC42NjgtMTUuMjI3LjAwMXoiIGZpbGw9InVybCgjbG9iZS1pY29ucy1zdGVwZnVuLV9SXzBfKSIgZmlsbC1ydWxlPSJldmVub2RkIj48L3BhdGg+PGRlZnM+PGxpbmVhckdyYWRpZW50IGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0ibG9iZS1pY29ucy1zdGVwZnVuLV9SXzBfIiB4MT0iMS42NDYiIHgyPSIxOC4zNDIiIHkxPSIxLjkxNiIgeTI9IjIyLjA5MSI+PHN0b3Agc3RvcC1jb2xvcj0iIzAxQTlGRiI+PC9zdG9wPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzAxNjBGRiI+PC9zdG9wPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjwvc3ZnPg==',
    hunyuan: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkh1bnl1YW48L3RpdGxlPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIGZpbGw9IiMwMDU1RTkiIHI9IjEyIj48L2NpcmNsZT48cGF0aCBkPSJNMTIgMGMuNTE4IDAgMS4wMjguMDMzIDEuNTI4LjA5NkE2LjE4OCA2LjE4OCAwIDAxMTIuMTIgMTIuMjhsLS4xMi4wMDFjLTIuOTkgMC01LjI0MiAyLjE3OS01LjU1NCA1LjExLS4yMjMgMi4wODYuMzUzIDQuNDEyIDIuMjQyIDYuMTQ2QzMuNjcyIDIyLjEgMCAxNy40NzkgMCAxMiAwIDUuMzczIDUuMzczIDAgMTIgMHoiIGZpbGw9IiNBOERGRjUiPjwvcGF0aD48cGF0aCBkPSJNNS4yODYgNWEyLjQzOCAyLjQzOCAwIDAxLjY4MiAzLjM4Yy0zLjk2MiA1Ljk2Ni0zLjIxNSAxMC43NDMgMi42NDggMTUuMTM2QzMuNjM2IDIyLjA1NiAwIDE3LjQ1MiAwIDEyYzAtMS43ODcuMzktMy40ODIgMS4wOS01LjAwNi4yNTMtLjQzNS41MjUtLjg3Mi44MTctMS4zMTFBMi40MzggMi40MzggMCAwMTUuMjg2IDV6IiBmaWxsPSIjMDA1NUU5Ij48L3BhdGg+PHBhdGggZD0iTTEyLjk4LjA0Yy4yNzIuMDIxLjU0My4wNTMuODEuMDkzLjU4My4xMDYgMS4xMTcuMjU0IDEuNTM4LjQ0IDYuNjM4IDIuOTI3IDguMDcgMTAuMDUyIDEuNzQ4IDE1LjY0MmE0LjEyNSA0LjEyNSAwIDAxLTUuODIyLS4zNThjLTEuNTEtMS43MDYtMS4zLTQuMTg0LjM1Ny01LjgyMi44NTgtLjg0OCAzLjEwOC0xLjIyMyA0LjA0NS0yLjQ0MSAxLjI1Ny0xLjYzNCAyLjEyMi02LjAwOS0yLjUyMy03LjUwNkwxMi45OC4wMzl6IiBmaWxsPSIjMDBCQ0ZGIj48L3BhdGg+PHBhdGggZD0iTTEzLjUyOC4wOTZBNi4xODcgNi4xODcgMCAwMTEyIDEyLjI4MWE1Ljc1IDUuNzUgMCAwMC0xLjcxLjI1NWMuMTQ3LS45MDUuNTk1LTEuNzg0IDEuMzIxLTIuNTAxLjg1OC0uODQ4IDMuMTA4LTEuMjIzIDQuMDQ1LTIuNDQxIDEuMjctMS42NTEgMi4xNC02LjEwNC0yLjY3Ni03LjU1NC4xODQuMDE0LjM2Ny4wMzMuNTQ4LjA1NnoiIGZpbGw9IiNFQ0VDRUUiPjwvcGF0aD48L3N2Zz4=',
    mimo: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlhpYW9taTwvdGl0bGU+PHBhdGggZD0iTTEyIDBDOC4wMTYgMCA0Ljc1Ni4yNTUgMi40OTMgMi41MTYuMjMgNC43NzYgMCA4LjAzMyAwIDEyLjAxMmMwIDMuOTguMjMgNy4yMzUgMi40OTQgOS40OTdDNC43NTcgMjMuNzcgOC4wMTcgMjQgMTIgMjRjMy45ODMgMCA3LjI0My0uMjMgOS41MDYtMi40OTFDMjMuNzcgMTkuMjQ3IDI0IDE1Ljk5IDI0IDEyLjAxMmMwLTMuOTg0LS4yMzMtNy4yNDMtMi41MDItOS41MDRDMTkuMjM0LjI1MiAxNS45NzggMCAxMiAwek00LjkwNiA3LjQwNWg1LjYyNGMxLjQ3IDAgMy4wMDcuMDY4IDMuNzY0LjgyNy43NDYuNzQ2LjgyNyAyLjIzMy44MyAzLjY3NnY0LjU0YS4xNS4xNSAwIDAgMS0uMTUyLjE0N2gtMS45NDdhLjE1LjE1IDAgMCAxLS4xNTItLjE0OFYxMS44M2MtLjAwMi0uODA2LS4wNDgtMS42MzQtLjQ2NC0yLjA1MS0uMzU4LS4zNi0xLjAyNi0uNDQxLTEuNzItLjQ1OEg3LjE1OGEuMTUuMTUgMCAwIDAtLjE1MS4xNDd2Ni45OGEuMTUuMTUgMCAwIDEtLjE1Mi4xNDhINC45MDZhLjE1LjE1IDAgMCAxLS4xNS0uMTQ4VjcuNTU0YS4xNS4xNSAwIDAgMSAuMTUtLjE0OXptMTIuMTMxIDBoMS45NDlhLjE1LjE1IDAgMCAxIC4xNS4xNXY4Ljg5MmEuMTUuMTUgMCAwIDEtLjE1LjE0OGgtMS45NDlhLjE1LjE1IDAgMCAxLS4xNTEtLjE0OFY3LjU1NGEuMTUuMTUgMCAwIDEgLjE1MS0uMTQ5ek04LjkyIDEwLjk0OGgyLjA0NmMuMDgzIDAgLjE1LjA2Ni4xNS4xNDd2NS4zNTJhLjE1LjE1IDAgMCAxLS4xNS4xNDhIOC45MmEuMTUuMTUgMCAwIDEtLjE1Mi0uMTQ4di01LjM1MmEuMTUuMTUgMCAwIDEgLjE1Mi0uMTQ3WiIvPjwvc3ZnPg==',
    openai: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExMTExIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+T3BlbkFJPC90aXRsZT48cGF0aCBkPSJNOS4yMDUgOC42NTh2LTIuMjZjMC0uMTkuMDcyLS4zMzMuMjM4LS40MjhsNC41NDMtMi42MTZjLjYxOS0uMzU3IDEuMzU2LS41MjMgMi4xMTctLjUyMyAyLjg1NCAwIDQuNjYyIDIuMjEyIDQuNjYyIDQuNTY2IDAgLjE2NyAwIC4zNTctLjAyNC41NDdsLTQuNzEtMi43NTlhLjc5Ny43OTcgMCAwMC0uODU2IDBsLTUuOTcgMy40NzN6bTEwLjYwOSA4LjhWMTIuMDZjMC0uMzMzLS4xNDMtLjU3LS40MjktLjczN2wtNS45Ny0zLjQ3MyAxLjk1LTEuMTE4YS40MzMuNDMzIDAgMDEuNDc2IDBsNC41NDMgMi42MTdjMS4zMDkuNzYgMi4xODkgMi4zNzggMi4xODkgMy45NDggMCAxLjgwOC0xLjA3IDMuNDczLTIuNzYgNC4xNjN6TTcuODAyIDEyLjcwM2wtMS45NS0xLjE0MmMtLjE2Ny0uMDk1LS4yMzktLjIzOC0uMjM5LS40MjhWNS44OTljMC0yLjU0NSAxLjk1LTQuNDcyIDQuNTkxLTQuNDcyIDEgMCAxLjkyNy4zMzMgMi43MTIuOTI4TDguMjMgNS4wNjdjLS4yODUuMTY2LS40MjguNDA0LS40MjguNzM3djYuODk4ek0xMiAxNS4xMjhsLTIuNzk1LTEuNTd2LTMuMzNMMTIgOC42NThsMi43OTUgMS41N3YzLjMzTDEyIDE1LjEyOHptMS43OTYgNy4yM2MtMSAwLTEuOTI3LS4zMzItMi43MTItLjkyN2w0LjY4Ni0yLjcxMmMuMjg1LS4xNjYuNDI4LS40MDQuNDI4LS43Mzd2LTYuODk4bDEuOTc0IDEuMTQyYy4xNjcuMDk1LjIzOC4yMzguMjM4LjQyOHY1LjIzM2MwIDIuNTQ1LTEuOTc0IDQuNDcyLTQuNjE0IDQuNDcyem0tNS42MzctNS4zMDNsLTQuNTQ0LTIuNjE3Yy0xLjMwOC0uNzYxLTIuMTg4LTIuMzc4LTIuMTg4LTMuOTQ4QTQuNDgyIDQuNDgyIDAgMDE0LjIxIDYuMzI3djUuNDIzYzAgLjMzMy4xNDMuNTcxLjQyOC43MzhsNS45NDcgMy40NDktMS45NSAxLjExOGEuNDMyLjQzMiAwIDAxLS40NzYgMHptLS4yNjIgMy45Yy0yLjY4OCAwLTQuNjYyLTIuMDIxLTQuNjYyLTQuNTE5IDAtLjE5LjAyNC0uMzguMDQ3LS41N2w0LjY4NiAyLjcxYy4yODYuMTY3LjU3MS4xNjcuODU2IDBsNS45Ny0zLjQ0OHYyLjI2YzAgLjE5LS4wNy4zMzMtLjIzNy40MjhsLTQuNTQzIDIuNjE2Yy0uNjE5LjM1Ny0xLjM1Ni41MjMtMi4xMTcuNTIzem01Ljg5OSAyLjgzYTUuOTQ3IDUuOTQ3IDAgMDA1LjgyNy00Ljc1NkMyMi4yODcgMTguMzM5IDI0IDE1Ljg0IDI0IDEzLjI5NmMwLTEuNjY1LS43MTMtMy4yODItMS45OTgtNC40NDguMTE5LS41LjE5LS45OTkuMTktMS40OTggMC0zLjQwMS0yLjc1OS01Ljk0Ny01Ljk0Ni01Ljk0Ny0uNjQyIDAtMS4yNi4wOTUtMS44OC4zMUE1Ljk2MiA1Ljk2MiAwIDAwMTAuMjA1IDBhNS45NDcgNS45NDcgMCAwMC01LjgyNyA0Ljc1N0MxLjcxMyA1LjQ0NyAwIDcuOTQ1IDAgMTAuNDljMCAxLjY2Ni43MTMgMy4yODMgMS45OTggNC40NDgtLjExOS41LS4xOSAxLS4xOSAxLjQ5OSAwIDMuNDAxIDIuNzU5IDUuOTQ2IDUuOTQ2IDUuOTQ2LjY0MiAwIDEuMjYtLjA5NSAxLjg4LS4zMDlhNS45NiA1Ljk2IDAgMDA0LjE2MiAxLjcxM3oiPjwvcGF0aD48L3N2Zz4=',
    anthropic: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjRDk3NzU3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+QW50aHJvcGljPC90aXRsZT48cGF0aCBkPSJNMTMuODI3IDMuNTJoMy42MDNMMjQgMjBoLTMuNjAzbC02LjU3LTE2LjQ4em0tNy4yNTggMGgzLjc2N0wxNi45MDYgMjBoLTMuNjc0bC0xLjM0My0zLjQ2MUg1LjAxN2wtMS4zNDQgMy40NkgwTDYuNTcgMy41MjJ6bTQuMTMyIDkuOTU5TDguNDUzIDcuNjg3IDYuMjA1IDEzLjQ4SDEwLjd6Ij48L3BhdGg+PC9zdmc+',
    google: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkdlbWluaTwvdGl0bGU+PHBhdGggZD0iTTIwLjYxNiAxMC44MzVhMTQuMTQ3IDE0LjE0NyAwIDAxLTQuNDUtMy4wMDEgMTQuMTExIDE0LjExMSAwIDAxLTMuNjc4LTYuNDUyLjUwMy41MDMgMCAwMC0uOTc1IDAgMTQuMTM0IDE0LjEzNCAwIDAxLTMuNjc5IDYuNDUyIDE0LjE1NSAxNC4xNTUgMCAwMS00LjQ1IDMuMDAxYy0uNjUuMjgtMS4zMTguNTA1LTIuMDAyLjY3OGEuNTAyLjUwMiAwIDAwMCAuOTc1Yy42ODQuMTcyIDEuMzUuMzk3IDIuMDAyLjY3N2ExNC4xNDcgMTQuMTQ3IDAgMDE0LjQ1IDMuMDAxIDE0LjExMiAxNC4xMTIgMCAwMTMuNjc5IDYuNDUzLjUwMi41MDIgMCAwMC45NzUgMGMuMTcyLS42ODUuMzk3LTEuMzUxLjY3Ny0yLjAwM2ExNC4xNDUgMTQuMTQ1IDAgMDEzLjAwMS00LjQ1IDE0LjExMyAxNC4xMTMgMCAwMTYuNDUzLTMuNjc4LjUwMy41MDMgMCAwMDAtLjk3NSAxMy4yNDUgMTMuMjQ1IDAgMDEtMi4wMDMtLjY3OHoiIGZpbGw9IiMzMTg2RkYiPjwvcGF0aD48cGF0aCBkPSJNMjAuNjE2IDEwLjgzNWExNC4xNDcgMTQuMTQ3IDAgMDEtNC40NS0zLjAwMSAxNC4xMTEgMTQuMTExIDAgMDEtMy42NzgtNi40NTIuNTAzLjUwMyAwIDAwLS45NzUgMCAxNC4xMzQgMTQuMTM0IDAgMDEtMy42NzkgNi40NTIgMTQuMTU1IDE0LjE1NSAwIDAxLTQuNDUgMy4wMDFjLS42NS4yOC0xLjMxOC41MDUtMi4wMDIuNjc4YS41MDIuNTAyIDAgMDAwIC45NzVjLjY4NC4xNzIgMS4zNS4zOTcgMi4wMDIuNjc3YTE0LjE0NyAxNC4xNDcgMCAwMTQuNDUgMy4wMDEgMTQuMTEyIDE0LjExMiAwIDAxMy42NzkgNi40NTMuNTAyLjUwMiAwIDAwLjk3NSAwYy4xNzItLjY4NS4zOTctMS4zNTEuNjc3LTIuMDAzYTE0LjE0NSAxNC4xNDUgMCAwMTMuMDAxLTQuNDUgMTQuMTEzIDE0LjExMyAwIDAxNi40NTMtMy42NzguNTAzLjUwMyAwIDAwMC0uOTc1IDEzLjI0NSAxMy4yNDUgMCAwMS0yLjAwMy0uNjc4eiIgZmlsbD0idXJsKCNsb2JlLWljb25zLWdlbWluaS0wLV9SXzBfKSI+PC9wYXRoPjxwYXRoIGQ9Ik0yMC42MTYgMTAuODM1YTE0LjE0NyAxNC4xNDcgMCAwMS00LjQ1LTMuMDAxIDE0LjExMSAxNC4xMTEgMCAwMS0zLjY3OC02LjQ1Mi41MDMuNTAzIDAgMDAtLjk3NSAwIDE0LjEzNCAxNC4xMzQgMCAwMS0zLjY3OSA2LjQ1MiAxNC4xNTUgMTQuMTU1IDAgMDEtNC40NSAzLjAwMWMtLjY1LjI4LTEuMzE4LjUwNS0yLjAwMi42NzhhLjUwMi41MDIgMCAwMDAgLjk3NWMuNjg0LjE3MiAxLjM1LjM5NyAyLjAwMi42NzdhMTQuMTQ3IDE0LjE0NyAwIDAxNC40NSAzLjAwMSAxNC4xMTIgMTQuMTEyIDAgMDEzLjY3OSA2LjQ1My41MDIuNTAyIDAgMDAuOTc1IDBjLjE3Mi0uNjg1LjM5Ny0xLjM1MS42NzctMi4wMDNhMTQuMTQ1IDE0LjE0NSAwIDAxMy4wMDEtNC40NSAxNC4xMTMgMTQuMTEzIDAgMDE2LjQ1My0zLjY3OC41MDMuNTAzIDAgMDAwLS45NzUgMTMuMjQ1IDEzLjI0NSAwIDAxLTIuMDAzLS42Nzh6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtZ2VtaW5pLTEtX1JfMF8pIj48L3BhdGg+PHBhdGggZD0iTTIwLjYxNiAxMC44MzVhMTQuMTQ3IDE0LjE0NyAwIDAxLTQuNDUtMy4wMDEgMTQuMTExIDE0LjExMSAwIDAxLTMuNjc4LTYuNDUyLjUwMy41MDMgMCAwMC0uOTc1IDAgMTQuMTM0IDE0LjEzNCAwIDAxLTMuNjc5IDYuNDUyIDE0LjE1NSAxNC4xNTUgMCAwMS00LjQ1IDMuMDAxYy0uNjUuMjgtMS4zMTguNTA1LTIuMDAyLjY3OGEuNTAyLjUwMiAwIDAwMCAuOTc1Yy42ODQuMTcyIDEuMzUuMzk3IDIuMDAyLjY3N2ExNC4xNDcgMTQuMTQ3IDAgMDE0LjQ1IDMuMDAxIDE0LjExMiAxNC4xMTIgMCAwMTMuNjc5IDYuNDUzLjUwMi41MDIgMCAwMC45NzUgMGMuMTcyLS42ODUuMzk3LTEuMzUxLjY3Ny0yLjAwM2ExNC4xNDUgMTQuMTQ1IDAgMDEzLjAwMS00LjQ1IDE0LjExMyAxNC4xMTMgMCAwMTYuNDUzLTMuNjc4LjUwMy41MDMgMCAwMDAtLjk3NSAxMy4yNDUgMTMuMjQ1IDAgMDEtMi4wMDMtLjY3OHoiIGZpbGw9InVybCgjbG9iZS1pY29ucy1nZW1pbmktMi1fUl8wXykiPjwvcGF0aD48ZGVmcz48bGluZWFyR3JhZGllbnQgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJsb2JlLWljb25zLWdlbWluaS0wLV9SXzBfIiB4MT0iNyIgeDI9IjExIiB5MT0iMTUuNSIgeTI9IjEyIj48c3RvcCBzdG9wLWNvbG9yPSIjMDhCOTYyIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDhCOTYyIiBzdG9wLW9wYWNpdHk9IjAiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImxvYmUtaWNvbnMtZ2VtaW5pLTEtX1JfMF8iIHgxPSI4IiB4Mj0iMTEuNSIgeTE9IjUuNSIgeTI9IjExIj48c3RvcCBzdG9wLWNvbG9yPSIjRjk0NTQzIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRjk0NTQzIiBzdG9wLW9wYWNpdHk9IjAiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImxvYmUtaWNvbnMtZ2VtaW5pLTItX1JfMF8iIHgxPSIzLjUiIHgyPSIxNy41IiB5MT0iMTMuNSIgeTI9IjEyIj48c3RvcCBzdG9wLWNvbG9yPSIjRkFCQzEyIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIuNDYiIHN0b3AtY29sb3I9IiNGQUJDMTIiIHN0b3Atb3BhY2l0eT0iMCI+PC9zdG9wPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjwvc3ZnPg==',
    meta: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPk1ldGE8L3RpdGxlPjxwYXRoIGQ9Ik02Ljg5NyA0aC0uMDI0bC0uMDMxIDIuNjE1aC4wMjJjMS43MTUgMCAzLjA0NiAxLjM1NyA1Ljk0IDYuMjQ2bC4xNzUuMjk3LjAxMi4wMiAxLjYyLTIuNDM4LS4wMTItLjAxOWE0OC43NjMgNDguNzYzIDAgMDAtMS4wOTgtMS43MTYgMjguMDEgMjguMDEgMCAwMC0xLjE3NS0xLjYyOUMxMC40MTMgNC45MzIgOC44MTIgNCA2Ljg5NiA0eiIgZmlsbD0idXJsKCNsb2JlLWljb25zLW1ldGEtMC1fUl8wXykiPjwvcGF0aD48cGF0aCBkPSJNNi44NzMgNEM0Ljk1IDQuMDEgMy4yNDcgNS4yNTggMi4wMiA3LjE3YTQuMzUyIDQuMzUyIDAgMDAtLjAxLjAxN2wyLjI1NCAxLjIzMS4wMTEtLjAxN2MuNzE4LTEuMDgzIDEuNjEtMS43NzQgMi41NjgtMS43ODVoLjAyMUw2Ljg5NiA0aC0uMDIzeiIgZmlsbD0idXJsKCNsb2JlLWljb25zLW1ldGEtMS1fUl8wXykiPjwvcGF0aD48cGF0aCBkPSJNMi4wMTkgNy4xN2wtLjAxMS4wMTdDMS4yIDguNDQ3LjU5OCA5Ljk5NS4yNzQgMTEuNjY0bC0uMDA1LjAyMiAyLjUzNC42LjAwNC0uMDIyYy4yNy0xLjQ2Ny43ODYtMi44MjggMS40NTYtMy44NDVsLjAxMS0uMDE3TDIuMDIgNy4xN3oiIGZpbGw9InVybCgjbG9iZS1pY29ucy1tZXRhLTItX1JfMF8pIj48L3BhdGg+PHBhdGggZD0iTTIuODA3IDEyLjI2NGwtMi41MzMtLjYtLjAwNS4wMjJjLS4xNzcuOTE4LS4yNjcgMS44NTEtLjI2OSAyLjc4NnYuMDIzbDIuNTk4LjIzM3YtLjAyM2ExMi41OTEgMTIuNTkxIDAgMDEuMjEtMi40NHoiIGZpbGw9InVybCgjbG9iZS1pY29ucy1tZXRhLTMtX1JfMF8pIj48L3BhdGg+PHBhdGggZD0iTTIuNjc3IDE1LjUzN2E1LjQ2MiA1LjQ2MiAwIDAxLS4wNzktLjgxM3YtLjAyMkwwIDE0LjQ2OHYuMDI0YTguODkgOC44OSAwIDAwLjE0NiAxLjY1MmwyLjUzNS0uNTg1YTQuMTA2IDQuMTA2IDAgMDEtLjAwNC0uMDIyeiIgZmlsbD0idXJsKCNsb2JlLWljb25zLW1ldGEtNC1fUl8wXykiPjwvcGF0aD48cGF0aCBkPSJNMy4yNyAxNi44OWMtLjI4NC0uMzEtLjQ4NC0uNzU2LS41ODktMS4zMjhsLS4wMDQtLjAyMS0yLjUzNS41ODUuMDA0LjAyMWMuMTkyIDEuMDEuNTY4IDEuODUgMS4xMDYgMi40ODdsLjAxNC4wMTcgMi4wMTgtMS43NDVhMi4xMDYgMi4xMDYgMCAwMS0uMDE1LS4wMTZ6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtbWV0YS01LV9SXzBfKSI+PC9wYXRoPjxwYXRoIGQ9Ik0xMC43OCA5LjY1NGMtMS41MjggMi4zNS0yLjQ1NCAzLjgyNS0yLjQ1NCAzLjgyNS0yLjAzNSAzLjItMi43MzkgMy45MTctMy44NzEgMy45MTdhMS41NDUgMS41NDUgMCAwMS0xLjE4Ni0uNTA4bC0yLjAxNyAxLjc0NC4wMTQuMDE3QzIuMDEgMTkuNTE4IDMuMDU4IDIwIDQuMzU2IDIwYzEuOTYzIDAgMy4zNzQtLjkyOCA1Ljg4NC01LjMzbDEuNzY2LTMuMTNhNDEuMjgzIDQxLjI4MyAwIDAwLTEuMjI3LTEuODg2eiIgZmlsbD0iIzAwODJGQiI+PC9wYXRoPjxwYXRoIGQ9Ik0xMy41MDIgNS45NDZsLS4wMTYuMDE2Yy0uNC40My0uNzg2LjkwOC0xLjE2IDEuNDE2LjM3OC40ODMuNzY4IDEuMDI0IDEuMTc1IDEuNjMuNDgtLjc0My45MjgtMS4zNDUgMS4zNjctMS44MDdsLjAxNi0uMDE2LTEuMzgyLTEuMjR6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtbWV0YS02LV9SXzBfKSI+PC9wYXRoPjxwYXRoIGQ9Ik0yMC45MTggNS43MTNDMTkuODUzIDQuNjMzIDE4LjU4MyA0IDE3LjIyNSA0Yy0xLjQzMiAwLTIuNjM3Ljc4Ny0zLjcyMyAxLjk0NGwtLjAxNi4wMTYgMS4zODIgMS4yNC4wMTYtLjAxN2MuNzE1LS43NDcgMS40MDgtMS4xMiAyLjE3Ni0xLjEyLjgyNiAwIDEuNi4zOSAyLjI3IDEuMDc1bC4wMTUuMDE2IDEuNTg5LTEuNDI1LS4wMTYtLjAxNnoiIGZpbGw9IiMwMDgyRkIiPjwvcGF0aD48cGF0aCBkPSJNMjMuOTk4IDE0LjEyNWMtLjA2LTMuNDY3LTEuMjctNi41NjYtMy4wNjQtOC4zOTZsLS4wMTYtLjAxNi0xLjU4OCAxLjQyNC4wMTUuMDE2YzEuMzUgMS4zOTIgMi4yNzcgMy45OCAyLjM2MSA2Ljk3MXYuMDIzaDIuMjkydi0uMDIyeiIgZmlsbD0idXJsKCNsb2JlLWljb25zLW1ldGEtNy1fUl8wXykiPjwvcGF0aD48cGF0aCBkPSJNMjMuOTk4IDE0LjE1di0uMDIzaC0yLjI5MnYuMDIyYy4wMDQuMTQuMDA2LjI4Mi4wMDYuNDI0IDAgLjgxNS0uMTIxIDEuNDc0LS4zNjggMS45NWwtLjAxMS4wMjIgMS43MDggMS43ODIuMDEzLS4wMmMuNjItLjk2Ljk0Ni0yLjI5My45NDYtMy45MSAwLS4wODMgMC0uMTY1LS4wMDItLjI0N3oiIGZpbGw9InVybCgjbG9iZS1pY29ucy1tZXRhLTgtX1JfMF8pIj48L3BhdGg+PHBhdGggZD0iTTIxLjM0NCAxNi41MmwtLjAxMS4wMmMtLjIxNC40MDItLjUxOS42Ny0uOTE3Ljc4N2wuNzc4IDIuNDYyYTMuNDkzIDMuNDkzIDAgMDAuNDM4LS4xODIgMy41NTggMy41NTggMCAwMDEuMzY2LTEuMjE4bC4wNDQtLjA2NS4wMTItLjAyLTEuNzEtMS43ODR6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtbWV0YS05LV9SXzBfKSI+PC9wYXRoPjxwYXRoIGQ9Ik0xOS45MiAxNy4zOTNjLS4yNjIgMC0uNDkyLS4wMzktLjcxOC0uMTRsLS43OTggMi41MjJjLjQ0OS4xNTMuOTI3LjIyMiAxLjQ2LjIyMi40OTIgMCAuOTQzLS4wNzMgMS4zNTItLjIxNWwtLjc4LTIuNDYyYy0uMTY3LjA1LS4zNDEuMDc1LS41MTcuMDczeiIgZmlsbD0idXJsKCNsb2JlLWljb25zLW1ldGEtMTAtX1JfMF8pIj48L3BhdGg+PHBhdGggZD0iTTE4LjMyMyAxNi41MzRsLS4wMTQtLjAxNy0xLjgzNiAxLjkxNC4wMTYuMDE3Yy42MzcuNjgyIDEuMjQ2IDEuMTA1IDEuOTM3IDEuMzM3bC43OTctMi41MmMtLjI5MS0uMTI1LS41NzMtLjM1My0uOS0uNzMxeiIgZmlsbD0idXJsKCNsb2JlLWljb25zLW1ldGEtMTEtX1JfMF8pIj48L3BhdGg+PHBhdGggZD0iTTE4LjMwOSAxNi41MTVjLS41NS0uNjQyLTEuMjMyLTEuNzEyLTIuMzAzLTMuNDRsLTEuMzk2LTIuMzM2LS4wMTEtLjAyLTEuNjIgMi40MzguMDEyLjAyLjk4OSAxLjY2OGMuOTU5IDEuNjEgMS43NCAyLjc3NCAyLjQ5MyAzLjU4NWwuMDE2LjAxNiAxLjgzNC0xLjkxNGEyLjM1MyAyLjM1MyAwIDAxLS4wMTQtLjAxN3oiIGZpbGw9InVybCgjbG9iZS1pY29ucy1tZXRhLTEyLV9SXzBfKSI+PC9wYXRoPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0ibG9iZS1pY29ucy1tZXRhLTAtX1JfMF8iIHgxPSI3NS44OTclIiB4Mj0iMjYuMzEyJSIgeTE9Ijg5LjE5OSUiIHkyPSIxMi4xOTQlIj48c3RvcCBvZmZzZXQ9Ii4wNiUiIHN0b3AtY29sb3I9IiMwODY3REYiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjQ1LjM5JSIgc3RvcC1jb2xvcj0iIzA2NjhFMSI+PC9zdG9wPjxzdG9wIG9mZnNldD0iODUuOTElIiBzdG9wLWNvbG9yPSIjMDA2NEUwIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImxvYmUtaWNvbnMtbWV0YS0xLV9SXzBfIiB4MT0iMjEuNjclIiB4Mj0iOTcuMDY4JSIgeTE9Ijc1Ljg3NCUiIHkyPSIyMy45ODUlIj48c3RvcCBvZmZzZXQ9IjEzLjIzJSIgc3RvcC1jb2xvcj0iIzAwNjRERiI+PC9zdG9wPjxzdG9wIG9mZnNldD0iOTkuODglIiBzdG9wLWNvbG9yPSIjMDA2NEUwIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImxvYmUtaWNvbnMtbWV0YS0yLV9SXzBfIiB4MT0iMzguMjYzJSIgeDI9IjYwLjg5NSUiIHkxPSI4OS4xMjclIiB5Mj0iMTYuMTMxJSI+PHN0b3Agb2Zmc2V0PSIxLjQ3JSIgc3RvcC1jb2xvcj0iIzAwNzJFQyI+PC9zdG9wPjxzdG9wIG9mZnNldD0iNjguODElIiBzdG9wLWNvbG9yPSIjMDA2NERGIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImxvYmUtaWNvbnMtbWV0YS0zLV9SXzBfIiB4MT0iNDcuMDMyJSIgeDI9IjUyLjE1JSIgeTE9IjkwLjE5JSIgeTI9IjE1Ljc0NSUiPjxzdG9wIG9mZnNldD0iNy4zMSUiIHN0b3AtY29sb3I9IiMwMDdDRjYiPjwvc3RvcD48c3RvcCBvZmZzZXQ9Ijk5LjQzJSIgc3RvcC1jb2xvcj0iIzAwNzJFQyI+PC9zdG9wPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJsb2JlLWljb25zLW1ldGEtNC1fUl8wXyIgeDE9IjUyLjE1NSUiIHgyPSI0Ny41OTElIiB5MT0iNTguMzAxJSIgeTI9IjM3LjAwNCUiPjxzdG9wIG9mZnNldD0iNy4zMSUiIHN0b3AtY29sb3I9IiMwMDdGRjkiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiMwMDdDRjYiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0ibG9iZS1pY29ucy1tZXRhLTUtX1JfMF8iIHgxPSIzNy42ODklIiB4Mj0iNjEuOTYxJSIgeTE9IjEyLjUwMiUiIHkyPSI2My42MjQlIj48c3RvcCBvZmZzZXQ9IjcuMzElIiBzdG9wLWNvbG9yPSIjMDA3RkY5Ij48L3N0b3A+PHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjMDA4MkZCIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImxvYmUtaWNvbnMtbWV0YS02LV9SXzBfIiB4MT0iMzQuODA4JSIgeDI9IjYyLjMxMyUiIHkxPSI2OC44NTklIiB5Mj0iMjMuMTc0JSI+PHN0b3Agb2Zmc2V0PSIyNy45OSUiIHN0b3AtY29sb3I9IiMwMDdGRjgiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjkxLjQxJSIgc3RvcC1jb2xvcj0iIzAwODJGQiI+PC9zdG9wPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJsb2JlLWljb25zLW1ldGEtNy1fUl8wXyIgeDE9IjQzLjc2MiUiIHgyPSI1Ny42MDIlIiB5MT0iNi4yMzUlIiB5Mj0iOTguNTE0JSI+PHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iIzAwODJGQiI+PC9zdG9wPjxzdG9wIG9mZnNldD0iOTkuOTUlIiBzdG9wLWNvbG9yPSIjMDA4MUZBIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImxvYmUtaWNvbnMtbWV0YS04LV9SXzBfIiB4MT0iNjAuMDU1JSIgeDI9IjM5Ljg4JSIgeTE9IjQuNjYxJSIgeTI9IjY5LjA3NyUiPjxzdG9wIG9mZnNldD0iNi4xOSUiIHN0b3AtY29sb3I9IiMwMDgxRkEiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiMwMDgwRjkiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0ibG9iZS1pY29ucy1tZXRhLTktX1JfMF8iIHgxPSIzMC4yODIlIiB4Mj0iNjEuMDgxJSIgeTE9IjU5LjMyJSIgeTI9IjMzLjI0NCUiPjxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMwMjdBRjMiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiMwMDgwRjkiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0ibG9iZS1pY29ucy1tZXRhLTEwLV9SXzBfIiB4MT0iMjAuNDMzJSIgeDI9IjgyLjExMiUiIHkxPSI1MC4wMDElIiB5Mj0iNTAuMDAxJSI+PHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iIzAzNzdFRiI+PC9zdG9wPjxzdG9wIG9mZnNldD0iOTkuOTQlIiBzdG9wLWNvbG9yPSIjMDI3OUYxIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImxvYmUtaWNvbnMtbWV0YS0xMS1fUl8wXyIgeDE9IjQwLjMwMyUiIHgyPSI3Mi4zOTQlIiB5MT0iMzUuMjk4JSIgeTI9IjU3LjgxMSUiPjxzdG9wIG9mZnNldD0iLjE5JSIgc3RvcC1jb2xvcj0iIzA0NzFFOSI+PC9zdG9wPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzAzNzdFRiI+PC9zdG9wPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJsb2JlLWljb25zLW1ldGEtMTItX1JfMF8iIHgxPSIzMi4yNTQlIiB4Mj0iNjguMDAzJSIgeTE9IjE5LjcxOSUiIHkyPSI4NC45MDglIj48c3RvcCBvZmZzZXQ9IjI3LjY1JSIgc3RvcC1jb2xvcj0iIzA4NjdERiI+PC9zdG9wPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzA0NzFFOSI+PC9zdG9wPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjwvc3ZnPg==',
    mistral: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPk1pc3RyYWw8L3RpdGxlPjxwYXRoIGQ9Ik0zLjQyOCAzLjRoMy40Mjl2My40MjhIMy40MjhWMy40em0xMy43MTQgMGgzLjQzdjMuNDI4aC0zLjQzVjMuNHoiIGZpbGw9ImdvbGQiPjwvcGF0aD48cGF0aCBkPSJNMy40MjggNi44MjhoNi44NTd2My40MjlIMy40MjlWNi44Mjh6bTEwLjI4NiAwaDYuODU3djMuNDI5aC02Ljg1N1Y2LjgyOHoiIGZpbGw9IiNGRkFGMDAiPjwvcGF0aD48cGF0aCBkPSJNMy40MjggMTAuMjU4aDE3LjE0NHYzLjQyOEgzLjQyOHYtMy40Mjh6IiBmaWxsPSIjRkY4MjA1Ij48L3BhdGg+PHBhdGggZD0iTTMuNDI4IDEzLjY4NmgzLjQyOXYzLjQyOEgzLjQyOHYtMy40Mjh6bTYuODU4IDBoMy40Mjl2My40MjhoLTMuNDI5di0zLjQyOHptNi44NTYgMGgzLjQzdjMuNDI4aC0zLjQzdi0zLjQyOHoiIGZpbGw9IiNGQTUwMEYiPjwvcGF0aD48cGF0aCBkPSJNMCAxNy4xMTRoMTAuMjg2djMuNDI5SDB2LTMuNDI5em0xMy43MTQgMEgyNHYzLjQyOUgxMy43MTR2LTMuNDI5eiIgZmlsbD0iI0UxMDUwMCI+PC9wYXRoPjwvc3ZnPg==',
    xai: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExMTExIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+R3JvazwvdGl0bGU+PHBhdGggZD0iTTYuNDY5IDguNzc2TDE2LjUxMiAyM2gtNC40NjRMMi4wMDUgOC43NzZINi40N3ptLS4wMDQgNy45bDIuMjMzIDMuMTY0TDYuNDY3IDIzSDJsNC40NjUtNi4zMjR6TTIyIDIuNTgyVjIzaC0zLjY1OVY3Ljc2NEwyMiAyLjU4MnpNMjIgMWwtOS45NTIgMTQuMDk1LTIuMjMzLTMuMTYzTDE3LjUzMyAxSDIyeiI+PC9wYXRoPjwvc3ZnPg==',
    nvidia: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPk52aWRpYTwvdGl0bGU+PHBhdGggZD0iTTEwLjIxMiA4Ljk3NlY3LjYyYy4xMjctLjAxLjI1Ni0uMDE3LjM4OC0uMDIxIDMuNTk2LS4xMTcgNS45NTcgMy4xODQgNS45NTcgMy4xODRzLTIuNTQ4IDMuNjQ3LTUuMjgyIDMuNjQ3YTMuMjI3IDMuMjI3IDAgMDEtMS4wNjMtLjE3NXYtNC4xMDljMS40LjE3NCAxLjY4MS44MTIgMi41MjMgMi4yNThsMS44NzMtMS42MjdhNC45MDUgNC45MDUgMCAwMC0zLjY3LTEuODQ2IDYuNTk0IDYuNTk0IDAgMDAtLjcyOS4wNDRtMC00LjQ3NnYyLjAyNWMuMTMtLjAxLjI1OS0uMDE5LjM4OC0uMDI0IDUuMDAyLS4xNzQgOC4yNjEgNC4yMjYgOC4yNjEgNC4yMjZzLTMuNzQzIDQuNjktNy42NDMgNC42OWMtLjMzOCAwLS42NzUtLjAzMS0xLjAwNy0uMDkydjEuMjVjLjI3OC4wMzguNTU4LjA1Ny44MzguMDU3IDMuNjI5IDAgNi4yNTMtMS45MSA4Ljc5NC00LjE2OS40MjEuMzQ3IDIuMTQ2IDEuMTkzIDIuNTAxIDEuNTY0LTIuNDE2IDIuMDgzLTguMDQ4IDMuNzYzLTExLjI0IDMuNzYzLS4zMDggMC0uNjAzLS4wMi0uODk0LS4wNDhWMTkuNUgyNHYtMTVIMTAuMjF6bTAgOS43NTZ2MS4wNjhjLTMuMzU2LS42MTYtNC4yODctNC4yMS00LjI4Ny00LjIxYTcuMTczIDcuMTczIDAgMDE0LjI4Ny0yLjEzOHYxLjE3MmgtLjAwNWEzLjE4MiAzLjE4MiAwIDAwLTIuNTAyIDEuMTc4cy42MTUgMi4yNzYgMi41MDcgMi45MzFtLTUuOTYxLTMuM2MxLjQzNi0xLjkzNSAzLjYwNC0zLjE0OCA1Ljk2MS0zLjMzNlY2LjUyM0M1LjgxIDYuODg3IDIgMTAuNzIzIDIgMTAuNzIzczIuMTU4IDYuNDI3IDguMjEgNy4wMTV2LTEuMTY2QzUuNzcgMTYgNC4yNSAxMC45NTggNC4yNSAxMC45NThoLS4wMDJ6IiBmaWxsPSIjNzRCNzFCIiBmaWxsLXJ1bGU9Im5vbnplcm8iPjwvcGF0aD48L3N2Zz4=',
    groq: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjRjU1MDM2IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+R3JvcTwvdGl0bGU+PHBhdGggZD0iTTEyLjAzNiAyYy0zLjg1My0uMDM1LTcgMy03LjAzNiA2Ljc4MS0uMDM1IDMuNzgyIDMuMDU1IDYuODcyIDYuOTA4IDYuOTA3aDIuNDJ2LTIuNTY2aC0yLjI5MmMtMi40MDcuMDI4LTQuMzgtMS44NjYtNC40MDgtNC4yMy0uMDI5LTIuMzYyIDEuOTAxLTQuMjk4IDQuMzA4LTQuMzI2aC4xYzIuNDA3IDAgNC4zNTggMS45MTUgNC4zNjUgNC4yNzh2Ni4zMDVjMCAyLjM0Mi0xLjk0NCA0LjI1LTQuMzIzIDQuMjc5YTQuMzc1IDQuMzc1IDAgMDEtMy4wMzMtMS4yNTJsLTEuODUxIDEuODE4QTcgNyAwIDAwMTIuMDI5IDIyaC4wOTJjMy44MDMtLjA1NiA2Ljg1OC0zLjA4MyA2Ljg3OS02LjgxNnYtNi41QzE4LjkwNyA0Ljk2MyAxNS44MTcgMiAxMi4wMzYgMnoiPjwvcGF0aD48L3N2Zz4=',
    longcat: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSJjdXJyZW50Q29sb3IiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+TG9uZ0NhdDwvdGl0bGU+PHBhdGggY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNLjUwNyAxOS44ODNhLjUwNy41MDcgMCAwMS0uNDg5LS42NDJMNC4yOSAzLjc0NWExLjAxMyAxLjAxMyAwIDAxMS41MzMtLjU3OGw1LjYyMiAzLjY4N2ExLjAxMyAxLjAxMyAwIDAwMS4xMSAwTDE4LjIgMy4xNjVhMS4wMTMgMS4wMTMgMCAwMTEuNTMyLjU4bDQuMjUgMTUuNDk3YS41MDYuNTA2IDAgMDEtLjQ5LjY0SDE4LjA3YTYuMjk3IDYuMjk3IDAgMDAxLjUzLTQuMTE1di0uMTc3YTYuMDkgNi4wOSAwIDAwLTEuNTEzLTQuMDE3bC0uNjk3LTMuNDk1YS40MzguNDM4IDAgMDAtLjY5NC0uMjY2TDE0LjA3IDkuNzgxYS43NDguNzQ4IDAgMDEtLjY1NC4xMjEgNS4xNTYgNS4xNTYgMCAwMC0yLjgzMyAwIC43NDYuNzQ2IDAgMDEtLjY1My0uMTIxTDcuMzAyIDcuODFhLjQzNS40MzUgMCAwMC0uNjg4LjI2OWwtLjY3NSAzLjY1MmE1LjM2IDUuMzYgMCAwMC0xLjUzOSAzLjc2di4zMzNjMCAxLjQ3NC41MjcgMi45IDEuNDg4IDQuMDJsLjAzMi4wMzhILjUwN3oiIGZpbGw9IiMyOUUxNTQiIGZpbGwtcnVsZT0iZXZlbm9kZCI+PC9wYXRoPjxwYXRoIGQ9Ik05LjIxMyAxNi44NDNoMS41MnYtMy41NDZoLTEuMjlsLS4yMyAzLjU0NnptNS41NzMgMGgtMS41MnYtMy41NDZoMS4yOWwuMjMgMy41NDZ6Ij48L3BhdGg+PC9zdmc+',
    trae: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlRSQUU8L3RpdGxlPjxwYXRoIGQ9Ik0yNCAyMC41NDFIMy40Mjh2LTMuNDI2SDBWMy40aDI0VjIwLjU0ek0zLjQyOCAxNy4xMTVoMTcuMTQ0VjYuODI3SDMuNDI4djEwLjI4OHptOC41NzMtNS4xOTZsLTIuNDI1IDIuNDI0LTIuNDI0LTIuNDI0IDIuNDI0LTIuNDI0IDIuNDI1IDIuNDI0em02Ljg1Ny0uMDAxbC0yLjQyNCAyLjQyMy0yLjQyNS0yLjQyMyAyLjQyNS0yLjQyNSAyLjQyNCAyLjQyNXoiIGZpbGw9IiMzMkYwOEMiPjwvcGF0aD48L3N2Zz4=',
    qoder: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjNUI1QkQ2IiB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlFvZGVyPC90aXRsZT48cGF0aCBkPSJNMjMuMzc2IDE0LjQ1OHYtNC4wNTZjMC0yLjMwNC0xLjAwMy00LjE1NC0yLjc0OC01LjA3NUwxMS42MTIuNTc0bC0uMDQ2LjA4Ni0uMDQ1LjA4NmMxLjY4Ljg4NiAyLjY0NCAyLjY3MyAyLjY0NCA0LjkwMnY0LjA1NmE3LjkyOCA3LjkyOCAwIDAxLS4wMTQuNDU0bC0uMDA1LjA2MWMtLjAwNS4wODEtLjAxLjE2NC0uMDE4LjI0NWE0Ljg5NyA0Ljg5NyAwIDAxLS4wMTEuMWwtLjAxLjA3NmMtLjAwOC4wNjgtLjAxNS4xMzUtLjAyNS4yMDNsLS4wMTguMTEzLS4wMS4wNThhOS45OSA5Ljk5IDAgMDEtLjA5OC41MTNsLS4wMDcuMDNhNy4yMDkgNy4yMDkgMCAwMS0uMDc0LjI5NGwtLjAyNC4wODZjLS4wMjcuMDk5LS4wNTYuMTk3LS4wODcuMjk2bC0uMDI3LjA4NWE5LjU5MiA5LjU5MiAwIDAxLS4xMTEuMzIzbC0uMDMzLjA4NS0uMDE4LjA0NmMtLjAzMi4wODItLjA2NC4xNjYtLjA5OC4yNDgtLjAxOS4wNDgtLjA0LjA5Ni0uMDYxLjE0NWwtLjAwNy4wMTdhNiA2IDAgMDEtLjA4NC4xODdjLS4wMjQuMDU2LS4wNS4xMS0uMDc3LjE2NS0uMDMuMDYxLS4wNTguMTIyLS4wODkuMTgyYTkuNDIzIDkuNDIzIDAgMDEtLjE3Ni4zMzJjLS4wMy4wNTYtLjA2Mi4xMTEtLjA5NC4xNjctLjAzMS4wNTMtLjA2Mi4xMDgtLjA5NS4xNi0uMDMzLjA1NS0uMDY2LjExLS4xMDEuMTY0LS4wMzMuMDUzLS4wNjUuMTA0LS4xLjE1NS0uMDM0LjA1NS0uMDcuMTA3LS4xMTEuMTY5bC0uMDk5LjE0NGExNS4xOTMgMTUuMTkzIDAgMDEtLjM0LjQ1N2MtLjA0LjA1LS4wOC4xMDItLjEyMS4xNTFsLS4xMDcuMTI4LS4wMDcuMDA4YTYuOTg3IDYuOTg3IDAgMDEtLjI2Mi4yOThsLS4xNDkuMTYtLjExNi4xMmE5LjU2MiA5LjU2MiAwIDAxLS4yMDQuMTk4bC0uMDMuMDMtLjA3Mi4wNjlhOS4wNSA5LjA1IDAgMDEtLjI2My4yMzVsLS4wMjUuMDIyLS4wMjkuMDI2LS4wNDIuMDM1YTExLjcgMTEuNyAwIDAxLS4yMi4xOGwtLjA3LjA1NS0uMDE4LjAxM2E4LjkwNCA4LjkwNCAwIDAxLS4xOTQuMTQ2Yy0uMDI5LjAyLS4wNTcuMDQyLS4wODYuMDYzYTcuNyA3LjcgMCAwMS0uMjIuMTUybC0uMDU3LjA0YTguODY1IDguODY1IDAgMDEtLjI5My4xODVsLS4wNjIuMDM3YTEwLjQyNCAxMC40MjQgMCAwMS0uMzA3LjE3M2wtLjAzNy4wMi0uMTk2LjEwMy0uMTA4LjA1Mi0uMDEyLjAwNmE2LjE5NiA2LjE5NiAwIDAxLS4zMTUuMTQzYy0uMDY1LjAyOC0uMTMuMDU0LS4xOTYuMDhsLS4wMzUuMDE0LS4wODYuMDM0Yy0uMDcuMDI2LS4xNDMuMDUtLjIxNS4wNzVsLS4wMzkuMDE0LS4wNjQuMDIzYTguMDU2IDguMDU2IDAgMDEtLjMyMy4wOTdsLS42My4xNzNhNy4yODUgNy4yODUgMCAwMS0uMzMuMDhsLS4wNy4wMTVjLS4wNTMuMDEyLS4xMDQuMDIzLS4xNTcuMDMybC0uMDY1LjAxMS0uMDg1LjAxNWEyLjMzMiAyLjMzMiAwIDAxLS4xOTQuMDI3bC0uMDg1LjAxYTQuNzE1IDQuNzE1IDAgMDEtLjE2LjAxOGwtLjAzNC4wMDNhNC44NjEgNC44NjEgMCAwMS0uMjQ2LjAxNmgtLjAzM2EyLjcxNCAyLjcxNCAwIDAxLS4xNTUuMDA1aC0uMTA2YTMuMzg0IDMuMzg0IDAgMDEtLjIyNS0uMDA3SDQuODZsLS4xNS0uMDEyLS4wNjYtLjAwNmE1LjU4NiA1LjU4NiAwIDAxLS4xODctLjAybC0uMDQtLjAwNWE1LjE0IDUuMTQgMCAwMS0uMjE5LS4wMzVsLS4wNTQtLjAxYTYuOTQzIDYuOTQzIDAgMDEtLjM0Ny0uMDgybC0uMDMtLjAwOC0uMDM4LS4wMWE1LjAzNCA1LjAzNCAwIDAxLS4yNjktLjA4NmwtLjA2My0uMDIzYTQuMjE2IDQuMjE2IDAgMDEtLjE4OC0uMDczbC0uMDcxLS4wMzEtLjAxNi0uMDA3YTQuOTU5IDQuOTU5IDAgMDEtLjE2LS4wNzRsLS4wMjYtLjAxM2EuMTY0LjE2NCAwIDAwLS4wMTQtLjAwN2wtLjY3MS0uMzUxLjQ4Ni40ODZoLjAxNmw4Ljk5NSA0Ljc0Mi4wOTMuMDQ4LjAzLjAxNC4wMi4wMWMuMDU2LjAyNi4xMTEuMDUyLjE2OS4wNzZsLjAxNi4wMDguMDczLjAzMi4xOTUuMDc2LjAyMi4wMDhhLjcxOC43MTggMCAwMS4wMy4wMTJsLjAxNC4wMDRhNC42OTMgNC42OTMgMCAwMC4zMjMuMWwuMDI3LjAwN2MuMDczLjAyLjE0Ny4wMzguMjIuMDU1bC4wMTguMDA0LjAyNy4wMDYuMDY2LjAxMy4wODguMDE2Yy4wNzUuMDE0LjE1LjAyNi4yMjYuMDM4bC4wNDIuMDA0Yy4wNjQuMDA5LjEyOC4wMTYuMTkzLjAyMmwuMTI2LjAxMi4wNi4wMDMuMDUuMDAyLjA5OC4wMDVjLjA0Ni4wMDIuMDk0LjAwMi4xNC4wMDNoLjEyYy4wNSAwIC4xLS4wMDIuMTYxLS4wMDVoLjAzM2wuMDctLjAwNGE2LjE3IDYuMTcgMCAwMC4xODQtLjAxNGwuMDMzLS4wMDNhLjc1My43NTMgMCAwMC4wNTgtLjAwNWwuMTA4LS4wMTIuMDgxLS4wMS4wOC0uMDEuMTI5LS4wMjEuMDgyLS4wMTQuMDcxLS4wMTJjLjA1NC0uMDEuMTA3LS4wMjEuMTYtLjAzM2wuMDY2LS4wMTMuMDU5LS4wMTNjLjA5Ni0uMDIyLjE5Mi0uMDQ2LjI4Ny0uMDczbC42My0uMTcyYTcuMzU0IDcuMzU0IDAgMDAuMzk3LS4xMjJsLjA0LS4wMTVjLjA3NS0uMDI1LjE0OS0uMDUxLjIyMi0uMDc4LjAzMi0uMDExLjA2Mi0uMDI0LjA5My0uMDM3bC4wMy0uMDEyYy4wNjctLjAyNy4xMzUtLjA1NC4yLS4wODJsLjEyOC0uMDU2LjE5NS0uMDkuMDIxLS4wMS4xMDItLjA1Yy4wNjgtLjAzNC4xMzUtLjA2OS4yMDItLjEwNWwuMDM3LS4wMi4wNzMtLjAzOGMuMDgtLjA0NC4xNi0uMDkyLjI0LS4xMzlsLjAyNi0uMDE1YTguMDg2IDguMDg2IDAgMDAuMzIyLS4ybC4wNjUtLjA0NSAxLjk4LjkwMmExLjc0OCAxLjc0OCAwIDAwMi40NzItMS41OXYtNy4zM2wuMDA0LjAwNHoiIGZpbGw9IiMyQURCNUMiPjwvcGF0aD48cGF0aCBkPSJNMTEuNjE3LjU3NmEzLjkwNCAzLjkwNCAwIDAwLS4wOTMtLjA0N2MtLjAxNi0uMDA5LS4wMzMtLjAxNi0uMDUtLjAyNGE1Ljg1NCA1Ljg1NCAwIDAwLS4xNjYtLjA3N2wtLjA5LS4wNGE0LjA5NCA0LjA5NCAwIDAwLS4xOTQtLjA3NGMtLjAxNy0uMDA2LS4wMzUtLjAxNS0uMDUzLS4wMmwtLjAxMy0uMDA1YTUuMTggNS4xOCAwIDAwLS4yNzctLjA4OGwtLjA3LS4wMTlhNC4wMzQgNC4wMzQgMCAwMC0uMjE5LS4wNTNjLS4wMTUtLjAwMy0uMDMtLjAwOC0uMDQ0LS4wMTJMMTAuMjUzLjFsLS4wNTctLjAxMWE1LjE3NyA1LjE3NyAwIDAwLS4yMjUtLjAzNkw5LjkyOC4wNDdhNS45NzIgNS45NzIgMCAwMC0uMTkxLS4wMjJMOS42NjkuMDJhMS4zMyAxLjMzIDAgMDAtLjA1OC0uMDA1TDkuNTE1LjAwOWE0LjA1OCA0LjA1OCAwIDAwLS4xMTEtLjAwNUM5LjM1NCAwIDkuMzA0IDAgOS4yNTQgMGgtLjEwOWMtLjA1MiAwLS4xMDYuMDA0LS4xNi4wMDRMOC44ODQuMDFBNS4zMiA1LjMyIDAgMDA4LjcuMDIybC0uMDgzLjAwNmgtLjAwOGMtLjA1LjAwNS0uMS4wMTMtLjE1LjAxOWwtLjEyLjAxNGMtLjA1Ni4wMDgtLjExMi4wMTgtLjE2OS4wMjgtLjAzNy4wMDYtLjA3NC4wMTEtLjExLjAxOGE3LjA1NCA3LjA1NCAwIDAwLS41NzIuMTMzbC0uNjMuMTcyYy0uMTExLjAzMS0uMjIuMDY0LS4zMy4xLS4wMzcuMDExLS4wNzIuMDI1LS4xMDguMDM3YTEyLjkxIDEyLjkxIDAgMDAtLjM0NS4xMjZjLS4wNjcuMDI3LS4xMzMuMDU0LS4yLjA4M2wtLjEyOC4wNTVhMTEuOTE2IDExLjkxNiAwIDAwLS4zMTguMTUgNy4zNzYgNy4zNzYgMCAwMC0uMzExLjE2M2MtLjA4Mi4wNDUtLjE2LjA5Mi0uMjQuMTRhOS40MjQgOS40MjQgMCAwMC0uMzUuMjE4bC0uMDE2LjAxLS4wNi4wNGE5LjI0MiA5LjI0MiAwIDAwLS41MS4zNyAxMi41NCAxMi41NCAwIDAwLS4zMTUuMjU0bC0uMDQzLjAzNC0uMDEuMDA3LS4wNDUuMDQxYy0uMDkuMDc4LS4xOC4xNTgtLjI2OC4yNGwtLjEwNi4xMDFjLS4wNy4wNjctLjEzOS4xMzUtLjIwNy4yMDRsLS4wNTYuMDU0LS4wNjMuMDY3LS4xNTMuMTY0LS4xMi4xMzMtLjE0OC4xN2MtLjAyNC4wMy0uMDQ5LjA1Ny0uMDczLjA4NmwtLjA0My4wNTNhNS45NiA1Ljk2IDAgMDAtLjEyMy4xNTVsLS4xMTguMTUxYy0uMDQuMDUzLS4wOC4xMDYtLjExOC4xNmwtLjA3NS4xMDEtLjAzOC4wNTYtLjEwNy4xNTUtLjExLjE2NGE5LjkxIDkuOTEgMCAwMC0uMTY4LjI2NWMtLjAxMi4wMi0uMDIzLjA0My0uMDM3LjA2M2ExMi40MyAxMi40MyAwIDAwLS4xOTIuMzM1bC0uMDkuMTY4Yy0uMDE5LjAzNC0uMDQuMDctLjA1Ny4xMDUtLjAxMS4wMjItLjAyLjA0My0uMDMyLjA2NWwtLjA5Mi4xODgtLjA4LjE2N2ExOS4xNSAxOS4xNSAwIDAwLS4wODMuMTkyYy0uMDE3LjAzOC0uMDM1LjA3Ni0uMDUuMTE1LS4wMDguMDE2LS4wMTQuMDM0LS4wMjEuMDUxLS4wMzUuMDgzLS4wNjcuMTY3LS4xLjI1M2wtLjA1MS4xMzRjLS4wNC4xMS0uMDc3LjIyLS4xMTMuMzNsLS4wMi4wNTdjMCAuMDAyIDAgLjAwNS0uMDAyLjAwN2wtLjAwOC4wMjZjLS4wMzIuMS0uMDYuMi0uMDkuMzAxbC0uMDIzLjA4OWMtLjAyNy4xLS4wNTIuMi0uMDc1LjMwMWwtLjAwNy4wM2E3LjYzIDcuNjMgMCAwMC0uMDU3LjI2N2wtLjAwOC4wNDhjLS4wMTUuMDc0LS4wMjYuMTQ4LS4wMzguMjIzTC4wODIgOC40Yy0uMDExLjA3OC0uMDIuMTU2LS4wMjkuMjM0LS4wMDYuMDUxLS4wMTMuMTAzLS4wMTcuMTU0YTYuNTcgNi41NyAwIDAwLS4wMi4yNmMtLjAwMy4wNDQtLjAwNy4wODYtLjAwOS4xMy0uMDA0LjEyOC0uMDA3LjI1Ny0uMDA3LjM4NnY0LjA1NmMwIDEuNDc4LjQyIDIuNzQxIDEuMTM4IDMuNjkyQTQuNzUgNC43NSAwIDAwMi43MyAxOC42N2w5LjAxNSA0Ljc1M2MtMS42NTYtLjg3NC0yLjcyOC0yLjY4NS0yLjczLTUuMDUxdi00LjA1NmMwLS4xMy4wMDQtLjI2LjAxLS4zOS4wMDItLjA0My4wMDYtLjA4NS4wMS0uMTI4LjAwNS0uMDg4LjAxLS4xNzQuMDE5LS4yNjFsLjAxNy0uMTU1Yy4wMS0uMDc3LjAxOC0uMTU1LjAyOS0uMjM0bC4wMjYtLjE2NGMuMDEzLS4wNzQuMDI1LS4xNS4wMzktLjIyMy4wMi0uMTA1LjA0LS4yMS4wNjQtLjMxM2wuMDA4LS4wMzFjLjAyMy0uMS4wNDgtLjIwMS4wNzUtLjMwMWwuMDIzLS4wODhjLjAyOC0uMS4wNTgtLjIwMi4wOS0uMzAybC4wMDgtLjAyNS4wMjEtLjA2M2MuMDM2LS4xMS4wNzMtLjIyLjExMy0uMzNsLjA1Mi0uMTM0Yy4wMzEtLjA4NS4wNjUtLjE2OS4xLS4yNTMuMDIyLS4wNTYuMDQ3LS4xMTEuMDctLjE2NmExMy44NTYgMTMuODU2IDAgMDEuMTY0LS4zNThjLjAzLS4wNjMuMDYtLjEyNi4wOTItLjE4OGwuMDg4LS4xNzJhOS4yMiA5LjIyIDAgMDEuMTg3LS4zMzhsLjA5Ni0uMTY0Yy4wMzQtLjA1Ny4wNjktLjExMi4xMDQtLjE2OGwuMS0uMTU5YTEwLjQ5IDEwLjQ5IDAgMDEuNTY3LS43ODZsLjEyMy0uMTU1LjExNi0uMTM5Yy4wNS0uMDU3LjA5OC0uMTE1LjE0OC0uMTcxYTE0LjA5MiAxNC4wOTIgMCAwMS4yNzItLjI5NyA5LjcwNiA5LjcwNiAwIDAxLjQzMi0uNDI1Yy4wODgtLjA4My4xNzctLjE2My4yNjgtLjI0MWwuMDU0LS4wNDhhMTAuMDggMTAuMDggMCAwMS41NTMtLjQzNWwuMDkyLS4wNjhjLjA3NS0uMDUzLjE1LS4xMDUuMjI2LS4xNTYuMDE5LS4wMTMuMDM4LS4wMjguMDYtLjA0YTkuMTggOS4xOCAwIDAxLjM2Mi0uMjI3Yy4wOC0uMDQ3LjE2LS4wOTQuMjQxLS4xMzlsLjExLS4wNThhNy42NDMgNy42NDMgMCAwMS41MjEtLjI1NmwuMTI2LS4wNTZhNy41MDkgNy41MDkgMCAwMS41NDYtLjIwOGwuMTA3LS4wMzdjLjExLS4wMzYuMjItLjA2OS4zMy0uMWwuNjMtLjE3MmMuMDk1LS4wMjYuMTkxLS4wNS4yODctLjA3MmwuMDk3LS4wMmMuMDYyLS4wMTQuMTI1LS4wMjkuMTg3LS4wNGwuMTE0LS4wMThjLjA1NS0uMDEuMTEtLjAyLjE2Ni0uMDI4LjA0LS4wMDYuMDgtLjAxLjEyLS4wMTQuMDUzLS4wMDcuMTA1LS4wMTQuMTU3LS4wMTlsLjA4My0uMDA2Yy4wNjEtLjAwNS4xMjMtLjAxLjE4NC0uMDEzLjAzNC0uMDAzLjA2Ny0uMDAzLjEwMS0uMDA0bC4xNi0uMDA2aC4xMWEzLjE4NyAzLjE4NyAwIDAxLjI2MS4wMDhsLjE1My4wMS4wNjcuMDA3Yy4wNjQuMDA2LjEyOC4wMTMuMTkyLjAyMmwuMDQzLjAwNWE1LjIzMiA1LjIzMiAwIDAxLjI4MS4wNDdsLjE0MS4wM2MuMDczLjAxNi4xNDYuMDM1LjIxOC4wNTNsLjA3LjAxOWMuMDk0LjAyNi4xODcuMDU1LjI3OC4wODdsLjA2Ny4wMjVhNC4zMjYgNC4zMjYgMCAwMS40NDkuMTlsLjE0My4wNzJMMTEuNjE3LjU3NnoiPjwvcGF0aD48L3N2Zz4=',
    openrouter: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPk9wZW5Sb3V0ZXI8L3RpdGxlPjxwYXRoIGQ9Ik0xOC42NTQgMy44N2E1LjA4NyA1LjA4NyAwIDExMCAxMC4xNzRMMjMuNyAxOS4wOWMuNjQuNjQxLjE4NyAxLjczNy0uNzIgMS43MzdIOC40OGE4LjQ3OSA4LjQ3OSAwIDAxMC0xNi45NThoMTAuMTc1ek04LjQ3OSA3LjI2YTUuMDg3IDUuMDg3IDAgMTAwIDEwLjE3NiA1LjA4NyA1LjA4NyAwIDAwMC0xMC4xNzV6IiBmaWxsPSIjQzhGRjAwIj48L3BhdGg+PC9zdmc+',
    iflytek: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlNwYXJrPC90aXRsZT48cGF0aCBkPSJNMiAxMy4wOEMyIDkuMTgyIDQuNzcyIDYuMzY3IDkuMzIgMi4xMjJjLS42NSA3Ljg4MyA2LjQxIDguMjcyIDUuMDIzIDEyLjIxNC0uOTkgMi44MTUtNC4yNDQgMS45NDktNC41OSAxLjM0MiAwIDAgMS4yMTIuMzQ3IDEuMzg1LS44NjYuMTc0LTEuMjEzLTIuMjUyLTEuODYyLTMuODEtNC45MzctMi42IDIuOTg4LS45NTQgOS4wMDggNC4yIDkuMDA4IDQuNzY0IDAgNi41ODMtNC45MzcgNC44OTQtOC4wOTkgMCAwIDQuMDcxLjY5MyA0LjQxOCAzLjgxMS4zNDYgMy4xMTktMy42MzggOC41MzMtOS4wOTUgOC40MDNDNi4yODggMjIuODY4IDIgMTguODQgMiAxMy4wOHoiIGZpbGw9IiMzREM4RjkiPjwvcGF0aD48cGF0aCBkPSJNMTcuODUyIDYuMTA3TDExLjYxNSAwYy0uNTIgNS45MzMuODY2IDguMzc0IDQuODk0IDkuNDg1IDIuNzI5Ljc1MyAzLjMwNyAxLjA0IDQuNTA0IDIuNzcyLS4zMzgtMi40MDctLjc4LTMuODEyLTMuMTYxLTYuMTV6IiBmaWxsPSIjRUEwMTAwIj48L3BhdGg+PHBhdGggY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNOS4wMzMgMTguMzIzYy43MDkuMzU0IDEuNTQyLjU2IDIuNDk1LjU2IDQuNzY0IDAgNi41ODMtNC45MzcgNC44OTQtOC4wOTkgMCAwIDQuMDcxLjY5MyA0LjQxOCAzLjgxMS4xNTYgMS40MDMtLjU2NSAzLjI3LTEuOTAyIDQuODktMy40NTggMS41Ny03LjI5Ljg0LTkuOTA1LTEuMTYyeiIgZmlsbD0iIzE2NTJEOCIgZmlsbC1ydWxlPSJldmVub2RkIj48L3BhdGg+PC9zdmc+',
    sensenova: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlNlbnNlTm92YTwvdGl0bGU+PHBhdGggZD0iTTIzIDguMzMzaC03LjMzM3Y3LjMzNEgyM1Y4LjMzM3oiIGZpbGw9IiMwNkZEQjciPjwvcGF0aD48cGF0aCBkPSJNMSAxdjE0LjY2N2g3LjMzM1Y4LjMzM2g3LjMzNFYxSDF6IiBmaWxsPSIjNUIyQUQ4Ij48L3BhdGg+PHBhdGggZD0iTTE0LjAzOCA0LjMzM2guMTdsMS40NTkgMS40NTZ2LjE3bC0xLjYzLTEuNjI2ek0xMy4yMjQgNC4zMzNoLjE3bDIuMjczIDIuMjY4di4xN2wtMi40NDMtMi40Mzh6TTEyLjQxIDQuMzMzaC4xN2wzLjA4NyAzLjA4di4xN2wtMy4yNTctMy4yNXpNMTEuNTk2IDQuMzMzaC4xN2wzLjkgMy44OTJ2LjEwOGgtLjA2bC00LjAxLTR6TTEwLjc4MiA0LjMzM2guMTdsNC4wMSA0aC0uMTdsLTQuMDEtNHpNOS45NjggNC4zMzNoLjE3bDQuMDA5IDRoLS4xN2wtNC4wMS00ek05LjE1NCA0LjMzM2guMTdsNC4wMDkgNGgtLjE3bC00LjAxLTR6TTguMzQgNC4zMzNoLjE3bDQuMDEgNGgtLjE3bC00LjAxLTR6TTcuNTIxIDQuMzMzaC4xN2w0LjAxIDRoLS4xN2wtNC4wMS00ek02LjcwNyA0LjMzM2guMTdsNC4wMSA0aC0uMTdsLTQuMDEtNHpNNS44OTIgNC4zMzNoLjE3bDQuMDA5IDRoLS4xN2wtNC4wMS00ek01LjA3NyA0LjMzM2guMTdsNC4wMSA0aC0uMTdsLTQuMDEtNHpNNC4zMzMgNC40MDN2LS4wN2guMWw0LjAxIDRoLS4xMXYuMDZsLTQtMy45OXpNNC4zMzMgNS4yMTV2LS4xN2w0IDMuOTkxdi4xN2wtNC0zLjk5ek00LjMzMyA2LjAyN3YtLjE3bDQgMy45OTF2LjE3bC00LTMuOTl6TTQuMzMzIDYuODR2LS4xN2w0IDMuOTl2LjE3bC00LTMuOTl6TTQuMzMzIDcuNjUydi0uMTdsNCAzLjk5di4xN2wtNC0zLjk5ek00LjMzMyA4LjQ2NHYtLjE3bDQgMy45OXYuMTdsLTQtMy45OXpNNC4zMzMgOS4yNzZ2LS4xN2w0IDMuOTkxdi4xN2wtNC0zLjk5MXpNNC4zMzMgMTAuMDg4di0uMTdsNCAzLjk5MXYuMTdsLTQtMy45OTF6TTQuMzMzIDEwLjl2LS4xN2w0IDMuOTkxdi4xN2wtNC0zLjk5MXpNNC4zMzMgMTEuNzEydi0uMTdsNCAzLjk5MXYuMTM0aC0uMDM2bC0zLjk2NC0zLjk1NXpNNC4zMzMgMTIuNTI2di0uMTdsMy4zMTggMy4zMWgtLjE3bC0zLjE0OC0zLjE0ek00LjMzMyAxMy4zNHYtLjE2OWwyLjUwMiAyLjQ5NmgtLjE3TDQuMzMzIDEzLjM0ek00LjMzMyAxNC4xNTJ2LS4xNjlsMS42ODggMS42ODRoLS4xN2wtMS41MTgtMS41MTR6TTQuMzMzIDE0Ljk2NXYtLjE3bC44NzQuODcyaC0uMTdsLS43MDQtLjcwMnpNMTUuNjY3IDUuMTQ2bC0uODE1LS44MTNoLjE3bC42NDUuNjQ0di4xNjl6IiBmaWxsPSIjMDZGREI3Ij48L3BhdGg+PHBhdGggZD0iTTIzIDE1LjY2N2gtNy4zMzNWMjNIMjN2LTcuMzMzeiIgZmlsbD0iIzVCMkFEOCI+PC9wYXRoPjxwYXRoIGQ9Ik0xNS42NjcgMTUuNjY3SDguMzMzVjIzaDcuMzM0di03LjMzM3oiIGZpbGw9IiMwNkZEQjciPjwvcGF0aD48L3N2Zz4=',
    kilocode: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+S2lsbyBDb2RlPC90aXRsZT48cGF0aCBkPSJNMCAwdjI0aDI0VjBIMHptMjIuMjIyIDIyLjIyMkgxLjc3OFYxLjc3OGgyMC40NDR2MjAuNDQ0em0tNy41NTUtNC45NjRoMi4yMjJ2MS43NzhoLTIuNzk0TDEyLjg5IDE3Ljgzdi0yLjc5NGgxLjc3OHYyLjIyMnptNCAwaC0xLjc3OHYtMi4yMjJoLTIuMjIydi0xLjc3OGgyLjc5M2wxLjIwNyAxLjIwN3YyLjc5M3ptLTcuNTU2LTIuNTkxSDkuMzMzdi0xLjc3OGgxLjc3OHYxLjc3OHptLTUuNzc4LTEuNzc4aDEuNzc4djRoNHYxLjc3OEg2LjU0TDUuMzMzIDE3LjQ2VjEyLjg5em0xMy4zMzQtMy41NTZ2MS43NzhoLTUuNzc4VjkuMzMzaDEuOTg3VjcuMTExaC0xLjk4N1Y1LjMzM2gyLjU1OGwxLjIwNiAxLjIwN3YyLjc5M2gyLjAxNHptLTExLjU1Ni0yaDIuMjIybDEuNzc4IDEuNzc4djJIOS4zMzN2LTJINy4xMTF2Mkg1LjMzM1Y1LjMzM2gxLjc3OHYyem00IDBIOS4zMzN2LTJoMS43Nzh2MnoiPjwvcGF0aD48L3N2Zz4=',
    liquid: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+TGlxdWlkPC90aXRsZT48cGF0aCBkPSJNMTIuMDI4IDguNTQ2bC0uMDA4LjAwNSAzLjAzIDUuMjVhMy45NCAzLjk0IDAgMDEuNjQzIDIuMTYyYzAgLjc1NC0uMjEyIDEuNDYtLjU4IDIuMDYybDYuMTczLTEuOTkxTDExLjYzIDAgOS4zMDQgMy44NzJsMi43MjQgNC42NzR6TTYuODM3IDI0bDQuODUtNC4wNTNoLS4wMTNjLTIuMjE5IDAtNC4wMTctMS43ODQtNC4wMTctMy45ODQgMC0uNzk0LjIzNS0xLjUzNC42NC0yLjE1NmwyLjg2NS00Ljk3Ni0yLjM4MS00LjA4N0wyIDE2LjAzNCA2LjgzIDI0aC4wMDd6TTEzLjczNyAxOS4zODJoLS4wMDFMOC4yMjIgMjRoOC4xODJsNC4xNDgtNi43NjktNi44MTUgMi4xNTF6Ij48L3BhdGg+PC9zdmc+',
    reflection: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMUUzMjA3IiB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlJlZmxlY3Rpb248L3RpdGxlPjxwYXRoIGQ9Ik0yNCAxMmE1LjcxOCA1LjcxOCAwIDEgMS0xMS40MzcgMEE1LjcxOCA1LjcxOCAwIDAgMSAyNCAxMk01LjcxOCA2LjI4MmE1LjcxOCA1LjcxOCAwIDEgMCAwIDExLjQzNiA1LjcxOCA1LjcxOCAwIDAgMCAwLTExLjQzNk0xMC4zMSAxMmE0LjU5MSA0LjU5MSAwIDEgMS05LjE4MiAwIDQuNTkxIDQuNTkxIDAgMCAxIDkuMTgyIDAiPjwvcGF0aD48L3N2Zz4=',
    upstage: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlVwc2F0ZTwvdGl0bGU+PHBhdGggZD0iTTE5Ljc2MyAwbC0uMzczIDEuMjk3aDIuNTk0TDIyLjM1NCAwaC0yLjU5MXpNMTYuMTkyIDIuMjdsLS4zNzYgMS4yOThoNS41MmwuMzctMS4yOThoLTUuNTE0ek0xMi44OTcgNC41NGwtLjM3NiAxLjI5OGg4LjE2NmwuMzctMS4yOThoLTguMTZ6TTIuODUgNi44MWwtLjM3NyAxLjI5OGgxNy41NjVsLjM3LTEuMjk3SDIuODQ4ek0zLjg4NCA5LjA4MWwtLjM3NiAxLjI5N0gxOS4zOWwuMzctMS4yOTdIMy44ODJ6TTQuMDg4IDI0bC4zNzYtMS4yOTdIMS44NjZMMS41IDI0aDIuNTg4ek03LjY2MiAyMS43M2wuMzc2LTEuMjk3SDIuNTE1TDIuMTUgMjEuNzNoNS41MTN6TTEwLjk1NyAxOS40NTlsLjM3Ni0xLjI5N2gtOC4xN2wtLjM2NiAxLjI5N2g4LjE2ek0yMS4wMDUgMTcuMTg5bC4zNzYtMS4yOTdIMy44MTJsLS4zNjYgMS4yOTdoMTcuNTU5ek0xOS45NjcgMTQuOTE5bC4zNzYtMS4yOTdINC40NjFsLS4zNjYgMS4yOTdoMTUuODcyek0xOC43ODYgMTIuNjQ5bC4zNzYtMS4yOTdINC4yNmwtLjM2NiAxLjI5N2gxNC44OTN6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtdXBzYXRlLV9SXzBfKSI+PC9wYXRoPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImxvYmUtaWNvbnMtdXBzYXRlLV9SXzBfIiB4MT0iMTEuOTI3IiB4Mj0iMTEuOTI3IiB5Mj0iMjQiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI0FFQkNGRSI+PC9zdG9wPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzgwNURGQSI+PC9zdG9wPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjwvc3ZnPg==',
    siliconcloud: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlNpbGljb25DbG91ZDwvdGl0bGU+PHBhdGggY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNMjIuOTU2IDYuNTIxSDEyLjUyMmMtLjU3NyAwLTEuMDQ0LjQ2OC0xLjA0NCAxLjA0NHYzLjEzYzAgLjU3Ny0uNDY2IDEuMDQ0LTEuMDQzIDEuMDQ0SDEuMDQ0Yy0uNTc3IDAtMS4wNDQuNDY3LTEuMDQ0IDEuMDQ0djQuMTc0QzAgMTcuNTMzLjQ2NyAxOCAxLjA0NCAxOGgxMC40MzRjLjU3NyAwIDEuMDQ0LS40NjcgMS4wNDQtMS4wNDN2LTMuMTNjMC0uNTc4LjQ2Ni0xLjA0NCAxLjA0My0xLjA0NGg5LjM5MWMuNTc3IDAgMS4wNDQtLjQ2NyAxLjA0NC0xLjA0NFY3LjU2NWMwLS41NzYtLjQ2Ny0xLjA0NC0xLjA0NC0xLjA0NHoiIGZpbGw9IiM2RTI5RjYiIGZpbGwtcnVsZT0iZXZlbm9kZCI+PC9wYXRoPjwvc3ZnPg==',
    cline: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+Q2xpbmU8L3RpdGxlPjxwYXRoIGQ9Ik0xNy4wMzUgMy45OTFjMi43NSAwIDQuOTggMi4yNCA0Ljk4IDUuMDAzdjEuNjY3bDEuNDUgMi44OTZhMS4wMSAxLjAxIDAgMDEtLjAwMi45MDlsLTEuNDQ4IDIuODY0djEuNjY4YzAgMi43NjItMi4yMyA1LjAwMi00Ljk4IDUuMDAySDcuMDc0Yy0yLjc1MSAwLTQuOTgtMi4yNC00Ljk4LTUuMDAyVjE3LjMzbC0xLjQ4LTIuODU1YTEuMDEgMS4wMSAwIDAxLS4wMDMtLjkyN2wxLjQ4Mi0yLjg4N1Y4Ljk5NGMwLTIuNzYzIDIuMjMtNS4wMDMgNC45OC01LjAwM2g5Ljk2MnpNOC4yNjUgOS42YTIuMjc0IDIuMjc0IDAgMDAtMi4yNzQgMi4yNzR2NC4wNDJhMi4yNzQgMi4yNzQgMCAwMDQuNTQ3IDB2LTQuMDQyQTIuMjc0IDIuMjc0IDAgMDA4LjI2NSA5LjZ6bTcuMzI2IDBhMi4yNzQgMi4yNzQgMCAwMC0yLjI3NCAyLjI3NHY0LjA0MmEyLjI3NCAyLjI3NCAwIDEwNC41NDggMHYtNC4wNDJBMi4yNzQgMi4yNzQgMCAwMDE1LjU5IDkuNnoiPjwvcGF0aD48cGF0aCBkPSJNMTIuMDU0IDUuNTU4YTIuNzc5IDIuNzc5IDAgMTAwLTUuNTU4IDIuNzc5IDIuNzc5IDAgMDAwIDUuNTU4eiI+PC9wYXRoPjwvc3ZnPg==',
    ollama: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+T2xsYW1hPC90aXRsZT48cGF0aCBkPSJNNy45MDUgMS4wOWMuMjE2LjA4NS40MTEuMjI1LjU4OC40MS4yOTUuMzA2LjU0NC43NDQuNzM0IDEuMjYzLjE5MS41MjIuMzE1IDEuMS4zNjIgMS42OGE1LjA1NCA1LjA1NCAwIDAxMi4wNDktLjYzNmwuMDUxLS4wMDRjLjg3LS4wNyAxLjczLjA4NyAyLjQ4LjQ3NC4xMDEuMDUzLjIuMTEuMjk3LjE3LjA1LS41NjkuMTcyLTEuMTM0LjM2LTEuNjQ0LjE5LS41Mi40MzktLjk1Ny43MzMtMS4yNjRhMS42NyAxLjY3IDAgMDEuNTg5LS40MWMuMjU3LS4xLjUzLS4xMTguNzk2LS4wNDIuNDAxLjExNC43NDUuMzY4IDEuMDE2LjczNy4yNDguMzM3LjQzNC43NjkuNTYxIDEuMjg3LjIzLjkzNC4yNyAyLjE2My4xMTUgMy42NDVsLjA1My4wNC4wMjYuMDE5Yy43NTcuNTc2IDEuMjg0IDEuMzk3IDEuNTYzIDIuMzUuNDM1IDEuNDg3LjIxNiAzLjE1NS0uNTM0IDQuMDg4bC0uMDE4LjAyMS4wMDIuMDAzYy40MTcuNzYyLjY3IDEuNTY3LjcyNCAyLjRsLjAwMi4wM2MuMDY0IDEuMDY1LS4yIDIuMTM3LS44MTQgMy4xOWwtLjAwNy4wMS4wMS4wMjRjLjQ3MiAxLjE1Ny42MiAyLjMyMi40MzggMy40ODZsLS4wMDYuMDM5YS42NTEuNjUxIDAgMDEtLjc0Ny41MzYuNjQ4LjY0OCAwIDAxLS41NC0uNzQyYy4xNjctMS4wMzMuMDEtMi4wNjktLjQ4LTMuMTIzYS42NDMuNjQzIDAgMDEuMDQtLjYxN2wuMDA0LS4wMDZjLjYwNC0uOTI0Ljg1NC0xLjgzLjgtMi43Mi0uMDQ2LS43NzktLjMyNS0xLjU0NC0uOC0yLjI3M2EuNjQ0LjY0NCAwIDAxLjE4LS44ODZsLjAwOS0uMDA2Yy4yNDMtLjE1OS40NjctLjU2NS41OC0xLjEyYTQuMjI5IDQuMjI5IDAgMDAtLjA5NS0xLjk3NGMtLjIwNS0uNy0uNTgtMS4yODQtMS4xMDUtMS42ODMtLjU5NS0uNDU0LTEuMzgzLS42NzMtMi4zOC0uNjFhLjY1My42NTMgMCAwMS0uNjMyLS4zNzFjLS4zMTQtLjY2NS0uNzcyLTEuMTQxLTEuMzQzLTEuNDM2YTMuMjg4IDMuMjg4IDAgMDAtMS43NzItLjMzMmMtMS4yNDUuMDk5LTIuMzQzLjgwMS0yLjY3IDEuNjg2YS42NTIuNjUyIDAgMDEtLjYxLjQyNWMtMS4wNjcuMDAyLTEuODkzLjI1Mi0yLjQ5Ny43MDMtLjUyMi4zOS0uODc4LjkzNS0xLjA2NiAxLjU4OGE0LjA3IDQuMDcgMCAwMC0uMDY4IDEuODg2Yy4xMTIuNTU4LjMzMSAxLjAyLjU4MiAxLjI2OWwuMDA4LjAwN2MuMjEyLjIwNy4yNTcuNTMuMTA5Ljc4NS0uMzYuNjIyLS42MjkgMS41NDktLjY3MyAyLjQ0LS4wNSAxLjAxOC4xODYgMS45MDIuNzE5IDIuNTM2bC4wMTYuMDE5YS42NDMuNjQzIDAgMDEuMDk1LjY5Yy0uNTc2IDEuMjM2LS43NTMgMi4yNTItLjU2MiAzLjA1MmEuNjUyLjY1MiAwIDAxLTEuMjY5LjI5OGMtLjI0My0xLjAxOC0uMDc4LTIuMTg0LjQ3My0zLjQ5OGwuMDE0LS4wMzUtLjAwOC0uMDEyYTQuMzM5IDQuMzM5IDAgMDEtLjU5OC0xLjMwOWwtLjAwNS0uMDE5YTUuNzY0IDUuNzY0IDAgMDEtLjE3Ny0xLjc4NWMuMDQ0LS45MS4yNzgtMS44NDIuNjIyLTIuNTlsLjAxMi0uMDI2LS4wMDItLjAwMmMtLjI5My0uNDE4LS41MS0uOTUzLS42My0xLjU0NWwtLjAwNS0uMDI0YTUuMzUyIDUuMzUyIDAgMDEuMDkzLTIuNDljLjI2Mi0uOTE1Ljc3Ny0xLjcwMSAxLjUzNi0yLjI2OS4wNi0uMDQ1LjEyMy0uMDkuMTg2LS4xMzItLjE1OS0xLjQ5My0uMTE5LTIuNzMuMTEyLTMuNjcuMTI3LS41MTguMzE0LS45NS41NjItMS4yODcuMjctLjM2OC42MTQtLjYyMiAxLjAxNS0uNzM3LjI2Ni0uMDc2LjU0LS4wNTkuNzk3LjA0MnptNC4xMTYgOS4wOWMuOTM2IDAgMS44LjMxMyAyLjQ0Ni44NTUuNjMuNTI3IDEuMDA1IDEuMjM1IDEuMDA1IDEuOTQgMCAuODg4LS40MDYgMS41OC0xLjEzMyAyLjAyMi0uNjIuMzc1LTEuNDUxLjU1Ny0yLjQwMy41NTctMS4wMDkgMC0xLjg3MS0uMjU5LTIuNDkzLS43MzQtLjYxNy0uNDctLjk2My0xLjEzLS45NjMtMS44NDUgMC0uNzA3LjM5OC0xLjQxNyAxLjA1Ni0xLjk0Ni42NjgtLjUzNyAxLjU1LS44NDkgMi40ODUtLjg0OXptMCAuODk2YTMuMDcgMy4wNyAwIDAwLTEuOTE2LjY1Yy0uNDYxLjM3LS43MjIuODM1LS43MjIgMS4yNSAwIC40MjguMjEuODI5LjYxIDEuMTM0LjQ1NS4zNDcgMS4xMjQuNTQ4IDEuOTQzLjU0OC43OTkgMCAxLjQ3My0uMTQ3IDEuOTMyLS40MjYuNDYzLS4yOC43LS42ODYuNy0xLjI1NyAwLS40MjMtLjI0Ni0uODktLjY4My0xLjI1Ni0uNDg0LS40MDUtMS4xNC0uNjQzLTEuODY0LS42NDN6bS42NjIgMS4yMWwuMDA0LjAwNGMuMTIuMTUxLjA5NS4zNy0uMDU2LjQ5bC0uMjkyLjIzdi40NDZhLjM3NS4zNzUgMCAwMS0uMzc2LjM3My4zNzUuMzc1IDAgMDEtLjM3Ni0uMzczdi0uNDZsLS4yNzEtLjIxOGEuMzQ3LjM0NyAwIDAxLS4wNTItLjQ5LjM1My4zNTMgMCAwMS40OTQtLjA1MWwuMjE1LjE3Mi4yMi0uMTc0YS4zNTMuMzUzIDAgMDEuNDkuMDUxem0tNS4wNC0xLjkxOWMuNDc4IDAgLjg2Ny4zOS44NjcuODcxYS44Ny44NyAwIDAxLS44NjguODcxLjg3Ljg3IDAgMDEtLjg2Ny0uODcuODcuODcgMCAwMS44NjctLjg3MnptOC43MDYgMGMuNDggMCAuODY4LjM5Ljg2OC44NzFhLjg3Ljg3IDAgMDEtLjg2OC44NzEuODcuODcgMCAwMS0uODY3LS44Ny44Ny44NyAwIDAxLjg2Ny0uODcyek03LjQ0IDIuM2wtLjAwMy4wMDJhLjY1OS42NTkgMCAwMC0uMjg1LjIzOGwtLjAwNS4wMDZjLS4xMzguMTg5LS4yNTguNDY3LS4zNDguODMyLS4xNy42OTItLjIxNiAxLjYzMS0uMTI0IDIuNzgyLjQzLS4xMjguODk5LS4yMDggMS40MDQtLjIzN2wuMDEtLjAwMS4wMTktLjAzNGMuMDQ2LS4wODIuMDk1LS4xNjEuMTQ4LS4yMzkuMTIzLS43NzEuMDIyLTEuNjkyLS4yNTMtMi40NDQtLjEzNC0uMzY0LS4yOTctLjY1LS40NTMtLjgxM2EuNjI4LjYyOCAwIDAwLS4xMDctLjA5TDcuNDQgMi4zem05LjE3NC4wNGwtLjAwMi4wMDFhLjYyOC42MjggMCAwMC0uMTA3LjA5Yy0uMTU2LjE2My0uMzIuNDUtLjQ1My44MTQtLjI5Ljc5NC0uMzg3IDEuNzc2LS4yMyAyLjU3MmwuMDU4LjA5Ny4wMDguMDE0aC4wM2E1LjE4NCA1LjE4NCAwIDAxMS40NjYuMjEyYy4wODYtMS4xMjQuMDM4LTIuMDQzLS4xMjgtMi43MjItLjA5LS4zNjUtLjIxLS42NDMtLjM0OS0uODMybC0uMDA0LS4wMDZhLjY1OS42NTkgMCAwMC0uMjg1LS4yMzloLS4wMDR6Ij48L3BhdGg+PC9zdmc+',
    lmstudio: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+TE0gU3R1ZGlvPC90aXRsZT48cGF0aCBkPSJNMi44NCAyYTEuMjczIDEuMjczIDAgMTAwIDIuNTQ3aDE0LjEwN2ExLjI3MyAxLjI3MyAwIDEwMC0yLjU0N0gyLjg0ek03LjkzNSA1LjMzYTEuMjczIDEuMjczIDAgMDAwIDIuNTQ4SDIyLjA0YTEuMjc0IDEuMjc0IDAgMDAwLTIuNTQ3SDcuOTM1ek0zLjYyNCA5LjkzNWMwLS43MDQuNTctMS4yNzQgMS4yNzQtMS4yNzRoMTQuMTA2YTEuMjc0IDEuMjc0IDAgMDEwIDIuNTQ3SDQuODk4Yy0uNzAzIDAtMS4yNzQtLjU3LTEuMjc0LTEuMjczek0xLjI3MyAxMi4xODhhMS4yNzMgMS4yNzMgMCAxMDAgMi41NDdIMTUuMzhhMS4yNzQgMS4yNzQgMCAwMDAtMi41NDdIMS4yNzN6TTMuNjI0IDE2Ljc5MmMwLS43MDQuNTctMS4yNzQgMS4yNzQtMS4yNzRoMTQuMTA2YTEuMjczIDEuMjczIDAgMTEwIDIuNTQ3SDQuODk4Yy0uNzAzIDAtMS4yNzQtLjU3LTEuMjc0LTEuMjczek0xMy4wMjkgMTguODQ5YTEuMjczIDEuMjczIDAgMTAwIDIuNTQ3aDkuNjk4YTEuMjczIDEuMjczIDAgMTAwLTIuNTQ3aC05LjY5OHoiIGZpbGwtb3BhY2l0eT0iLjMiPjwvcGF0aD48cGF0aCBkPSJNMi44NCAyYTEuMjczIDEuMjczIDAgMTAwIDIuNTQ3aDEwLjI4N2ExLjI3NCAxLjI3NCAwIDAwMC0yLjU0N0gyLjg0ek03LjkzNSA1LjMzYTEuMjczIDEuMjczIDAgMDAwIDIuNTQ4SDE4LjIyYTEuMjc0IDEuMjc0IDAgMDAwLTIuNTQ3SDcuOTM1ek0zLjYyNCA5LjkzNWMwLS43MDQuNTctMS4yNzQgMS4yNzQtMS4yNzRoMTAuMjg2YTEuMjczIDEuMjczIDAgMDEwIDIuNTQ3SDQuODk4Yy0uNzAzIDAtMS4yNzQtLjU3LTEuMjc0LTEuMjczek0xLjI3MyAxMi4xODhhMS4yNzMgMS4yNzMgMCAxMDAgMi41NDdIMTEuNTZhMS4yNzQgMS4yNzQgMCAwMDAtMi41NDdIMS4yNzN6TTMuNjI0IDE2Ljc5MmMwLS43MDQuNTctMS4yNzQgMS4yNzQtMS4yNzRoMTAuMjg2YTEuMjczIDEuMjczIDAgMTEwIDIuNTQ3SDQuODk4Yy0uNzAzIDAtMS4yNzQtLjU3LTEuMjc0LTEuMjczek0xMy4wMjkgMTguODQ5YTEuMjczIDEuMjczIDAgMTAwIDIuNTQ3aDUuNzhhMS4yNzMgMS4yNzMgMCAxMDAtMi41NDdoLTUuNzh6Ij48L3BhdGg+PC9zdmc+',
    azureai: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkF6dXJlQUk8L3RpdGxlPjxwYXRoIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTE2LjIzMyAwYy43MTMgMCAxLjM0NS41NTEgMS41NzIgMS4zMjkuMjI3Ljc3OCAxLjU1NSA1LjU5IDEuNTU1IDUuNTl2OS41NjJoLTQuODEzTDE0LjY0NSAwaDEuNTg4eiIgZmlsbD0idXJsKCNsb2JlLWljb25zLWF6dXJlLWFpLTAtX1JfMF8pIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjwvcGF0aD48cGF0aCBkPSJNMjMuMjk4IDcuNDdjMC0uMzQtLjI3NS0uNi0uNi0uNmgtMi44MzVhMy42MTcgMy42MTcgMCAwMC0zLjYxNCAzLjYxNXY1Ljk5NmgzLjQzNmEzLjYxNyAzLjYxNyAwIDAwMy42MTMtMy42MTRWNy40N3oiIGZpbGw9InVybCgjbG9iZS1pY29ucy1henVyZS1haS0xLV9SXzBfKSI+PC9wYXRoPjxwYXRoIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTE2LjIzMyAwYS45ODIuOTgyIDAgMDAtLjk4OS45ODlsLS4wOTcgMTguMTk4QTQuODE0IDQuODE0IDAgMDExMC4zMzQgMjRIMS42YS41OTcuNTk3IDAgMDEtLjU2Ny0uNzk0bDctMTkuOTgxQTQuODE5IDQuODE5IDAgMDExMi41NyAwaDMuNjc5LS4wMTZ6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtYXp1cmUtYWktMi1fUl8wXykiIGZpbGwtcnVsZT0iZXZlbm9kZCI+PC9wYXRoPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImxvYmUtaWNvbnMtYXp1cmUtYWktMC1fUl8wXyIgeDE9IjE4LjI0MiIgeDI9IjE0LjE5MSIgeTE9IjE2LjgzNyIgeTI9Ii42MTYiPjxzdG9wIHN0b3AtY29sb3I9IiM3MTI1NzUiPjwvc3RvcD48c3RvcCBvZmZzZXQ9Ii4wOSIgc3RvcC1jb2xvcj0iIzlBMjg4NCI+PC9zdG9wPjxzdG9wIG9mZnNldD0iLjE4IiBzdG9wLWNvbG9yPSIjQkYyQzkyIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIuMjciIHN0b3AtY29sb3I9IiNEQTJFOUMiPjwvc3RvcD48c3RvcCBvZmZzZXQ9Ii4zNCIgc3RvcC1jb2xvcj0iI0VCMzBBMiI+PC9zdG9wPjxzdG9wIG9mZnNldD0iLjQiIHN0b3AtY29sb3I9IiNGMTMxQTUiPjwvc3RvcD48c3RvcCBvZmZzZXQ9Ii41IiBzdG9wLWNvbG9yPSIjRUMzMEEzIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIuNjEiIHN0b3AtY29sb3I9IiNERjJGOUUiPjwvc3RvcD48c3RvcCBvZmZzZXQ9Ii43MiIgc3RvcC1jb2xvcj0iI0M5MkQ5NiI+PC9zdG9wPjxzdG9wIG9mZnNldD0iLjgzIiBzdG9wLWNvbG9yPSIjQUEyQThBIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIuOTUiIHN0b3AtY29sb3I9IiM4MzI2N0MiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM3MTI1NzUiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImxvYmUtaWNvbnMtYXp1cmUtYWktMS1fUl8wXyIgeDE9IjE5Ljc4MiIgeDI9IjE5Ljc4MiIgeTE9Ii4zNCIgeTI9IjIzLjIyMiI+PHN0b3Agc3RvcC1jb2xvcj0iI0RBN0VEMCI+PC9zdG9wPjxzdG9wIG9mZnNldD0iLjA4IiBzdG9wLWNvbG9yPSIjQjE3QkQ1Ij48L3N0b3A+PHN0b3Agb2Zmc2V0PSIuMTkiIHN0b3AtY29sb3I9IiM4Nzc4REIiPjwvc3RvcD48c3RvcCBvZmZzZXQ9Ii4zIiBzdG9wLWNvbG9yPSIjNjI3NkUxIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIuNDEiIHN0b3AtY29sb3I9IiM0NTc0RTUiPjwvc3RvcD48c3RvcCBvZmZzZXQ9Ii41NCIgc3RvcC1jb2xvcj0iIzJFNzJFOCI+PC9zdG9wPjxzdG9wIG9mZnNldD0iLjY3IiBzdG9wLWNvbG9yPSIjMUQ3MUVCIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIuODEiIHN0b3AtY29sb3I9IiMxNDcxRUMiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMxMTcxRUQiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImxvYmUtaWNvbnMtYXp1cmUtYWktMi1fUl8wXyIgeDE9IjE4LjQwNCIgeDI9IjMuMjM2IiB5MT0iLjg1OSIgeTI9IjI1LjE4MyI+PHN0b3Agc3RvcC1jb2xvcj0iI0RBN0VEMCI+PC9zdG9wPjxzdG9wIG9mZnNldD0iLjA1IiBzdG9wLWNvbG9yPSIjQjc3QkQ0Ij48L3N0b3A+PHN0b3Agb2Zmc2V0PSIuMTEiIHN0b3AtY29sb3I9IiM5MDc5REEiPjwvc3RvcD48c3RvcCBvZmZzZXQ9Ii4xOCIgc3RvcC1jb2xvcj0iIzZFNzdERiI+PC9zdG9wPjxzdG9wIG9mZnNldD0iLjI1IiBzdG9wLWNvbG9yPSIjNTE3NUUzIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIuMzMiIHN0b3AtY29sb3I9IiMzOTczRTciPjwvc3RvcD48c3RvcCBvZmZzZXQ9Ii40MiIgc3RvcC1jb2xvcj0iIzI3NzJFOSI+PC9zdG9wPjxzdG9wIG9mZnNldD0iLjU0IiBzdG9wLWNvbG9yPSIjMUE3MUVCIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIuNjgiIHN0b3AtY29sb3I9IiMxMzcxRUMiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMxMTcxRUQiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48L3N2Zz4=',
    vertexai: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlZlcnRleEFJPC90aXRsZT48cGF0aCBkPSJNMTEuOTk1IDIwLjIxNmExLjg5MiAxLjg5MiAwIDEwMCAzLjc4NSAxLjg5MiAxLjg5MiAwIDAwMC0zLjc4NXptMCAyLjgwNmEuOTI3LjkyNyAwIDExLjkyNy0uOTE0LjkxNC45MTQgMCAwMS0uOTI3LjkxNHoiIGZpbGw9IiM0Mjg1RjQiPjwvcGF0aD48cGF0aCBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0yMS42ODcgMTQuMTQ0Yy4yMzcuMDM4LjQ1Mi4xNi42MDUuMzQ0YS45NzguOTc4IDAgMDEtLjE4IDEuM2wtOC4yNCA2LjA4MmExLjg5MiAxLjg5MiAwIDAwLTEuMTQ3LTEuNTA4bDguMjgtNi4wOGEuOTkxLjk5MSAwIDAxLjY4Mi0uMTM4eiIgZmlsbD0iIzY2OURGNiIgZmlsbC1ydWxlPSJldmVub2RkIj48L3BhdGg+PHBhdGggY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNMTAuMTIyIDIxLjg0MmwtOC4yMTctNi4wNjZhLjk1Mi45NTIgMCAwMS0uMjA2LTEuMjg3Ljk3OC45NzggMCAwMTEuMjg3LS4yMDZsOC4yOCA2LjA4YTEuODkzIDEuODkzIDAgMDAtMS4xNDQgMS40Nzl6IiBmaWxsPSIjQUVDQkZBIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjwvcGF0aD48cGF0aCBkPSJNNC4yNzMgNC40NzVhLjk3OC45NzggMCAwMS0uOTY1LS45NjVWMS4wOWEuOTc4Ljk3OCAwIDExMS45NDMgMHYyLjQyYS45NzguOTc4IDAgMDEtLjk3OC45NjV6TTQuMjQ3IDEzLjAzNGEuOTc4Ljk3OCAwIDEwMC0xLjk1Ni45NzguOTc4IDAgMDAwIDEuOTU2ek00LjI0NyAxMC4xOWEuOTc4Ljk3OCAwIDEwMC0xLjk1Ni45NzguOTc4IDAgMDAwIDEuOTU2ek00LjI0NyA3LjMzMmEuOTc4Ljk3OCAwIDEwMC0xLjk1Ni45NzguOTc4IDAgMDAwIDEuOTU2eiIgZmlsbD0iI0FFQ0JGQSI+PC9wYXRoPjxwYXRoIGQ9Ik0xOS43MTggNy4zMDdhLjk3OC45NzggMCAwMS0uOTY1LS45Nzl2LTIuNDJhLjk2NS45NjUgMCAwMTEuOTMgMHYyLjQyYS45NjQuOTY0IDAgMDEtLjk2NS45Nzl6TTE5Ljc0MyAxMy4wNDdhLjk3OC45NzggMCAxMDAtMS45NTYuOTc4Ljk3OCAwIDAwMCAxLjk1NnpNMTkuNzQzIDEwLjE1MWEuOTc4Ljk3OCAwIDEwMC0xLjk1Ni45NzguOTc4IDAgMDAwIDEuOTU2ek0xOS43NDMgMi4wNjhhLjk3OC45NzggMCAxMDAtMS45NTYuOTc4Ljk3OCAwIDAwMCAxLjk1NnoiIGZpbGw9IiM0Mjg1RjQiPjwvcGF0aD48cGF0aCBkPSJNMTEuOTk1IDE1LjkxN2EuOTc4Ljk3OCAwIDAxLS45NjUtLjk2NXYtMi40NTlhLjk3OC45NzggMCAwMTEuOTQzIDB2Mi40MzNhLjk3Ni45NzYgMCAwMS0uOTc4Ljk5MXpNMTEuOTk1IDE4Ljc2MmEuOTc4Ljk3OCAwIDEwMC0xLjk1Ni45NzguOTc4IDAgMDAwIDEuOTU2ek0xMS45OTUgMTAuNjRhLjk3OC45NzggMCAxMDAtMS45NTYuOTc4Ljk3OCAwIDAwMCAxLjk1NnpNMTEuOTk1IDcuNzgzYS45NzguOTc4IDAgMTAwLTEuOTU2Ljk3OC45NzggMCAwMDAgMS45NTZ6IiBmaWxsPSIjNjY5REY2Ij48L3BhdGg+PHBhdGggZD0iTTE1Ljg1NiAxMC4xNzdhLjk3OC45NzggMCAwMS0uOTY1LS45NjV2LTIuNDJhLjk3Ny45NzcgMCAwMTEuNzAyLS43NjMuOTc5Ljk3OSAwIDAxLjI0MS43NjN2Mi40MmEuOTc4Ljk3OCAwIDAxLS45NzguOTY1ek0xNS44NjkgNC45MTNhLjk3OC45NzggMCAxMDAtMS45NTYuOTc4Ljk3OCAwIDAwMCAxLjk1NnpNMTUuODY5IDE1Ljg1M2EuOTc4Ljk3OCAwIDEwMC0xLjk1Ni45NzguOTc4IDAgMDAwIDEuOTU2ek0xNS44NjkgMTIuOTk2YS45NzguOTc4IDAgMTAwLTEuOTU2Ljk3OC45NzggMCAwMDAgMS45NTZ6IiBmaWxsPSIjNDI4NUY0Ij48L3BhdGg+PHBhdGggZD0iTTguMTIxIDE1Ljg1M2EuOTc4Ljk3OCAwIDEwMC0xLjk1Ni45NzguOTc4IDAgMDAwIDEuOTU2ek04LjEyMSA3Ljc4M2EuOTc4Ljk3OCAwIDEwMC0xLjk1Ni45NzguOTc4IDAgMDAwIDEuOTU2ek04LjEyMSA0LjkxM2EuOTc4Ljk3OCAwIDEwMC0xLjk1Ny45NzguOTc4IDAgMDAwIDEuOTU3ek04LjEzNCAxMi45OTZhLjk3OC45NzggMCAwMS0uOTc4LS45NFY5LjYxMWEuOTY1Ljk2NSAwIDAxMS45MyAwdjIuNDQ1YS45NjYuOTY2IDAgMDEtLjk1Mi45NHoiIGZpbGw9IiNBRUNCRkEiPjwvcGF0aD48L3N2Zz4=',
    bedrock: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkJlZHJvY2s8L3RpdGxlPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0ibG9iZS1pY29ucy1iZWRyb2NrLV9SXzBfIiB4MT0iODAlIiB4Mj0iMjAlIiB5MT0iMjAlIiB5Mj0iODAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjNjM1MEZCIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSI1MCUiIHN0b3AtY29sb3I9IiMzRDhGRkYiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM5QUQ4RjgiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cGF0aCBkPSJNMTMuMDUgMTUuNTEzaDMuMDhjLjIxNCAwIC4zODkuMTc3LjM4OS4zOTR2MS44MmExLjcwNCAxLjcwNCAwIDAxMS4yOTYgMS42NjFjMCAuOTQzLS43NTUgMS43MDgtMS42ODUgMS43MDgtLjkzMSAwLTEuNjg2LS43NjUtMS42ODYtMS43MDggMC0uODA3LjU1NC0xLjQ4NCAxLjI5Ny0xLjY2MnYtMS40MjVoLTIuNjl2NC42NjNhLjM5NS4zOTUgMCAwMS0uMTg4LjMzOGwtMi42OSAxLjY0MWEuMzg1LjM4NSAwIDAxLS40MDUtLjAwMmwtNC45MjYtMy4wODZhLjM5NS4zOTUgMCAwMS0uMTg1LS4zMzZWMTYuM0wyLjE5NiAxNC44N0EuMzk1LjM5NSAwIDAxMiAxNC41NTVMMiAxNC41MjhWOS40MDZjMC0uMTQuMDczLS4yNy4xOTItLjM0bDIuNDY1LTEuNDYyVjQuNDQ4YzAtLjEyOS4wNjItLjI0OS4xNjUtLjMyMmwuMDIxLS4wMTRMOS43NyAxLjA1OGEuMzg1LjM4NSAwIDAxLjQwNyAwbDIuNjkgMS42NzVhLjM5NS4zOTUgMCAwMS4xODUuMzM2VjcuNmgzLjg1NlY1LjY4M2ExLjcwNCAxLjcwNCAwIDAxLTEuMjk2LTEuNjYyYzAtLjk0My43NTUtMS43MDggMS42ODUtMS43MDguOTMxIDAgMS42ODUuNzY1IDEuNjg1IDEuNzA4IDAgLjgwNy0uNTUzIDEuNDg0LTEuMjk2IDEuNjYydjIuMzExYS4zOTEuMzkxIDAgMDEtLjM4OS4zOTRoLTQuMjQ1djEuODA2aDYuNjI0YTEuNjkgMS42OSAwIDAxMS42NC0xLjMxM2MuOTMgMCAxLjY4NS43NjQgMS42ODUgMS43MDcgMCAuOTQzLS43NTQgMS43MDgtMS42ODUgMS43MDhhMS42OSAxLjY5IDAgMDEtMS42NC0xLjMxNEgxMy4wNXYxLjkzN2g0Ljk1M2wuOTE1IDEuMThhMS42NiAxLjY2IDAgMDEuODQtLjIyN2MuOTMxIDAgMS42ODUuNzY0IDEuNjg1IDEuNzA3IDAgLjk0My0uNzU0IDEuNzA4LTEuNjg1IDEuNzA4LS45MyAwLTEuNjg1LS43NjUtMS42ODUtMS43MDggMC0uMzQ2LjEwMi0uNjY4LjI3Ni0uOTM3bC0uNzI0LS45MzVIMTMuMDV2MS44MDZ6TTkuOTczIDEuODU2TDcuOTMgMy4xMjJWNi4wOWgtLjc3OFYzLjYwNEw1LjQzNSA0LjY2OXYyLjk0NWwyLjExIDEuMzZMOS43MTIgNy42MVY1LjMzNGguNzc4VjcuODNjMCAuMTM2LS4wNy4yNjMtLjE4NC4zMzVMNy45NjMgOS42Mzh2Mi4wODFsMS40MjIgMS4wMDktLjQ0Ni42NDYtMS40MDYtLjk5OC0xLjUzIDEuMDA1LS40MjMtLjY2IDEuNjA1LTEuMDU1di0xLjk5TDUuMDM4IDguMjlsLTIuMjYgMS4zNHYxLjY3NmwxLjk3Mi0xLjE4OS4zOTguNjc3LTIuMzcgMS40MjlWMTQuM2wyLjE2NiAxLjI1OCAyLjI3LTEuMzY4LjM5Ny42NzctMi4xNzYgMS4zMTFWMTkuM2wxLjg3NiAxLjE3NSAyLjM2NS0xLjQyNi4zOTguNjc4LTIuMDE3IDEuMjE2IDEuOTE4IDEuMjAxIDIuMjk4LTEuNDAzdi01Ljc4bC00Ljc1OCAyLjg5My0uNC0uNjc1IDUuMTU4LTMuMTM2VjMuMjg5TDkuOTcyIDEuODU2ek0xNi4xMyAxOC40N2EuOTEzLjkxMyAwIDAwLS45MDguOTJjMCAuNTA3LjQwNi45MTguOTA4LjkxOGEuOTEzLjkxMyAwIDAwLjkwNy0uOTE5LjkxMy45MTMgMCAwMC0uOTA3LS45MnptMy42My0zLjgxYS45MTMuOTEzIDAgMDAtLjkwOC45MmMwIC41MDguNDA2LjkyLjkwNy45MmEuOTEzLjkxMyAwIDAwLjkwOC0uOTIuOTEzLjkxMyAwIDAwLS45MDgtLjkyem0xLjU1NS00Ljk5YS45MTMuOTEzIDAgMDAtLjkwOC45MmMwIC41MDcuNDA3LjkxOC45MDguOTE4YS45MTMuOTEzIDAgMDAuOTA3LS45MTkuOTEzLjkxMyAwIDAwLS45MDctLjkyek0xNy4yOTYgMy4xYS45MTMuOTEzIDAgMDAtLjkwNy45MmMwIC41MDguNDA2LjkyLjkwNy45MmEuOTEzLjkxMyAwIDAwLjkwOC0uOTIuOTEzLjkxMyAwIDAwLS45MDgtLjkyeiIgZmlsbD0idXJsKCNsb2JlLWljb25zLWJlZHJvY2stX1JfMF8pIiBmaWxsLXJ1bGU9Im5vbnplcm8iPjwvcGF0aD48L3N2Zz4=',
    cerebras: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkNlcmVicmFzPC90aXRsZT48cGF0aCBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0xNC4xMjEgMi43MDFhOS4yOTkgOS4yOTkgMCAwMDAgMTguNTk4VjIyLjdjLTUuOTEgMC0xMC43LTQuNzkxLTEwLjctMTAuNzAxUzguMjEgMS4yOTkgMTQuMTIgMS4yOTlWMi43em00Ljc1MiAzLjY3N0E3LjM1MyA3LjM1MyAwIDEwOS40MiAxNy42NDNsLS45MDEgMS4wNzRhOC43NTQgOC43NTQgMCAwMS0xLjA4LTEyLjMzNCA4Ljc1NSA4Ljc1NSAwIDAxMTIuMzM1LTEuMDhsLS45MDEgMS4wNzV6bS0yLjI1NS44NDRhNS40MDcgNS40MDcgMCAwMC01LjA0OCA5LjU2M2wtLjY1NiAxLjI0YTYuODEgNi44MSAwIDAxNi4zNTgtMTIuMDQzbC0uNjU0IDEuMjR6TTE0LjEyIDguNTM5YTMuNDYgMy40NiAwIDEwMCA2LjkyMnYxLjQwMmE0Ljg2MyA0Ljg2MyAwIDAxMC05LjcyNnYxLjQwMnoiIGZpbGw9IiNGMTVBMjkiIGZpbGwtcnVsZT0iZXZlbm9kZCI+PC9wYXRoPjxwYXRoIGQ9Ik0xNS40MDcgMTAuODM2YTIuMjQgMi4yNCAwIDAwLS41MS0uNDA5IDEuMDg0IDEuMDg0IDAgMDAtLjU0NC0uMTUyYy0uMjU1IDAtLjQ4My4wNDctLjY4NC4xNGExLjU4IDEuNTggMCAwMC0uODQuOTEyYy0uMDc0LjIwMy0uMTEuNDE2LS4xMS42MzEgMCAuMjE4LjAzNi40My4xMS42MzFhMS41OTQgMS41OTQgMCAwMC44NC45MTNjLjIuMDkzLjQzLjE0LjY4NC4xNC4yMTYgMCAuNDE3LS4wNDYuNjAyLS4xMzUuMTg4LS4wOS4zNS0uMjI1LjQ3NS0uMzkybC45MjggMS4wMDZjLS4xNC4xNC0uMy4yNjEtLjQ4Mi4zNjNhMy4zNjcgMy4zNjcgMCAwMS0xLjA4My4zOGMtLjE3LjAyNi0uMzE3LjA0LS40NC4wNGEzLjMxNSAzLjMxNSAwIDAxLTEuMTgyLS4yMSAyLjgyNSAyLjgyNSAwIDAxLS45NjEtLjU5NyAyLjgxNiAyLjgxNiAwIDAxLS42NDQtLjkyOSAyLjk4NyAyLjk4NyAwIDAxLS4yMzgtMS4yMWMwLS40NDQuMDgtLjg0Ny4yMzgtMS4yMS4xNS0uMzUuMzY4LS42NjYuNjQzLS45MjkuMjc4LS4yNjEuNjA1LS40NjQuOTYyLS41OTZhMy4zMTUgMy4zMTUgMCAwMTEuMTgyLS4yMWMuMzU1IDAgLjcxMi4wNjggMS4wNzIuMjA0LjM2MS4xMzguNjg1LjM2Ljk0NC42NDlsLS45NjIuOTd6Ij48L3BhdGg+PC9zdmc+',
    sambanova: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlNhbWJhTm92YTwvdGl0bGU+PHBhdGggZD0iTTIzIDIzaC0xLjIyM1Y4LjAyOGMwLTMuMTE4LTIuNTY4LTUuODA2LTUuNzQ0LTUuODA2SDguMDI3Yy0zLjE3NiAwLTUuNzQ0IDIuNTY1LTUuNzQ0IDUuNjg2IDAgMy4xMTkgMi41NjggNS42ODQgNS43NDQgNS42ODRoLjc5NGMxLjM0NiAwIDIuNDQ1IDEuMSAyLjQ0NSAyLjQ0NCAwIDEuMzQ2LTEuMSAyLjQ0Ni0yLjQ0NSAyLjQ0Nkgxdi0xLjIyM2g3Ljc2MWMuNjcxIDAgMS4yMjMtLjU1MSAxLjIyMy0xLjE2IDAtLjY3LS41NTItMS4xNi0xLjIyMy0xLjE2aC0uNzk0QzQuMTc3IDE0Ljg3MiAxIDExLjc1NiAxIDcuOTA5IDEgNC4wNTggNC4xNzYgMSA4LjAyNyAxaDguMDY2QzE5Ljg4IDEgMjMgNC4yMzkgMjMgOC4wMjhWMjN6IiBmaWxsPSIjRUU3NjI0Ij48L3BhdGg+PHBhdGggZD0iTTguODg0IDEyLjY3MmMxLjcxLjA2IDMuMzYxIDEuNTg4IDMuMzYxIDMuNDIyIDAgMS44MzMtMS41MjggMy40MjEtMy40MjEgMy40MjFIMXYxLjIyM2g3Ljc2MWMyLjU2OCAwIDQuNzA1LTIuMDc3IDQuNzA1LTQuNjQ0IDAtLjY3Mi0uMTIzLTEuMjgzLS40My0xLjg5NC0uMjQ1LS41NTEtLjY3LTEuMS0xLjA5OS0xLjUyOC0uNDg5LS40MjktMS4wMzktLjczNC0xLjY1LS45NzctLjUyNS0uMTc1LTEuMDQ4LS4xOTMtMS41OTQtLjIxMi0uMjE4LS4wMDgtLjQ0MS0uMDE2LS42NjktLjAzNC0uNDI4IDAtMS40MDYtLjI0NS0xLjk1Ni0uNjFhMy4zNjkgMy4zNjkgMCAwMS0xLjIyMy0xLjQwNmMtLjE4My0uNDg5LS4zMDUtLjk3Ny0uMzA1LTEuNTI4QTMuNDE3IDMuNDE3IDAgMDE3Ljk2IDQuNDgyaDguMDY2YzEuODk1IDAgMy40MjIgMS42NSAzLjQyMiAzLjQ4M3YxNS4wMzJoMS4yMjNWOC4wMjdjMC0yLjU2OC0yLjA3Ny00Ljc2OC00LjY0NS00Ljc2OGgtOGMtMi41NjggMC00LjcwNSAyLjA3Ny00LjcwNSA0LjY0NiAwIC42Ny4xMjMgMS4yODIuNDMgMS44OTRhNC40NSA0LjQ1IDAgMDAxLjA5OSAxLjUyOGMuNDI5LjQyOCAxLjAzOS43MzQgMS41ODguOTc2LjMwNi4xMjMuNjExLjE4My45NzYuMjQ2Ljg1Ny4wNiAxLjQwNi4xMjMgMS40NjYuMTIzaC4wMDN6IiBmaWxsPSIjRUU3NjI0Ij48L3BhdGg+PHBhdGggZD0iTTEgMjNoNy43NjF2LS4wMDNjMy44NSAwIDcuMDMtMy4xMTYgNy4wOS03LjAyNiAwLTMuNzktMy4xMTctNi45MDYtNi45NjctNi45MDZIOC4wOWMtLjY3MiAwLTEuMjIyLS41NTItMS4yMjItMS4xNiAwLS42MDguNDg3LTEuMTYgMS4xNTktMS4xNmg4LjA2OWMuNjA4IDAgMS4xNTkuNjExIDEuMTU5IDEuMjgzdjE0Ljk3aDEuMjIzVjguMDI0YzAtMS4zNDUtMS4xLTIuNTA1LTIuNDQ1LTIuNTA1SDcuOTY3YTIuNDUxIDIuNDUxIDAgMDAtMi40NDUgMi40NDUgMi40NSAyLjQ1IDAgMDAyLjQ0NSAyLjQ0NWguNzk0YzMuMTc2IDAgNS43NDQgMi41NjggNS43NDQgNS42ODRzLTIuNTY4IDUuNjg0LTUuNzQ0IDUuNjg0SDFWMjN6IiBmaWxsPSIjRUU3NjI0Ij48L3BhdGg+PC9zdmc+',
    fireworks: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkZpcmV3b3JrczwvdGl0bGU+PHBhdGggY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNMTQuOCA1bC0yLjgwMSA2Ljc5NUw5LjE5NSA1SDcuMzk3bDMuMDcyIDcuNDI4YTEuNjQgMS42NCAwIDAwMy4wMzguMDAyTDE2LjU5OCA1SDE0Ljh6bTEuMTk2IDEwLjM1Mmw1LjEyNC01LjI0NC0uNjk5LTEuNjY5LTUuNTk2IDUuNzM5YTEuNjY0IDEuNjY0IDAgMDAtLjM0MyAxLjgwNyAxLjY0MiAxLjY0MiAwIDAwMS41MTYgMS4wMTJMMTYgMTdsOC0uMDItLjY5OS0xLjY2OS03LjMwMy4wNDFoLS4wMDJ6TTIuODggMTAuMTA0bC42OTktMS42NjkgNS41OTYgNS43MzljLjQ2OC40NzkuNjAzIDEuMTg5LjM0MyAxLjgwN2ExLjY0MyAxLjY0MyAwIDAxLTEuNTE2IDEuMDEybC04LS4wMTgtLjAwMi4wMDIuNjk5LTEuNjY5IDcuMzAzLjA0Mi01LjEyMi01LjI0NnoiIGZpbGw9IiM1MDE5QzUiIGZpbGwtcnVsZT0iZXZlbm9kZCI+PC9wYXRoPjwvc3ZnPg==',
    together: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPnRvZ2V0aGVyLmFpPC90aXRsZT48cGF0aCBkPSJNMjMuMTk3IDQuNTAzQTYgNiAwIDAwMTUgMi4zMDdhNS45NzMgNS45NzMgMCAwMC0yLjk5NSA0LjkzM2w1Ljk5Ni4wMDh2LjUxNWgtNS45OTZjLjAzOS45MzcuMjk4IDEuODcuOCAyLjc0YTYgNiAwIDEwMTAuMzktNnoiIGZpbGw9IiNFRjJDQzEiPjwvcGF0aD48cGF0aCBkPSJNLjgwNSA0LjVBNiA2IDAgMDAzIDEyLjY5N2E1Ljk3MiA1Ljk3MiAwIDAwNS43Ny4xMjdMNS43NzkgNy42MjdsLjQ0Ni0uMjU3IDIuOTk3IDUuMTkyQTYgNiAwIDEwLjgwNCA0LjV6IiBmaWxsPSIjQ0FBRUY1Ij48L3BhdGg+PHBhdGggZD0iTTEyIDIzLjg5NGE2IDYgMCAwMDUuOTk5LTZjMC0yLjEzLTEuMS0zLjk5Ni0yLjc3NS01LjA2bC0zLjAwNSA1LjE4OS0uNDQ0LS4yNTggMi45OTctNS4xOTJBNiA2IDAgMTAxMiAyMy44OTR6IiBmaWxsPSIjRkM0QzAyIj48L3BhdGg+PC9zdmc+',
    deepinfra: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkRlZXBJbmZyYTwvdGl0bGU+PHBhdGggZD0iTTMuMjk0IDcuODIxQTIuMjk3IDIuMjk3IDAgMDExIDUuNTI3YTIuMjk3IDIuMjk3IDAgMDEyLjI5NC0yLjI5NUEyLjI5NyAyLjI5NyAwIDAxNS41OSA1LjUyNyAyLjI5NyAyLjI5NyAwIDAxMy4yOTQgNy44MnptMC0zLjY4OGExLjM5NiAxLjM5NiAwIDAwMCAyLjc5IDEuMzk2IDEuMzk2IDAgMDAwLTIuNzl6TTMuMjk0IDE0LjI5M0EyLjI5NyAyLjI5NyAwIDAxMSAxMS45OThhMi4yOTcgMi4yOTcgMCAwMTIuMjk0LTIuMjk0IDIuMjk3IDIuMjk3IDAgMDEyLjI5NSAyLjI5NCAyLjI5NyAyLjI5NyAwIDAxLTIuMjk1IDIuMjk1em0wLTMuNjg4YTEuMzk1IDEuMzk1IDAgMDAwIDIuNzg4IDEuMzk1IDEuMzk1IDAgMTAwLTIuNzg4ek0zLjI5NCAyMC43NjFBMi4yOTcgMi4yOTcgMCAwMTEgMTguNDY3YTIuMjk3IDIuMjk3IDAgMDEyLjI5NC0yLjI5NSAyLjI5NyAyLjI5NyAwIDAxMi4yOTUgMi4yOTUgMi4yOTcgMi4yOTcgMCAwMS0yLjI5NSAyLjI5NHptMC0zLjY4OGExLjM5NiAxLjM5NiAwIDAwMCAyLjc5IDEuMzk2IDEuMzk2IDAgMDAwLTIuNzl6TTIwLjczOCA3LjgyMWEyLjI5NyAyLjI5NyAwIDAxLTIuMjk1LTIuMjk0IDIuMjk3IDIuMjk3IDAgMDEyLjI5NC0yLjI5NSAyLjI5NyAyLjI5NyAwIDAxMi4yOTUgMi4yOTUgMi4yOTcgMi4yOTcgMCAwMS0yLjI5NCAyLjI5NHptMC0zLjY4OGExLjM5NiAxLjM5NiAwIDEwMS4zOTUgMS4zOTVjMC0uNzctLjYyNi0xLjM5NS0xLjM5NS0xLjM5NXpNMjAuNzM4IDE0LjI5M2EyLjI5NyAyLjI5NyAwIDAxLTIuMjk1LTIuMjk1IDIuMjk3IDIuMjk3IDAgMDEyLjI5NC0yLjI5NCAyLjI5NyAyLjI5NyAwIDAxMi4yOTUgMi4yOTQgMi4yOTcgMi4yOTcgMCAwMS0yLjI5NCAyLjI5NXptMC0zLjY4OGMtLjc2OSAwLTEuMzk1LjYyNS0xLjM5NSAxLjM5M2ExLjM5NiAxLjM5NiAwIDAwMi43OSAwYzAtLjc3LS42MjYtMS4zOTMtMS4zOTUtMS4zOTN6TTIwLjczOCAyMC43NjFhMi4yOTcgMi4yOTcgMCAwMS0yLjI5NS0yLjI5NCAyLjI5NyAyLjI5NyAwIDAxMi4yOTQtMi4yOTUgMi4yOTcgMi4yOTcgMCAwMTIuMjk1IDIuMjk1IDIuMjk3IDIuMjk3IDAgMDEtMi4yOTQgMi4yOTR6bTAtMy42ODhhMS4zOTYgMS4zOTYgMCAxMDEuMzk1IDEuMzk1YzAtLjc3LS42MjYtMS4zOTUtMS4zOTUtMS4zOTV6TTEyLjAxNiAxMS4wNTdhMi4yOTcgMi4yOTcgMCAwMS0yLjI5NC0yLjI5NCAyLjI5NyAyLjI5NyAwIDAxMi4yOTQtMi4yOTUgMi4yOTcgMi4yOTcgMCAwMTIuMjk1IDIuMjk1IDIuMjk3IDIuMjk3IDAgMDEtMi4yOTUgMi4yOTR6bTAtMy42ODhhMS4zOTYgMS4zOTYgMCAxMDEuMzk1IDEuMzk1YzAtLjc3LS42MjUtMS4zOTUtMS4zOTUtMS4zOTV6TTEyLjAxNyA0LjU4OWEyLjI5NyAyLjI5NyAwIDAxLTIuMjk1LTIuMjk1QTIuMjk3IDIuMjk3IDAgMDExMi4wMTcgMGEyLjI5NyAyLjI5NyAwIDAxMi4yOTQgMi4yOTQgMi4yOTcgMi4yOTcgMCAwMS0yLjI5NCAyLjI5NXptMC0zLjY4OGExLjM5NiAxLjM5NiAwIDEwMS4zOTUgMS4zOTVjMC0uNzctLjYyNi0xLjM5NS0xLjM5NS0xLjM5NXpNMTIuMDE3IDE3LjUyOWEyLjI5NyAyLjI5NyAwIDAxLTIuMjk1LTIuMjk1IDIuMjk3IDIuMjk3IDAgMDEyLjI5NS0yLjI5NCAyLjI5NyAyLjI5NyAwIDAxMi4yOTQgMi4yOTQgMi4yOTcgMi4yOTcgMCAwMS0yLjI5NCAyLjI5NXptMC0zLjY4OGExLjM5NiAxLjM5NiAwIDEwMS4zOTUgMS4zOTVjMC0uNzctLjYyNi0xLjM5NS0xLjM5NS0xLjM5NXpNMTIuMDE2IDI0YTIuMjk3IDIuMjk3IDAgMDEtMi4yOTQtMi4yOTUgMi4yOTcgMi4yOTcgMCAwMTIuMjk0LTIuMjk0IDIuMjk3IDIuMjk3IDAgMDEyLjI5NSAyLjI5NEEyLjI5NyAyLjI5NyAwIDAxMTIuMDE2IDI0em0wLTMuNjg4YTEuMzk2IDEuMzk2IDAgMTAxLjM5NSAxLjM5NWMwLS43Ny0uNjI1LTEuMzk1LTEuMzk1LTEuMzk1eiIgZmlsbD0iIzJBMzI3NSI+PC9wYXRoPjxwYXRoIGQ9Ik04LjM2MyA4LjIyMmEuNzQyLjc0MiAwIDAxLS4yNzctLjA1M2wtMS40OTQtLjU5NmEuNzUuNzUgMCAxMS41NTctMS4zOTJsMS40OTMuNTk1YS43NS43NSAwIDAxLS4yNzggMS40NDZoLS4wMDF6TTguMzYzIDE0LjU2NmEuNzQzLjc0MyAwIDAxLS4yNzctLjA1M2wtMS40OTQtLjU5NWEuNzUuNzUgMCAxMS41NTctMS4zOTNsMS40OTMuNTk2YS43NS43NSAwIDAxLS4yNzggMS40NDVoLS4wMDF6TTE3LjEyNCAxMS4zOTdhLjc0MS43NDEgMCAwMS0uMjc3LS4wNTRsLTEuNDkzLS41OTVhLjc1Ljc1IDAgMTEuNTU1LTEuMzkybDEuNDkzLjU5NWEuNzUuNzUgMCAwMS0uMjc4IDEuNDQ2ek0xNy4xMjQgNS4wNWEuNzQ0Ljc0NCAwIDAxLS4yNzctLjA1NEwxNS4zNTQgNC40YS43NS43NSAwIDAxLjU1NS0xLjM5MmwxLjQ5My41OTZhLjc1Ljc1IDAgMDEtLjI3OCAxLjQ0NXpNMTcuMTI0IDE3LjczOWEuNzQzLjc0MyAwIDAxLS4yNzctLjA1M2wtMS40OTQtLjU5NmEuNzUuNzUgMCAxMS41NTYtMS4zOTJsMS40OTMuNTk2YS43NS43NSAwIDAxLS4yNzggMS40NDV6TTYuOTEgMTcuOTY2YS43NS43NSAwIDAxLS4yNzktMS40NDVsMS40OTQtLjU5NWEuNzQ5Ljc0OSAwIDExLjU1NiAxLjM5MmwtMS40OTMuNTk1YS43NDMuNzQzIDAgMDEtLjI3Ny4wNTNINi45MXpNNi45MSAxMS42NmEuNzUuNzUgMCAwMS0uMjc5LTEuNDQ2bDEuNDk0LS41OTVhLjc1Ljc1IDAgMDEuNTU2IDEuMzkybC0xLjQ5My41OTVhLjc0My43NDMgMCAwMS0uMjc3LjA1M0g2Ljkxek02LjkxIDUuMDMzYS43NS43NSAwIDAxLS4yNzktMS40NDZsMS40OTQtLjU5NWEuNzUuNzUgMCAwMS41NTYgMS4zOTJsLTEuNDkzLjU5NmEuNzQ0Ljc0NCAwIDAxLS4yNzcuMDUzSDYuOTF6TTguMzYzIDIxLjM2NGEuNzQzLjc0MyAwIDAxLS4yNzctLjA1M2wtMS40OTQtLjU5NmEuNzUuNzUgMCAwMS41NTUtMS4zOTJsMS40OTQuNTk1YS43NS43NSAwIDAxLS4yNzggMS40NDZ6TTE1LjYzIDguMjIzYS43NS43NSAwIDAxLS4yNzgtMS40NDdsMS40OTQtLjU5NWEuNzUuNzUgMCAwMS41NTYgMS4zOTNsLTEuNDk0LjU5NWEuNzQ0Ljc0NCAwIDAxLS4yNzYuMDU0aC0uMDAyek0xNS42MyAxNC41NjdhLjc1Ljc1IDAgMDEtLjI3OC0xLjQ0NmwxLjQ5NC0uNTk2YS43NS43NSAwIDAxLjU1NiAxLjM5NGwtMS40OTQuNTk1YS43NDMuNzQzIDAgMDEtLjI3Ni4wNTNoLS4wMDJ6TTE1LjYzIDIxLjM2M2EuNzQ5Ljc0OSAwIDAxLS4yNzgtMS40NDVsMS40OTQtLjU5NWEuNzUuNzUgMCAxMS41NTUgMS4zOTJsLTEuNDk0LjU5NWEuNzQxLjc0MSAwIDAxLS4yNzcuMDUzeiIgZmlsbD0iIzU2OTlEQiI+PC9wYXRoPjwvc3ZnPg==',
    novita: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPk5vdml0YSBBSTwvdGl0bGU+PHBhdGggY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNOS4xNjcgNC4xN3Y1LjY2NUwwIDE5LjAwM2g5LjE2N3YtNS42NjZsNS42NjYgNS42NjZIMjRMOS4xNjcgNC4xN3oiIGZpbGw9IiMyM0Q1N0MiIGZpbGwtcnVsZT0iZXZlbm9kZCI+PC9wYXRoPjwvc3ZnPg==',
    chutes: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+Q2h1dGVzPC90aXRsZT48cGF0aCBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0xNC43MTMgMTkuNDM2Yy0wLjM0MiAwLjU1OC0xLjA2NyAwLjY2My0xLjUzNCAwLjIybC0yLjA3OS0xLjk2NGMtMC40NjgtMC40NDItMC40NjEtMS4yMjQgMC4wMTUtMS42NTZsMi4wOTUtMS45MDJjMi4zMjktMi4xMTUgNS4zOTctMi45MzkgOC4zMTgtMi4yMzVsMS41NzYgMC4zOGMwLjA1NiAwLjAxMyAwLjEwOSAwLjA0MiAwLjE1MiAwLjA4MyAwLjIyOCAwLjIxNiAwLjEgMC42MTktMC4yMDMgMC42NDJsLTAuMDM0IDAuMDAyYy0yLjg4NCAwLjIxNi01LjUyOSAxLjktNy4xNTcgNC41NTZ6Ij48L3BhdGg+PHBhdGggY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNNS45MjEgMTguMjM1Yy0wLjQzNSAwLjQ4Mi0xLjE2OSAwLjQzOC0xLjU1LTAuMDk0TDAuMjEyIDEyLjM0M2MtMC4zOC0wLjUyOS0wLjIzMy0xLjI5NCAwLjMxLTEuNjIybDguMjkzLTQuOTk2YzIuNjQ0LTEuNTkzIDUuNzkxLTEuNzYyIDguNTMtMC40NThsNi4wMTYgMi44NjZjMC4wOTMgMC4wNDQgMC4xNzQgMC4xMTIgMC4yMzcgMC4yIDAuMzMxIDAuNDYxLTAuMDI0IDEuMTIxLTAuNTYzIDEuMDQ2bC0zLjU4NC0wLjQ5MWMtMi44NjEtMC4zOTItNS43NDIgMC43MTItNy43OTMgMi45ODZ6Ij48L3BhdGg+PC9zdmc+',
    nebius: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+TmViaXVzPC90aXRsZT48cGF0aCBkPSJNMjAgMi4zMDZ2MTYuNzk3czQtLjI0MiA0LTQuODE1VjIuMzA2aC00ek00IDIyLjAwMVY1LjIwNHMtNCAuMjQyLTQgNC44MTZWMjJoNHoiPjwvcGF0aD48cGF0aCBkPSJNMTYuMzE4IDE2LjUxTDExLjI4NiA0Ljk0Yy0uODI0LTEuODcyLTIuMTY4LTIuOTI2LTQuMDc3LTIuOTI2LTEuOTA4IDAtMy4yMTEgMS41NC0zLjIxMSAzLjE5IDAgMCAyLjQwNS0uMzMzIDMuNjggMi41OTNsNS4wMzYgMTEuNTdjLjgyMSAxLjg3IDIuMTY4IDIuOTI2IDQuMDc1IDIuOTI2IDEuOTA1IDAgMy4yMTEtMS41NDEgMy4yMTEtMy4xOSAwIDAtMi40MDYuMzMzLTMuNjgyLTIuNTk0eiI+PC9wYXRoPjwvc3ZnPg==',
    hyperbolic: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkh5cGVyYm9saWM8L3RpdGxlPjxwYXRoIGQ9Ik0uMTkzIDE5LjUwM2EyLjQxMyAyLjQxMyAwIDAwLS4xODYuOTI1YzAgMS4zMTcgMS4xMTIgMi41MTggMi45NSAzLjQzN2ExLjMzNyAxLjMzNyAwIDAwMS44MzgtLjczOGwyLjA0OS00LjkzYy4zNTktLjg1Ny42NDItMS43NDUuODQ2LTIuNjUyLTMuNzk1LjYzNy02LjY1NiAyLjA5Mi03LjQ0OCAzLjg3MmwtLjAzMi4wNzYtLjAxNy4wMXptNy40OS0xMS4wNDdhMTUuOTgxIDE1Ljk4MSAwIDAwLS44NDYtMi42NTNMNC43OS44NzNhMS4zNCAxLjM0IDAgMDAtMS44NC0uNzM4QzEuMTEyIDEuMDU0IDAgMi4yNTYgMCAzLjU3M2MwIC4zMTcuMDY0LjYzMS4xODYuOTI0di4wMWwuMDMyLjA3N2MuODEgMS43OCAzLjY3IDMuMjM0IDcuNDY2IDMuODcyek0yMS4wNDkuMTM2YzEuODM4LjkxOCAyLjk1IDIuMTIgMi45NSAzLjQzNmEyLjQ1NCAyLjQ1NCAwIDAxLS4xOTYuOTI1bC0uMDI3LjA2M2MtLjc4NSAxLjc5Mi0zLjY1MyAzLjI1NC03LjQ2IDMuODk2LjIwNC0uOTA3LjQ4Ny0xLjc5NS44NDYtMi42NTNMMTkuMjEuODczYTEuMzM3IDEuMzM3IDAgMDExLjgzOS0uNzM4em0tNC43MjIgMTUuNDA5Yy4yMDEuOTA2LjQ4IDEuNzkzLjgzNyAyLjY1bDIuMDQ4IDQuOTMyYTEuMzM4IDEuMzM4IDAgMDAxLjgzOC43MzhjMS44MzktLjkyIDIuOTUxLTIuMTIgMi45NTEtMy40MzdhMi40NDYgMi40NDYgMCAwMC0uMTg2LS45MjVsLS4wMjctLjA2MmMtLjc4Mi0xLjc5Mi0zLjY2LTMuMjU2LTcuNDYtMy44OTZ6bS0uMTI5LTYuMDRjMi42OTUtLjQxNSA0LjkzNS0xLjIyMyA2LjQ4LTIuMjc4TDIyLjI0IDguMjhhOS43NTUgOS43NTUgMCAwMDAgNy40MzdsLjQzNSAxLjA0OGMtMS41NDctMS4wNTUtMy43ODctMS44NTUtNi40NzktMi4yNzVsLS4wNy0uMDFBMjcuMTk2IDI3LjE5NiAwIDAwMTIgMTQuMTcyYy0xLjM3Ny0uMDAyLTIuNzUyLjEtNC4xMTQuMzA3bC0uMDcxLjAxYy0yLjY5My40MTMtNC45MzMgMS4yMjItNi40OCAyLjI3N2wuNDM3LTEuMDVhOS43NTUgOS43NTUgMCAwMDAtNy40MzdsLS40MzctMS4wNTJjMS41NCAxLjA2IDMuNzggMS44NjMgNi40NzMgMi4yNzhsLjA3MS4wMWMyLjczNC40MDcgNS41MTMuNDA3IDguMjQ2IDBsLjA3MS0uMDF6IiBmaWxsPSIjNTk0Q0U5Ij48L3BhdGg+PC9zdmc+',
    lambda: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+TGFtYmRhPC90aXRsZT48cGF0aCBkPSJNMiAyaDIwdjIwSDJWMnptMS43NjggMTguMjM3aDE2LjQ1OVYzLjc2MUgzLjc2OHYxNi40NzZ6bTMuNTE1LTE0LjkxbDMuNDc5IDYuMTc2LTMuODcxIDcuMTU0aDIuNDkzbDIuNTgtNC44ODMgMi43NDcgNC44ODNoMi41NEw5LjgyIDUuMzI0bC0yLjUzOC4wMDJ6Ij48L3BhdGg+PC9zdmc+',
    cohere: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkNvaGVyZTwvdGl0bGU+PHBhdGggY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNOC4xMjggMTQuMDk5Yy41OTIgMCAxLjc3LS4wMzMgMy4zOTgtLjcwMyAxLjg5Ny0uNzgxIDUuNjcyLTIuMiA4LjM5NS0zLjY1NiAxLjkwNS0xLjAxOCAyLjc0LTIuMzY2IDIuNzQtNC4xOEE0LjU2IDQuNTYgMCAwMDE4LjEgMUg3LjU0OUE2LjU1IDYuNTUgMCAwMDEgNy41NWMwIDMuNjE3IDIuNzQ1IDYuNTQ5IDcuMTI4IDYuNTQ5eiIgZmlsbD0iIzM5NTk0RCIgZmlsbC1ydWxlPSJldmVub2RkIj48L3BhdGg+PHBhdGggY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNOS45MTIgMTguNjFhNC4zODcgNC4zODcgMCAwMTIuNzA1LTQuMDUybDMuMzIzLTEuMzhjMy4zNjEtMS4zOTQgNy4wNiAxLjA3NiA3LjA2IDQuNzE1YTUuMTA0IDUuMTA0IDAgMDEtNS4xMDUgNS4xMDRsLTMuNTk3LS4wMDFhNC4zODYgNC4zODYgMCAwMS00LjM4Ni00LjM4N3oiIGZpbGw9IiNEMThFRTIiIGZpbGwtcnVsZT0iZXZlbm9kZCI+PC9wYXRoPjxwYXRoIGQ9Ik00Ljc3NiAxNC45NjJBMy43NzUgMy43NzUgMCAwMDEgMTguNzM4di40ODlhMy43NzYgMy43NzYgMCAwMDcuNTUxIDB2LS40OWEzLjc3NSAzLjc3NSAwIDAwLTMuNzc1LTMuNzc1eiIgZmlsbD0iI0ZGNzc1OSI+PC9wYXRoPjwvc3ZnPg==',
    perplexity: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlBlcnBsZXhpdHk8L3RpdGxlPjxwYXRoIGQ9Ik0xOS43ODUgMHY3LjI3MkgyMi41VjE3LjYyaC0yLjkzNVYyNGwtNy4wMzctNi4xOTR2Ni4xNDVoLTEuMDkxdi02LjE1Mkw0LjM5MiAyNHYtNi40NjVIMS41VjcuMTg4aDIuODg0VjBsNy4wNTMgNi40OTRWLjE5aDEuMDl2Ni40OUwxOS43ODYgMHptLTcuMjU3IDkuMDQ0djcuMzE5bDUuOTQ2IDUuMjM0VjE0LjQ0bC01Ljk0Ni01LjM5N3ptLTEuMDk5LS4wOGwtNS45NDYgNS4zOTh2Ny4yMzVsNS45NDYtNS4yMzRWOC45NjV6bTguMTM2IDcuNThoMS44NDRWOC4zNDlIMTMuNDZsNi4xMDUgNS41NHYyLjY1NXptLTguOTgyLTguMjhIMi41OXY4LjE5NWgxLjh2LTIuNTc2bDYuMTkyLTUuNjJ6TTUuNDc1IDIuNDc2djQuNzFoNS4xMTVsLTUuMTE1LTQuNzF6bTEzLjIxOSAwbC01LjExNSA0LjcxaDUuMTE1di00LjcxeiIgZmlsbD0iIzIyQjhDRCIgZmlsbC1ydWxlPSJub256ZXJvIj48L3BhdGg+PC9zdmc+',
    baidu: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkJhaWR1PC90aXRsZT48cGF0aCBkPSJNOC44NTkgMTEuNzM1YzEuMDE3LTEuNzEgNC4wNTktMy4wODMgNi4yMDIuMjg2IDEuNTc5IDIuMjg0IDQuMjg0IDQuMzk3IDQuMjg0IDQuMzk3czIuMDI3IDEuNjAxLjczIDQuNjg0Yy0xLjI0IDIuOTU2LTUuNjQgMS42MDctNi4wMDUgMS40OWwtLjAyNC0uMDA5cy0xLjc0Ni0uNTY4LTMuNzc2LS4xMTJjLTIuMDI2LjQ1OC0zLjc3My4yODYtMy43NzMuMjg2bC0uMDQ1LS4wMDFjLS4zMjgtLjAxLTIuMzgtLjE4Ny0zLjAwMS0yLjk2OC0uNjc1LTMuMDI4IDIuMzY1LTQuNjg3IDIuNTkyLTQuOTY4LjIyNi0uMjg4IDEuODAyLTEuMzcgMi44MTYtMy4wODV6bS45ODYgMS43Mzh2Mi4wMzJoLTEuNjRzLTEuNjQuMTM4LTIuMjEzIDIuMDE0Yy0uMiAxLjI1Mi4xNzcgMS45OS4yNDIgMi4xNDguMDY3LjE1Ny41OTYgMS4wNzMgMS45MjcgMS4zNDJoMy4wNzh2LTcuNTE0bC0xLjM5NC0uMDIyem0zLjU4OCAyLjE5MWwtMS40NC4wMjR2My45NTZzLjA2NC45ODUgMS40NCAxLjM0NGgzLjU0MXYtNS4zaC0xLjUyOHYzLjk3OWgtMS40NnMtLjQ2Ni0uMDY4LS41NTMtLjQ0N3YtMy41NTZ6TTkuODIgMTYuNzE1djMuMDZIOC41OHMtLjg2My0uMDQ1LTEuMTI2LTEuMDQ5Yy0uMTM2LS40NDUuMDItLjk1OS4wODgtMS4xNi4wNjMtLjIwMy4zNTMtLjY3MS45NTEtLjg1SDkuODJ6bTkuNTI1LTkuMDM2YzIuMDg2IDAgMi42NDYgMi4wNiAyLjY0NiAyLjc0MiAwIC42ODguMjg0IDMuNTk3LTIuMzA5IDMuNjU1LTIuNTk1LjA1Ny0yLjcwNC0xLjc3LTIuNzA0LTMuMDggMC0xLjM3NC4yNzctMy4zMTcgMi4zNjctMy4zMTd6TTQuMjQgNi4wOGMxLjUyMy0uMTM1IDIuNjQ1IDEuNTUgMi43NjIgMi41MTMuMDcuNjI1LjM5MyAzLjQ4Ni0xLjk3NSA0LTIuMzY0LjUxNS0zLjI0NC0yLjI0OS0yLjk4NC0zLjU0NCAwIDAgLjI4LTIuNzk3IDIuMTk3LTIuOTY5em04Ljg0Ny0xLjQ4M2MuMTQtMS4zMSAxLjY5LTMuMzE2IDIuOTMxLTMuMDI4IDEuMjM2LjI4NSAyLjM2NyAxLjk0NCAyLjEzNyAzLjM3LS4yMjQgMS40MjgtMS4zNDUgMy4zMTMtMy4wOTUgMy4wODItMS43NDgtLjIyNi0yLjE0My0xLjgyMy0xLjk3My0zLjQyNHpNOS40MjUgMWMxLjMwNyAwIDIuMzY0IDEuNTE5IDIuMzY0IDMuMzk4IDAgMS44NzktMS4wNTcgMy40LTIuMzY0IDMuNHMtMi4zNjctMS41MjEtMi4zNjctMy40QzcuMDU4IDIuNTE4IDguMTE4IDEgOS40MjUgMXoiIGZpbGw9IiMyOTMyRTEiIGZpbGwtcnVsZT0ibm9uemVybyI+PC9wYXRoPjwvc3ZnPg==',
    modelscope: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPk1vZGVsU2NvcGU8L3RpdGxlPjxwYXRoIGQ9Ik0wIDcuOTY3aDIuNjY3djIuNjY3SDB6TTggMTAuNjMzaDIuNjY3VjEzLjNIOHoiIGZpbGw9IiMzNkNFRDAiPjwvcGF0aD48cGF0aCBkPSJNMCAxMC42MzNoMi42NjdWMTMuM0gwek0yLjY2NyAxMy4zaDIuNjY2djIuNjY3SDh2Mi42NjZIMi42NjdWMTMuM3pNMi42NjcgNS4zSDh2Mi42NjdINS4zMzN2Mi42NjZIMi42NjdWNS4zek0xMC42NjcgMTMuM2gyLjY2N3YyLjY2N2gtMi42Njd6IiBmaWxsPSIjNjI0QUZGIj48L3BhdGg+PHBhdGggZD0iTTI0IDcuOTY3aC0yLjY2N3YyLjY2N0gyNHpNMTYgMTAuNjMzaC0yLjY2N1YxMy4zSDE2eiIgZmlsbD0iIzM2Q0VEMCI+PC9wYXRoPjxwYXRoIGQ9Ik0yNCAxMC42MzNoLTIuNjY3VjEzLjNIMjR6TTIxLjMzMyAxMy4zaC0yLjY2NnYyLjY2N0gxNnYyLjY2Nmg1LjMzM1YxMy4zek0yMS4zMzMgNS4zSDE2djIuNjY3aDIuNjY3djIuNjY2aDIuNjY2VjUuM3oiIGZpbGw9IiM2MjRBRkYiPjwvcGF0aD48L3N2Zz4=',
    replicate: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+UmVwbGljYXRlPC90aXRsZT48cGF0aCBkPSJNMjIgMTAuNTUydjIuMjZoLTcuOTMyVjIySDExLjU0VjEwLjU1MkgyMnpNMjIgMnYyLjI2NEg0LjUyOFYyMkgyVjJoMjB6bTAgNC4yNzZWOC41NEg5LjI5NlYyMkg2Ljc2OFY2LjI3NkgyMnoiPjwvcGF0aD48L3N2Zz4=',
    huggingface: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkh1Z2dpbmdGYWNlPC90aXRsZT48cGF0aCBkPSJNMi4yNSAxMS41MzVjMC0zLjQwNyAxLjg0Ny02LjU1NCA0Ljg0NC04LjI1OGE5LjgyMiA5LjgyMiAwIDAxOS42ODcgMGMyLjk5NyAxLjcwNCA0Ljg0NCA0Ljg1MSA0Ljg0NCA4LjI1OCAwIDUuMjY2LTQuMzM3IDkuNTM1LTkuNjg3IDkuNTM1UzIuMjUgMTYuOCAyLjI1IDExLjUzNXoiIGZpbGw9IiNGRjlEMEIiPjwvcGF0aD48cGF0aCBkPSJNMTEuOTM4IDIwLjA4NmM0Ljc5NyAwIDguNjg3LTMuODI5IDguNjg3LTguNTUxIDAtNC43MjItMy44OS04LjU1LTguNjg3LTguNTUtNC43OTggMC04LjY4OCAzLjgyOC04LjY4OCA4LjU1IDAgNC43MjIgMy44OSA4LjU1IDguNjg4IDguNTV6IiBmaWxsPSIjRkZEMjFFIj48L3BhdGg+PHBhdGggZD0iTTExLjg3NSAxNS4xMTNjMi40NTcgMCAzLjI1LTIuMTU2IDMuMjUtMy4yNjMgMC0uNTc2LS4zOTMtLjM5NC0xLjAyMy0uMDg5LS41ODIuMjgzLTEuMzY1LjY3NS0yLjIyNC42NzUtMS43OTggMC0zLjI1LTEuNjkzLTMuMjUtLjU4NiAwIDEuMTA3Ljc5IDMuMjYzIDMuMjUgMy4yNjNoLS4wMDN6IiBmaWxsPSIjRkYzMjNEIj48L3BhdGg+PHBhdGggZD0iTTE0Ljc2IDkuMjFjLjMyLjEwOC40NDUuNzUzLjc2Ny41ODUuNDQ3LS4yMzMuNzA3LS43MDguNjU5LTEuMjA0YTEuMjM1IDEuMjM1IDAgMDAtLjg3OS0xLjA1OSAxLjI2MiAxLjI2MiAwIDAwLTEuMzMuMzk0Yy0uMzIyLjM4NC0uMzc3LjkyLS4xNCAxLjM2LjE1My4yODMuNjM4LS4xNzcuOTI1LS4wNzlsLS4wMDIuMDAzem0tNS44ODcgMGMtLjMyLjEwOC0uNDQ4Ljc1My0uNzY4LjU4NWExLjIyNiAxLjIyNiAwIDAxLS42NTgtMS4yMDRjLjA0OC0uNDk1LjM5NS0uOTEzLjg3OC0xLjA1OWExLjI2MiAxLjI2MiAwIDAxMS4zMy4zOTRjLjMyMi4zODQuMzc3LjkyLjE0IDEuMzYtLjE1Mi4yODMtLjY0LS4xNzctLjkyNS0uMDc5bC4wMDMuMDAzem0xLjEyIDUuMzRhMi4xNjYgMi4xNjYgMCAwMTEuMzI1LTEuMTA2Yy4wNy0uMDIuMTQ0LjA2LjIxOS4xNzFsLjE5Mi4zMDZjLjA2OS4xLjEzOS4xNzUuMjA5LjE3NS4wNzQgMCAuMTUtLjA3NC4yMjMtLjE3MmwuMjA1LS4zMDJjLjA4LS4xMS4xNTctLjE4OC4yMzQtLjE2NS41MzcuMTY4Ljk4Ni41MzYgMS4yNSAxLjAyNi45MzItLjcyNCAxLjI3NS0xLjkwNSAxLjI3NS0yLjYzMyAwLS41MDgtLjMwNi0uNDI2LS44MS0uMTlsLS42MTYuMjk2Yy0uNTIuMjQtMS4xNDguNDgtMS44MjQuNDgtLjY3NiAwLTEuMzAyLS4yNC0xLjgyMy0uNDhsLS41ODktLjI4M2MtLjUyLS4yNDgtLjgzOC0uMzQyLS44MzguMTc3IDAgLjcwMy4zMiAxLjgzMSAxLjE4NyAyLjU2bC4xOC4xNHoiIGZpbGw9IiMzQTNCNDUiPjwvcGF0aD48cGF0aCBkPSJNMTcuODEyIDEwLjM2NmEuODA2LjgwNiAwIDAwLjgxMy0uOGMwLS40NDEtLjM2NC0uOC0uODEzLS44YS44MDYuODA2IDAgMDAtLjgxMi44YzAgLjQ0Mi4zNjQuOC44MTIuOHptLTExLjYyNCAwYS44MDYuODA2IDAgMDAuODEyLS44YzAtLjQ0MS0uMzY0LS44LS44MTItLjhhLjgwNi44MDYgMCAwMC0uODEzLjhjMCAuNDQyLjM2NC44LjgxMy44ek00LjUxNSAxMy4wNzNjLS40MDUgMC0uNzY1LjE2Mi0xLjAxNy40NmExLjQ1NSAxLjQ1NSAwIDAwLS4zMzMuOTI1IDEuODAxIDEuODAxIDAgMDAtLjQ4NS0uMDc0Yy0uMzg3IDAtLjczNy4xNDYtLjk4NS40MDlhMS40MSAxLjQxIDAgMDAtLjIgMS43MjIgMS4zMDIgMS4zMDIgMCAwMC0uNDQ3LjY5NGMtLjA2LjIyMi0uMTIuNjkuMiAxLjE2NmExLjI2NyAxLjI2NyAwIDAwLS4wOTMgMS4yMzZjLjIzOC41MzMuODEuOTU4IDEuODkgMS40MDVsLjI0LjA5NmMuNzY4LjMgMS40NzMuNDkyIDEuNDc4LjQ5NC44OS4yNDMgMS44MDguMzc1IDIuNzMyLjM5NCAxLjQ2NSAwIDIuNTEzLS40NDMgMy4xMTUtMS4zMTQuOTMtMS4zNDIuODQyLTIuNTc1LS4yNzQtMy43NjNsLS4xNTEtLjE1NGMtLjY5Mi0uNjg0LTEuMTU1LTEuNjktMS4yNS0xLjkxMi0uMTk1LS42NTUtLjcxLTEuMzgzLTEuNTYyLTEuMzgzLS40Ni4wMDctLjg4OS4yMzMtMS4xNS42MDUtLjI1LS4zMS0uNDk1LS41NTMtLjcxNS0uNjk0YTEuODcgMS44NyAwIDAwLS45OTMtLjMxMnptMTQuOTcgMGMuNDA1IDAgLjc2Ny4xNjIgMS4wMTcuNDYuMjE2LjI2Mi4zMzMuNTg4LjMzMy45MjUuMTU4LS4wNDcuMzIyLS4wNzEuNDg3LS4wNzQuMzg4IDAgLjczOC4xNDYuOTg1LjQwOWExLjQxIDEuNDEgMCAwMS4yIDEuNzIyYy4yMi4xNzguMzc3LjQyMi40NDUuNjk0LjA2LjIyMi4xMi42OS0uMiAxLjE2Ni4yNDQuMzcuMjc5LjgzNi4wOTMgMS4yMzYtLjIzOC41MzMtLjgxLjk1OC0xLjg4OSAxLjQwNWwtLjIzOS4wOTZjLS43Ny4zLTEuNDc1LjQ5Mi0xLjQ4LjQ5NC0uODkuMjQzLTEuODA4LjM3NS0yLjczMi4zOTQtMS40NjUgMC0yLjUxMy0uNDQzLTMuMTE1LTEuMzE0LS45My0xLjM0Mi0uODQyLTIuNTc1LjI3NC0zLjc2M2wuMTUxLS4xNTRjLjY5NS0uNjg0IDEuMTU3LTEuNjkgMS4yNTItMS45MTIuMTk1LS42NTUuNzA4LTEuMzgzIDEuNTYtMS4zODMuNDYuMDA3Ljg4OS4yMzMgMS4xNS42MDUuMjUtLjMxLjQ5NS0uNTUzLjcxOC0uNjk0LjI0NC0uMTYyLjUyMy0uMjY1LjgxNC0uM2wuMTc2LS4wMTJ6IiBmaWxsPSIjRkY5RDBCIj48L3BhdGg+PHBhdGggZD0iTTkuNzg1IDIwLjEzMmMuNjg4LS45OTQuNjM4LTEuNzQtLjMwNS0yLjY2Ny0uOTQ1LS45MjgtMS40OTUtMi4yODgtMS40OTUtMi4yODhzLS4yMDUtLjc4OC0uNjcyLS43MTRjLS40NjguMDc0LS44MSAxLjI1LjE3IDEuOTcxLjk3Ny43MjEtLjE5NSAxLjIxLS41NzMuNTM0LS4zNzUtLjY3Ny0xLjQwNS0yLjQxNi0xLjk0LTIuNzUxLS41MzItLjMzMi0uOTA3LS4xNDgtLjc4Mi41NDEuMTI1LjY4NyAyLjM1NyAyLjM1IDIuMTQgMi43MDctLjIxOC4zNjItLjk4My0uNDItLjk4My0uNDJTMi45NTMgMTQuOSAyLjQzIDE1LjQ2Yy0uNTIuNTU4LjM5OCAxLjAyNiAxLjcgMS44MDMgMS4zMDguNzc4IDEuNDEuOTg1IDEuMjI1IDEuMjgtLjE4Ny4yOTUtMy4wNy0yLjEtMy4zNC0xLjA4My0uMjcgMS4wMTEgMi45NDMgMS4zMDQgMi43NDUgMi4wMDYtLjIuNy0yLjI2NS0xLjMyNC0yLjY4NS0uNTM3LS40MjUuNzkgMi45MTMgMS43MTggMi45NCAxLjcyNSAxLjA3NS4yNzYgMy44MTMuODU5IDQuNzctLjUyMnptNC40MzIgMGMtLjY4Ny0uOTk0LS42NC0xLjc0LjMwNS0yLjY2Ny45NDMtLjkyOCAxLjQ5My0yLjI4OCAxLjQ5My0yLjI4OHMuMjA1LS43ODguNjc1LS43MTRjLjQ2NS4wNzQuODA3IDEuMjUtLjE3IDEuOTcxLS45OC43MjEuMTk1IDEuMjEuNTcuNTM0LjM3Ny0uNjc3IDEuNDA3LTIuNDE2IDEuOTQtMi43NTEuNTMyLS4zMzIuOTEtLjE0OC43ODIuNTQxLS4xMjUuNjg3LTIuMzU1IDIuMzUtMi4xMzcgMi43MDcuMjE1LjM2Mi45OC0uNDIuOTgtLjQyUzIxLjA1IDE0LjkgMjEuNTcgMTUuNDZjLjUyLjU1OC0uMzk1IDEuMDI2LTEuNyAxLjgwMy0xLjMwOC43NzgtMS40MDguOTg1LTEuMjI1IDEuMjguMTg3LjI5NSAzLjA3LTIuMSAzLjM0LTEuMDgzLjI3IDEuMDExLTIuOTQgMS4zMDQtMi43NDMgMi4wMDYuMi43IDIuMjYzLTEuMzI0IDIuNjg1LS41MzcuNDIzLjc5LTIuOTEyIDEuNzE4LTIuOTQgMS43MjUtMS4wNzcuMjc2LTMuODE1Ljg1OS00Ljc3LS41MjJ6IiBmaWxsPSIjRkZEMjFFIj48L3BhdGg+PC9zdmc+',
    targon: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlRhcmdvbjwvdGl0bGU+PHBhdGggZD0iTTE5LjQ4NSAwLjY3Mkg1LjA3N0E0LjMxNiA0LjMxNiAwIDAgMCAwLjc2MSA0Ljk4N3YxNC40MDdhNC4zMTYgNC4zMTYgMCAwIDAgNC4zMTYgNC4zMTZoMTQuNDA4YTQuMzE2IDQuMzE2IDAgMCAwIDQuMzE2LTQuMzE2VjQuOTg4QTQuMzE3IDQuMzE3IDAgMCAwIDE5LjQ4NSAwLjY3MXoiIGZpbGw9IiM2OEMzRkYiPjwvcGF0aD48cGF0aCBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0xOC45ODggNS42MDFhMC4wMjkgMC4wMjkgMCAwIDEgMC4wMzQtMC4wMSAwLjAyOSAwLjAyOSAwIDAgMSAwLjAxOCAwLjAyM2MwLjAwNSAwLjAzOCAwLjAwOSAwLjA3NyAwLjAwOSAwLjExNSAwLjAxMiAwLjU4NiAwLjAxNCAxLjE3MiAwLjAxIDEuNzU5YTQuMjY1IDQuMjY1IDAgMCAxLTAuNTI1IDIuMDUyIDMuOTk2IDMuOTk2IDAgMCAxLTIuMTg2IDEuODA3Yy0wLjMyNiAwLjExNS0wLjY2MyAwLjE4MS0xLjAxMSAwLjE5Ny0zLjI1NiAwLjAwNC02LjUxMyAwLjAwNC05Ljc3IDAtMC4wNjgtMC4wMDQtMC4xNDMtMC4wMzgtMC4xNTMtMC4xMDZhMC4xNSAwLjE1IDAgMCAxLTAuMDAxLTAuMDEzYy0wLjAyOS0xLjAyNCAwLjMwNC0xLjkwOCAxLjAwMS0yLjY1M2EzLjcwMSAzLjcwMSAwIDAgMSAyLjMzMy0xLjE2YzEuOTM1LTAuMDE1IDMuODcyLTAuMDI0IDUuODA4LTAuMDI1YTguMzkgOC4zOSAwIDAgMCAxLjM3OS0wLjE4NyA1LjYyMiA1LjYyMiAwIDAgMCAxLjY2OC0wLjYwN2MwLjItMC4xMDYgMC4zOTMtMC4yMjQgMC41NzYtMC4zNTMgMC4xOTctMC4xNSAwLjM3OC0wLjMxNyAwLjU0My0wLjUwMyAwLjA5LTAuMTExIDAuMTc5LTAuMjI0IDAuMjY3LTAuMzM2ek0xOC45MzIgMTEuNjE0YzAuMDI0LTAuMDMyIDAuMDcyLTAuMDI1IDAuMDc4IDAuMDE0IDAuMDEgMC41NDEgMC4wMTUgMS4wODIgMC4wMTUgMS42MjMgMC4wMDUgMC40MTgtMC4wMzYgMC44My0wLjEyNiAxLjIzOGEzLjkwOCAzLjkwOCAwIDAgMS0xLjY5IDIuMzk4Yy0wLjQ3OSAwLjMwNy0wLjk5OSAwLjUwOS0xLjU2MyAwLjYwMmE2LjgzNSA2LjgzNSAwIDAgMS0wLjMxMyAwLjAzYy0zLjI4IDAuMDA0LTYuNTYxIDAuMDA0LTkuODQgMGEwLjExOCAwLjExOCAwIDAgMS0wLjEwOS0wLjA3MyAwLjQyMSAwLjQyMSAwIDAgMS0wLjAyLTAuMTA2IDMuODQ3IDMuODQ3IDAgMCAxIDAuNTgtMi4wMzIgMy45MTcgMy45MTcgMCAwIDEgMS40NzQtMS4zNDIgMy42NzcgMy42NzcgMCAwIDEgMC43My0wLjI4MWMwLjIxNS0wLjA1OCAwLjQzOS0wLjA3MyAwLjY2LTAuMDc1bDUuNjcxLTAuMDQ4YTcuMTkzIDcuMTkzIDAgMCAwIDMuMjA5LTAuODU0YzAuMzk0LTAuMjMgMC43NDQtMC41MTUgMS4wNTQtMC44NTJhNC40OTMgNC40OTMgMCAwIDAgMC4xOS0wLjI0MnoiIGZpbGw9IiMxOTFCMjAiIGZpbGwtcnVsZT0iZXZlbm9kZCI+PC9wYXRoPjwvc3ZnPg==',
    venice: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlZlbmljZTwvdGl0bGU+PHBhdGggY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNOC4yOTUgMTYuMDc0YTQuMjM5IDQuMjM5IDAgMDAtMS4zNy0uNjg1IDQuMjU1IDQuMjU1IDAgMDAtMS42MzYtLjEzOCA0LjI3IDQuMjcgMCAwMC0xLjU2Ni40OTljLS40NzIuMjYtLjg3NS42MDItMS4xOS45NzMtLjMxNS4zNy0uNTkuODI0LS43NzMgMS4zMzZhNC40MzIgNC40MzIgMCAwMC0uMjU3IDEuNjQ0Yy4wMi41NjQuMTU1IDEuMTI1LjM3NSAxLjYyMXMuNTI4LjkzLjg3IDEuMjc1Yy4zNC4zNDYuNzY2LjY1NyAxLjI1Ni44ODEuNDkuMjI0IDEuMDQxLjM2IDEuNTk4LjM4MWE0LjI1OCA0LjI1OCAwIDAwMS42Mi0uMjYgNC4yNSA0LjI1IDAgMDAxLjMxOC0uNzg2Yy4zNjUtLjMxOS43MDMtLjcyOC45NTktMS4yMDYuMjU2LS40NzkuNDMtMS4wMjcuNDkyLTEuNTg5YTQuNDM2IDQuNDM2IDAgMDAtLjEzNy0xLjY1OSA0LjM0NiA0LjM0NiAwIDAwLS42NzUtMS4zOWwuOTUtLjk2NC42OTEuNzAyaC4zOTNsLjQ3NS0uNDgxdi0uMzk5bC0uNjkyLS43MDJMMTIgMTQuMTFsMS4wMDQgMS4wMTgtLjY5MS43MDJ2LjM5OWwuNDc0LjQ4aC4zOTNsLjY5MS0uNzAxLjk1Ljk2NGE0LjM0NiA0LjM0NiAwIDAwLS42NzUgMS4zOSA0LjQzNSA0LjQzNSAwIDAwLS4xMzcgMS42NmMuMDYyLjU2LjIzNiAxLjExLjQ5MiAxLjU4OHMuNTk0Ljg4Ny45NiAxLjIwNmMuMzY0LjMyLjgxMi41OTkgMS4zMTYuNzg1YTQuMjU4IDQuMjU4IDAgMDAxLjYyMS4yNjEgNC4yNjIgNC4yNjIgMCAwMDEuNTk4LS4zOGMuNDktLjIyNS45MTYtLjUzNiAxLjI1Ny0uODgyLjM0MS0uMzQ2LjY0OC0uNzc5Ljg2OS0xLjI3NS4yMi0uNDk2LjM1NS0xLjA1Ny4zNzUtMS42MmE0LjQzMyA0LjQzMyAwIDAwLS4yNTctMS42NDUgNC4zMzggNC4zMzggMCAwMC0uNzc0LTEuMzM2IDQuMjcyIDQuMjcyIDAgMDAtMS4xODktLjk3MyA0LjI3IDQuMjcgMCAwMC0xLjU2Ni0uNSA0LjI1NSA0LjI1NSAwIDAwLTEuNjM1LjE0IDQuMjM5IDQuMjM5IDAgMDAtMS4zNy42ODRsLS45MzMtLjk0Ny42OS0uNzAydi0uMzk4bC0uNDktLjQ5OGgtLjM5M2wtLjY5Mi43MDEtMS4wMDQtMS4wMThMMTguMTUgNy44N2wyLjEzMiAyLjE2M3YtMi4yNUgyMi41TDIwLjM2OCA1LjYyIDIyLjUgMy40NTdWMy4wNmwtLjQ5MS0uNDk4aC0uMzkzTDEyIDEyLjMxNiAyLjM4NCAyLjU2SDEuOTlsLS40OTEuNDk4di4zOThMMy42MzIgNS42MiAxLjUgNy43ODJoMi4yMTh2Mi4yNUw1Ljg1IDcuODdsNS4yNjYgNS4zNDItMS4wMDQgMS4wMTgtLjY5Mi0uNzAxaC0uMzkzbC0uNDkuNDk4di4zOTlsLjY5LjctLjkzMi45NDh6bTguNTQ2IDQuOTVhMS41OSAxLjU5IDAgMDAuMTA3IDEuNDljLjI1Ni40My43OTkuNzMgMS4yOTQuNzE2LjQ5NC4wMTQgMS4wMzctLjI4NyAxLjI5My0uNzE2YTEuNTkgMS41OSAwIDAwLjEwOC0xLjQ5bC4wNTQtLjA2YTEuNTMgMS41MyAwIDAwMS40NzEtLjEwN2MuNDI0LS4yNi43Mi0uODEuNzA3LTEuMzEzLjAxNC0uNTAyLS4yODMtMS4wNTMtLjcwNy0xLjMxM2ExLjUzIDEuNTMgMCAwMC0xLjQ3MS0uMTA3bC0uMDU0LS4wNTlhMS41OSAxLjU5IDAgMDAtLjEwOC0xLjQ5Yy0uMjU2LS40My0uNzk5LS43My0xLjI5My0uNzE3LS40OTUtLjAxMy0xLjAzOC4yODctMS4yOTQuNzE2YTEuNTkgMS41OSAwIDAwLS4xMDcgMS40OTFsLS4wNTQuMDU5YTEuNTMgMS41MyAwIDAwLTEuNDcyLjEwN2MtLjQyNC4yNi0uNzIuODEtLjcwNyAxLjMxMy0uMDEzLjUwMi4yODMgMS4wNTMuNzA3IDEuMzEzYTEuNTMgMS41MyAwIDAwMS40NzIuMTA3bC4wNTQuMDZ6bS05Ljc5IDEuNDlhMS41OSAxLjU5IDAgMDAuMTA4LTEuNDlsLjA1NC0uMDZhMS41MyAxLjUzIDAgMDAxLjQ3MS0uMTA3Yy40MjQtLjI2LjcyLS44MS43MDctMS4zMTMuMDE0LS41MDItLjI4My0xLjA1My0uNzA3LTEuMzEzYTEuNTMgMS41MyAwIDAwLTEuNDctLjEwN2wtLjA1NS0uMDU5YTEuNTkgMS41OSAwIDAwLS4xMDctMS40OWMtLjI1Ny0uNDMtLjgtLjczLTEuMjk0LS43MTctLjQ5NS0uMDEzLTEuMDM3LjI4Ny0xLjI5NC43MTZhMS41OSAxLjU5IDAgMDAtLjEwNyAxLjQ5MWwtLjA1NC4wNTlhMS41MyAxLjUzIDAgMDAtMS40NzEuMTA3Yy0uNDI0LjI2LS43Mi44MS0uNzA3IDEuMzEzLS4wMTQuNTAyLjI4MyAxLjA1My43MDcgMS4zMTNhMS41MyAxLjUzIDAgMDAxLjQ3MS4xMDdsLjA1NC4wNmExLjU5IDEuNTkgMCAwMC4xMDcgMS40OWMuMjU3LjQzLjguNzMgMS4yOTQuNzE2LjQ5NS4wMTQgMS4wMzctLjI4NyAxLjI5NC0uNzE2eiIgZmlsbD0iI0UwNUEyRCIgZmlsbC1ydWxlPSJldmVub2RkIj48L3BhdGg+PHBhdGggY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNMTIuMjc0IDIuNTZMMTQuOCAwbDEuMjUgMS4yNjh2NC4yNzRsLTMuNDYyIDMuNTEyaC0uNjI1TDguNSA1LjU0MlYxLjI2OEw5Ljc1IDBsMi41MjQgMi41NnpNOS43NS44OThsMi4yMTIgMi4yNDN2NC4xMkw5Ljc1IDUuMDE4Vi44OTd6bTIuODM3IDIuMjQzTDE0Ljc5OS44OTd2NC4xMmwtMi4yMTIgMi4yNDRWMy4xNHoiIGZpbGw9IiNFMDVBMkQiIGZpbGwtcnVsZT0iZXZlbm9kZCI+PC9wYXRoPjwvc3ZnPg==',
    glama: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+R2xhbWE8L3RpdGxlPjxwYXRoIGQ9Ik0xNy43MiAxMC45MjJjLjIzNy0uMjEzLjIzNS0uMjU0LS4wMjQtLjUxNC0uNDYtLjQ2LS45MjItLjkxNy0xLjM4Mi0xLjM3Ny0uMjQxLS4yNDEtLjQ3OS0uNDg3LS43Mi0uNzI4LS4xMDItLjEwMS0uMTU2LS4xOTMtLjAxMS0uMzAzLjA4Mi0uMDYyLjA0My0uMTI5LS4wMi0uMTgyLS4xNi0uMTM1LS4zNDMtLjIwMy0uNTQzLS4xMTMtLjI0LjEwNy0uNDIyLjIyNi0uNDUyLjU1OC0uMDk0IDEuMDQxLS45NzYgMS42ODUtMi4wMjYgMS41NDItMS4wMjktLjE0LTEuNjktMS4wNDItMS43Mi0xLjk4MWEuMy4zIDAgMDAtLjExOC0uMjQ4Yy0uMTItLjA5LS4yNDItLjE3OS0uMzYxLS4yNjctLjA3Mi4wNS0uMDUuMTA4LS4wMzYuMTU5LjAzLjEwOC0uMDEyLjE3LS4xMTIuMjA4LS42MjguMjM4LTEuMjU0LjQ4My0xLjg4NC43MTQtLjMyNi4xMi0uNjQ4LjI0OS0uOTY2LjM5YS44OS44OSAwIDAwLS40MDMuMzgyYy0uMTcyLS4wOTMtLjE4My0uMjI3LS4xNTMtLjM3MWEuNjk1LjY5NSAwIDAxLjM1LS40OWMuMzI5LS4xODYuNjg2LS4zMDIgMS4wMzctLjQzNi41NDktLjIxIDEuMDk1LS40MjcgMS42NDUtLjYzNy4xMDgtLjA0Mi4yMjMtLjA2OC4zNC0uMTAzLjAxOS0uMDkyLS4wMjItLjE3Ni0uMDM0LS4yNjItLjAzMi0uMjMuMDctLjM5LjI5OC0uNDI1LjQyLS4wNjUuODQ2LS4wOCAxLjI2Mi0uMTcyLjMtLjA2Ni41OTctLjE0LjkxLS4xMzUuODAyLjAxMyAxLjQwOC4zNTMgMS44MTEgMS4wNDguMDIzLjAzOC4wNDguMDc1LjA4LjEyNS41MTYtLjMxIDEuMDI2LS4zMjMgMS41MjUuMDQ1LjA5NS0uMTMyLjE1Ny0uMjcuMjUzLS4zODcuNC0uNDg3LjkyNi0uNzQ1IDEuNTM0LS44NTMuMjEtLjAzNy40MTUuMDE4LjYxNC4wNjkuNDE4LjEwNy44NDUuMTYyIDEuMjcuMjI2LjE4LjAyNy4zNjMuMDY3LjQzLjI3LjA3Mi4yMTUuMDA4LjQxNS0uMjAzLjU1NS0uMjguMTg2LS40MS40MzUtLjQzLjc2OC0uMDIyLjM5My0uMTk3LjczMi0uNDM0IDEuMDM4LS4xODUuMjQtLjM4NS40NjktLjY4NS41NzUtLjIwOC4wNzQtLjQxNS4xNC0uNjQ0LjAwNi4wMDEuMTQ0LjA5My4yMTQuMTYyLjI5MS4xNDYuMTYzLjI5My4zMjUuNDE3LjUwNi4yMi4zMjEuMjAxLjYxNC0uMDY0Ljg5OC0uMDguMDg2LS4wOTMuMTQzLS4wMi4yNTUuMi4zMDYuMzUuNjM0LjM4MyAxLjAxLjAyNy4zMDctLjIwNC43MDUtLjUzNC44NC0uMTM0LjA1NC0uMTg4LjEzNS0uMjM5LjI2NS0uMjM2LjU5Ny0uNjYyLjk3LTEuMzE2IDEuMDU0LS40NjMuMDYtLjg5NC0uMDMtMS4yODYtLjI3Ny0uMTgyLS4xMTQtLjM1LS4xNTYtLjU0Ny0uMDQ0LS4yMi4xMjUtLjQzNS4yNjItLjQ2Ny41MzQtLjA5Mi43NjgtLjEyNyAxLjU0MS0uMTA1IDIuMzE0LjAwNi4xOC4wOTUuMzMyLjIwNy40NjguMTEuMTM0LjE1LjI4LjA1NS40MzQtLjI1My40MS0uMTI1Ljc4NS4xMDIgMS4xNDguMDg2LjEzNy4xODkuMjY1LjMuMzgzLjExMy4xMjIuMTMuMjU2LjA5NS40MDUtLjAxOS4wODEtLjAzNS4xNy0uMDc5LjIzOC0uMTI4LjIwMi0uMDg1LjM5OC4wMDIuNTkzLjQ0Ljk4NC45MjggMS45MzMgMS44MDIgMi42MTguMDE3LjAxMy4wMzQuMDMuMDQ5LjA0Ni4wNjQuMDY4LjE2Mi4xNC4xMDIuMjQxYS4yOTIuMjkyIDAgMDEtLjMyLjEzNC44NjguODY4IDAgMDEtLjQxOC0uMjRjLS43MS0uNjY4LTEuMjUxLTEuNDQ3LTEuNTU0LTIuMzhhOC44MTQgOC44MTQgMCAwMC0uMTM5LS4zOTdjLS4wNy0uMTg3LS4wODQtLjM3OC4wMTQtLjU1My4wNzgtLjE0LjA0NS0uMjU4LS4wNDQtLjM1NC0uNDctLjUwNS0uNTIyLTEuMTMtLjUzNi0xLjc3MS0uMDAzLS4xMjgtLjAwNi0uMjYyLS4wNDQtLjM4Mi0uMTg1LS41OS0uMTY3LTEuMTk2LS4xNS0xLjguMDA2LS4xOS0uMDYxLS4yNy0uMjM1LS4zMTUtLjc3LS4xOTctMS40ODItLjUxOC0yLjA5LTEuMDM2YTEuNDMgMS40MyAwIDAwLS42OTItLjMwOGMtMS4wNzgtLjIwNS0yLjAwNi0xLjEzMy0yLjIxOS0yLjIwOC0uMDIxLS4xMDktLjAxMS0uMjA4LjA4My0uMjcuMTE0LS4wNzQuMjQtLjEyOS4zOC0uMDgzLjA1OC4wMTguMDc1LjA3Ny4wODEuMTM3LjEwNyAxLjA0OCAxLjA5NiAxLjgxNCAyLjEwMiAxLjk3Ljc1Mi4xMTUgMS40ODEuMDQyIDIuMjEzLS4xMjIuNDc0LS4xMDcuOTYtLjE1NSAxLjQ0LS4yMi4yMDctLjAyOC4zNzYuMDU1LjUyNy4xNzguMjc2LjIyOC41OTcuMzU1Ljk0NC40MDguMzM0LjA1MS42NjEuMDI1Ljk0Ny0uMTg1LjExOS0uMDg3LjIxOS0uMTkuMjQzLS4zMzgtLjAyMS0uMDMtLjA0NC0uMDMzLS4wNjQtLjAyMy0uNC4xOTYtLjguMTMyLTEuMTkzLS4wMDdhMy4zNiAzLjM2IDAgMDEtMS4zOTItLjkxMi43LjcgMCAwMS0uMTE3LS4xNjNjLS4wNDgtLjA5OS0uMDQtLjE5Ni4wNTQtLjI3MS4wOTQtLjA3NS4xODgtLjA5My4yODctLjAwNi4zMDUuMjY4LjYyNi41MDkgMS4wMi42MzQuMjc5LjA4OS41NTcuMDk1Ljg0My4wMjcuNDk0LS4xMTcuNDkxLS44MzIuMjE1LTEuMTMtLjIzMi0uMjQ5LS41MjUtLjI3My0uODI1LS4zMS0uMjM2LS4wMy0uNDUtLjEwNC0uNTczLS4zMy0uMTA0LS4xOS0uMDY4LS4yODcuMTM0LS4zNjEuMy0uMTEuNjA2LS4xOTYuOTMzLS4xNzguMjcuMDE2LjQ2OC4xMzYuNTkzLjM3Ny4wMzguMDc1LjA3Ni4xNS4xMjQuMjE5LjA4Mi4xMTcuMTU0LjExNC4yMy0uMDEuMDYzLS4xMDUuMTE2LS4yMTcuMTgyLS4zMzV6bS01LjM0NC0zLjkxNWMtLjA0Ni4yMTYuMDQuMzY3LjI2LjQzMy4xNzEuMDUzLjM0LjEwNy40ODcuMjE2LjEwNi4wNzcuMTk2LjE0Ni4xMTQuMy0uMDI4LjA1Mi0uMDE3LjEzMy0uMDA3LjE5OC4wMjguMTc3LjIxNC4zMS4zNjMuMjY3LjE3Mi0uMDUuMjMzLS4xNzYuMTQ2LS4zNzUtLjA5My0uMjEzLS4xNy0uNDIzLS4xNzMtLjY1OWEuMzY2LjM2NiAwIDAwLS4xMDMtLjIyNiAxLjA1OCAxLjA1OCAwIDAwLS41NzgtLjM1M2MtLjE5My0uMDQtLjM4NC0uMDI3LS41MS4xOTl6bTUuNTk0LjUwNmMuMDY2LS4wMDIuMTM2LjAxNS4xODctLjA0Ny4xNS0uMTc5LjAwOS0uNTkxLS4yMjEtLjYyOWExLjE3IDEuMTcgMCAwMC0uMzM0LS4wMDJjLS4xNzMuMDIzLS4yMjYuMTY1LS4yNjQuMzEtLjAzNS4xMzYuMDY2LjE4Ny4xNi4yNC4xMzcuMDc5LjI3OC4xNDQuNDcyLjEyOHptLS4yMjEgNC4zM2MtLjE3My4yNjctLjEzOC41NTYtLjA3Mi44NGEuMjYuMjYgMCAwMC4yOC4xOTZjLjEyOC0uMDEyLjE2NS0uMTM3LjE2NS0uMjU2LS4wMDItLjMzMy0uMTItLjY0LS4xOTgtLjk1OS0uMDk3LjAyNy0uMTEyLjExLS4xNzUuMTc5em0uOTg1LTMuODAyYy0uMDg4LS4xOS0uMjI3LS4yNTktLjQtLjE5Mi0uMTM5LjA1NS0uMTQ1LjE3NC0uMTIuMjk0LjAzLjE1Ny4xNi4yNjIuMjg5LjI0Ni4xNS0uMDE4LjI0LS4xMzkuMjMxLS4zNDh6Ij48L3BhdGg+PHBhdGggZD0iTTE3Ljc0NyA1Ljc1MmMtLjMwMi0uMTM4LS41Ni0uMDItLjgxNS4xLS4xNTguMDc0LS4yOTQuMTg0LS40MzMuMjg4LS4wNzcuMDU3LS4xNjguMTEzLS4yNjQuMDctLjA5MS0uMDQzLS4wNjUtLjE0NS0uMDczLS4yMjctLjAwNi0uMDYxLS4wMjQtLjEyNC0uMDE3LS4xODQuMDcyLS42MDYtLjMtLjkzMS0uNzY0LTEuMTg2LS4yMzgtLjEzLS40ODQtLjI2Ni0uNzc1LS4yNDEtLjEzNS4wMTEtLjI0Ni4wNTYtLjMuMTkzLjA2LjA3NS4xNDEuMDc1LjIxNy4wODkuNDA3LjA3My43OTQuMTg1IDEuMDk2LjQ5OC4yMjIuMjMuMzE5LjQ4LjE4Ni43OTFhLjMzOS4zMzkgMCAwMC4wODguNDEzYy4wNzQuMDY5LjE2Ny4xMzIuMTkuMjc1YS45OTUuOTk1IDAgMDEtLjUyMi0uMjI4Yy0uMDgyLS4wNjgtLjE0OS0uMTUzLS4yMjYtLjIyNi0uMTA3LS4xLS4xNTUtLjE5OS0uMDk1LS4zNTQuMDYzLS4xNjMtLjAzLS4zMTMtLjIzLS40MTYtLjI3Ni0uMTQ0LS41NzktLjItLjg4MS0uMjYxLS4zMzgtLjA3LS42NjEtLjE4Ny0uODktLjQ2NS0uMDk3LS4xMTctLjE5OC0uMTE3LS4zMjgtLjA4LS40MzguMTIyLS44NTIuMzEtMS4yNzUuNDcyLS43MDMuMjY3LTEuMzgzLjU4OC0yLjA0Mi45NDYtLjc1OC40MTEtMS41MTYuODMtMi4xODggMS4zNzZhMy43MjMgMy43MjMgMCAwMC0xLjAxIDEuMjg0Yy0uMDcuMTQzLS4wOTguMy0uMDk2LjQ1N2EuNTE4LjUxOCAwIDAxLS4xMzIuMzY5Yy0uNDA2LjQ2LS40OS45ODgtLjMyNyAxLjU2OC4wNDcuMTY4LjA4LjMzOC4wMi41MTItLjAyNS4wNzUtLjA2NS4xMzMtLjE0My4xNS0uNTgyLjEyNi0xLjE2Ni4xOC0xLjczLS4wNjItLjQzNy0uMTg3LS41NjUtLjUzNy0uNDAyLS45OC4xNDQtLjM5MS4zOTctLjcxMy42Ni0xLjAyNy43MjUtLjg2OCAxLjU2My0xLjYxNSAyLjQ2NS0yLjI5OGExOS4yMzUgMTkuMjM1IDAgMDEyLjIwNC0xLjQ0N2MuOTItLjUxNSAxLjg2Ny0uOTcgMi44NTctMS4zMzkuODgxLS4zMyAxLjc2NS0uNjUyIDIuNjczLS44OTdhMTQuMjA5IDE0LjIwOSAwIDAxMi4zMzctLjQ0N2MuNTU4LS4wNTQgMS4xMTUtLjA5OCAxLjY3Mi4wMDQuMTcxLjAzLjMzNy4wODEuNDkyLjE2NC4zNTYuMTkuNDc2LjQ4Ny4zMTcuODYxLS4xNjQuMzg4LS40MzUuNzAzLS43NTMuOTc3LS4xODIuMTU3LS4zNzEuMzA2LS41NTQuNDYzLS4wNi4wNTItLjExOC4wODUtLjIwOS4wNDV6bS0xMC4wMzIuMzFjLS4yMzcuMjA2LS4yODYuMTk0LS4zNi0uMTEzYTYuNjI3IDYuNjI3IDAgMDEtLjE0OS0yLjFjLjAzNS0uNDM2LjA3My0uODcxLjI0LTEuMjguMjg4LS42OTguNjg1LTEuMzIgMS4yNjktMS44MTMuMDc0LS4wNjIuMjI3LS4xMy4xNjItLjIzOC0uMDgtLjEzMi0uMjA0LS4wMDQtLjI5Mi4wNDItLjM3LjE5Ni0uNjQ4LjQ5Mi0uODY3Ljg0Ny0uMzUuNTctLjY0NiAxLjE2My0uNzg3IDEuODI1LS4wNTQuMjUyLS4wNjYuNTEtLjA5My43NjQtLjAzLjI5LS4wNDQuNTgxLS4wNDIuODcyYS42NDIuNjQyIDAgMDEtLjE0OS40MzVjLS4xOTctLjIzLS4yNzItLjQ5NC0uMzA1LS43NzItLjA3NC0uNjI1LjEwNy0xLjIwNy4zMDYtMS43ODYuMjAzLS41OTMuNDg0LTEuMTQyLjkwNi0xLjYxNC4yNjktLjMwMS42MTUtLjQ4Ljk2My0uNjYzLjIyOC0uMTIuNDU0LS4yNDQuNjg2LS4zNTUuMTQxLS4wNjcuMjkzLS4xMTYuNDU1LS4wODkuNDE2LjA3LjU4Ni4zNjUuNDk0Ljg1LS4wODkuNDU5LS4zMjkuODU0LS41NDYgMS4yNTYtLjQyNS43ODgtLjg2NyAxLjU2OC0xLjA3MiAyLjQ1Mi0uMDc3LjMzMi0uMTUuNjY0LS4yMjIuOTk3LS4wMjUuMTE1LS4wNzUuMTk3LS4xOTUuMjQ4LS4xMzguMDU5LS4yNjIuMTUtLjQwMi4yMzV6bTMuNzYtMS45MjNjLS44Mi4zNDgtMS42NC42Ni0yLjQwMiAxLjEzNi0uMDQxLS4xMy0uMDE1LS4yNDguMDAxLS4zNTYuMDQyLS4yODIuMTA3LS41Ni4xNjEtLjg0LjAyLS4xMDcuMDcyLS4xNi4xOS0uMTcuMjA0LS4wMi4zOC0uMTI3LjU2My0uMjEyYTExLjA4NSAxMS4wODUgMCAwMTIuNTA4LS44NDNjLjI2NS0uMDUzLjUzNC0uMDU2LjgwMy0uMDQ4LjAzNy4wMDEuMDgzLjAwOS4xMS4wMzEuMTQ0LjEyNS4yODQuMjUzLjQyMy4zODMuMDMyLjAzLjA1OC4wNy4wNDEuMTI0LS44MTkuMTg4LTEuNTkyLjUxOS0yLjM5Ny43OTV6Ij48L3BhdGg+PHBhdGggZD0iTTYuNzk1IDE1LjQ2NGExLjI1IDEuMjUgMCAwMC0uMDM4LjM2NGMwIC4xNC4wOC4yMjUuMTkyLjI5My4yMDYuMTI1LjI0OC4yMzIuMTUuMzY4LS4xMjIuMTY3LS4zNzQuMjIxLS41MjEuMS0uMjk5LS4yNDQtLjQyLS41NzItLjQxOS0uOTQ5IDAtLjE5Mi4wNDQtLjM3OS4xMzctLjU0OS4xLS4xODIuMDkyLS4zNzcuMDgyLS41NzMtLjAwMy0uMDU2LS4wMDctLjExMy0uMDAyLS4xNjguMDI4LS4zMTUtLjA1Mi0uNTc3LS4yMzctLjg1NC0uMzY1LS41NDYtLjI2My0xLjEzLjAyNS0xLjY5LjA3Mi0uMTM4LjE2OS0uMjY0LjIxNC0uNDE3LjAyLS4wNy4wMy0uMTMtLjAzMS0uMTgzLS40NC0uMzg1LS4yMzgtMS4yOTguMTgxLTEuNjA4LjEzNC0uMS4yNy0uMTk4LjM2OC0uMzM3LjI1NS4yMjYuMjY0LjQ1NC4wMzUuNjc5LS4yMDQuMi0uMzUyLjQyNS0uMjYuNzMuMDM3LjEyNi4xMTcuMjMuMjE2LjMxNC4wNzguMDY2LjA5OC4xMzQuMDQ0LjIxOWExLjQ4IDEuNDggMCAwMC0uMjI1LjcxMWMtLjAxMS4xNDQtLjEwMS4yNi0uMTQ1LjM5Mi0uMDgzLjI1LS4xMjQuNDk4LS4wMzMuNzU1YS42NDYuNjQ2IDAgMDAuMjE4LjMxMmMuMTA4LjA4MS4xMy4xNzIuMDk0LjMwN2EyLjI5IDIuMjkgMCAwMC0uMDA3IDEuMjI0Yy4wNTEuMTg3LS4wMDIuMzY1LS4wMzguNTZ6TTE2LjIyMS4yMTJjLjE2Ni4xOTkuMjIyLjQyLjIzNy42NjIuMDM5LjY1NS0uMTEyIDEuMjY2LS4zOTMgMS44NTEtLjA0MS4wODctLjA4My4xNTctLjE5LjE2MS0uNDU2LjAxNy0uODkyLjE1My0xLjMzOS4yMjQtLjA1My4wMDgtLjExNC4wNDUtLjE1LS4wMjItLjAzLS4wNi4wMTItLjEwNi4wNDgtLjE1YTQuNjgyIDQuNjgyIDAgMDAuODY2LTEuNmMuMDkxLS4yOTMuMDcxLS41OTcuMTI0LS44OTMuMDIyLS4xMjMuMDU3LS4yNC4xNjEtLjMyMy4xOTQtLjE1NS4zOTQtLjEzLjYzNi4wOXpNNy4xMzYgMTkuODcxYy0uMDA4LjM3LjA0NC43Mi4wNTMgMS4wNzEuMDEuMzU3LS4wMDcuNzE4LS4xNSAxLjA1NWEuODk0Ljg5NCAwIDAwLS4wNi40OTJjLjAyNi4xNzguMDQxLjM1Ny0uMDQ0LjUyNy0uMDI3LjA1My0uMDU5LjEwNS0uMTI2LjA4Ni0uMDU4LS4wMTctLjA1Ni0uMDc2LS4wNTgtLjEyNy0uMDA4LS4xNjQuMDI3LS4zMjMuMDUxLS40ODMuMDIzLS4xNTcuMDMxLS4zMDItLjEwNy0uNDMyLS4xMi0uMTEzLS4xMzgtLjI4Mi0uMTEyLS40NDFhNC41NjYgNC41NjYgMCAwMC0uMDAzLTEuNTY5Yy0uMDItLjExNC0uMDA3LS4yMzUtLjAwMy0uMzUyLjAxOS0uNjE2LS4wMzctMS4yMzEtLjA0LTEuODQ3LS4wMDItLjItLjAyNy0uNDAxLS4wMjktLjYwMyAwLS4xMjUuMDQ0LS4yMDUuMTc5LS4yMTQuMTMtLjAwOC4yNDYtLjAwNS4yODMuMTYuMDYzLjI4Ni4wNzQuNTc4LjA5Mi44NjYuMDM4LjU5OC4wNSAxLjE5Ni4wNzQgMS44MTF6TTkuNjMyIDkuMjE4Yy0uMjEyLS4wNC0uNDE3LS4wNjEtLjU5NS0uMTgzLS4xOTgtLjEzNS0uMjgzLS4zNDMtLjIxNy0uNTUyLjA0Ny0uMTQ3LjEzNi0uMTg1LjI3LS4xMDdhLjkuOSAwIDAxLjE1OS4xMjJjLjE2Mi4xNTIuMzUzLjE2Mi41NDguMDk2LjE1OS0uMDU0LjMxNC0uMTIuNDYzLS4xOTcuMTEzLS4wNTcuMTcxLS4wMzcuMjIuMDc3LjExNS4yNjIuMjQ0LjUxNS40MjIuNzQzLjEyLjE1Mi4yNDguMjg3LjQxNS4zODYuMTM5LjA4NC4xNDEuMTMuMDE0LjIxNmExLjIyMiAxLjIyMiAwIDAxLTEuMTY3LjE0NWMtLjIzMy0uMDg4LS4zNy0uMjgyLS40NTMtLjUxMy0uMDI2LS4wNzMtLjA0Ny0uMTQ5LS4wNzktLjIzM3pNOC4xNzQgMjEuNTFhMS4xNTYgMS4xNTYgMCAwMS0uMjAzLS4zOTVjLS4wMjktLjExOS0uMDIxLS4yMzYuMDU2LS4zMzUuMTY3LS4yMTQuMzgtLjE4NC40NzkuMDY5LjA3OC4xOTcuMTk1LjM2MS4zNjcuNDg3LjEwMy4wNzUuMjI4LjE0LjE2LjMwNS0uMDYzLjE1LS4yMy4yMy0uNDAxLjIwMy0uMjA3LS4wMzMtLjMyNi0uMTgtLjQ1OC0uMzM0em0zLjg1LTQuMjljLS4wNjEtLjExLS4xMTItLjIwOS0uMDgzLS4zMjguMDQzLS4xNzMuMTctLjI5Mi4zMi0uMjk4LjE2OS0uMDA2LjMyNy4xMjcuMzguMzJhLjM4Ni4zODYgMCAwMS0uMTguNDE1Yy0uMTQ5LjA4OC0uMjY5LjA2LS40MzctLjExek02LjkzIDYuNTc2Yy0uMTcuMTcxLS4yOTYuMTQ0LS4zNDctLjA3YTEuODkgMS44OSAwIDAxLS4wNzEtLjU0NmMuMDAzLS4wNTQtLjAwMy0uMTIyLjA2My0uMTQuMDY1LS4wMTguMS4wNC4xMzMuMDgzLjE1LjE5NC4xNjUuNDM0LjIyMi42NzN6Ij48L3BhdGg+PC9zdmc+',
    cloudflare: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkNsb3VkZmxhcmU8L3RpdGxlPjxwYXRoIGQ9Ik0xNi40OTMgMTcuNGMuMTM1LS41Mi4wOC0uOTgzLS4xNjEtMS4zMzgtLjIxNS0uMzI4LS41OTItLjUxOS0xLjA1LS41MTlsLTguNjYzLS4xMDlhLjE0OC4xNDggMCAwMS0uMTM1LS4wODJjLS4wMjctLjA1NC0uMDI3LS4xMDktLjAyNy0uMTYzLjAyNy0uMDgyLjEwOC0uMTY0LjE4OS0uMTY0bDguNzQ0LS4xMWMxLjA1LS4wNTQgMi4xNTMtLjkgMi41NTYtMS45MzdsLjUxMS0xLjMxYy4wMjctLjA1NS4wMjctLjExLjAyNy0uMTY0QzE3LjkyIDguOTEgMTUuNjYgNyAxMi45NDIgN2MtMi41MDMgMC00LjYyOCAxLjYzOC01LjM4MSAzLjkwM2EyLjQzMiAyLjQzMiAwIDAwLTEuODAzLS40OTFjLTEuMjEuMTA5LTIuMTUzIDEuMDkyLTIuMjg3IDIuMzItLjAyNy4zMjggMCAuNjI4LjA1NC45QzEuNTYgMTMuNjg4IDAgMTUuMzI2IDAgMTcuMzE5YzAgLjE5LjAyNy4zNTUuMDI3LjU0NSAwIC4wODIuMDguMTM3LjE2MS4xMzdoMTUuOTgzYy4wOCAwIC4xODgtLjA1NS4yMTUtLjE2NGwuMTA3LS40MzciIGZpbGw9IiNGMzgwMjAiPjwvcGF0aD48cGF0aCBkPSJNMTkuMjM4IDExLjc1aC0uMjQyYy0uMDU0IDAtLjEwOC4wNTQtLjEzNS4xMDlsLS4zNSAxLjJjLS4xMzQuNTItLjA4Ljk4My4xNjIgMS4zMzguMjE1LjMyOC41OTIuNTE4IDEuMDUuNTE4bDEuODU1LjExYy4wNTQgMCAuMTA4LjAyNy4xMzUuMDgyLjAyNy4wNTQuMDI3LjEwOS4wMjcuMTYzLS4wMjcuMDgyLS4xMDguMTY0LS4xODguMTY0bC0xLjkxLjExYy0xLjA1LjA1NC0yLjE1My45LTIuNTU3IDEuOTM3bC0uMTM0LjM1NWMtLjAyNy4wNTUuMDI2LjEzNy4xMDcuMTM3aDYuNTkyYy4wODEgMCAuMTYyLS4wNTUuMTYyLS4xMzcuMTA3LS40MS4xODgtLjg0Ni4xODgtMS4zMS0uMDI3LTIuNjItMi4xNTMtNC43NzctNC43NjItNC43NzciIGZpbGw9IiNGQ0FEMzIiPjwvcGF0aD48L3N2Zz4=',
    githubcopilot: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+R2l0aHViQ29waWxvdDwvdGl0bGU+PHBhdGggZD0iTTE5LjI0NSA1LjM2NGMxLjMyMiAxLjM2IDEuODc3IDMuMjE2IDIuMTEgNS44MTcuNjIyIDAgMS4yLjEzNSAxLjU5Mi42NTRsLjczLjk2NGMuMjEuMjc4LjMyMy42MS4zMjMuOTU1djIuNjJjMCAuMzM5LS4xNzMuNjY5LS40NTMuODY4QzIwLjIzOSAxOS42MDIgMTYuMTU3IDIxLjUgMTIgMjEuNWMtNC42IDAtOS4yMDUtMi41ODMtMTEuNTQ3LTQuMjU4LS4yOC0uMi0uNDUyLS41My0uNDUzLS44Njh2LTIuNjJjMC0uMzQ1LjExMy0uNjc5LjMyMS0uOTU2bC43My0uOTYzYy4zOTItLjUxNy45NzQtLjY1NCAxLjU5My0uNjU0bC4wMjktLjI5N2MuMjUtMi40NDYuODEtNC4yMTMgMi4wODItNS41MiAyLjQ2MS0yLjU0IDUuNzEtMi44NTEgNy4xNDYtMi44NjRoLjE5OGMxLjQzNi4wMTMgNC42ODUuMzIzIDcuMTQ2IDIuODY0em0tNy4yNDQgNC4zMjhjLS4yODQgMC0uNjEzLjAxNi0uOTYyLjA1LS4xMjMuNDQ3LS4zMDUuODUtLjU3IDEuMTA4LTEuMDUgMS4wMjMtMi4zMTYgMS4xOC0yLjk5NCAxLjE4LS42MzggMC0xLjMwNi0uMTMtMS44NTEtLjQ2NC0uNTE2LjE2NS0xLjAxMi40MDMtMS4wNDQuOTk2YTY1Ljg4MiA2NS44ODIgMCAwMC0uMDYzIDIuODg0bC0uMDAyLjQ4Yy0uMDAyLjU2My0uMDA1IDEuMTI2LS4wMTMgMS42OS4wMDIuMzI2LjIwNC42My41MS43NjUgMi40ODIgMS4xMDIgNC44MyAxLjY1NyA2Ljk5IDEuNjU3IDIuMTU2IDAgNC41MDQtLjU1NSA2Ljk4NS0xLjY1N2EuODU0Ljg1NCAwIDAwLjUxLS43NjZjLjAzLTEuNjgyLjAwNi0zLjM3Mi0uMDc2LTUuMDUzLS4wMzEtLjU5Ni0uNTI4LS44My0xLjA0Ni0uOTk2LS41NDYuMzMzLTEuMjEyLjQ2NC0xLjg1LjQ2NC0uNjc3IDAtMS45NDItLjE1Ny0yLjk5My0xLjE4LS4yNjYtLjI1OC0uNDQ3LS42NjEtLjU3LTEuMTA4LS4zMi0uMDMyLS42NC0uMDQ5LS45Ni0uMDV6bS0yLjUyNSA0LjAxM2MuNTM5IDAgLjk3Ni40MjYuOTc2Ljk1djEuNzUzYzAgLjUyNS0uNDM3Ljk1LS45NzYuOTVhLjk2NC45NjQgMCAwMS0uOTc2LS45NXYtMS43NTJjMC0uNTI1LjQzNy0uOTUxLjk3Ni0uOTUxem01IDBjLjUzOSAwIC45NzYuNDI2Ljk3Ni45NXYxLjc1M2MwIC41MjUtLjQzNy45NS0uOTc2Ljk1YS45NjQuOTY0IDAgMDEtLjk3Ni0uOTV2LTEuNzUyYzAtLjUyNS40MzctLjk1MS45NzYtLjk1MXpNNy42MzUgNS4wODdjLTEuMDUuMTAyLTEuOTM1LjQzOC0yLjM4NS45MDYtLjk3NSAxLjAzNy0uNzY1IDMuNjY4LS4yMSA0LjIyNC40MDUuMzk0IDEuMTcuNjU3IDEuOTk1LjY1N2guMDljLjY0OS0uMDEzIDEuNzg1LS4xNzYgMi43My0xLjExLjQzNS0uNDEuNzA1LTEuNDMzLjY3NS0yLjQ3LS4wMy0uODM0LS4yNy0xLjUyLS42My0xLjgxMy0uMzktLjMzNi0xLjI3NS0uNDgyLTIuMjY1LS4zOTR6bTYuNDY1LjM5NGMtLjM2LjI5Mi0uNi45OC0uNjMgMS44MTMtLjAzIDEuMDM3LjI0IDIuMDYuNjc1IDIuNDcuOTY4Ljk1NyAyLjEzNiAxLjEwNCAyLjc3NiAxLjExaC4wNDRjLjgyNSAwIDEuNTktLjI2MyAxLjk5NS0uNjU3LjU1NS0uNTU2Ljc2NS0zLjE4Ny0uMjEtNC4yMjQtLjQ1LS40NjgtMS4zMzUtLjgwNC0yLjM4NS0uOTA2LS45OS0uMDg4LTEuODc1LjA1OC0yLjI2NS4zOTR6TTEyIDcuNjE1Yy0uMjQgMC0uNTI1LjAxNS0uODQuMDQ0LjAzLjE2LjA0NS4zMzYuMDYuNTI2bC0uMDAxLjE1OWEyLjk0IDIuOTQgMCAwMS0uMDE0LjI1Yy4yMjUtLjAyMi40MjUtLjAyNy42MTItLjAyOGguMzY2Yy4xODcgMCAuMzg3LjAwNi42MTIuMDI4LS4wMTUtLjE0Ni0uMDE1LS4yNzctLjAxNS0uNDA5LjAxNS0uMTkuMDMtLjM2NS4wNi0uNTI2YTkuMjkgOS4yOSAwIDAwLS44NC0uMDQ0eiI+PC9wYXRoPjwvc3ZnPg==',
    vllm: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPnZMTE08L3RpdGxlPjxwYXRoIGQ9Ik0wIDQuOTczaDkuMzI0VjIzTDAgNC45NzN6IiBmaWxsPSIjRkRCNTE1Ij48L3BhdGg+PHBhdGggZD0iTTEzLjk4NiA0LjM1MUwyMi4zNzggMGwtNi4yMTYgMjNIOS4zMjRsNC42NjItMTguNjQ5eiIgZmlsbD0iIzMwQTJGRiI+PC9wYXRoPjwvc3ZnPg==',
    newapi: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPk5ldyBBUEk8L3RpdGxlPjxwYXRoIGQ9Ik0yMy4wNzggMTYuMzRjLS41MDYgMS4zMjMtMS4xOTggMi41MTktMi4xMTcgMy41NjItMi4zNzggMi42OTYtNS4zNzQgNC4wNTctOC45NzEgNC4wOThhLjAzNy4wMzcgMCAwMS0uMDI0LS4wMS4wNDEuMDQxIDAgMDEtLjAxMy0uMDIzLjA0MS4wNDEgMCAwMS4wMDMtLjAyNS4wMzcuMDM3IDAgMDEuMDE5LS4wMTljMS44ODYtLjc3OSAzLjQ1NC0xLjk3MyA0LjYyNS0zLjYzOWExMC4xNDggMTAuMTQ4IDAgMDAxLjYyNi0zLjY3N2MuMjE3LS45OC4zMy0xLjk1NS4yODItMi45NDItLjA0OC0xLjAxOC0uMTUyLTEuNjAxLS40ODQtMi41NjUtLjM4Ni0xLjEyLS45MTUtMi4xNi0xLjYyNy0zLjA4OS0uODgzLTEuMTU0LTEuODc2LTEuODctMi45LTIuNzc5LS45OTUtLjg4LTIuMTktMi42MjMtMS4wNTktMy43NTQuMzg0LS4zODQuOTk3LS41OSAxLjgzOC0uNjIxIDIuNDc4LS4wOSA1LjAxMSAxLjYzNiA2LjU5NyAzLjQ1My43NS44NiAxLjM4IDEuNzk4IDEuODY1IDIuODM3LjQ4NiAxLjA0MS44MTQgMi4xMjIuOTc4IDMuMjQ2LjEzMy45MTUuMTE3IDEuNDQxLjA5MiAyLjM2NWExMC44MiAxMC44MiAwIDAxLS43MyAzLjU4MnoiIGZpbGw9InVybCgjbG9iZS1pY29ucy1uZXctYXBpLTAtX1JfMF8pIj48L3BhdGg+PHBhdGggZD0iTTExLjg2LjAxYS4wNDEuMDQxIDAgMDEuMDA5LjA0OS4wMzguMDM4IDAgMDEtLjAxOC4wMThDOS45NjQuODU2IDguMzk2IDIuMDUgNy4yMjUgMy43MTZhMTAuMTQ4IDEwLjE0OCAwIDAwLTEuNjI2IDMuNjc4Yy0uMjE3Ljk3OS0uMzMgMS45NTUtLjI4MyAyLjk0MS4wNDkgMS4wMTguMTU0IDEuNjAxLjQ4NiAyLjU2NS4zODUgMS4xMi45MTQgMi4xNiAxLjYyNiAzLjA4OC44ODMgMS4xNTQgMS44NzYgMS44NzIgMi45IDIuNzguOTk1Ljg4IDIuMTkgMi42MjIgMS4wNTkgMy43NTMtLjM4NS4zODUtLjk5Ny41OTEtMS44MzguNjIyLTIuNDc4LjA4OS01LjAxMS0xLjYzNi02LjU5Ny0zLjQ1NC0uNzUtLjg2LTEuMzgtMS43OTctMS44NjUtMi44MzdhMTEuNTkxIDExLjU5MSAwIDAxLS45NzgtMy4yNDZjLS4xMzMtLjkxNC0uMTE3LTEuNDQtLjA5MS0yLjM2NC4wMzQtMS4yMjUuMjg0LTIuNDE2LjczLTMuNTgyLjUwNC0xLjMyMyAxLjE5Ny0yLjUyIDIuMTE2LTMuNTYyQzUuMjQxIDEuNDAyIDguMjM4LjA0IDExLjgzNSAwYy4wMDkgMCAuMDE4LjAwNC4wMjQuMDF6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtbmV3LWFwaS0xLV9SXzBfKSI+PC9wYXRoPjxwYXRoIGQ9Ik04LjcyMSAxMS45MDNsMi40NTUtLjcwOC43Mi0yLjQ4YS4wNjYuMDY2IDAgMDEuMTI3LjAwMmwuNTggMi4yNmMuNzc2LjQzNyAxLjY1Ljc1NSAyLjYyMi45NTZhLjA1LjA1IDAgMDEuMDI4LjA3NS4wNS4wNSAwIDAxLS4wMjQuMDE5bC0yLjM4Mi43MDlhLjE2My4xNjMgMCAwMC0uMTA5LjEwOGwtLjcyIDIuNDQ0YS4wMzQuMDM0IDAgMDEtLjAzMS4wMjcuMDM0LjAzNCAwIDAxLS4wMzQtLjAyNGwtLjcxMy0yLjM5NWEuMTgzLjE4MyAwIDAwLS4xMjgtLjEyOGwtMi4zOS0uNzA1YS4wODQuMDg0IDAgMDEtLjA0NC0uMTMuMDg0LjA4NCAwIDAxLjA0My0uMDN6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtbmV3LWFwaS0yLV9SXzBfKSI+PC9wYXRoPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImxvYmUtaWNvbnMtbmV3LWFwaS0wLV9SXzBfIiB4MT0iMTcuODg5IiB4Mj0iMTcuODg5IiB5MT0iLjg1NCIgeTI9IjI0Ij48c3RvcCBzdG9wLWNvbG9yPSIjRjg1RUFEIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRkQ3NUZEIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJsb2JlLWljb25zLW5ldy1hcGktMS1fUl8wXyIgeDE9IjUuOTM2IiB4Mj0iNS45MzYiIHkxPSIwIiB5Mj0iMjMuMTQ2Ij48c3RvcCBvZmZzZXQ9Ii4zMzIiIHN0b3AtY29sb3I9IiMxMUY1RUYiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNDNzM4RkIiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImxvYmUtaWNvbnMtbmV3LWFwaS0yLV9SXzBfIiB4MT0iMTEuOTYxIiB4Mj0iMTEuOTYxIiB5MT0iOC42NjYiIHkyPSIxNS4zMTUiPjxzdG9wIG9mZnNldD0iLjMzMiIgc3RvcC1jb2xvcj0iIzExRjVFRiI+PC9zdG9wPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI0M3MzhGQiI+PC9zdG9wPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjwvc3ZnPg==',
    openwebui: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+T3BlbldlYlVJPC90aXRsZT48cGF0aCBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0xNy42OTcgMTJjMCA0Ljk3LTMuOTYyIDktOC44NDkgOUMzLjk2MiAyMSAwIDE2Ljk3IDAgMTJzMy45NjItOSA4Ljg0OC05YzQuODg3IDAgOC44NDkgNC4wMyA4Ljg0OSA5em0tMy42MzYgMGMwIDIuOTI4LTIuMzM0IDUuMzAxLTUuMjEzIDUuMzAxLTIuODc4IDAtNS4yMTItMi4zNzMtNS4yMTItNS4zMDFTNS45NyA2LjY5OSA4Ljg0OCA2LjY5OWMyLjg4IDAgNS4yMTMgMi4zNzMgNS4yMTMgNS4zMDF6Ij48L3BhdGg+PHBhdGggZD0iTTI0IDNoLTMuMzk0djE4SDI0VjN6Ij48L3BhdGg+PC9zdmc+',
    poe: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+UG9lPC90aXRsZT48cGF0aCBkPSJNMjAuNzA4IDYuODc2YTEuNDEyIDEuNDEyIDAgMDAtMS4wMjktLjQxNWgtLjAwNmEyLjAxOSAyLjAxOSAwIDAxLTIuMDItMi4wMjNBMS40MTUgMS40MTUgMCAwMDE2LjI1NCAzSDQuODcxQTEuNDEyIDEuNDEyIDAgMDAzLjQ3IDQuNDM0YTIuMDI2IDIuMDI2IDAgMDEtMi4wMjUgMi4wMjV2LjAwMkExLjQxNCAxLjQxNCAwIDAwMCA3Ljg4M3YzLjY0MmExLjQxNCAxLjQxNCAwIDAwMS40NDQgMS40MiAyLjAyNSAyLjAyNSAwIDAxMi4wMjUgMi4wMnYzLjY5M2EuNS41IDAgMDAuODkuMzEzbDIuMDUxLTIuNTY3aDkuODQzYTEuNDEyIDEuNDEyIDAgMDAxLjQtMS40MzR2LS4wMDJjMC0xLjEyLjkwNC0yLjAyNSAyLjAyNi0yLjAyNWExLjQxMiAxLjQxMiAwIDAwMS40NDYtMS40MlY3Ljg4YzAtLjM2My0uMTQtLjcyNy0uNDE3LTEuMDA1em0tMi40MiA0LjY4N2EyLjAyNSAyLjAyNSAwIDAxLTIuMDI1IDIuMDA1SDQuODYxYTIuMDI1IDIuMDI1IDAgMDEtMi4wMjUtMi4wMDV2LTMuNzJBMi4wMjYgMi4wMjYgMCAwMTQuODYgNS44MzhoMTEuNGEyLjAyNiAyLjAyNiAwIDAxMi4wMjYgMi4wMDV2My43MmguMDAyeiI+PC9wYXRoPjxwYXRoIGQ9Ik03LjQxMyA3LjU3QTEuNDIyIDEuNDIyIDAgMDA1Ljk5IDguOTl2MS40MjJhMS40MjIgMS40MjIgMCAxMDIuODQ0IDBWOC45OWMwLS43ODQtLjYzNi0xLjQyMi0xLjQyMi0xLjQyMnptNi4yOTcgMGExLjQyMiAxLjQyMiAwIDAwLTEuNDIyIDEuNDIxdjEuNDIyYTEuNDIyIDEuNDIyIDAgMTAyLjg0NCAwVjguOTljMC0uNzg0LS42MzYtMS40MjItMS40MjItMS40MjJ6Ij48L3BhdGg+PHBhdGggZD0iTTcuMjkyIDIyLjY0M2wxLjk5My0yLjQ5Mmg5Ljg0NGExLjQxMyAxLjQxMyAwIDAwMS40LTEuNDM0IDIuMDI1IDIuMDI1IDAgMDEyLjAxNy0yLjAyN2guMDFBMS40MDkgMS40MDkgMCAwMDI0IDE1LjI3di0zLjU5NGMwLS4zNDQtLjExMy0uNjgtLjMyNC0uOTUxbC0uMzk3LS41MTl2NC4xMjdhMS40MTUgMS40MTUgMCAwMS0xLjQ0NCAxLjQyaC0uMDA3YTIuMDI2IDIuMDI2IDAgMDAtMi4wMTggMi4wMjUgMS40MTUgMS40MTUgMCAwMS0xLjQwMiAxLjQzNkg4LjU2NWwtMi4xNjkgMi43MTJhLjU3NC41NzQgMCAwMC44OTYuNzE1di4wMDJ6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtcG9lLTAtX1JfMF8pIj48L3BhdGg+PHBhdGggZD0iTTUuMDA0IDE5Ljk5MmwyLjEyLTIuNjVoOS44NDRhMS40MTQgMS40MTQgMCAwMDEuNDAyLTEuNDM3YzAtMS4xMTYuOS0yLjAyMSAyLjAxNC0yLjAyNWguMDEyYTEuNDEzIDEuNDEzIDAgMDAxLjQ0My0xLjQyMnYtNC4xM2wuNTIuNjhjLjIxLjI3My4zMjQuNjA3LjMyNC45NXYzLjU5NGExLjQxNiAxLjQxNiAwIDAxLTEuNDQzIDEuNDJoLS4wMWEyLjAyNiAyLjAyNiAwIDAwLTIuMDE2IDIuMDI2IDEuNDE0IDEuNDE0IDAgMDEtMS40MDIgMS40MzVINy45N2wtMS45MTYgMi40YS42NzEuNjcxIDAgMDEtMS4wNDktLjgzOXYtLjAwMnoiIGZpbGw9InVybCgjbG9iZS1pY29ucy1wb2UtMS1fUl8wXykiPjwvcGF0aD48ZGVmcz48bGluZWFyR3JhZGllbnQgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJsb2JlLWljb25zLXBvZS0wLV9SXzBfIiB4MT0iMzQuMDEiIHgyPSIxLjA4NiIgeTE9IjcuMzAzIiB5Mj0iMjcuNzE1Ij48c3RvcCBzdG9wLWNvbG9yPSIjNDZBNkY3Ij48L3N0b3A+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjODM2NEZGIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJsb2JlLWljb25zLXBvZS0xLV9SXzBfIiB4MT0iNC45MTUiIHgyPSIyNC4zNCIgeTE9IjIzLjUxMSIgeTI9IjkuNDY0Ij48c3RvcCBzdG9wLWNvbG9yPSIjRkY0NEQzIj48L3N0b3A+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjQ0Y0QkZGIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PC9zdmc+',
    baichuan: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkJhaWNodWFuPC90aXRsZT48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImxvYmUtaWNvbnMtYmFpY2h1YW4tX1JfMF8iIHgxPSIxNy43NjQlIiB4Mj0iMTAwJSIgeTE9IjguNjc4JSIgeTI9IjkxLjMyMiUiPjxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiNGRUMxM0UiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiNGRjY5MzMiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cGF0aCBkPSJNNy4zMzMgMmgtMy4ybC0yIDQuMzMzVjE3LjhMMCAyMmg1LjJsMi4wMjgtNC4yTDcuMzMzIDJ6bTcuMzM0IDBoLTUuMnYyMGg1LjJWMnpNMTYuOCA3LjczM0gyMlYyMmgtNS4yVjcuNzMzek0yMiAyaC01LjJ2NC4xMzNIMjJWMnoiIGZpbGw9InVybCgjbG9iZS1pY29ucy1iYWljaHVhbi1fUl8wXykiIGZpbGwtcnVsZT0ibm9uemVybyI+PC9wYXRoPjwvc3ZnPg==',
    yi: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+WWk8L3RpdGxlPjxwYXRoIGQ9Ik0xOC42MiAxMy45MjdjLjYxMSAwIDEuMTA3LjUwNSAxLjEwNyAxLjEyOHY1LjgxN2MwIC42MjMtLjQ5NiAxLjEyOC0xLjEwOCAxLjEyOGExLjExOCAxLjExOCAwIDAxLTEuMTA4LTEuMTI4di01LjgxN2MwLS42MjMuNDk2LTEuMTI4IDEuMTA4LTEuMTI4ek0xNi41OSAzLjA1MmExLjA5NCAxLjA5NCAwIDAxMS41NjItLjEyOWMuNDY2LjQwNC41MjIgMS4xMTYuMTI2IDEuNTlsLTUuOTM4IDcuMTExdjkuMTQ3YzAgLjYyNC0uNDk2IDEuMTI5LTEuMTA4IDEuMTI5YTEuMTE4IDEuMTE4IDAgMDEtMS4xMDgtMS4xMjl2LTkuNDc3bC4wMDMtLjA4OC4wMS0uMDg3Yy4wMTUtLjIzMi4xMDItLjQ2Mi4yNjEtLjY1NGw2LjE5Mi03LjQxM3pNMi45MDYgMi4yNTZhMS4wOTQgMS4wOTQgMCAwMTEuNTU5LjE1N2w0LjM4NyA1LjQ1YTEuMTQyIDEuMTQyIDAgMDEtLjE1NSAxLjU4NyAxLjA5NCAxLjA5NCAwIDAxLTEuNTU5LS4xNTdsLTQuMzg3LTUuNDVhMS4xNDQgMS4xNDQgMCAwMS4wNi0xLjQ5OGwuMDk1LS4wOXoiPjwvcGF0aD48ZWxsaXBzZSBjeD0iMjAuMTQ2IiBjeT0iMTAuNjkyIiBmaWxsPSIjMDBGRjI1IiByeD0iMS4zNTQiIHJ5PSIxLjM3OSI+PC9lbGxpcHNlPjwvc3ZnPg==',
    arcee: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkFyY2VlPC90aXRsZT48cGF0aCBkPSJNMTMuMjM2IDIuMzc3TDIuNzUxIDIwLjQ5M0gwTDExLjg2MyAwbDEuMzczIDIuMzc3em0zLjU1NCA2LjE1NmwtOS42MDYgMTEuOTZINC4xM0wxNS41MTEgNi4zMmwxLjI3OSAyLjIxMnptNi45MDggMTEuOTZIMTQuMDVsOC40MDYtMi4xNTEgMS4yNDIgMi4xNXptLTMuNDItNS45MjJsLTcuODQzIDUuOTJIOC40ODJsMTAuNTk3LTcuOTk3IDEuMiAyLjA3N3oiIGZpbGw9IiMwMDhDOEMiPjwvcGF0aD48L3N2Zz4=',
    parasail: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+UGFyYXNhaWw8L3RpdGxlPjxwYXRoIGQ9Ik0wIDE1Ljg1MmM0LjUgMCA4LjE0NyAzLjY0OCA4LjE0NyA4LjE0OEgwdi04LjE0OHoiPjwvcGF0aD48cGF0aCBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0wIDcuNjg4di4wMThDOSA3LjcwNiAxNi4yOTQgMTUgMTYuMjk0IDI0aC4wMTlsLS4wMTgtLjAzNmMzLjMzLS4yIDguODY0LTIuNDQ3IDcuNDktOS41OEExOS45NSAxOS45NSAwIDAwOS42MS4yMTNDMi40ODItMS4xNTUuMjM1IDQuMzc0LjAzNiA3LjcwNEwwIDcuNjg4eiI+PC9wYXRoPjwvc3ZnPg==',
    featherless: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+ZmVhdGhlcmxlc3MuYWk8L3RpdGxlPjxwYXRoIGQ9Ik0yMi43MjQgMy4wODhDMjEuNTI3IDIuMzc2IDE5LjkxIDIgMTguMDQ0IDJjLTIuODU0IDAtNiAuODc3LTguODI2IDIuNDAzbC0uMDItLjAwNy0uMDA0LjAyMWMtLjg1NS40NjQtMS42ODQuOTgxLTIuNDYyIDEuNTU4QzIuMTQ3IDkuMzc2Ljg2MyAxMy40MTIgMS45NDcgMTUuNTcuNzYgMTcuNTQyLjAzIDE5LjU4MyAwIDIyYzIuMjgtNC4yMzMgMy42NDgtNy42NjMgMTEuMDc2LTEzLjQzOC0yLjEyMi40NDMtNS43OSAyLjU0NS04LjI1OCA1LjczNS0uMjMzLTEuODY2IDEuMjgtNC44NzkgNC42NS03LjM3OS40MjgtLjMxNi44NzEtLjYxMiAxLjMyNC0uODkzLS4zNTQgMS4wNzEtLjI0LjgwNS0uOTc1IDIuMzA3IDEuMDg2LTEuMDAxIDEuOC0xLjYyIDIuODczLTMuMzM1YTE4Ljk5NSAxOC45OTUgMCAwMTQuMjc2LTEuNDY1Yy0uMjM4Ljc2Ny0uNjkgMi4wNjctMS4zMDIgMy4wOTUgMCAwIDEuNTUzLS4zMjQgMi44MzctLjI1LS43MDEuNzUzLTEuMzMzIDEuNTY5LTEuOTczIDIuNDAzLS44NzYgMS4xNDItMS43ODIgMi4zMjItMi45NDMgMy40MjEtLjE0LjEzMy0uMjczLjI1My0uNDA4LjM3Ny0xLjc4NC0uMTY3LTIuOTYxLjQ4My00LjA2NSAxLjYzLjg3LS4zOTUgMi4wNC0uNzIgMi43NzItLjUyNC0xLjM1IDEuMDczLTMuNDc3IDIuNDg3LTUuMjI0IDIuMzctLjMzMi40OTItLjM1My41MDctLjcxNyAxLjEgMi44MzUuNjg4IDYuMzk1LTIuMTE4IDguNDktNC4xMDMgMS4yMjktMS4xNjQgMi4xNjUtMi4zODMgMy4wNy0zLjU2IDEuODYyLTIuNDI3IDMuNDcxLTQuNTIzIDcuMDQtNS4zMkwyNCAzLjg0NmwtMS4yNzYtLjc1OHoiPjwvcGF0aD48L3N2Zz4=',
    poolside: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+UG9vbHNpZGU8L3RpdGxlPjxnIGNsaXAtcGF0aD0idXJsKCNsb2JlLWljb25zLXBvb2xzaWRlLTAtX1JfMF8pIj48bWFzayBpZD0ibG9iZS1pY29ucy1wb29sc2lkZS00LV9SXzBfIiBtYXNrVW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4PSIwIiB5PSIwIj48cGF0aCBkPSJNMjQgMEgwdjI0aDI0VjB6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtcG9vbHNpZGUtMS1fUl8wXykiPjwvcGF0aD48cGF0aCBkPSJNMjQgMEgwdjI0aDI0VjB6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtcG9vbHNpZGUtMi1fUl8wXykiPjwvcGF0aD48cGF0aCBkPSJNMjQgMEgwdjI0aDI0VjB6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtcG9vbHNpZGUtMy1fUl8wXykiPjwvcGF0aD48L21hc2s+PGcgbWFzaz0idXJsKCNsb2JlLWljb25zLXBvb2xzaWRlLTQtX1JfMF8pIj48cGF0aCBkPSJNNi43NDIgMjIuNzg2YTExLjkzIDExLjkzIDAgMDEtNS4yMzItNC45NjMgMTEuOTggMTEuOTggMCAwMS0xLjQ2My02Ljg4Ni45NzUuOTc1IDAgMDExLjk0My4xNzNjLS4xNzggMi4wMDUuMjQ2IDQgMS4yMjYgNS43NjlhOS45NjggOS45NjggMCAwMDMuNTI2IDMuNjg1bDQuNTg2LTkuNDA1Yy0xLjc5NS0uNTk4LTMuMjktLjMzOC0zLjQyNS0uMzEybC0uMDU4LjAxMmEuOTcyLjk3MiAwIDAxLTEuMDU0LS41NzZjLS4yNC0uNDQ4LS45Ni0xLjU0NC0xLjgzNC0xLjk3LS44NzMtLjQyNi0yLjIxOC0uMjg5LTIuNjUxLS4xOTVhLjk3Ny45NzcgMCAwMS0xLjA4Ny0xLjM4QzQuMTE3Ljc5MiAxMS4zMTUtMS42ODYgMTcuMjYyIDEuMjE1YzUuOTQ2IDIuOSA4LjQyMiAxMC4wOTMgNS41MjkgMTYuMDM4bC0uMDEuMDJjLTIuOTAzIDUuOTQtMTAuMDk1IDguNDE0LTE2LjAzOSA1LjUxNHptNi4zMzgtMTAuNzczbC00LjU4NiA5LjQwNWM0LjYyOSAxLjczIDkuODk2LS4xOTIgMTIuMzA0LTQuNTU4LS4zMzgtLjUyNC0uOTMyLTEuMjc1LTEuNjItMS42MS0uODg4LS40MzQtMi4xOS0uMjkyLTIuNjM3LS4xOThhLjk4OS45ODkgMCAwMS0uNjE2LS4wNTUuOTg0Ljk4NCAwIDAxLS40OS0uNDczYy0uMDI4LS4wNTgtLjczOS0xLjQzOC0yLjM1NS0yLjUxek01LjgxIDYuNTZjLjc0Ny4zNjUgMS4zNTYuOTQ0IDEuODEgMS40OSAxLjQwNi0yLjE1IDMuMzE0LTMuNzc0IDQuNzg3LTQuODJhMjAuODEgMjAuODEgMCAwMTEuNjYtMS4wNjdBMTAuMDc4IDEwLjA3OCAwIDAwMy44ODIgNi4wNzdjLjYxNy4wNDIgMS4yOTcuMTc0IDEuOTI5LjQ4MnptMTIuNjcxLTIuMjQzYy4wOS42MjQuMTUyIDEuMjk0LjE4MiAxLjk2NS4wODMgMS44MDEtLjAyMSA0LjI5Ni0uODQ0IDYuNzIyLjY4Ni4wMTggMS40ODQuMTQgMi4yMTQuNDk1LjY1Mi4zMTggMS4xOTguOCAxLjYyOCAxLjI4YTEwLjA4MiAxMC4wODIgMCAwMC0zLjE4LTEwLjQ2MnptLTUuMzk0IDUuNDZhOS41MjIgOS41MjIgMCAwMTIuOTg0IDIuMjg3YzEuMDc1LTMuNDkzLjYwNi03LjQwMi4yMTUtOC44NS0xLjM4MS41ODQtNC43NSAyLjYyLTYuODQgNS42MThhOS41MTUgOS41MTUgMCAwMTMuNjQuOTQ0eiI+PC9wYXRoPjwvZz48L2c+PGRlZnM+PGxpbmVhckdyYWRpZW50IGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0ibG9iZS1pY29ucy1wb29sc2lkZS0xLV9SXzBfIiB4MT0iNi43NSIgeDI9IjUuNjI1IiB5MT0iMjAuNTUiIHkyPSIyMC41NSI+PHN0b3Agc3RvcC1jb2xvcj0iIzExMTgyNyI+PC9zdG9wPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzExMTgyNyIgc3RvcC1vcGFjaXR5PSIwIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJsb2JlLWljb25zLXBvb2xzaWRlLTItX1JfMF8iIHgxPSI2LjgyNSIgeDI9IjcuMiIgeTE9IjExLjg1IiB5Mj0iMTEuMTM3Ij48c3RvcCBzdG9wLWNvbG9yPSIjMTExODI3IiBzdG9wLW9wYWNpdHk9IjAiPjwvc3RvcD48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMxMTE4MjciPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImxvYmUtaWNvbnMtcG9vbHNpZGUtMy1fUl8wXyIgeDE9Ii45NzUiIHgyPSIuOTc1IiB5MT0iMjAuNTEyIiB5Mj0iMTAuOTEyIj48c3RvcCBzdG9wLWNvbG9yPSIjMTExODI3Ij48L3N0b3A+PHN0b3Agb2Zmc2V0PSIuMTA1IiBzdG9wLWNvbG9yPSIjMTExODI3IiBzdG9wLW9wYWNpdHk9Ii45Ij48L3N0b3A+PHN0b3Agb2Zmc2V0PSIuOTA0IiBzdG9wLWNvbG9yPSIjMTExODI3IiBzdG9wLW9wYWNpdHk9Ii4wNCI+PC9zdG9wPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzExMTgyNyIgc3RvcC1vcGFjaXR5PSIwIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48Y2xpcFBhdGggaWQ9ImxvYmUtaWNvbnMtcG9vbHNpZGUtMC1fUl8wXyI+PHBhdGggZD0iTTAgMGgyNHYyNEgweiIgZmlsbD0iIzExMTgyNyI+PC9wYXRoPjwvY2xpcFBhdGg+PC9kZWZzPjwvc3ZnPg==',
    windsurf: 'data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMTExODI3IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+V2luZHN1cmY8L3RpdGxlPjxwYXRoIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTIzLjc4IDUuMDA0aC0uMjI4YTIuMTg3IDIuMTg3IDAgMDAtMi4xOCAyLjE5NnY0LjkxMmMwIC45OC0uODA0IDEuNzc1LTEuNzYgMS43NzVhMS44MTggMS44MTggMCAwMS0xLjQ3Mi0uNzczTDEzLjE2OCA1Ljk1YTIuMTk3IDIuMTk3IDAgMDAtMS44MS0uOTVjLTEuMTM0IDAtMi4xNTQuOTcyLTIuMTU0IDIuMTczdjQuOTRjMCAuOTgtLjc5NyAxLjc3NS0xLjc2IDEuNzc1LS41NyAwLTEuMTM2LS4yODktMS40NzItLjc3M0wuNDA4IDUuMDk4Qy4yODIgNC45MTggMCA1LjAwNyAwIDUuMjI4djQuMjg0YzAgLjIxNi4wNjYuNDI2LjE4OC42MDRsNS40NzUgNy44ODljLjMyNC40NjYuOC44MTIgMS4zNTEuOTM4IDEuMzc3LjMxNiAyLjY0NS0uNzU0IDIuNjQ1LTIuMTE3VjExLjg5YzAtLjk4Ljc4Ny0xLjc3NSAxLjc2LTEuNzc1aC4wMDJjLjU4NiAwIDEuMTM1LjI4OCAxLjQ3Mi43NzNsNC45NzIgNy4xNjNhMi4xNSAyLjE1IDAgMDAxLjgxLjk1YzEuMTU4IDAgMi4xNTEtLjk3MyAyLjE1MS0yLjE3M3YtNC45MzljMC0uOTguNzg3LTEuNzc1IDEuNzYtMS43NzVoLjE5NGMuMTIyIDAgLjIyLS4xLjIyLS4yMjJWNS4yMjVhLjIyMS4yMjEgMCAwMC0uMjItLjIyMnoiPjwvcGF0aD48L3N2Zz4=',
    volcengine: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlZvbGNlbmdpbmU8L3RpdGxlPjxwYXRoIGQ9Ik0xOS40NCAxMC4xNTNsLTIuOTM2IDExLjU4NmEuMjE1LjIxNSAwIDAwLjIxNC4yNjFoNS44N2EuMjE1LjIxNSAwIDAwLjIxNC0uMjYxbC0yLjk1LTExLjU4NmEuMjE0LjIxNCAwIDAwLS40MTIgMHpNMy4yOCAxMi43NzhsLTIuMjc1IDguOTZBLjIxNC4yMTQgMCAwMDEuMjIgMjJoNC41MzJhLjIxMi4yMTIgMCAwMC4yMTQtLjE2NS4yMTQuMjE0IDAgMDAwLS4wOTdsLTIuMjc2LTguOTZhLjIxNC4yMTQgMCAwMC0uNDEgMHoiIGZpbGw9IiMwMEU1RTUiPjwvcGF0aD48cGF0aCBkPSJNNy4yOSA1LjM1OUwzLjE0OCAyMS43MzhhLjIxNS4yMTUgMCAwMC4yMDMuMjYxaDguMjlhLjIxNC4yMTQgMCAwMC4yMTUtLjI2MUw3LjcgNS4zNThhLjIxNC4yMTQgMCAwMC0uNDEgMHoiIGZpbGw9IiMwMDZFRkYiPjwvcGF0aD48cGF0aCBkPSJNMTQuNDQuMTVhLjIxNC4yMTQgMCAwMC0uNDEgMEw4LjM2NiAyMS43MzlhLjIxNC4yMTQgMCAwMC4yMTQuMjYxSDE5LjlhLjIxNi4yMTYgMCAwMC4xNzEtLjA3OC4yMTQuMjE0IDAgMDAuMDQ0LS4xODNMMTQuNDM5LjE1eiIgZmlsbD0iIzAwNkVGRiI+PC9wYXRoPjxwYXRoIGQ9Ik0xMC4yNzggNy43NDFMNi42ODUgMjEuNzM2YS4yMTQuMjE0IDAgMDAuMjE0LjI2NGg3LjE3YS4yMTUuMjE1IDAgMDAuMjE0LS4yNjRMMTAuNjg4IDcuNzQxYS4yMTQuMjE0IDAgMDAtLjQxIDB6IiBmaWxsPSIjMDBFNUU1Ij48L3BhdGg+PC9zdmc+',
    bytedance: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPkJ5dGVEYW5jZTwvdGl0bGU+PHBhdGggZD0iTTE0Ljk0NCAxOC41ODdsLTEuNzA0LS40NDVWMTAuMDFsMS44MjQtLjQ2MmMxLS4yNTQgMS44NC0uNDYxIDEuODgtLjQ1My4wMzIgMCAuMDU2IDIuMjM1LjA1NiA0Ljk3MnY0Ljk3M2wtLjE3Ni0uMDA4Yy0uMTA0IDAtLjk1Mi0uMjA3LTEuODgtLjQ0NnoiIGZpbGw9IiMwMEM4RDIiIGZpbGwtcnVsZT0ibm9uemVybyI+PC9wYXRoPjxwYXRoIGQ9Ik03IDE2LjU0MmMwLTIuNzM2LjAyNC00Ljk4LjA2NC00Ljk4LjAzMi0uMDA4Ljg3Mi4yIDEuODguNDU0bDEuODE2LjQ2MS0uMDE2IDQuMDUtLjAyNCA0LjA0OS0xLjYzMi40MjJjLS44OTYuMjMtMS43MzYuNDQ1LTEuODU2LjQ2OUw3IDIxLjUyM3YtNC45OHoiIGZpbGw9IiMzQzhDRkYiIGZpbGwtcnVsZT0ibm9uemVybyI+PC9wYXRoPjxwYXRoIGQ9Ik0xOS4yNCAxMi40NzdjMC05LjAzLjAwOC05LjUxNS4xNDQtOS40NzUuMDcyLjAyNC43ODQuMjA3IDEuNTc2LjQwNi43OTIuMjA3IDEuNTc2LjQwNSAxLjc0NC40NDVsLjI5Ni4wOC0uMDE2IDguNTYtLjAyNCA4LjU2OC0xLjYyNC40MTRjLS44ODguMjMtMS43MjguNDM3LTEuODU2LjQ3bC0uMjQuMDU1di05LjUyM3oiIGZpbGw9IiM3OEU2REMiIGZpbGwtcnVsZT0ibm9uemVybyI+PC9wYXRoPjxwYXRoIGQ9Ik0xIDEyLjUwOWMwLTQuNjc4LjAyNC04LjUwNS4wNjQtOC41MDUuMDMyIDAgLjg3Mi4yMDcgMS44NzIuNDU0bDEuODI0LjQ2MXY3LjU4MmMwIDQuMTYtLjAxNiA3LjU3NC0uMDMyIDcuNTc0LS4wMjQgMC0uODcyLjIxNS0xLjg4LjQ3TDEgMjEuMDEzdi04LjUwNXoiIGZpbGw9IiMzMjVBQjQiPjwvcGF0aD48L3N2Zz4=',
    recursive: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSI0IDMuNCAyNiAyNy41IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjx0aXRsZT5SZWN1cnNpdmU8L3RpdGxlPjxwYXRoIGQ9Ik0gMjcuOTk0IDE1LjM3OSBMIDI3Ljk5NCAxOS4yMzggTCA5LjIzNCAzMC4wNDMgTCA1Ljg4NSAyOC4xMTQgTCA1Ljg4NSA2LjUwMyBMIDkuMjM0IDQuNTc0IFogTSA5LjUwMSAyOS4yNzQgTCAyNy40NiAxOC45MyBMIDI3LjQ2IDE1Ljk5NCBMIDEyLjA1IDI0LjgyOCBMIDEyLjA1IDEzLjkwOCBMIDkuNTAxIDEyLjM1OCBaIE0gNi42ODcgNi42NTcgTCAyMi4wOTggMTUuNTM0IEwgMTIuNTgzIDIxLjAxNCBMIDEyLjU4MyAyMy45MDcgTCAyNy4xOTIgMTUuNTMzIEwgOS4yMzQgNS4xOSBaIE0gMTIuNTgzIDIwLjM5OCBMIDE3Ljk0NiAxNy4zMDkgTCAxMi41ODMgMTQuMjIgWiIgZmlsbD0iIzExMTgyNyIvPjwvc3ZnPg==',
    stealth: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlN0ZWFsdGg8L3RpdGxlPjxwYXRoIGQ9Ik0yLjkgOC4xYzIuNi0uOCA1LjUtMS4xIDkuMS0xLjFzNi41LjMgOS4xIDEuMWMuOS4zIDEuNS45IDEuNiAxLjhsLjQgM2MuMiAxLjctLjUgMi45LTIgMy4yLTEuNy4zLTMuMi0uNS00LjUtMi0uOS0xLTIuMi0xLjQtNC42LTEuNHMtMy43LjQtNC42IDEuNGMtMS4zIDEuNS0yLjggMi4zLTQuNSAyLTEuNS0uMy0yLjItMS41LTItMy4ybC40LTNjLjEtLjkuNy0xLjUgMS42LTEuOFoiIGZpbGw9IiM0NzU1NjkiLz48ZWxsaXBzZSBjeD0iOC4xIiBjeT0iMTIuMiIgcng9IjIuMTUiIHJ5PSIxLjE1IiBmaWxsPSIjRjhGQUZDIi8+PGVsbGlwc2UgY3g9IjE1LjkiIGN5PSIxMi4yIiByeD0iMi4xNSIgcnk9IjEuMTUiIGZpbGw9IiNGOEZBRkMiLz48Y2lyY2xlIGN4PSI4LjEiIGN5PSIxMi4yIiByPSIuNjIiIGZpbGw9IiMzMzQxNTUiLz48Y2lyY2xlIGN4PSIxNS45IiBjeT0iMTIuMiIgcj0iLjYyIiBmaWxsPSIjMzM0MTU1Ii8+PC9zdmc+',
    ourfree: 'data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPk91ciBGcmVlIE1vZGVsPC90aXRsZT48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9Im9mbSIgeDE9IjIiIHkxPSIxMiIgeDI9IjIyIiB5Mj0iMTIiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBzdG9wLWNvbG9yPSIjMTRCOEE2Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjNEQ2QkZFIi8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHBhdGggZD0iTTEyIDEyYy0yLTIuNjctNC00LTYtNGE0IDQgMCAxIDAgMCA4YzIgMCA0LTEuMzMgNi00Wm0wIDBjMiAyLjY3IDQgNCA2IDRhNCA0IDAgMCAwIDAtOGMtMiAwLTQgMS4zMy02IDRaIiBmaWxsPSJub25lIiBzdHJva2U9InVybCgjb2ZtKSIgc3Ryb2tlLXdpZHRoPSIyLjYiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPjwvc3ZnPg==',
    particle: 'data:image/png;base64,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',
    primeintellect: 'data:image/png;base64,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',
    scaledown: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAMAAAD04JH5AAAAKlBMVEVHcEwUfOQUfOQUfOQUfOQUfOQUfOQUfOQUfOQUfOQUfOQUfOQUfOQUfOTmWDg8AAAADXRSTlMAdl5IiyETojMJ1b3rJNy2xAAACshJREFUeJzVW4tW4zoM9Pvt///dO3rYSUp3gaUN54rDkg2ltmVpNCOnxvyvzTdjuvu98YsxNVUTf2v8hPXbYEz7pRnA9dHDDQlb8SsTyNUUrD9g9P4Lw4doasbaMXxIJoXbJ+CSqU4mYDEBe/PwBeO2anzeW1DujcSaJAnLDsKYbp2AMaOYNCUNRzRx3Dx8xTctudYqF3evPyPoZt1QDFe4O1Mx0dZX3voUORjoO93nBYeNz4gBLNpahuLY5PIew6I9VozxEiFB3Kh8lwswnPMMxTQkyiHjQOBf3GMei88X4ElZJnWTRWyAr+c7jMrlpuELHJ4dx8AyK6icb/IBnB/r482Vmm+3SvibGYr5vxL5EXczwnDekgga+rDQnMu8FZHv3jC4i6Y0iQHYnCXOKb9AZDTPyPDuKUgWwMK0rjVrp9ChGO8hh11wgK6mhQ+qm43/azG1/vZdCJABVtwwQ2nT+dm8HbJ47I95d0HABIj/UcTNjAl4P0e0s3ByWvzIbx0eJbB2qYbF6hYkNzuv3cEtOZn4zikoCaAgLCHkae0Yzs3saO2l8NbU9wWiFaQpEnNh5pWGecqquzd1iCveYmf+V3uQr9BzDi1QbWaAfiM1sow0VXFnDo0BQ2nYpkQ/OWi8jRgkEQMEwzYHOxAFbXuAUIAKQ9z14fUWyAeJlciYHAPjiAFC5Kgx8J48INIHQcjuLcbP7pEFvjdnkQV5Ot55L1nwFp2GxDehsCSGFgIAIgaCCZljoE9H4oCgmHDAvj4IYjiYqKEymLDwOIkczRIYlWXnCaOILr3aB9UqF6cJFCzaY1R2NYazUhbiGycA7GHSJ3UY6/echvLLQWnoqhID2oJAhfGl/IykeFTSF20HCRjZegVdB1oEajAa+2AF4SsRecZN+mAogbTaMHdbxnIaxqLEgNKwQbkN85oOXsVXon/Fp9bl3DNA+JAmBUDE90SbKB4xe/7p4LE/6u+ChYMGUQwYQuTJGdcoDSdcIY4/qfefaYUiTE/1N9+JPg9rW6fSiNnA6DeZUNm27JK+Tj2Q0o+8kFR098iuIEPmU8JhtZT2gyYweHocAwOoIK/rEgM/a6Ri6OguTM/7SqAzpneEO26y0SY058fwBE5l5cZFvX/bKOmCYQJKbEcDvrWSMQFaLaqSkfHJBXX4hLt29tS0X6WNVOuZJ8bvuUH1N4tux1vAHiHc1y2ghFMHqAuIn7YEQFitEvprLzxxvdGX7VT5mOkxB4p5aOUD6FBIjHm4gMoRZkcA7YGMlLGE3uVopPovpgMFvWqvgUTq3BU2vEQKekQZpWE6O0BckDgNu2SkbEMNkoYLyL/UxVn5U4XcrK3zoD02tBwCiFBnxDvGl/GQmqhKVrN0dSuK0ihV7581MZT0qf5OmlOYzVhI0/jSECs+Ge+6xwv6Cae0GuGNqJEaAmO6n38ZXpe9PLAwpfrAWKv8zwoDnhdj1y6mnGGhg5Ww/5ANAuR1o/pT80L6RtoxoGGLRasGKKcaNK4TUH2KGBirVvVdr60AeT/c+zEjvG5T2tJHDfDiVuiTCtJsanM+nYGDWuqIgpktq/ejia2YTg32+OSUh0S39D/p0iny5ZpY/DHpI6RJg/8wjsfxEYjs7zKL8JW2pOOSq6reCdODpNjJkKqUMnz+UvfxR48J8AKEj/B7xGVq+vKPw+9IJOxHCBaiaZ3Ve0xZkk8xvQjIVPswAcUKkD7JPYxsPTcAhhfWqSnpnixfnaBbC19VbMKaPvaNt7TIMoky0onTccwUrlihQQEn5qW/KQzTZ8OfplDrzBV/nVS997mjLq76IKXC6My4duG2X0hFkUdhZLkJ1F11Xxj+NAVbSuYg3Oitb7woow5otGQfWOGWEzmRoL0EYmVWnw7PU1DqvJWbJLGM5oUynugCn7okBgg5gJEJAHdAcIAqBCyalO7zwcV4EeRieK8tGbt3vMYLYTKP+CvTV9HtRH8vOfRVk4HO6l2UG+33UMqYmDIaQYUTQKgNAO8E9g5SABr+35wAoroTVWT0zkcDr14Bn1GBRLcChM5zF15mev+yBTzjeLzRBtcgJ30E+EGwgPjGARA6ewSv74ICqxVK5e4LNjSVpZHquEQfWXAC/MWg9zm02+SDl9trZ/5LOjjpG/wBA88mi7KuNkbvKiTlwJd8kJQDioAKJ4AQI/xNSCQgUiUnWnm5/TsQyfDBpczgSTwR6n3Tk/QR8OVdlUKXc6vVChTDFS7Q5Sjls1AQN8U0ewx7Arjcb7oA/3EC0toJAhBtt1jCjFWZHqp8WtF9JUOPzjfSwGb8xV9XlBR2KpXjdtmCi5XLIajmI2DTEdMjIGGmF8ArmA49K8fyN4hZRu9MkYdLT5WORygXwP9ASfwQGjSFCq+Hc8oj09Oq9JyQREauU+esrIFUsi/AH0/IaSJYEEyuAs+6O9l2y3JcGaEE74MPGCsQKPxK5Y74eexx2l3W85tfLe6+gmKFNr4T1qUxIHWFcew6AXpHgqy28HesCsaFd+EvXNE+4eb+KVZkx30ZLtHBdlrZBRIo/rqIhiwVyGmSx1p3g8d8rgv2kyEfseLC9OTGdQPmpXu6jKhwO2LgMfifWdncLGlvjneMepNFGnK+NP8ozXz3hBiZEcNtXXScIXyre3p6Oogv+WaF+LXCTj1DzkWchkndQ6C3Xf06kw8qnAVmv2H6cI5S9br6Q7wFNAKfXJ0dkFbVaJObeVRdinQXVqH5lp0eSzhgI43glOlRnpwaFFBljtlz9lkZf7j0V8r31s/LrRwyJ7lmaNH7nMbsRODZ7RiV7de2khWyUb+z/2eLF8FKPuhuqVRa0tGkCto9ddqh9fL949NUPRFelNGY45yGxmWGUngmqkj1RUdrsf20Zfsg2bFWOqdpOfOEtFEZWJOTNNdD/fV98Ox/tgfJbsxRbTaq+Uv3lA4xVns5vOIkdyXEenCkkE6njuB6jKJWf+rLnB9we82hAWlKlexK0FXxNc3tQG0bv/D3BOT/kHvPDUiwjmwCtW74xPrUrifGRt3TcvTmXF3S70VGZcFtypiYagYdgWQo1s8bwm0Gx0D+p17QP5nbW0Do5udqmdLvlHdHCkq3+7P15QdnGoQUY8l6Jn2IvGCXhCm0O148799wbpg3ZTRUGDfp89yjD8oR9sPObzk8PT05mQOzROJ/wCTunir/U3r9BiNcPbqn9lDvIhsUpOSc5sf4+9xOQh5pKU3jzB5ocoKl3+87PXebMiLFtG1eVDbQoO3UeHmPrcepiWRYn6HeB+tvR3U/Sel9Lf48mJ6isIoO2j1l/d2VdYENlDc/yLPbe1h4FfUOVJZVX9uP7zEnTI+uWL1zAyBrDtiHBuxbbJ0lGrOOzGkLePiXH5k/twNp7NBGqszn1Ufmz62l80drtA3Gs9Ej8/c/4V2Pg3TfO5SqsJTbnnInKCZVoiqzyYqJMnW7atW7p6Ck7+Fu/Ir2fokV/VzH1bTFddMUvD5Os22dk99ki/Qdttqct1j68Okm1t9WKPMNVj92+hYXv2V8sx/M4I9VPGv2v930wUI+6r+eh95mgOI6n6n3+0xgtyo089e9ph+v0mf6y92ftFpHj9cPHN1o9trFa298mPhPFtJupFJP9f6P3urDOfqYZ7z/E5e7lx12I/Vu84+N1NuNz1+kifZLlg5U/iV7SSv0Z/bzTuhv23+Q64H0AfQzLAAAAABJRU5ErkJggg==',
  }

    const BRAND_ALIASES = {
      moonshot: 'kimi',
      glm: 'zhipu',
      zai: 'zhipu',
      zhipuai: 'zhipu',
      qwq: 'qwen',
      dashscope: 'qwen',
      alibaba: 'qwen',
      alibaba_cloud: 'qwen',
      alibabacloud: 'qwen',
      bytedance: 'doubao',
      ark: 'doubao',
      volc: 'doubao',
      volcengine: 'doubao',
      claude: 'anthropic',
      gemini: 'google',
      gemma: 'google',
      grok: 'xai',
      hy: 'hunyuan',
      xiaomi: 'mimo',
      xiaomimimo: 'mimo',
      qodercn: 'qoder',
      'deepseek-official': 'deepseek',
      'deepseek-account': 'deepseek',
      spark: 'iflytek',
      iflytekcloud: 'iflytek',
      loomy: 'iflytek',
      sensetime: 'sensenova',
      raccoon: 'sensenova',
      zcode: 'zhipu',
      kilo: 'kilocode',
      'kilo-auto': 'kilocode',
      'liquid-ai': 'liquid',
      'particle-ai': 'particle',
      particleai: 'particle',
      'prime-intellect': 'primeintellect',
      'reflection-ai': 'reflection',
      scaledownai: 'scaledown',
      'scale-down': 'scaledown',
      upstageai: 'upstage',
      flint: 'recursive',
      muse: 'meta',
      'our-free-model': 'ourfree',
      'our-free-model-region': 'ourfree',
      our_free_model: 'ourfree',
      ofm_local: 'ourfree',
      siliconflow: 'siliconcloud',
      silicon: 'siliconcloud',
      azure: 'azureai',
      'azure-openai': 'azureai',
      'google-vertex': 'vertexai',
      'aws-bedrock': 'bedrock',
      'github-copilot': 'githubcopilot',
      'open-webui': 'openwebui',
      'new-api': 'newapi',
      tencent: 'hunyuan',
      '01ai': 'yi',
      '01-ai': 'yi',
    }

    function normalizeBrandKey(raw) {
      const key = lower(raw).replace(/[\s/]+/g, '-')
      if (!key) return ''
      return BRAND_ALIASES[key] || key
    }

    function humanizeId(id) {
      const clean = String(id || '')
        .replace(/^https?:\/\//, '')
        .split(/[?#]/)[0]
        .split('/').filter(Boolean).pop() || String(id || '')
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

    /** Identify the model's own vendor (e.g. Claude inside WorkBuddy/TRAE => Anthropic). */
    function detectVendor(input) {
      const entry = input || {}
      const model = entry.model || {}
      const providerId = entry.providerId || ''
      const providerName = entry.providerName || ''
      const hay = lower([
        model.name,
        model.id,
        model.modelId,
        model.providerId,
        providerName,
        providerId,
      ].filter(Boolean).join(' '))
      for (const [key, name, color, re] of VENDOR_RULES) {
        if (re.test(hay)) return { key, name, color, short: name.slice(0, 1) }
      }
      const pRaw = model.providerId || firstPathSegment(model.id) || providerId || ''
      // Our Free Model routes share one display label (region-limited / main route)
      const p = /^our[-_]free[-_]model/.test(lower(pRaw)) ? 'our-free-model' : pRaw
      const label = platformLabel(p, providerName || providerId)
      return {
        key: lower(p) || 'other',
        name: label,
        color: '#8E8E93',
        short: String(label).replace(/[^A-Za-z0-9\u4e00-\u9fa5]/g, '').slice(0, 1).toUpperCase() || 'M',
      }
    }

    function resolveBrandIconKey(entry) {
      if (!entry) return ''
      const candidates = [
        entry.vendor && entry.vendor.key,
        entry.model && entry.model.providerId,
        entry.providerId,
      ]
      for (const candidate of candidates) {
        const key = normalizeBrandKey(candidate)
        if (key && Object.prototype.hasOwnProperty.call(BRAND_ICONS, key)) return key
      }
      return ''
    }

    /** Brand mark: model-vendor icon on a soft white tile, or a colored initial tile as fallback. */
    function BrandMark({ entry, providerId, name, size = 22 }) {
      const info = entry || null
      const iconKey = info ? resolveBrandIconKey(info) : ''
      if (iconKey) {
        return h('span', {
          className: 'ma-brand ma-brand-icon',
          style: { width: size, height: size, borderRadius: Math.max(5, Math.round(size * 0.28)) },
          'aria-hidden': true,
        }, h('img', {
          className: 'ma-brand-img',
          src: BRAND_ICONS[iconKey],
          alt: '',
          draggable: false,
        }))
      }
      const vendor = info && info.vendor ? info.vendor : null
      const raw = String((vendor && vendor.name) || (info && (info.name || info.providerName)) || name || providerId || '?')
        .trim().replace(/^https?:\/\//, '')
      const found = raw.match(/[A-Za-z0-9\u4e00-\u9fa5]/)
      const initial = (found ? found[0] : '?').toUpperCase()
      const color = vendor && vendor.color && vendor.color !== '#8E8E93'
        ? vendor.color
        : brandColor((info && info.providerId) || providerId || raw)
      return h('span', {
        className: 'ma-brand',
        style: { width: size, height: size, fontSize: Math.round(size * 0.5), background: color },
        'aria-hidden': true,
      }, initial)
    }

/* ---------- Settings view ---------- */

    function SettingRow({ label, hint, children }) {
      return h('div', { className: 'ma-set-row' },
        h('div', { className: 'ma-set-copy' },
          h('div', { className: 'ma-set-label' }, label),
          hint ? h('div', { className: 'ma-set-hint' }, hint) : null),
        h('div', { className: 'ma-set-control' }, children))
    }

    const ANIM_DEMO_NAMES = ['DeepSeek-V4-Pro', 'GLM-5.3', 'Kimi-K3']

    const FX_ROWS = [
      ['fxExit', '退场动画', '面板、来源下拉、行菜单、团队确认气泡、Toast 关闭时播放更快的加速退场'],
      ['fxOrigin', '原点感知弹出', '弹层从触发按钮 / 「来源」芯片 / 「⋯」按钮 / 圆钮的位置展开'],
      ['fxSlide', '滑动指示胶囊', 'tab、设置分段控件、推理强度条的白底选中块滑动跟随（键盘切换时瞬移）'],
      ['fxFlip', 'FLIP 共享元素', '选模型进入收缩卡片时品牌图标从列表行飞到卡片头部，返回列表时再飞回'],
      ['fxStagger', '列表错峰浮现', '丝滑 / Q弹档位下，分组标题与模型行逐行错峰落位'],
      ['fxDip', '视图切换过渡', '列表 ↔ 收缩卡片 ↔ 设置 切换时内容轻微下沉淡入'],
      ['fxGlint', '玻璃反光跟随', '指针在主面板上移动时毛玻璃高光柔和跟随（毛玻璃选「关闭」时不生效）'],
      ['fxMagnet', '圆钮磁性吸附', '鼠标靠近团队协作圆钮时按钮轻微吸附偏移'],
      ['fxPress', '按压回弹', '按钮按下微缩、松开弹性回弹'],
      ['fxMicro', '微反馈', '选中勾号描线、收藏星标弹跳、探测涟漪、Toast 对勾图标'],
    ]

    function SettingsView({ settings, onSetting, onBack, stats, actions, previewNonce, onPreview }) {
      const fileRef = useRef(null)
      const activeAnim = ANIMATION_OPTIONS.find(a => a.id === settings.animation) || ANIMATION_OPTIONS[3]
      const activeGlass = GLASS_OPTIONS.find(g => g.id === settings.glass) || GLASS_OPTIONS[2]
      const slideOn = settings.animation !== 'off' && settings.fxSlide !== false
      const fxProfile = deriveFxProfile(settings)

      const switchRow = (key, label, hint) => h(SettingRow, { key, label, hint },
        h(Toggle, { checked: !!settings[key], label, onChange: v => onSetting(key, v) }))

      const applyFxProfile = (id) => {
        if (id === 'custom') return
        const preset = FX_PRESETS[id]
        if (!preset) return
        for (const key of FX_KEYS) {
          if (!!settings[key] !== preset[key]) onSetting(key, preset[key])
        }
      }

      return h('div', { className: 'ma-settings' },
        h('div', { className: 'ma-settings-head' },
          h('button', {
            type: 'button', className: 'ma-icon-btn', 'aria-label': '返回模型列表', title: '返回',
            onClick: onBack,
          }, h(Icon, { name: 'back', size: 18 })),
          h('div', { className: 'ma-settings-title' }, '设置'),
          h('div', { className: 'ma-settings-sub' }, '改动立即生效并保存在本机')),
        h('div', { className: 'ma-settings-body' },

          h('div', { className: 'ma-set-group-title' }, '外观'),
          h(SettingRow, { label: '主题', hint: '「自动」跟随宿主深浅色' },
            h(Segmented, { value: settings.theme, options: THEME_OPTIONS, ariaLabel: '主题', slide: slideOn, onChange: v => onSetting('theme', v) })),
          h(SettingRow, { label: '面板尺寸', hint: '紧凑 620×420 · 标准 742×482 · 宽 880×560' },
            h(Segmented, { value: settings.size, options: SIZE_OPTIONS, ariaLabel: '面板尺寸', slide: slideOn, onChange: v => onSetting('size', v) })),
          h(SettingRow, { label: '列表密度', hint: '控制每一行模型的高度' },
            h(Segmented, { value: settings.density, options: DENSITY_OPTIONS, ariaLabel: '列表密度', slide: slideOn, onChange: v => onSetting('density', v) })),
          h(SettingRow, { label: '毛玻璃质感', hint: activeGlass.hint },
            h(Segmented, { value: settings.glass, options: GLASS_OPTIONS, ariaLabel: '毛玻璃质感', slide: slideOn, onChange: v => onSetting('glass', v) })),
          h('div', { className: 'ma-set-block' },
            h('div', { className: 'ma-set-top' },
              h('div', { className: 'ma-set-copy' },
                h('div', { className: 'ma-set-label' }, '开合动画'),
                h('div', { className: 'ma-set-hint' }, activeAnim.hint)),
              h('div', { className: 'ma-set-control' },
                h(Segmented, { value: settings.animation, options: ANIMATION_OPTIONS, ariaLabel: '开合动画', slide: slideOn, onChange: v => { onSetting('animation', v); onPreview() } }))),
            h('div', { className: 'ma-anim-demo-wrap' },
              h('div', { key: previewNonce, className: 'ma-anim-demo', 'data-ma-anim': settings.animation },
                ANIM_DEMO_NAMES.map((name, i) => h('div', { key: name, className: 'ma-anim-demo-row', style: { '--ma-i': i } },
                  h('span', { className: 'ma-anim-demo-dot' }),
                  h('span', { className: 'ma-anim-demo-name' }, name),
                  i === 0 ? h(Icon, { name: 'check', size: 12 }) : null))),
              h('button', { type: 'button', className: 'ma-link-btn', onClick: onPreview }, '重播动画'))),

          h('div', { className: 'ma-set-group-title' }, '动效细节'),
          h(SettingRow, {
            label: '动效方案',
            hint: settings.animation === 'off'
              ? '当前「开合动画」为关闭档，以下动效全部停用；把开合动画改成其他档位后生效。'
              : '一键切换：全部 / 精简（保留退场、原点弹出、滑动指示、按压回弹）/ 自定义 / 关闭；下面每个动效也可单独开关。',
          }, h(Segmented, { value: fxProfile, options: FX_PROFILE_OPTIONS, ariaLabel: '动效方案', slide: slideOn, onChange: applyFxProfile })),
          ...FX_ROWS.map(([key, label, hint]) => switchRow(key, label, hint)),

          h('div', { className: 'ma-set-group-title' }, '显示'),
          h(SettingRow, { label: '主列表分组', hint: '「连接来源」把免费模型、WorkBuddy、渠道账号和你的 API 分成大组，组内再按模型厂商分小组' },
            h(Segmented, { value: settings.groupBy, options: GROUP_BY_OPTIONS, ariaLabel: '主列表分组', slide: slideOn, onChange: v => onSetting('groupBy', v) })),
          switchRow('askEffort', '选模型后选推理强度', '点选带多个档位的模型后，上方列表收起，只留下推理强度条与团队按钮；选定档位才一次性生效'),
          switchRow('confirmSingleEffort', '仅 1 档也等待确认', '关闭时，只有 1 个档位的模型会被直接选中，不再停下来等待'),
          switchRow('showEffort', '推理强度条', '在面板底部显示当前模型的推理强度分段切换'),
          switchRow('showTeam', '团队协作按钮', '在推理强度条右侧显示智能体团队协作圆钮'),
          switchRow('showFavorites', '收藏分组', '在「全部」顶部优先展示已收藏的模型'),
          switchRow('showRecent', '最近使用分组', '在「全部」顶部展示最近选过的模型'),
          switchRow('showTags', '模型标签', '显示模型自带的角标（如免费、NEW）'),
          switchRow('showProbe', '探测状态点', '在每行显示可用性状态点，并提供探测按钮与「仅可用」筛选'),

          h('div', { className: 'ma-set-group-title' }, '操作'),
          switchRow('keyboard', '键盘导航', '↑ ↓ 移动高亮，Enter 确认；选档阶段 ← → 换档、Enter 确认'),
          switchRow('hotkey', '快捷键 Alt+M', '在任意位置按 Alt+M 开合模型选择器'),
          switchRow('autofocus', '打开后聚焦搜索框', '关闭后打开面板不会抢输入焦点'),
          switchRow('closeOnSelect', '选择后关闭面板', '关闭后选中模型面板保持打开，可继续调推理强度'),

          h('div', { className: 'ma-set-group-title' }, '数据'),
          h(SettingRow, {
            label: '隐藏的模型',
            hint: stats.hiddenCount ? `已隐藏 ${stats.hiddenCount} 款，不再出现在列表里` : '没有隐藏任何模型',
          }, h('button', { type: 'button', className: 'ma-btn', disabled: !stats.hiddenCount, onClick: actions.onUnhideAll }, '全部恢复')),
          h(SettingRow, { label: '收藏', hint: `已收藏 ${stats.favCount} 款` },
            h('button', { type: 'button', className: 'ma-btn', disabled: !stats.favCount, onClick: actions.onClearFavorites }, '清空收藏')),
          h(SettingRow, { label: '最近使用', hint: `已记录 ${stats.recentCount} 款` },
            h('button', { type: 'button', className: 'ma-btn', disabled: !stats.recentCount, onClick: actions.onClearRecent }, '清空最近')),
          h(SettingRow, {
            label: '手动来源归类',
            hint: stats.overrideCount ? `已手动指定 ${stats.overrideCount} 款模型的来源分类` : '没有手动改过（行尾「⋯」→ 修改来源分类）',
          }, h('button', { type: 'button', className: 'ma-btn', disabled: !stats.overrideCount, onClick: actions.onClearOverrides }, '全部恢复自动')),
          h(SettingRow, { label: '配置备份', hint: '把主题、动画、收藏、隐藏项等导出为 JSON，换机可导入' },
            h('div', { className: 'ma-btn-row' },
              h('button', { type: 'button', className: 'ma-btn', onClick: actions.onExport }, '导出配置'),
              h('button', { type: 'button', className: 'ma-btn', onClick: () => { if (fileRef.current) fileRef.current.click() } }, '导入配置'),
              h('input', {
                ref: fileRef,
                type: 'file',
                accept: '.json,application/json',
                className: 'ma-file-input',
                onChange: e => {
                  const file = e.target.files && e.target.files[0]
                  if (file) actions.onImportFile(file)
                  e.target.value = ''
                },
              }))),
          h(SettingRow, { label: '恢复默认', hint: '只重置外观与行为设置，收藏与隐藏项不受影响' },
            h('button', { type: 'button', className: 'ma-btn is-danger', onClick: actions.onReset }, '恢复默认设置')),
        ))
    }

/* ---------- Team orb (agent teams toggle) ---------- */

    function TeamOrb({ teamProps, locked, popRef, onError, themeAttr, glassAttr, exitMs, magnet, origin, press }) {
      const teamMode = typeof teamProps.useProjection === 'function' ? teamProps.useProjection('agentTeam') : undefined
      const modelSelection = typeof teamProps.useProjection === 'function' ? teamProps.useProjection('modelSelection') : undefined
      const addressedChild = typeof teamProps.useSession === 'function'
        ? teamProps.useSession(snapshot => !!(snapshot && snapshot.subagent !== null))
        : false
      const listedChild = typeof teamProps.useSessions === 'function'
        ? teamProps.useSessions(list => !!(list && list.byId && list.byId[teamProps.sessionId] && list.byId[teamProps.sessionId].origin === 'subagent'))
        : false
      const [pending, setPending] = useState(false)
      const [confirm, setConfirm] = useState(false)
      const [confirmPos, setConfirmPos] = useState(null)
      const btnRef = useRef(null)
      const lastConfirmPosRef = useRef(null)
      const orbRafRef = useRef(0)
      const orbPosRef = useRef(null)
      if (confirm && confirmPos) lastConfirmPosRef.current = confirmPos
      useEffect(() => () => {
        if (orbRafRef.current) window.cancelAnimationFrame(orbRafRef.current)
      }, [])
      useEffect(() => {
        if (magnet !== false) return
        if (orbRafRef.current) { window.cancelAnimationFrame(orbRafRef.current); orbRafRef.current = 0 }
        orbPosRef.current = null
        if (btnRef.current) {
          btnRef.current.style.setProperty('--ma-mag-x', '0px')
          btnRef.current.style.setProperty('--ma-mag-y', '0px')
        }
      }, [magnet])
      const [confirmMounted, confirmClosing] = usePresence(confirm && !!confirmPos, exitMs === undefined ? EXIT_MS.silky : exitMs)
      const teamAvailable = !addressedChild && !listedChild && teamMode !== undefined
      const teamOn = !!(teamMode && teamMode.enabled)

      const closeConfirm = useCallback(() => {
        setConfirm(false)
        setConfirmPos(null)
      }, [])

      useEffect(() => {
        if (!confirm) return undefined
        const onKey = (event) => {
          if (event.key !== 'Escape' || event.isComposing || event.keyCode === 229) return
          event.preventDefault()
          event.stopPropagation()
          if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation()
          closeConfirm()
          if (btnRef.current && typeof btnRef.current.focus === 'function') btnRef.current.focus()
        }
        window.addEventListener('keydown', onKey, true)
        return () => window.removeEventListener('keydown', onKey, true)
      }, [confirm, closeConfirm])

      useEffect(() => {
        if (confirm && !teamOn) closeConfirm()
      }, [confirm, teamOn, closeConfirm])

      const applyTeamMode = async (enabled) => {
        if (pending || locked) return
        if (typeof teamProps.setTeamMode !== 'function') {
          onError('团队协作服务未就绪，请稍后重试')
          return
        }
        setPending(true)
        closeConfirm()
        onError('')
        try {
          const result = await teamProps.setTeamMode(enabled)
          if (result && result.ok === false) {
            const reason = result.error && (result.error.message || result.error.code)
            onError(`团队协作切换失败：${reason || '未知错误'}`)
          }
        } catch (error) {
          onError(`团队协作切换失败：${error instanceof Error ? error.message : String(error)}`)
        } finally {
          setPending(false)
        }
      }

      if (!teamAvailable) return null

      const handleClick = () => {
        if (pending || locked || modelSelection === undefined) return
        onError('')
        if (teamOn) {
          if (modelSelection.lastUsed !== null && modelSelection.lastUsed !== undefined) {
            if (confirm) { closeConfirm(); return }
            const rect = btnRef.current && typeof btnRef.current.getBoundingClientRect === 'function'
              ? btnRef.current.getBoundingClientRect()
              : null
            setConfirm(true)
            setConfirmPos(rect ? {
              left: Math.max(12, Math.min(window.innerWidth - 282, rect.right - 270)),
              bottom: Math.max(12, window.innerHeight - rect.top + 8),
            } : { left: 12, bottom: 80 })
            return
          }
          void applyTeamMode(false)
          return
        }
        closeConfirm()
        void applyTeamMode(true)
      }

      const confirmShown = confirm ? confirmPos : (confirmMounted ? lastConfirmPosRef.current : null)
      const handleOrbMove = (event) => {
        if (magnet === false) return
        orbPosRef.current = { x: event.clientX, y: event.clientY }
        if (orbRafRef.current) return
        orbRafRef.current = window.requestAnimationFrame(() => {
          orbRafRef.current = 0
          const el = btnRef.current
          const p = orbPosRef.current
          if (!el || !p) return
          const r = el.getBoundingClientRect()
          if (!r.width || !r.height) return
          const dx = Math.max(-1, Math.min(1, (p.x - (r.left + r.width / 2)) / (r.width / 2))) * 4
          const dy = Math.max(-1, Math.min(1, (p.y - (r.top + r.height / 2)) / (r.height / 2))) * 4
          el.style.setProperty('--ma-mag-x', dx.toFixed(2) + 'px')
          el.style.setProperty('--ma-mag-y', dy.toFixed(2) + 'px')
        })
      }
      const handleOrbLeave = () => {
        if (orbRafRef.current) { window.cancelAnimationFrame(orbRafRef.current); orbRafRef.current = 0 }
        orbPosRef.current = null
        const el = btnRef.current
        if (!el) return
        el.style.setProperty('--ma-mag-x', '0px')
        el.style.setProperty('--ma-mag-y', '0px')
      }
      if (magnet === false && btnRef.current) {
        btnRef.current.style.setProperty('--ma-mag-x', '0px')
        btnRef.current.style.setProperty('--ma-mag-y', '0px')
      }

      return h(React.Fragment, null,
        h('button', {
          ref: btnRef,
          type: 'button',
          className: 'ma-team-orb' + (teamOn ? ' is-on' : '') + (pending ? ' is-pending' : ''),
          disabled: locked || pending || modelSelection === undefined,
          'aria-pressed': teamOn,
          'aria-label': `智能体团队协作：${teamOn ? '已开启' : '已关闭'}`,
          title: modelSelection === undefined
            ? '正在读取会话状态…'
            : teamOn
              ? '智能体团队协作 · 已开启（点击关闭）'
              : '智能体团队协作 · 已关闭（点击开启）',
          onPointerMove: handleOrbMove,
          onPointerLeave: handleOrbLeave,
          onClick: handleClick,
        },
          pending
            ? h(Spinner, { size: 13 })
            : h(Icon, { name: 'team', size: 15 })),
        confirmMounted && confirmShown
          ? ReactDOM.createPortal(
            h('div', {
              ref: popRef,
              className: 'ma-layer ma-team-pop',
              'data-ma-theme': themeAttr,
              'data-ma-glass': glassAttr,
              'data-ma-closing': confirmClosing ? '1' : undefined,
              'data-ma-fx-press': press === false ? '0' : undefined,
              style: { left: confirmShown.left, bottom: confirmShown.bottom, transformOrigin: origin === false ? 'right bottom' : '94% 100%' },
              role: 'alertdialog',
              'aria-label': '确认关闭智能体团队协作',
            },
              h('div', { className: 'ma-team-pop-title' }, '关闭智能体团队协作？'),
              h('p', { className: 'ma-team-pop-text' }, '当前会话已经发起过模型请求。关闭后不会删除已有任务、子代理和聊天记录，只是后续不再使用团队模式。'),
              h('div', { className: 'ma-team-pop-actions' },
                h('button', { type: 'button', className: 'ma-btn', onClick: closeConfirm }, '取消'),
                h('button', { type: 'button', className: 'ma-btn is-danger', disabled: pending, onClick: () => { void applyTeamMode(false) } }, '确认关闭'))),
            document.body,
          )
          : null,
      )
    }

    /* ---------- Model row (memoized so typing/search only re-renders rows that actually changed) ---------- */

    const ModelRow = React.memo(function ModelRow({
      entry, selected, kb, fav, busy, busyAny, showTags, showProbe, probeTone, probeDetail, index,
      choose, toggleFavorite, openRowMenu,
    }) {
      const key = entry.key
      return h('div', {
        className: 'ma-row' + (selected ? ' is-selected' : '') + (kb ? ' is-kb' : ''),
        style: { '--ma-i': index },
        role: 'option',
        'aria-selected': selected,
        'data-kb': kb ? '1' : undefined,
        'data-ma-key': key,
      },
        h('button', {
          type: 'button',
          className: 'ma-row-main',
          disabled: busy || busyAny,
          title: [entry.name, entry.providerName + ' / ' + entry.model.id, entry.model.description].filter(Boolean).join('\n'),
          onClick: () => choose(entry),
        },
          h(BrandMark, { entry, size: 22 }),
          h('span', { className: 'ma-row-name' }, entry.name),
          showTags && entry.badge ? h('span', { className: 'ma-tag' + (entry.free ? ' is-free' : '') }, entry.badge) : null,
          showTags && !entry.badge && entry.ctxK ? h('span', { className: 'ma-tag is-ctx' }, formatCtx(entry.ctxK)) : null,
          h('span', { className: 'ma-row-grow' }),
          showProbe ? h('span', { className: 'ma-probe-wrap', title: probeDetail }, h('span', { className: `ma-probe-dot is-${probeTone}` })) : null,
          busy ? h(Spinner, { size: 14 }) : (selected ? h('span', { className: 'ma-row-check' }, h(Icon, { name: 'check', size: 12 })) : null)),
        h('button', {
          type: 'button',
          className: 'ma-row-act ma-row-star' + (fav ? ' is-on' : ''),
          'aria-label': fav ? '取消收藏' : '收藏',
          'aria-pressed': fav,
          title: fav ? '取消收藏' : '收藏',
          onClick: (event) => { event.stopPropagation(); toggleFavorite(key) },
        }, h(Icon, { name: 'star', size: 15 })),
        h('button', {
          type: 'button',
          className: 'ma-row-act ma-row-more',
          'aria-label': '更多操作',
          'aria-haspopup': 'menu',
          title: '更多',
          onClick: (event) => openRowMenu(event, entry),
        }, h(Icon, { name: 'more', size: 16 })),
      )
    })

    /* ---------- Module-level instance registry + optional Alt+M hotkey ---------- */

    const SELECTOR_INSTANCES = new Set()
    const HOTKEY_STATE = { enabled: true }
    let globalHotkeyBound = false

    function ensureGlobalHotkey() {
      if (globalHotkeyBound || typeof window === 'undefined') return
      globalHotkeyBound = true
      window.addEventListener('keydown', (event) => {
        if (!HOTKEY_STATE.enabled) return
        if (event.code !== 'KeyM' || !event.altKey || event.ctrlKey || event.metaKey || event.isComposing || event.repeat) return
        let fallback = null
        for (const inst of SELECTOR_INSTANCES) {
          if (!inst || !inst.el || !inst.el.isConnected) continue
          if (inst.isOpen()) {
            event.preventDefault()
            inst.close()
            return
          }
          if (!fallback && inst.el.getClientRects().length > 0) fallback = inst
        }
        if (fallback) {
          event.preventDefault()
          fallback.open()
        }
      })
    }

    function formatCtx(k) {
      if (!Number.isFinite(k) || k <= 0) return ''
      if (k >= 1000000) return `${Math.round(k / 100000) / 10}M`
      if (k >= 1000) return `${Math.round(k / 1000)}K`
      return String(k)
    }

    /* ---------- Main selector component ---------- */

    function AtlasModelSelect(props) {
      const { locked, available, directory, load, select } = props
      const state = useSyncExternalStore(
        fn => directory.subscribe(fn),
        () => directory.getSnapshot(),
      )
      const sessionId = props.sessionId || ''

      const [settings, setSettings] = useState(readSettings)
      const [open, setOpen] = useState(false)
      const [view, setView] = useState('list')
      const [query, setQuery] = useState('')
      const [tab, setTab] = useState('all')
      const [sourceFilter, setSourceFilter] = useState('')
      const [providerMenuOpen, setProviderMenuOpen] = useState(false)
      const [overrides, setOverrides] = useState(() => readObjectStorage(SOURCE_OVERRIDE_KEY))
      const [pendingChoice, setPendingChoice] = useState(null)
      const [stageIndex, setStageIndex] = useState(0)
      const [onlyAvailable, setOnlyAvailable] = useState(false)
      const [favorites, setFavorites] = useState(() => readStringList(FAV_KEY))
      const [recent, setRecent] = useState(() => readStringList(RECENT_KEY))
      const [hidden, setHidden] = useState(() => readStringList(HIDDEN_KEY))
      const [effortMap, setEffortMap] = useState(() => readObjectStorage(EFFORT_MAP_KEY))
      const [effortPref, setEffortPref] = useState(() => readObjectStorage(EFFORT_PREF_KEY))
      const [health, setHealth] = useState({})
      const [job, setJob] = useState(null)
      const [busyKey, setBusyKey] = useState('')
      const [effortPending, setEffortPending] = useState('')
      const [error, setError] = useState('')
      const [toast, setToast] = useState('')
      const [pos, setPos] = useState(null)
      const [kbIndex, setKbIndex] = useState(0)
      const [rowMenu, setRowMenu] = useState(null)
      const [previewNonce, setPreviewNonce] = useState(0)

      const animOn = settings.animation !== 'off'
      const fxExit = animOn && settings.fxExit !== false
      const fxOrigin = animOn && settings.fxOrigin !== false
      const fxSlide = animOn && settings.fxSlide !== false
      const fxFlip = animOn && settings.fxFlip !== false
      const fxStagger = animOn && settings.fxStagger !== false
      const fxDip = animOn && settings.fxDip !== false
      const fxGlint = animOn && settings.fxGlint !== false
      const fxMagnet = animOn && settings.fxMagnet !== false
      const fxPress = animOn && settings.fxPress !== false
      const fxMicro = animOn && settings.fxMicro !== false
      const exitMs = fxExit ? exitMsFor(settings.animation) : 0
      const [panelMounted, panelClosing] = usePresence(open, exitMs)
      const [toastMounted, toastClosing] = usePresence(!!toast, exitMs)
      const [sourcePopMounted, sourcePopClosing] = usePresence(providerMenuOpen && open && view === 'list' && !pendingChoice, exitMs)

      const rootRef = useRef(null)
      const triggerRef = useRef(null)
      const panelRef = useRef(null)
      const searchRef = useRef(null)
      const listRef = useRef(null)
      const rowMenuRef = useRef(null)
      const teamPopRef = useRef(null)
      const composingRef = useRef(false)
      const openRef = useRef(false)
      openRef.current = open
      const jobRef = useRef(null)
      jobRef.current = job
      const toastTimerRef = useRef(0)
      const effortBusyRef = useRef(false)
      const actionsRef = useRef({})
      const lastPanelRef = useRef(null)
      const lastRowMenuNodeRef = useRef(null)
      const lastToastRef = useRef('')
      const flipRef = useRef(null)
      const glintRafRef = useRef(0)
      const glintRef = useRef(null)
      const glintPosRef = useRef({ x: 170, y: 90 })

      const showToast = useCallback((message) => {
        setToast(message)
        window.clearTimeout(toastTimerRef.current)
        toastTimerRef.current = window.setTimeout(() => setToast(''), 2200)
      }, [])

      /* --- derived model data --- */

      const hiddenSet = useMemo(() => new Set(hidden), [hidden])
      const entries = useMemo(() => {
        const out = []
        for (const group of state.groups || []) {
          for (const model of group.models || []) {
            const key = `${group.id}::${model.id}`
            if (hiddenSet.has(key)) continue
            const badgeText = textOf(model && model.badge && model.badge.text)
            const ctxRaw = model && (model.contextWindow || model.contextLength || model.contextTokens)
            const ctxK = Number.isFinite(ctxRaw) && ctxRaw > 0 ? ctxRaw : null
            const providerName = group.name || group.id
            const name = (model && model.name) || model.id
            const base = {
              key,
              providerId: group.id,
              providerName,
              model,
              name,
              badge: badgeText,
              free: /免费|限免|free/i.test(badgeText),
              ctxK,
            }
            const autoSource = classifySource({ providerId: group.id, providerName, modelName: name, modelId: model && model.id })
            const override = overrides[key]
            const manual = SOURCE_IDS.includes(override)
            base.autoSource = autoSource
            base.override = manual ? override : ''
            base.source = manual ? override : autoSource
            base.vendor = detectVendor(base)
            base.search = lower([model.name, model.id, model.description, providerName, badgeText, SOURCE_LABELS[base.source]].filter(Boolean).join(' '))
            out.push(base)
          }
        }
        return out
      }, [state, hiddenSet, overrides])
      const entryMap = useMemo(() => new Map(entries.map(e => [e.key, e])), [entries])
      const rowMenuEntry = rowMenu ? (entryMap.get(rowMenu.key) || null) : null
      const rowMenuVisible = !!(rowMenu && rowMenuEntry)
      const [rowMenuMounted, rowMenuClosing] = usePresence(rowMenuVisible, exitMs)
      const currentKey = state.current ? `${state.current.provider}::${state.current.model}` : ''
      const stageMode = !!pendingChoice

      const rawCurrent = useMemo(() => {
        const cur = state.current
        if (!cur) return null
        for (const group of state.groups || []) {
          if (group.id !== cur.provider) continue
          for (const model of group.models || []) {
            if (String(model.id) === String(cur.model)) {
              const providerName = group.name || group.id
              const name = model.name || model.id
              const base = { key: `${group.id}::${model.id}`, providerId: group.id, providerName, model, name }
              base.autoSource = classifySource({ providerId: group.id, providerName, modelName: name, modelId: model.id })
              const override = overrides[base.key]
              base.override = SOURCE_IDS.includes(override) ? override : ''
              base.source = base.override || base.autoSource
              base.vendor = detectVendor(base)
              return base
            }
          }
        }
        return null
      }, [state, overrides])
      const currentReasoning = rawCurrent ? rawCurrent.model.reasoning : null
      const effortChoices = useMemo(() => {
        if (!currentReasoning || !Array.isArray(currentReasoning.efforts)) return []
        return currentReasoning.efforts.map(level => ({ id: String(level.id), name: textOf(level.name) || String(level.id) }))
      }, [currentReasoning])
      const effectiveEffort = state.current && state.current.reasoningEffort !== undefined && state.current.reasoningEffort !== null
        ? state.current.reasoningEffort
        : (currentReasoning && currentReasoning.defaultEffort)

      /* --- probe state helpers --- */

      const probingKeySet = useMemo(() => {
        if (!job || job.state !== 'running') return null
        const set = new Set()
        for (const key of job.keys || []) {
          const record = health[key]
          if (!record || (Number(record.at) || 0) < (job.startedAt || 0)) set.add(key)
        }
        return set
      }, [job, health])

      const effectiveStateOf = useCallback((key) => {
        if (probingKeySet && probingKeySet.has(key)) return 'probing'
        return effectiveProbeState(health[key])
      }, [probingKeySet, health])

      /* --- filtering + grouping --- */

      const queryTokens = useMemo(() => query.trim().toLowerCase().split(/\s+/).filter(Boolean), [query])

      const matchSourceFilter = useCallback((entry) => {
        if (!sourceFilter) return true
        if (sourceFilter.startsWith('src:')) return entry.source === sourceFilter.slice(4)
        if (sourceFilter.startsWith('p:')) return entry.providerId === sourceFilter.slice(2)
        return true
      }, [sourceFilter])

      const visibleEntries = useMemo(() => entries.filter(entry => {
        if (tab === 'fav' && !favorites.includes(entry.key)) return false
        if (tab === 'recent' && !recent.includes(entry.key)) return false
        if (!matchSourceFilter(entry)) return false
        if (queryTokens.length && !queryTokens.every(token => entry.search.includes(token))) return false
        if (onlyAvailable) {
          const st = (probingKeySet && probingKeySet.has(entry.key)) ? 'probing' : effectiveProbeState(health[entry.key])
          if (st !== 'available') return false
        }
        return true
      }), [entries, tab, favorites, recent, matchSourceFilter, queryTokens, onlyAvailable, health, probingKeySet])

      const sections = useMemo(() => {
        const pickOrdered = keys => {
          const map = new Map(visibleEntries.map(e => [e.key, e]))
          return keys.map(k => map.get(k)).filter(Boolean)
        }
        if (tab === 'fav') return [{ key: 'fav', title: '收藏', entries: pickOrdered(favorites) }]
        if (tab === 'recent') return [{ key: 'recent', title: '最近使用', entries: pickOrdered(recent) }]

        const isPlain = !queryTokens.length && !sourceFilter && !onlyAvailable
        const used = new Set()
        const out = []
        if (isPlain && settings.showFavorites) {
          const list = favorites.map(k => entryMap.get(k)).filter(e => e && !used.has(e.key))
          if (list.length) {
            out.push({ key: 'fav', title: '收藏', entries: list })
            for (const e of list) used.add(e.key)
          }
        }
        if (isPlain && settings.showRecent) {
          const list = recent.map(k => entryMap.get(k)).filter(e => e && !used.has(e.key)).slice(0, MAX_RECENT)
          if (list.length) {
            out.push({ key: 'recent', title: '最近使用', entries: list })
            for (const e of list) used.add(e.key)
          }
        }
        const rest = visibleEntries.filter(e => !used.has(e.key))

        // default: big groups by connection source, sub-grouped by model vendor inside each group
        if (settings.groupBy === 'source' && !sourceFilter) {
          const buckets = new Map()
          for (const entry of rest) {
            let list = buckets.get(entry.source)
            if (!list) { list = []; buckets.set(entry.source, list) }
            list.push(entry)
          }
          for (const src of SOURCE_IDS) {
            const list = buckets.get(src)
            if (!list || !list.length) continue
            const subMap = new Map()
            for (const entry of list) {
              const vk = entry.vendor.key
              let sub = subMap.get(vk)
              if (!sub) { sub = { key: vk, name: entry.vendor.name, entries: [] }; subMap.set(vk, sub) }
              sub.entries.push(entry)
            }
            const subgroups = subMap.size > 1 ? [...subMap.values()] : null
            out.push({ key: 'src:' + src, title: SOURCE_LABELS[src], source: src, entries: list, subgroups })
          }
          return out
        }

        const groups = new Map()
        for (const entry of rest) {
          let bucket = groups.get(entry.providerId)
          if (!bucket) {
            bucket = { key: 'g:' + entry.providerId, title: entry.providerName, providerId: entry.providerId, entries: [] }
            groups.set(entry.providerId, bucket)
          }
          bucket.entries.push(entry)
        }
        for (const bucket of groups.values()) out.push(bucket)
        return out
      }, [tab, favorites, recent, entryMap, queryTokens.length, sourceFilter, onlyAvailable, visibleEntries, settings.showFavorites, settings.showRecent, settings.groupBy])

      const flatEntries = useMemo(() => {
        const arr = []
        for (const sec of sections) for (const entry of sec.entries) arr.push(entry)
        return arr
      }, [sections])
      const kbKey = flatEntries[kbIndex] ? flatEntries[kbIndex].key : ''
      const orderIndex = useMemo(() => {
        const map = new Map()
        flatEntries.forEach((e, i) => map.set(e.key, i))
        return map
      }, [flatEntries])

      // source filter dropdown: top level = connection source, children = concrete provider routes
      const sourceMenu = useMemo(() => {
        const srcMap = new Map()
        for (const entry of entries) {
          let s = srcMap.get(entry.source)
          if (!s) { s = { id: entry.source, count: 0, providers: new Map() }; srcMap.set(entry.source, s) }
          s.count += 1
          let p = s.providers.get(entry.providerId)
          if (!p) { p = { id: entry.providerId, name: entry.providerName, count: 0 }; s.providers.set(entry.providerId, p) }
          p.count += 1
        }
        return SOURCE_IDS.filter(id => srcMap.has(id)).map(id => {
          const s = srcMap.get(id)
          const providers = [...s.providers.values()].map(p => ({
            ...p,
            // OFM routes: free pool vs EAC co-pay lane share "Our Free Model · region-limited"
            name: /^our[-_]free[-_]model/.test(p.id) ? (id === 'channel' ? 'EAC 渠道' : 'Our Free Model') : p.name,
          }))
          const showChildren = id === 'channel' || id === 'api' ? true : providers.length > 1
          return { id, label: SOURCE_LABELS[id], count: s.count, providers: showChildren ? providers : [] }
        })
      }, [entries])
      const filterLabel = useMemo(() => {
        if (!sourceFilter) return ''
        if (sourceFilter.startsWith('src:')) return SOURCE_LABELS[sourceFilter.slice(4)] || ''
        if (sourceFilter.startsWith('p:')) {
          const pid = sourceFilter.slice(2)
          for (const s of sourceMenu) for (const p of s.providers) if (p.id === pid) return p.name
          const hit = entries.find(e => e.providerId === pid)
          return hit ? hit.providerName : pid
        }
        return ''
      }, [sourceFilter, sourceMenu, entries])

      const probeUnknownTargets = useMemo(() => visibleEntries.filter(entry => {
        const st = effectiveProbeState(health[entry.key])
        return st === 'unknown' || st === 'expired'
      }), [visibleEntries, health])
      const probeRunning = !!(job && job.state === 'running')

      /* --- position --- */

      const updatePos = useCallback(() => {
        const el = triggerRef.current
        if (!el) return
        const r = el.getBoundingClientRect()
        const preset = SIZE_PRESETS[settings.size] || SIZE_PRESETS.standard
        const vw = window.innerWidth
        const vh = window.innerHeight
        const width = Math.max(320, Math.min(preset.width, vw - 24))
        const right = Math.max(12, Math.min(vw - width - 12, vw - r.right))
        const spaceAbove = r.top - 12
        const spaceBelow = vh - r.bottom - 12
        const placeBelow = spaceAbove < Math.min(preset.height, 300) && spaceBelow > spaceAbove
        const availableSpace = placeBelow ? spaceBelow : spaceAbove
        const height = Math.max(260, Math.min(preset.height, availableSpace))
        // Origin-aware motion: grow out of the trigger button's center.
        const panelLeft = vw - right - width
        const panelTop = placeBelow ? r.bottom + 8 : r.top - 8 - height
        const ox = Math.max(12, Math.min(width - 12, r.left + r.width / 2 - panelLeft))
        const oy = Math.max(0, Math.min(height, r.top + r.height / 2 - panelTop))
        const origin = `${Math.round(ox)}px ${Math.round(oy)}px`
        const next = placeBelow
          ? { width, height, right, top: r.bottom + 8, origin }
          : { width, height, right, bottom: vh - r.top + 8, origin }
        setPos(prev => {
          if (prev && prev.width === next.width && prev.height === next.height && prev.right === next.right
            && prev.top === next.top && prev.bottom === next.bottom && prev.origin === next.origin) return prev
          return next
        })
      }, [settings.size])

      /* --- probe IO --- */

      const applyProbePayload = useCallback((payload) => {
        if (!payload || payload.ok === false) return
        if (payload.health && typeof payload.health === 'object') {
          setHealth(prev => ({ ...prev, ...payload.health }))
        }
        if (payload.job) {
          const j = payload.job
          const nextJob = {
            id: j.id,
            state: j.state,
            done: j.done,
            total: j.total,
            startedAt: j.startedAt || Date.now(),
            keys: Array.isArray(j.keys) ? j.keys : [],
          }
          setJob(prev => {
            if (prev && prev.id === nextJob.id && prev.state === nextJob.state && prev.done === nextJob.done && prev.total === nextJob.total) return prev
            return nextJob
          })
          if (j.results && typeof j.results === 'object') {
            setHealth(prev => ({ ...prev, ...j.results }))
          }
        } else {
          setJob(prev => (prev && prev.state === 'running' ? prev : null))
        }
      }, [])

      const refreshHealth = useCallback(() => {
        fetchProbeHealth()
          .then(payload => applyProbePayload(payload))
          .catch(() => {})
      }, [applyProbePayload])

      const startProbe = useCallback(async (targets) => {
        if (!targets || !targets.length || !settings.showProbe) return
        setError('')
        try {
          const payload = await postProbe({
            action: 'probe',
            items: targets.map(entry => ({ key: entry.key, provider: entry.providerId, model: entry.model.id })),
          })
          if (!payload || payload.ok === false) {
            setError((payload && payload.error) || '探测启动失败')
            return
          }
          applyProbePayload(payload)
        } catch (err) {
          setError('探测启动失败：' + (err instanceof Error ? err.message : String(err)))
        }
      }, [settings.showProbe, applyProbePayload])

      /* --- open / close --- */

      const focusSearch = useCallback(() => {
        const el = searchRef.current
        if (!el) return
        try {
          el.focus()
          if (typeof el.select === 'function') el.select()
        } catch { /* ignore */ }
      }, [])

      const cancelRunningJob = useCallback(() => {
        const active = jobRef.current
        if (active && active.state === 'running') {
          postProbe({ action: 'cancel', jobId: active.id }).catch(() => {})
        }
      }, [])

      const closeMenu = useCallback(() => {
        cancelRunningJob()
        setJob(null)
        setOpen(false)
        setView('list')
        setQuery('')
        setTab('all')
        setSourceFilter('')
        setProviderMenuOpen(false)
        setOnlyAvailable(false)
        setRowMenu(null)
        setPendingChoice(null)
        setStageIndex(0)
        setError('')
        setKbIndex(0)
      }, [cancelRunningJob])

      const openMenu = useCallback(() => {
        if (!available) return
        for (const inst of SELECTOR_INSTANCES) {
          if (inst && inst.el !== rootRef.current && inst.isOpen()) inst.close()
        }
        setView('list')
        setQuery('')
        setTab('all')
        setSourceFilter('')
        setProviderMenuOpen(false)
        setOnlyAvailable(false)
        setRowMenu(null)
        setPendingChoice(null)
        setStageIndex(0)
        setError('')
        setKbIndex(0)
        setPreviewNonce(prev => prev + 1)
        updatePos()
        setOpen(true)
        try { load() } catch { /* store exposes load errors */ }
        refreshHealth()
      }, [available, load, updatePos, refreshHealth])

      actionsRef.current.open = openMenu
      actionsRef.current.close = closeMenu

      /* --- favorites / recents / effort memory --- */

      const pushRecent = useCallback((key) => {
        if (!key) return
        setRecent(prev => {
          const next = [key, ...prev.filter(x => x !== key)].slice(0, MAX_RECENT)
          writeJsonStorage(RECENT_KEY, next)
          return next
        })
      }, [])

      const rememberEffort = useCallback((modelKey, effortId, effortName, updateGlobal) => {
        if (!modelKey || effortId === undefined || effortId === null || effortId === '') return
        const bucket = effortBucket({ id: effortId, name: effortName })
        setEffortMap(prev => {
          const next = { ...prev, [modelKey]: { id: effortId, bucket } }
          writeJsonStorage(EFFORT_MAP_KEY, next)
          return next
        })
        if (!updateGlobal) return
        setEffortPref(prev => {
          const next = { id: effortId, bucket, label: textOf(effortName) || prev.label || '' }
          writeJsonStorage(EFFORT_PREF_KEY, next)
          return next
        })
      }, [])

      const toggleFavorite = useCallback((key) => {
        setFavorites(prev => {
          const next = prev.includes(key) ? prev.filter(x => x !== key) : [key, ...prev]
          writeJsonStorage(FAV_KEY, next)
          return next
        })
      }, [])

      const hideModel = useCallback((entry) => {
        setHidden(prev => {
          if (prev.includes(entry.key)) return prev
          const next = [...prev, entry.key]
          writeJsonStorage(HIDDEN_KEY, next)
          return next
        })
        showToast(`已隐藏「${entry.name}」，可在设置里恢复`)
      }, [showToast])

      const copyModelId = useCallback((entry) => {
        const text = `${entry.providerId}/${entry.model.id}`
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(text).then(() => showToast('已复制模型 ID'), () => showToast(text))
          } else {
            showToast(text)
          }
        } catch {
          showToast(text)
        }
      }, [showToast])

      const setSourceOverride = useCallback((entry, sourceId) => {
        if (!entry) return
        const manual = SOURCE_IDS.includes(sourceId) ? sourceId : ''
        setOverrides(prev => {
          const next = { ...prev }
          if (!manual) delete next[entry.key]
          else next[entry.key] = manual
          writeJsonStorage(SOURCE_OVERRIDE_KEY, next)
          return next
        })
        if (manual) showToast(`已将「${entry.name}」归入「${SOURCE_LABELS[manual]}」`)
        else showToast('已恢复自动归类')
      }, [showToast])

      const clearOverrides = useCallback(() => {
        setOverrides({})
        writeJsonStorage(SOURCE_OVERRIDE_KEY, {})
        showToast('已恢复全部自动归类')
      }, [showToast])

      /* --- select model / apply effort --- */

      const effortChoicesOf = useCallback((entry) => {
        const r = entry && entry.model && entry.model.reasoning
        if (!r || !Array.isArray(r.efforts)) return []
        return r.efforts.map(level => ({ id: String(level.id), name: textOf(level.name) || String(level.id) }))
      }, [])

      const recommendedEffortFor = useCallback((entry) => {
        const r = entry && entry.model && entry.model.reasoning
        if (!r) return undefined
        const sameRoute = !!(state.current && state.current.provider === entry.providerId && state.current.model === entry.model.id)
        const currentEffort = sameRoute
          ? (state.current.reasoningEffort !== undefined && state.current.reasoningEffort !== null ? state.current.reasoningEffort : r.defaultEffort)
          : (state.current && state.current.reasoningEffort)
        return resolveEffort({
          efforts: r.efforts,
          defaultEffort: r.defaultEffort,
          modelKey: entry.key,
          effortMap,
          globalPref: effortPref,
          currentEffort,
        })
      }, [state, effortMap, effortPref])

      const commitSelection = useCallback(async (entry, explicitEffort) => {
        if (!entry || busyKey || effortBusyRef.current) return false
        const targetReasoning = entry.model.reasoning
        const explicit = explicitEffort !== undefined && explicitEffort !== null && explicitEffort !== ''
        const reasoningEffort = explicit ? explicitEffort : recommendedEffortFor(entry)
        const selection = {
          provider: entry.providerId,
          model: entry.model.id,
          ...(reasoningEffort === undefined ? {} : { reasoningEffort }),
        }
        effortBusyRef.current = true
        setBusyKey(entry.key)
        setError('')
        try {
          const result = await select(selection)
          if (result && result.ok === false) {
            const err = result.error || {}
            setError(`${err.code || 'model/select'}: ${err.message || '模型切换失败'}`)
            return false
          }
          if (reasoningEffort !== undefined) {
            const level = (targetReasoning && targetReasoning.efforts || []).find(x => String(x.id) === String(reasoningEffort))
            rememberEffort(entry.key, reasoningEffort, level && level.name, explicit)
          }
          pushRecent(entry.key)
          return true
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err))
          return false
        } finally {
          effortBusyRef.current = false
          setBusyKey('')
        }
      }, [busyKey, recommendedEffortFor, select, rememberEffort, pushRecent])

      /** Shrink the panel into the effort-picking stage: nothing is committed until an effort is clicked. */
      const enterStage = useCallback((entry) => {
        const choices = effortChoicesOf(entry)
        const rec = recommendedEffortFor(entry)
        let idx = choices.findIndex(c => c.id === String(rec))
        if (idx < 0) idx = 0
        setError('')
        setRowMenu(null)
        setProviderMenuOpen(false)
        setStageIndex(idx)
        setPendingChoice({ key: entry.key, entry, effort: rec })
      }, [effortChoicesOf, recommendedEffortFor])

      // Measure a row's brand mark (source side of the shared-element transition into the stage card).
      const findRowBrandRect = useCallback((key) => {
        const root = panelRef.current
        if (!root || !key) return null
        const rows = root.querySelectorAll('.ma-row')
        for (const row of rows) {
          if (row.getAttribute('data-ma-key') !== key) continue
          const brand = row.querySelector('.ma-brand')
          if (brand && typeof brand.getBoundingClientRect === 'function') {
            const rect = brand.getBoundingClientRect()
            if (rect.width) return rect
          }
        }
        return null
      }, [])

      const cancelStage = useCallback(() => {
        let flip = null
        if (pendingChoice && fxFlip && panelRef.current) {
          const brand = panelRef.current.querySelector('.ma-stage-head .ma-brand')
          if (brand && typeof brand.getBoundingClientRect === 'function') {
            const rect = brand.getBoundingClientRect()
            if (rect.width) flip = { key: pendingChoice.key, rect, mode: 'back' }
          }
        }
        flipRef.current = flip
        setPendingChoice(null)
        setStageIndex(0)
        window.setTimeout(() => focusSearch(), 0)
      }, [focusSearch, pendingChoice, fxFlip])

      const confirmStage = useCallback(async (effortId) => {
        const pending = pendingChoice
        if (!pending || busyKey || effortBusyRef.current) return
        const ok = await commitSelection(pending.entry, effortId)
        if (!ok) return
        if (settings.closeOnSelect) closeMenu()
        else cancelStage()
      }, [pendingChoice, busyKey, commitSelection, settings.closeOnSelect, closeMenu, cancelStage])

      const choose = useCallback(async (entry) => {
        if (!entry || busyKey || effortBusyRef.current) return
        const r = entry.model.reasoning
        const count = r && Array.isArray(r.efforts) ? r.efforts.length : 0
        const wait = settings.askEffort && (count >= 2 || (count === 1 && settings.confirmSingleEffort))
        if (wait) {
          const rect = fxFlip ? findRowBrandRect(entry.key) : null
          flipRef.current = rect ? { key: entry.key, rect, mode: 'enter' } : null
          enterStage(entry)
          return
        }
        flipRef.current = null
        const ok = await commitSelection(entry)
        if (ok && settings.closeOnSelect) closeMenu()
      }, [busyKey, settings.askEffort, settings.confirmSingleEffort, settings.closeOnSelect, enterStage, commitSelection, closeMenu, findRowBrandRect, fxFlip])

      const applyEffort = useCallback(async (effortId) => {
        const provider = state.current && state.current.provider
        const modelId = state.current && state.current.model
        if (!provider || !modelId || busyKey || effortBusyRef.current) return
        effortBusyRef.current = true
        setEffortPending(String(effortId))
        setError('')
        try {
          const selection = { provider, model: modelId, ...(effortId ? { reasoningEffort: effortId } : {}) }
          const result = await select(selection)
          if (result && result.ok === false) {
            const err = result.error || {}
            setError(`${err.code || 'model/select'}: ${err.message || '推理强度切换失败'}`)
            return
          }
          const level = effortChoices.find(x => x.id === String(effortId))
          rememberEffort(currentKey, effortId, level && level.name, true)
          pushRecent(currentKey)
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err))
        } finally {
          effortBusyRef.current = false
          setEffortPending('')
        }
      }, [state, busyKey, select, effortChoices, rememberEffort, pushRecent, currentKey])

      /* --- sliding indicators + glass glint --- */

      const listEffortActive = settings.showEffort && rawCurrent && effortChoices.length
        ? [String(effortPending || effectiveEffort || ''), currentKey, effortChoices.length].join('|')
        : ''
      const listEffortRef = useIndicatorGroup(listEffortActive, fxSlide)
      const stageEffortActive = pendingChoice
        ? [pendingChoice.key, stageIndex, ((pendingChoice.entry.model.reasoning && pendingChoice.entry.model.reasoning.efforts) || []).length].join('|')
        : ''
      const stageEffortRef = useIndicatorGroup(stageEffortActive, fxSlide)
      const tabsIndicatorRef = useIndicatorGroup([tab, favorites.length, recent.length].join('|'), fxSlide)

      // Pointer-follow glass reflection: moves one small composited light spot with transform only.
      // (No inherited custom properties and no gradient repaint on the panel — keeps weak CPUs smooth.)
      const handlePanelGlint = useCallback((event) => {
        if (!fxGlint || settings.glass === 'off') return
        glintPosRef.current = { x: event.clientX, y: event.clientY }
        if (glintRafRef.current) return
        glintRafRef.current = window.requestAnimationFrame(() => {
          glintRafRef.current = 0
          const el = panelRef.current
          const node = glintRef.current
          const p = glintPosRef.current
          if (!el || !node || !p) return
          const rect = el.getBoundingClientRect()
          if (!rect.width || !rect.height) return
          const x = Math.max(0, Math.min(rect.width, p.x - rect.left))
          const y = Math.max(0, Math.min(rect.height, p.y - rect.top))
          node.style.transform = 'translate3d(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px,0)'
        })
      }, [fxGlint, settings.glass])
      useEffect(() => () => {
        if (glintRafRef.current) window.cancelAnimationFrame(glintRafRef.current)
      }, [])

      /* --- settings handlers --- */

      const updateSetting = useCallback((key, value) => {
        setSettings(prev => {
          const next = { ...prev, [key]: value }
          writeJsonStorage(SETTINGS_KEY, next)
          return next
        })
      }, [])

      const clearFavorites = useCallback(() => {
        setFavorites([])
        writeJsonStorage(FAV_KEY, [])
        showToast('已清空收藏')
      }, [showToast])

      const clearRecent = useCallback(() => {
        setRecent([])
        writeJsonStorage(RECENT_KEY, [])
        showToast('已清空最近使用')
      }, [showToast])

      const handleExportConfig = useCallback(() => {
        try {
          const payload = { app: 'dsh-model-atlas', version: 2, exportedAt: new Date().toISOString(), settings, favorites, recent, hidden, overrides }
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = 'dsh-model-atlas-config.json'
          document.body.appendChild(a)
          a.click()
          a.remove()
          window.setTimeout(() => URL.revokeObjectURL(url), 2000)
          showToast('已导出配置文件')
        } catch (err) {
          setError('导出失败：' + (err instanceof Error ? err.message : String(err)))
        }
      }, [settings, favorites, recent, hidden, overrides, showToast])

      const handleImportFile = useCallback((file) => {
        try {
          const reader = new FileReader()
          reader.onload = () => {
            try {
              const parsed = JSON.parse(String(reader.result || '{}'))
              if (!parsed || typeof parsed !== 'object') throw new Error('bad config')
              const nextSettings = normalizeSettings(parsed.settings)
              setSettings(nextSettings)
              writeJsonStorage(SETTINGS_KEY, nextSettings)
              if (Array.isArray(parsed.favorites)) {
                const value = parsed.favorites.filter(x => typeof x === 'string')
                setFavorites(value)
                writeJsonStorage(FAV_KEY, value)
              }
              if (Array.isArray(parsed.recent)) {
                const value = parsed.recent.filter(x => typeof x === 'string').slice(0, MAX_RECENT)
                setRecent(value)
                writeJsonStorage(RECENT_KEY, value)
              }
              if (Array.isArray(parsed.hidden)) {
                const value = parsed.hidden.filter(x => typeof x === 'string')
                setHidden(value)
                writeJsonStorage(HIDDEN_KEY, value)
              }
              if (parsed.overrides && typeof parsed.overrides === 'object' && !Array.isArray(parsed.overrides)) {
                const value = {}
                for (const [k, v] of Object.entries(parsed.overrides)) {
                  if (typeof k === 'string' && SOURCE_IDS.includes(v)) value[k] = v
                }
                setOverrides(value)
                writeJsonStorage(SOURCE_OVERRIDE_KEY, value)
              }
              showToast('已导入配置')
            } catch (err) {
              setError('导入失败：文件不是有效的配置 JSON')
            }
          }
          reader.onerror = () => setError('导入失败：无法读取文件')
          reader.readAsText(file)
        } catch (err) {
          setError('导入失败：' + (err instanceof Error ? err.message : String(err)))
        }
      }, [showToast])

      const handleResetSettings = useCallback(() => {
        const next = { ...DEFAULT_SETTINGS }
        setSettings(next)
        writeJsonStorage(SETTINGS_KEY, next)
        setPreviewNonce(prev => prev + 1)
        showToast('已恢复默认设置')
      }, [showToast])

      const handleUnhideAll = useCallback(() => {
        setHidden([])
        writeJsonStorage(HIDDEN_KEY, [])
        showToast('已恢复全部隐藏模型')
      }, [showToast])

      /* --- effects --- */

      useEffect(() => {
        const inst = {
          el: rootRef.current,
          isOpen: () => openRef.current,
          open: () => { if (actionsRef.current.open) actionsRef.current.open() },
          close: () => { if (actionsRef.current.close) actionsRef.current.close() },
        }
        SELECTOR_INSTANCES.add(inst)
        ensureGlobalHotkey()
        return () => { SELECTOR_INSTANCES.delete(inst) }
      }, [])

      useEffect(() => { HOTKEY_STATE.enabled = settings.hotkey }, [settings.hotkey])

      useEffect(() => () => {
        const active = jobRef.current
        if (active && active.state === 'running') postProbe({ action: 'cancel', jobId: active.id }).catch(() => {})
        window.clearTimeout(toastTimerRef.current)
      }, [])

      // Warm up probe health once after mount (feeds the trigger health dot). Run it when the
      // main thread is idle so it never competes with DSH's own first paint.
      useEffect(() => {
        let timer = 0
        if (typeof window.requestIdleCallback === 'function') {
          const id = window.requestIdleCallback(() => { refreshHealth() }, { timeout: 1600 })
          return () => window.cancelIdleCallback(id)
        }
        timer = window.setTimeout(() => { refreshHealth() }, 1200)
        return () => window.clearTimeout(timer)
      }, [refreshHealth])

      useEffect(() => {
        if (!open) return undefined
        updatePos()
        let raf = 0
        const schedulePos = () => {
          if (raf) return
          raf = window.requestAnimationFrame(() => { raf = 0; updatePos() })
        }
        const onScroll = (event) => {
          if (panelRef.current && event.target instanceof Node && panelRef.current.contains(event.target)) return
          schedulePos()
        }
        window.addEventListener('resize', schedulePos)
        window.addEventListener('scroll', onScroll, true)
        let focusTimer = 0
        if (settings.autofocus) focusTimer = window.setTimeout(() => focusSearch(), 30)
        return () => {
          if (raf) window.cancelAnimationFrame(raf)
          window.clearTimeout(focusTimer)
          window.removeEventListener('resize', schedulePos)
          window.removeEventListener('scroll', onScroll, true)
        }
      }, [open, updatePos, settings.autofocus, focusSearch])

      useEffect(() => {
        if (!open) return undefined
        const onDown = (event) => {
          const target = event.target
          if (rootRef.current && rootRef.current.contains(target)) return
          if (panelRef.current && panelRef.current.contains(target)) return
          if (rowMenuRef.current && rowMenuRef.current.contains(target)) return
          if (teamPopRef.current && teamPopRef.current.contains(target)) return
          closeMenu()
        }
        document.addEventListener('mousedown', onDown)
        return () => document.removeEventListener('mousedown', onDown)
      }, [open, closeMenu])

      useEffect(() => {
        if (!open) return undefined
        const onKey = (event) => {
          if (event.isComposing || event.keyCode === 229 || composingRef.current) return
          if (event.key !== 'Escape') return
          event.preventDefault()
          if (rowMenu) { setRowMenu(null); return }
          if (providerMenuOpen) { setProviderMenuOpen(false); return }
          // Esc while choosing an effort = cancel the switch and close the panel
          if (pendingChoice) {
            closeMenu()
            if (triggerRef.current && typeof triggerRef.current.focus === 'function') triggerRef.current.focus()
            return
          }
          if (query) { setQuery(''); focusSearch(); return }
          if (view === 'settings') { setView('list'); return }
          closeMenu()
          if (triggerRef.current && typeof triggerRef.current.focus === 'function') triggerRef.current.focus()
        }
        document.addEventListener('keydown', onKey)
        return () => document.removeEventListener('keydown', onKey)
      }, [open, rowMenu, providerMenuOpen, pendingChoice, query, view, closeMenu, focusSearch])

      useEffect(() => {
        if (!open || !job || job.state !== 'running') return undefined
        const jobId = job.id
        let stopped = false
        let timer = 0
        let failures = 0
        const tick = async () => {
          try {
            const payload = await fetchProbeHealth(jobId)
            if (stopped) return
            if (!payload || payload.ok === false) throw new Error('bad payload')
            failures = 0
            applyProbePayload(payload)
            const next = payload.job
            if (next && next.state === 'running') {
              // Local progress polling only: zero model tokens, 700ms cadence while a job is in flight.
              timer = window.setTimeout(tick, 700)
            } else if (!next) {
              setJob(prev => (prev && prev.id === jobId ? { ...prev, state: 'cancelled', finishedAt: Date.now() } : prev))
            } else {
              refreshHealth()
            }
          } catch {
            if (stopped) return
            failures += 1
            if (failures <= 6) {
              timer = window.setTimeout(tick, 1200)
            } else {
              setJob(prev => (prev && prev.id === jobId ? { ...prev, state: 'cancelled' } : prev))
              setError('探测进度查询失败，可稍后重新点「探测」')
            }
          }
        }
        timer = window.setTimeout(tick, 500)
        return () => {
          stopped = true
          window.clearTimeout(timer)
        }
      }, [open, job && job.id, job && job.state, applyProbePayload, refreshHealth])

      useEffect(() => { setKbIndex(0) }, [open, query, tab, sourceFilter, onlyAvailable, view])

      // FLIP shared-element transition: row brand mark <-> stage header brand mark.
      const stageKey = pendingChoice ? pendingChoice.key : ''
      useLayoutEffect(() => {
        const flip = flipRef.current
        if (flip) {
          flipRef.current = null
          if (fxFlip && flip.rect) {
            const root = panelRef.current
            let target = null
            if (root) {
              if (flip.mode === 'back') {
                const rows = root.querySelectorAll('.ma-row')
                for (const row of rows) {
                  if (row.getAttribute('data-ma-key') !== flip.key) continue
                  target = row.querySelector('.ma-brand')
                  break
                }
              } else {
                target = root.querySelector('.ma-stage-head .ma-brand')
              }
            }
            if (target && typeof target.getBoundingClientRect === 'function' && typeof target.animate === 'function') {
              const to = target.getBoundingClientRect()
              if (to.width) {
                const dx = flip.rect.left - to.left
                const dy = flip.rect.top - to.top
                const sc = flip.rect.width / to.width
                try {
                  target.animate([
                    { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${sc.toFixed(3)})` },
                    { transform: 'none' },
                  ], { duration: flip.mode === 'back' ? 210 : 240, easing: 'cubic-bezier(.22, 1, .36, 1)' })
                  if (flip.mode !== 'back' && root) {
                    const nameEl = root.querySelector('.ma-stage-head .ma-stage-name')
                    if (nameEl && typeof nameEl.animate === 'function') {
                      nameEl.animate([
                        { opacity: 0, transform: `translateY(${Math.max(-8, Math.min(8, dy * 0.25)).toFixed(1)}px)` },
                        { opacity: 1, transform: 'none' },
                      ], { duration: 180, delay: 45, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' })
                    }
                  }
                } catch { /* WAAPI unavailable: skip */ }
              }
            }
          }
        }
        if (stageKey) {
          const el = panelRef.current
          if (el && typeof el.focus === 'function') {
            try { el.focus({ preventScroll: true }) } catch { el.focus() }
          }
        }
      }, [stageKey, view, fxFlip])

      useEffect(() => {
        if (!open || view !== 'list' || !settings.keyboard) return
        const el = listRef.current && listRef.current.querySelector('[data-kb="1"]')
        if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'nearest' })
      }, [kbIndex, open, view, settings.keyboard, sections])

      /* --- interaction handlers --- */

      const handlePanelKeyDown = (event) => {
        if (event.isComposing || event.keyCode === 229 || composingRef.current) return
        if (event.altKey || event.ctrlKey || event.metaKey) return
        if (pendingChoice) {
          if (!settings.keyboard) return
          const choices = effortChoicesOf(pendingChoice.entry)
          if (!choices.length) return
          if (event.key === 'ArrowRight' || event.key === 'ArrowDown' || event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
            event.preventDefault()
            const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown'
            const step = forward ? 1 : -1
            setStageIndex(prev => (prev + step + choices.length) % choices.length)
            return
          }
          if (event.key === 'Enter') {
            const tag = event.target && event.target.tagName
            if (tag === 'BUTTON') return
            const level = choices[Math.max(0, Math.min(stageIndex, choices.length - 1))]
            if (!level) return
            event.preventDefault()
            void confirmStage(level.id)
          }
          return
        }
        if (view !== 'list' || !settings.keyboard) return
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          if (!flatEntries.length) return
          event.preventDefault()
          const step = event.key === 'ArrowDown' ? 1 : -1
          setKbIndex(prev => (prev + step + flatEntries.length) % flatEntries.length)
          return
        }
        if (event.key === 'Enter') {
          if (rowMenu || providerMenuOpen) return
          const tag = event.target && event.target.tagName
          if (tag === 'BUTTON' || tag === 'TEXTAREA') return
          const entry = flatEntries[kbIndex]
          if (!entry) return
          event.preventDefault()
          choose(entry)
        }
      }

      const handlePanelMouseDown = (event) => {
        const target = event.target
        if (providerMenuOpen && !(target && target.closest && target.closest('.ma-provider-wrap'))) setProviderMenuOpen(false)
      }

      const handleProbeClick = () => {
        if (probeRunning) return
        if (probeUnknownTargets.length > 0) startProbe(probeUnknownTargets)
        else if (visibleEntries.length > 0) startProbe(visibleEntries)
      }

      const openRowMenu = useCallback((event, entry) => {
        event.preventDefault()
        event.stopPropagation()
        if (rowMenu && rowMenu.key === entry.key) {
          setRowMenu(null)
          return
        }
        const r = event.currentTarget.getBoundingClientRect()
        const menuWidth = 184
        const menuHeight = settings.showProbe ? 212 : 172
        const vw = window.innerWidth
        const vh = window.innerHeight
        const left = Math.max(8, Math.min(r.right - menuWidth, vw - menuWidth - 8))
        let top = r.bottom + 4
        if (top + menuHeight > vh - 8) top = Math.max(8, r.top - menuHeight - 4)
        const ox = Math.max(10, Math.min(menuWidth - 10, r.left + r.width / 2 - left))
        const oy = top >= r.bottom ? 0 : menuHeight
        setRowMenu({ key: entry.key, left, top, screen: 'main', origin: `${Math.round(ox)}px ${oy}px` })
      }, [rowMenu, settings.showProbe])

      /* --- trigger + panel rendering --- */

      const themeAttr = settings.theme === 'auto' ? undefined : settings.theme
      const triggerName = rawCurrent ? rawCurrent.name : ((state.current && state.current.model) || '选择模型')
      const triggerEffort = effectiveEffort && effortChoices.length
        ? ((effortChoices.find(x => x.id === String(effectiveEffort)) || {}).name || state.retainedEffort)
        : state.retainedEffort
      const triggerHealthRec = currentKey ? health[currentKey] : null
      const triggerHealthState = triggerHealthRec ? effectiveProbeState(triggerHealthRec) : 'unknown'
      const triggerTone = PROBE_TONES[triggerHealthState]
      const triggerWarn = !!(settings.showProbe && triggerHealthRec && (triggerTone === 'warn' || triggerTone === 'bad'))

      const probeButtonText = probeRunning
        ? `探测中 ${job.done}/${job.total}`
        : probeUnknownTargets.length > 0
          ? `探测 ${probeUnknownTargets.length}`
          : '重新探测'
      const probeDisabled = probeRunning || visibleEntries.length === 0

      const renderRow = (entry) => {
        const key = entry.key
        const st = effectiveStateOf(key)
        const probe = probeSummary(st, health[key])
        return h(ModelRow, {
          key,
          entry,
          selected: key === currentKey,
          kb: kbKey === key,
          fav: favorites.includes(key),
          busy: busyKey === key,
          busyAny: !!busyKey,
          showTags: settings.showTags,
          showProbe: settings.showProbe,
          probeTone: probe.tone,
          probeDetail: probe.detail,
          index: Math.min(orderIndex.get(key) || 0, 12),
          choose,
          toggleFavorite,
          openRowMenu,
        })
      }

      const renderListView = () => {
        const showEffortBar = settings.showEffort && !!rawCurrent && effortChoices.length > 0
        return h(React.Fragment, null,
          h('div', { className: 'ma-head' },
            h('div', { className: 'ma-search' },
              h(Icon, { name: 'search', size: 15, className: 'ma-search-icon' }),
              h('input', {
                ref: searchRef,
                className: 'ma-search-input',
                value: query,
                onChange: e => setQuery(e.target.value),
                onCompositionStart: () => { composingRef.current = true },
                onCompositionEnd: () => { composingRef.current = false },
                placeholder: '搜索模型或厂商',
                'aria-label': '搜索模型或厂商',
                autoComplete: 'off',
                spellCheck: false,
              }),
              query ? h('button', {
                type: 'button', className: 'ma-search-clear', 'aria-label': '清空搜索', title: '清空',
                onClick: () => { setQuery(''); focusSearch() },
              }, h(Icon, { name: 'close', size: 12 })) : null),
            h('button', {
              type: 'button', className: 'ma-icon-btn', 'aria-label': '设置', title: '设置',
              onClick: () => { setView('settings'); setProviderMenuOpen(false); setRowMenu(null) },
            }, h(Icon, { name: 'sliders', size: 17 }))),

          h('div', { className: 'ma-tabs-row' },
            h('div', { ref: tabsIndicatorRef, className: 'ma-tabs', role: 'tablist' },
              h('span', { className: 'ma-indicator', 'aria-hidden': true }),
              [['all', '全部'], ['fav', '收藏'], ['recent', '最近']].map(([id, label]) => h('button', {
                key: id,
                type: 'button',
                role: 'tab',
                'aria-selected': tab === id,
                className: 'ma-tab' + (tab === id ? ' is-active' : ''),
                'data-ma-slide': tab === id ? '1' : undefined,
                onClick: () => { setTab(id); setKbIndex(0) },
              }, label,
                id === 'fav' && favorites.length ? h('span', { className: 'ma-tab-n' }, favorites.length) : null,
                id === 'recent' && recent.length ? h('span', { className: 'ma-tab-n' }, recent.length) : null))),
            h('div', { className: 'ma-provider-wrap' },
              h('button', {
                type: 'button',
                className: 'ma-chip-btn' + (sourceFilter ? ' is-active' : ''),
                'aria-expanded': providerMenuOpen,
                'aria-haspopup': 'menu',
                title: sourceFilter ? `当前按连接来源筛选：${filterLabel}（点击切换）` : '按连接来源筛选',
                onClick: () => setProviderMenuOpen(v => !v),
              },
                h(Icon, { name: 'folder', size: 13 }),
                h('span', { className: 'ma-chip-btn-text' }, sourceFilter ? filterLabel : '来源'),
                h(Icon, { name: 'chevron', size: 12, className: 'ma-chev' + (providerMenuOpen ? ' is-open' : '') })),
              (providerMenuOpen || sourcePopMounted) ? h('div', {
                className: 'ma-pop ma-source-pop',
                role: 'menu',
                'aria-label': '按连接来源筛选',
                'data-ma-closing': (sourcePopClosing || !providerMenuOpen) ? '1' : undefined,
              },
                h('button', {
                  type: 'button', role: 'menuitemradio', 'aria-checked': !sourceFilter,
                  className: 'ma-pop-item' + (!sourceFilter ? ' is-active' : ''),
                  onClick: () => { setSourceFilter(''); setProviderMenuOpen(false) },
                }, h('span', { className: 'ma-pop-name' }, '全部来源'), h('span', { className: 'ma-pop-n' }, entries.length)),
                sourceMenu.map(src => h(React.Fragment, { key: src.id },
                  h('button', {
                    type: 'button', role: 'menuitemradio', 'aria-checked': sourceFilter === 'src:' + src.id,
                    className: 'ma-pop-item ma-pop-src' + (sourceFilter === 'src:' + src.id ? ' is-active' : ''),
                    onClick: () => { setSourceFilter('src:' + src.id); setProviderMenuOpen(false) },
                  }, h('span', { className: 'ma-pop-name' }, src.label), h('span', { className: 'ma-pop-n' }, src.count)),
                  src.providers.map(p => h('button', {
                    key: src.id + '/' + p.id,
                    type: 'button', role: 'menuitemradio', 'aria-checked': sourceFilter === 'p:' + p.id,
                    className: 'ma-pop-item is-sub' + (sourceFilter === 'p:' + p.id ? ' is-active' : ''),
                    onClick: () => { setSourceFilter('p:' + p.id); setProviderMenuOpen(false) },
                  }, h('span', { className: 'ma-pop-name' }, p.name), h('span', { className: 'ma-pop-n' }, p.count)))))) : null),
            h('div', { className: 'ma-tabs-spacer' }),
            settings.showProbe ? h(React.Fragment, null,
              h('button', {
                type: 'button',
                className: 'ma-chip-btn' + (onlyAvailable ? ' is-active' : ''),
                'aria-pressed': onlyAvailable,
                title: '只显示探测结果为可用的模型',
                onClick: () => setOnlyAvailable(v => !v),
              }, '仅可用'),
              h('button', {
                type: 'button',
                className: 'ma-chip-btn ma-probe-btn',
                disabled: probeDisabled,
                title: probeRunning
                  ? '正在探测：进度走本机接口，不消耗 Token'
                  : probeUnknownTargets.length > 0
                    ? `探测列表里 ${probeUnknownTargets.length} 款未检测或已过期的模型（每款发一条极短请求）`
                    : '列表内均已检测且在有效期内；点击将重新探测全部可见模型',
                onClick: handleProbeClick,
              },
                probeRunning ? h(Spinner, { size: 12 }) : h(Icon, { name: 'pulse', size: 13 }),
                h('span', null, probeButtonText))) : null),

          h('div', { className: 'ma-list', ref: listRef, role: 'listbox', 'aria-label': '模型列表' },
            flatEntries.length === 0
              ? h('div', { className: 'ma-empty' },
                tab === 'fav' && !favorites.length ? '还没有收藏，点模型行右侧的星星即可收藏。'
                  : tab === 'recent' && !recent.length ? '还没有最近使用记录。'
                    : onlyAvailable ? '当前筛选下没有可用模型，关掉「仅可用」看看。'
                      : query ? '没有找到匹配的模型。'
                        : '暂无可用模型')
              : sections.map(section => h('div', { key: section.key, className: 'ma-section' + (section.source ? ' is-source' : '') },
                h('div', { className: 'ma-section-title' },
                  h('span', null, section.title),
                  h('span', { className: 'ma-section-n' }, section.entries.length)),
                section.subgroups
                  ? section.subgroups.map(sub => h(React.Fragment, { key: sub.key },
                    h('div', { className: 'ma-sub-title' }, sub.name),
                    sub.entries.map(entry => renderRow(entry))))
                  : section.entries.map(entry => renderRow(entry))))),

          (showEffortBar || settings.showTeam)
            ? h('div', { className: 'ma-foot' },
              showEffortBar ? h(React.Fragment, null,
                h('span', { className: 'ma-foot-label' }, '推理强度'),
                h('div', { ref: listEffortRef, className: 'ma-efforts', role: 'group', 'aria-label': '推理强度' },
                  h('span', { className: 'ma-indicator', 'aria-hidden': true }),
                  effortChoices.map(level => {
                    const active = String(level.id) === String(effectiveEffort) || String(level.id) === effortPending
                    const pending = String(level.id) === effortPending
                    return h('button', {
                      key: level.id,
                      type: 'button',
                      className: 'ma-effort' + (active ? ' is-active' : ''),
                      'aria-pressed': String(level.id) === String(effectiveEffort),
                      'data-ma-slide': String(level.id) === String(effortPending || effectiveEffort) ? '1' : undefined,
                      disabled: locked || !!busyKey || !!effortPending,
                      onClick: () => applyEffort(level.id),
                    }, pending ? h(Spinner, { size: 11 }) : null, level.name)
                  }))) : null,
              settings.showTeam ? h(TeamOrb, { teamProps: props, locked: locked || !!busyKey, popRef: teamPopRef, onError: setError, themeAttr, glassAttr: settings.glass, exitMs, magnet: fxMagnet, origin: fxOrigin, press: fxPress }) : null)
            : null,
        )
      }

      /** Shrunk stage: the list/header are gone; only model hint + effort bar + team orb remain. */
      const renderStage = () => {
        const entry = pendingChoice.entry
        const choices = effortChoicesOf(entry)
        const submitting = !!busyKey
        const activeIdx = Math.max(0, Math.min(stageIndex, choices.length - 1))
        return h(React.Fragment, null,
          h('div', { className: 'ma-stage-head' },
            h('button', {
              type: 'button', className: 'ma-icon-btn ma-stage-back',
              'aria-label': '返回模型列表', title: '返回模型列表（Esc 取消）',
              onClick: cancelStage,
            }, h(Icon, { name: 'back', size: 17 })),
            h(BrandMark, { entry, size: 20 }),
            h('span', { className: 'ma-stage-name', title: entry.name }, entry.name),
            h('span', { className: 'ma-stage-hint' }, submitting ? '正在应用…' : '选择推理强度')),
          h('div', { className: 'ma-foot ma-stage-foot' },
            h('span', { className: 'ma-foot-label' }, '推理强度'),
            h('div', { ref: stageEffortRef, className: 'ma-efforts', role: 'group', 'aria-label': '选择推理强度' },
              h('span', { className: 'ma-indicator', 'aria-hidden': true }),
              choices.map((level, i) => {
                const active = i === activeIdx
                return h('button', {
                  key: level.id,
                  type: 'button',
                  className: 'ma-effort' + (active ? ' is-active' : ''),
                  'aria-pressed': active,
                  'data-ma-slide': active ? '1' : undefined,
                  disabled: locked || submitting,
                  onClick: () => { void confirmStage(level.id) },
                }, level.name)
              })),
            settings.showTeam ? h(TeamOrb, { teamProps: props, locked: locked || submitting, popRef: teamPopRef, onError: setError, themeAttr, glassAttr: settings.glass, exitMs, magnet: fxMagnet, origin: fxOrigin, press: fxPress }) : null))
      }

      const livePanelStyle = pos
        ? (stageMode ? { ...pos, height: error ? 136 : STAGE_HEIGHT } : pos)
        : { visibility: 'hidden' }

      /* Snapshot the live dialog content so the exit animation can keep showing it while state resets. */
      const buildLiveSnapshot = () => {
        const body = view === 'settings'
          ? h(SettingsView, {
            settings,
            onSetting: updateSetting,
            onBack: () => setView('list'),
            stats: { hiddenCount: hidden.length, favCount: favorites.length, recentCount: recent.length, overrideCount: Object.keys(overrides).length },
            actions: {
              onUnhideAll: handleUnhideAll,
              onClearFavorites: clearFavorites,
              onClearRecent: clearRecent,
              onClearOverrides: clearOverrides,
              onExport: handleExportConfig,
              onImportFile: handleImportFile,
              onReset: handleResetSettings,
            },
            previewNonce,
            onPreview: () => setPreviewNonce(prev => prev + 1),
          })
          : stageMode ? renderStage() : renderListView()
        const wrapped = h('div', {
          key: view === 'settings' ? 'settings' : stageMode ? 'stage' : 'list',
          className: 'ma-view-dip',
        }, body)
        return {
          content: h(React.Fragment, null,
            error ? h('div', { className: 'ma-error', role: 'alert' },
              h(Icon, { name: 'pulse', size: 14 }),
              h('span', { className: 'ma-error-text' }, error),
              h('button', { type: 'button', className: 'ma-icon-btn ma-error-x', 'aria-label': '关闭提示', onClick: () => setError('') }, h(Icon, { name: 'close', size: 12 }))) : null,
            wrapped),
          stage: stageMode,
          label: view === 'settings' ? '模型选择器设置' : stageMode ? '选择推理强度' : '选择模型',
          style: livePanelStyle,
        }
      }
      if (open) lastPanelRef.current = buildLiveSnapshot()
      const panelSnap = lastPanelRef.current
      const panelIsClosing = panelClosing || !open
      const panelInline = panelSnap
        ? { ...panelSnap.style, transformOrigin: (fxOrigin && panelSnap.style && panelSnap.style.origin) || 'right bottom' }
        : { visibility: 'hidden' }
      if (panelInline.origin !== undefined) delete panelInline.origin
      if (panelIsClosing) panelInline.pointerEvents = 'none'

      const menuNode = panelMounted && panelSnap ? ReactDOM.createPortal(
        h('div', {
          className: 'ma-layer',
          'data-ma-theme': themeAttr,
          'data-ma-glass': settings.glass,
          'data-ma-fx-origin': fxOrigin ? undefined : '0',
          'data-ma-fx-press': fxPress ? undefined : '0',
          onKeyDown: handlePanelKeyDown,
        },
          h('div', {
            ref: panelRef,
            className: 'ma-panel' + (panelIsClosing ? ' is-closing' : ''),
            'data-ma-anim': settings.animation,
            'data-ma-density': settings.density,
            'data-ma-stage': panelSnap.stage ? '1' : undefined,
            'data-ma-closing': panelIsClosing ? '1' : undefined,
            'data-ma-fx-micro': fxMicro ? undefined : '0',
            'data-ma-fx-dip': fxDip ? undefined : '0',
            'data-ma-fx-stagger': fxStagger ? undefined : '0',
            'aria-hidden': panelIsClosing ? 'true' : undefined,
            style: panelInline,
            tabIndex: -1,
            role: 'dialog',
            'aria-label': panelSnap.label,
            onMouseDown: handlePanelMouseDown,
            onMouseMove: handlePanelGlint,
          },
            settings.glass !== 'off' && fxGlint ? h('span', { className: 'ma-glint', ref: glintRef, 'aria-hidden': true }) : null,
            panelSnap.content,
          ),
        ),
        document.body,
      ) : null

      const buildRowMenuContent = (menu, entry) => menu.screen === 'source'
        ? [
          h('div', { key: 'title', className: 'ma-menu-title' }, '修改来源分类'),
          ...SOURCE_IDS.map(id => h('button', {
            key: id,
            type: 'button',
            role: 'menuitemradio',
            'aria-checked': entry.source === id,
            className: 'ma-menu-item' + (entry.source === id ? ' is-active' : ''),
            onClick: () => { setRowMenu(null); setSourceOverride(entry, id) },
          },
            h(Icon, { name: 'tag', size: 14 }),
            h('span', { className: 'ma-menu-name' }, SOURCE_LABELS[id]),
            entry.source === id
              ? h(Icon, { name: 'check', size: 13 })
              : (entry.autoSource === id ? h('span', { className: 'ma-menu-auto' }, '自动') : null))),
          entry.override
            ? h('button', {
              key: 'auto',
              type: 'button', role: 'menuitem', className: 'ma-menu-item ma-menu-back',
              onClick: () => { setRowMenu(null); setSourceOverride(entry, '') },
            }, h(Icon, { name: 'back', size: 14 }), h('span', { className: 'ma-menu-name' }, '恢复自动识别（' + SOURCE_LABELS[entry.autoSource] + '）'))
            : null,
        ]
        : [
          h('button', {
            key: 'fav', type: 'button', role: 'menuitem', className: 'ma-menu-item',
            onClick: () => { toggleFavorite(entry.key); setRowMenu(null) },
          }, h(Icon, { name: 'star', size: 14 }), h('span', { className: 'ma-menu-name' }, favorites.includes(entry.key) ? '取消收藏' : '收藏')),
          h('button', {
            key: 'copy', type: 'button', role: 'menuitem', className: 'ma-menu-item',
            onClick: () => { copyModelId(entry); setRowMenu(null) },
          }, h(Icon, { name: 'copy', size: 14 }), h('span', { className: 'ma-menu-name' }, '复制模型 ID')),
          h('button', {
            key: 'source', type: 'button', role: 'menuitem', className: 'ma-menu-item',
            'aria-haspopup': 'menu',
            onClick: () => setRowMenu(prev => (prev ? { ...prev, screen: 'source' } : prev)),
          }, h(Icon, { name: 'tag', size: 14 }), h('span', { className: 'ma-menu-name' }, '修改来源分类'),
            h('span', { className: 'ma-menu-auto' }, SOURCE_LABELS[entry.source]), h(Icon, { name: 'chevron', size: 12, className: 'ma-menu-chev' })),
          settings.showProbe ? h('button', {
            key: 'probe', type: 'button', role: 'menuitem', className: 'ma-menu-item',
            onClick: () => { setRowMenu(null); startProbe([entry]) },
          }, h(Icon, { name: 'pulse', size: 14 }), h('span', { className: 'ma-menu-name' }, '探测此模型')) : null,
          h('button', {
            key: 'hide', type: 'button', role: 'menuitem', className: 'ma-menu-item is-danger',
            onClick: () => { setRowMenu(null); hideModel(entry) },
          }, h(Icon, { name: 'hide', size: 14 }), h('span', { className: 'ma-menu-name' }, '隐藏此模型')),
        ]

      if (rowMenuVisible) {
        lastRowMenuNodeRef.current = {
          menu: rowMenu,
          content: buildRowMenuContent(rowMenu, rowMenuEntry),
        }
      }
      const rowMenuSnap = rowMenuMounted ? lastRowMenuNodeRef.current : null
      const rowMenuIsClosing = rowMenuClosing || !rowMenuVisible
      const rowMenuNode = rowMenuMounted && rowMenuSnap ? ReactDOM.createPortal(
        h('div', {
          ref: rowMenuRef,
          className: 'ma-layer ma-rowmenu' + (rowMenuSnap.menu.screen === 'source' ? ' is-wide' : ''),
          'data-ma-theme': themeAttr,
          'data-ma-glass': settings.glass,
          'data-ma-fx-press': fxPress ? undefined : '0',
          'data-ma-closing': rowMenuIsClosing ? '1' : undefined,
          style: { left: rowMenuSnap.menu.left, top: rowMenuSnap.menu.top, transformOrigin: fxOrigin ? (rowMenuSnap.menu.origin || 'top right') : 'top right' },
          role: 'menu',
        }, rowMenuSnap.content),
        document.body,
      ) : null

      if (toast) lastToastRef.current = toast
      const toastText = toast || lastToastRef.current
      const toastIsClosing = toastClosing || !toast
      const toastNode = toastMounted && toastText
        ? h('div', {
          className: 'ma-toast',
          role: 'status',
          'data-ma-closing': toastIsClosing ? '1' : undefined,
        },
          fxMicro && /^已/.test(toastText) ? h(Icon, { name: 'check', size: 13 }) : null,
          h('span', null, toastText))
        : null

      return h('div', { ref: rootRef, className: 'ma-root' },
        h('button', {
          ref: triggerRef,
          type: 'button',
          className: 'ma-trigger',
          disabled: locked || available === false,
          'aria-haspopup': 'dialog',
          'aria-expanded': open,
          title: available === false
            ? '子代理会话不支持单独切换模型'
            : (triggerEffort ? `当前模型：${triggerName} · 推理强度：${triggerEffort}` : `当前模型：${triggerName}`),
          onClick: () => { if (open) closeMenu(); else openMenu() },
        },
          h('span', { className: 'ma-trigger-mark' },
            rawCurrent
              ? h(BrandMark, { entry: rawCurrent, size: 18 })
              : h(Icon, { name: 'folder', size: 15 }),
            triggerWarn ? h('span', { className: `ma-trigger-dot is-${triggerTone}`, 'aria-hidden': true }) : null),
          h('span', { className: 'ma-trigger-name' }, triggerName),
          triggerEffort ? h('span', { className: 'ma-trigger-effort' }, triggerEffort) : null,
          h(Icon, { name: 'chevron', size: 13, className: 'ma-chevron' + (open ? ' is-open' : '') })),
        menuNode,
        rowMenuNode,
        toastNode,
      )
    }

    const CSS = ".ma-root{display:inline-flex;align-items:center;min-width:0;}.ma-trigger{display:inline-flex;align-items:center;gap:5px;min-width:0;max-width:340px;height:28px;padding:0 7px 0 5px;border:0;border-radius:var(--dsw-radius-sm,8px);background:transparent;color:var(--dsw-alias-label-secondary,rgba(60,60,67,.72));font-size:13px;line-height:20px;font-weight:400;cursor:pointer;outline:none;transition:background .14s ease;}.ma-trigger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.055));}.ma-trigger:disabled{opacity:.45;cursor:not-allowed;}.ma-trigger:focus-visible{box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#0a84ff));}.ma-trigger-mark{position:relative;display:inline-flex;flex:0 0 auto;align-items:center;justify-content:center;color:var(--dsw-alias-label-tertiary,rgba(60,60,67,.5));}.ma-trigger-dot{position:absolute;right:-2px;bottom:-2px;width:7px;height:7px;border-radius:50%;border:1.5px solid var(--dsw-alias-bg-module-platform,#fff);}.ma-trigger-dot.is-warn{background:#f5a623;}.ma-trigger-dot.is-bad{background:#ff453a;}.ma-trigger-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.ma-trigger-effort{flex:0 0 auto;margin-left:1px;padding:0 6px;border-radius:6px;background:color-mix(in srgb,currentColor 12%,transparent);color:var(--dsw-alias-label-caption,rgba(60,60,67,.5));font-size:11px;font-weight:600;line-height:17px;}.ma-chevron{flex:0 0 auto;color:var(--dsw-alias-label-caption,rgba(60,60,67,.42));transition:transform .18s cubic-bezier(.2,.8,.2,1);}.ma-chevron.is-open{transform:rotate(180deg);}.ma-chev{flex:0 0 auto;transition:transform .15s ease;}.ma-chev.is-open{transform:rotate(180deg);}.ma-brand{display:inline-flex;flex:0 0 auto;align-items:center;justify-content:center;border-radius:6px;color:#fff;font-weight:700;line-height:1;letter-spacing:0;user-select:none;}.ma-brand-icon{background:linear-gradient(180deg,#ffffff,#eef0f5);box-shadow:inset 0 0 0 .5px rgba(15,23,42,.10);}.ma-brand-img{display:block;width:68%;height:68%;object-fit:contain;pointer-events:none;}.ma-layer{--ma-bg:#ffffff;--ma-bg-subtle:#f3f4f7;--ma-bg-hover:#f0f2f5;--ma-bg-active:#e8ebf0;--ma-raise:#ffffff;--ma-raise-shadow:0 0 0 .5px rgba(15,23,42,.14),0 1px 2px rgba(15,23,42,.12);--ma-border:rgba(15,23,42,.13);--ma-border-strong:rgba(15,23,42,.22);--ma-border-soft:rgba(15,23,42,.075);--ma-text:#17181c;--ma-text-2:rgba(23,24,28,.68);--ma-text-3:rgba(23,24,28,.46);--ma-accent:#0a84ff;--ma-accent-ink:#0a6fe0;--ma-accent-soft:rgba(10,132,255,.11);--ma-danger:#d93a2f;--ma-danger-soft:rgba(255,59,48,.10);--ma-ok:#1f9d63;--ma-warn:#d1871c;--ma-idle:rgba(23,24,28,.26);--ma-toggle-on:#34c759;--ma-star:#e39a12;--ma-shadow:0 0 0 .5px rgba(15,23,42,.10),0 2px 6px rgba(15,23,42,.08),0 14px 34px -8px rgba(15,23,42,.22),0 28px 64px -24px rgba(15,23,42,.20);--ma-pop-shadow:0 0 0 .5px rgba(15,23,42,.10),0 6px 16px rgba(15,23,42,.10),0 16px 36px -10px rgba(15,23,42,.24);--ma-noise:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\");--ma-noise-op:0;--ma-surface:var(--ma-bg);--ma-surface-pop:var(--ma-bg);--ma-sticky-bg:var(--ma-bg);--ma-field-focus:var(--ma-bg);--ma-inset-edge:none;--ma-glass-edge:0 0 rgba(0,0,0,0);}body[data-ds-dark-theme] .ma-layer:not([data-ma-theme='light']),.ma-layer[data-ma-theme='dark']{--ma-bg:#1f2026;--ma-bg-subtle:#282a31;--ma-bg-hover:#2c2f37;--ma-bg-active:#353943;--ma-raise:#3a3e49;--ma-raise-shadow:0 0 0 .5px rgba(255,255,255,.08),0 1px 2px rgba(0,0,0,.35);--ma-border:rgba(255,255,255,.13);--ma-border-strong:rgba(255,255,255,.24);--ma-border-soft:rgba(255,255,255,.075);--ma-text:#f2f3f5;--ma-text-2:rgba(242,243,245,.70);--ma-text-3:rgba(242,243,245,.46);--ma-accent:#0a84ff;--ma-accent-ink:#62b4ff;--ma-accent-soft:rgba(10,132,255,.20);--ma-danger:#ff6b61;--ma-danger-soft:rgba(255,69,58,.16);--ma-ok:#36c77c;--ma-warn:#f0b13a;--ma-idle:rgba(242,243,245,.26);--ma-toggle-on:#32c95f;--ma-star:#f2b13a;--ma-shadow:0 0 0 .5px rgba(0,0,0,.60),0 4px 12px rgba(0,0,0,.40),0 18px 46px -10px rgba(0,0,0,.68),0 32px 80px -30px rgba(0,0,0,.60);--ma-pop-shadow:0 0 0 .5px rgba(0,0,0,.55),0 10px 30px -6px rgba(0,0,0,.68);}.ma-layer[data-ma-glass='light']{--ma-noise-op:.10;--ma-surface:linear-gradient(180deg,rgba(255,255,255,.85) 0%,rgba(255,255,255,0) 92px),linear-gradient(0deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,0) 60px),linear-gradient(170deg,#ffffff 0%,#f8f9fc 48%,#eef1f6 100%);--ma-surface-pop:linear-gradient(122deg,rgba(255,255,255,.75) 0%,rgba(255,255,255,.22) 16%,rgba(255,255,255,0) 36%),linear-gradient(170deg,#ffffff 0%,#f6f8fb 55%,#edf0f6 100%);--ma-sticky-bg:rgba(252,253,254,.96);--ma-field-focus:rgba(255,255,255,.88);--ma-bg-subtle:rgba(15,23,42,.04);--ma-inset-edge:inset 0 1px 0 rgba(255,255,255,.70),inset 0 -1px 0 rgba(15,23,42,.03);--ma-raise-shadow:inset 0 1px 0 rgba(255,255,255,.95),0 0 0 .5px rgba(15,23,42,.12),0 1px 2px rgba(15,23,42,.12);--ma-glass-edge:inset 0 1px 0 rgba(255,255,255,.95),inset 1px 0 0 rgba(255,255,255,.50),inset -1px 0 0 rgba(255,255,255,.30),inset 0 -1px 0 rgba(15,23,42,.05);}.ma-layer[data-ma-glass='medium']{--ma-noise-op:.16;--ma-surface:linear-gradient(180deg,rgba(255,255,255,.95) 0%,rgba(255,255,255,0) 96px),linear-gradient(0deg,rgba(255,255,255,.62) 0%,rgba(255,255,255,0) 64px),linear-gradient(170deg,#fdfeff 0%,#f1f4f9 46%,#e3e8f1 100%);--ma-surface-pop:linear-gradient(122deg,rgba(255,255,255,.92) 0%,rgba(255,255,255,.30) 15%,rgba(255,255,255,0) 38%),linear-gradient(170deg,#fcfdff 0%,#eef1f7 52%,#e0e5ef 100%);--ma-sticky-bg:rgba(247,249,252,.96);--ma-field-focus:rgba(255,255,255,.90);--ma-bg-subtle:rgba(15,23,42,.05);--ma-inset-edge:inset 0 1px 0 rgba(255,255,255,.85),inset 0 -1px 0 rgba(15,23,42,.04);--ma-raise-shadow:inset 0 1px 0 rgba(255,255,255,1),0 0 0 .5px rgba(15,23,42,.12),0 1px 2px rgba(15,23,42,.13);--ma-glass-edge:inset 0 1px 0 rgba(255,255,255,1),inset 1px 0 0 rgba(255,255,255,.60),inset -1px 0 0 rgba(255,255,255,.35),inset 0 -1px 0 rgba(15,23,42,.07),inset 0 0 0 1px rgba(255,255,255,.42);}.ma-layer[data-ma-glass='strong']{--ma-noise-op:.24;--ma-surface:linear-gradient(180deg,rgba(255,255,255,1) 0%,rgba(255,255,255,0) 100px),linear-gradient(0deg,rgba(255,255,255,.70) 0%,rgba(255,255,255,0) 68px),linear-gradient(170deg,#fdfeff 0%,#ebeff6 45%,#d5dce9 100%);--ma-surface-pop:linear-gradient(122deg,rgba(255,255,255,1) 0%,rgba(255,255,255,.40) 16%,rgba(255,255,255,0) 42%),linear-gradient(170deg,#fbfcff 0%,#e7ecf4 52%,#d4dbe8 100%);--ma-sticky-bg:rgba(243,246,251,.96);--ma-field-focus:rgba(255,255,255,.94);--ma-bg-subtle:rgba(15,23,42,.06);--ma-inset-edge:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 0 rgba(15,23,42,.06);--ma-raise-shadow:inset 0 1px 0 rgba(255,255,255,1),0 0 0 .5px rgba(15,23,42,.12),0 1px 3px rgba(15,23,42,.15);--ma-glass-edge:inset 0 1px 0 rgba(255,255,255,1),inset 1px 0 0 rgba(255,255,255,.70),inset -1px 0 0 rgba(255,255,255,.45),inset 0 -1px 0 rgba(15,23,42,.10),inset 0 0 0 1px rgba(255,255,255,.55);}body[data-ds-dark-theme] .ma-layer:not([data-ma-theme='light'])[data-ma-glass='light'],.ma-layer[data-ma-theme='dark'][data-ma-glass='light']{--ma-noise-op:.07;--ma-surface:linear-gradient(180deg,rgba(255,255,255,.10) 0%,rgba(255,255,255,0) 92px),linear-gradient(0deg,rgba(255,255,255,.03) 0%,rgba(255,255,255,0) 56px),linear-gradient(170deg,#262932 0%,#20222a 50%,#1a1c22 100%);--ma-surface-pop:linear-gradient(122deg,rgba(255,255,255,.12) 0%,rgba(255,255,255,.04) 16%,rgba(255,255,255,0) 36%),linear-gradient(170deg,#282b34 0%,#21232b 100%);--ma-sticky-bg:rgba(36,38,46,.96);--ma-field-focus:rgba(255,255,255,.06);--ma-bg-subtle:rgba(255,255,255,.055);--ma-inset-edge:inset 0 1px 0 rgba(255,255,255,.08),inset 0 -1px 0 rgba(0,0,0,.30);--ma-raise-shadow:inset 0 1px 0 rgba(255,255,255,.10),0 0 0 .5px rgba(255,255,255,.08),0 1px 2px rgba(0,0,0,.35);--ma-glass-edge:inset 0 1px 0 rgba(255,255,255,.12),inset 1px 0 0 rgba(255,255,255,.05),inset -1px 0 0 rgba(255,255,255,.04),inset 0 -1px 0 rgba(0,0,0,.35);}body[data-ds-dark-theme] .ma-layer:not([data-ma-theme='light'])[data-ma-glass='medium'],.ma-layer[data-ma-theme='dark'][data-ma-glass='medium']{--ma-noise-op:.12;--ma-surface:linear-gradient(180deg,rgba(255,255,255,.14) 0%,rgba(255,255,255,0) 96px),linear-gradient(0deg,rgba(255,255,255,.04) 0%,rgba(255,255,255,0) 60px),linear-gradient(170deg,#30333e 0%,#22252d 46%,#16181e 100%);--ma-surface-pop:linear-gradient(122deg,rgba(255,255,255,.16) 0%,rgba(255,255,255,.05) 16%,rgba(255,255,255,0) 38%),linear-gradient(170deg,#31343f 0%,#23262e 52%,#181a20 100%);--ma-sticky-bg:rgba(41,44,54,.96);--ma-field-focus:rgba(255,255,255,.07);--ma-bg-subtle:rgba(255,255,255,.065);--ma-inset-edge:inset 0 1px 0 rgba(255,255,255,.10),inset 0 -1px 0 rgba(0,0,0,.35);--ma-raise-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 0 0 .5px rgba(255,255,255,.09),0 1px 2px rgba(0,0,0,.40);--ma-glass-edge:inset 0 1px 0 rgba(255,255,255,.18),inset 1px 0 0 rgba(255,255,255,.08),inset -1px 0 0 rgba(255,255,255,.05),inset 0 -1px 0 rgba(0,0,0,.40),inset 0 0 0 1px rgba(255,255,255,.045);}body[data-ds-dark-theme] .ma-layer:not([data-ma-theme='light'])[data-ma-glass='strong'],.ma-layer[data-ma-theme='dark'][data-ma-glass='strong']{--ma-noise-op:.18;--ma-surface:linear-gradient(180deg,rgba(255,255,255,.20) 0%,rgba(255,255,255,0) 100px),linear-gradient(0deg,rgba(255,255,255,.06) 0%,rgba(255,255,255,0) 64px),linear-gradient(170deg,#373c4a 0%,#242831 45%,#111318 100%);--ma-surface-pop:linear-gradient(122deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,.07) 16%,rgba(255,255,255,0) 42%),linear-gradient(170deg,#383d4b 0%,#242831 52%,#121419 100%);--ma-sticky-bg:rgba(46,50,62,.96);--ma-field-focus:rgba(255,255,255,.09);--ma-bg-subtle:rgba(255,255,255,.08);--ma-inset-edge:inset 0 1px 0 rgba(255,255,255,.14),inset 0 -1px 0 rgba(0,0,0,.45);--ma-raise-shadow:inset 0 1px 0 rgba(255,255,255,.15),0 0 0 .5px rgba(255,255,255,.10),0 1px 3px rgba(0,0,0,.45);--ma-glass-edge:inset 0 1px 0 rgba(255,255,255,.24),inset 1px 0 0 rgba(255,255,255,.10),inset -1px 0 0 rgba(255,255,255,.06),inset 0 -1px 0 rgba(0,0,0,.50),inset 0 0 0 1px rgba(255,255,255,.07);}.ma-layer{--ma-glint:transparent;}.ma-layer[data-ma-glass='light']{--ma-glint:rgba(255,255,255,.80);}.ma-layer[data-ma-glass='medium']{--ma-glint:rgba(255,255,255,.95);}.ma-layer[data-ma-glass='strong']{--ma-glint:rgba(255,255,255,1);}body[data-ds-dark-theme] .ma-layer:not([data-ma-theme='light'])[data-ma-glass='light'],.ma-layer[data-ma-theme='dark'][data-ma-glass='light']{--ma-glint:rgba(255,255,255,.14);}body[data-ds-dark-theme] .ma-layer:not([data-ma-theme='light'])[data-ma-glass='medium'],.ma-layer[data-ma-theme='dark'][data-ma-glass='medium']{--ma-glint:rgba(255,255,255,.20);}body[data-ds-dark-theme] .ma-layer:not([data-ma-theme='light'])[data-ma-glass='strong'],.ma-layer[data-ma-theme='dark'][data-ma-glass='strong']{--ma-glint:rgba(255,255,255,.30);}.ma-layer{color:var(--ma-text);font-family:inherit;font-size:13px;line-height:1.25;text-align:left;-webkit-font-smoothing:antialiased;}.ma-layer button{font-family:inherit;}.ma-layer button:focus-visible{outline:2px solid color-mix(in srgb,var(--ma-accent) 62%,transparent);outline-offset:1px;}.ma-icon{display:block;flex:0 0 auto;}.ma-panel{position:fixed;z-index:1200;display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;contain:layout style;border:1px solid var(--ma-border);border-radius:16px;background:var(--ma-surface);box-shadow:var(--ma-glass-edge),var(--ma-shadow);color:var(--ma-text);transform-origin:bottom right;transition:height 180ms cubic-bezier(.22,.9,.28,1);}.ma-panel:focus{outline:none;}.ma-panel *,.ma-layer *{box-sizing:border-box;}.ma-glint{position:absolute;left:0;top:0;z-index:-1;pointer-events:none;width:340px;height:340px;margin:-170px 0 0 -170px;border-radius:50%;background:radial-gradient(closest-side,var(--ma-glint) 0%,rgba(255,255,255,0) 100%);opacity:0;transform:translate3d(170px,90px,0);transition:opacity .26s ease,transform 460ms cubic-bezier(.22,1,.36,1);}.ma-panel:hover .ma-glint{opacity:1;will-change:transform;}.ma-panel[data-ma-closing='1'] .ma-glint{opacity:0;}.ma-panel[data-ma-anim='off'] .ma-glint{display:none;}.ma-layer[data-ma-glass='off'] .ma-glint{display:none;}.ma-panel::before,.ma-pop::before,.ma-team-pop::before,.ma-rowmenu::before{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:var(--ma-noise);background-size:160px 160px;opacity:var(--ma-noise-op,0);}.ma-panel[data-ma-anim='off']{animation:none;transition:none;}.ma-panel[data-ma-anim='snappy']{animation:ma-snappy 110ms cubic-bezier(.2,.7,.3,1);}.ma-panel[data-ma-anim='bouncy']{animation:ma-bouncy 420ms cubic-bezier(.3,.65,.3,1);}.ma-panel[data-ma-anim='silky']{animation:ma-silky 260ms cubic-bezier(.22,1,.36,1);}.ma-panel[data-ma-closing='1']{pointer-events:none;}.ma-panel[data-ma-closing='1'][data-ma-anim='off']{animation:none;}.ma-panel[data-ma-closing='1'][data-ma-anim='snappy']{animation:ma-exit-snappy 100ms cubic-bezier(.3,0,.8,.15) forwards;}.ma-panel[data-ma-closing='1'][data-ma-anim='bouncy']{animation:ma-exit-bouncy 180ms cubic-bezier(.4,0,.8,.15) forwards;}.ma-panel[data-ma-closing='1'][data-ma-anim='silky']{animation:ma-exit-silky 150ms cubic-bezier(.3,0,.8,.15) forwards;}.ma-panel[data-ma-anim='silky'] .ma-section-title,.ma-panel[data-ma-anim='silky'] .ma-row{animation:ma-row-in 260ms cubic-bezier(.22,1,.36,1) backwards;animation-delay:calc(var(--ma-i,0) * 16ms);}.ma-panel[data-ma-anim='bouncy'] .ma-section-title,.ma-panel[data-ma-anim='bouncy'] .ma-row{animation:ma-row-bouncy 360ms cubic-bezier(.3,.65,.3,1) backwards;animation-delay:calc(var(--ma-i,0) * 12ms);}.ma-view-dip{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;animation:ma-view-dip 180ms cubic-bezier(.22,1,.36,1);}.ma-panel[data-ma-anim='off'] .ma-view-dip{animation:none;}@keyframes ma-snappy{from{opacity:0;transform:translateY(5px) scale(.965);}to{opacity:1;transform:none;}}@keyframes ma-bouncy{0%{opacity:0;transform:translateY(12px) scale(.93);}55%{opacity:1;transform:translateY(-5px) scale(1.016);}78%{transform:translateY(2px) scale(.996);}100%{opacity:1;transform:none;}}@keyframes ma-silky{0%{opacity:0;transform:translateY(12px) scale(.975);}70%{opacity:1;transform:translateY(-2px) scale(1.004);}100%{opacity:1;transform:none;}}@keyframes ma-exit-snappy{from{opacity:1;transform:none;}to{opacity:0;transform:translateY(5px) scale(.968);}}@keyframes ma-exit-silky{from{opacity:1;transform:none;}to{opacity:0;transform:translateY(9px) scale(.962);}}@keyframes ma-exit-bouncy{0%{opacity:1;transform:scale(1);}28%{opacity:1;transform:scale(1.015);}100%{opacity:0;transform:translateY(6px) scale(.94);}}@keyframes ma-view-dip{from{opacity:0;transform:translateY(7px) scale(.988);}to{opacity:1;transform:none;}}@keyframes ma-row-in{0%{opacity:0;transform:translateY(10px) scale(.985);}66%{opacity:1;transform:translateY(-2px) scale(1.004);}100%{opacity:1;transform:none;}}@keyframes ma-row-bouncy{0%{opacity:0;transform:translateY(12px) scale(.92);}60%{opacity:1;transform:translateY(-4px) scale(1.024);}82%{transform:translateY(1px) scale(.994);}100%{opacity:1;transform:none;}}@keyframes ma-spin{to{transform:rotate(360deg);}}@keyframes ma-pulse{0%,100%{opacity:1;}50%{opacity:.35;}}@keyframes ma-pop-in{from{opacity:0;transform:translateY(-3px) scale(.97);}to{opacity:1;transform:none;}}@keyframes ma-pop-out{from{opacity:1;transform:none;}to{opacity:0;transform:translateY(-3px) scale(.972);}}@keyframes ma-toast-in{from{opacity:0;transform:translateX(-50%) translateY(6px) scale(.96);}to{opacity:1;transform:translateX(-50%);}}@keyframes ma-toast-out{from{opacity:1;transform:translateX(-50%);}to{opacity:0;transform:translateX(-50%) translateY(6px) scale(.96);}}@keyframes ma-check-in{from{opacity:0;transform:scale(.4);}to{opacity:1;transform:none;}}@keyframes ma-check-draw{from{stroke-dashoffset:26;}to{stroke-dashoffset:0;}}@keyframes ma-star-pop{0%{transform:scale(.7);}55%{transform:scale(1.32) rotate(-12deg);}100%{transform:none;}}@keyframes ma-ripple{0%{transform:scale(.6);opacity:.7;}100%{transform:scale(2.1);opacity:0;}}.ma-spinner{display:inline-block;flex:0 0 auto;border-radius:50%;border:2px solid color-mix(in srgb,currentColor 25%,transparent);border-top-color:currentColor;animation:ma-spin .6s linear infinite;}.ma-error{display:flex;align-items:center;gap:8px;flex:0 0 auto;margin:10px 12px 0;padding:7px 6px 7px 10px;border-radius:10px;background:var(--ma-danger-soft);color:var(--ma-danger);font-size:12px;line-height:1.4;}.ma-error-text{flex:1 1 auto;min-width:0;word-break:break-word;}.ma-error-x{width:22px;height:22px;color:inherit;border-radius:6px;}.ma-toast{position:fixed;left:50%;bottom:30px;z-index:1400;transform:translateX(-50%);display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:10px;background:rgba(24,25,30,.93);color:#fff;font-size:12.5px;line-height:1.3;white-space:nowrap;box-shadow:0 8px 24px rgba(0,0,0,.28);animation:ma-toast-in .18s cubic-bezier(.2,.8,.3,1);pointer-events:none;}.ma-toast .ma-icon{color:#6ee7a0;}.ma-toast[data-ma-closing='1']{animation:ma-toast-out 110ms cubic-bezier(.4,0,.8,.2) forwards;}.ma-head{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:12px 12px 8px;}.ma-search{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:8px;height:38px;padding:0 8px 0 12px;border-radius:11px;background:var(--ma-bg-subtle);border:1px solid transparent;box-shadow:var(--ma-inset-edge,none);transition:background .14s ease,border-color .14s ease,box-shadow .14s ease;}.ma-search:focus-within{background:var(--ma-field-focus);border-color:color-mix(in srgb,var(--ma-accent) 48%,transparent);box-shadow:0 0 0 3px var(--ma-accent-soft);}.ma-search-icon{color:var(--ma-text-3);}.ma-search-input{flex:1 1 auto;min-width:0;height:100%;padding:0;border:0;outline:none;background:transparent;color:var(--ma-text);font:inherit;font-size:13.5px;}.ma-search-input::placeholder{color:var(--ma-text-3);}.ma-search-input:focus-visible{outline:none;}.ma-search-clear{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;padding:0;border:0;border-radius:50%;background:var(--ma-bg-active);color:var(--ma-text-2);cursor:pointer;transition:background .12s ease,color .12s ease,scale 220ms cubic-bezier(.34,1.56,.64,1);}.ma-search-clear:hover{background:var(--ma-border-strong);color:var(--ma-text);}.ma-icon-btn{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;padding:0;border:0;border-radius:10px;background:transparent;color:var(--ma-text-2);cursor:pointer;transition:background .12s ease,color .12s ease,scale 220ms cubic-bezier(.34,1.56,.64,1);}.ma-icon-btn:hover{background:var(--ma-bg-hover);color:var(--ma-text);}.ma-tabs-row{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:0 12px 8px;}.ma-tabs{position:relative;display:inline-flex;align-items:center;gap:2px;padding:3px;border-radius:10px;background:var(--ma-bg-subtle);box-shadow:var(--ma-inset-edge,none);--ma-ind-r:8px;}.ma-tab{position:relative;z-index:1;display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 11px;border:0;border-radius:8px;background:transparent;color:var(--ma-text-2);font-size:12.5px;font-weight:550;cursor:pointer;white-space:nowrap;transition:background .12s linear,color .12s linear,box-shadow .12s ease,scale 220ms cubic-bezier(.34,1.56,.64,1);}.ma-tab:hover{color:var(--ma-text);}.ma-tab.is-active{background:var(--ma-raise);color:var(--ma-text);font-weight:650;box-shadow:var(--ma-raise-shadow);}.ma-tabs[data-ma-ind-ready] .ma-tab.is-active{background:transparent;box-shadow:none;}.ma-indicator{position:absolute;left:0;top:0;z-index:0;pointer-events:none;width:var(--ma-ind-w,0px);height:var(--ma-ind-h,0px);transform:translate3d(var(--ma-ind-x,0px),var(--ma-ind-y,0px),0);border-radius:var(--ma-ind-r,8px);background:var(--ma-raise);box-shadow:var(--ma-raise-shadow);opacity:0;}.ma-tabs[data-ma-ind-ready] .ma-indicator,.ma-efforts[data-ma-ind-ready] .ma-indicator,.ma-seg[data-ma-ind-ready] .ma-indicator{opacity:1;transition:transform 210ms cubic-bezier(.3,1.28,.36,1),width 210ms cubic-bezier(.3,1.28,.36,1),height 210ms cubic-bezier(.3,1.28,.36,1);transition-duration:var(--ma-ind-d,210ms);}.ma-panel[data-ma-anim='off'] .ma-indicator{transition:none;}.ma-tab-n{display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:16px;padding:0 4px;border-radius:999px;background:color-mix(in srgb,currentColor 12%,transparent);font-size:10px;font-weight:600;font-variant-numeric:tabular-nums;}.ma-tabs-spacer{flex:1 1 auto;}.ma-provider-wrap{position:relative;display:inline-flex;}.ma-chip-btn{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 9px;border:1px solid var(--ma-border-soft);border-radius:8px;background:transparent;color:var(--ma-text-2);font-size:12px;font-weight:550;cursor:pointer;white-space:nowrap;transition:background .12s ease,color .12s ease,border-color .12s ease,scale 220ms cubic-bezier(.34,1.56,.64,1);}.ma-chip-btn:hover:not(:disabled){background:var(--ma-bg-hover);color:var(--ma-text);}.ma-chip-btn.is-active{background:var(--ma-accent-soft);color:var(--ma-accent-ink);border-color:color-mix(in srgb,var(--ma-accent) 36%,transparent);}.ma-chip-btn:disabled{opacity:.45;cursor:default;}.ma-chip-btn-text{max-width:92px;overflow:hidden;text-overflow:ellipsis;}.ma-pop{position:absolute;top:calc(100% + 6px);right:0;z-index:6;min-width:208px;max-height:264px;overflow-y:auto;padding:6px;border-radius:12px;background:var(--ma-surface-pop);border:1px solid var(--ma-border);box-shadow:var(--ma-glass-edge),var(--ma-pop-shadow);transform-origin:calc(100% - 46px) 0%;animation:ma-pop-in 130ms cubic-bezier(.2,.8,.3,1);scrollbar-width:thin;scrollbar-color:var(--ma-border-strong) transparent;}.ma-pop-item{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;height:30px;padding:0 8px;border:0;border-radius:8px;background:transparent;color:var(--ma-text);font-size:12.5px;font-weight:500;text-align:left;cursor:pointer;transition:background .12s ease,scale 220ms cubic-bezier(.34,1.56,.64,1);}.ma-pop-item:hover{background:var(--ma-bg-hover);}.ma-pop-item.is-active{color:var(--ma-accent-ink);font-weight:650;}.ma-pop-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.ma-pop-n{flex:0 0 auto;color:var(--ma-text-3);font-size:11px;font-variant-numeric:tabular-nums;}.ma-source-pop{min-width:232px;}.ma-pop-src{font-weight:650;}.ma-pop-item.is-sub{height:27px;padding-left:20px;font-size:12px;font-weight:500;color:var(--ma-text-2);}.ma-pop-item.is-sub .ma-pop-name::before{content:'';display:inline-block;width:7px;height:1px;margin-right:6px;vertical-align:middle;background:var(--ma-border-strong);border-radius:1px;}.ma-pop-item.is-sub:hover{color:var(--ma-text);}.ma-pop-item.is-sub.is-active{color:var(--ma-accent-ink);font-weight:650;}.ma-list{flex:1 1 auto;min-height:0;overflow-y:auto;padding:0 8px 8px;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--ma-border-strong) transparent;}.ma-list::-webkit-scrollbar,.ma-settings-body::-webkit-scrollbar,.ma-pop::-webkit-scrollbar{width:8px;}.ma-list::-webkit-scrollbar-thumb,.ma-settings-body::-webkit-scrollbar-thumb,.ma-pop::-webkit-scrollbar-thumb{background:var(--ma-border-strong);border-radius:999px;border:2px solid transparent;background-clip:padding-box;}.ma-list::-webkit-scrollbar-track,.ma-settings-body::-webkit-scrollbar-track,.ma-pop::-webkit-scrollbar-track{background:transparent;}.ma-empty{padding:40px 18px;text-align:center;color:var(--ma-text-3);font-size:12.5px;line-height:1.6;}.ma-section-title{position:sticky;top:0;z-index:2;display:flex;align-items:baseline;gap:6px;margin:0 -8px;padding:8px 16px 4px;background:var(--ma-sticky-bg);color:var(--ma-text-3);font-size:11px;font-weight:650;letter-spacing:.02em;}.ma-section-n{font-size:10.5px;font-weight:500;opacity:.8;font-variant-numeric:tabular-nums;}.ma-sub-title{display:flex;align-items:center;gap:6px;padding:5px 8px 2px;color:var(--ma-text-3);font-size:10.5px;font-weight:600;letter-spacing:.02em;}.ma-sub-title::before{content:'';width:6px;height:1px;border-radius:1px;background:var(--ma-border-strong);}.ma-row{position:relative;display:flex;align-items:center;gap:2px;min-height:36px;border-radius:9px;}.ma-panel[data-ma-density='compact'] .ma-row{min-height:30px;}.ma-row:hover{background:var(--ma-bg-hover);}.ma-row.is-selected{background:var(--ma-accent-soft);}.ma-row.is-kb{box-shadow:inset 0 0 0 1.5px var(--ma-border-strong);}.ma-row.is-kb.is-selected{box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--ma-accent) 55%,transparent);}.ma-row-main{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:9px;align-self:stretch;height:auto;padding:0 6px 0 8px;border:0;border-radius:9px;background:transparent;color:var(--ma-text);font-size:13px;text-align:left;cursor:pointer;}.ma-row-main:focus-visible{outline:none;}.ma-row-main:disabled{cursor:default;opacity:.6;}.ma-row-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:550;}.ma-row.is-selected .ma-row-name{color:var(--ma-accent-ink);font-weight:650;}.ma-row-grow{flex:1 1 auto;}.ma-tag{flex:0 0 auto;padding:1px 6px;border-radius:5px;line-height:15px;background:var(--ma-bg-subtle);border:1px solid var(--ma-border-soft);color:var(--ma-text-2);font-size:10.5px;font-weight:600;white-space:nowrap;}.ma-tag.is-free{color:var(--ma-ok);border-color:color-mix(in srgb,var(--ma-ok) 32%,transparent);background:color-mix(in srgb,var(--ma-ok) 10%,transparent);}.ma-tag.is-ctx{color:var(--ma-text-3);font-weight:500;}.ma-probe-wrap{flex:0 0 auto;display:inline-flex;align-items:center;padding:5px;}.ma-probe-dot{position:relative;display:block;width:7px;height:7px;border-radius:50%;background:var(--ma-idle);}.ma-probe-dot.is-ok{background:var(--ma-ok);}.ma-probe-dot.is-warn{background:var(--ma-warn);}.ma-probe-dot.is-bad{background:var(--ma-danger);}.ma-probe-dot.is-idle{background:var(--ma-idle);}.ma-probe-dot.is-probing{background:var(--ma-accent);animation:ma-pulse 1s ease-in-out infinite;}.ma-probe-dot.is-probing::after{content:'';position:absolute;inset:-3px;border-radius:50%;border:1.5px solid var(--ma-accent);opacity:0;animation:ma-ripple 1.1s ease-out infinite;}.ma-panel[data-ma-anim='off'] .ma-probe-dot.is-probing::after{animation:none;display:none;}.ma-row-check{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;background:var(--ma-accent);color:#fff;animation:ma-check-in 180ms cubic-bezier(.3,1.4,.5,1);}.ma-row-check svg path{stroke-dasharray:26;stroke-dashoffset:0;animation:ma-check-draw 220ms ease-out;}.ma-panel[data-ma-anim='off'] .ma-row-check,.ma-panel[data-ma-anim='off'] .ma-row-check svg path{animation:none;}.ma-row-act{flex:0 0 26px;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;padding:0;border:0;border-radius:7px;background:transparent;color:var(--ma-text-3);cursor:pointer;transition:background .12s ease,color .12s ease,opacity .12s ease,scale 220ms cubic-bezier(.34,1.56,.64,1);}.ma-row-act:hover{background:var(--ma-bg-active);color:var(--ma-text-2);}.ma-row-star{opacity:0;}.ma-row:hover .ma-row-star,.ma-row-star:focus-visible,.ma-row-star.is-on{opacity:1;}.ma-row-star.is-on{color:var(--ma-star);}.ma-row-star.is-on svg{fill:currentColor;animation:ma-star-pop 320ms cubic-bezier(.3,1.5,.5,1);}.ma-panel[data-ma-anim='off'] .ma-row-star.is-on svg{animation:none;}.ma-row-more{opacity:0;margin-right:2px;}.ma-row:hover .ma-row-more,.ma-row-more:focus-visible,.ma-row.is-kb .ma-row-more{opacity:1;}.ma-foot{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:9px 12px 10px;border-top:1px solid var(--ma-border-soft);}.ma-foot-label{flex:0 0 auto;color:var(--ma-text-3);font-size:11.5px;font-weight:600;white-space:nowrap;}.ma-efforts{position:relative;display:inline-flex;align-items:center;gap:2px;padding:3px;border-radius:10px;background:var(--ma-bg-subtle);box-shadow:var(--ma-inset-edge,none);--ma-ind-r:8px;}.ma-effort{position:relative;z-index:1;display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--ma-text-2);font-size:12px;font-weight:550;cursor:pointer;white-space:nowrap;transition:background .09s linear,color .09s linear,box-shadow .09s linear,scale 220ms cubic-bezier(.34,1.56,.64,1);}.ma-effort:hover:not(.is-active):not(:disabled){color:var(--ma-text);background:var(--ma-bg-hover);}.ma-effort:active:not(:disabled){scale:.93;}.ma-effort.is-active{background:var(--ma-raise);color:var(--ma-accent-ink);font-weight:650;box-shadow:var(--ma-raise-shadow);}.ma-efforts[data-ma-ind-ready] .ma-effort.is-active{background:transparent;box-shadow:none;}.ma-effort:disabled{opacity:.55;cursor:default;}.ma-effort:focus-visible{outline:none;box-shadow:0 0 0 2px var(--ma-accent-soft);}.ma-stage-head{flex:0 0 auto;display:flex;align-items:center;gap:8px;min-height:44px;padding:8px 12px 2px 8px;}.ma-stage-back{width:28px;height:28px;}.ma-stage-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13.5px;font-weight:650;color:var(--ma-text);}.ma-stage-hint{flex:0 0 auto;margin-left:auto;padding-left:10px;color:var(--ma-text-3);font-size:11.5px;font-weight:600;white-space:nowrap;}.ma-stage-foot{border-top:1px solid var(--ma-border-soft);}.ma-team-orb{flex:0 0 auto;margin-left:auto;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:1px solid var(--ma-border-soft);border-radius:50%;background:transparent;color:var(--ma-text-2);cursor:pointer;transform:translate3d(var(--ma-mag-x,0px),var(--ma-mag-y,0px),0);transition:background .12s ease,color .12s ease,border-color .12s ease,transform .28s cubic-bezier(.22,1,.36,1);}.ma-team-orb:hover:not(:disabled){background:var(--ma-bg-hover);color:var(--ma-text);}.ma-team-orb:active:not(:disabled){transform:translate3d(var(--ma-mag-x,0px),var(--ma-mag-y,0px),0) scale(.92);transition-duration:.12s,.12s,.12s,.09s;}.ma-panel[data-ma-anim='off'] .ma-team-orb{transform:none;transition:background .12s ease,color .12s ease,border-color .12s ease;}.ma-team-orb.is-on{background:var(--ma-accent);border-color:transparent;color:#fff;}.ma-team-orb.is-on:hover:not(:disabled){background:color-mix(in srgb,var(--ma-accent) 86%,#000);color:#fff;}.ma-team-orb:disabled{opacity:.5;cursor:default;}.ma-team-orb.is-pending{cursor:progress;}.ma-team-pop{position:fixed;z-index:1300;width:272px;padding:14px 14px 12px;border-radius:14px;background:var(--ma-surface-pop);border:1px solid var(--ma-border);box-shadow:var(--ma-glass-edge),var(--ma-pop-shadow);animation:ma-pop-in 140ms cubic-bezier(.2,.8,.3,1);}.ma-team-pop-title{font-size:14px;font-weight:650;color:var(--ma-text);}.ma-team-pop-text{margin:6px 0 12px;color:var(--ma-text-2);font-size:12.5px;line-height:1.55;}.ma-team-pop-actions{display:flex;justify-content:flex-end;gap:8px;}.ma-pop[data-ma-closing='1'],.ma-rowmenu[data-ma-closing='1'],.ma-team-pop[data-ma-closing='1']{pointer-events:none;animation:ma-pop-out 90ms cubic-bezier(.4,0,.8,.2) forwards;}.ma-rowmenu{position:fixed;z-index:1300;width:184px;padding:5px;border-radius:12px;background:var(--ma-surface-pop);border:1px solid var(--ma-border);box-shadow:var(--ma-glass-edge),var(--ma-pop-shadow);animation:ma-pop-in 120ms cubic-bezier(.2,.8,.3,1);}.ma-rowmenu.is-wide{width:224px;}.ma-menu-title{padding:5px 9px 4px;color:var(--ma-text-3);font-size:11px;font-weight:650;letter-spacing:.02em;}.ma-menu-item{display:flex;align-items:center;gap:9px;width:100%;height:32px;padding:0 9px;border:0;border-radius:8px;background:transparent;color:var(--ma-text);font-size:12.5px;font-weight:500;text-align:left;cursor:pointer;transition:background .12s ease,scale 220ms cubic-bezier(.34,1.56,.64,1);}.ma-menu-name{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.ma-menu-auto{flex:0 0 auto;color:var(--ma-text-3);font-size:10.5px;font-weight:500;}.ma-menu-chev{flex:0 0 auto;color:var(--ma-text-3);transform:rotate(-90deg);}.ma-menu-item:hover{background:var(--ma-bg-hover);}.ma-menu-item.is-active{color:var(--ma-accent-ink);font-weight:650;}.ma-menu-item.is-active .ma-menu-auto{color:var(--ma-accent-ink);}.ma-menu-item.is-danger{color:var(--ma-danger);}.ma-menu-item.ma-menu-back{margin-top:3px;padding-top:0;border-top:1px solid var(--ma-border-soft);border-radius:0 0 8px 8px;height:34px;color:var(--ma-text-2);}.ma-btn{display:inline-flex;align-items:center;justify-content:center;height:28px;padding:0 11px;border:1px solid var(--ma-border);border-radius:8px;background:transparent;color:var(--ma-text);font-size:12px;font-weight:550;cursor:pointer;white-space:nowrap;transition:background .12s ease,border-color .12s ease,scale 220ms cubic-bezier(.34,1.56,.64,1);}.ma-btn:hover:not(:disabled){background:var(--ma-bg-hover);}.ma-btn:disabled{opacity:.4;cursor:default;}.ma-btn.is-danger{color:var(--ma-danger);border-color:color-mix(in srgb,var(--ma-danger) 36%,transparent);}.ma-btn.is-danger:hover:not(:disabled){background:var(--ma-danger-soft);}.ma-link-btn{flex:0 0 auto;padding:2px 4px;border:0;border-radius:6px;background:transparent;color:var(--ma-accent-ink);font-size:11.5px;font-weight:600;cursor:pointer;transition:background .12s ease,scale 220ms cubic-bezier(.34,1.56,.64,1);}.ma-link-btn:hover{background:var(--ma-accent-soft);}.ma-file-input{display:none;}.ma-settings{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;}.ma-settings-head{flex:0 0 auto;display:flex;align-items:center;gap:6px;padding:10px 12px 6px 8px;}.ma-settings-title{font-size:14.5px;font-weight:700;color:var(--ma-text);}.ma-settings-sub{margin-left:auto;color:var(--ma-text-3);font-size:11.5px;white-space:nowrap;}.ma-settings-body{flex:1 1 auto;min-height:0;overflow-y:auto;padding:0 16px 18px;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--ma-border-strong) transparent;}.ma-set-group-title{margin:14px 2px 2px;color:var(--ma-text-3);font-size:11px;font-weight:700;letter-spacing:.04em;}.ma-set-row{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:9px 2px;border-bottom:1px solid var(--ma-border-soft);}.ma-set-copy{flex:1 1 auto;min-width:0;}.ma-set-label{font-size:13px;font-weight:600;color:var(--ma-text);}.ma-set-hint{margin-top:2px;font-size:11.5px;line-height:1.5;color:var(--ma-text-3);}.ma-set-control{flex:0 0 auto;display:flex;align-items:center;}.ma-set-block{display:flex;flex-direction:column;gap:8px;padding:9px 2px 12px;border-bottom:1px solid var(--ma-border-soft);}.ma-set-top{display:flex;align-items:center;justify-content:space-between;gap:14px;}.ma-btn-row{display:flex;align-items:center;justify-content:flex-end;gap:6px;flex-wrap:wrap;}.ma-seg{position:relative;display:inline-flex;align-items:center;gap:2px;padding:3px;border-radius:9px;background:var(--ma-bg-subtle);--ma-ind-r:7px;}.ma-seg-btn{position:relative;z-index:1;height:25px;padding:0 10px;border:0;border-radius:7px;background:transparent;color:var(--ma-text-2);font-size:12px;font-weight:550;cursor:pointer;white-space:nowrap;transition:background .1s linear,color .1s linear,box-shadow .1s linear,scale 220ms cubic-bezier(.34,1.56,.64,1);}.ma-seg-btn:hover{color:var(--ma-text);}.ma-seg-btn.is-active{background:var(--ma-raise);color:var(--ma-text);font-weight:650;box-shadow:var(--ma-raise-shadow);}.ma-seg[data-ma-ind-ready] .ma-seg-btn.is-active{background:transparent;box-shadow:none;}.ma-seg-btn:focus-visible{outline:none;box-shadow:0 0 0 2px var(--ma-accent-soft);}.ma-switch{position:relative;flex:0 0 auto;width:36px;height:22px;padding:0;border:0;border-radius:999px;background:var(--ma-border-strong);cursor:pointer;transition:background .16s ease;}.ma-switch.is-on{background:var(--ma-toggle-on);}.ma-switch-thumb{position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.28);transition:transform .18s cubic-bezier(.3,.7,.4,1);}.ma-switch.is-on .ma-switch-thumb{transform:translateX(14px);}.ma-switch:focus-visible{outline:none;box-shadow:0 0 0 2px var(--ma-accent-soft);}.ma-anim-demo-wrap{display:flex;align-items:flex-end;gap:10px;}.ma-anim-demo{flex:1 1 auto;display:flex;flex-direction:column;gap:4px;padding:8px;border-radius:11px;background:var(--ma-bg-subtle);border:1px solid var(--ma-border-soft);transform-origin:bottom center;}.ma-anim-demo[data-ma-anim='off']{animation:none;}.ma-anim-demo[data-ma-anim='snappy']{animation:ma-snappy 110ms cubic-bezier(.2,.7,.3,1);}.ma-anim-demo[data-ma-anim='bouncy']{animation:ma-bouncy 420ms cubic-bezier(.3,.65,.3,1);}.ma-anim-demo[data-ma-anim='silky']{animation:ma-silky 260ms cubic-bezier(.22,.9,.28,1);}.ma-anim-demo[data-ma-anim='silky'] .ma-anim-demo-row{animation:ma-row-in 240ms cubic-bezier(.22,.9,.28,1) backwards;animation-delay:calc(var(--ma-i,0) * 14ms);}.ma-anim-demo[data-ma-anim='bouncy'] .ma-anim-demo-row{animation:ma-row-bouncy 360ms cubic-bezier(.3,.65,.3,1) backwards;animation-delay:calc(var(--ma-i,0) * 10ms);}.ma-anim-demo-row{display:flex;align-items:center;gap:8px;height:26px;padding:0 8px;border-radius:7px;background:var(--ma-raise);border:1px solid var(--ma-border-soft);color:var(--ma-text);font-size:11.5px;font-weight:550;}.ma-anim-demo-dot{flex:0 0 auto;width:8px;height:8px;border-radius:2.5px;background:var(--ma-accent);}.ma-anim-demo-name{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.ma-anim-demo-row .ma-icon{color:var(--ma-accent-ink);}:is(.ma-icon-btn,.ma-btn,.ma-tab,.ma-seg-btn,.ma-effort,.ma-chip-btn,.ma-row-act,.ma-pop-item,.ma-menu-item,.ma-link-btn,.ma-search-clear,.ma-stage-back):not(:disabled):active{scale:.93;}.ma-panel[data-ma-anim='off']:is(.ma-icon-btn,.ma-btn,.ma-tab,.ma-seg-btn,.ma-effort,.ma-chip-btn,.ma-row-act,.ma-pop-item,.ma-menu-item,.ma-link-btn,.ma-search-clear,.ma-stage-back):not(:disabled):active{scale:none;}.ma-layer[data-ma-fx-origin='0'] .ma-pop{transform-origin:100% 0%;}.ma-panel[data-ma-fx-stagger='0'] .ma-section-title,.ma-panel[data-ma-fx-stagger='0'] .ma-row,.ma-panel[data-ma-fx-stagger='0'] .ma-anim-demo-row{animation:none;}.ma-panel[data-ma-fx-dip='0'] .ma-view-dip{animation:none;}.ma-panel[data-ma-fx-micro='0'] .ma-row-check,.ma-panel[data-ma-fx-micro='0'] .ma-row-check svg path,.ma-panel[data-ma-fx-micro='0'] .ma-row-star.is-on svg,.ma-panel[data-ma-fx-micro='0'] .ma-probe-dot.is-probing::after{animation:none;}.ma-panel[data-ma-fx-micro='0'] .ma-probe-dot.is-probing::after{display:none;}.ma-layer[data-ma-fx-press='0']:is(.ma-icon-btn,.ma-btn,.ma-tab,.ma-seg-btn,.ma-effort,.ma-chip-btn,.ma-row-act,.ma-pop-item,.ma-menu-item,.ma-link-btn,.ma-search-clear,.ma-stage-back):not(:disabled):active{scale:none;}.ma-layer[data-ma-fx-press='0'] .ma-team-orb:active:not(:disabled){transform:translate3d(var(--ma-mag-x,0px),var(--ma-mag-y,0px),0);}@media (prefers-reduced-motion:reduce){.ma-panel,.ma-panel .ma-row,.ma-panel .ma-section-title,.ma-anim-demo,.ma-anim-demo-row,.ma-toast,.ma-pop,.ma-team-pop,.ma-rowmenu,.ma-row,.ma-row-act,.ma-effort,.ma-tab,.ma-seg-btn,.ma-switch-thumb,.ma-chevron,.ma-chev,.ma-trigger,.ma-view-dip,.ma-indicator,.ma-glint,.ma-row-check,.ma-row-check svg path,.ma-row-star svg,.ma-team-orb,.ma-probe-dot,.ma-probe-dot::after,.ma-btn,.ma-icon-btn,.ma-chip-btn,.ma-pop-item,.ma-menu-item,.ma-link-btn,.ma-search-clear,.ma-stage-back{animation:none !important;transition:none !important;scale:none !important;}.ma-team-orb{transform:none !important;}.ma-probe-dot.is-probing::after{display:none;}}"

/* ---------- Plugin wiring ---------- */

    return {
      inject: ['slots'],
      apply(ctx) {
        let styleEl = null
        try {
          styleEl = document.createElement('style')
          styleEl.setAttribute('data-dsh-model-atlas', MODULE_ID)
          styleEl.textContent = CSS
          document.head.appendChild(styleEl)
        } catch { /* ignore style injection failure */ }
        ctx.effect(() => () => {
          if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl)
        }, 'dsh-model-atlas: style')

        let setTeamEnabled = null
        ctx.inject(['remote', 'remote.agentTeams'], (scope) => {
          const agentTeams = scope.remote && scope.remote.agentTeams
          if (agentTeams && typeof agentTeams.setEnabled === 'function') {
            setTeamEnabled = (sessionId, enabled) => agentTeams.setEnabled(sessionId, enabled)
          }
          scope.effect(() => () => { setTeamEnabled = null }, 'dsh-model-atlas: agent team service')
        })

        ctx.inject(['slots', 'sessions', 'modelDirectories'], (scope) => {
          const models = scope.modelDirectories
          const sessions = scope.sessions
          scope.slots.inject('conversation.input.model', () => scope.slots.register({
            name: 'conversation.input.model',
            priority: -100,
            inject(sessionId) {
              const directory = models.directoryFor(sessionId)
              const available = sessions.subagentAddress(sessionId) === undefined
              return {
                sessionId,
                available,
                directory: directory.store,
                load() {
                  if (!available) return
                  directory.load().catch(() => {})
                },
                select(selection) {
                  if (!available) {
                    return Promise.resolve({ ok: false, error: { code: 'session/subagent-addressed', message: '子代理会话不支持单独切换模型' } })
                  }
                  return directory.select(selection)
                },
                setTeamMode(enabled) {
                  if (typeof setTeamEnabled !== 'function') {
                    return Promise.resolve({ ok: false, error: { code: 'agent-team/unavailable', message: '智能体团队服务尚未就绪' } })
                  }
                  return setTeamEnabled(sessionId, enabled)
                },
              }
            },
          }, AtlasModelSelect))
        })
      },
    }
  },
})
