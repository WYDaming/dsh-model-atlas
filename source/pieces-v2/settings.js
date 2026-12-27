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