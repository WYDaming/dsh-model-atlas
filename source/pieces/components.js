/* ---------- Rendering: rows, detail, advisor, compare, picker ---------- */

    function CompanyMark({ brand, size = 32 }) {
      const iconKey = brand && brand.icon && BRAND_ICONS[brand.icon] ? brand.icon : ''
      const short = textOf(brand && brand.short) || 'M'
      const color = (brand && brand.color) || '#8E8E93'
      if (iconKey) {
        return h('span', {
          className: 'dsmc-brand dsmc-brand-icon dsmc-company-mark',
          style: { width: size, height: size, '--dsmc-brand': color },
          'aria-hidden': true,
        }, h('img', {
          className: 'dsmc-brand-img',
          src: BRAND_ICONS[iconKey],
          alt: '',
          draggable: false,
        }))
      }
      return h('span', {
        className: 'dsmc-brand dsmc-company-mark',
        style: { width: size, height: size, '--dsmc-brand': color, fontSize: short.length > 1 ? Math.round(size * 0.34) : Math.round(size * 0.4) },
        'aria-hidden': true,
      }, short.toUpperCase())
    }

    function ScoreBadge({ metric, inline }) {
      if (!metric) return null
      const extra = inline ? ' is-inline' : ''
      if (metric.nonChat) {
        return h('span', {
          className: `dsmc-score-pill is-na${extra}`,
          'data-tip': metric.nonChat.note,
        }, metric.nonChat.kind === 'video' ? '视频' : '路由')
      }
      if (metric.measured) {
        return h('span', {
          className: `dsmc-score-pill is-measured${extra}`,
          'data-tip': `实测综合分 ${metric.composite.toFixed(1)} · 第 ${metric.rank}/${metric.measuredTotal} 名 · 权重覆盖率 ${Math.round(metric.coverage * 100)}%`,
        },
          h('span', { className: 'dsmc-score-num' }, metric.composite.toFixed(1)),
          h('span', { className: 'dsmc-score-rank' }, `#${metric.rank}`),
        )
      }
      if (metric.estimated) {
        return h('span', {
          className: `dsmc-score-pill is-est${extra}`,
          'data-tip': `估算分 ${metric.estimate.value.toFixed(1)}（${metric.estimate.reason}）· 非实测，不参与实测排名`,
        },
          h('span', { className: 'dsmc-score-num' }, `~${metric.estimate.value.toFixed(1)}`),
          h('span', { className: 'dsmc-score-est-tag' }, '估算'),
        )
      }
      return h('span', {
        className: `dsmc-score-pill is-na${extra}`,
        'data-tip': '暂无足够的实测分项',
      }, metric.aa !== null ? `AA ${metric.aa}` : '—')
    }

    const PROBE_ROUTE = '/dsh-model-atlas/probe'
    const PROBE_STATE_META = {
      available: { label: '可用', tone: 'ok' },
      rate_limited: { label: '限流', tone: 'warn' },
      busy: { label: '繁忙', tone: 'warn' },
      timeout: { label: '超时', tone: 'bad' },
      unavailable: { label: '不可用', tone: 'bad' },
      auth: { label: '未授权', tone: 'bad' },
      unsupported: { label: '不支持探测', tone: 'idle' },
      unknown: { label: '未检测', tone: 'idle' },
      probing: { label: '检测中', tone: 'probing' },
    }

    function formatClock(ts) {
      const n = Number(ts)
      if (!Number.isFinite(n) || n <= 0) return ''
      const d = new Date(n)
      if (Number.isNaN(d.getTime())) return ''
      const now = new Date()
      const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
      return d.toDateString() === now.toDateString()
        ? hm
        : `${d.getMonth() + 1}/${d.getDate()} ${hm}`
    }

    function effectiveProbeState(record, now) {
      if (!record || !record.state) return 'unknown'
      if (Number.isFinite(record.expiresAt) && record.expiresAt <= now) return 'unknown'
      return record.state
    }

    function describeProbe(record, probing, now) {
      if (probing) {
        return {
          status: 'probing',
          label: '检测中',
          tone: 'probing',
          detail: '正在发送最小请求检测…',
          sub: '',
          tip: '正在检测这个模型是否可用…',
        }
      }
      const state = effectiveProbeState(record, now)
      const meta = PROBE_STATE_META[state] || PROBE_STATE_META.unknown
      if (!record || state === 'unknown') {
        const expired = !!(record && Number.isFinite(record.expiresAt) && record.expiresAt <= now)
        const detail = expired ? '上次结果已过期' : '点「探测」查看当前可用性'
        const sub = expired ? formatClock(record.at) : ''
        return {
          status: 'unknown',
          label: '未检测',
          tone: 'idle',
          detail,
          sub,
          tip: expired && sub ? `上次结果已过期（${sub}）· 点「探测」重新检测` : '尚未检测 · 点「探测」查看当前可用性',
        }
      }
      const detailBits = []
      if (state === 'available' && Number.isFinite(record.latencyMs)) detailBits.push(`响应 ${record.latencyMs} ms`)
      if (record.detail && (state !== 'available' || record.code === 'EMPTY_RESPONSE')) detailBits.push(record.detail)
      if ((state === 'rate_limited' || state === 'busy') && Number.isFinite(record.resetAt)) {
        detailBits.push(`预计 ${formatClock(record.resetAt)} 恢复`)
      }
      const detail = detailBits.join(' · ') || '已检测'
      const sourceLabel = record.source === 'account' ? '账号池预检' : '主动探测'
      const sub = record.at ? `${formatClock(record.at)} ${sourceLabel}` : sourceLabel
      return {
        status: state,
        label: meta.label,
        tone: meta.tone,
        detail,
        sub,
        tip: `${meta.label} · ${detail} · ${sub}`,
      }
    }

    async function fetchProbeState(jobId) {
      const res = await fetch(`${PROBE_ROUTE}${jobId ? `?job=${encodeURIComponent(jobId)}` : ''}`, {
        headers: { accept: 'application/json' },
        cache: 'no-store',
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json || json.ok === false) {
        throw new Error((json && json.error) || `探测接口 HTTP ${res.status}`)
      }
      return json
    }

    async function postProbe(body) {
      const res = await fetch(PROBE_ROUTE, {
        method: 'POST',
        headers: { accept: 'application/json', 'content-type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json || json.ok === false) {
        throw new Error((json && json.error) || `探测接口 HTTP ${res.status}`)
      }
      return json
    }

    function mergeProbeHealth(prev, incoming) {
      if (!incoming || typeof incoming !== 'object') return prev
      let next = prev
      for (const [key, record] of Object.entries(incoming)) {
        if (!record || typeof record !== 'object' || typeof record.state !== 'string') continue
        const old = prev[key]
        if (old
          && old.at === record.at
          && old.state === record.state
          && old.expiresAt === record.expiresAt
          && old.code === record.code
          && old.latencyMs === record.latencyMs
          && old.detail === record.detail
          && old.resetAt === record.resetAt) continue
        if (next === prev) next = { ...prev }
        if (!old || (record.at || 0) >= (old.at || 0)) next[key] = record
      }
      return next
    }

    const ModelRow = React.memo(function ModelRow({ entry, index, metric, selected, pending, favorite, compared, compareDisabled, kbActive, probeRecord, probing = false, probeStatus = 'unknown', probeTip = '', probeLabel = '', probeTone = 'idle', onToggleFavorite, onToggleCompare, onChoose, onInfo }) {
      const m = entry.model
      const probeInfo = useMemo(() => {
        if (probeRecord !== undefined || probing) return describeProbe(probeRecord || null, !!probing, Date.now())
        return { status: probeStatus, tip: probeTip, label: probeLabel, tone: probeTone }
      }, [probeRecord, probing, probeStatus, probeTip, probeLabel, probeTone])
      const subtitleParts = [entry.classification.platformName]
      if (m.description && typeof m.description === 'string') {
        const desc = m.description.split('·').map(x => x.trim()).filter(Boolean).slice(0, 2).join(' · ')
        if (desc) subtitleParts.push(desc)
      }
      return h('div', {
        className: `dsmc-row${selected ? ' is-selected' : ''}${compared ? ' is-compared' : ''}${kbActive ? ' is-kb' : ''}`,
        role: 'option',
        'aria-selected': selected,
      },
        h('div', {
          className: `dsmc-row-main${pending ? ' is-busy' : ''}`,
          role: 'button',
          tabIndex: 0,
          'aria-label': `选择 ${m.name}`,
          onClick: () => onChoose(entry),
          onKeyDown: (event) => {
            if (event.target !== event.currentTarget) return
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              onChoose(entry)
            }
          },
        },
          h('span', {
            className: `dsmc-row-mark is-${probeInfo.status}`,
            'data-tip': probeInfo.tip || undefined,
          },
            h(BrandMark, { entry }),
            h('span', { className: 'dsmc-probe-dot', 'aria-hidden': true }),
          ),
          h('span', { className: 'dsmc-row-copy' },
            h('span', { className: 'dsmc-row-title-line' },
              h('button', {
                type: 'button',
                className: 'dsmc-row-name-btn',
                'data-tip': '点击查看详细介绍、实测分项、模态与客观评价',
                'aria-label': `查看 ${m.name} 的详情`,
                onClick: (event) => {
                  event.stopPropagation()
                  event.preventDefault()
                  onInfo(entry.key)
                },
              },
                h('span', { className: 'dsmc-row-name' }, m.name),
                h(Icon, { name: 'info', size: 12, className: 'dsmc-row-info' }),
              ),
              entry.free && h('span', { className: 'dsmc-free-tag' }, '免费'),
              m.badge && !entry.free && textOf(m.badge.text)
                ? h('span', { className: 'dsmc-badge' }, textOf(m.badge.text))
                : null,
              probeInfo.label && (probeInfo.tone === 'warn' || probeInfo.tone === 'bad')
                ? h('span', { className: `dsmc-probe-tag is-${probeInfo.tone}` }, probeInfo.label)
                : null,
            ),
            h('span', { className: 'dsmc-row-sub-line' },
              h(ScoreBadge, { metric, inline: true }),
              h('span', { className: 'dsmc-row-sub', 'data-tip': subtitleParts.join(' · ') }, subtitleParts.join(' · ')),
            ),
          ),
          h('button', {
            type: 'button',
            className: `dsmc-cmp-toggle${compared ? ' is-on' : ''}`,
            disabled: compareDisabled && !compared,
            'data-tip': compared ? '移出对比' : compareDisabled ? '最多同时对比 3 款，请先移出一款' : '加入并排对比',
            'aria-label': compared ? `把 ${m.name} 移出对比` : `把 ${m.name} 加入对比`,
            'aria-pressed': compared,
            onClick: (event) => {
              event.stopPropagation()
              event.preventDefault()
              onToggleCompare(entry.key)
            },
          }, h(Icon, { name: compared ? 'check' : 'compare', size: 13 })),
          h('span', { className: 'dsmc-row-state' },
            pending
              ? h('span', { className: 'dsmc-spinner', 'aria-label': '切换中' })
              : selected
                ? h('span', { className: 'dsmc-check-badge' },
                    h(Icon, { name: 'check', size: 11, className: 'dsmc-check' }))
                : h('span', { className: 'dsmc-check-ring' },
                    h(Icon, { name: 'check', size: 10, className: 'dsmc-check dsmc-check-ghost' })),
          ),
        ),
        h('button', {
          type: 'button',
          className: `dsmc-fav${favorite ? ' is-on' : ''}`,
          'data-tip': favorite ? '取消收藏' : '收藏置顶',
          'aria-label': favorite ? '取消收藏' : '收藏',
          'aria-pressed': favorite,
          onClick: (event) => {
            event.stopPropagation()
            onToggleFavorite(entry.key)
          },
        }, h(Icon, { name: 'star', size: 15 })),
      )
    })

    function ModalityChips({ items, kind }) {
      return h('div', { className: 'dsmc-mod-chips' },
        items.map(item => {
          const state = item.capability === true ? 'is-on' : item.capability === false ? 'is-off' : 'is-unknown'
          const word = item.capability === true ? '支持' : item.capability === false ? '不支持' : '未声明'
          return h('span', { key: item.key, className: `dsmc-mod-chip ${state}` },
            h('span', { className: 'dsmc-mod-chip-name' }, item.label),
            h('span', { className: 'dsmc-mod-chip-state' }, word),
            kind === 'input' && item.channel !== null
              ? h('span', { className: `dsmc-mod-channel${item.channel ? ' is-yes' : ' is-no'}` }, item.channel ? '渠道有' : '渠道无')
              : null,
          )
        }),
      )
    }

    function ratingBars(metric) {
      const rows = []
      const add = (key, label, rawValue, norm, rank, total, weight, note, missing) => {
        rows.push({ key, label, rawValue, norm, rank, total, weight, note, missing: !!missing })
      }
      add('aa', 'AA 智能指数', metric.aa !== null ? String(metric.aa) : '暂无', metric.aa, metric.aaRank, metric.totals.aa, '50%', 'Artificial Analysis Intelligence Index，0–100', metric.aa === null)
      rows.push({ key: 'agent', label: 'Agent 任务', rawValue: '暂无', norm: null, rank: null, total: null, weight: '20%', note: '公开源暂无可用分项，按已有权重重新归一', missing: true })
      add('arena', 'Arena 对战', metric.arena !== null ? `${metric.arena} Elo` : '暂无', metric.arenaNorm, metric.arenaRank, metric.totals.arena, '20%', 'Arena Elo 换算：(Elo − 1000) ÷ 6，0–100', metric.arena === null)
      add('code', '代码能力', metric.code !== null ? String(metric.code) : '暂无', metric.code, metric.codeRank, metric.totals.code, '10%', 'Coding Index，0–100', metric.code === null)
      return rows
    }

    function ModelDetail({ entry, metric, view, entries, guide, currentMetric, currentName, selected, pending, compared, compareDisabled, probeInfo, onBack, onChoose, onToggleCompare, onTest }) {
      const m = entry.model
      const info = guide.modalityInfo
      const capInText = info.hasCapability
        ? (info.input.filter(i => i.capability).map(i => i.label).join('、') || '未声明')
        : '未收录 OpenRouter 档案'
      const capOutText = info.hasCapability
        ? (info.output.filter(i => i.capability).map(i => i.label).join('、') || '未声明')
        : '未收录 OpenRouter 档案'
      const channelInText = info.channelRaw
        ? `渠道声明「${info.channelRaw}」→ ${info.input.filter(i => i.channel).map(i => i.label).join('、') || '未识别'}输入`
        : '渠道未单独声明输入模态'
      const channelOutText = info.hasCapability && info.output.some(i => i.capability && i.key !== 'text')
        ? '渠道未单独声明；非文本输出按 OpenRouter 能力口径标注'
        : '渠道未单独声明输出模态，DSH 对话默认按文本输出处理'
      const peers = siblingModels(entry, metric, view, entries || [])

      let deltaNode = null
      if (selected) {
        deltaNode = h('span', { className: 'dsmc-score-delta is-current' }, '当前正在使用')
      } else if (currentMetric && currentMetric.measured && metric.measured) {
        const diff = metric.composite - currentMetric.composite
        deltaNode = h('span', { className: `dsmc-score-delta${diff >= 0 ? ' is-up' : ' is-down'}` },
          `比当前 ${currentName} ${diff >= 0 ? '高' : '低'} ${Math.abs(diff).toFixed(1)} 分`)
      } else if (currentMetric && currentMetric.measured && metric.estimated) {
        deltaNode = h('span', { className: 'dsmc-score-delta' },
          `当前 ${currentName} 实测 ${currentMetric.composite.toFixed(1)} 分；本模型为估算值，不参与实测比较`)
      } else {
        deltaNode = h('span', { className: 'dsmc-score-delta' }, '当前模型暂无实测综合分，无法计算差值')
      }

      const coveragePct = Math.round(metric.coverage * 100)
      const included = []
      if (metric.aa !== null) included.push('AA 50%')
      if (metric.arena !== null) included.push('Arena 20%')
      if (metric.code !== null) included.push('代码 10%')

      const breakdown = ratingBars(metric)
      const feel = guide.usageFeel || null

      return h('div', { className: 'dsmc-detail' },
        h('div', { className: 'dsmc-detail-top' },
          h('button', { type: 'button', className: 'dsmc-detail-back', onClick: onBack },
            h(Icon, { name: 'back', size: 14 }),
            h('span', null, '返回列表'),
          ),
          h('div', { className: 'dsmc-detail-top-right' },
            selected
              ? h('span', { className: 'dsmc-detail-current' },
                  h(Icon, { name: 'check', size: 11 }),
                  h('span', null, '使用中'))
              : null,
            h('button', {
              type: 'button',
              className: `dsmc-cmp-btn${compared ? ' is-on' : ''}`,
              disabled: compareDisabled && !compared,
              title: compared ? '移出并排对比' : compareDisabled ? '最多同时对比 3 款' : '加入并排对比',
              onClick: onToggleCompare,
            },
              h(Icon, { name: compared ? 'check' : 'compare', size: 13 }),
              h('span', null, compared ? '已加入对比' : '加入对比'),
            ),
          ),
        ),
        h('div', { className: 'dsmc-detail-hero' },
          h(BrandMark, { entry, size: 46 }),
          h('div', { className: 'dsmc-detail-head-copy' },
            h('div', { className: 'dsmc-detail-name-line' },
              h('span', { className: 'dsmc-detail-name' }, m.name),
              entry.free ? h('span', { className: 'dsmc-free-tag' }, '免费') : null,
              m.badge && !entry.free && textOf(m.badge.text)
                ? h('span', { className: 'dsmc-badge' }, textOf(m.badge.text))
                : null,
            ),
            h('div', { className: 'dsmc-detail-tagline' }, guide.tagline),
          ),
        ),
        h('div', { className: `dsmc-detail-probe is-${probeInfo?.tone || 'idle'}` },
          h('span', { className: 'dsmc-probe-dot', 'aria-hidden': true }),
          h('span', { className: 'dsmc-detail-probe-copy' },
            h('span', { className: 'dsmc-detail-probe-label' }, probeInfo?.label || '未检测'),
            probeInfo?.detail ? h('span', { className: 'dsmc-detail-probe-detail' }, probeInfo.detail) : null,
            probeInfo?.sub ? h('span', { className: 'dsmc-detail-probe-sub' }, probeInfo.sub) : null,
          ),
          h('button', {
            type: 'button',
            className: 'dsmc-probe-test',
            disabled: probeInfo?.status === 'probing',
            onClick: onTest,
          }, probeInfo?.status === 'probing' ? '测试中…' : '测试这个模型'),
        ),
        h('div', { className: 'dsmc-detail-chips' },
          guide.facts.map(([label, value]) => h('span', { key: label, className: 'dsmc-chip' },
            h('span', { className: 'dsmc-chip-key' }, label),
            h('span', { className: 'dsmc-chip-val' }, value),
          )),
        ),

        metric.nonChat
          ? h('section', { className: 'dsmc-scorecard is-na' },
              h('div', { className: 'dsmc-scorecard-main' },
                h('span', { className: 'dsmc-scorecard-big is-text' }, metric.nonChat.label),
              ),
              h('div', { className: 'dsmc-scorecard-meta' },
                h('div', { className: 'dsmc-scorecard-line' }, metric.nonChat.note),
              ),
            )
          : metric.measured
            ? h('section', { className: 'dsmc-scorecard is-measured' },
                h('div', { className: 'dsmc-scorecard-main' },
                  h('span', { className: 'dsmc-scorecard-big' }, metric.composite.toFixed(1)),
                  h('span', { className: 'dsmc-scorecard-max' }, '/ 100'),
                ),
                h('div', { className: 'dsmc-scorecard-meta' },
                  h('div', { className: 'dsmc-scorecard-rankline' },
                    h('span', { className: 'dsmc-scorecard-rank' }, `综合第 ${metric.rank} 名`),
                    h('span', { className: 'dsmc-scorecard-total' }, `共 ${metric.measuredTotal} 款完整实测`),
                    h('span', { className: 'dsmc-score-tag is-measured' }, '实测'),
                  ),
                  h('div', { className: 'dsmc-scorecard-line' }, deltaNode),
                  h('div', { className: 'dsmc-scorecard-line' },
                    `权重覆盖率 ${coveragePct}% · 已计入 ${included.join(' + ') || '无'}${metric.missing.length ? `；缺 ${metric.missing.join('、')}` : ''}`),
                ),
                h('div', { className: 'dsmc-scorecard-note' },
                  '综合分 = AA 50% + Agent 20% + Arena 20% + 代码 10%；Agent 分项暂无公开数据源时，其余分项按已有权重重新归一。排名只与完整实测模型比较。'),
              )
            : h('section', { className: 'dsmc-scorecard is-est' },
                h('div', { className: 'dsmc-scorecard-main' },
                  h('span', { className: 'dsmc-scorecard-big' }, metric.estimate.value.toFixed(1)),
                  h('span', { className: 'dsmc-scorecard-max' }, '/ 100'),
                  h('span', { className: 'dsmc-score-tag is-est' }, '估算'),
                ),
                h('div', { className: 'dsmc-scorecard-meta' },
                  h('div', { className: 'dsmc-scorecard-rankline' },
                    h('span', { className: 'dsmc-scorecard-rank is-est' }, '暂无完整实测'),
                    h('span', { className: 'dsmc-scorecard-total' }, `置信度：${metric.estimate.confidence === 'low' ? '低' : '中'}`),
                  ),
                  h('div', { className: 'dsmc-scorecard-line' }, deltaNode),
                  h('div', { className: 'dsmc-scorecard-line' },
                    metric.estimate.anchorName
                      ? `估算依据：同族实测锚点 ${metric.estimate.anchorName}（${metric.estimate.anchorScore.toFixed(1)} 分，第 ${metric.estimate.anchorRank} 名）${metric.estimate.adjust ? ` · 档位修正 ${metric.estimate.adjust > 0 ? '+' : ''}${metric.estimate.adjust}` : ' · 同档位不修正'}`
                      : `估算依据：${metric.estimate.reason}`),
                  metric.metricCount > 0
                    ? h('div', { className: 'dsmc-scorecard-line' },
                        `已录得 ${metric.metricCount} 项单项实测（${[metric.aa !== null ? 'AA' : '', metric.arena !== null ? 'Arena' : '', metric.code !== null ? '代码' : ''].filter(Boolean).join('、')}）；综合实测至少需要 2 项，因此综合分仅为估算。`)
                    : null,
                ),
                h('div', { className: 'dsmc-scorecard-note' },
                  '估算规则：同族实测（旗舰取最高、轻量取最低）± 档位差（轻量 −8 / 旗舰 +4 / 推理 +2 / 代码专精 0 / 免费 −4），限制在 20–95；无同族实测时以 45 为基准并标低置信。估算分不参与实测排名与选型推荐的前列。'),
              ),

        metric.nonChat ? null : h('section', { className: 'dsmc-detail-section' },
          h('div', { className: 'dsmc-detail-label' }, '实测分项与排名'),
          h('div', { className: 'dsmc-breakdown' },
            h('div', { className: 'dsmc-bd-row is-head' },
              h('span', { className: 'dsmc-bd-name' }, '指标'),
              h('span', { className: 'dsmc-bd-value' }, '数值'),
              h('span', { className: 'dsmc-bd-track' }, ''),
              h('span', { className: 'dsmc-bd-rank' }, '排名'),
              h('span', { className: 'dsmc-bd-weight' }, '权重'),
            ),
            breakdown.map(row => h('div', { key: row.key, className: `dsmc-bd-row${row.missing ? ' is-missing' : ''}` },
              h('span', { className: 'dsmc-bd-name' }, row.label),
              h('span', { className: 'dsmc-bd-value' }, row.rawValue),
              h('span', { className: 'dsmc-bd-track', title: row.note },
                h('span', {
                  className: `dsmc-bd-fill${row.missing ? ' is-missing' : ''}`,
                  style: { width: `${row.missing || row.norm === null ? 0 : Math.max(3, Math.min(100, row.norm))}%` },
                }),
              ),
              h('span', { className: 'dsmc-bd-rank' }, row.rank ? `#${row.rank}/${row.total}` : '—'),
              h('span', { className: 'dsmc-bd-weight' }, row.weight),
            )),
          ),
          h('div', { className: 'dsmc-detail-scale' },
            '每项都先换算到 0–100：AA 与代码分原值即 0–100；Arena Elo 用 (Elo − 1000) ÷ 6；排名为全部公开可测模型中的位置（不是只在你本地模型里）。'),
        ),

        metric.nonChat ? null : h('section', { className: 'dsmc-detail-section' },
          h('div', { className: 'dsmc-detail-label' }, '速度、价格与性价比'),
          h('div', { className: 'dsmc-facts-grid' },
            h('div', { className: 'dsmc-fact' },
              h('span', { className: 'dsmc-fact-key' }, '输出速度'),
              h('span', { className: 'dsmc-fact-val' }, metric.speed !== null && metric.speed > 0 ? `${Math.round(metric.speed)} tok/s` : '暂无实测'),
              h('span', { className: 'dsmc-fact-sub' }, metric.speedRank ? `第 ${metric.speedRank} / ${metric.totals.speed} 名` : '榜单未收录速度'),
            ),
            h('div', { className: 'dsmc-fact' },
              h('span', { className: 'dsmc-fact-key' }, '价格（输入 / 输出）'),
              h('span', { className: 'dsmc-fact-val' }, metric.priceIn !== null || metric.priceOut !== null
                ? `${formatPrice(metric.priceIn)} / ${formatPrice(metric.priceOut)}`
                : (entry.free ? '免费渠道' : '暂无价格')),
              h('span', { className: 'dsmc-fact-sub' }, entry.free ? '当前渠道免费；标价仅供参考' : '每百万 token，渠道倍率另计'),
            ),
            h('div', { className: 'dsmc-fact' },
              h('span', { className: 'dsmc-fact-key' }, '性价比指数'),
              h('span', { className: 'dsmc-fact-val' }, metric.valueScore !== null
                ? (metric.valueFree ? '100（免费）' : String(metric.valueScore))
                : '暂无'),
              h('span', { className: 'dsmc-fact-sub' }, metric.valueScore !== null
                ? `第 ${metric.valueRank} / ${metric.totals.value} 名 · 综合分 ÷ 混合价，不进综合分`
                : '需先有完整实测综合分'),
            ),
            h('div', { className: 'dsmc-fact' },
              h('span', { className: 'dsmc-fact-key' }, '上下文窗口'),
              h('span', { className: 'dsmc-fact-val' }, formatContext(metric.ctxK)),
              h('span', { className: 'dsmc-fact-sub' }, metric.ctxK ? '来自榜单 / 渠道说明' : '渠道未声明'),
            ),
          ),
        ),

        h('section', { className: 'dsmc-detail-section' },
          h('div', { className: 'dsmc-detail-label' }, '支持哪些模态（输入 / 输出分开看）'),
          h('div', { className: 'dsmc-mod-block' },
            h('div', { className: 'dsmc-mod-head' }, h('span', { className: 'dsmc-mod-title' }, '输入'), h('span', { className: 'dsmc-mod-desc' }, `能力口径：${capInText}`)),
            h(ModalityChips, { items: info.input, kind: 'input' }),
            h('div', { className: 'dsmc-mod-source' }, channelInText),
          ),
          h('div', { className: 'dsmc-mod-block' },
            h('div', { className: 'dsmc-mod-head' }, h('span', { className: 'dsmc-mod-title' }, '输出'), h('span', { className: 'dsmc-mod-desc' }, `能力口径：${capOutText}`)),
            h(ModalityChips, { items: info.output, kind: 'output' }),
            h('div', { className: 'dsmc-mod-source' }, channelOutText),
          ),
          h('div', { className: 'dsmc-detail-scale' },
            '“支持 / 不支持”来自 OpenRouter 模型档案的输入、输出模态声明；“渠道有 / 渠道无”来自你当前 DSH 渠道的模型说明。两者口径可能不一致，以实际发送结果为准。DSH 输入框目前能直接发送文字和图片附件，音频、视频、文件即使模型支持，也不代表宿主界面能直接上传。'),
        ),

        h('section', { className: 'dsmc-detail-section' },
          h('div', { className: 'dsmc-detail-label' }, '详细简介'),
          h('p', { className: 'dsmc-detail-text' }, guide.intro),
          peers.length > 0
            ? h('div', { className: 'dsmc-family-peers' },
                h('span', { className: 'dsmc-family-label' }, '同系列实测'),
                peers.map(peer => h('span', { key: peer.name, className: 'dsmc-family-peer' },
                  `${peer.name} ${peer.composite.toFixed(1)}（#${peer.rank}）`)),
              )
            : null,
        ),

        feel
          ? h('section', { className: 'dsmc-detail-section' },
              h('div', { className: 'dsmc-feel-card' },
                h('div', { className: 'dsmc-feel-head' },
                  h('span', { className: 'dsmc-feel-title' }, '上手体感'),
                  h('span', { className: 'dsmc-feel-badge' }, feel.levelLabel || '有依据推断'),
                ),
                h('p', { className: 'dsmc-feel-text' }, feel.feel),
                feel.bestFor || feel.avoid
                  ? h('div', { className: 'dsmc-feel-rows' },
                      feel.bestFor
                        ? h('div', { className: 'dsmc-feel-row' },
                            h('span', { className: 'dsmc-feel-key is-good' }, '更适合'),
                            h('span', { className: 'dsmc-feel-val' }, feel.bestFor),
                          )
                        : null,
                      feel.avoid
                        ? h('div', { className: 'dsmc-feel-row' },
                            h('span', { className: 'dsmc-feel-key is-warn' }, '注意'),
                            h('span', { className: 'dsmc-feel-val' }, feel.avoid),
                          )
                        : null,
                    )
                  : null,
                h('div', { className: 'dsmc-feel-source' }, `依据：${feel.evidence || '官方 / 榜单 / 社区'} · 更新 ${feel.updated || '2026-12'}`),
              ),
            )
          : null,

        h('div', { className: 'dsmc-detail-cols' },
          h('div', { className: 'dsmc-detail-card is-good' },
            h('div', { className: 'dsmc-detail-card-title' }, '优势'),
            h('ul', { className: 'dsmc-detail-list' },
              guide.strengths.map((text, i) => h('li', { key: i }, text))),
          ),
          h('div', { className: 'dsmc-detail-card is-warn' },
            h('div', { className: 'dsmc-detail-card-title' }, '局限'),
            h('ul', { className: 'dsmc-detail-list' },
              guide.limits.map((text, i) => h('li', { key: i }, text))),
          ),
        ),

        h('section', { className: 'dsmc-detail-verdict' },
          h('div', { className: 'dsmc-detail-label' }, '客观评价'),
          h('p', null, guide.verdict),
          h('div', { className: 'dsmc-detail-note' }, guide.note),
        ),

        h('div', { className: 'dsmc-detail-actions' },
          h('button', {
            type: 'button',
            className: 'dsmc-detail-primary',
            disabled: pending || selected,
            onClick: onChoose,
          }, pending ? '切换中…' : selected ? '当前正在使用' : '使用此模型'),
          h('button', { type: 'button', className: 'dsmc-detail-ghost', onClick: onBack }, '返回列表'),
        ),
      )
    }

    function AdvisorPick({ item, index, pendingKey, onUse, onOpenDetail }) {
      const entry = item.entry
      const metric = item.metric
      const measured = !!metric.measured
      return h('div', { className: `dsmc-pick${index === 0 && measured ? ' is-best' : ''}` },
        h('span', { className: 'dsmc-pick-rank' }, String(index + 1)),
        h(BrandMark, { entry, size: 34 }),
        h('div', { className: 'dsmc-pick-copy' },
          h('button', {
            type: 'button',
            className: 'dsmc-pick-name',
            title: '查看完整简介与评价',
            onClick: () => onOpenDetail(entry),
          },
            h('span', { className: 'dsmc-pick-name-text' }, entry.model.name),
            entry.free ? h('span', { className: 'dsmc-free-tag' }, '免费') : null,
            index === 0 && measured ? h('span', { className: 'dsmc-pick-best' }, '最推荐') : null,
            measured && metric.coverage < 0.8
              ? h('span', { className: 'dsmc-pick-warn', title: '综合分覆盖率不足 80%，排名仅供参考' }, `覆盖 ${Math.round(metric.coverage * 100)}%`)
              : null,
          ),
          h('div', { className: 'dsmc-pick-reason' }, item.reason),
          h('div', { className: 'dsmc-pick-sub', title: `${entry.classification.platformName} · 综合第 ${metric.rank}/${metric.measuredTotal}` },
            `${entry.classification.platformName} · 综合 ${metric.composite.toFixed(1)} 分 · 覆盖率 ${Math.round(metric.coverage * 100)}%`),
        ),
        h('span', { className: `dsmc-pick-score${measured ? '' : ' is-est'}` },
          h('b', null, measured ? metric.composite.toFixed(1) : `~${metric.estimate.value.toFixed(1)}`),
          h('i', null, measured ? `#${metric.rank}` : '估算'),
        ),
        h('button', {
          type: 'button',
          className: 'dsmc-pick-use',
          disabled: !!pendingKey,
          onClick: () => onUse(entry),
        }, pendingKey === entry.key ? '切换中…' : '选用'),
      )
    }

    function ModelAdvisor({ pick, results, pendingKey, onPick, onClose, onBack, onUse, onOpenDetail }) {
      const scenario = ADVISOR_SCENARIOS.find(s => s.key === pick) || ADVISOR_SCENARIOS[0]
      const close = onClose || onBack || (() => {})
      const measuredList = (results.measured || []).slice(0, 3)
      return h('div', { className: 'dsmc-advisor-pop', role: 'dialog', 'aria-label': '按场景推荐模型' },
        h('div', { className: 'dsmc-apop-head' },
          h('span', { className: 'dsmc-apop-title' }, '按场景推荐'),
          h('span', { className: 'dsmc-apop-badge' }, '实测优先 · 前 3 名'),
          h('button', { type: 'button', className: 'dsmc-apop-close', 'aria-label': '关闭推荐', onClick: close },
            h(Icon, { name: 'close', size: 13 })),
        ),
        h('div', { className: 'dsmc-scenarios', role: 'tablist', 'aria-label': '使用场景' },
          ADVISOR_SCENARIOS.map(s => h('button', {
            key: s.key,
            type: 'button',
            role: 'tab',
            'aria-selected': s.key === scenario.key,
            className: `dsmc-scenario${s.key === scenario.key ? ' is-active' : ''}`,
            onClick: () => onPick(s.key),
          }, s.label)),
        ),
        h('div', { className: 'dsmc-apop-note' }, scenario.note),
        measuredList.length > 0
          ? h('div', { className: 'dsmc-apop-list' },
            measuredList.map((item, index) => {
              const entry = item.entry
              const metric = item.metric
              return h('div', { key: entry.key, className: `dsmc-apick${index === 0 ? ' is-best' : ''}` },
                h('span', { className: 'dsmc-apick-rank' }, String(index + 1)),
                h(BrandMark, { entry, size: 26 }),
                h('div', { className: 'dsmc-apick-copy' },
                  h('button', { type: 'button', className: 'dsmc-apick-name', title: '查看详情', onClick: () => onOpenDetail(entry) },
                    h('span', { className: 'dsmc-apick-name-text' }, entry.model.name),
                    entry.free ? h('span', { className: 'dsmc-free-tag' }, '免费') : null,
                    index === 0 ? h('span', { className: 'dsmc-pick-best' }, '最推荐') : null,
                  ),
                  h('div', { className: 'dsmc-apick-reason' }, item.reason),
                ),
                h('span', { className: 'dsmc-apick-score' }, metric.composite.toFixed(1)),
                h('button', {
                  type: 'button',
                  className: 'dsmc-apick-use',
                  disabled: !!pendingKey,
                  onClick: () => onUse(entry),
                }, pendingKey === entry.key ? '…' : '选用'),
              )
            }),
          )
          : h('div', { className: 'dsmc-apop-empty' },
            scenario.requireImage
              ? '当前没有实测完整且明确支持图片输入的型号，可换一个场景。'
              : '这个场景暂时没有完整实测的模型，换个场景试试。'),
        h('div', { className: 'dsmc-apop-foot' }, '仅使用当前榜单可核对的实测分项排序；点模型名看详情。'),
      )
    }

    function modalitySummary(metric, kind) {
      const info = modalityRows(metric)
      const list = kind === 'input' ? info.input : info.output
      const names = list.filter(item => item.capability === true).map(item => item.label)
      if (names.length > 0) return names.join('、')
      if (kind === 'input' && info.channelRaw) {
        const chan = list.filter(item => item.channel === true).map(item => item.label)
        return chan.length ? `${chan.join('、')}（渠道）` : '未声明'
      }
      return info.hasCapability ? '未声明' : '暂无资料'
    }

    function buildCompareRows() {
      const fmt = (v) => v === null || v === undefined ? '暂无' : String(v)
      return [
        {
          label: '综合分',
          value: m => m.nonChat ? '不计分' : m.measured ? m.composite.toFixed(1) : m.estimated ? `${m.estimate.value.toFixed(1)}（估算）` : (m.aa !== null ? `AA ${m.aa}` : '暂无'),
          sub: m => m.measured ? `第 ${m.rank} / ${m.measuredTotal} · 覆盖 ${Math.round(m.coverage * 100)}%` : m.estimated ? '不参与实测排名' : (m.nonChat ? m.nonChat.label : '实测分项不足'),
          best: m => m.measured ? m.composite : null,
          eligible: m => m.measured,
          higher: true,
        },
        {
          label: 'AA 智能指数',
          value: m => fmt(m.aa),
          sub: m => m.aa !== null ? `第 ${m.aaRank} / ${m.totals.aa}` : '',
          best: m => m.aa,
          eligible: m => m.measured && m.aa !== null,
          higher: true,
        },
        {
          label: '代码能力',
          value: m => fmt(m.code),
          sub: m => m.code !== null ? `第 ${m.codeRank} / ${m.totals.code}` : '',
          best: m => m.code,
          eligible: m => m.measured && m.code !== null,
          higher: true,
        },
        {
          label: 'Arena Elo',
          value: m => m.arena !== null ? String(m.arena) : '暂无',
          sub: m => m.arenaNorm !== null ? `换算 ${m.arenaNorm.toFixed(1)} · 第 ${m.arenaRank} / ${m.totals.arena}` : '',
          best: m => m.arena,
          eligible: m => m.measured && m.arena !== null,
          higher: true,
        },
        {
          label: '输出速度',
          value: m => m.speed !== null && m.speed > 0 ? `${Math.round(m.speed)} tok/s` : '暂无',
          sub: m => m.speedRank ? `第 ${m.speedRank} / ${m.totals.speed}` : '',
          best: m => m.speed !== null && m.speed > 0 ? m.speed : null,
          eligible: m => m.speed !== null && m.speed > 0,
          higher: true,
        },
        {
          label: '输入价',
          value: m => formatPrice(m.priceIn),
          sub: m => '每百万 token',
          best: m => m.priceIn,
          eligible: m => m.measured && m.priceIn !== null,
          higher: false,
        },
        {
          label: '输出价',
          value: m => formatPrice(m.priceOut),
          sub: m => '每百万 token',
          best: m => m.priceOut,
          eligible: m => m.measured && m.priceOut !== null,
          higher: false,
        },
        {
          label: '性价比',
          value: m => m.valueScore !== null ? (m.valueFree ? '100（免费）' : String(m.valueScore)) : '暂无',
          sub: m => m.valueScore !== null ? `第 ${m.valueRank} / ${m.totals.value}` : '',
          best: m => m.valueScore,
          eligible: m => m.measured && m.valueScore !== null,
          higher: true,
        },
        {
          label: '上下文',
          value: m => formatContext(m.ctxK),
          sub: m => '来自榜单 / 渠道',
          best: m => m.ctxK,
          eligible: m => !!m.ctxK,
          higher: true,
        },
        {
          label: '输入模态',
          value: m => modalitySummary(m, 'input'),
          sub: m => m.channelInput ? `渠道：${m.channelInput.raw}` : '',
          best: null,
        },
        {
          label: '输出模态',
          value: m => modalitySummary(m, 'output'),
          sub: m => m.nonChat ? m.nonChat.label : '渠道未单独声明',
          best: null,
        },
        {
          label: '数据口径',
          value: m => m.nonChat ? m.nonChat.label : m.measured ? `实测 · 覆盖 ${Math.round(m.coverage * 100)}%` : m.estimated ? `估算 · ${m.estimate.confidence === 'low' ? '低置信' : '中置信'}` : '暂无实测',
          sub: m => m.estimated ? m.estimate.reason : m.measured && m.missing.length ? `缺 ${m.missing.join('、')}（Agent 暂无公开源）` : '',
          best: null,
        },
      ]
    }

    function ModelCompare({ items, onRemove, onOpenDetail, onBack }) {
      const rows = buildCompareRows()
      return h('div', { className: 'dsmc-compare' },
        h('div', { className: 'dsmc-detail-top' },
          h('button', { type: 'button', className: 'dsmc-detail-back', onClick: onBack },
            h(Icon, { name: 'back', size: 14 }),
            h('span', null, '返回列表'),
          ),
          h('span', { className: 'dsmc-advisor-badge' }, `并排对比 · ${items.length} / 3`),
        ),
        h('div', { className: 'dsmc-compare-head' },
          h('div', { className: 'dsmc-compare-title' }, '最多 3 款模型逐行对比'),
          h('div', { className: 'dsmc-compare-sub' }, '每行绿色底为该行最优；只有实测数据参与最优判定，估算不参与，缺项显示“暂无”。'),
        ),
        h('div', { className: 'dsmc-compare-scroll' },
          h('div', { className: 'dsmc-cmp-grid', style: { '--dsmc-cols': String(items.length) } },
            h('div', { className: 'dsmc-cmp-row is-head' },
              h('div', { className: 'dsmc-cmp-label' }, ''),
              items.map(({ entry }) => h('div', { key: entry.key, className: 'dsmc-cmp-col-head' },
                h('div', { className: 'dsmc-cmp-head-top' },
                  h(BrandMark, { entry, size: 28 }),
                  h('button', {
                    type: 'button',
                    className: 'dsmc-cmp-remove',
                    title: '移出对比',
                    'aria-label': `把 ${entry.model.name} 移出对比`,
                    onClick: () => onRemove(entry.key),
                  }, h(Icon, { name: 'close', size: 11 })),
                ),
                h('button', {
                  type: 'button',
                  className: 'dsmc-cmp-name',
                  title: '查看完整详情',
                  onClick: () => onOpenDetail(entry),
                }, entry.model.name),
                h('div', { className: 'dsmc-cmp-platform' }, entry.classification.platformName),
                entry.free ? h('span', { className: 'dsmc-free-tag' }, '免费') : null,
              )),
            ),
            rows.map(row => {
              let bestSet = new Set()
              if (row.best) {
                const values = []
                items.forEach(({ metric }, index) => {
                  if (row.eligible && !row.eligible(metric)) return
                  const val = row.best(metric)
                  if (val === null || val === undefined || !Number.isFinite(val)) return
                  values.push({ index, val })
                })
                if (values.length >= 2) {
                  const target = row.higher ? Math.max(...values.map(v => v.val)) : Math.min(...values.map(v => v.val))
                  values.forEach(v => { if (Math.abs(v.val - target) < 1e-9) bestSet.add(v.index) })
                }
              }
              return h('div', { key: row.label, className: 'dsmc-cmp-row' },
                h('div', { className: 'dsmc-cmp-label' }, row.label),
                items.map(({ entry, metric }, index) => h('div', {
                  key: entry.key,
                  className: `dsmc-cmp-cell${bestSet.has(index) ? ' is-best' : ''}`,
                },
                  h('span', { className: `dsmc-cmp-main${metric.estimated && row.label === '综合分' ? ' is-est' : ''}` }, row.value(metric)),
                  row.sub ? h('span', { className: 'dsmc-cmp-sub' }, row.sub(metric) || '') : null,
                )),
              )
            }),
          ),
        ),
        h('div', { className: 'dsmc-compare-foot' },
          '综合分 = AA 50% + Agent 20% + Arena 20% + 代码 10%；Agent 暂无公开数据源时按已有分项重新归一。价格单位 $/百万 token，越低越好；估算分只作参考，不参与最优判定。'),
      )
    }

    const FILTER_DEFS = [
      { key: 'available', label: '仅看可用', tip: '只显示最近探测结果为可用的模型' },
      { key: 'free', label: '免费', tip: '只看免费通道模型' },
      { key: 'measured', label: '有实测分', tip: '有足够公开实测分项，显示蓝色综合分与排名' },
      { key: 'vision', label: '支持图片', tip: '输入模态支持图片（OpenRouter 声明或渠道声明）' },
      { key: 'audio', label: '支持音频', tip: '输入模态支持音频（OpenRouter 声明或渠道声明）' },
      { key: 'long', label: '长上下文', tip: '上下文窗口 ≥ 128K' },
      { key: 'cheap', label: '低价格', tip: '混合价 ≤ $1 / 百万 token（输入 3 : 输出 1）' },
    ]

    function supportsInputModality(metric, modalityKey) {
      const cap = modalityCapability(metric)
      if (cap && cap.in.has(modalityKey)) return true
      const channel = metric && metric.channelInput && metric.channelInput.mods
      return Array.isArray(channel) && channel.includes(modalityKey)
    }

    function matchesFilter(entry, metric, filterKey, probeStatus) {
      if (filterKey === 'available') return probeStatus === 'available'
      if (filterKey === 'free') return !!entry.free
      if (!metric) return false
      if (filterKey === 'measured') return !!metric.measured
      if (filterKey === 'vision') return supportsInputModality(metric, 'image')
      if (filterKey === 'audio') return supportsInputModality(metric, 'audio')
      if (filterKey === 'long') return typeof metric.ctxK === 'number' && metric.ctxK >= 128
      if (filterKey === 'cheap') {
        if (metric.priceIn === null || metric.priceIn === undefined) return false
        if (metric.priceOut === null || metric.priceOut === undefined) return false
        return (metric.priceIn * 3 + metric.priceOut) / 4 <= 1
      }
      return true
    }

    function EffortTube({ levels, value, disabled, busy = false, onPick, ariaLabel = '推理强度', dockMode = false }) {
      const list = Array.isArray(levels) ? levels : []
      const [pendingId, setPendingId] = useState(null)
      const timerRef = useRef(0)
      const aliveRef = useRef(true)
      const lastValueRef = useRef(value)
      useEffect(() => {
        if (pendingId === null) {
          lastValueRef.current = value
          return
        }
        if (String(value) !== String(lastValueRef.current)) {
          if (timerRef.current) {
            clearTimeout(timerRef.current)
            timerRef.current = 0
          }
          setPendingId(null)
        }
        lastValueRef.current = value
      }, [value, pendingId])
      useEffect(() => {
        aliveRef.current = true
        return () => {
          aliveRef.current = false
          if (timerRef.current) {
            clearTimeout(timerRef.current)
            timerRef.current = 0
          }
        }
      }, [])
      if (list.length === 0) return null
      const shown = pendingId !== null ? pendingId : value
      const pick = (level) => {
        const id = String(level.id)
        if (disabled || busy || pendingId !== null || id === String(shown)) return
        if (timerRef.current) clearTimeout(timerRef.current)
        setPendingId(id)
        timerRef.current = setTimeout(() => {
          timerRef.current = 0
          if (aliveRef.current) setPendingId(prev => (prev === id ? null : prev))
        }, 1500)
        const revert = () => {
          if (timerRef.current) {
            clearTimeout(timerRef.current)
            timerRef.current = 0
          }
          if (aliveRef.current) setPendingId(prev => (prev === id ? null : prev))
        }
        try {
          const result = onPick(level.id)
          if (result && typeof result.then === 'function') {
            result.then(ok => { if (ok === false) revert() }, revert)
          } else if (result === false) {
            revert()
          }
        } catch {
          revert()
        }
      }
      return h('div', {
        className: 'dsmc-efforts',
        role: 'group',
        'aria-label': ariaLabel,
      },
        list.map(level => {
          const active = String(level.id) === String(shown)
          const isPending = pendingId !== null && String(pendingId) === String(level.id)
          return h('button', {
            key: level.id,
            type: 'button',
            className: `dsmc-effort${active ? ' is-active' : ''}`,
            disabled: !!disabled,
            'aria-disabled': disabled || busy || pendingId !== null ? 'true' : undefined,
            'aria-busy': isPending ? 'true' : undefined,
            'aria-pressed': active,
            ...(dockMode
              ? { title: active ? '点击收起' : '切换并收起' }
              : { 'data-tip': '切换后会记住这个模型使用的推理强度' }),
            onClick: () => pick(level),
          }, level.name)
        }),
      )
    }

    const tipStore = { value: null, listeners: new Set() }
    function setTipValue(next) {
      if (tipStore.value === next) return
      tipStore.value = next
      for (const listener of tipStore.listeners) listener()
    }
    function subscribeTip(listener) {
      tipStore.listeners.add(listener)
      return () => { tipStore.listeners.delete(listener) }
    }
    function getTipSnapshot() { return tipStore.value }

    function TipLayer({ open }) {
      const tip = useSyncExternalStore(subscribeTip, getTipSnapshot)
      if (!open || !tip) return null
      return ReactDOM.createPortal(
        h('div', {
          className: `dsmc-tip${tip.below ? ' is-below' : ''}`,
          style: { left: tip.left, top: tip.top, bottom: tip.bottom },
          role: 'tooltip',
        }, tip.text),
        document.body,
      )
    }

    function TeamOrb({ teamProps, locked, popRef, onError }) {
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
          if (modelSelection.lastUsed !== null) {
            if (confirm) {
              closeConfirm()
              return
            }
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

      return h(React.Fragment, null,
        h('button', {
          ref: btnRef,
          type: 'button',
          className: `dsmc-team-orb${teamOn ? ' is-on' : ''}${pending ? ' is-pending' : ''}`,
          disabled: locked || pending || modelSelection === undefined,
          'aria-pressed': teamOn,
          'aria-label': `智能体团队协作：${teamOn ? '已开启' : '已关闭'}`,
          'data-tip': modelSelection === undefined
            ? '正在读取会话状态…'
            : teamOn
              ? '智能体团队协作 · 已开启（点击关闭）'
              : '智能体团队协作 · 已关闭（点击开启）',
          onClick: handleClick,
        },
          pending
            ? h('span', { className: 'dsmc-spinner dsmc-team-orb-spinner', 'aria-hidden': true })
            : h(Icon, { name: 'team', size: 16 }),
        ),
        confirm && confirmPos
          ? ReactDOM.createPortal(
            h('div', {
              ref: popRef,
              className: 'dsmc-team-pop',
              style: { left: confirmPos.left, bottom: confirmPos.bottom },
              role: 'alertdialog',
              'aria-label': '确认关闭智能体团队协作',
            },
              h('div', { className: 'dsmc-team-pop-title' }, '关闭智能体团队协作？'),
              h('p', { className: 'dsmc-team-pop-text' },
                '当前会话已经发起过模型请求。关闭后不会删除已有任务、子代理和聊天记录，只是后续不再使用团队模式。'),
              h('div', { className: 'dsmc-team-pop-actions' },
                h('button', {
                  type: 'button',
                  className: 'dsmc-detail-ghost',
                  onClick: closeConfirm,
                }, '取消'),
                h('button', {
                  type: 'button',
                  className: 'dsmc-team-danger',
                  disabled: pending,
                  onClick: () => { void applyTeamMode(false) },
                }, '确认关闭'),
              ),
            ),
            document.body,
          )
          : null,
      )
    }

    function sameKeyList(a, b) {
      if (a === b) return true
      if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false
      for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false
      return true
    }

    /* Single global hotkey (Alt+M) shared by all mounted selector instances so multiple
       conversation slots never open duplicate menus. */
    const SELECTOR_INSTANCES = new Set()
    let globalHotkeyBound = false
    function ensureGlobalHotkey() {
      if (globalHotkeyBound || typeof window === 'undefined') return
      globalHotkeyBound = true
      window.addEventListener('keydown', (event) => {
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

    function AtlasModelSelect(props) {
      const { locked, available, directory, load, select } = props
      const state = useSyncExternalStore(
        fn => directory.subscribe(fn),
        () => directory.getSnapshot(),
      )
      const bench = useSyncExternalStore(subscribeBench, getBenchSnapshot)
      const sessionId = props.sessionId || ''
      const swarmArmed = useSyncExternalStore(
        fn => SWARM_BRIDGE.subscribe(fn),
        () => !!(sessionId && SWARM_BRIDGE.isArmed(sessionId)),
        () => false,
      )

      const [open, setOpen] = useState(false)
      const [catalogReady, setCatalogReady] = useState(false)
      const [query, setQuery] = useState('')
      const [nav, setNav] = useState('all')
      const [folder, setFolder] = useState(null)
      const [brandFolder, setBrandFolder] = useState(null)
      const [favorites, setFavorites] = useState(() => readStorage(FAV_KEY, []))
      const [recent, setRecent] = useState(() => readStorage(RECENT_KEY, []))
      const [effortMap, setEffortMap] = useState(() => readObjectStorage(EFFORT_MAP_KEY))
      const [effortPref, setEffortPref] = useState(() => readObjectStorage(EFFORT_PREF_KEY))
      const [busyKey, setBusyKey] = useState(null)
      const effortBusyRef = useRef(false)
      const [actionError, setActionError] = useState('')
      const [notice, setNotice] = useState(null)
      const [pos, setPos] = useState(null)
      const [detailKey, setDetailKey] = useState(null)
      const [advisorOpen, setAdvisorOpen] = useState(false)
      const [advisorPick, setAdvisorPick] = useState('balanced')
      const [compareKeys, setCompareKeys] = useState([])
      const [compareOpen, setCompareOpen] = useState(false)
      const [filters, setFilters] = useState({})
      const [filtersOpen, setFiltersOpen] = useState(false)
      const [viewModes, setViewModes] = useState(() => readObjectStorage(VIEW_MODE_KEY))
      const [showNonChat, setShowNonChat] = useState(false)
      const [searchAll, setSearchAll] = useState(false)
      const [kbIndex, setKbIndex] = useState(0)
      const [probeHealth, setProbeHealth] = useState({})
      const [probeJob, setProbeJob] = useState(null)
      const [probeScopeKeys, setProbeScopeKeys] = useState([])

      const rootRef = useRef(null)
      const triggerRef = useRef(null)
      const menuRef = useRef(null)
      const contentRef = useRef(null)
      const searchRef = useRef(null)
      const teamPopRef = useRef(null)
      const composingRef = useRef(false)
      const actionsRef = useRef({})
      const openRef = useRef(open)
      openRef.current = open
      const scopeKeyRef = useRef('')
      const lastViewKeyRef = useRef('')
      const scrollMemRef = useRef(new Map())
      const skipKbScrollRef = useRef(false)
      const noticeTimerRef = useRef(0)
      const tipTargetRef = useRef(null)
      const tipTimerRef = useRef(0)
      const probeJobRef = useRef(null)
      probeJobRef.current = probeJob
      const handleChooseAction = useCallback((entry) => { if (actionsRef.current.choose) actionsRef.current.choose(entry) }, [])
      const handleFavoriteAction = useCallback((key) => { if (actionsRef.current.favorite) actionsRef.current.favorite(key) }, [])
      const handleCompareAction = useCallback((key) => { if (actionsRef.current.compare) actionsRef.current.compare(key) }, [])
      const handleInfoAction = useCallback((key) => { if (actionsRef.current.info) actionsRef.current.info(key) }, [])
      const reportTeamError = useCallback((message) => {
        setActionError(prev => (prev === message ? prev : message))
      }, [])

      const computeCatalog = open || catalogReady
      const EMPTY_MAP = useMemo(() => new Map(), [])
      // Keep the closed trigger exact without classifying all models: look up just the active one.
      const lightCurrentEntry = useMemo(() => {
        const cur = state.current
        if (!cur) return null
        for (const group of state.groups || []) {
          if (group.id !== cur.provider) continue
          for (const model of group.models || []) {
            if (String(model.id) !== String(cur.model)) continue
            const classification = classifyEntry(group, model)
            const vendor = classification.vendor || detectVendor({ group, model })
            return {
              key: `${group.id}::${model.id}`,
              providerId: group.id,
              groupName: group.name,
              model,
              classification,
              vendor,
            }
          }
        }
        return null
      }, [state])
      const entries = useMemo(() => (computeCatalog ? flattenGroups(state) : []), [computeCatalog, state])
      const entryMap = useMemo(() => (computeCatalog ? new Map(entries.map(e => [e.key, e])) : EMPTY_MAP), [computeCatalog, entries, EMPTY_MAP])
      const currentKey = state.current
        ? `${state.current.provider}::${state.current.model}`
        : ''
      const currentEntry = (computeCatalog && entryMap.get(currentKey)) || lightCurrentEntry
      const detailEntry = detailKey ? entryMap.get(detailKey) || null : null
      const currentModel = currentEntry?.model
      const reasoning = currentModel?.reasoning
      const effectiveEffort = state.current?.reasoningEffort
        ?? reasoning?.defaultEffort

      const view = useMemo(() => (computeCatalog ? buildBenchView(bench.data) : null), [computeCatalog, bench.data])
      const entryMetrics = useMemo(
        () => (computeCatalog ? buildEntryMetrics(entries, view) : EMPTY_MAP),
        [computeCatalog, entries, view, EMPTY_MAP],
      )
      const fullView = useMemo(() => (computeCatalog ? { ...view, entryMetrics } : null), [computeCatalog, view, entryMetrics])

      const currentMetric = currentKey ? entryMetrics.get(currentKey) || null : null
      const detailMetric = detailKey ? entryMetrics.get(detailKey) || null : null

      const effortChoices = useMemo(() => {
        if (!reasoning || !Array.isArray(reasoning.efforts)) return []
        return reasoning.efforts.map(level => ({
          id: String(level.id),
          name: textOf(level.name) || humanizeId(level.id),
        }))
      }, [reasoning])

      const counts = useMemo(() => {
        const c = {
          all: entries.length,
          favorites: favorites.filter(k => entryMap.has(k)).length,
          recent: recent.filter(k => entryMap.has(k)).length,
          deepseek: 0, eac: 0, account: 0, api: 0, vendor: 0,
        }
        for (const e of entries) c[e.classification.section] += 1
        return c
      }, [entries, favorites, recent, entryMap])

      const adaptiveSection = ADAPTIVE_FOLDER_SECTIONS.includes(nav)
      const activeFilterKeys = FILTER_DEFS.filter(def => !!filters[def.key]).map(def => def.key)
      const anyFilter = activeFilterKeys.length > 0
      const sectionEntries = useMemo(
        () => (adaptiveSection ? entries.filter(entry => entry.classification.section === nav) : []),
        [adaptiveSection, entries, nav],
      )
      const folderViewPref = viewModes[nav] !== 'flat'
      const adaptiveFolders = adaptiveSection && folderViewPref && sectionEntries.length >= ADAPTIVE_FOLDER_THRESHOLD
      const folders = useMemo(() => {
        if (!adaptiveFolders) return []
        if (nav === 'account' || nav === 'vendor') return buildCompanyFolders(entries, nav)
        return buildPlatformFolders(entries, nav)
      }, [adaptiveFolders, entries, nav])
      const probingSet = useMemo(() => {
        const set = new Set()
        if (probeJob && probeJob.state === 'running') {
          const started = probeJob.startedAt || 0
          for (const key of probeScopeKeys) {
            const rec = probeHealth[key]
            if (!rec || !rec.at || rec.at < started) set.add(key)
          }
        }
        return set
      }, [probeJob, probeScopeKeys, probeHealth])
      const availableKeySet = useMemo(() => {
        if (!filters.available) return null
        const set = new Set()
        const now = Date.now()
        for (const entry of entries) {
          if (effectiveProbeState(probeHealth[entry.key], now) === 'available') set.add(entry.key)
        }
        return set
      }, [filters.available, probeHealth, entries])
      const probeStatsFor = (list) => {
        let known = 0
        let available = 0
        const now = Date.now()
        for (const entry of list || []) {
          const status = probingSet.has(entry.key) ? 'probing' : effectiveProbeState(probeHealth[entry.key], now)
          if (status !== 'unknown' && status !== 'probing') known += 1
          if (status === 'available') available += 1
        }
        return { known, available, total: (list || []).length }
      }
      const probeRunning = probeJob?.state === 'running'
      const activeFolder = adaptiveFolders && folder ? folders.find(f => f.key === folder) || null : null
      const folderGrid = adaptiveFolders && !activeFolder && !query && !anyFilter
      const brandFolders = useMemo(
        () => (nav === 'api' && activeFolder ? buildBrandFolders(activeFolder.entries, nav) : []),
        [nav, activeFolder],
      )
      const activeBrandFolder = activeFolder && brandFolder ? brandFolders.find(f => f.key === brandFolder) || null : null
      const brandFolderGrid = !!activeFolder && !activeBrandFolder && brandFolders.length > 0 && !query && !anyFilter
      const showingFolderGrid = folderGrid || brandFolderGrid
      const visibleFolders = folderGrid ? folders : (brandFolderGrid ? brandFolders : [])
      const folderTip = folderGrid
        ? (nav === 'account'
          ? '按所属公司整理账号渠道，点开查看该账号支持的模型'
          : nav === 'vendor'
            ? '按厂商公司整理，点开查看该厂商的模型'
            : nav === 'api'
              ? '按接入的 API 整理，点开查看该 API 支持的模型'
              : `按渠道整理，点开查看支持的模型`)
        : `按品牌整理，点开查看该品牌的模型`
      const filterEntries = (list) => {
        if (!anyFilter) return list
        return list.filter(entry => {
          const metric = entryMetrics.get(entry.key)
          const status = availableKeySet && availableKeySet.has(entry.key) ? 'available' : 'unknown'
          return activeFilterKeys.every(filterKey => matchesFilter(entry, metric, filterKey, status))
        })
      }
      const displayedSections = useMemo(() => {
        if (!open || folderGrid || brandFolderGrid) return []
        let base
        if (activeBrandFolder) {
          if (!query && !anyFilter) base = buildFolderSections(activeBrandFolder)
          else if (searchAll) base = buildSections('all', query, filterEntries(entries), favorites, recent)
          else base = buildSections(nav, query, filterEntries(activeBrandFolder.entries), favorites, recent)
        } else if (activeFolder) {
          if (!query && !anyFilter) base = buildFolderSections(activeFolder)
          else if (searchAll) base = buildSections('all', query, filterEntries(entries), favorites, recent)
          else base = buildSections(nav, query, filterEntries(activeFolder.entries), favorites, recent)
        } else {
          base = buildSections(nav, query, filterEntries(entries), favorites, recent)
        }
        let nonChatList = []
        const normal = []
        for (const sec of base) {
          const keep = []
          for (const entry of sec.entries) {
            const nc = nonChatInfo(entry)
            if (nc && nc.kind === 'video') nonChatList.push(entry)
            else keep.push(entry)
          }
          if (keep.length > 0) normal.push({ ...sec, entries: keep })
        }
        if (nonChatList.length > 0) {
          normal.push({
            key: '__nonchat',
            title: `非对话模型（视频生成等） · ${nonChatList.length} 款`,
            isNonChat: true,
            collapsed: !showNonChat,
            entries: showNonChat ? nonChatList : [],
          })
        }
        return normal
      }, [open, folderGrid, brandFolderGrid, activeBrandFolder, activeFolder, searchAll, nav, query, filters, anyFilter, availableKeySet, entries, favorites, recent, entryMetrics, showNonChat])
      const flatEntries = useMemo(() => displayedSections.reduce((all, section) => all.concat(section.entries), []), [displayedSections])
      const probeTargetEntries = useMemo(() => {
        let source
        if (folderGrid) source = folders.reduce((all, folderItem) => all.concat(folderItem.entries), [])
        else if (brandFolderGrid) source = activeFolder ? activeFolder.entries : []
        else source = flatEntries
        return source.filter(entry => {
          const nc = nonChatInfo(entry)
          return !nc || nc.kind !== 'video'
        })
      }, [folderGrid, brandFolderGrid, activeFolder, folders, flatEntries])
      const kbCount = showingFolderGrid ? visibleFolders.length : flatEntries.length
      const kbActiveKey = !showingFolderGrid && flatEntries[kbIndex] ? flatEntries[kbIndex].key : ''
      const listSignature = `${open ? 1 : 0}|${showingFolderGrid ? (folderGrid ? 'grid' : 'brand-grid') : 'list'}|${nav}|${activeFolder ? activeFolder.key : ''}|${activeBrandFolder ? activeBrandFolder.key : ''}|${query}|${activeFilterKeys.join(',')}|${searchAll ? 1 : 0}|${showNonChat ? 1 : 0}|${showingFolderGrid ? visibleFolders.length : flatEntries.length}`
      const scopeKey = `${nav}|${activeFolder ? activeFolder.key : ''}|${activeBrandFolder ? activeBrandFolder.key : ''}`
      scopeKeyRef.current = scopeKey

      const applyProbePayload = (payload, fromOpen) => {
        if (!payload || payload.ok === false) return
        if (payload.health && typeof payload.health === 'object') {
          setProbeHealth(prev => mergeProbeHealth(prev, payload.health))
        }
        if (payload.job) {
          const job = payload.job
          if (Array.isArray(job.keys)) setProbeScopeKeys(prev => (sameKeyList(prev, job.keys) ? prev : job.keys))
          if (job.results && typeof job.results === 'object') {
            setProbeHealth(prev => mergeProbeHealth(prev, job.results))
          }
          setProbeJob(prev => {
            if (prev
              && prev.id === job.id
              && prev.state === job.state
              && prev.done === job.done
              && prev.total === job.total
              && prev.finishedAt === job.finishedAt) return prev
            return {
              id: job.id,
              state: job.state,
              done: job.done,
              total: job.total,
              startedAt: job.startedAt,
              finishedAt: job.finishedAt,
            }
          })
        } else if (fromOpen) {
          setProbeJob(prev => (prev && prev.state === 'running' ? prev : null))
          setProbeScopeKeys(prev => (prev.length === 0 ? prev : []))
        }
      }

      const compareItems = useMemo(() => compareKeys
        .map(key => {
          const entry = entryMap.get(key)
          const metric = entryMetrics.get(key)
          return entry && metric ? { entry, metric } : null
        })
        .filter(Boolean)
        .slice(0, 3), [compareKeys, entryMap, entryMetrics])

      const advisorScenario = ADVISOR_SCENARIOS.find(s => s.key === advisorPick) || ADVISOR_SCENARIOS[0]
      const advisorResults = useMemo(
        () => (advisorOpen ? recommendModels(entries, advisorScenario, currentKey, fullView) : { measured: [], estimated: [] }),
        [advisorOpen, entries, advisorScenario, currentKey, fullView],
      )

      const updatePosition = useCallback(() => {
        const el = triggerRef.current
        if (!el) return
        const r = el.getBoundingClientRect()
        const width = Math.min(720, window.innerWidth - 24)
        const right = Math.max(12, window.innerWidth - r.right)
        const spaceAbove = r.top - 16
        if (spaceAbove >= 260 || spaceAbove >= window.innerHeight - r.bottom - 16) {
          setPos({
            right,
            bottom: window.innerHeight - r.top + 8,
            width,
            maxHeight: Math.min(560, Math.max(260, spaceAbove)),
          })
        } else {
          setPos({
            right,
            top: r.bottom + 8,
            width,
            maxHeight: Math.min(560, Math.max(220, window.innerHeight - r.bottom - 16)),
          })
        }
      }, [])

      const closePanel = useCallback(() => {
        const job = probeJobRef.current
        if (job && job.state === 'running') {
          postProbe({ action: 'cancel', jobId: job.id }).catch(() => {})
        }
        probeJobRef.current = null
        setProbeJob(null)
        setProbeScopeKeys([])
        resetSwarmPanelCache()
        setOpen(false)
        setDetailKey(null)
        setAdvisorOpen(false)
        setCompareOpen(false)
        setCompareKeys([])
        setFolder(null)
        setBrandFolder(null)
        setFilters({})
        setFiltersOpen(false)
        setShowNonChat(false)
        setSearchAll(false)
        setNotice(null)
        scrollMemRef.current.clear()
        lastViewKeyRef.current = ''
        window.clearTimeout(tipTimerRef.current)
        window.clearTimeout(noticeTimerRef.current)
        tipTargetRef.current = null
        setTipValue(null)
      }, [])

      useEffect(() => {
        const inst = {
          el: rootRef.current,
          isOpen: () => openRef.current,
          open: () => { if (actionsRef.current.openMenu) actionsRef.current.openMenu() },
          close: () => { if (actionsRef.current.closePanel) actionsRef.current.closePanel() },
        }
        SELECTOR_INSTANCES.add(inst)
        ensureGlobalHotkey()
        return () => { SELECTOR_INSTANCES.delete(inst) }
      }, [])

      // One-time lazy read of the local health cache (localhost only, 0 model requests)
      // so the closed trigger can warn when the current model recently failed probing.
      useEffect(() => {
        let cancelled = false
        const timer = window.setTimeout(() => {
          if (cancelled) return
          fetchProbeState()
            .then(payload => {
              if (cancelled || !payload || payload.ok === false || !payload.health) return
              setProbeHealth(prev => mergeProbeHealth(prev, payload.health))
            })
            .catch(() => {})
        }, 2000)
        return () => { cancelled = true; window.clearTimeout(timer) }
      }, [])

      useEffect(() => () => {
        window.clearTimeout(tipTimerRef.current)
        window.clearTimeout(noticeTimerRef.current)
        setTipValue(null)
        const job = probeJobRef.current
        if (job && job.state === 'running') {
          postProbe({ action: 'cancel', jobId: job.id }).catch(() => {})
        }
      }, [])

      useEffect(() => {
        if (!open || probeJob?.state !== 'running') return undefined
        const jobId = probeJob.id
        const startedAt = probeJob.startedAt || Date.now()
        let stopped = false
        let timer = 0
        let failures = 0
        const tick = async () => {
          try {
            const payload = await fetchProbeState(jobId)
            if (stopped) return
            failures = 0
            applyProbePayload(payload, false)
            const nextJob = payload?.job
            if (nextJob && nextJob.state === 'running') {
              // Local progress polling (0 tokens): ~0.9s cadence, easing to 1.5s on long jobs.
              timer = window.setTimeout(tick, Date.now() - startedAt > 20000 ? 1500 : 900)
            } else if (!nextJob) {
              setProbeJob(prev => (prev && prev.id === jobId ? { ...prev, state: 'cancelled', finishedAt: Date.now() } : prev))
            } else if (nextJob.state === 'done' || nextJob.state === 'cancelled') {
              // Final sync of persisted health once the job finishes.
              fetchProbeState().then(full => applyProbePayload(full, false)).catch(() => {})
            }
          } catch {
            if (stopped) return
            failures += 1
            if (failures <= 8) {
              timer = window.setTimeout(tick, 1500)
            } else {
              setProbeJob(prev => (prev && prev.id === jobId ? { ...prev, state: 'cancelled', finishedAt: Date.now() } : prev))
              setActionError('探测进度查询失败，可稍后重新点「探测」')
            }
          }
        }
        timer = window.setTimeout(tick, 350)
        return () => {
          stopped = true
          window.clearTimeout(timer)
        }
      }, [open, probeJob?.id, probeJob?.state])

      useEffect(() => {
        if (!open) return undefined
        if (!pos) updatePosition()
        const onResize = () => updatePosition()
        const onScroll = (event) => {
          if (menuRef.current && event.target instanceof Node && menuRef.current.contains(event.target)) return
          updatePosition()
        }
        window.addEventListener('resize', onResize)
        window.addEventListener('scroll', onScroll, true)
        const timer = window.setTimeout(() => {
          if (searchRef.current) searchRef.current.focus()
        }, 30)
        return () => {
          window.clearTimeout(timer)
          window.removeEventListener('resize', onResize)
          window.removeEventListener('scroll', onScroll, true)
        }
      }, [open, updatePosition])

      useEffect(() => {
        if (!open) return undefined
        const onDown = (event) => {
          if (rootRef.current?.contains(event.target)) return
          if (menuRef.current?.contains(event.target)) return
          if (teamPopRef.current?.contains(event.target)) return
          closePanel()
        }
        const onKey = (event) => {
          if (event.isComposing || event.keyCode === 229 || composingRef.current) return
          if (event.key === 'Escape') {
            event.preventDefault()
            if (advisorOpen) {
              setAdvisorOpen(false)
              return
            }
            if (detailKey) {
              setDetailKey(null)
              return
            }
            if (compareOpen) {
              setCompareOpen(false)
              return
            }
            if (query) {
              setQuery('')
              return
            }
            closePanel()
            triggerRef.current?.focus()
          }
        }
        document.addEventListener('mousedown', onDown)
        document.addEventListener('keydown', onKey)
        return () => {
          document.removeEventListener('mousedown', onDown)
          document.removeEventListener('keydown', onKey)
        }
      }, [open, closePanel, detailKey, advisorOpen, compareOpen, query])

      useEffect(() => {
        setKbIndex(0)
      }, [listSignature])

      // Restore remembered scroll position synchronously before paint on nav/folder change.
      const viewNavKey = `${open ? 1 : 0}|${scopeKey}|${searchAll ? 1 : 0}`
      React.useLayoutEffect(() => {
        if (lastViewKeyRef.current === viewNavKey) return
        lastViewKeyRef.current = viewNavKey
        if (!open) return
        const el = contentRef.current
        if (!el) return
        const saved = scrollMemRef.current.get(scopeKey)
        el.scrollTop = typeof saved === 'number' && saved > 0 ? saved : 0
        skipKbScrollRef.current = true
      }, [open, viewNavKey, scopeKey])

      // Warm detail guides in small idle slices so opening details/compare is instant,
      // and cancel immediately when the menu closes.
      useEffect(() => {
        if (!open || !computeCatalog) return undefined
        let cancelled = false
        let idleId = 0
        let timerId = 0
        let cursor = 0
        const queue = entries.slice(0, 96)
        const schedule = (fn) => {
          if (typeof window.requestIdleCallback === 'function') idleId = window.requestIdleCallback(fn, { timeout: 500 })
          else timerId = window.setTimeout(fn, 48)
        }
        const step = () => {
          if (cancelled) return
          const end = Math.min(queue.length, cursor + 8)
          for (; cursor < end; cursor++) {
            const item = queue[cursor]
            buildModelGuide(item, entryMetrics.get(item.key))
          }
          if (cursor < queue.length) schedule(step)
        }
        schedule(step)
        return () => {
          cancelled = true
          if (idleId && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleId)
          if (timerId) window.clearTimeout(timerId)
        }
      }, [open, computeCatalog, entries, entryMetrics])

      const wasOpenRef = useRef(false)
      useEffect(() => {
        const wasOpen = wasOpenRef.current
        wasOpenRef.current = open
        if (skipKbScrollRef.current) {
          skipKbScrollRef.current = false
          return
        }
        if (!open || detailKey || advisorOpen || compareOpen) return
        if (!wasOpen && kbIndex === 0) return
        const selector = showingFolderGrid ? '.dsmc-folder-card.is-kb' : '.dsmc-row.is-kb'
        const el = menuRef.current && menuRef.current.querySelector(selector)
        if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'nearest' })
      }, [kbIndex, listSignature, open, detailKey, advisorOpen, compareOpen, showingFolderGrid])

      if (available === false) return null

      const saveScroll = () => {
        const el = contentRef.current
        if (el) scrollMemRef.current.set(scopeKeyRef.current, el.scrollTop)
      }

      const showNotice = (text, canForce = false) => {
        window.clearTimeout(noticeTimerRef.current)
        if (!text) {
          setNotice(null)
          return
        }
        setNotice({ text, canForce })
        noticeTimerRef.current = window.setTimeout(() => setNotice(null), 7500)
      }

      const runProbeEntries = async (list, forceAll = false) => {
        const now = Date.now()
        const unique = []
        const seen = new Set()
        for (const entry of list || []) {
          if (!entry || seen.has(entry.key)) continue
          const nc = nonChatInfo(entry)
          if (nc && nc.kind === 'video') continue
          seen.add(entry.key)
          unique.push(entry)
        }
        // Default: only probe never-tested or expired models; fresh cached results cost 0 tokens.
        const candidates = forceAll
          ? unique
          : unique.filter(entry => effectiveProbeState(probeHealth[entry.key], now) === 'unknown')
        const skippedCount = unique.length - candidates.length
        if (candidates.length === 0) {
          if (unique.length > 0) {
            showNotice('当前范围内模型均在检测有效期内，本次无需消耗 Token 重测', true)
          }
          return
        }
        if (!forceAll && skippedCount > 0) {
          showNotice(`已跳过 ${skippedCount} 款有效期内的模型，本次只测 ${candidates.length} 款（按住 Shift 点探测可全部重测）`, false)
        } else {
          showNotice('', false)
        }
        const ordered = candidates
          .map((entry, index) => {
            const status = effectiveProbeState(probeHealth[entry.key], now)
            const priority = status === 'unknown' ? 0 : (status === 'rate_limited' || status === 'busy' || status === 'timeout') ? 1 : 2
            return { entry, priority, index }
          })
          .sort((a, b) => a.priority - b.priority || a.index - b.index)
        const targets = ordered.map(item => item.entry)
        setActionError('')
        const keys = targets.map(entry => entry.key)
        setProbeScopeKeys(keys)
        try {
          const payload = await postProbe({
            action: 'probe',
            items: targets.map(entry => ({
              key: entry.key,
              provider: entry.providerId,
              model: entry.model.id,
            })),
          })
          if (payload?.job) applyProbePayload(payload, false)
        } catch (error) {
          setProbeJob(null)
          setProbeScopeKeys([])
          setActionError(`探测失败：${error instanceof Error ? error.message : String(error)}`)
        }
      }

      const cancelProbe = () => {
        const job = probeJobRef.current
        if (!job || job.state !== 'running') return
        const cancelled = { ...job, state: 'cancelled', finishedAt: Date.now() }
        probeJobRef.current = cancelled
        setProbeJob(cancelled)
        postProbe({ action: 'cancel', jobId: job.id })
          .then(payload => applyProbePayload(payload, false))
          .catch(() => {})
      }

      const loadProbeState = () => {
        fetchProbeState()
          .then(payload => applyProbePayload(payload, true))
          .catch(() => {})
      }

      const openMenu = () => {
        for (const inst of SELECTOR_INSTANCES) {
          if (inst && inst.el !== rootRef.current && inst.isOpen()) inst.close()
        }
        setQuery('')
        setActionError('')
        setNotice(null)
        setDetailKey(null)
        setAdvisorOpen(false)
        setCompareOpen(false)
        setFolder(null)
        setBrandFolder(null)
        setFilters({})
        setFiltersOpen(false)
        setShowNonChat(false)
        setSearchAll(false)
        setKbIndex(0)
        setProbeJob(null)
        setProbeScopeKeys([])
        probeJobRef.current = null
        scrollMemRef.current.clear()
        lastViewKeyRef.current = ''
        window.clearTimeout(tipTimerRef.current)
        window.clearTimeout(noticeTimerRef.current)
        tipTargetRef.current = null
        setTipValue(null)
        setCatalogReady(true)
        resetSwarmPanelCache()
        if (sessionId && SWARM_BRIDGE.isArmed(sessionId)) setNav('all')
        updatePosition()
        setOpen(true)
        loadProbeState()
        try { load() } catch { /* store exposes load errors */ }
        const st = getBenchSnapshot()
        if (!st.lastAttemptAt || Date.now() - st.lastAttemptAt > 5 * 60 * 1000) {
          refreshBenchmark(false)
        }
      }

      const toggleFavorite = (key) => {
        setFavorites(prev => {
          const next = prev.includes(key) ? prev.filter(x => x !== key) : [key, ...prev]
          writeStorage(FAV_KEY, next)
          return next
        })
      }

      const pushRecent = (key) => {
        setRecent(prev => {
          const next = [key, ...prev.filter(x => x !== key)].slice(0, MAX_RECENT)
          writeStorage(RECENT_KEY, next)
          return next
        })
      }

      const toggleCompare = (key) => {
        setActionError('')
        if (compareKeys.includes(key)) {
          setCompareKeys(compareKeys.filter(x => x !== key))
          return
        }
        if (compareKeys.length >= 3) {
          setActionError('最多同时对比 3 款模型，请先移出一款')
          return
        }
        setCompareKeys([...compareKeys, key])
      }

      const rememberEffort = (modelKey, effortId, effortName, updateGlobal) => {
        if (effortId === undefined || effortId === null || effortId === '') return
        const bucket = effortBucket({ id: effortId, name: effortName })
        setEffortMap(prev => {
          const next = { ...prev, [modelKey]: { id: effortId, bucket } }
          writeStorage(EFFORT_MAP_KEY, next)
          return next
        })
        if (!updateGlobal) return
        setEffortPref(prev => {
          const next = { id: effortId, bucket, label: textOf(effortName) || prev.label || '' }
          writeStorage(EFFORT_PREF_KEY, next)
          return next
        })
      }

      const choose = async (entry) => {
        if (!entry || busyKey || effortBusyRef.current) return
        const sameRoute = state.current?.provider === entry.providerId
          && state.current?.model === entry.model.id
        const targetReasoning = entry.model.reasoning
        const reasoningEffort = resolveEffort({
          efforts: targetReasoning?.efforts,
          defaultEffort: targetReasoning?.defaultEffort,
          modelKey: entry.key,
          effortMap,
          globalPref: effortPref,
          currentEffort: sameRoute
            ? state.current?.reasoningEffort ?? targetReasoning?.defaultEffort
            : state.current?.reasoningEffort,
        })
        const selection = {
          provider: entry.providerId,
          model: entry.model.id,
          ...reasoningEffort === undefined ? {} : { reasoningEffort },
        }
        setBusyKey(entry.key)
        setActionError('')
        try {
          const result = await select(selection)
          if (result && result.ok === false) {
            setActionError(`${result.error.code || 'model/select'}: ${result.error.message || '模型切换失败'}`)
            return
          }
          if (reasoningEffort !== undefined) {
            const level = (targetReasoning?.efforts || []).find(x => String(x.id) === String(reasoningEffort))
            rememberEffort(entry.key, reasoningEffort, level?.name, false)
          }
          if (sessionId && SWARM_BRIDGE.isArmed(sessionId)) SWARM_BRIDGE.disarm(sessionId)
          pushRecent(entry.key)
          closePanel()
        } catch (error) {
          setActionError(error instanceof Error ? error.message : String(error))
        } finally {
          setBusyKey(null)
        }
      }

      const applyEffort = async (effortId, route) => {
        const provider = route?.providerId ?? state.current?.provider
        const modelId = route?.modelId ?? state.current?.model
        const routeKey = route?.key ?? currentKey
        if (!provider || !modelId || busyKey || effortBusyRef.current) return false
        const selection = {
          provider,
          model: modelId,
          ...effortId ? { reasoningEffort: effortId } : {},
        }
        effortBusyRef.current = true
        setActionError('')
        try {
          const result = await select(selection)
          if (result && result.ok === false) {
            setActionError(`${result.error.code || 'model/select'}: ${result.error.message || '推理强度切换失败'}`)
            return false
          }
          const choices = route?.efforts || effortChoices
          const level = choices.find(x => String(x.id) === String(effortId))
          rememberEffort(routeKey, effortId, level?.name, true)
          pushRecent(routeKey)
          return true
        } catch (error) {
          setActionError(error instanceof Error ? error.message : String(error))
          return false
        } finally {
          effortBusyRef.current = false
        }
      }

      const chooseEffort = (effortId) => applyEffort(effortId)

      const triggerName = currentEntry
        ? currentModel.name
        : state.current?.model || '选择模型'
      const triggerEffort = effectiveEffort && reasoning
        ? (reasoning.efforts?.find(x => x.id === effectiveEffort)?.name || effectiveEffort)
        : state.retainedEffort
      const triggerHealthRec = currentKey ? probeHealth[currentKey] || null : null
      const triggerHealthState = triggerHealthRec ? effectiveProbeState(triggerHealthRec, Date.now()) : 'unknown'
      const triggerEfforts = currentEntry && currentEntry.model && currentEntry.model.reasoning && Array.isArray(currentEntry.model.reasoning.efforts)
        ? currentEntry.model.reasoning.efforts
        : null
      const triggerEffortUnknown = !!(triggerEfforts && triggerEfforts.length > 0 && effectiveEffort && !triggerEfforts.some(l => String(l.id) === String(effectiveEffort)))
      const triggerHealthDot = (triggerHealthState === 'rate_limited' || triggerHealthState === 'busy')
        ? { cls: 'is-warn', text: `最近探测提示：${triggerHealthState === 'busy' ? '服务繁忙' : '接口限流'}${triggerHealthRec && triggerHealthRec.detail ? `（${triggerHealthRec.detail}）` : ''} · 点开可切换其他模型` }
        : (triggerHealthState === 'timeout' || triggerHealthState === 'unavailable' || triggerHealthState === 'auth')
          ? { cls: 'is-bad', text: `最近探测提示：${triggerHealthState === 'timeout' ? '响应超时' : triggerHealthState === 'auth' ? '凭据不可用' : '当前不可用'}${triggerHealthRec && triggerHealthRec.detail ? `（${triggerHealthRec.detail}）` : ''} · 点开可切换其他模型` }
          : triggerEffortUnknown
            ? { cls: 'is-warn', text: `推理档位待确认：当前档位（${effectiveEffort}）不在该模型已知档位内，点开列表底部可重新选择` }
            : null

      // Team mode subscriptions live inside TeamOrb, which only mounts while
      // the menu is open. Closed, the selector is just a trigger button and
      // never re-renders when session projections change.
      const teamOrbNode = h(TeamOrb, {
        teamProps: props,
        locked,
        popRef: teamPopRef,
        onError: reportTeamError,
      })

      const visibleNav = NAV_ITEMS.filter(item => {
        if (item.type === 'separator') return true
        if (item.key === 'all' || item.key === 'swarm') return true
        return (counts[item.key] || 0) > 0
      })
      const isSwarmNav = nav === 'swarm'

      // Fixed outer menu geometry: matches 「我的 API」 height (460px content / 482px outer box on desktop).
      // Small windows clamp by exact outer pixel room (keeping 12px viewport margin and 8px trigger gap),
      // accounting for the 22px content-box padding+border chrome so menu never pokes above screen top.
      const fixedOuterAvail = pos
        ? (pos.bottom !== undefined
          ? (window.innerHeight - pos.bottom) - 12
          : window.innerHeight - pos.top - 12)
        : 560
      const fixedMenuContentH = Math.max(180, Math.min(460, fixedOuterAvail - 22, pos ? pos.maxHeight : 460))
      const menuStyle = pos ? {
        right: pos.right,
        width: pos.width,
        transformOrigin: pos.bottom !== undefined ? 'bottom right' : 'top right',
        height: fixedMenuContentH,
        minHeight: fixedMenuContentH,
        maxHeight: fixedMenuContentH,
        '--dsmc-fixed-detail-w': (pos.width + 20) + 'px',
        '--dsmc-fixed-detail-h': (fixedMenuContentH + 20) + 'px',
        ...(pos.bottom !== undefined ? { bottom: pos.bottom } : {}),
        ...(pos.top !== undefined ? { top: pos.top } : {}),
      } : { visibility: 'hidden' }

      const errorNode = actionError
        ? h('div', { className: 'dsmc-error' },
          h(Icon, { name: 'warning', size: 14 }),
          h('span', null, actionError))
        : null

            const dataLine = bench.status === 'error'
        ? `刷新失败：${bench.error} · 使用${bench.liveAt ? '上次数据' : '内置基线'}（${formatDate(bench.data.fetchedAt, true)}）`
        : bench.refreshing
          ? '正在刷新公开榜单…'
          : `${bench.liveAt ? '榜单' : '内置基线'} ${formatDate(bench.data.fetchedAt, true)} · 实测 ${view?.measuredTotal ?? 0} 款 · 17nas ${bench.data.board.length} 条 / OpenRouter ${bench.data.models.length} 条`
      const benchFetched = bench.data.fetchedAt

      const openDetail = (key) => {
        setActionError('')
        setAdvisorOpen(false)
        setCompareOpen(false)
        setDetailKey(key)
      }

      const toggleCompareAndStay = (key) => toggleCompare(key)

      const focusSearch = () => {
        const el = searchRef.current
        if (!el) return
        el.focus()
        if (typeof el.select === 'function') el.select()
      }

      const openFolder = (key) => {
        saveScroll()
        setFolder(key)
        setBrandFolder(null)
        setQuery('')
        setSearchAll(false)
        setShowNonChat(false)
        setKbIndex(0)
        setTipValue(null)
      }

      const openBrandFolder = (key) => {
        saveScroll()
        setBrandFolder(key)
        setQuery('')
        setSearchAll(false)
        setShowNonChat(false)
        setKbIndex(0)
        setTipValue(null)
      }

      const returnToParentFolder = () => {
        saveScroll()
        setBrandFolder(null)
        setSearchAll(false)
        setKbIndex(0)
        setTipValue(null)
      }

      const returnToFolders = () => {
        saveScroll()
        setFolder(null)
        setBrandFolder(null)
        setSearchAll(false)
        setKbIndex(0)
        setTipValue(null)
      }

      const applyNavChange = (key) => {
        saveScroll()
        if (key === 'swarm' || nav === 'swarm') {
          setFilters({})
          setFiltersOpen(false)
          setDetailKey(null)
          setCompareOpen(false)
          setAdvisorOpen(false)
        }
        setNav(key)
        setQuery('')
        setFolder(null)
        setBrandFolder(null)
        setSearchAll(false)
        setShowNonChat(false)
        setAdvisorOpen(false)
        setKbIndex(0)
        setTipValue(null)
      }

      const selectNav = (key) => {
        if (key === nav && !folder && !brandFolder) return
        // Scheme D crossfade applies only to entering or leaving Swarm; other category switches keep native behavior.
        if (key === 'swarm' || nav === 'swarm') {
          runSwarmNavTransition(() => applyNavChange(key), key === 'swarm')
          return
        }
        applyNavChange(key)
      }

      const setViewModeForNav = (targetNav, mode) => {
        saveScroll()
        setViewModes(prev => {
          const next = { ...prev, [targetNav]: mode }
          writeStorage(VIEW_MODE_KEY, next)
          return next
        })
        setFolder(null)
        setBrandFolder(null)
        setQuery('')
        setSearchAll(false)
        setShowNonChat(false)
        setKbIndex(0)
      }

      const toggleFilter = (key) => {
        setFilters(prev => ({ ...prev, [key]: !prev[key] }))
        setKbIndex(0)
      }

      const handleMenuKeyDown = (event) => {
        if (event.isComposing || event.keyCode === 229 || composingRef.current) return
        const key = event.key
        const target = event.target
        const inInput = !!(target && target.classList && target.classList.contains('dsmc-search-input'))
        const typing = !!(target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable))
        const mod = event.metaKey || event.ctrlKey
        if (mod && key.toLowerCase() === 'k') {
          event.preventDefault()
          focusSearch()
          return
        }
        if (mod && !event.altKey && !event.shiftKey && /^[1-9]$/.test(key)) {
          const navButtons = visibleNav.filter(item => item.type !== 'separator')
          const item = navButtons[Number(key) - 1]
          if (item) {
            event.preventDefault()
            selectNav(item.key)
          }
          return
        }
        if (isSwarmNav) return
        if (key === '/' && !typing) {
          event.preventDefault()
          focusSearch()
          return
        }
        if (detailEntry || advisorOpen || compareOpen) return
        if (target && target.closest && target.closest('.dsmc-efforts')) return
        if (activeFolder && !query && key === 'ArrowLeft' && (inInput || !(target && target.closest && target.closest('button')))) {
          event.preventDefault()
          if (activeBrandFolder) returnToParentFolder()
          else returnToFolders()
          return
        }
        if (key === 'Backspace' && inInput && !query && activeFolder) {
          event.preventDefault()
          if (activeBrandFolder) returnToParentFolder()
          else returnToFolders()
          return
        }
        if (mod && key === 'Enter') {
          event.preventDefault()
          if (showingFolderGrid) {
            const folderItem = visibleFolders[kbIndex]
            if (folderItem) {
              if (folderGrid) openFolder(folderItem.key)
              else openBrandFolder(folderItem.key)
            }
          } else {
            const entry = flatEntries[kbIndex]
            if (entry) openDetail(entry.key)
          }
          return
        }
        if (key === 'ArrowRight' && !showingFolderGrid && (!inInput || !query) && !(target && target.closest && target.closest('button'))) {
          const entry = flatEntries[kbIndex]
          if (entry) {
            event.preventDefault()
            openDetail(entry.key)
            return
          }
        }
        if (key === 'ArrowDown' || key === 'ArrowUp' || ((key === 'ArrowRight' || key === 'ArrowLeft') && showingFolderGrid)) {
          const count = showingFolderGrid ? visibleFolders.length : flatEntries.length
          if (count === 0) return
          if (key === 'ArrowLeft' && inInput && query) return
          event.preventDefault()
          setKbIndex(prev => {
            const i = Math.max(0, Math.min(prev, count - 1))
            if (showingFolderGrid) {
              if (key === 'ArrowDown') return Math.min(count - 1, i + 2)
              if (key === 'ArrowUp') return Math.max(0, i - 2)
              if (key === 'ArrowRight') return Math.min(count - 1, i + 1)
              return Math.max(0, i - 1)
            }
            if (key === 'ArrowDown') return (i + 1) % count
            if (key === 'ArrowUp') return (i - 1 + count) % count
            return i
          })
          return
        }
        if (key === 'Enter') {
          if (target && target.closest && target.closest('button, [role="button"]')) return
          if (!inInput && typing) return
          if (showingFolderGrid) {
            const folderItem = visibleFolders[kbIndex]
            if (folderItem) {
              event.preventDefault()
              if (folderGrid) openFolder(folderItem.key)
              else openBrandFolder(folderItem.key)
            }
            return
          }
          const entry = flatEntries[kbIndex]
          if (entry) {
            event.preventDefault()
            choose(entry)
          }
        }
      }

      actionsRef.current = {
        choose,
        favorite: toggleFavorite,
        compare: toggleCompareAndStay,
        info: openDetail,
        openMenu,
        closePanel,
      }

      const hideTip = () => {
        window.clearTimeout(tipTimerRef.current)
        tipTimerRef.current = 0
        tipTargetRef.current = null
        setTipValue(null)
      }

      const handleMenuMouseOver = (event) => {
        const target = event.target && event.target.closest ? event.target.closest('[data-tip]') : null
        if (!target || !menuRef.current || !menuRef.current.contains(target)) {
          if (tipTargetRef.current || tipTimerRef.current) hideTip()
          return
        }
        const text = target.getAttribute('data-tip')
        if (!text) {
          if (tipTargetRef.current) hideTip()
          return
        }
        if (tipTargetRef.current === target) return
        tipTargetRef.current = target
        window.clearTimeout(tipTimerRef.current)
        setTipValue(null)
        const delay = event.type === 'focus' ? 0 : 220
        tipTimerRef.current = window.setTimeout(() => {
          if (tipTargetRef.current !== target) return
          const r = target.getBoundingClientRect()
          const below = r.top < 48
          setTipValue({
            text,
            below,
            left: Math.max(14, Math.min(window.innerWidth - 14, r.left + r.width / 2)),
            ...(below
              ? { top: r.bottom + 8, bottom: undefined }
              : { top: undefined, bottom: Math.max(8, window.innerHeight - r.top + 8) }),
          })
        }, delay)
      }

      const handleMenuMouseLeave = () => hideTip()

      const probeDisabled = !probeRunning && probeTargetEntries.length === 0
      const probeTipText = probeRunning
        ? `正在探测 ${probeJob.done}/${probeJob.total} · 点击取消（查询进度走本机通信，不消耗 Token）`
        : probeTargetEntries.length === 0
          ? '当前范围没有可探测的对话模型'
          : `只探测当前范围内「未检测 / 已过期」的模型（当前范围共 ${probeTargetEntries.length} 款对话模型）：结果在 3–10 分钟有效期内不重测、不重复耗 Token；按住 Shift 点击可强制全部重测。查询进度走本机接口，0 Token。视频生成等非对话模型自动跳过 · 绿点可用 / 黄点限流或繁忙 / 红点不可用 / 灰点未检测`
      const navLabel = sectionLabel(nav)
      const baseTriggerTitle = triggerEffort ? `${triggerName} · ${textOf(triggerEffort)}` : triggerName
      const noticeNode = notice && notice.text
        ? h('div', { className: 'dsmc-notice', role: 'status' },
          h('span', { className: 'dsmc-notice-text' }, notice.text),
          notice.canForce
            ? h('button', {
              type: 'button',
              className: 'dsmc-notice-btn',
              onClick: () => { showNotice('', false); runProbeEntries(probeTargetEntries, true) },
            }, '全部重测')
            : null,
        )
        : null
      const recentChips = nav === 'all' && !query && !anyFilter
        ? recent.map(k => entryMap.get(k)).filter(Boolean).slice(0, 5)
        : []
      const showRecentBar = nav === 'all' && !query && !anyFilter && !activeFolder && recentChips.length > 0
      const showViewBar = adaptiveSection && sectionEntries.length >= ADAPTIVE_FOLDER_THRESHOLD && !query && (!folderViewPref || !activeFolder)

      return h('div', { ref: rootRef, className: 'dsmc-root' },
        h('button', {
          ref: triggerRef,
          type: 'button',
          className: `dsmc-trigger${swarmArmed ? ' is-swarm-active' : triggerHealthDot ? ' has-health-warn' : ''}`,
          disabled: locked,
          title: swarmArmed
            ? 'Swarm 多智能体编排已启用：在输入框直接打字回车启动；点我选择普通模型即可退出'
            : (triggerHealthDot ? `${baseTriggerTitle}\n${triggerHealthDot.text}` : baseTriggerTitle),
          'aria-haspopup': 'menu',
          'aria-expanded': open,
          onClick: () => open ? closePanel() : openMenu(),
        },
          h('span', { className: 'dsmc-trigger-mark' },
            swarmArmed
              ? h(Icon, { name: 'swarm', size: 16 })
              : currentEntry ? h(BrandMark, { entry: currentEntry, size: 18 }) : h(Icon, { name: 'vendor', size: 15 }),
            !swarmArmed && triggerHealthDot ? h('span', { className: `dsmc-trigger-health ${triggerHealthDot.cls}`, 'aria-hidden': true }) : null,
          ),
          h('span', { className: 'dsmc-trigger-name' }, swarmArmed ? 'Swarm' : triggerName),
          triggerEffort && !swarmArmed ? h('span', { className: 'dsmc-trigger-effort' }, textOf(triggerEffort)) : null,
          h(Icon, { name: 'chevron', size: 13, className: `dsmc-chevron${open ? ' is-open' : ''}` }),
        ),
        open && ReactDOM.createPortal(
          h('div', {
            ref: menuRef,
            className: `dsmc-menu${detailEntry ? ' is-detail' : compareOpen ? ' is-compare' : ''}${isSwarmNav ? ' is-swarm' : ''}`,
            style: menuStyle,
            role: 'dialog',
            onKeyDown: handleMenuKeyDown,
            onMouseOver: handleMenuMouseOver,
            onMouseLeave: handleMenuMouseLeave,
            onFocus: handleMenuMouseOver,
            onBlur: () => setTipValue(null),
            'aria-label': detailEntry ? '模型详情与评价' : compareOpen ? '模型并排对比' : isSwarmNav ? 'Swarm 编排设置' : '分类模型选择器',
          },
            detailEntry
              ? h(React.Fragment, null,
                errorNode,
                h(ModelDetail, {
                  key: detailEntry.key,
                  entry: detailEntry,
                  metric: detailMetric,
                  view: fullView,
                  entries,
                  guide: buildModelGuide(detailEntry, detailMetric),
                  currentMetric,
                  currentName: triggerName,
                  selected: detailEntry.key === currentKey,
                  pending: busyKey === detailEntry.key,
                  compared: compareKeys.includes(detailEntry.key),
                  compareDisabled: compareKeys.length >= 3,
                  probeInfo: describeProbe(probeHealth[detailEntry.key], probingSet.has(detailEntry.key), Date.now()),
                  onBack: () => setDetailKey(null),
                  onChoose: () => choose(detailEntry),
                  onToggleCompare: () => toggleCompareAndStay(detailEntry.key),
                  onTest: () => runProbeEntries([detailEntry], true),
                }),
              )
              : compareOpen
                ? h(React.Fragment, null,
                  errorNode,
                  h(ModelCompare, {
                    items: compareItems,
                    onRemove: (key) => {
                      const next = compareKeys.filter(x => x !== key)
                      setCompareKeys(next)
                      if (next.length === 0) setCompareOpen(false)
                    },
                    onOpenDetail: (entry) => openDetail(entry.key),
                    onBack: () => { setCompareOpen(false) },
                  }),
                )
              : h(React.Fragment, null,
                !isSwarmNav ? h('div', { className: 'dsmc-search' },
                  h(Icon, { name: 'search', size: 15, className: 'dsmc-search-icon' }),
                  h('input', {
                    ref: searchRef,
                    value: query,
                    onChange: e => setQuery(e.target.value),
                    onCompositionStart: () => { composingRef.current = true },
                    onCompositionEnd: () => { composingRef.current = false },
                    placeholder: activeBrandFolder
                      ? `在「${activeBrandFolder.label}」中搜索模型`
                      : activeFolder
                        ? `在「${activeFolder.label}」中搜索模型`
                        : '搜索模型、厂商或平台（可按名称找）',
                    'aria-label': '搜索模型',
                    className: 'dsmc-search-input',
                  }),
                  query
                    ? h('button', {
                      type: 'button',
                      className: 'dsmc-search-clear',
                      onClick: () => { setQuery(''); focusSearch() },
                      'aria-label': '清除搜索',
                    }, h(Icon, { name: 'close', size: 13 }))
                    : null,
                  h('button', {
                    type: 'button',
                    className: `dsmc-search-tool-btn dsmc-advisor-icon-btn${advisorOpen ? ' is-active' : ''}`,
                    'data-tip': '按场景推荐模型（实测优先）',
                    'aria-label': '按场景推荐模型',
                    'aria-expanded': advisorOpen,
                    onClick: () => {
                      setActionError('')
                      setAdvisorOpen(prev => !prev)
                    },
                  }, h(Icon, { name: 'spark', size: 15 })),
                  h('button', {
                    type: 'button',
                    className: `dsmc-search-tool-btn dsmc-filter-toggle${filtersOpen || anyFilter ? ' is-active' : ''}`,
                    'data-tip': '筛选条件与榜单数据设置',
                    'aria-label': anyFilter ? `筛选，已启用 ${activeFilterKeys.length} 项` : '筛选',
                    'aria-expanded': filtersOpen,
                    onClick: () => { setFiltersOpen(v => !v); setAdvisorOpen(false) },
                  },
                    h('span', null, '筛选'),
                    anyFilter ? h('span', { className: 'dsmc-filter-badge' }, String(activeFilterKeys.length)) : null,
                    h(Icon, { name: 'chevron', size: 11, className: `dsmc-mini-chevron${filtersOpen ? ' is-open' : ''}` }),
                  ),
                  h('button', {
                    type: 'button',
                    className: `dsmc-probe-btn${probeRunning ? ' is-running' : ''}`,
                    disabled: probeDisabled,
                    'data-tip': probeTipText,
                    'aria-label': probeRunning ? `正在探测 ${probeJob.done}/${probeJob.total}，点击取消` : `探测未检测或已过期的模型（当前范围 ${probeTargetEntries.length} 款对话模型，按住 Shift 全部重测）`,
                    onClick: (event) => {
                      if (probeRunning) cancelProbe()
                      else runProbeEntries(probeTargetEntries, !!(event && event.shiftKey))
                    },
                  },
                    probeRunning
                      ? h('span', { className: 'dsmc-spinner dsmc-probe-spinner', 'aria-hidden': true })
                      : h(Icon, { name: 'probe', size: 13 }),
                    h('span', { className: 'dsmc-probe-btn-text' }, probeRunning ? `检测中 ${probeJob.done}/${probeJob.total}` : '探测'),
                  ),
                ) : null,
                !isSwarmNav && filtersOpen
                  ? h('div', { className: 'dsmc-filter-panel' },
                    h('div', { className: 'dsmc-filters', role: 'group', 'aria-label': '筛选模型' },
                      FILTER_DEFS.map(def => h('button', {
                        key: def.key,
                        type: 'button',
                        className: `dsmc-filter-chip${filters[def.key] ? ' is-active' : ''}`,
                        'aria-pressed': !!filters[def.key],
                        'data-tip': def.tip,
                        onClick: () => toggleFilter(def.key),
                      }, def.label)),
                      anyFilter
                        ? h('button', {
                          type: 'button',
                          className: 'dsmc-filter-clear',
                          onClick: () => { setFilters({}); setKbIndex(0) },
                        }, '清除')
                        : null,
                    ),
                    h('div', { className: 'dsmc-filter-data-row', 'data-tip': benchFetched ? `数据抓取时间：${formatDate(benchFetched, true)}` : '' },
                      h('span', { className: `dsmc-dataline-dot${bench.status === 'error' ? ' is-error' : bench.liveAt ? ' is-live' : ''}` }),
                      h('span', { className: 'dsmc-filter-data-text' }, dataLine),
                      h('button', {
                        type: 'button',
                        className: `dsmc-bench-refresh-btn${bench.refreshing ? ' is-spinning' : ''}`,
                        disabled: bench.refreshing,
                        onClick: () => refreshBenchmark(true),
                      }, bench.refreshing ? '刷新中…' : '刷新榜单'),
                    ),
                  )
                  : null,
                advisorOpen
                  ? h(React.Fragment, null,
                    h('div', { className: 'dsmc-pop-backdrop', onMouseDown: (event) => { event.stopPropagation(); setAdvisorOpen(false) } }),
                    h(ModelAdvisor, {
                      pick: advisorScenario.key,
                      results: advisorResults,
                      pendingKey: busyKey,
                      onPick: (key) => setAdvisorPick(key),
                      onClose: () => setAdvisorOpen(false),
                      onUse: (entry) => choose(entry),
                      onOpenDetail: (entry) => { setAdvisorOpen(false); openDetail(entry.key) },
                    }),
                  )
                  : null,
                !isSwarmNav && bench.status === 'error' && !filtersOpen
                  ? h('button', {
                    type: 'button',
                    className: 'dsmc-bench-alert',
                    'data-tip': `榜单刷新失败：${bench.error || ''}（点击重试）`,
                    onClick: () => refreshBenchmark(true),
                  },
                    h(Icon, { name: 'warning', size: 12 }),
                    h('span', null, `榜单暂未更新，使用${bench.liveAt ? '上次数据' : '内置基线'} · 点击重试`),
                  )
                  : null,
                !isSwarmNav ? errorNode : null,
                !isSwarmNav ? noticeNode : null,
                h('div', { className: 'dsmc-body' },
                  h('nav', { className: 'dsmc-nav', 'aria-label': '模型分类' },
                    visibleNav.map((item, index) => item.type === 'separator'
                      ? h('div', { key: `sep-${index}`, className: 'dsmc-nav-sep' })
                      : h('button', {
                        key: item.key,
                        type: 'button',
                        className: `dsmc-nav-item${nav === item.key && (!query || !!activeFolder) ? ' is-active' : ''}`,
                        onClick: () => selectNav(item.key),
                      },
                        h(Icon, { name: item.icon, size: 15 }),
                        h('span', { className: 'dsmc-nav-label' }, item.label),
                        item.key !== 'swarm' ? h('span', { className: 'dsmc-nav-count' }, counts[item.key] ?? 0) : null,
                      )),
                  ),
                  h('div', { className: 'dsmc-main-col' },
                    isSwarmNav
                      ? h('div', { ref: contentRef, className: 'dsmc-content dsmc-swarm-content' },
                        h(SwarmPanel, {
                          sessionId,
                          entries,
                          useProjection: props.useProjection,
                          setTeamMode: props.setTeamMode,
                          onClosePanel: closePanel,
                        }))
                      : h(React.Fragment, null,
                    showRecentBar
                      ? h('div', { className: 'dsmc-recent-bar', role: 'group', 'aria-label': '最近使用' },
                        h('span', { className: 'dsmc-recent-label' }, '最近'),
                        h('div', { className: 'dsmc-recent-chips' },
                          recentChips.map(entry => h('button', {
                            key: entry.key,
                            type: 'button',
                            className: `dsmc-recent-chip${entry.key === currentKey ? ' is-current' : ''}`,
                            title: `${entry.classification.platformName} · ${entry.model.name} · 点击直接切换`,
                            disabled: !!busyKey,
                            onClick: () => choose(entry),
                          },
                            h(BrandMark, { entry, size: 14 }),
                            h('span', { className: 'dsmc-recent-chip-name' }, entry.model.name),
                          )),
                        ),
                      )
                      : null,
                    showViewBar
                      ? h('div', { className: 'dsmc-view-bar' },
                        h('span', { className: 'dsmc-view-bar-text' }, folderViewPref
                          ? `${sectionEntries.length} 款模型 · ${folders.length} 个文件夹`
                          : `${sectionEntries.length} 款模型 · 平铺列表`),
                        h('div', { className: 'dsmc-view-switch', role: 'group', 'aria-label': '列表视图' },
                          h('button', {
                            type: 'button',
                            className: `dsmc-view-btn${folderViewPref ? ' is-active' : ''}`,
                            'aria-pressed': folderViewPref,
                            onClick: () => setViewModeForNav(nav, 'folder'),
                          }, '文件夹'),
                          h('button', {
                            type: 'button',
                            className: `dsmc-view-btn${!folderViewPref ? ' is-active' : ''}`,
                            'aria-pressed': !folderViewPref,
                            onClick: () => setViewModeForNav(nav, 'flat'),
                          }, '平铺'),
                        ),
                      )
                      : null,
                    h('div', { ref: contentRef, className: 'dsmc-content' },
                      state.status === 'loading' && entries.length === 0
                        ? h('div', { className: 'dsmc-empty' }, '正在读取模型目录…')
                        : h('div', { className: 'dsmc-folder-pane' },
                          showingFolderGrid
                            ? (visibleFolders.length === 0
                              ? h('div', { className: 'dsmc-empty' }, '这个分类暂时没有模型')
                              : h(React.Fragment, null,
                                h('div', { className: 'dsmc-folder-tip' }, folderTip),
                                h('div', { className: 'dsmc-folders' },
                                  visibleFolders.map((folderItem, folderIndex) => {
                                    const stats = probeStatsFor(folderItem.entries)
                                    return h('button', {
                                      key: folderItem.key,
                                      type: 'button',
                                      className: `dsmc-folder-card${kbIndex === folderIndex ? ' is-kb' : ''}`,
                                      onClick: () => {
                                        if (folderGrid) openFolder(folderItem.key)
                                        else openBrandFolder(folderItem.key)
                                      },
                                    },
                                      h('span', { className: 'dsmc-folder-icon' }, h(CompanyMark, { brand: folderItem.brand, size: 32 })),
                                      h('span', { className: 'dsmc-folder-copy' },
                                        h('span', { className: 'dsmc-folder-name' }, folderItem.label),
                                        folderItem.sub ? h('span', { className: 'dsmc-folder-sub' }, folderItem.sub) : null,
                                      ),
                                      h('span', {
                                        className: `dsmc-folder-count${stats.known > 0 ? (stats.available > 0 ? ' is-ok' : ' is-bad') : ''}`,
                                        'data-tip': stats.known > 0
                                          ? `已检测 ${stats.known}/${folderItem.entries.length} 款，其中 ${stats.available} 款可用`
                                          : `尚未检测 · 点「探测」只测未检测/已过期模型`,
                                      }, stats.known > 0 ? `${stats.available}/${folderItem.entries.length} 可用` : `${folderItem.entries.length} 款`),
                                    )
                                  }),
                                ),
                              ))
                            : h(React.Fragment, null,
                              activeFolder
                                ? h('div', { className: 'dsmc-folder-head' },
                                  h('button', {
                                    type: 'button',
                                    className: 'dsmc-folder-back',
                                    onClick: () => {
                                      if (query) setQuery('')
                                      if (activeBrandFolder) returnToParentFolder()
                                      else returnToFolders()
                                    },
                                  },
                                    h(Icon, { name: 'back', size: 13 }),
                                    h('span', null, activeBrandFolder ? activeFolder.label : navLabel),
                                  ),
                                  activeBrandFolder
                                    ? h('span', { className: 'dsmc-folder-crumb-path' },
                                      h('button', {
                                        type: 'button',
                                        className: 'dsmc-folder-crumb-parent',
                                        title: `返回「${activeFolder.label}」`,
                                        onClick: returnToParentFolder,
                                      }, activeFolder.label),
                                      h('span', { className: 'dsmc-folder-crumb-sep', 'aria-hidden': 'true' }, '›'),
                                      h('span', { className: 'dsmc-folder-crumb-name' }, activeBrandFolder.label),
                                    )
                                    : h('span', { className: 'dsmc-folder-crumb-name' }, activeFolder.label),
                                  (query || anyFilter)
                                    ? h('div', { className: 'dsmc-scope-toggle', role: 'group', 'aria-label': '搜索范围' },
                                      h('button', {
                                        type: 'button',
                                        className: `dsmc-scope-btn${!searchAll ? ' is-active' : ''}`,
                                        'aria-pressed': !searchAll,
                                        onClick: () => { setSearchAll(false); setKbIndex(0) },
                                      }, '仅此文件夹'),
                                      h('button', {
                                        type: 'button',
                                        className: `dsmc-scope-btn${searchAll ? ' is-active' : ''}`,
                                        'aria-pressed': searchAll,
                                        onClick: () => { setSearchAll(true); setKbIndex(0) },
                                      }, '搜全部'),
                                    )
                                    : null,
                                  h('span', { className: 'dsmc-folder-crumb-count' }, (query || anyFilter)
                                    ? `${flatEntries.length} 条结果`
                                    : (() => {
                                      const scopeEntries = activeBrandFolder ? activeBrandFolder.entries : activeFolder.entries
                                      const stats = probeStatsFor(scopeEntries)
                                      return stats.known > 0
                                        ? `${stats.available}/${scopeEntries.length} 可用`
                                        : `${scopeEntries.length} 款`
                                    })()),
                                )
                                : null,
                              displayedSections.length === 0
                                ? h('div', { className: 'dsmc-empty' },
                                  query
                                    ? ((activeBrandFolder || activeFolder) && !searchAll ? `「${(activeBrandFolder || activeFolder).label}」里没有匹配的模型（可切「搜全部」）` : '没有匹配的模型')
                                    : anyFilter
                                      ? (filters.available && Object.keys(probeHealth).length === 0
                                        ? '先点右上角「探测」检测当前列表，再筛选可用模型'
                                        : filters.available
                                          ? '当前筛选下没有已确认可用的模型（可取消其他筛选或重新探测）'
                                          : '没有符合筛选条件的模型')
                                      : '这个分类暂时没有模型')
                                : displayedSections.map(section => h('section', { key: section.key, className: `dsmc-group${section.isNonChat ? ' is-nonchat' : ''}` },
                                  section.isNonChat
                                    ? h('button', {
                                      type: 'button',
                                      className: 'dsmc-group-title dsmc-nonchat-head',
                                      'aria-expanded': !section.collapsed,
                                      onClick: () => {
                                        saveScroll()
                                        setShowNonChat(v => !v)
                                        setKbIndex(0)
                                      },
                                    },
                                      h(Icon, { name: 'chevron', size: 11, className: `dsmc-mini-chevron${!section.collapsed ? ' is-open' : ''}` }),
                                      h('span', null, section.title),
                                      h('span', { className: 'dsmc-nonchat-hint' }, section.collapsed ? '点击展开' : '点击收起'),
                                    )
                                    : h('div', { className: 'dsmc-group-title' }, section.title),
                                  section.entries.map((entry, rowIndex) => h(ModelRow, {
                                    key: entry.key,
                                    entry,
                                    index: rowIndex,
                                    metric: entryMetrics.get(entry.key),
                                    selected: entry.key === currentKey,
                                    pending: busyKey === entry.key,
                                    favorite: favorites.includes(entry.key),
                                    compared: compareKeys.includes(entry.key),
                                    compareDisabled: compareKeys.length >= 3,
                                    kbActive: entry.key === kbActiveKey,
                                    probeRecord: probeHealth[entry.key] || null,
                                    probing: probingSet.has(entry.key),
                                    onToggleFavorite: handleFavoriteAction,
                                    onToggleCompare: handleCompareAction,
                                    onChoose: handleChooseAction,
                                    onInfo: handleInfoAction,
                                  })),
                                )),
                            ),
                        ),
                    ),
                      ),
                  ),
                ),
                !isSwarmNav && compareItems.length > 0
                  ? h('div', { className: 'dsmc-compare-tray' },
                    h('div', { className: 'dsmc-tray-chips' },
                      compareItems.map(({ entry }) => h('span', { key: entry.key, className: 'dsmc-tray-chip' },
                        h(BrandMark, { entry, size: 17 }),
                        h('span', { className: 'dsmc-tray-chip-name' }, entry.model.name),
                        h('button', {
                          type: 'button',
                          className: 'dsmc-tray-chip-x',
                          'aria-label': `移出 ${entry.model.name}`,
                          'data-tip': '移出对比',
                          onClick: () => setCompareKeys(prev => prev.filter(k => k !== entry.key)),
                        }, h(Icon, { name: 'close', size: 11 })),
                      )),
                    ),
                    h('div', { className: 'dsmc-tray-actions' },
                      h('button', {
                        type: 'button',
                        className: 'dsmc-tray-clear',
                        onClick: () => setCompareKeys([]),
                      }, '清空'),
                      h('button', {
                        type: 'button',
                        className: 'dsmc-tray-go',
                        disabled: compareItems.length < 2,
                        'data-tip': compareItems.length < 2 ? '至少选择 2 款模型才能并排对比' : '并排对比已选模型',
                        onClick: () => {
                          if (compareItems.length < 2) return
                          setActionError('')
                          setDetailKey(null)
                          setAdvisorOpen(false)
                          setCompareOpen(true)
                        },
                      },
                        h(Icon, { name: 'compare', size: 12 }),
                        h('span', null, compareItems.length < 2 ? `对比 (${compareItems.length}/2)` : `开始对比 (${compareItems.length})`),
                      ),
                    ),
                  )
                  : null,
                !isSwarmNav ? h('div', { className: `dsmc-footer${effortChoices.length > 0 && currentEntry ? '' : ' is-team-only'}` },
                  effortChoices.length > 0 && currentEntry
                    ? h(React.Fragment, null,
                      h('span', { className: 'dsmc-footer-label' }, '推理强度'),
                      h(EffortTube, {
                        levels: effortChoices,
                        value: effectiveEffort,
                        disabled: locked,
                        busy: !!busyKey,
                        onPick: effortId => chooseEffort(effortId),
                      }),
                    )
                    : null,
                  teamOrbNode,
                ) : null,
                !isSwarmNav ? h('div', { className: 'dsmc-shortcuts', 'aria-hidden': true },
                  h('span', { className: 'dsmc-shortcut' }, h('kbd', null, '↑↓'), '选择'),
                  h('span', { className: 'dsmc-shortcut' }, h('kbd', null, 'Enter'), '使用'),
                  h('span', { className: 'dsmc-shortcut' }, h('kbd', null, '→'), '详情'),
                  h('span', { className: 'dsmc-shortcut' }, h('kbd', null, 'Alt M'), '唤起'),
                  h('span', { className: 'dsmc-shortcut' }, h('kbd', null, 'Esc'), '关闭'),
                ) : null,
              ),
          ),
          document.body,
        ),
        h(TipLayer, { open }),
      )
    }