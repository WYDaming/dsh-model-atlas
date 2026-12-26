    // ============================================================================
    // Swarm Orchestrator integration (local, zero polling, zero extra Token probes)
    // ============================================================================

    const SWARM_SESSION_KEY = 'dsh-model-atlas:swarm-armed-sessions:v1'
    const SWARM_PRESETS_KEY = 'dsh-model-atlas:swarm-presets:v1'
    const SWARM_SERVICE_NAME = 'dsh-swarm-orchestrator'
    const SWARM_BUILTIN_ROLES = ['architect', 'builder', 'reviewer', 'integrator']
    const SWARM_ROLE_CN = {
      architect: '架构师',
      builder: '构建者',
      reviewer: '评审者',
      integrator: '集成者',
    }
    const SWARM_ROLE_KEYS = [
      'id', 'label', 'description', 'provider', 'model', 'maxTokens', 'reasoningEffort',
      'effortFallbacks', 'toolFilter', 'maxConcurrent', 'spawnTimeoutSeconds', 'fallbacks', 'persona', 'agentPreset',
    ]
    const SWARM_EFFORTS = [
      { value: '', label: '继承 / 默认' },
      { value: 'minimal', label: 'minimal' },
      { value: 'low', label: 'low' },
      { value: 'medium', label: 'medium' },
      { value: 'high', label: 'high' },
      { value: 'max', label: 'max' },
    ]
    const SWARM_RUNTIME_FIELDS = [
      { key: 'maxConcurrent', label: '单批最大并发任务', min: 1, max: 64, def: 50, step: 1 },
      { key: 'maxTotalConcurrentAgents', label: '全局最大并发子代理', min: 1, max: 128, def: 100, step: 1 },
      { key: 'spawnStaggerMs', label: '启动错峰间隔 (ms)', min: 0, max: 60000, def: 750, step: 250 },
      { key: 'retryBackoffBaseMs', label: '重试基础退避 (ms)', min: 0, max: 120000, def: 5000, step: 1000 },
      { key: 'circuitBreakerThreshold', label: '熔断触发失败次数', min: 0, max: 10, def: 3, step: 1 },
      { key: 'circuitBreakerCooldownMs', label: '熔断冷却时长 (ms)', min: 1000, max: 600000, def: 60000, step: 5000 },
      { key: 'nudgeAfterMinutes', label: '无进展催促阈值 (分)', min: 0, max: 240, def: 20, step: 5 },
      { key: 'staleTimeoutSeconds', label: '无进展判死超时 (秒)', min: 60, max: 86400, def: 14400, step: 600 },
      { key: 'spawnTimeoutSeconds', label: '启动硬超时 (秒)', min: 0, max: 86400, def: 3600, step: 300 },
      { key: 'maxRetries', label: '单任务最大重试', min: 0, max: 5, def: 2, step: 1 },
      { key: 'reviewLoops', label: '评审打回最大轮数', min: 0, max: 5, def: 3, step: 1 },
      { key: 'evidenceTimeoutMs', label: '证据命令超时 (ms)', min: 1000, max: 600000, def: 120000, step: 1000 },
    ]

    function swarmCleanText(value, max) {
      return String(value == null ? '' : value).replace(/\u0000/g, '').slice(0, max)
    }

    function clonePlain(value) {
      try { return JSON.parse(JSON.stringify(value)) } catch { return null }
    }

    function canonicalDutyTable(table) {
      if (!table || typeof table !== 'object') return ''
      const roles = {}
      const keys = Object.keys(table.roles || {}).sort()
      for (const id of keys) {
        const r = table.roles[id] || {}
        const clean = {}
        for (const k of [...SWARM_ROLE_KEYS].sort()) {
          if (r[k] !== undefined) clean[k] = r[k]
        }
        roles[id] = clean
      }
      const out = {
        version: 1,
        roles,
        override: table.override && table.override.enabled === true
          ? { enabled: true, ...(table.override.note ? { note: String(table.override.note) } : {}) }
          : { enabled: false },
      }
      return JSON.stringify(out)
    }

    function serializeSwarmRole(id, raw) {
      const src = raw && typeof raw === 'object' ? raw : {}
      const out = {}
      out.id = id
      out.label = swarmCleanText(src.label, 256).trim() || id
      out.description = swarmCleanText(src.description, 4096)
      const provider = swarmCleanText(src.provider, 256).trim()
      const model = swarmCleanText(src.model, 256).trim()
      if (provider && model) {
        out.provider = provider
        out.model = model
      }
      if (typeof src.reasoningEffort === 'string' && src.reasoningEffort.trim()) {
        out.reasoningEffort = swarmCleanText(src.reasoningEffort.trim(), 64)
      }
      const fallbacks = []
      const list = Array.isArray(src.fallbacks) ? src.fallbacks : []
      for (const f of list.slice(0, 16)) {
        if (!f || typeof f !== 'object') continue
        const fp = swarmCleanText(f.provider, 256).trim()
        const fm = swarmCleanText(f.model, 256).trim()
        if (!fp || !fm) continue
        const item = { provider: fp, model: fm }
        if (typeof f.reasoningEffort === 'string' && f.reasoningEffort) {
          item.reasoningEffort = swarmCleanText(f.reasoningEffort, 64)
        }
        fallbacks.push(item)
      }
      out.fallbacks = fallbacks
      if (typeof src.persona === 'string' && src.persona.trim()) {
        out.persona = swarmCleanText(src.persona, 32768)
      }
      // Preserve untouched advanced fields already validated by Swarm.
      if (src.agentPreset !== undefined && String(src.agentPreset).trim()) {
        out.agentPreset = swarmCleanText(src.agentPreset, 128).trim()
      }
      if (src.maxTokens !== undefined && Number.isSafeInteger(src.maxTokens) && src.maxTokens >= 1 && src.maxTokens <= 262144) {
        out.maxTokens = src.maxTokens
      }
      if (src.maxConcurrent !== undefined && src.maxConcurrent !== null && src.maxConcurrent !== '') {
        const n = Number(src.maxConcurrent)
        if (Number.isSafeInteger(n) && n >= 1 && n <= 64) out.maxConcurrent = n
      }
      if (src.spawnTimeoutSeconds !== undefined && src.spawnTimeoutSeconds !== null && src.spawnTimeoutSeconds !== '') {
        const n = Number(src.spawnTimeoutSeconds)
        if (Number.isSafeInteger(n) && n >= 0 && n <= 86400) out.spawnTimeoutSeconds = n
      }
      if (Array.isArray(src.effortFallbacks) && src.effortFallbacks.length > 0) {
        out.effortFallbacks = src.effortFallbacks.slice(0, 16).map(x => String(x))
      }
      if (src.toolFilter && typeof src.toolFilter === 'object') {
        const tf = {}
        if (Array.isArray(src.toolFilter.deny) && src.toolFilter.deny.length > 0) tf.deny = [...src.toolFilter.deny]
        if (Array.isArray(src.toolFilter.allow) && src.toolFilter.allow.length > 0) tf.allow = [...src.toolFilter.allow]
        if (tf.deny || tf.allow) out.toolFilter = tf
      }
      // Keep only whitelist keys in strict order.
      const finalObj = {}
      for (const k of SWARM_ROLE_KEYS) {
        if (out[k] !== undefined) finalObj[k] = out[k]
      }
      return finalObj
    }

    function buildDutyTablePayload(rolesDraft, locked, note) {
      const roles = {}
      for (const id of Object.keys(rolesDraft || {})) {
        roles[id] = serializeSwarmRole(id, rolesDraft[id])
      }
      const override = {
        enabled: locked === true,
        at: Date.now(),
        setBy: 'model-atlas',
      }
      const cleanNote = swarmCleanText(note || '', 4096).trim()
      if (cleanNote) override.note = cleanNote
      return {
        version: 1,
        updatedAt: Date.now(),
        roles,
        override,
      }
    }

    function cleanCustomRoleId(input) {
      return String(input || '').trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^[^a-z0-9]+/, '').replace(/^[-_]+/, '').slice(0, 128)
    }

    function runtimeDraftFrom(boardRuntime, diskOverrides) {
      const overrides = diskOverrides && typeof diskOverrides === 'object' ? diskOverrides : {}
      const eff = boardRuntime && typeof boardRuntime === 'object' ? boardRuntime : {}
      const draft = {}
      for (const f of SWARM_RUNTIME_FIELDS) {
        const v = overrides[f.key] !== undefined ? overrides[f.key] : (eff[f.key] !== undefined ? eff[f.key] : f.def)
        draft[f.key] = String(v)
      }
      return draft
    }

    function parseRuntimeInputs(draft) {
      const clean = {}
      for (const f of SWARM_RUNTIME_FIELDS) {
        const raw = String(draft?.[f.key] == null ? '' : draft[f.key]).trim()
        if (raw === '') continue
        const n = Number(raw)
        if (!Number.isSafeInteger(n) || n < f.min || n > f.max) {
          throw new Error(`${f.label} 必须是 ${f.min} 到 ${f.max} 之间的整数`)
        }
        clean[f.key] = n
      }
      return clean
    }

    function localRelativePath(rel) {
      try { return new URL(rel, document.baseURI).pathname } catch { return '/' + rel }
    }

    async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 12000) {
      const controller = new AbortController()
      const timer = window.setTimeout(() => controller.abort(), timeoutMs)
      try {
        const res = await fetch(url, { ...options, signal: controller.signal })
        let json = null
        try { json = await res.json() } catch { json = null }
        return { status: res.status, ok: res.ok, json }
      } finally {
        window.clearTimeout(timer)
      }
    }

    async function checkSwarmHealth() {
      try {
        const r = await fetchJsonWithTimeout(localRelativePath('swarm/health'), { headers: { accept: 'application/json' } }, 8000)
        if (r.status === 404) return { installed: false, healthy: false, error: '' }
        const service = r.json && r.json.service
        if (r.status === 200 && r.json && r.json.ok === true && service === SWARM_SERVICE_NAME) {
          return { installed: true, healthy: true, version: r.json.version || '', error: '' }
        }
        if (service === SWARM_SERVICE_NAME || (r.json && typeof r.json.error === 'string')) {
          return {
            installed: true,
            healthy: false,
            version: r.json?.version || '',
            error: r.json?.error || `Swarm 服务返回 HTTP ${r.status}`,
          }
        }
        return { installed: false, healthy: false, error: '' }
      } catch (err) {
        return { installed: false, healthy: false, error: err instanceof Error ? err.message : String(err) }
      }
    }

    async function fetchSwarmBoard() {
      const r = await fetchJsonWithTimeout(localRelativePath('swarm/board'), { headers: { accept: 'application/json' } }, 12000)
      if (r.status === 404) return { ok: false, status: 404, error: 'Swarm 接口不存在' }
      if (r.status === 200 && r.json && r.json.service === SWARM_SERVICE_NAME) {
        return { ok: true, board: r.json }
      }
      const msg = r.json?.error || `读取 Swarm 分工表失败（HTTP ${r.status}）`
      return { ok: false, status: r.status, error: msg }
    }

    async function postSwarmAction(body) {
      const r = await fetchJsonWithTimeout(localRelativePath('swarm/action'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      }, 20000)
      if (r.json && r.json.ok === true && r.ok) return r.json
      throw new Error(r.json?.error || `Swarm 保存失败（HTTP ${r.status}）`)
    }

    async function fetchSwarmDiskOverrides() {
      try {
        const r = await fetchJsonWithTimeout(localRelativePath('dsh-model-atlas/swarm-runtime'), { headers: { accept: 'application/json' } }, 6000)
        if (r.status === 200 && r.json && r.json.ok === true) {
          return { overrides: r.json.overrides || {}, available: true, error: r.json.error || '' }
        }
        return { overrides: {}, available: false, error: '' }
      } catch {
        return { overrides: {}, available: false, error: '' }
      }
    }

    function readSwarmPresetLib() {
      try {
        const raw = window.localStorage.getItem(SWARM_PRESETS_KEY)
        if (!raw) return { activeId: '', presets: [] }
        const parsed = JSON.parse(raw)
        if (!parsed || !Array.isArray(parsed.presets)) return { activeId: '', presets: [] }
        const presets = parsed.presets.filter(p => p && typeof p.id === 'string' && p.table && p.table.roles && typeof p.table.roles === 'object')
        const activeId = presets.some(p => p.id === parsed.activeId) ? parsed.activeId : (presets[0]?.id || '')
        return { activeId, presets }
      } catch {
        return { activeId: '', presets: [] }
      }
    }

    function writeSwarmPresetLib(lib) {
      try {
        window.localStorage.setItem(SWARM_PRESETS_KEY, JSON.stringify({ activeId: lib.activeId || '', presets: lib.presets || [] }))
        return true
      } catch {
        return false
      }
    }

    function newPresetId() {
      return 'p-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6)
    }

    // --------------------------------------------------------------------------
    // Shared runtime bridge: armed sessions, hidden submit rerouting, service IO
    // --------------------------------------------------------------------------

    const SWARM_BRIDGE = (() => {
      const armed = new Set()
      const pending = new Map()
      const wrappedShells = new Map() // shell -> origSubmit
      const listeners = new Set()
      const cleanupFns = []
      let inputHub = null
      let remoteCommands = null
      let agentTeamsSvc = null
      let sessionsSvc = null
      let rootCtx = null
      let attached = false

      try {
        const raw = window.sessionStorage.getItem(SWARM_SESSION_KEY)
        if (raw) {
          const arr = JSON.parse(raw)
          if (Array.isArray(arr)) for (const id of arr) if (typeof id === 'string' && id) armed.add(id)
        }
      } catch { /* sessionStorage optional */ }

      const persistArmed = () => {
        try { window.sessionStorage.setItem(SWARM_SESSION_KEY, JSON.stringify([...armed])) } catch { /* ignore */ }
      }
      const notify = () => {
        for (const fn of [...listeners]) {
          try { fn() } catch { /* ignore */ }
        }
      }

      const readSnap = (shell) => {
        try {
          if (shell?.state && typeof shell.state.getSnapshot === 'function') return shell.state.getSnapshot()
          return shell?.snapshot || null
        } catch {
          return null
        }
      }

      const safeNotify = (shell, level, text) => {
        try {
          if (typeof shell?.notify === 'function') { shell.notify(level, text); return }
          if (typeof shell?.actions?.notify === 'function') { shell.actions.notify(level, text); return }
        } catch { /* ignore */ }
      }

      const executeCommand = async (sessionId, line) => {
        if (!remoteCommands || typeof remoteCommands.execute !== 'function') {
          throw new Error('Swarm 启动通道尚未就绪（remote.commands 不可用），请稍后再试')
        }
        return remoteCommands.execute(sessionId, line, [])
      }

      const handleSubmit = (shell, sessionId, origSubmit, args) => {
        if (!sessionId || !armed.has(sessionId)) return origSubmit.apply(shell, args)
        // Rapid double-Enter while a Swarm dispatch is in flight: never fall through to LLM.
        if (pending.has(sessionId)) return undefined

        const snap = readSnap(shell)
        const draft = String(snap?.draft ?? '')
        const trimmed = draft.trim()
        const phase = snap?.phase
        const allowEmpty = args && args[2] === true

        // Preserve native command lines, claimed commands, frozen phases and retry gestures.
        if (allowEmpty || trimmed === '' || (phase !== undefined && phase !== 'plain') || trimmed.startsWith('/')) {
          return origSubmit.apply(shell, args)
        }

        const atts = Array.isArray(snap?.attachmentIds) ? snap.attachmentIds : []
        if (atts.length > 0) {
          safeNotify(shell, 'info', 'Swarm 模式暂不发送图片/附件，请先移除附件（点左下角 Swarm 按钮选普通模型即可退出）')
          return undefined
        }

        const rev = snap?.draftRev
        const line = '/swarm ' + trimmed
        pending.set(sessionId, true)
        Promise.resolve()
          .then(() => executeCommand(sessionId, line))
          .then(
            (res) => {
              if (!res || res.ok !== true) {
                const msg = res?.error?.message || (typeof res?.error === 'string' ? res.error : '') || 'Swarm 启动失败'
                safeNotify(shell, 'error', String(msg).slice(0, 300))
                return
              }
              const result = res.value?.result
              if (result && result.kind === 'error') {
                safeNotify(shell, 'error', String(result.text || 'Swarm 未能启动').slice(0, 300))
                return
              }
              try {
                const after = readSnap(shell)
                if (after && after.draftRev === rev && (after.phase === undefined || after.phase === 'plain') && typeof shell.setDraft === 'function') {
                  shell.setDraft('')
                  try { shell.actions?.persistDraft?.() } catch { /* ignore */ }
                  try { shell.persistCurrentDraft?.() } catch { /* ignore */ }
                }
              } catch { /* clearing draft failure must never break dispatch */ }
              const text = result && typeof result.text === 'string' ? result.text.replace(/\s+/g, ' ').trim() : ''
              safeNotify(shell, 'info', text ? text.slice(0, 120) : '已交给 Swarm 编排')
            },
            (err) => {
              const msg = err instanceof Error ? err.message : String(err)
              safeNotify(shell, 'error', `Swarm 启动失败：${String(msg).slice(0, 240)}`)
            },
          )
          .finally(() => {
            pending.delete(sessionId)
          })
        return undefined
      }

      const wrapShell = (sessionId, shell) => {
        if (!shell || typeof shell.submit !== 'function') return shell
        if (wrappedShells.has(shell)) return shell
        const origSubmit = shell.submit
        try {
          Object.defineProperty(shell, 'submit', {
            configurable: true,
            writable: true,
            enumerable: false,
            value: function (...args) {
              return handleSubmit(this || shell, sessionId, origSubmit, args)
            },
          })
          wrappedShells.set(shell, origSubmit)
        } catch { /* non-configurable host object: skip rather than break */ }
        return shell
      }

      const ensureSessionShell = (sessionId) => {
        if (!inputHub || !sessionId) return null
        try {
          let shell = null
          if (typeof inputHub.shell === 'function') {
            shell = inputHub.shell(sessionId)
          } else if (sessionsSvc && typeof sessionsSvc.binding === 'function' && typeof inputHub.shellFor === 'function') {
            const b = sessionsSvc.binding(sessionId)
            if (b) shell = inputHub.shellFor(b)
          }
          return wrapShell(sessionId, shell)
        } catch {
          return null
        }
      }

      const installHubHook = (hub) => {
        if (!hub || inputHub === hub) return
        uninstallHubHook()
        inputHub = hub
        if (typeof hub.shellFor === 'function') {
          const origShellFor = hub.shellFor
          const boundOrig = origShellFor.bind(hub)
          try {
            hub.shellFor = function (binding) {
              const shell = boundOrig(binding)
              return wrapShell(binding && binding.sessionId ? binding.sessionId : '', shell)
            }
            cleanupFns.push(() => {
              try { hub.shellFor = origShellFor } catch { /* ignore */ }
            })
          } catch { /* ignore */ }
        } else if (typeof hub.shell === 'function') {
          const origShell = hub.shell
          hub.shell = function (id) { return wrapShell(id, origShell.call(hub, id)) }
          cleanupFns.push(() => {
            try { hub.shell = origShell } catch { /* ignore */ }
          })
        }
        // Wrap shells of already-armed sessions (e.g. after page reload).
        for (const id of [...armed]) ensureSessionShell(id)
      }

      function uninstallHubHook() {
        while (cleanupFns.length > 0) {
          const fn = cleanupFns.pop()
          try { fn() } catch { /* ignore */ }
        }
        for (const [shell, orig] of [...wrappedShells.entries()]) {
          try { Object.defineProperty(shell, 'submit', { configurable: true, writable: true, value: orig }) } catch { /* ignore */ }
        }
        wrappedShells.clear()
        inputHub = null
      }

      return {
        isArmed(sessionId) {
          return !!sessionId && armed.has(sessionId)
        },
        isPending(sessionId) {
          return pending.has(sessionId)
        },
        subscribe(fn) {
          listeners.add(fn)
          return () => { listeners.delete(fn) }
        },
        attach(ctx) {
          if (attached || !ctx || typeof ctx.inject !== 'function') return
          attached = true
          rootCtx = ctx

          ctx.inject(['conversation'], (scope) => {
            const conv = scope.conversation || (typeof scope.get === 'function' ? scope.get('conversation') : null)
            const hub = conv?.input
            if (hub) {
              installHubHook(hub)
              scope.effect(() => () => {
                uninstallHubHook()
                inputHub = null
              }, 'dsh-model-atlas: swarm input hub')
            }
          })

          ctx.inject(['remote.commands'], (scope) => {
            const cmds = scope['remote.commands'] || (scope.remote && scope.remote.commands) || (typeof scope.get === 'function' ? scope.get('remote.commands') : null)
            remoteCommands = cmds || null
            scope.effect(() => () => {
              remoteCommands = null
            }, 'dsh-model-atlas: swarm remote.commands')
          })

          ctx.inject(['remote.agentTeams'], (scope) => {
            const at = scope['remote.agentTeams'] || (scope.remote && scope.remote.agentTeams) || (typeof scope.get === 'function' ? scope.get('remote.agentTeams') : null)
            agentTeamsSvc = at || null
            scope.effect(() => () => {
              agentTeamsSvc = null
            }, 'dsh-model-atlas: swarm agentTeams')
          })

          ctx.inject(['sessions'], (scope) => {
            sessionsSvc = scope.sessions || (typeof scope.get === 'function' ? scope.get('sessions') : null)
            scope.effect(() => () => { sessionsSvc = null }, 'dsh-model-atlas: swarm sessions')
          })
        },
        setConversationRef(conv, cmds, agentTeams, sessions) {
          // Used by unit tests / preview harness to wire the exact same bridge logic.
          if (cmds !== undefined) remoteCommands = cmds
          if (agentTeams !== undefined) agentTeamsSvc = agentTeams
          if (sessions !== undefined) sessionsSvc = sessions
          if (conv?.input) installHubHook(conv.input)
          return () => uninstallHubHook()
        },
        arm(sessionId) {
          if (!sessionId) return
          ensureSessionShell(sessionId)
          if (!armed.has(sessionId)) {
            armed.add(sessionId)
            persistArmed()
            notify()
          }
        },
        disarm(sessionId) {
          if (!sessionId) return
          pending.delete(sessionId)
          if (armed.delete(sessionId)) {
            persistArmed()
            notify()
          }
        },
        focusComposer(sessionId) {
          const shell = ensureSessionShell(sessionId)
          try { shell?.focus?.() } catch { /* ignore */ }
        },
        notifySession(sessionId, level, text) {
          const shell = ensureSessionShell(sessionId)
          if (shell) safeNotify(shell, level, text)
        },
        async setTeamEnabled(sessionId, enabled) {
          if (!agentTeamsSvc || typeof agentTeamsSvc.setEnabled !== 'function') {
            throw new Error('智能体团队协作服务尚未就绪')
          }
          const res = await agentTeamsSvc.setEnabled(sessionId, enabled)
          if (res && res.ok === false) throw new Error(res.error?.message || '切换智能体团队协作失败')
          return res
        },
        openNativeBoard(sessionId) {
          const tryActivateStore = () => {
            try {
              const uiConv = (rootCtx && typeof rootCtx.get === 'function' ? rootCtx.get('uiConversation') : null) || rootCtx?.uiConversation
              const b = uiConv?.binding?.(sessionId)
              if (b && typeof b.activate === 'function') b.activate('swarm')
            } catch { /* optional */ }
          }
          const tryClickTab = () => {
            try {
              const tabs = document.querySelectorAll('[data-conversation-tabs] [role="tab"]')
              for (const el of tabs) {
                if (el.textContent && el.textContent.trim() === 'Swarm') {
                  el.click()
                  return true
                }
              }
            } catch { /* ignore */ }
            return false
          }
          setTimeout(() => {
            const clicked = tryClickTab()
            if (!clicked) tryActivateStore()
          }, 40)
        },
        __debug: { handleSubmit, wrapShell, buildDutyTablePayload, canonicalDutyTable, parseRuntimeInputs },
      }
    })()

    const SWARM_SAFE_ROLE_ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/
    const SWARM_RESERVED_IDS = new Set(['__proto__', 'constructor', 'prototype'])

    function roleDraftsFromSource(source) {
      const out = {}
      if (!source || typeof source !== 'object') return out
      for (const [id, raw] of Object.entries(source)) {
        const c = clonePlain(raw) || {}
        c.id = id
        c.label = typeof c.label === 'string' && c.label ? c.label : id
        c.description = typeof c.description === 'string' ? c.description : ''
        c.fallbacks = Array.isArray(c.fallbacks) ? c.fallbacks.map(f => ({ ...f })) : []
        out[id] = c
      }
      return out
    }

    function entryProviderId(e) {
      return String(e?.providerId || e?.provider || e?.groupId || '')
    }

    function SwarmModelPicker({ title, entries, current, allowInherit = true, onSelect, onClose }) {
      const [q, setQ] = useState('')
      const inputRef = useRef(null)
      const hasPinned = !!(current && current.provider && current.model)
      const filtered = useMemo(() => {
        const tokens = q.trim().toLowerCase().split(/\s+/).filter(Boolean)
        const list = entries || []
        if (tokens.length === 0) return list.slice(0, 80)
        const out = []
        for (const e of list) {
          const hay = `${e.model?.name || ''} ${e.model?.id || ''} ${entryProviderId(e)} ${e.groupName || ''}`.toLowerCase()
          if (tokens.every(t => hay.includes(t))) {
            out.push(e)
            if (out.length >= 80) break
          }
        }
        return out
      }, [entries, q])
      const currentFound = useMemo(() => {
        if (!hasPinned) return false
        return (entries || []).some(e => entryProviderId(e) === current.provider && e.model?.id === current.model)
      }, [entries, current?.provider, current?.model, hasPinned])

      return h('div', {
        className: 'dsmc-swarm-picker-overlay',
        role: 'dialog',
        'aria-modal': 'true',
        onMouseDown: (ev) => { if (ev.target === ev.currentTarget) onClose() },
        onKeyDownCapture: (ev) => {
          if (ev.key === 'Escape') {
            ev.preventDefault()
            ev.stopPropagation()
            ev.nativeEvent?.stopImmediatePropagation?.()
            onClose()
            return
          }
          if (ev.key === 'Enter' && ev.target === inputRef.current && filtered[0]) {
            ev.preventDefault()
            ev.stopPropagation()
            onSelect(filtered[0])
          }
        },
      },
        h('div', { className: 'dsmc-swarm-picker' },
          h('div', { className: 'dsmc-swarm-picker-head' },
            h('div', { className: 'dsmc-swarm-picker-title' }, title || '选择模型'),
            h('button', { type: 'button', className: 'dsmc-swarm-icon-btn', onClick: onClose, title: '关闭', 'aria-label': '关闭选择模型' },
              h(Icon, { name: 'close', size: 14 }))),
          h('div', { className: 'dsmc-swarm-picker-search' },
            h(Icon, { name: 'search', size: 14, className: 'dsmc-search-icon' }),
            h('input', {
              ref: inputRef,
              autoFocus: true,
              className: 'dsmc-swarm-input',
              value: q,
              placeholder: '搜索模型名称、模型 ID 或渠道…',
              onChange: (ev) => setQ(ev.target.value),
            })),
          h('div', { className: 'dsmc-swarm-picker-list' },
            allowInherit ? h('button', {
              type: 'button',
              className: 'dsmc-swarm-picker-row' + (!hasPinned ? ' is-selected' : ''),
              onClick: () => onSelect(null),
            },
              h('span', { className: 'dsmc-swarm-fallback-mark' }, '∞'),
              h('span', { className: 'dsmc-swarm-picker-main' },
                h('span', { className: 'dsmc-swarm-picker-name' }, '跟随全局默认（继承）'),
                h('span', { className: 'dsmc-swarm-picker-sub' }, '不指定渠道和模型，使用 Swarm 全局默认模型')),
              !hasPinned ? h(Icon, { name: 'check', size: 15, className: 'dsmc-swarm-accent-icon' }) : null,
            ) : null,
            hasPinned && !currentFound ? h('div', { className: 'dsmc-swarm-picker-keep' },
              h(Icon, { name: 'info', size: 13 }),
              h('span', null, `当前为 ${current.provider} / ${current.model}（不在目录中，保留原值；点下方可更换）`)) : null,
            filtered.map((e) => {
              const pid = entryProviderId(e)
              const mid = e.model?.id || ''
              const selected = hasPinned && current.provider === pid && current.model === mid
              return h('button', {
                key: e.key || `${pid}:${mid}`,
                type: 'button',
                className: 'dsmc-swarm-picker-row' + (selected ? ' is-selected' : ''),
                onClick: () => onSelect(e),
              },
                h(BrandMark, { entry: e, size: 24 }),
                h('span', { className: 'dsmc-swarm-picker-main' },
                  h('span', { className: 'dsmc-swarm-picker-name' }, e.model?.name || mid),
                  h('span', { className: 'dsmc-swarm-picker-sub' }, `${pid} / ${mid}`)),
                selected ? h(Icon, { name: 'check', size: 15, className: 'dsmc-swarm-accent-icon' }) : null,
              )
            }),
            filtered.length === 0 ? h('div', { className: 'dsmc-empty' }, '没有匹配的模型') : null),
        ),
      )
    }

    function SwarmRoleCard({ roleId, role, entries, roleMap, onPatch, onRemove }) {
      const [personaOpen, setPersonaOpen] = useState(false)
      const [pickerMode, setPickerMode] = useState(null) // null | 'primary' | 'fallback'
      const isBuiltin = SWARM_BUILTIN_ROLES.includes(roleId)
      const primaryPinned = !!(role.provider && role.model)
      const primaryEntry = primaryPinned ? roleMap.get(`${role.provider}\n${role.model}`) : null
      const fallbacks = Array.isArray(role.fallbacks) ? role.fallbacks : []
      const efforts = SWARM_EFFORTS.some(x => x.value === (role.reasoningEffort || ''))
        ? SWARM_EFFORTS
        : [...SWARM_EFFORTS, { value: role.reasoningEffort, label: role.reasoningEffort }]

      const moveFallback = (index, delta) => {
        const target = index + delta
        if (target < 0 || target >= fallbacks.length) return
        const next = [...fallbacks]
        const tmp = next[index]
        next[index] = next[target]
        next[target] = tmp
        onPatch({ fallbacks: next })
      }

      return h('div', { className: 'dsmc-swarm-role', 'data-role-id': roleId },
        h('div', { className: 'dsmc-swarm-role-head' },
          h('div', { className: 'dsmc-swarm-role-title' },
            h('span', { className: 'dsmc-swarm-role-name' }, isBuiltin && SWARM_ROLE_CN[roleId] ? (role.label && role.label !== SWARM_ROLE_CN[roleId] ? `${SWARM_ROLE_CN[roleId]} · ${role.label}` : SWARM_ROLE_CN[roleId]) : (role.label || roleId)),
            h('code', { className: 'dsmc-swarm-mono-tag' }, roleId)),
          onRemove ? h('button', {
            type: 'button',
            className: 'dsmc-swarm-link-btn is-danger',
            onClick: onRemove,
            title: '从草稿中移除该自定义角色（保存后生效）',
          }, '删除') : null),
        h('div', { className: 'dsmc-swarm-field' },
          h('div', { className: 'dsmc-swarm-field-label' },
            h('span', null, '主模型'),
            primaryPinned ? h('button', {
              type: 'button',
              className: 'dsmc-swarm-link-btn',
              onClick: () => onPatch({ provider: undefined, model: undefined }),
            }, '改为继承') : h('span', { className: 'dsmc-swarm-field-hint' }, '留空用 Swarm 全局默认')),
          h('button', {
            type: 'button',
            className: 'dsmc-swarm-model-btn' + (primaryPinned ? '' : ' is-inherit'),
            onClick: () => setPickerMode('primary'),
            'data-picker-open': `${roleId}:primary`,
          },
            primaryPinned
              ? (primaryEntry
                ? h(BrandMark, { entry: primaryEntry, size: 26 })
                : h('span', { className: 'dsmc-swarm-fallback-mark' }, swarmCleanText(role.model, 4).slice(0, 1).toUpperCase() || 'M'))
              : h('span', { className: 'dsmc-swarm-fallback-mark' }, '∞'),
            h('span', { className: 'dsmc-swarm-model-btn-text' },
              h('span', { className: 'dsmc-swarm-model-btn-name' }, primaryPinned ? (primaryEntry?.model?.name || role.model) : '跟随全局默认（继承）'),
              primaryPinned ? h('span', { className: 'dsmc-swarm-model-btn-sub' }, `${role.provider} / ${role.model}`) : null),
            h(Icon, { name: 'chevron', size: 13, className: 'dsmc-chevron' }))),
        h('div', { className: 'dsmc-swarm-grid2' },
          h('div', { className: 'dsmc-swarm-field' },
            h('div', { className: 'dsmc-swarm-field-label' }, h('span', null, '思考强度')),
            h('select', {
              className: 'dsmc-swarm-select',
              value: role.reasoningEffort || '',
              onChange: (ev) => onPatch({ reasoningEffort: ev.target.value || undefined }),
              'data-field': `${roleId}:effort`,
            }, efforts.map(o => h('option', { key: o.value || '__inherit__', value: o.value }, o.label)))),
          h('div', { className: 'dsmc-swarm-field' },
            h('div', { className: 'dsmc-swarm-field-label' }, h('span', null, '角色并发上限'), h('span', { className: 'dsmc-swarm-field-hint' }, '1–64')),
            h('input', {
              type: 'number',
              min: 1,
              max: 64,
              step: 1,
              className: 'dsmc-swarm-input',
              placeholder: '留空继承全局',
              value: role.maxConcurrent ?? '',
              onChange: (ev) => {
                const raw = ev.target.value
                if (raw === '') { onPatch({ maxConcurrent: undefined }); return }
                const n = Number(raw)
                onPatch({ maxConcurrent: Number.isFinite(n) ? Math.trunc(n) : undefined })
              },
              'data-field': `${roleId}:maxConcurrent`,
            }))),
        h('div', { className: 'dsmc-swarm-field dsmc-swarm-fb-field' },
          h('div', { className: 'dsmc-swarm-field-label' },
            h('span', null, '回退链 ', h('span', { className: 'dsmc-swarm-field-hint' }, `${fallbacks.length}/16 · 失败按序切换`)),
            h('button', {
              type: 'button',
              className: 'dsmc-swarm-add-btn-inline',
              disabled: fallbacks.length >= 16,
              onClick: () => setPickerMode('fallback'),
              'data-add-fallback': roleId,
            }, '+ 添加回退'))),
        fallbacks.length > 0 ? h('div', { className: 'dsmc-swarm-fb-list' },
          fallbacks.map((f, i) => {
            const fEntry = roleMap.get(`${f.provider}\n${f.model}`)
            return h('div', { key: `${f.provider}:${f.model}:${i}`, className: 'dsmc-swarm-fb-item' },
              h('span', { className: 'dsmc-swarm-fb-idx' }, String(i + 1)),
              fEntry ? h(BrandMark, { entry: fEntry, size: 20 }) : h('span', { className: 'dsmc-swarm-fallback-mark is-sm' }, swarmCleanText(f.model, 4).slice(0, 1).toUpperCase()),
              h('span', { className: 'dsmc-swarm-fb-text' },
                h('span', { className: 'dsmc-swarm-fb-name' }, f.model),
                h('span', { className: 'dsmc-swarm-fb-prov' }, `${f.provider}${f.reasoningEffort ? ' · ' + f.reasoningEffort : ''}`)),
              h('button', { type: 'button', className: 'dsmc-swarm-mini-btn', disabled: i === 0, title: '上移', onClick: () => moveFallback(i, -1) }, '↑'),
              h('button', { type: 'button', className: 'dsmc-swarm-mini-btn', disabled: i === fallbacks.length - 1, title: '下移', onClick: () => moveFallback(i, 1) }, '↓'),
              h('button', {
                type: 'button',
                className: 'dsmc-swarm-mini-btn',
                title: '移除回退',
                onClick: () => onPatch({ fallbacks: fallbacks.filter((_, idx) => idx !== i) }),
              }, '×'))
          })) : null,
        h('div', { className: 'dsmc-swarm-persona' },
          h('button', {
            type: 'button',
            className: 'dsmc-swarm-persona-toggle',
            'aria-expanded': personaOpen,
            onClick: () => setPersonaOpen(v => !v),
          },
            h(Icon, { name: 'chevron', size: 13, className: 'dsmc-chevron' + (personaOpen ? ' is-open' : '') }),
            h('span', null, '人设、显示名与职责说明'),
            role.persona ? h('span', { className: 'dsmc-swarm-field-hint' }, '已自定义人设') : null),
          personaOpen ? h('div', { className: 'dsmc-swarm-persona-body' },
            h('div', { className: 'dsmc-swarm-grid2' },
              h('div', { className: 'dsmc-swarm-field' },
                h('div', { className: 'dsmc-swarm-field-label' }, h('span', null, '显示名称')),
                h('input', {
                  type: 'text', maxLength: 256, className: 'dsmc-swarm-input', value: role.label || '',
                  onChange: (ev) => onPatch({ label: ev.target.value }),
                })),
              h('div', { className: 'dsmc-swarm-field' },
                h('div', { className: 'dsmc-swarm-field-label' }, h('span', null, '职责简述')),
                h('input', {
                  type: 'text', maxLength: 4096, className: 'dsmc-swarm-input', value: role.description || '', placeholder: '简短描述这个角色的职责',
                  onChange: (ev) => onPatch({ description: ev.target.value }),
                }))),
            h('div', { className: 'dsmc-swarm-field' },
              h('div', { className: 'dsmc-swarm-field-label' }, h('span', null, '人设提示词 (persona)'), h('span', { className: 'dsmc-swarm-field-hint' }, '留空用默认')),
              h('textarea', {
                rows: 3, maxLength: 32768, className: 'dsmc-swarm-textarea', value: role.persona || '',
                placeholder: '自定义系统人设提示（高级，通常保持默认即可）',
                onChange: (ev) => onPatch({ persona: ev.target.value || undefined }),
              }))) : null),
        pickerMode ? h(SwarmModelPicker, {
          title: pickerMode === 'primary' ? `选择「${role.label || roleId}」主模型` : `为「${role.label || roleId}」添加回退模型`,
          entries,
          current: pickerMode === 'primary' ? { provider: role.provider, model: role.model } : undefined,
          allowInherit: pickerMode === 'primary',
          onClose: () => setPickerMode(null),
          onSelect: (entry) => {
            if (pickerMode === 'primary') {
              if (!entry) onPatch({ provider: undefined, model: undefined })
              else onPatch({ provider: entryProviderId(entry), model: entry.model.id })
            } else if (entry) {
              onPatch({ fallbacks: [...fallbacks, { provider: entryProviderId(entry), model: entry.model.id }] })
            }
            setPickerMode(null)
          },
        }) : null,
      )
    }

    // Session cache for Swarm panel: survives leaving/re-entering the Swarm tab inside the same
    // open menu (zero refetch, zero spinner, unsaved draft preserved). Cleared on every menu open
    // so closing & reopening the picker always reads the latest Swarm configuration.
    let swarmPanelCache = null
    function resetSwarmPanelCache() { swarmPanelCache = null }
    function getSwarmPanelCache() { return swarmPanelCache }

    // Scheme D crossfade via native View Transitions, scoped to .dsmc-main-col only.
    let swarmVtScopeCount = 0
    function runSwarmNavTransition(applyChange, targetSwarm) {
      if (typeof document === 'undefined' || typeof document.startViewTransition !== 'function') {
        applyChange()
        return null
      }
      let cleaned = false
      const cleanScope = () => {
        if (cleaned) return
        cleaned = true
        window.clearTimeout(safetyTimer)
        swarmVtScopeCount = Math.max(0, swarmVtScopeCount - 1)
        if (swarmVtScopeCount === 0) document.documentElement.classList.remove('dsmc-vt-scope')
      }
      swarmVtScopeCount += 1
      document.documentElement.classList.add('dsmc-vt-scope')
      const safetyTimer = window.setTimeout(cleanScope, 1500)
      const flushSync = (ReactDOM && typeof ReactDOM.flushSync === 'function')
        ? (fn) => ReactDOM.flushSync(fn)
        : (fn) => fn()
      let vt = null
      try {
        vt = document.startViewTransition(() => {
          flushSync(() => applyChange())
          if (!targetSwarm) return undefined
          // On first uncached entry, hold old snapshot until Swarm data is ready (or timeout),
          // so the crossfade dissolves straight into the real panel without a skeleton flash.
          // Never await requestAnimationFrame here (paused during VT DOM update callback).
          return (async () => {
            const t0 = performance.now()
            while (performance.now() - t0 < 650) {
              const host = document.querySelector('.dsmc-swarm-content')
              if (host && host.getClientRects().length > 0) {
                if (host.querySelector('.dsmc-swarm-panel.is-ready') || host.querySelector('.dsmc-swarm-missing, .dsmc-swarm-state-error')) break
              }
              await new Promise(r => window.setTimeout(r, 12))
            }
          })()
        })
        if (vt && vt.finished && typeof vt.finished.then === 'function') {
          vt.finished.then(cleanScope, cleanScope)
          if (vt.ready && typeof vt.ready.catch === 'function') vt.ready.catch(() => {})
          if (vt.updateCallbackDone && typeof vt.updateCallbackDone.catch === 'function') vt.updateCallbackDone.catch(() => {})
        } else {
          cleanScope()
        }
      } catch (_) {
        try { applyChange() } catch (__) {}
        cleanScope()
      }
      return vt
    }

    function SwarmPanel({ sessionId, entries, useProjection, setTeamMode, onClosePanel }) {
      const cached = getSwarmPanelCache()
      const [view, setView] = useState(() => (cached ? cached.view : { phase: 'loading', version: '', error: '' }))
      const [board, setBoard] = useState(() => (cached ? cached.board : null))
      const [serverLocked, setServerLocked] = useState(() => (cached ? cached.serverLocked : false))
      const [rolesDraft, setRolesDraft] = useState(() => (cached ? cached.rolesDraft : {}))
      const [lockIntent, setLockIntent] = useState(() => (cached ? cached.lockIntent : false))
      const lockNoteRef = useRef(cached ? cached.lockNote || '' : '')
      const [dirty, setDirty] = useState(() => (cached ? cached.dirty : false))
      const [presetLib, setPresetLib] = useState(() => (cached ? cached.presetLib : readSwarmPresetLib()))
      const [draftPresetId, setDraftPresetId] = useState(() => (cached ? cached.draftPresetId || '' : ''))
      const [presetForm, setPresetForm] = useState(() => (cached ? cached.presetForm || null : null))
      const [pendingSwitchId, setPendingSwitchId] = useState('')
      const [newRoleId, setNewRoleId] = useState(() => (cached ? cached.newRoleId || '' : ''))
      const [runtimeOpen, setRuntimeOpen] = useState(() => (cached ? !!cached.runtimeOpen : false))
      const [runtimeDraft, setRuntimeDraft] = useState(() => (cached ? cached.runtimeDraft : {}))
      const [runtimeWarn, setRuntimeWarn] = useState(() => (cached ? cached.runtimeWarn || '' : ''))
      const [runtimeError, setRuntimeError] = useState('')
      const [busy, setBusy] = useState('')
      const [toast, setToast] = useState('')
      const [panelError, setPanelError] = useState('')

      const swarmArmed = useSyncExternalStore(
        (cb) => SWARM_BRIDGE.subscribe(cb),
        () => !!(sessionId && SWARM_BRIDGE.isArmed(sessionId)),
        () => false,
      )
      const teamProjection = typeof useProjection === 'function' ? useProjection('agentTeam') : undefined
      const teamOn = !!(teamProjection && teamProjection.enabled)

      const roleMap = useMemo(() => {
        const m = new Map()
        for (const e of entries || []) {
          const pid = entryProviderId(e)
          const mid = e.model?.id
          if (pid && mid) {
            const k = `${pid}\n${mid}`
            if (!m.has(k)) m.set(k, e)
          }
        }
        return m
      }, [entries])

      useEffect(() => {
        if (!toast) return undefined
        const t = window.setTimeout(() => setToast(''), 4200)
        return () => window.clearTimeout(t)
      }, [toast])

      const draftTable = useMemo(
        () => buildDutyTablePayload(rolesDraft, serverLocked ? false : lockIntent === true, lockNoteRef.current || ''),
        [rolesDraft, lockIntent, serverLocked],
      )

      const loadAll = async () => {
        setBusy('load')
        setPanelError('')
        try {
          const health = await checkSwarmHealth()
          if (!health.installed) {
            setView({ phase: 'missing', version: '', error: '' })
            return
          }
          if (!health.healthy) {
            setView({ phase: 'error', version: health.version || '', error: health.error || 'Swarm 服务暂不可用' })
            return
          }
          const [bRes, rtRes] = await Promise.all([fetchSwarmBoard(), fetchSwarmDiskOverrides()])
          if (!bRes.ok) {
            if (bRes.status === 404) { setView({ phase: 'missing', version: '', error: '' }); return }
            setView({ phase: 'error', version: health.version || '', error: bRes.error })
            return
          }
          const b = bRes.board
          let lib = readSwarmPresetLib()
          if (lib.presets.length === 0) {
            const first = {
              id: newPresetId(),
              name: '默认编排',
              table: buildDutyTablePayload(b.roles || {}, b.override?.enabled === true, b.override?.note || ''),
              updatedAt: Date.now(),
            }
            lib = { activeId: first.id, presets: [first] }
            writeSwarmPresetLib(lib)
          }
          const active = lib.presets.find(p => p.id === lib.activeId) || lib.presets[0]
          const fromPreset = active && active.table?.roles
          const sourceRoles = fromPreset ? active.table.roles : (b.roles || {})
          const sLocked = b.override?.enabled === true
          const targetLock = fromPreset ? (active.table.override?.enabled === true) : sLocked
          const note = fromPreset ? (active.table.override?.note || '') : (b.override?.note || '')
          lockNoteRef.current = note

          setBoard(b)
          setView({ phase: 'ready', version: b.version || health.version || '', error: '' })
          setServerLocked(sLocked)
          setRolesDraft(roleDraftsFromSource(sourceRoles))
          setLockIntent(targetLock)
          setPresetLib(lib)
          setDraftPresetId(active ? active.id : '')
          setDirty(false)
          setPendingSwitchId('')
          setPresetForm(null)
          setRuntimeDraft(runtimeDraftFrom(b.runtime, rtRes.overrides))
          setRuntimeWarn(rtRes.available
            ? (rtRes.error ? `读取本地 runtime.json 提示：${rtRes.error}` : '')
            : '重启一次 DSH 后可读取本机已保存的全部隐藏覆盖项（当前未显示的 3 项按默认值预填）。')
          setRuntimeError('')
        } catch (err) {
          setView({ phase: 'error', version: '', error: err instanceof Error ? err.message : String(err) })
        } finally {
          setBusy('')
        }
      }

      useEffect(() => {
        if (!getSwarmPanelCache()) loadAll()
        // Only fetch when entering an uncached Swarm panel; never poll.
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [])

      // Keep session snapshot in sync after every committed render (hooks stay above early returns).
      useEffect(() => {
        if (view.phase !== 'ready') return
        swarmPanelCache = {
          view,
          board,
          serverLocked,
          rolesDraft,
          lockIntent,
          lockNote: lockNoteRef.current,
          dirty,
          presetLib,
          draftPresetId,
          presetForm,
          newRoleId,
          runtimeOpen,
          runtimeDraft,
          runtimeWarn,
        }
      })

      const persistLib = (lib) => {
        setPresetLib(lib)
        const ok = writeSwarmPresetLib(lib)
        if (!ok) setPanelError('写入本地预设库失败：浏览器存储空间可能已满')
      }

      const applyPresetToEditor = (p, lib) => {
        if (!p) return
        lockNoteRef.current = p.table?.override?.note || ''
        setRolesDraft(roleDraftsFromSource(p.table?.roles || {}))
        setLockIntent(p.table?.override?.enabled === true)
        setDraftPresetId(p.id)
        const nextLib = { ...lib, activeId: p.id }
        persistLib(nextLib)
        setDirty(false)
        setPresetForm(null)
        setPendingSwitchId('')
        setPanelError('')
      }

      const requestSwitchPreset = (id) => {
        if (!id || id === draftPresetId) return
        if (dirty) { setPendingSwitchId(id); return }
        const p = presetLib.presets.find(x => x.id === id)
        if (p) applyPresetToEditor(p, presetLib)
      }

      const patchRole = (roleId, patch) => {
        setRolesDraft(prev => ({ ...prev, [roleId]: { ...prev[roleId], ...patch } }))
        setDirty(true)
        setPanelError('')
      }

      const removeCustomRole = (roleId) => {
        if (SWARM_BUILTIN_ROLES.includes(roleId)) return
        setRolesDraft(prev => {
          const next = { ...prev }
          delete next[roleId]
          return next
        })
        setDirty(true)
        setToast(`已从草稿移除角色「${roleId}」，保存并应用后生效`)
      }

      const addCustomRole = () => {
        const raw = newRoleId.trim()
        const id = cleanCustomRoleId(raw)
        if (!id || !SWARM_SAFE_ROLE_ID.test(id) || SWARM_RESERVED_IDS.has(id)) {
          setPanelError('自定义角色 ID 需以字母或数字开头，只能包含字母、数字、- 或 _')
          return
        }
        if (Object.prototype.hasOwnProperty.call(rolesDraft, id)) {
          setPanelError(`角色「${id}」已存在`)
          return
        }
        setRolesDraft(prev => ({
          ...prev,
          [id]: { id, label: id, description: '', fallbacks: [] },
        }))
        setNewRoleId('')
        setDirty(true)
        setPanelError('')
        setToast(`已添加角色「${id}」，请为它选择主模型并保存`)
      }

      const resetDraftToServer = () => {
        if (!board) return
        lockNoteRef.current = board.override?.note || ''
        setRolesDraft(roleDraftsFromSource(board.roles || {}))
        setLockIntent(board.override?.enabled === true)
        setDirty(false)
        setPanelError('')
      }

      const savePresetAndApply = async () => {
        if (!board || busy === 'save') return false
        setBusy('save')
        setPanelError('')
        try {
          const effectiveLock = serverLocked ? false : lockIntent === true
          const tableForServer = buildDutyTablePayload(rolesDraft, effectiveLock, lockNoteRef.current || '')
          const tableForPreset = buildDutyTablePayload(rolesDraft, lockIntent === true, lockNoteRef.current || '')

          // Always upsert into a concrete preset so the preset library mirrors what is applied.
          let lib = presetLib
          let targetId = draftPresetId || lib.activeId
          let target = lib.presets.find(p => p.id === targetId)
          if (!target) {
            target = { id: newPresetId(), name: `编排 ${lib.presets.length + 1}`, table: tableForPreset, updatedAt: Date.now() }
            targetId = target.id
            lib = { activeId: targetId, presets: [...lib.presets, target] }
          } else {
            lib = {
              ...lib,
              activeId: targetId,
              presets: lib.presets.map(p => p.id === targetId ? { ...p, table: tableForPreset, updatedAt: Date.now() } : p),
            }
          }
          persistLib(lib)
          setDraftPresetId(targetId)

          const res = await postSwarmAction({ action: 'set-duty-table', table: tableForServer })
          const saved = res.table || tableForServer
          const nextServerLocked = saved.override?.enabled === true
          setBoard(prev => prev ? { ...prev, roles: saved.roles || tableForServer.roles, override: saved.override } : prev)
          setServerLocked(nextServerLocked)
          setRolesDraft(roleDraftsFromSource(saved.roles || tableForServer.roles))
          if (serverLocked && !nextServerLocked) setLockIntent(false)
          setDirty(false)
          setToast(serverLocked && !nextServerLocked ? '已解除锁定、保存当前预设并应用到 Swarm' : '已保存当前预设并应用到 Swarm')
          return true
        } catch (err) {
          setPanelError(err instanceof Error ? err.message : String(err))
          return false
        } finally {
          setBusy('')
        }
      }

      const saveRuntime = async () => {
        if (busy === 'runtime') return
        setRuntimeError('')
        let clean
        try {
          clean = parseRuntimeInputs(runtimeDraft)
        } catch (err) {
          setRuntimeError(err instanceof Error ? err.message : String(err))
          return
        }
        setBusy('runtime')
        try {
          await postSwarmAction({ action: 'set-runtime', runtime: clean })
          setToast('已保存 12 项运行时参数')
          const bRes = await fetchSwarmBoard()
          if (bRes.ok) setBoard(prev => prev ? { ...prev, ...bRes.board, roles: prev.roles, override: prev.override } : prev)
        } catch (err) {
          setRuntimeError(err instanceof Error ? err.message : String(err))
        } finally {
          setBusy('')
        }
      }

      const submitPresetForm = () => {
        const mode = presetForm?.mode
        const val = String(presetForm?.value || '').trim()
        if (mode === 'rename') {
          const targetId = presetForm.id
          const nextName = val || presetLib.presets.find(p => p.id === targetId)?.name || '未命名预设'
          persistLib({
            ...presetLib,
            presets: presetLib.presets.map(p => p.id === targetId ? { ...p, name: nextName.slice(0, 60) } : p),
          })
          setPresetForm(null)
          setToast(`已重命名为「${nextName.slice(0, 60)}」`)
          return
        }
        const name = (val || `预设 ${presetLib.presets.length + 1}`).slice(0, 60)
        const tableForPreset = buildDutyTablePayload(rolesDraft, lockIntent === true, lockNoteRef.current || '')
        const p = { id: newPresetId(), name, table: tableForPreset, updatedAt: Date.now() }
        const lib = { activeId: p.id, presets: [...presetLib.presets, p] }
        applyPresetToEditor(p, lib)
        setToast(mode === 'create' ? `已新建预设「${name}」（尚未应用到 Swarm，点上方按钮启用）` : `已另存为预设「${name}」`)
      }

      const deleteActivePreset = () => {
        const id = draftPresetId || presetLib.activeId
        const list = presetLib.presets
        if (list.length <= 1) {
          setToast('至少保留一套预设（可直接修改或重命名这套预设）')
          return
        }
        const remaining = list.filter(p => p.id !== id)
        const nextLib = { activeId: remaining[0].id, presets: remaining }
        applyPresetToEditor(remaining[0], nextLib)
        setToast('已删除所选预设')
      }

      const handleUseSwarm = async () => {
        if (busy || !sessionId) return
        setBusy('arm')
        setPanelError('')
        let switchedTeam = false
        try {
          const serverPayload = buildDutyTablePayload(board?.roles || {}, board?.override?.enabled === true, board?.override?.note || '')
          const needWrite = dirty || canonicalDutyTable(draftTable) !== canonicalDutyTable(serverPayload)
          if (needWrite) {
            setBusy('')
            const ok = await savePresetAndApply()
            if (!ok) { setBusy(''); return }
          }
          if (teamOn) {
            if (typeof setTeamMode === 'function') {
              const r = await setTeamMode(false)
              if (r && r.ok === false) throw new Error(r.error?.message || '关闭失败')
            } else {
              await SWARM_BRIDGE.setTeamEnabled(sessionId, false)
            }
            switchedTeam = true
          }
          SWARM_BRIDGE.arm(sessionId)
          onClosePanel?.()
          window.setTimeout(() => {
            SWARM_BRIDGE.focusComposer(sessionId)
            SWARM_BRIDGE.notifySession(
              sessionId,
              'info',
              switchedTeam
                ? '已关闭智能体团队协作，切换为 Swarm：直接输入目标并回车启动'
                : 'Swarm 已就绪：直接输入目标回车启动（点左下角 Swarm 选普通模型即可退出）',
            )
          }, 80)
        } catch (err) {
          setPanelError(err instanceof Error ? err.message : String(err))
        } finally {
          setBusy('')
        }
      }

      const handleExitSwarm = () => {
        SWARM_BRIDGE.disarm(sessionId)
        setToast('已退出 Swarm，本窗口输入框将恢复发送给普通模型')
      }

      if (view.phase === 'missing') {
        return h('div', { className: 'dsmc-swarm-panel' },
          h('div', { className: 'dsmc-swarm-missing' }, '未检测到 Swarm 插件'))
      }
      if (view.phase === 'error') {
        return h('div', { className: 'dsmc-swarm-panel' },
          h('div', { className: 'dsmc-swarm-state-error' },
            h('div', { className: 'dsmc-swarm-error-title' }, 'Swarm 插件暂时不可用'),
            h('div', { className: 'dsmc-swarm-error-text' }, view.error || '未知错误'),
            h('button', { type: 'button', className: 'dsmc-swarm-secondary-btn', onClick: () => loadAll(), disabled: busy === 'load' },
              busy === 'load' ? '正在重试…' : '重试')))
      }
      if (view.phase === 'loading') {
        const skBar = (w, hPx, extraClass) => h('div', { className: 'dsmc-sk-bar' + (extraClass ? ' ' + extraClass : ''), style: { width: w, height: hPx + 'px' } })
        return h('div', { className: 'dsmc-swarm-panel is-skeleton', 'aria-busy': 'true', 'aria-label': '正在加载 Swarm 面板骨架' },
          h('div', { className: 'dsmc-swarm-hero' },
            h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 } },
              h('div', null, skBar('210px', 16), h('div', { style: { height: 8 } }), skBar('270px', 11)),
              skBar('96px', 30, 'is-pill'),
            ),
          ),
          h('div', { className: 'dsmc-swarm-section' },
            skBar('64px', 13),
            h('div', { style: { display: 'flex', gap: 6, marginTop: 10 } }, skBar('96px', 28, 'is-pill'), skBar('120px', 28, 'is-pill'), skBar('88px', 28, 'is-pill')),
          ),
          h('div', { className: 'dsmc-swarm-section' },
            h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, skBar('72px', 13), skBar('56px', 26, 'is-pill')),
            h('div', { style: { marginTop: 10, display: 'flex', flexDirection: 'column', gap: 9 } },
              [0, 1, 2, 3].map((i) => h('div', { key: i, className: 'dsmc-swarm-role', style: { opacity: String(1 - i * 0.15) } },
                h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } }, skBar('52px', 15), skBar('120px', 12), skBar('68px', 16, 'is-pill')),
                h('div', { style: { marginTop: 12 } }, skBar('160px', 10)),
                h('div', { style: { marginTop: 7 } }, skBar('230px', 28, 'is-pill')),
              )),
            ),
          ),
        )
      }

      const roleIds = [
        ...SWARM_BUILTIN_ROLES.filter(id => Object.prototype.hasOwnProperty.call(rolesDraft, id)),
        ...Object.keys(rolesDraft).filter(id => !SWARM_BUILTIN_ROLES.includes(id)),
      ]
      const activePresetObj = presetLib.presets.find(p => p.id === draftPresetId) || presetLib.presets.find(p => p.id === presetLib.activeId)

      return h('div', { className: 'dsmc-swarm-panel is-ready', 'data-swarm-ready': '1' },
        // Top action hero
        h('div', { className: 'dsmc-swarm-hero' },
          h('div', { className: 'dsmc-swarm-hero-info' },
            h('div', { className: 'dsmc-swarm-hero-title' },
              h('span', { className: 'dsmc-swarm-status-dot' + (swarmArmed ? ' is-on' : '') }),
              h('span', { className: 'dsmc-swarm-title-text' }, swarmArmed ? 'Swarm 运行中' : 'Swarm 多智能体编排'),
              view.version ? h('span', { className: 'dsmc-swarm-version' }, `v${view.version}`) : null),
            h('div', { className: 'dsmc-swarm-hero-sub' }, swarmArmed
              ? '关闭本窗口后，在输入框正常打字回车即自动启动 Swarm；换回普通模型即可退出。'
              : '点「使用 Swarm」后关闭本窗口，在输入框正常打字回车即启动（默认用当前预设，不弹选择框）。')),
          h('div', { className: 'dsmc-swarm-hero-actions' },
            h('button', {
              type: 'button',
              className: 'dsmc-swarm-board-link',
              onClick: () => {
                onClosePanel?.()
                SWARM_BRIDGE.openNativeBoard(sessionId)
              },
              title: '关闭本窗口并打开聊天页原生的 Swarm 看板标签',
            }, '原版看板'),
            swarmArmed
              ? h('button', { type: 'button', className: 'dsmc-swarm-primary-btn is-exit', onClick: handleExitSwarm, 'data-swarm-exit': '1' }, '退出 Swarm · 恢复普通模型')
              : h('button', { type: 'button', className: 'dsmc-swarm-primary-btn', onClick: handleUseSwarm, disabled: !!busy, 'data-swarm-use': '1' }, busy === 'arm' ? '正在启用…' : '使用 Swarm'))),

        toast ? h('div', { className: 'dsmc-swarm-toast', role: 'status' }, toast) : null,
        panelError ? h('div', { className: 'dsmc-error dsmc-swarm-panel-error', role: 'alert' }, panelError) : null,

        // Preset bar
        h('div', { className: 'dsmc-swarm-section' },
          h('div', { className: 'dsmc-swarm-section-head is-preset' },
            h('span', { className: 'dsmc-swarm-section-title' }, '预设编排'),
            h('div', { className: 'dsmc-swarm-preset-tools' },
              h('select', {
                className: 'dsmc-swarm-select dsmc-swarm-preset-select',
                value: draftPresetId || activePresetObj?.id || '',
                onChange: (ev) => requestSwitchPreset(ev.target.value),
                'data-preset-select': '1',
              }, presetLib.presets.map(p => h('option', { key: p.id, value: p.id }, p.name))),
              h('button', { type: 'button', className: 'dsmc-swarm-secondary-btn is-sm', onClick: () => setPresetForm({ mode: 'create', value: '' }), title: '以当前面板配置新建一套预设' }, '新建'),
              h('button', { type: 'button', className: 'dsmc-swarm-secondary-btn is-sm', onClick: () => setPresetForm({ mode: 'saveAs', value: (activePresetObj?.name || '预设') + ' 副本' }) }, '另存为'),
              h('button', {
                type: 'button', className: 'dsmc-swarm-secondary-btn is-sm',
                onClick: () => setPresetForm({ mode: 'rename', id: draftPresetId || activePresetObj?.id, value: activePresetObj?.name || '' }),
              }, '重命名'),
              h('button', { type: 'button', className: 'dsmc-swarm-secondary-btn is-sm', onClick: deleteActivePreset }, '删除'))),

          presetForm ? h('div', { className: 'dsmc-swarm-inline-form' },
            h('input', {
              type: 'text',
              maxLength: 60,
              autoFocus: true,
              className: 'dsmc-swarm-input',
              placeholder: presetForm.mode === 'rename' ? '输入新名称' : '预设名称，如：免费省钱 / 旗舰高质量',
              value: presetForm.value,
              onChange: (ev) => setPresetForm({ ...presetForm, value: ev.target.value }),
              onKeyDown: (ev) => {
                ev.stopPropagation()
                if (ev.key === 'Enter') { ev.preventDefault(); submitPresetForm() }
                if (ev.key === 'Escape') { ev.preventDefault(); setPresetForm(null) }
              },
            }),
            h('button', { type: 'button', className: 'dsmc-swarm-secondary-btn is-sm', onClick: submitPresetForm }, '确定'),
            h('button', { type: 'button', className: 'dsmc-swarm-secondary-btn is-sm', onClick: () => setPresetForm(null) }, '取消')) : null,

          pendingSwitchId ? h('div', { className: 'dsmc-swarm-inline-confirm' },
            h('span', null, '当前有未保存修改，切换预设将丢弃这些修改。'),
            h('div', { className: 'dsmc-swarm-inline-form-actions' },
              h('button', {
                type: 'button', className: 'dsmc-swarm-secondary-btn is-sm',
                onClick: () => {
                  const p = presetLib.presets.find(x => x.id === pendingSwitchId)
                  if (p) applyPresetToEditor(p, presetLib)
                },
              }, '放弃修改并切换'),
              h('button', { type: 'button', className: 'dsmc-swarm-secondary-btn is-sm', onClick: () => setPendingSwitchId('') }, '取消'))) : null,

          h('div', { className: 'dsmc-swarm-lock-row' },
            h('label', { className: 'dsmc-swarm-check-label' },
              h('input', {
                type: 'checkbox',
                checked: serverLocked ? false : lockIntent,
                disabled: serverLocked,
                onChange: (ev) => { setLockIntent(ev.target.checked); setDirty(true) },
                'data-lock-checkbox': '1',
              }),
              h('span', null, '锁定此分工表（override）')),
            serverLocked
              ? h('span', { className: 'dsmc-swarm-lock-warn' }, '当前已锁定：按 Swarm 原版规则，点保存会自动先解锁再写入。')
              : h('span', { className: 'dsmc-swarm-field-hint' }, '勾选后锁定表不可被直接覆盖，需先解锁'))),

        // Roles
        h('div', { className: 'dsmc-swarm-section' },
          h('div', { className: 'dsmc-swarm-section-head' },
            h('div', { className: 'dsmc-swarm-section-title-wrap' },
              h('span', { className: 'dsmc-swarm-section-title' }, `角色分工（${roleIds.length}）`),
              dirty ? h('span', { className: 'dsmc-swarm-dirty-badge' }, '有未保存修改') : null),
            h('div', { className: 'dsmc-swarm-preset-tools' },
              dirty ? h('button', { type: 'button', className: 'dsmc-swarm-secondary-btn is-sm', onClick: resetDraftToServer }, '还原生效配置') : null,
              h('button', {
                type: 'button',
                className: 'dsmc-swarm-secondary-btn is-primary-ghost',
                onClick: savePresetAndApply,
                disabled: !!busy,
                'data-save-apply': '1',
              }, busy === 'save' ? '正在保存…' : (serverLocked ? '解锁、保存并应用' : '保存预设并应用')))),

          roleIds.map(id => h(SwarmRoleCard, {
            key: id,
            roleId: id,
            role: rolesDraft[id],
            entries,
            roleMap,
            onPatch: (patch) => patchRole(id, patch),
            onRemove: SWARM_BUILTIN_ROLES.includes(id) ? null : () => removeCustomRole(id),
          })),

          h('div', { className: 'dsmc-swarm-add-role' },
            h('input', {
              type: 'text',
              maxLength: 128,
              className: 'dsmc-swarm-input',
              placeholder: '新增自定义角色 ID（如 writer、debugger）',
              value: newRoleId,
              onChange: (ev) => setNewRoleId(ev.target.value),
              onKeyDown: (ev) => {
                ev.stopPropagation()
                if (ev.key === 'Enter') { ev.preventDefault(); addCustomRole() }
              },
            }),
            h('button', { type: 'button', className: 'dsmc-swarm-secondary-btn is-sm', onClick: addCustomRole, 'data-add-role': '1' }, '添加角色'))),

        // Runtime parameters
        h('div', { className: 'dsmc-swarm-section' },
          h('div', { className: 'dsmc-swarm-section-head' },
            h('button', {
              type: 'button',
              className: 'dsmc-swarm-collapse-toggle',
              'aria-expanded': runtimeOpen,
              onClick: () => setRuntimeOpen(v => !v),
              'data-runtime-toggle': '1',
            },
              h(Icon, { name: 'chevron', size: 14, className: 'dsmc-chevron' + (runtimeOpen ? ' is-open' : '') }),
              h('span', { className: 'dsmc-swarm-section-title' }, '运行时参数（并发 / 重试 / 超时 12 项）')),
            runtimeOpen ? h('button', {
              type: 'button',
              className: 'dsmc-swarm-secondary-btn is-primary-ghost',
              onClick: saveRuntime,
              disabled: !!busy,
              'data-save-runtime': '1',
            }, busy === 'runtime' ? '保存中…' : '保存运行时参数') : null),
          runtimeOpen ? h('div', { className: 'dsmc-swarm-runtime-body' },
            runtimeError ? h('div', { className: 'dsmc-error' }, runtimeError) : null,
            h('div', { className: 'dsmc-swarm-grid2' },
              SWARM_RUNTIME_FIELDS.map(f => h('div', { key: f.key, className: 'dsmc-swarm-field' },
                h('div', { className: 'dsmc-swarm-field-label' },
                  h('span', null, f.label),
                  h('span', { className: 'dsmc-swarm-field-hint' }, `默认 ${f.def}`)),
                h('input', {
                  type: 'number',
                  min: f.min,
                  max: f.max,
                  step: f.step,
                  className: 'dsmc-swarm-input',
                  value: runtimeDraft[f.key] ?? '',
                  onChange: (ev) => setRuntimeDraft(prev => ({ ...prev, [f.key]: ev.target.value })),
                  'data-runtime-key': f.key,
                }),
                h('div', { className: 'dsmc-swarm-field-range' }, `范围 ${f.min} – ${f.max}（留空恢复默认）`)))),
            runtimeWarn ? h('div', { className: 'dsmc-swarm-runtime-note' }, runtimeWarn) : null) : null,
        ),
      )
    }
