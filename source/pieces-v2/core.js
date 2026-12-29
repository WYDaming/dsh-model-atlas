/* DSH Model Atlas v1.6.0 — a lightweight, configurable model picker for DSH NEXT. */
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
      fxStagger: true,
      fxGlint: true,
      fxMagnet: true,
      fxPress: true,
      fxMicro: true,
      soundOn: true,
      soundVolume: 0.6,
      festivalAmbient: true,
    }

    const ENUM_SETTINGS = {
      theme: ['auto', 'light', 'dark', 'festival'],
      size: ['compact', 'standard', 'wide'],
      density: ['comfortable', 'compact'],
      glass: ['off', 'light', 'medium', 'strong'],
      animation: ['off', 'snappy', 'bouncy', 'silky'],
      groupBy: ['source', 'vendor'],
    }

    const BOOL_SETTINGS = [
      'showEffort', 'showTeam', 'showFavorites', 'showRecent', 'showTags', 'showProbe',
      'keyboard', 'hotkey', 'autofocus', 'closeOnSelect', 'askEffort', 'confirmSingleEffort',
      'fxExit', 'fxOrigin', 'fxSlide', 'fxStagger', 'fxGlint', 'fxMagnet', 'fxPress', 'fxMicro',
      'soundOn', 'festivalAmbient',
    ]

    /* ---------- v1.3 motion detail switches (individually toggleable + profiles) ---------- */

    const FX_KEYS = ['fxExit', 'fxOrigin', 'fxSlide', 'fxStagger', 'fxGlint', 'fxMagnet', 'fxPress', 'fxMicro']

    const FX_PRESETS = {
      all: { fxExit: true, fxOrigin: true, fxSlide: true, fxStagger: true, fxGlint: true, fxMagnet: true, fxPress: true, fxMicro: true },
      lite: { fxExit: true, fxOrigin: true, fxSlide: true, fxStagger: false, fxGlint: false, fxMagnet: false, fxPress: true, fxMicro: false },
      off: { fxExit: false, fxOrigin: false, fxSlide: false, fxStagger: false, fxGlint: false, fxMagnet: false, fxPress: false, fxMicro: false },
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
      { id: 'festival', label: '新春' },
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
        if (typeof raw.soundVolume === 'number' && Number.isFinite(raw.soundVolume)) {
          next.soundVolume = Math.max(0, Math.min(1, raw.soundVolume))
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
        if (!btn || !btn.offsetWidth) { c.setAttribute('data-ma-ind-empty', '1'); return }
        c.removeAttribute('data-ma-ind-empty')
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
        // Keep the sliding pill in sync when the active item itself changes width
        // (e.g. a pending spinner is added/removed, or the active font gets bolder).
        let ro = null
        if (typeof ResizeObserver !== 'undefined') {
          ro = new ResizeObserver(onResize)
          ro.observe(node)
          const activeBtn = node.querySelector('[data-ma-slide="1"]')
          if (activeBtn) ro.observe(activeBtn)
        }
        return () => {
          if (raf) window.cancelAnimationFrame(raf)
          window.removeEventListener('resize', onResize)
          if (ro) ro.disconnect()
        }
      }, [activeKey, node, place, on])
      return ref
    }

    /* ---------- interface sound kit (Web Audio synthesis, no external assets) ---------- */

    const SoundKit = (() => {
      let ctx = null
      let master = null
      let wet = null
      let enabled = true
      let volume = 0.6
      let themeName = 'plain'
      let lastAt = 0
      const lastBy = Object.create(null)
      let ambWind = null
      let ambSource = null
      let ambTimer = 0
      let ambBuf = null
      let ambOn = false
      /* 实录音效（已裁剪/归一化/低通处理）：真实烟花炸开的“砰”与远景闷响
         Source: "Loud Firework Explosion Sound Effect", Free Sounds Library, CC BY 4.0
         https://www.freesoundslibrary.com/loud-firework-explosion-sound-effect/ */
      const SAMPLE_SRC = {
        boom: 'data:audio/mpeg;base64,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',
        far: 'data:audio/mpeg;base64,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QSNKK2/dsWPkTgPAjIpmjpUqMdPlajI0KvgkRy1K03qvdpsUpT/t//syxOODx8BBEA7vJEkGCGHB3eCQStg1Ndt0NVvLcara1JgLscmmn3DBwk6fCamQGZiSAZ+ZmhDqmoowgAoAj0YBpyOIjupy1GBHsGn1qB7BdxhLWMjVM+Ri6Pvs/alFn/3pEIwJqOTWTB7w1H5M+lN41OChLMCxAFXyqFQLSRXJQLzAQA+JpaQmkq2Bp2zhhkhWYenVKaHPxiG/6P/7MsTng8iYQwwO6wSBFYhhQdyk4K/+my3lu0YAQSlAAUBJYwmCMkQTOqdYWwYRo5odRpLku5EX3a7EtZVDwNLOuJMoZWpSf2V1472O6uasvWxOMq1tzyIEEJGAdQEbY6iTenOakwjBI5G6nLYggP50LiSecleXGT3rHHVhDnitsP07fNvQa81r/V5/glTfGv7dRfvxPn49BRKp42f/+zLE5gPIrEUKDmknANgHIcHNMKC+2PPV++gAAwwSAJadw5Z4QUZp1QBbkQcT5+hqGqmTbOpaqpf1UZj9j/Zl/mqlQoCJiJ6zqwVKnYlytV50Ok63cFYMhrK3BqExgFtI1UxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//swxOwDyaQ/Bg7t5MEDh2EBvBkYVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//syxOiDCCQ7CC3pgwDuhSGNvOBAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7MsTuAwlYLwZtZYDJGY6eSZeMaFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+zLEu4PAAAGkAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV',
      }
      const sampleBufs = Object.create(null)
      const sampleLoading = Object.create(null)
      const N = {
        C4: 261.63, D4: 293.66, E4: 329.63, G4: 392.0, A4: 440.0,
        C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0,
        C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, A6: 1760.0,
      }

      function ensure(force) {
        if (!force && (!enabled || volume <= 0.001)) return null
        const Ctor = window.AudioContext || window.webkitAudioContext
        if (!Ctor) return null
        try {
          if (!ctx) {
            ctx = new Ctor()
            master = ctx.createGain()
            master.gain.value = 1.05 * volume
            const comp = ctx.createDynamicsCompressor()
            comp.threshold.value = -18
            comp.knee.value = 22
            comp.ratio.value = 4
            comp.attack.value = 0.004
            comp.release.value = 0.22
            master.connect(comp)
            comp.connect(ctx.destination)
            /* airy tail: short feedback delay so bells bloom softly */
            const send = ctx.createGain()
            send.gain.value = 0.5
            const d1 = ctx.createDelay(0.6)
            d1.delayTime.value = 0.115
            const d2 = ctx.createDelay(0.6)
            d2.delayTime.value = 0.19
            const fb = ctx.createGain()
            fb.gain.value = 0.28
            const lp = ctx.createBiquadFilter()
            lp.type = 'lowpass'
            lp.frequency.value = 2600
            wet = ctx.createGain()
            wet.gain.value = 0.34
            send.connect(d1)
            d1.connect(d2)
            d2.connect(lp)
            lp.connect(fb)
            fb.connect(d1)
            lp.connect(wet)
            wet.connect(comp)
          }
          if (ctx.state === 'suspended') ctx.resume().catch(() => {})
          return ctx
        } catch {
          return null
        }
      }

      function setGain(node, g, t0, attack, dur) {
        const a = Math.max(0.004, Math.min(attack, dur * 0.45))
        node.gain.setValueAtTime(0.0001, t0)
        node.gain.linearRampToValueAtTime(Math.max(0.0002, g), t0 + a)
        node.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
      }

      /* single voice: sine/triangle/sawtooth with smooth envelope */
      function tone(o) {
        const c = ensure()
        if (!c) return
        try {
          const t = o.t || 0
          const dur = o.dur || 0.16
          const t0 = c.currentTime + t
          const osc = c.createOscillator()
          osc.type = o.type || 'sine'
          osc.frequency.setValueAtTime(Math.max(24, o.f || 440), t0)
          if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(24, o.to), t0 + dur)
          if (o.detune) osc.detune.setValueAtTime(o.detune, t0)
          const g = c.createGain()
          setGain(g, o.g == null ? 0.12 : o.g, t0, o.attack == null ? 0.008 : o.attack, dur)
          let tail = g
          if (c.createStereoPanner) {
            const p = c.createStereoPanner()
            p.pan.value = o.pan == null ? (Math.random() * 0.5 - 0.25) : o.pan
            g.connect(p)
            tail = p
          }
          osc.connect(g)
          const s = c.createGain()
          s.gain.value = o.send == null ? 0.32 : o.send
          tail.connect(master)
          tail.connect(s)
          s.connect(wet || master)
          osc.start(t0)
          osc.stop(t0 + dur + 0.04)
        } catch { /* ignore */ }
      }

      /* soft filtered noise swish */
      function swish(o) {
        const c = ensure()
        if (!c) return
        try {
          const dur = o.dur || 0.24
          const t0 = c.currentTime + (o.t || 0)
          const len = Math.max(1, Math.floor(c.sampleRate * dur))
          const buf = c.createBuffer(1, len, c.sampleRate)
          const data = buf.getChannelData(0)
          for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len)
          const src = c.createBufferSource()
          src.buffer = buf
          const bp = c.createBiquadFilter()
          bp.type = 'bandpass'
          bp.Q.value = o.q || 0.9
          bp.frequency.setValueAtTime(o.from || 500, t0)
          bp.frequency.exponentialRampToValueAtTime(Math.max(60, o.to || 1600), t0 + dur)
          const g = c.createGain()
          g.gain.setValueAtTime(0.0001, t0)
          g.gain.linearRampToValueAtTime(o.g == null ? 0.05 : o.g, t0 + dur * 0.35)
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
          src.connect(bp)
          bp.connect(g)
          g.connect(master)
          src.start(t0)
          src.stop(t0 + dur + 0.02)
        } catch { /* ignore */ }
      }

      const bell = (f, t, g, dur) => {
        tone({ f, t, g, dur: dur || 0.5, type: 'sine', attack: 0.006, send: 0.46 })
        tone({ f: f * 2.01, t, g: g * 0.22, dur: (dur || 0.5) * 0.62, type: 'sine', attack: 0.004, send: 0.5 })
        tone({ f: f * 0.5, t, g: g * 0.3, dur: (dur || 0.5) * 0.9, type: 'sine', attack: 0.012, send: 0.18 })
      }

      function decodeSample(name) {
        if (sampleBufs[name] || sampleLoading[name]) return
        const src = SAMPLE_SRC[name]
        if (!src || src.indexOf('base64,') < 0) return
        const c = ensure(true)
        if (!c) return
        sampleLoading[name] = true
        try {
          const bin = atob(src.slice(src.indexOf(',') + 1))
          const bytes = new Uint8Array(bin.length)
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
          const done = buf => { sampleLoading[name] = false; if (buf) sampleBufs[name] = buf }
          const p = c.decodeAudioData(bytes.buffer)
          if (p && typeof p.then === 'function') p.then(done).catch(() => { sampleLoading[name] = false })
          else c.decodeAudioData(bytes.buffer, done, () => { sampleLoading[name] = false })
        } catch { sampleLoading[name] = false }
      }

      function preloadSamples() {
        decodeSample('boom')
        decodeSample('far')
      }

      function playSample(name, gain, rate, pan, delay) {
        const buf = sampleBufs[name]
        const c = ensure()
        if (!buf || !c) return false
        try {
          const src = c.createBufferSource()
          src.buffer = buf
          if (rate) src.playbackRate.value = rate
          const g = c.createGain()
          g.gain.value = gain == null ? 1 : gain
          src.connect(g)
          let tail = g
          if (c.createStereoPanner && pan != null) {
            const p = c.createStereoPanner()
            p.pan.value = Math.max(-1, Math.min(1, pan))
            g.connect(p)
            tail = p
          }
          tail.connect(master)
          const s = c.createGain()
          s.gain.value = 0.22
          tail.connect(s)
          s.connect(wet || master)
          src.start(c.currentTime + (delay || 0))
          return true
        } catch { return false }
      }

      /* 新春氛围底噪：极轻的夜风 + 远处零星爆竹闷响（独立开关，受总音效开关/音量约束） */
      function makeAmbientBuffer(c) {
        const len = Math.floor(c.sampleRate * 4)
        const buf = c.createBuffer(1, len, c.sampleRate)
        const data = buf.getChannelData(0)
        let last = 0
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1
          last = (last + 0.02 * white) / 1.02
          data[i] = last * 4.2
        }
        return buf
      }

      function scheduleFarThump() {
        if (!ambOn || !enabled || volume <= 0.001 || !ctx || ctx.state !== 'running') return
        try {
          /* 远处爆竹闷响：优先放实录音效（低通 420Hz 的闷响），不压操作音 */
          const played = playSample('far', 0.16 + Math.random() * 0.045, 0.9 + Math.random() * 0.14, Math.random() * 0.5 - 0.25)
          if (played) {
            if (Math.random() < 0.45) {
              playSample('far', 0.105 + Math.random() * 0.025, 0.92 + Math.random() * 0.12, Math.random() * 0.5 - 0.25, 0.3 + Math.random() * 0.18)
            }
            return
          }
          const g = 0.021 + Math.random() * 0.008
          const f = 130 + Math.random() * 34
          tone({ f, to: f * 0.55, dur: 0.42, g, attack: 0.012, type: 'sine', send: 0.45 })
          tone({ f: f * 2.1, to: f * 1.1, t: 0.004, dur: 0.16, g: g * 0.55, attack: 0.008, type: 'triangle', send: 0.3 })
          swish({ from: 760, to: 220, dur: 0.28, g: g * 0.65, q: 0.7 })
          swish({ from: 2400, to: 1100, t: 0.1, dur: 0.07, g: g * 0.3, q: 2.2 })
          if (Math.random() < 0.5) {
            const extra = 1 + Math.floor(Math.random() * 2)
            for (let i = 0; i < extra; i++) {
              const t = 0.24 + i * 0.26 + Math.random() * 0.1
              tone({ f: f * 0.9, to: f * 0.52, t, dur: 0.32, g: g * 0.65, attack: 0.012, type: 'sine', send: 0.45 })
              swish({ from: 700, to: 240, t: t + 0.02, dur: 0.22, g: g * 0.4, q: 0.7 })
            }
          }
        } catch { /* ignore */ }
      }

      function stopAmbientNodes() {
        if (ambTimer) { window.clearTimeout(ambTimer); ambTimer = 0 }
        const src = ambSource
        ambSource = null
        const g = ambWind
        ambWind = null
        if (g && ctx) {
          try {
            const t = ctx.currentTime
            g.gain.cancelScheduledValues(t)
            g.gain.setTargetAtTime(0.0001, t, 0.18)
          } catch { /* ignore */ }
        }
        if (src) {
          window.setTimeout(() => { try { src.stop() } catch { /* ignore */ } }, 900)
        }
      }

      function ambient(on) {
        const want = !!on
        if (want === ambOn) return
        ambOn = want
        if (!want) {
          stopAmbientNodes()
          return
        }
        if (!enabled) return
        const c = ensure(true)
        if (!c) return
        try {
          if (!ambBuf) ambBuf = makeAmbientBuffer(c)
          const src = c.createBufferSource()
          src.buffer = ambBuf
          src.loop = true
          const lp = c.createBiquadFilter()
          lp.type = 'lowpass'
          lp.frequency.value = 360
          lp.Q.value = 0.35
          const g = c.createGain()
          g.gain.value = 0.0001
          src.connect(lp)
          lp.connect(g)
          g.connect(master)
          const t = c.currentTime
          g.gain.linearRampToValueAtTime(0.072, t + 0.9)
          src.start()
          ambSource = src
          ambWind = g
          const tickThump = () => {
            if (!ambOn) return
            scheduleFarThump()
            ambTimer = window.setTimeout(tickThump, 3000 + Math.random() * 3000)
          }
          ambTimer = window.setTimeout(tickThump, 900 + Math.random() * 1200)
        } catch { /* ignore */ }
      }

      const V = {
        open() {
          /* 新春：一缕升空“咻”气声 + 暖金色五声轻铃（短促不抢戏）；顺手解码实录音效 */
          preloadSamples()
          swish({ from: 420, to: 2500, dur: 0.26, g: 0.026, q: 0.95 })
          tone({ f: 196, dur: 0.3, g: 0.04, attack: 0.02, type: 'sine', send: 0.14 })
          bell(N.G5, 0.02, 0.05, 0.3)
          bell(N.D6, 0.085, 0.04, 0.28)
          tone({ f: 146.83, dur: 0.34, g: 0.026, attack: 0.03, type: 'triangle', send: 0.12 })
        },
        seal() {
          /* 新春：选模型/推理强度时「福」字印章落下：软胶印“咚” + 纸面短擦 + 一点金粉亮音 */
          tone({ f: 220, to: 96, dur: 0.14, g: 0.08, attack: 0.005, type: 'sine', send: 0.12 })
          tone({ f: 150, to: 80, t: 0.01, dur: 0.12, g: 0.045, attack: 0.006, type: 'triangle', send: 0.1 })
          swish({ from: 1800, to: 600, dur: 0.09, g: 0.022, q: 0.8 })
          bell(N.A5, 0.06, 0.034, 0.24)
          tone({ f: N.E6, t: 0.085, dur: 0.2, g: 0.011, attack: 0.03, type: 'sine', send: 0.45, pan: 0.06 })
        },
        fwLaunch() {
          /* 新春：烟花弹升空“咻——” */
          const p = 0.94 + Math.random() * 0.14
          swish({ from: 460 * p, to: 2800 * p, dur: 0.26, g: 0.042, q: 1.1 })
          tone({ f: 220 * p, to: 780 * p, dur: 0.24, g: 0.026, attack: 0.04, type: 'sine', send: 0.26 })
          swish({ from: 2800, to: 5400, t: 0.05, dur: 0.15, g: 0.014, q: 1.6 })
        },
        fwBurst() {
          /* 新春：烟花炸开“砰！” —— 实录烟花爆炸声（已裁剪归一化），带随机音高/声像，叠一点极轻碎屑 */
          const p = 0.94 + Math.random() * 0.12
          const pan = Math.random() * 0.36 - 0.18
          const played = playSample('boom', 0.76, p, pan)
          if (played) {
            for (let i = 0; i < 3; i++) {
              swish({ from: 3600 + Math.random() * 1400, to: 2200, t: 0.14 + i * 0.07 + Math.random() * 0.03, dur: 0.055, g: 0.012, q: 2.2 })
            }
            return
          }
          /* 音频尚未解码完时的兜底合成声 */
          tone({ f: 260 * p, to: 88 * p, dur: 0.3, g: 0.15, attack: 0.004, type: 'sine', send: 0.22 })
          tone({ f: 190 * p, to: 62 * p, t: 0.006, dur: 0.42, g: 0.1, attack: 0.006, type: 'triangle', send: 0.18 })
          swish({ from: 1800 * p, to: 260, dur: 0.32, g: 0.09, q: 0.55 })
          for (let i = 0; i < 5; i++) {
            swish({ from: 3600 + Math.random() * 1600, to: 2200, t: 0.08 + i * 0.045 + Math.random() * 0.025, dur: 0.05 + Math.random() * 0.035, g: 0.022, q: 2 })
          }
          tone({ f: 3400 * p, t: 0.1, dur: 0.2, g: 0.008, type: 'sine', send: 0.4, pan: Math.random() * 0.4 - 0.2 })
        },
        close() {
          /* 新春：落烬 —— 余韵下沉 + 两粒余烬轻爆 */
          swish({ from: 1600, to: 380, dur: 0.32, g: 0.05, q: 0.75 })
          tone({ f: N.G5, dur: 0.28, g: 0.075, type: 'sine', send: 0.34 })
          tone({ f: N.D5, t: 0.06, dur: 0.34, g: 0.065, type: 'sine', send: 0.34 })
          tone({ f: 150, dur: 0.34, g: 0.045, attack: 0.025, type: 'sine', send: 0.14 })
          swish({ from: 3600, to: 1900, t: 0.17, dur: 0.06, g: 0.024, q: 2.2 })
          swish({ from: 4200, to: 2000, t: 0.26, dur: 0.05, g: 0.018, q: 2.4 })
        },
        hover() { tone({ f: 1480, to: 1320, dur: 0.04, g: 0.016, type: 'sine', send: 0.12, attack: 0.003 }) },
        type() { tone({ f: 920, to: 880, dur: 0.035, g: 0.024, type: 'sine', send: 0.08, attack: 0.003 }) },
        tick() {
          /* 新春：木鱼“笃”（在中频压实音量，小音箱也能听见） */
          tone({ f: 640, to: 470, dur: 0.085, g: 0.085, type: 'triangle', send: 0.18 })
          tone({ f: 1280, to: 940, dur: 0.045, g: 0.034, type: 'sine', send: 0.16 })
          swish({ from: 2000, to: 800, dur: 0.04, g: 0.03, q: 2.4 })
        },
        tap() {
          tone({ f: 640, to: 500, dur: 0.075, g: 0.065, type: 'triangle', send: 0.16 })
          tone({ f: 1280, dur: 0.035, g: 0.02, type: 'sine', send: 0.1 })
        },
        click() {
          tone({ f: 430, to: 310, dur: 0.13, g: 0.11, type: 'sine', send: 0.22 })
          tone({ f: 860, to: 700, dur: 0.05, g: 0.03, type: 'triangle', send: 0.14 })
        },
        tab() {
          tone({ f: N.D5, dur: 0.18, g: 0.07, type: 'triangle', send: 0.3 })
          tone({ f: N.A5, dur: 0.16, g: 0.035, type: 'sine', send: 0.36 })
        },
        switch() {
          /* 新春：铜钱轻碰（中高频清晰但不刺耳） */
          tone({ f: 1318.51, dur: 0.16, g: 0.05, attack: 0.003, type: 'sine', send: 0.3 })
          tone({ f: 2093, t: 0.008, dur: 0.12, g: 0.036, attack: 0.003, type: 'sine', send: 0.34 })
          tone({ f: 2793.83, t: 0.02, dur: 0.09, g: 0.018, type: 'sine', send: 0.3 })
          swish({ from: 4600, to: 3000, dur: 0.06, g: 0.018, q: 2.6 })
        },
        toggleOn() {
          tone({ f: N.E5, dur: 0.16, g: 0.06, type: 'sine', send: 0.3 })
          tone({ f: N.A5, t: 0.06, dur: 0.22, g: 0.055, type: 'sine', send: 0.36 })
        },
        toggleOff() {
          tone({ f: N.A5, dur: 0.15, g: 0.055, type: 'sine', send: 0.3 })
          tone({ f: N.E5, t: 0.055, dur: 0.22, g: 0.05, type: 'sine', send: 0.34 })
        },
        stage() {
          /* 新春：落定模型 —— 轻木鱼“笃” + 铜钱一碰 */
          tone({ f: 640, to: 470, dur: 0.085, g: 0.085, type: 'triangle', send: 0.18 })
          tone({ f: 1280, to: 940, dur: 0.045, g: 0.034, type: 'sine', send: 0.16 })
          swish({ from: 2000, to: 800, dur: 0.04, g: 0.03, q: 2.4 })
          tone({ f: 1318.51, t: 0.09, dur: 0.17, g: 0.04, attack: 0.003, type: 'sine', send: 0.32 })
          tone({ f: 2093, t: 0.097, dur: 0.13, g: 0.028, attack: 0.003, type: 'sine', send: 0.34 })
        },
        back() {
          tone({ f: N.A5, dur: 0.18, g: 0.05, type: 'sine', send: 0.3 })
          tone({ f: N.E5, t: 0.055, dur: 0.24, g: 0.05, type: 'sine', send: 0.32 })
        },
        select() {
          swish({ from: 900, to: 3200, dur: 0.28, g: 0.018 })
          tone({ f: N.C4, dur: 0.8, g: 0.03, attack: 0.02, send: 0.18 })
          bell(N.E5, 0.0, 0.045, 0.46)
          bell(N.G5, 0.065, 0.042, 0.5)
          bell(N.C6, 0.13, 0.04, 0.6)
          bell(N.E6, 0.2, 0.03, 0.72)
        },
        effort() {
          /* 新春：轻鼓点“咚-哒” + 一缕金铃（鼓体落在 160~220Hz，保证小音箱有量感） */
          tone({ f: 210, to: 105, dur: 0.2, g: 0.1, attack: 0.005, type: 'sine', send: 0.16 })
          tone({ f: 120, to: 65, dur: 0.22, g: 0.06, attack: 0.006, type: 'triangle', send: 0.12 })
          swish({ from: 900, to: 300, dur: 0.09, g: 0.04, q: 0.8 })
          tone({ f: 260, to: 140, t: 0.11, dur: 0.16, g: 0.065, attack: 0.005, type: 'triangle', send: 0.14 })
          bell(N.A5, 0.03, 0.05, 0.3)
          bell(N.E6, 0.09, 0.036, 0.34)
        },
        favorite() {
          tone({ f: N.C6, dur: 0.16, g: 0.05, type: 'sine', send: 0.4 })
          tone({ f: N.E6, t: 0.05, dur: 0.18, g: 0.045, type: 'sine', send: 0.42 })
          tone({ f: N.G6, t: 0.1, dur: 0.24, g: 0.04, type: 'sine', send: 0.46 })
        },
        unfavorite() {
          tone({ f: N.E6, dur: 0.15, g: 0.04, type: 'sine', send: 0.32 })
          tone({ f: N.C6, t: 0.05, dur: 0.2, g: 0.045, type: 'sine', send: 0.32 })
        },
        menu() {
          tone({ f: 620, to: 460, dur: 0.08, g: 0.06, type: 'sine', send: 0.18 })
        },
        copy() {
          tone({ f: N.C6, dur: 0.1, g: 0.05, type: 'sine', send: 0.28 })
          tone({ f: N.G6, t: 0.055, dur: 0.14, g: 0.045, type: 'sine', send: 0.32 })
        },
        teamOn() {
          swish({ from: 700, to: 2600, dur: 0.3, g: 0.035 })
          bell(N.C5, 0.0, 0.07, 0.55)
          bell(N.E5, 0.05, 0.068, 0.55)
          bell(N.G5, 0.1, 0.065, 0.6)
          bell(N.C6, 0.16, 0.06, 0.72)
        },
        teamOff() {
          bell(N.G5, 0.0, 0.06, 0.42)
          bell(N.E5, 0.06, 0.058, 0.44)
          bell(N.C5, 0.12, 0.06, 0.52)
          swish({ from: 1400, to: 480, dur: 0.24, g: 0.026 })
        },
        toast() {
          bell(N.G5, 0.0, 0.05, 0.34)
          bell(N.C6, 0.075, 0.05, 0.42)
        },
        error() {
          tone({ f: N.G4, dur: 0.2, g: 0.075, type: 'triangle', send: 0.2 })
          tone({ f: N.E4, t: 0.11, dur: 0.28, g: 0.07, type: 'triangle', send: 0.2 })
        },
        settings() {
          swish({ from: 800, to: 2400, dur: 0.24, g: 0.032 })
          bell(N.A5, 0.02, 0.055, 0.4)
          bell(N.C6, 0.08, 0.045, 0.44)
        },
        probe() {
          tone({ f: N.C5, dur: 0.1, g: 0.045, type: 'sine', send: 0.34 })
          tone({ f: N.E5, t: 0.07, dur: 0.1, g: 0.04, type: 'sine', send: 0.36 })
          tone({ f: N.G5, t: 0.14, dur: 0.16, g: 0.036, type: 'sine', send: 0.4 })
        },
        hide() {
          tone({ f: 640, to: 300, dur: 0.2, g: 0.065, type: 'sine', send: 0.24 })
        },
        slider() {
          tone({ f: 1040, dur: 0.035, g: 0.032, type: 'sine', send: 0.12, attack: 0.003 })
        },
      }

      /* 默认主题（浅色/深色/自动）：淡雅简约的一版纯音色，层数更少、音量更轻、不用节庆钟铃 */
      const V_PLAIN = {
        open() {
          /* 淡雅开场：一口轻气 + D4/A4 温暖木质轻拨（无滑音、无钟铃琶音），极轻高八度泛音收尾 */
          swish({ from: 1500, to: 600, dur: 0.12, g: 0.02, q: 0.8 })
          tone({ f: 293.66, dur: 0.38, g: 0.055, attack: 0.012, type: 'sine', send: 0.24 })
          tone({ f: 440, t: 0.012, dur: 0.34, g: 0.056, attack: 0.01, type: 'sine', send: 0.3, pan: -0.08 })
          tone({ f: 587.33, t: 0.065, dur: 0.3, g: 0.028, attack: 0.02, type: 'sine', send: 0.36, pan: 0.1 })
          tone({ f: 1174.66, t: 0.08, dur: 0.22, g: 0.011, attack: 0.03, type: 'sine', send: 0.42, pan: 0.12 })
        },
        close() {
          swish({ from: 1500, to: 520, dur: 0.16, g: 0.016, q: 0.8 })
          tone({ f: 493.88, to: 329.63, dur: 0.2, g: 0.028, attack: 0.02, type: 'sine', send: 0.24 })
          tone({ f: 392, t: 0.035, dur: 0.2, g: 0.02, attack: 0.03, type: 'sine', send: 0.24 })
        },
        hover() { tone({ f: 1320, to: 1240, dur: 0.035, g: 0.011, type: 'sine', send: 0.1, attack: 0.003 }) },
        type() { tone({ f: 760, to: 730, dur: 0.03, g: 0.017, type: 'sine', send: 0.06, attack: 0.003 }) },
        tick() { tone({ f: 760, dur: 0.03, g: 0.02, type: 'sine', send: 0.08, attack: 0.003 }) },
        tap() {
          tone({ f: 540, to: 450, dur: 0.07, g: 0.042, type: 'triangle', send: 0.12 })
          tone({ f: 1080, dur: 0.03, g: 0.011, type: 'sine', send: 0.08 })
        },
        click() {
          tone({ f: 380, to: 300, dur: 0.09, g: 0.055, type: 'sine', send: 0.14 })
        },
        tab() {
          tone({ f: 440, dur: 0.14, g: 0.04, type: 'sine', send: 0.24 })
          tone({ f: 659.25, t: 0.03, dur: 0.16, g: 0.02, type: 'sine', send: 0.28 })
        },
        switch() {
          tone({ f: 587.33, dur: 0.12, g: 0.036, type: 'sine', send: 0.22 })
          tone({ f: 783.99, t: 0.035, dur: 0.15, g: 0.028, type: 'sine', send: 0.26 })
        },
        toggleOn() {
          tone({ f: 523.25, dur: 0.13, g: 0.04, type: 'sine', send: 0.22 })
          tone({ f: 783.99, t: 0.045, dur: 0.18, g: 0.034, type: 'sine', send: 0.28 })
        },
        toggleOff() {
          tone({ f: 783.99, dur: 0.12, g: 0.034, type: 'sine', send: 0.22 })
          tone({ f: 523.25, t: 0.04, dur: 0.18, g: 0.03, type: 'sine', send: 0.24 })
        },
        stage() {
          swish({ from: 600, to: 1600, dur: 0.16, g: 0.016, q: 0.9 })
          tone({ f: 440, dur: 0.24, g: 0.034, type: 'sine', send: 0.3 })
          tone({ f: 659.25, t: 0.05, dur: 0.26, g: 0.024, type: 'sine', send: 0.34 })
        },
        back() {
          tone({ f: 659.25, dur: 0.14, g: 0.03, type: 'sine', send: 0.24 })
          tone({ f: 440, t: 0.04, dur: 0.2, g: 0.028, type: 'sine', send: 0.26 })
        },
        select() {
          swish({ from: 900, to: 2200, dur: 0.2, g: 0.016, q: 0.9 })
          tone({ f: 392, dur: 0.4, g: 0.034, attack: 0.02, type: 'sine', send: 0.18 })
          tone({ f: 587.33, t: 0.025, dur: 0.34, g: 0.026, attack: 0.02, type: 'sine', send: 0.3 })
          tone({ f: 783.99, t: 0.065, dur: 0.28, g: 0.016, attack: 0.03, type: 'sine', send: 0.36 })
        },
        effort() {
          tone({ f: 466.16, to: 587.33, dur: 0.1, g: 0.038, type: 'triangle', send: 0.18 })
          tone({ f: 783.99, t: 0.04, dur: 0.12, g: 0.016, type: 'sine', send: 0.26 })
        },
        favorite() {
          tone({ f: 783.99, dur: 0.12, g: 0.032, type: 'sine', send: 0.28 })
          tone({ f: 1046.5, t: 0.045, dur: 0.16, g: 0.026, type: 'sine', send: 0.32 })
        },
        unfavorite() {
          tone({ f: 1046.5, dur: 0.12, g: 0.026, type: 'sine', send: 0.26 })
          tone({ f: 783.99, t: 0.04, dur: 0.16, g: 0.028, type: 'sine', send: 0.28 })
        },
        menu() { tone({ f: 560, to: 460, dur: 0.07, g: 0.04, type: 'sine', send: 0.14 }) },
        copy() {
          tone({ f: 880, dur: 0.09, g: 0.032, type: 'sine', send: 0.24 })
          tone({ f: 1174.66, t: 0.04, dur: 0.13, g: 0.026, type: 'sine', send: 0.28 })
        },
        teamOn() {
          tone({ f: 392, dur: 0.2, g: 0.038, type: 'sine', send: 0.26 })
          tone({ f: 587.33, t: 0.055, dur: 0.24, g: 0.032, type: 'sine', send: 0.3 })
          tone({ f: 783.99, t: 0.11, dur: 0.26, g: 0.02, type: 'sine', send: 0.34 })
        },
        teamOff() {
          tone({ f: 783.99, dur: 0.16, g: 0.026, type: 'sine', send: 0.26 })
          tone({ f: 587.33, t: 0.05, dur: 0.2, g: 0.032, type: 'sine', send: 0.28 })
          tone({ f: 392, t: 0.1, dur: 0.22, g: 0.03, type: 'sine', send: 0.24 })
        },
        toast() {
          tone({ f: 659.25, dur: 0.12, g: 0.03, type: 'sine', send: 0.26 })
          tone({ f: 783.99, t: 0.05, dur: 0.16, g: 0.024, type: 'sine', send: 0.3 })
        },
        error() {
          tone({ f: 349.23, dur: 0.16, g: 0.042, type: 'triangle', send: 0.16 })
          tone({ f: 293.66, t: 0.09, dur: 0.2, g: 0.036, type: 'triangle', send: 0.16 })
        },
        settings() {
          swish({ from: 700, to: 1800, dur: 0.16, g: 0.015, q: 0.9 })
          tone({ f: 659.25, dur: 0.16, g: 0.03, type: 'sine', send: 0.26 })
          tone({ f: 880, t: 0.05, dur: 0.18, g: 0.02, type: 'sine', send: 0.3 })
        },
        probe() {
          tone({ f: 440, dur: 0.08, g: 0.026, type: 'sine', send: 0.24 })
          tone({ f: 587.33, t: 0.055, dur: 0.1, g: 0.022, type: 'sine', send: 0.26 })
        },
        hide() { tone({ f: 600, to: 330, dur: 0.16, g: 0.04, type: 'sine', send: 0.2 }) },
        slider() { tone({ f: 988, dur: 0.03, g: 0.02, type: 'sine', send: 0.08, attack: 0.003 }) },
      }

      function play(name, opt) {
        try {
          if (!enabled || volume <= 0.001) return
          const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()
          const gap = (opt && opt.gap != null) ? opt.gap : 26
          if (now - lastAt < 14) return
          if (lastBy[name] && now - lastBy[name] < Math.max(gap, 26)) return
          const pack = themeName === 'festival' ? V : V_PLAIN
          const fn = pack[name] || pack.tap
          const c = ensure()
          if (!c) return
          lastAt = now
          lastBy[name] = now
          fn()
        } catch { /* ignore */ }
      }

      function configure(on, vol, theme) {
        enabled = on !== false
        const v = typeof vol === 'number' && Number.isFinite(vol) ? Math.max(0, Math.min(1, vol)) : 0.6
        volume = v
        themeName = theme === 'festival' ? 'festival' : 'plain'
        if (ctx && enabled && themeName === 'festival') preloadSamples()
        if (!enabled) {
          ambOn = false
          stopAmbientNodes()
        }
        if (master && ctx) {
          try { master.gain.setTargetAtTime(1.05 * volume, ctx.currentTime, 0.02) } catch { master.gain.value = 1.05 * volume }
        }
      }

      return { play, configure, ambient }
    })()