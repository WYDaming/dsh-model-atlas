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