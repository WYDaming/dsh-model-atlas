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
            SoundKit.play('error')
          } else {
            SoundKit.play(enabled ? 'teamOn' : 'teamOff')
          }
        } catch (error) {
          onError(`团队协作切换失败：${error instanceof Error ? error.message : String(error)}`)
          SoundKit.play('error')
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
        onContextMenu: (event) => openRowMenu(event, entry),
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
          title: '更多（右键模型行也可打开）',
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

      /* 界面音效：跟随设置里的开关、音量与主题音效包（新春 = 节庆专属，其余 = 淡雅简约） */
      useEffect(() => {
        SoundKit.configure(settings.soundOn !== false, settings.soundVolume == null ? 0.6 : settings.soundVolume, settings.theme)
      }, [settings.soundOn, settings.soundVolume, settings.theme])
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
      const [festEggOn, setFestEggOn] = useState(false)

      /* 动效统一由插件内「动画」设置控制，不跟随系统 prefers-reduced-motion（避免 Windows 关闭动画效果后新春动效整体消失） */
      const animOn = settings.animation !== 'off'
      const fxExit = animOn && settings.fxExit !== false
      const fxOrigin = animOn && settings.fxOrigin !== false
      const fxSlide = animOn && settings.fxSlide !== false
      const fxStagger = animOn && settings.fxStagger !== false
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
      const stageSoundTimerRef = useRef(0)
      const effortBusyRef = useRef(false)
      const actionsRef = useRef({})
      const lastPanelRef = useRef(null)
      const lastRowMenuNodeRef = useRef(null)
      const lastToastRef = useRef('')
      const glintRafRef = useRef(0)
      const glintRef = useRef(null)
      const glintPosRef = useRef({ x: 170, y: 90 })
      const fxNodesRef = useRef(null)
      if (!fxNodesRef.current) fxNodesRef.current = new Set()
      const fireworksRef = useRef(null)
      const rainRef = useRef(null)
      const festEggRef = useRef(false)
      const festEggTimerRef = useRef(0)
      const festEggSeqRef = useRef(0)
      const soundCloseRef = useRef(0)
      const favoritesRef = useRef(favorites)
      favoritesRef.current = favorites

      const showToast = useCallback((message) => {
        SoundKit.play('toast')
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
        if (Date.now() - soundCloseRef.current > 280) SoundKit.play('close')
        cancelRunningJob()
        window.clearTimeout(stageSoundTimerRef.current)
        stageSoundTimerRef.current = 0
        window.clearTimeout(toastTimerRef.current)
        setToast('')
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
        SoundKit.play('open')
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
        const had = favoritesRef.current.includes(key)
        SoundKit.play(had ? 'unfavorite' : 'favorite')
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

      /* --- 新春主题的瞬时装饰：点击小火花 + 选模型盖小印章（直接挂 DOM，零 React 重渲染） --- */

      const spawnFestNode = useCallback((className, text, ms) => {
        if (settings.theme !== 'festival' || !animOn) return null
        const el = panelRef.current
        if (!el || !openRef.current) return null
        const node = document.createElement('span')
        node.className = className
        node.setAttribute('aria-hidden', 'true')
        if (text) node.textContent = text
        el.appendChild(node)
        fxNodesRef.current.add(node)
        window.setTimeout(() => {
          fxNodesRef.current.delete(node)
          if (node.parentNode) node.parentNode.removeChild(node)
        }, ms)
        return node
      }, [settings.theme, animOn])

      const fireSpark = useCallback((event) => {
        if (settings.theme !== 'festival' || !animOn || !fxMicro) return
        const el = panelRef.current
        if (!el || !event || typeof event.clientX !== 'number') return
        const rect = el.getBoundingClientRect()
        const x = event.clientX - rect.left
        const y = event.clientY - rect.top
        if (x < 0 || y < 0 || x > rect.width || y > rect.height) return
        const node = spawnFestNode('ma-fest-spark', '', 540)
        if (node) { node.style.left = x.toFixed(1) + 'px'; node.style.top = y.toFixed(1) + 'px' }
      }, [settings.theme, animOn, fxMicro, spawnFestNode])

      const fireSeal = useCallback(() => {
        const node = spawnFestNode('ma-fest-seal', '福', 620)
        if (node) SoundKit.play('seal')
      }, [spawnFestNode])

      useEffect(() => () => {
        for (const node of fxNodesRef.current) {
          if (node.parentNode) node.parentNode.removeChild(node)
        }
        fxNodesRef.current.clear()
      }, [])

      useEffect(() => {
        if (settings.theme === 'festival') return
        for (const node of fxNodesRef.current) {
          if (node.parentNode) node.parentNode.removeChild(node)
        }
        fxNodesRef.current.clear()
      }, [settings.theme])

      /* 每次打开面板：从底部升空 1~4 发烟花弹，飞到随机位置后由内向外真实爆开（最小比旧烟花小两圈 268px，最大大三圈 568px） */
      useEffect(() => {
        if (!open || !panelMounted || settings.theme !== 'festival' || !animOn) return undefined
        const host = fireworksRef.current
        const panel = panelRef.current
        if (!host || !panel) return undefined
        let canvas = host.querySelector('canvas')
        if (!canvas) {
          canvas = document.createElement('canvas')
          canvas.className = 'ma-fest-fw-canvas'
          canvas.setAttribute('aria-hidden', 'true')
          host.appendChild(canvas)
        }
        const pw = panel.clientWidth || 640
        const ph = panel.clientHeight || 520
        return startFestivalFireworks(canvas, pw, ph)
      }, [open, panelMounted, settings.theme, animOn])

      /* 新春徽章彩蛋：点顶部「新春」徽章 → 徽章弹跳 + 徽章烟花 + 面板内红包雨 / 金元宝 + 《恭喜发财》副歌 22.5s
         再点停止；关面板 / 切走主题 / 关音效 / 结束自动收尾；界面音效关闭时只播视觉彩蛋 */
      const stopFestEgg = useCallback(() => {
        festEggSeqRef.current += 1
        window.clearTimeout(festEggTimerRef.current)
        festEggTimerRef.current = 0
        SoundKit.musicStop()
        if (festEggRef.current) {
          festEggRef.current = false
          setFestEggOn(false)
        }
      }, [])

      const toggleFestEgg = useCallback(() => {
        if (festEggRef.current) {
          stopFestEgg()
          return
        }
        const seq = ++festEggSeqRef.current
        const startedAt = Date.now()
        festEggRef.current = true
        setFestEggOn(true)
        const finish = () => {
          if (festEggSeqRef.current !== seq) return
          /* 播放失败 / 被自动播放策略拦截时，视觉红包雨仍走满全程，交给下方兜底定时器收尾 */
          if (Date.now() - startedAt < 18000) return
          window.clearTimeout(festEggTimerRef.current)
          festEggTimerRef.current = 0
          festEggRef.current = false
          setFestEggOn(false)
        }
        SoundKit.musicStart(finish)
        window.clearTimeout(festEggTimerRef.current)
        festEggTimerRef.current = window.setTimeout(() => {
          if (festEggSeqRef.current !== seq) return
          window.clearTimeout(festEggTimerRef.current)
          festEggTimerRef.current = 0
          festEggRef.current = false
          setFestEggOn(false)
          SoundKit.musicStop()
        }, 22500)
      }, [stopFestEgg])

      useEffect(() => () => {
        festEggSeqRef.current += 1
        window.clearTimeout(festEggTimerRef.current)
        SoundKit.musicStop()
      }, [])

      useEffect(() => {
        if (festEggRef.current && (!open || settings.theme !== 'festival' || !animOn)) stopFestEgg()
      }, [open, settings.theme, animOn, stopFestEgg])

      useEffect(() => {
        if (settings.soundOn === false && festEggRef.current) stopFestEgg()
      }, [settings.soundOn, stopFestEgg])

      /* 彩蛋红包雨 / 金元宝：只在面板内部下，Canvas 2D 逐帧清屏重绘，指针穿透不挡任何操作 */
      useEffect(() => {
        if (!festEggOn || !open || !panelMounted || settings.theme !== 'festival' || !animOn) return undefined
        const host = rainRef.current
        const panel = panelRef.current
        if (!host || !panel) return undefined
        let canvas = host.querySelector('canvas')
        if (!canvas) {
          canvas = document.createElement('canvas')
          canvas.className = 'ma-fest-rain-canvas'
          canvas.setAttribute('aria-hidden', 'true')
          host.appendChild(canvas)
        }
        const pw = panel.clientWidth || 640
        const ph = panel.clientHeight || 520
        return startFestivalEgg(canvas, pw, ph, { durationMs: 22500 })
      }, [festEggOn, open, panelMounted, settings.theme, animOn])

      /* 新春氛围底噪：面板展开期间持续的极轻夜风 + 远处零星爆竹，关面板/关音效/关底噪/非新春主题/彩蛋播放中即停 */
      useEffect(() => {
        const on = !!open && panelMounted && settings.theme === 'festival' && settings.soundOn !== false && settings.festivalAmbient !== false && !festEggOn
        SoundKit.ambient(on)
        return () => SoundKit.ambient(false)
      }, [open, panelMounted, settings.theme, settings.soundOn, settings.festivalAmbient, festEggOn])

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
        /* 新春主题里「福」字印章先响，木鱼+铜钱晚 95ms 落定，避免与印章同时被防抖吞掉 */
        window.clearTimeout(stageSoundTimerRef.current)
        if (settings.theme === 'festival') {
          stageSoundTimerRef.current = window.setTimeout(() => {
            stageSoundTimerRef.current = 0
            SoundKit.play('stage', { gap: 0 })
          }, 95)
        } else {
          SoundKit.play('stage')
        }
      }, [effortChoicesOf, recommendedEffortFor, settings.theme])

      const cancelStage = useCallback(() => {
        SoundKit.play('back')
        setPendingChoice(null)
        setStageIndex(0)
        window.setTimeout(() => focusSearch(), 0)
      }, [focusSearch])

      const confirmStage = useCallback(async (effortId) => {
        const pending = pendingChoice
        if (!pending || busyKey || effortBusyRef.current) return
        const ok = await commitSelection(pending.entry, effortId)
        if (!ok) return
        soundCloseRef.current = Date.now()
        SoundKit.play('select')
        if (settings.closeOnSelect) closeMenu()
        else cancelStage()
      }, [pendingChoice, busyKey, commitSelection, settings.closeOnSelect, closeMenu, cancelStage])

      const choose = useCallback(async (entry) => {
        if (!entry || busyKey || effortBusyRef.current) return
        setRowMenu(null)
        setProviderMenuOpen(false)
        fireSeal()
        const r = entry.model.reasoning
        const count = r && Array.isArray(r.efforts) ? r.efforts.length : 0
        const wait = settings.askEffort && (count >= 2 || (count === 1 && settings.confirmSingleEffort))
        if (wait) {
          enterStage(entry)
          return
        }
        const ok = await commitSelection(entry)
        if (ok) {
          soundCloseRef.current = Date.now()
          SoundKit.play('select')
          if (settings.closeOnSelect) closeMenu()
        }
      }, [busyKey, settings.askEffort, settings.confirmSingleEffort, settings.closeOnSelect, enterStage, commitSelection, closeMenu, fireSeal])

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
          SoundKit.play('effort')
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
          const payload = { app: 'dsh-model-atlas', version: 2, exportedAt: new Date().toISOString(), settings, favorites, recent, hidden, overrides, effortMap, effortPref }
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
      }, [settings, favorites, recent, hidden, overrides, effortMap, effortPref, showToast])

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
              if (parsed.effortMap && typeof parsed.effortMap === 'object' && !Array.isArray(parsed.effortMap)) {
                const value = {}
                for (const [k, v] of Object.entries(parsed.effortMap)) {
                  if (typeof k !== 'string' || !v || typeof v !== 'object' || Array.isArray(v)) continue
                  if (v.id === undefined || v.id === null || v.id === '') continue
                  value[k] = { id: v.id, bucket: typeof v.bucket === 'string' ? v.bucket : '' }
                }
                setEffortMap(value)
                writeJsonStorage(EFFORT_MAP_KEY, value)
              }
              if (parsed.effortPref && typeof parsed.effortPref === 'object' && !Array.isArray(parsed.effortPref)) {
                const p = parsed.effortPref
                const value = p.id === undefined || p.id === null || p.id === ''
                  ? { id: '', bucket: '', label: '' }
                  : { id: p.id, bucket: typeof p.bucket === 'string' ? p.bucket : '', label: typeof p.label === 'string' ? p.label : '' }
                setEffortPref(value)
                writeJsonStorage(EFFORT_PREF_KEY, value)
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
        window.clearTimeout(stageSoundTimerRef.current)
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

      // Focus the stage card when entering the shrink stage.
      const stageKey = pendingChoice ? pendingChoice.key : ''
      useLayoutEffect(() => {
        if (stageKey) {
          const el = panelRef.current
          if (el && typeof el.focus === 'function') {
            try { el.focus({ preventScroll: true }) } catch { el.focus() }
          }
        }
      }, [stageKey, view])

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
            SoundKit.play('tick', { gap: 40 })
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
        if (event.key === '/' && !rowMenu && !providerMenuOpen) {
          const t = event.target
          const tag = t && t.tagName
          const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)
          if (!typing) {
            event.preventDefault()
            focusSearch()
            return
          }
        }
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          if (!flatEntries.length) return
          event.preventDefault()
          const step = event.key === 'ArrowDown' ? 1 : -1
          setKbIndex(prev => (prev + step + flatEntries.length) % flatEntries.length)
          SoundKit.play('tick', { gap: 40 })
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

      const handlePanelClickSound = useCallback((event) => {
        const t = event.target
        if (!t || typeof t.closest !== 'function') return
        if (t.closest('.ma-row-star, .ma-team-orb, .ma-effort')) return
        if (t.closest('.ma-row') && !t.closest('.ma-row-more')) return
        if (t.closest('.ma-row-more')) { SoundKit.play('menu'); return }
        const sw = t.closest('.ma-switch')
        if (sw) { SoundKit.play(sw.getAttribute('aria-checked') === 'true' ? 'toggleOff' : 'toggleOn'); return }
        const seg = t.closest('.ma-seg-btn, .ma-fest-pick')
        if (seg) { SoundKit.play(seg.classList.contains('is-active') ? 'tap' : 'switch'); return }
        const tab = t.closest('.ma-tab')
        if (tab) { if (!tab.classList.contains('is-active')) SoundKit.play('tab'); return }
        const btn = t.closest('button, [role="menuitemradio"], [role="menuitem"]')
        if (!btn || btn.disabled) return
        const label = btn.getAttribute('aria-label') || ''
        if (btn.classList.contains('ma-probe-btn')) { SoundKit.play('probe'); return }
        if (btn.classList.contains('ma-stage-back')) { SoundKit.play('back'); return }
        if (btn.classList.contains('ma-icon-btn')) {
          if (label === '设置' || label === '打开设置') { SoundKit.play('settings'); return }
          if (/返回/.test(label)) { SoundKit.play('back'); return }
          if (/清空/.test(label)) { SoundKit.play('back'); return }
          SoundKit.play('tap'); return
        }
        if (btn.classList.contains('ma-search-clear')) { SoundKit.play('back'); return }
        if (btn.classList.contains('ma-chip-btn')) { SoundKit.play('switch'); return }
        if (btn.closest('.ma-team-pop, .ma-rowmenu, .ma-source-pop')) { SoundKit.play('menu'); return }
        SoundKit.play('tap')
      }, [])

      const handlePanelHoverSound = useCallback((event) => {
        const t = event.target
        if (!t || typeof t.closest !== 'function') return
        const hot = t.closest('.ma-row, .ma-tab, .ma-seg-btn, .ma-fest-pick, .ma-effort, .ma-chip-btn, .ma-icon-btn, .ma-btn')
        if (!hot) return
        if (event.relatedTarget && hot.contains(event.relatedTarget)) return
        SoundKit.play('hover', { gap: 70 })
      }, [])

      useEffect(() => {
        if (error) SoundKit.play('error')
      }, [error])

      const handlePanelMouseDown = (event) => {
        const target = event.target
        if (providerMenuOpen && !(target && target.closest && target.closest('.ma-provider-wrap'))) setProviderMenuOpen(false)
        if (rowMenu && target && typeof target.closest === 'function'
          && !target.closest('.ma-rowmenu') && !target.closest('.ma-row-more')) {
          setRowMenu(null)
        }
      }

      const handleProbeClick = () => {
        if (probeRunning) return
        if (probeUnknownTargets.length > 0) startProbe(probeUnknownTargets)
        else if (visibleEntries.length > 0) startProbe(visibleEntries)
      }

      const openRowMenu = useCallback((event, entry) => {
        event.preventDefault()
        event.stopPropagation()
        const r = event.currentTarget.getBoundingClientRect()
        const menuWidth = 184
        const menuHeight = settings.showProbe ? 212 : 172
        const vw = window.innerWidth
        const vh = window.innerHeight
        const atPoint = event.type === 'contextmenu' && typeof event.clientX === 'number' && (event.clientX || event.clientY)
        const left = atPoint
          ? Math.max(8, Math.min(event.clientX, vw - menuWidth - 8))
          : Math.max(8, Math.min(r.right - menuWidth, vw - menuWidth - 8))
        let top = atPoint
          ? Math.max(8, Math.min(event.clientY, vh - menuHeight - 8))
          : r.bottom + 4
        if (!atPoint && top + menuHeight > vh - 8) top = Math.max(8, r.top - menuHeight - 4)
        const ox = atPoint ? Math.round(event.clientX - left) : Math.max(10, Math.min(menuWidth - 10, r.left + r.width / 2 - left))
        const oy = atPoint ? Math.round(event.clientY - top) : (top >= r.bottom ? 0 : menuHeight)
        const next = { key: entry.key, left, top, screen: 'main', origin: `${Math.round(ox)}px ${oy}px` }
        /* 函数式更新 + 只依赖 showProbe：菜单开合不再让整张模型列表重渲染 */
        setRowMenu(prev => (prev && prev.key === entry.key ? null : next))
      }, [settings.showProbe])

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
                onChange: e => { setQuery(e.target.value); SoundKit.play('type', { gap: 32 }) },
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
                    return h('button', {
                      key: level.id,
                      type: 'button',
                      className: 'ma-effort' + (active ? ' is-active' : ''),
                      'aria-pressed': String(level.id) === String(effectiveEffort),
                      'data-ma-slide': String(level.id) === String(effortPending || effectiveEffort) ? '1' : undefined,
                      disabled: locked || !!busyKey || !!effortPending,
                      onClick: () => applyEffort(level.id),
                    }, level.name)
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
      const festivalTheme = settings.theme === 'festival'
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
            'data-ma-egg': festEggOn ? '1' : undefined,
            'data-ma-fx-micro': fxMicro ? undefined : '0',
            'data-ma-fx-stagger': fxStagger ? undefined : '0',
            'aria-hidden': panelIsClosing ? 'true' : undefined,
            style: panelInline,
            tabIndex: -1,
            role: 'dialog',
            'aria-label': panelSnap.label,
            onMouseDown: handlePanelMouseDown,
            onClickCapture: handlePanelClickSound,
            onPointerOver: handlePanelHoverSound,
            onPointerDown: fireSpark,
            onMouseMove: handlePanelGlint,
          },
            settings.glass !== 'off' && fxGlint ? h('span', { className: 'ma-glint', ref: glintRef, 'aria-hidden': true }) : null,
            festivalTheme ? h(React.Fragment, null,
              h('span', { className: 'ma-fest-gold', 'aria-hidden': true }),
              h('span', { className: 'ma-fest-fireworks', ref: fireworksRef, 'aria-hidden': true },
                h('canvas', { className: 'ma-fest-fw-canvas', 'aria-hidden': true })),
              h('span', { className: 'ma-fest-rain', ref: rainRef, 'aria-hidden': true },
                h('canvas', { className: 'ma-fest-rain-canvas', 'aria-hidden': true })),
              h('span', { className: 'ma-fest-frame', 'aria-hidden': true },
                h('i', { className: 'ma-fest-corner is-tl' }),
                h('i', { className: 'ma-fest-corner is-tr' }),
                h('i', { className: 'ma-fest-corner is-br' }),
                h('i', { className: 'ma-fest-corner is-bl' })),
              h('button', {
                type: 'button',
                className: 'ma-fest-badge',
                'aria-label': festEggOn ? '停止恭喜发财彩蛋' : '播放恭喜发财彩蛋',
                'aria-pressed': festEggOn ? 'true' : 'false',
                title: festEggOn ? '再点一下停止' : '点一下，恭喜发财',
                onClick: toggleFestEgg,
              }, '新春'),
            ) : null,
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
    /* ---------- 新春开场烟花：底部升空 → 由内向外真实爆开（Canvas 2D 粒子，逐帧清屏重绘，不留印痕） ---------- */

    function startFestivalFireworks(canvas, W, H) {
      const ctx = canvas.getContext('2d')
      if (!ctx || W < 10 || H < 10) return () => {}
      const dpr = Math.min(window.devicePixelRatio || 1, 1.15)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const makeGlow = (r, g, b) => {
        const c = document.createElement('canvas')
        c.width = c.height = 48
        const g2 = c.getContext('2d')
        const grad = g2.createRadialGradient(24, 24, 0, 24, 24, 24)
        grad.addColorStop(0, 'rgba(255,255,255,.92)')
        grad.addColorStop(0.2, 'rgba(' + r + ',' + g + ',' + b + ',.78)')
        grad.addColorStop(0.55, 'rgba(' + r + ',' + g + ',' + b + ',.24)')
        grad.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)')
        g2.fillStyle = grad
        g2.fillRect(0, 0, 48, 48)
        return c
      }
      const glowWarm = makeGlow(255, 196, 112)
      const glowWhite = makeGlow(255, 242, 220)

      const rand = Math.random
      const rr = (a, b) => a + rand() * (b - a)
      const TAU = Math.PI * 2
      const pick = arr => arr[Math.floor(rand() * arr.length)]
      const C = {
        gold: '255,208,138', gold2: '255,182,102', gold3: '255,224,168',
        copper: '255,150,74', copper2: '255,170,96', white: '255,247,236', core: '255,244,226',
      }
      const COLOR_PAL = ['255,213,120', '255,150,182', '198,156,252', '128,235,216', '255,166,96']

      const rockets = []
      const parts = []
      const flashes = []
      const budget = 1900

      /* 随机 1~4 发；尺寸 268~568px（直径）；先从面板底部升到随机高点 */
      const count = 1 + Math.floor(rand() * 4)
      const bag = ['A', 'B', 'C', 'D']
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1))
        const t = bag[i]; bag[i] = bag[j]; bag[j] = t
      }
      for (let i = 0; i < count; i++) {
        const size = rr(268, 568)
        const apexX = W * rr(0.18, 0.82)
        const apexY = H * rr(0.2, 0.54)
        const x0 = Math.max(W * 0.08, Math.min(W * 0.92, apexX + rr(-W * 0.16, W * 0.16)))
        rockets.push({
          x0, y0: H + 6, x: x0, y: H + 6, tvx: 0, tvy: 0,
          apexX, apexY, size, variant: bag[i % bag.length],
          wait: i * 95 + rr(0, 130), dur: rr(520, 700), t: 0, done: false,
          wob: rr(3, 10), seed: rr(0, 10),
        })
      }

      const addPart = (o) => {
        if (parts.length >= budget) return
        parts.push(Object.assign({
          x: 0, y: 0, vx: 0, vy: 0, age: 0, max: 700, drag: 2.2, grav: 180,
          kind: 'needle', width: 1.0, alpha: 0.55, rgb: C.white, coreRgb: null, fuzz: false,
          spr: null, size: 1.0, trail: 0.07, twinkle: false, seed: rr(0, 6),
        }, o))
      }

      const explode = (r) => {
        const cx = r.x, cy = r.y
        const Rr = r.size / 2
        const k = Math.max(0.72, Math.min(1.28, Rr / 190))
        flashes.push({ x: cx, y: cy, t: 0, dur: 220, r0: Rr * 0.03, r1: Rr * 0.34, alpha: 0.72 })

        const streak = (ang, dist, drag, grav, maxMs, width, rgb, coreRgb, fuzz, alpha) => {
          const v = Rr * drag * dist
          addPart({ kind: 'streak', x: cx, y: cy, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, drag, grav, max: rr(maxMs[0], maxMs[1]), width: width * k, rgb, coreRgb: coreRgb || C.core, fuzz, alpha: alpha == null ? 0.8 : alpha, trail: rr(0.17, 0.23), twinkle: true })
        }
        const needle = (ang, dist, drag, grav, maxMs, width, rgb, alpha) => {
          const v = Rr * drag * dist
          addPart({ kind: 'needle', x: cx, y: cy, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, drag, grav, max: rr(maxMs[0], maxMs[1]), width: width * k, rgb, alpha, trail: rr(0.065, 0.095) })
        }
        const spark = (ang, dist, drag, grav, maxMs, size, warm, rgb, twinkle) => {
          const v = Rr * drag * dist
          addPart({ kind: 'spark', x: cx, y: cy, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, drag, grav, max: rr(maxMs[0], maxMs[1]), size: size * (0.75 + rand() * 0.45) * k, spr: warm ? glowWarm : glowWhite, rgb: rgb || (warm ? C.gold3 : C.white), alpha: 0.86, trail: 0, twinkle })
        }

        if (r.variant === 'A') {
          /* A 白芯蒲公英：亮白爆芯 + 密集细针 + 金色毛刺长针 */
          for (let i = 0; i < 32; i++) streak((i / 32) * TAU + rr(-0.12, 0.12), rr(1.02, 1.28), 2.05, 170, [780, 1060], rr(1.7, 2.3), pick([C.gold, C.gold2, C.gold3]), C.core, true, 0.8)
          for (let i = 0; i < 52; i++) needle(rand() * TAU, rr(0.55, 1.08), 3.2, 90, [320, 520], rr(0.85, 1.2), C.gold3, 0.48)
          for (let i = 0; i < 120; i++) needle(rand() * TAU, rr(0.15, 0.46), 7.5, 60, [210, 380], rr(0.85, 1.18), C.white, 0.6)
          for (let i = 0; i < 48; i++) { const wm = rand() < 0.5; spark(rand() * TAU, rr(0.12, 1.0), 2.4, 110, [440, 800], rr(0.8, 1.75), wm, wm ? C.gold3 : C.white, true) }
        } else if (r.variant === 'B') {
          /* B 虎尾金柳：粗亮芯 + 毛刺，在重力下自然下垂成弧 */
          for (let i = 0; i < 30; i++) streak((i / 30) * TAU + rr(-0.08, 0.08), rr(1.08, 1.4), 1.35, 560, [1150, 1450], rr(2.0, 2.75), pick([C.gold, C.copper, C.gold2, C.gold3]), C.core, true, 0.82)
          for (let i = 0; i < 16; i++) streak(rand() * TAU, rr(0.6, 0.92), 1.7, 420, [740, 1000], rr(1.6, 2.15), C.gold3, C.core, true, 0.7)
          for (let i = 0; i < 46; i++) needle(rand() * TAU, rr(0.14, 0.62), 5.5, 120, [230, 420], 1.0, C.white, 0.56)
          for (let i = 0; i < 40; i++) spark(rand() * TAU, rr(0.15, 1.05), 1.8, 320, [480, 840], rr(0.75, 1.55), true, C.gold3, true)
        } else if (r.variant === 'C') {
          /* C 双芯叠爆：白针外圈 + 铜橙厚花瓣 + 白芯细针 */
          for (let i = 0; i < 22; i++) streak((i / 22) * TAU + rr(-0.08, 0.08), rr(1.05, 1.26), 2.0, 150, [820, 1080], rr(1.6, 2.1), '255,234,200', '255,248,238', true, 0.72)
          for (let i = 0; i < 30; i++) streak((i / 30) * TAU + rr(-0.08, 0.08), rr(0.72, 0.94), 2.5, 190, [800, 1060], rr(2.4, 3.1), pick([C.copper, C.copper2, '255,142,68']), '255,236,200', true, 0.82)
          for (let i = 0; i < 112; i++) needle(rand() * TAU, rr(0.15, 0.5), 7.0, 70, [220, 390], 1.0, C.white, 0.6)
          for (let i = 0; i < 46; i++) { const wm = rand() < 0.55; spark(rand() * TAU, rr(0.12, 1.0), 2.3, 130, [420, 780], rr(0.8, 1.75), wm, wm ? C.gold3 : C.white, true) }
        } else {
          /* D 彩焰锦灯：保留白芯与虎尾，花瓣换成金 / 桃 / 紫 / 青 / 橙 */
          for (let i = 0; i < 30; i++) streak((i / 30) * TAU + rr(-0.08, 0.08), rr(1.08, 1.38), 1.4, 500, [1120, 1420], rr(1.9, 2.6), pick(COLOR_PAL), C.core, true, 0.8)
          for (let i = 0; i < 16; i++) streak(rand() * TAU, rr(0.58, 0.9), 1.8, 380, [720, 980], rr(1.5, 2.05), pick(COLOR_PAL), C.core, true, 0.7)
          for (let i = 0; i < 50; i++) needle(rand() * TAU, rr(0.14, 0.58), 5.5, 120, [230, 420], 1.0, C.white, 0.58)
          for (let i = 0; i < 52; i++) { const wm = rand() < 0.35; spark(rand() * TAU, rr(0.15, 1.02), 1.9, 300, [480, 840], rr(0.75, 1.55), wm, wm ? C.gold3 : pick(COLOR_PAL), true) }
        }
      }

      let raf = 0
      let last = 0
      let stopped = false

      const frame = (now) => {
        if (stopped) return
        if (!last) last = now
        const dt = Math.min(32, Math.max(1, now - last))
        last = now
        const dts = dt / 1000

        /* 每帧彻底清屏后重绘，不存在残影印痕 */
        ctx.clearRect(0, 0, W, H)
        ctx.globalCompositeOperation = 'lighter'
        ctx.lineCap = 'round'

        let busy = false

        /* 升空烟花弹 */
        for (let i = 0; i < rockets.length; i++) {
          const r = rockets[i]
          if (r.done) continue
          busy = true
          if (r.wait > 0) {
            r.wait -= dt
            if (r.wait > 0) continue
            SoundKit.play('fwLaunch', { gap: 90 })
          }
          r.t += dt
          const p = Math.min(1, r.t / r.dur)
          const oldX = r.x, oldY = r.y
          const e = 1 - Math.pow(1 - p, 2.1)
          r.x = r.x0 + (r.apexX - r.x0) * e + Math.sin(p * 6.5 + r.seed) * r.wob * (1 - p)
          r.y = r.y0 - (r.y0 - r.apexY) * e
          r.tvx = (r.x - oldX) / dts; r.tvy = (r.y - oldY) / dts
          const tx = r.x - r.tvx * 0.085, ty = r.y - r.tvy * 0.085
          ctx.strokeStyle = 'rgba(255,214,150,.42)'
          ctx.lineWidth = 1.9
          ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(r.x, r.y); ctx.stroke()
          ctx.strokeStyle = 'rgba(255,248,232,.55)'
          ctx.lineWidth = 0.75
          ctx.beginPath(); ctx.moveTo((tx + r.x) / 2, (ty + r.y) / 2); ctx.lineTo(r.x, r.y); ctx.stroke()
          const gr = 22 + Math.sin(now * 0.05 + r.seed) * 3
          ctx.globalAlpha = 0.85
          ctx.drawImage(glowWarm, r.x - gr / 2, r.y - gr / 2, gr, gr)
          ctx.globalAlpha = 1
          const drops = dt > 20 ? 2 : 1
          for (let d = 0; d < drops; d++) {
            if (rand() < 0.85) addPart({
              kind: 'spark', x: r.x + rr(-2, 2), y: r.y + rr(-1, 3),
              vx: rr(-24, 24), vy: rr(30, 85), drag: 1.7, grav: 170, max: rr(220, 400),
              size: rr(0.7, 1.35), spr: glowWarm, rgb: C.gold3, alpha: 0.66, trail: 0, twinkle: true,
            })
          }
          if (p >= 1) { r.done = true; SoundKit.play('fwBurst', { gap: 110 }); explode(r) }
        }

        /* 爆开闪光 */
        for (let i = flashes.length - 1; i >= 0; i--) {
          const f = flashes[i]
          f.t += dt
          const k = f.t / f.dur
          if (k >= 1) { flashes.splice(i, 1); continue }
          busy = true
          const ease = 1 - Math.pow(1 - k, 3)
          const rad = (f.r0 + (f.r1 - f.r0) * ease) * 2.7
          ctx.globalAlpha = Math.pow(1 - k, 1.3) * f.alpha
          ctx.drawImage(glowWhite, f.x - rad / 2, f.y - rad / 2, rad, rad)
          ctx.globalAlpha = 1
          const cr = f.r1 * 0.1 * (1 - k * 0.75)
          if (cr > 0.4) {
            ctx.fillStyle = 'rgba(255,252,242,' + (0.62 * (1 - k)).toFixed(2) + ')'
            ctx.beginPath(); ctx.arc(f.x, f.y, cr, 0, TAU); ctx.fill()
          }
        }

        /* 爆开后的粒子（拖尾由速度方向即时计算，不靠残影累积） */
        let w = 0
        for (let i = 0; i < parts.length; i++) {
          const q = parts[i]
          if (q.age + dt >= q.max) { q.dead = true; continue }
          busy = true
          q.age += dt
          const damp = Math.exp(-q.drag * dts)
          q.vx *= damp
          q.vy = q.vy * damp + q.grav * dts
          q.x += q.vx * dts
          q.y += q.vy * dts
          const lk = 1 - q.age / q.max
          let a = q.alpha * Math.pow(lk, q.kind === 'spark' ? 0.8 : 0.62)
          if (q.twinkle) a *= 0.72 + 0.28 * Math.sin(q.age * 0.036 + q.seed)

          if (q.kind === 'streak') {
            const T = q.trail
            const tx = q.x - q.vx * T, ty = q.y - q.vy * T - q.grav * T * T * 0.45
            const mx = (tx + q.x) / 2, my = (ty + q.y) / 2
            const wd = q.width * (0.55 + 0.45 * lk)
            ctx.strokeStyle = 'rgba(' + q.rgb + ',' + (a * 0.36).toFixed(3) + ')'
            ctx.lineWidth = wd * 0.9
            ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(mx, my); ctx.stroke()
            ctx.strokeStyle = 'rgba(' + q.rgb + ',' + (a * 0.9).toFixed(3) + ')'
            ctx.lineWidth = wd
            ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(q.x, q.y); ctx.stroke()
            if (q.coreRgb) {
              ctx.strokeStyle = 'rgba(' + q.coreRgb + ',' + (a * 0.62).toFixed(3) + ')'
              ctx.lineWidth = Math.max(0.55, wd * 0.32)
              ctx.beginPath(); ctx.moveTo(tx + (q.x - tx) * 0.45, ty + (q.y - ty) * 0.45); ctx.lineTo(q.x, q.y); ctx.stroke()
            }
            if (q.fuzz) {
              const vmag = Math.hypot(q.vx, q.vy) || 1
              const nx = -q.vy / vmag, ny = q.vx / vmag
              const len = q.width * 1.9
              ctx.strokeStyle = 'rgba(' + q.rgb + ',' + (a * 0.4).toFixed(3) + ')'
              ctx.lineWidth = Math.max(0.55, wd * 0.36)
              for (let side = -1; side <= 1; side += 2) {
                for (let ti = 0; ti < 2; ti++) {
                  const ft = 0.28 + ti * 0.4 + rand() * 0.1
                  const fx = q.x - (q.x - tx) * ft, fy = q.y - (q.y - ty) * ft
                  const L = len * rr(0.55, 1)
                  ctx.beginPath()
                  ctx.moveTo(fx, fy)
                  ctx.lineTo(fx + nx * side * L - (q.vx / vmag) * 1.2, fy + ny * side * L - (q.vy / vmag) * 1.2)
                  ctx.stroke()
                }
              }
            }
            const hg = Math.max(6, q.width * 4.2)
            ctx.globalAlpha = Math.min(1, a * 0.72)
            ctx.drawImage(glowWarm, q.x - hg / 2, q.y - hg / 2, hg, hg)
            ctx.globalAlpha = 1
            if (lk > 0.3 && rand() < dt * 0.011 && parts.length < budget) {
              const ang0 = rand() * TAU
              addPart({
                kind: 'spark', x: q.x, y: q.y,
                vx: q.vx * 0.18 + Math.cos(ang0) * rr(8, 46), vy: q.vy * 0.18 + Math.sin(ang0) * rr(8, 46),
                drag: 2.2, grav: q.grav * 0.6 + 120, max: rr(280, 540), size: rr(0.7, 1.45),
                spr: glowWarm, rgb: q.coreRgb || q.rgb, alpha: 0.6, trail: 0, twinkle: true,
              })
            }
          } else if (q.kind === 'needle') {
            const T = q.trail
            const tx = q.x - q.vx * T, ty = q.y - q.vy * T
            ctx.strokeStyle = 'rgba(' + q.rgb + ',' + a.toFixed(3) + ')'
            ctx.lineWidth = q.width * (0.65 + 0.35 * lk)
            ctx.beginPath()
            ctx.moveTo(tx, ty)
            ctx.lineTo(q.x, q.y)
            ctx.stroke()
          } else {
            const sz = q.size * (4.0 + 1.2 * lk)
            ctx.globalAlpha = Math.min(1, a * 0.85)
            ctx.drawImage(q.spr, q.x - sz / 2, q.y - sz / 2, sz, sz)
            ctx.globalAlpha = 1
            if (q.rgb) {
              ctx.fillStyle = 'rgba(' + q.rgb + ',' + Math.min(1, a).toFixed(3) + ')'
              ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(0.45, q.size * 0.5), 0, TAU); ctx.fill()
            }
          }
          parts[w++] = q
        }
        parts.length = w

        ctx.globalCompositeOperation = 'source-over'

        if (!busy) {
          ctx.clearRect(0, 0, W, H)
          raf = 0
          return
        }
        raf = window.requestAnimationFrame(frame)
      }

      raf = window.requestAnimationFrame(frame)

      return () => {
        stopped = true
        if (raf) window.cancelAnimationFrame(raf)
        raf = 0
        ctx.clearRect(0, 0, W, H)
      }
    }

    /* ---------- 新春徽章彩蛋：徽章爆花 + 红包雨 / 金元宝（Canvas 2D，仅面板内部、指针穿透） ---------- */
    function startFestivalEgg(canvas, W, H, opts) {
      const ctx = canvas.getContext('2d')
      if (!ctx || W < 10 || H < 10) return () => {}
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (canvas.__maEggClear) { window.clearTimeout(canvas.__maEggClear); canvas.__maEggClear = 0 }
      const token = (canvas.__maEggToken || 0) + 1
      canvas.__maEggToken = token
      canvas.classList.remove('is-fading')
      canvas.style.opacity = ''

      const rand = Math.random
      const rr = (a, b) => a + rand() * (b - a)
      const TAU = Math.PI * 2
      const pick = arr => arr[Math.floor(rand() * arr.length)]
      const duration = Math.max(4000, (opts && opts.durationMs) || 22500)
      const burstUntil = 2050
      const stopSpawnAt = Math.max(burstUntil, duration - 2000)

      const roundPath = (g, x, y, w, h, r) => {
        g.beginPath()
        g.moveTo(x + r, y)
        g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r)
        g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
        g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r)
        g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y)
        g.closePath()
      }

      /* 红包 sprite：红底、细金边、金色福印、轻微反光 */
      const makePacketSprite = () => {
        const c = document.createElement('canvas')
        c.width = 132; c.height = 180
        const g = c.getContext('2d')
        const w = 132, h = 180
        g.save()
        g.shadowColor = 'rgba(255,88,42,.42)'; g.shadowBlur = 12
        roundPath(g, 8, 8, w - 16, h - 16, 18)
        g.fillStyle = '#b31618'; g.fill()
        g.restore()

        g.save()
        roundPath(g, 8, 8, w - 16, h - 16, 18)
        g.clip()
        const body = g.createLinearGradient(0, 8, 0, h - 8)
        body.addColorStop(0, '#e03427'); body.addColorStop(.45, '#c91d1d'); body.addColorStop(1, '#8b0c12')
        g.fillStyle = body; g.fillRect(0, 0, w, h)

        /* 顶部翻盖 */
        g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, 51); g.quadraticCurveTo(w / 2, 86, 0, 51); g.closePath()
        const flap = g.createLinearGradient(0, 0, 0, 82)
        flap.addColorStop(0, 'rgba(255,168,120,.36)'); flap.addColorStop(1, 'rgba(255,82,52,.03)')
        g.fillStyle = flap; g.fill()
        g.strokeStyle = 'rgba(255,223,152,.94)'; g.lineWidth = 5
        g.beginPath(); g.moveTo(3, 51); g.quadraticCurveTo(w / 2, 86, w - 3, 51); g.stroke()
        g.strokeStyle = 'rgba(118,10,12,.36)'; g.lineWidth = 2
        g.beginPath(); g.moveTo(3, 56); g.quadraticCurveTo(w / 2, 91, w - 3, 56); g.stroke()

        /* 斜向柔和反光 */
        const shine = g.createLinearGradient(8, 48, 112, 176)
        shine.addColorStop(0, 'rgba(255,255,255,0)')
        shine.addColorStop(.44, 'rgba(255,226,190,.14)')
        shine.addColorStop(.55, 'rgba(255,226,190,.03)')
        shine.addColorStop(1, 'rgba(255,255,255,0)')
        g.fillStyle = shine; g.fillRect(0, 0, w, h)
        g.restore()

        /* 双层描金边 */
        roundPath(g, 10, 10, w - 20, h - 20, 16)
        g.strokeStyle = '#f4cd73'; g.lineWidth = 5; g.stroke()
        roundPath(g, 17, 17, w - 34, h - 34, 11)
        g.strokeStyle = 'rgba(255,236,182,.5)'; g.lineWidth = 2; g.stroke()

        /* 金色圆印 + 福 */
        const cx = w / 2, cy = h * .555, R = 28
        const seal = g.createRadialGradient(cx - 8, cy - 10, 2, cx, cy, R)
        seal.addColorStop(0, '#fff5ca'); seal.addColorStop(.55, '#f7cf6d'); seal.addColorStop(1, '#d8982d')
        g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fillStyle = seal; g.fill()
        g.strokeStyle = '#b37417'; g.lineWidth = 2.5; g.stroke()
        g.beginPath(); g.arc(cx, cy, R - 5.5, 0, TAU); g.strokeStyle = 'rgba(255,250,220,.8)'; g.lineWidth = 1.7; g.stroke()
        g.fillStyle = '#a11012'
        g.font = '700 35px "KaiTi","STKaiti","Songti SC","SimSun",serif'
        g.textAlign = 'center'; g.textBaseline = 'middle'
        g.fillText('福', cx, cy + 2)
        return c
      }

      /* 金元宝 sprite：船形元宝 + 中间鼓包 + 双耳 + 高光 */
      const makeIngotSprite = () => {
        const c = document.createElement('canvas')
        c.width = 168; c.height = 112
        const g = c.getContext('2d')

        const ear = (flip) => {
          g.save()
          if (flip) { g.translate(168, 0); g.scale(-1, 1) }
          g.beginPath()
          g.moveTo(18, 58)
          g.bezierCurveTo(4, 42, 12, 17, 36, 27)
          g.bezierCurveTo(52, 34, 52, 50, 42, 60)
          g.closePath()
          const eg = g.createLinearGradient(8, 22, 48, 62)
          eg.addColorStop(0, '#fff3af'); eg.addColorStop(.55, '#ffd15a'); eg.addColorStop(1, '#cc8a1d')
          g.fillStyle = eg; g.fill()
          g.strokeStyle = '#b37416'; g.lineWidth = 3; g.stroke()
          g.restore()
        }
        g.save(); g.shadowColor = 'rgba(255,188,58,.52)'; g.shadowBlur = 14
        ear(false); ear(true)
        /* 船形底座 */
        g.beginPath()
        g.moveTo(16, 57)
        g.bezierCurveTo(20, 79, 43, 91, 84, 91)
        g.bezierCurveTo(125, 91, 148, 79, 152, 57)
        g.bezierCurveTo(136, 63, 112, 65, 84, 65)
        g.bezierCurveTo(56, 65, 32, 63, 16, 57)
        g.closePath()
        const bg = g.createLinearGradient(0, 54, 0, 94)
        bg.addColorStop(0, '#fff0a6'); bg.addColorStop(.5, '#ffd45e'); bg.addColorStop(1, '#d58d1b')
        g.fillStyle = bg; g.fill(); g.strokeStyle = '#b17412'; g.lineWidth = 3; g.stroke()
        g.restore()
        /* 中间鼓包 */
        const dome = g.createLinearGradient(0, 28, 0, 74)
        dome.addColorStop(0, '#fff8ce'); dome.addColorStop(.55, '#ffd460'); dome.addColorStop(1, '#d99420')
        g.beginPath(); g.ellipse(84, 49, 35, 22, 0, 0, TAU)
        g.fillStyle = dome; g.fill(); g.strokeStyle = '#b97816'; g.lineWidth = 3; g.stroke()
        g.beginPath(); g.ellipse(79, 42, 21, 9, -.25, Math.PI * 1.02, Math.PI * 1.92)
        g.strokeStyle = 'rgba(255,255,236,.8)'; g.lineWidth = 3; g.stroke()
        /* 星芒高光 */
        g.save(); g.translate(137, 24); g.fillStyle = 'rgba(255,252,222,.92)'
        g.beginPath()
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU
          const r = i % 2 ? 2.1 : 6.2
          const x = Math.cos(a) * r, y = Math.sin(a) * r
          if (i === 0) g.moveTo(x, y); else g.lineTo(x, y)
        }
        g.closePath(); g.fill(); g.restore()
        return c
      }

      const packetSprite = makePacketSprite()
      const ingotSprite = makeIngotSprite()
      const makeGlow = (r, g, b) => {
        const c = document.createElement('canvas')
        c.width = c.height = 48
        const g2 = c.getContext('2d')
        const grad = g2.createRadialGradient(24, 24, 0, 24, 24, 24)
        grad.addColorStop(0, 'rgba(255,255,255,.94)')
        grad.addColorStop(.22, 'rgba(' + r + ',' + g + ',' + b + ',.78)')
        grad.addColorStop(.55, 'rgba(' + r + ',' + g + ',' + b + ',.22)')
        grad.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)')
        g2.fillStyle = grad; g2.fillRect(0, 0, 48, 48)
        return c
      }
      const glowWarm = makeGlow(255, 200, 112)
      const glowRed = makeGlow(255, 116, 96)
      const glowRose = makeGlow(255, 150, 190)
      const glowWhite = makeGlow(255, 244, 224)

      /* ---- 红包雨 / 金元宝对象池：峰值约 60+，近中远三层 ---- */
      const MAX_ITEMS = 72
      const items = []
      const layers = [
        { minS: .58, maxS: .74, vyMin: 80, vyMax: 116, alpha: .68 },
        { minS: .84, maxS: 1.04, vyMin: 132, vyMax: 182, alpha: .88 },
        { minS: 1.15, maxS: 1.42, vyMin: 194, vyMax: 262, alpha: .98 },
      ]
      const spawnItem = (initial) => {
        if (items.length >= MAX_ITEMS) return
        const r = rand()
        const layer = r < .26 ? 0 : r < .69 ? 1 : 2
        const cfg = layers[layer]
        const kind = rand() < .60 ? 'packet' : 'ingot'
        const scale = rr(cfg.minS, cfg.maxS)
        const sw = kind === 'packet' ? 24 : 29
        const sh = kind === 'packet' ? 32.7 : 19.3
        const y = initial ? rr(-H * .92, -sh * scale * .35) : (-sh * scale - rr(4, 22))
        items.push({
          kind, layer,
          sprite: kind === 'packet' ? packetSprite : ingotSprite,
          sw, sh, scale,
          x: rr(-sw * scale * .5, W + sw * scale * .5),
          y,
          vy: rr(cfg.vyMin, cfg.vyMax),
          alpha: cfg.alpha,
          amp: rr(5, 17) * (layer === 2 ? 1.15 : 1),
          freq: rr(.65, 1.35),
          phase: rr(0, TAU),
          rot: rr(-.38, .38),
          rotSpd: rr(-.7, .7),
          flutter: kind === 'packet' && rand() < .68 ? rr(1.3, 2.5) : 0,
        })
      }
      for (let i = 0; i < 30; i++) spawnItem(true)

      /* ---- 徽章位置爆花：3 发金红玫烟花向下喷开 ---- */
      const sparks = []
      const flashes = []
      const PAL = [
        ['255,214,122', '255,178,96', '255,240,200'],
        ['255,122,104', '255,184,112', '255,242,224'],
        ['255,156,192', '255,214,122', '255,242,224'],
      ]
      const burstPlan = [
        { t: 0, dx: 0, dy: 14, scale: 1.05 },
        { t: 190, dx: -26, dy: 18, scale: .9 },
        { t: 410, dx: 26, dy: 18, scale: .86 },
      ]
      let burstIdx = 0
      const fireBurst = (cfg) => {
        const x = W * .5 + cfg.dx
        const y = cfg.dy
        const pal = PAL[burstIdx % PAL.length]
        flashes.push({ x, y, t: 0, dur: 210, r: 150 * cfg.scale })
        const count = 60
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * TAU + rr(-.12, .12)
          const sp = rr(170, 560) * cfg.scale
          sparks.push({
            x, y, px: x, py: y,
            vx: Math.cos(ang) * sp,
            vy: Math.sin(ang) * sp + rr(-10, 60),
            age: 0, max: rr(650, 1150),
            drag: rr(1.45, 2.1), grav: rr(130, 210),
            width: rr(1.3, 2.5),
            rgb: pick(pal),
            glow: rand() < .5 ? glowWarm : (pal[0].startsWith('255,156') ? glowRose : (pal[0].startsWith('255,122') ? glowRed : glowWarm)),
            tw: rr(0, 6),
          })
        }
      }

      let raf = 0
      let last = 0
      let startedAt = 0
      let spawnAcc = 0
      let stopped = false

      const frame = (now) => {
        if (stopped) return
        if (!startedAt) { startedAt = now; last = now }
        const t = now - startedAt
        const dt = Math.min(32, Math.max(1, now - last))
        last = now
        const dts = dt / 1000

        ctx.clearRect(0, 0, W, H)

        /* 徽章爆花 */
        while (burstIdx < burstPlan.length && t >= burstPlan[burstIdx].t) {
          fireBurst(burstPlan[burstIdx])
          burstIdx++
        }
        if (flashes.length || sparks.length) {
          ctx.globalCompositeOperation = 'lighter'
          ctx.lineCap = 'round'
          for (let i = flashes.length - 1; i >= 0; i--) {
            const f = flashes[i]
            f.t += dt
            const k = f.t / f.dur
            if (k >= 1) { flashes.splice(i, 1); continue }
            const rad = f.r * (0.45 + k * 2.1)
            ctx.globalAlpha = Math.pow(1 - k, 1.5) * .62
            ctx.drawImage(glowWhite, f.x - rad / 2, f.y - rad / 2, rad, rad)
            ctx.globalAlpha = 1
          }
          let w = 0
          for (let i = 0; i < sparks.length; i++) {
            const q = sparks[i]
            if (q.age + dt >= q.max) continue
            q.age += dt
            q.px = q.x; q.py = q.y
            const damp = Math.exp(-q.drag * dts)
            q.vx *= damp
            q.vy = q.vy * damp + q.grav * dts
            q.x += q.vx * dts
            q.y += q.vy * dts
            const lk = 1 - q.age / q.max
            const a = Math.pow(lk, .72) * (.78 + .22 * Math.sin(q.age * .04 + q.tw))
            const tailX = q.x - q.vx * .05
            const tailY = q.y - q.vy * .05
            ctx.strokeStyle = 'rgba(' + q.rgb + ',' + (a * .88).toFixed(3) + ')'
            ctx.lineWidth = q.width * (.55 + .45 * lk)
            ctx.beginPath(); ctx.moveTo(tailX, tailY); ctx.lineTo(q.x, q.y); ctx.stroke()
            const gs = 8 + 10 * lk
            ctx.globalAlpha = a * .74
            ctx.drawImage(q.glow, q.x - gs / 2, q.y - gs / 2, gs, gs)
            ctx.globalAlpha = 1
            sparks[w++] = q
          }
          sparks.length = w
          ctx.globalCompositeOperation = 'source-over'
        }

        /* 生成：前 2 秒密集喷薄，之后持续落满全场；最后 2 秒停止补新 */
        if (t < stopSpawnAt) {
          spawnAcc += dt
          const interval = t < burstUntil ? 36 : 48
          while (spawnAcc >= interval) {
            spawnAcc -= interval
            if (items.length < MAX_ITEMS) spawnItem(false)
          }
        } else {
          spawnAcc = 0
        }

        /* 下落 + 三层景深绘制 */
        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i]
          it.y += it.vy * dts
          it.phase += it.freq * dts * 1.8
          it.rot += it.rotSpd * dts
          if (it.y - it.sh * it.scale > H + 14) items.splice(i, 1)
        }
        for (let layer = 0; layer < 3; layer++) {
          for (let i = 0; i < items.length; i++) {
            const it = items[i]
            if (it.layer !== layer) continue
            const x = it.x + Math.sin(it.phase) * it.amp
            ctx.save()
            ctx.translate(x, it.y)
            ctx.rotate(it.rot + Math.sin(it.phase * .7) * .09)
            let sx = it.scale
            if (it.flutter) sx *= .8 + .2 * Math.cos(it.phase * it.flutter)
            ctx.scale(sx, it.scale)
            ctx.globalAlpha = it.alpha
            ctx.drawImage(it.sprite, -it.sw / 2, -it.sh / 2, it.sw, it.sh)
            ctx.restore()
          }
        }
        ctx.globalAlpha = 1
        raf = window.requestAnimationFrame(frame)
      }

      raf = window.requestAnimationFrame(frame)

      return () => {
        stopped = true
        if (raf) window.cancelAnimationFrame(raf)
        raf = 0
        canvas.classList.add('is-fading')
        const mine = token
        canvas.__maEggClear = window.setTimeout(() => {
          if (canvas.__maEggToken !== mine) return
          ctx.clearRect(0, 0, W, H)
          canvas.classList.remove('is-fading')
        }, 320)
      }
    }
