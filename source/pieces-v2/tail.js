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