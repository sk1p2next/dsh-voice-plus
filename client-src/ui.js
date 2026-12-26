/* ---------------------------------------------------------------- React UI */

const h = React.createElement
const { useState, useEffect, useRef, useCallback, useLayoutEffect } = React

function comboText(combo) {
  return comboKeycaps(combo).join(' + ')
}

function LevelBars({ level }) {
  const weights = [0.5, 0.85, 1, 0.72, 0.42]
  const bars = weights.map((weight, index) => {
    const wobble = 0.82 + 0.18 * Math.sin(index * 1.7 + (level || 0) * 18)
    const height = Math.max(3, Math.round(Math.min(1, (level || 0) * (0.9 + weight * 0.9)) * 16 * wobble))
    return h('i', { key: index, style: { height: `${height}px` } })
  })
  return h('span', { className: 'vp-meter', 'aria-hidden': 'true' }, ...bars)
}

function describeStatus(voice) {
  if (voice.notice && voice.notice.kind === 'error') return voice.notice.text
  if (voice.paused) return t('paused')
  if (voice.phase === 'speech') return t('speaking')
  if (voice.phase === 'transcribing' || (voice.pendingJobs > 0 && voice.phase !== 'speech' && voice.phase !== 'listening')) return t('transcribing')
  if (voice.phase === 'delivering') return t('delivering')
  if (voice.phase === 'listening') {
    if (voice.mode === 'ptt') return t('listeningHold')
    if (voice.mode === 'continuous') return t('listeningContinuous')
    return t('listening')
  }
  if (voice.notice) return voice.notice.text
  if (!voice.connected) return t('hostOffline')
  if (!voice.hostReady) return t('hostConnecting')
  return null
}

function FloatingHud({ voice }) {
  if (voice.settingsOpen) return null
  const active = voice.phase !== 'idle' || voice.continuous || !!voice.pendingDelivery || voice.pendingJobs > 0 || voice.paused
  const noticeVisible = voice.notice && (voice.notice.kind === 'error' || voice.notice.kind === 'ok')
  if (!active && !noticeVisible) return null
  let dotClass = 'vp-dot vp-idle'
  if (voice.notice && voice.notice.kind === 'error' && (voice.phase === 'idle' || voice.phase === 'transcribing')) dotClass = 'vp-dot vp-err'
  else if (voice.phase === 'listening' || voice.phase === 'speech') dotClass = voice.paused ? 'vp-dot vp-warn' : 'vp-dot vp-pulse'
  else if (voice.phase === 'transcribing' || voice.phase === 'delivering' || voice.pendingJobs > 0) dotClass = 'vp-dot vp-warn vp-pulse'
  else if (voice.notice && voice.notice.kind === 'ok') dotClass = 'vp-dot vp-ok'
  const status = describeStatus(voice)
  const detail = voice.phase === 'speech' ? voice.interimText : (voice.pendingDelivery ? voice.pendingDelivery.text : '')
  const showMeter = voice.phase === 'listening' || voice.phase === 'speech' || voice.continuous
  const showCountdown = voice.phase === 'speech' && voice.mode !== 'ptt' && !voice.paused && voice.silenceRemainingMs != null
  const cancelCombo = voice.settings?.hotkeys?.cancel
  const classes = ['vp-hud']
  if (voice.notice && voice.notice.kind === 'error' && voice.phase === 'idle') classes.push('vp-hud-error')
  else if (voice.notice && voice.notice.kind === 'ok' && voice.phase === 'idle') classes.push('vp-hud-ok')
  const children = [
    h('span', { key: 'dot', className: dotClass }),
    status ? h('span', { key: 'status', className: 'vp-hud-status' }, status) : null,
    showMeter ? h(LevelBars, { key: 'meter', level: voice.level }) : null,
    detail ? h('span', { key: 'detail', className: 'vp-hud-text', title: detail }, detail) : null,
    showCountdown ? h('span', { key: 'countdown', className: 'vp-hud-chip' }, `${(voice.silenceRemainingMs / 1000).toFixed(1)}s`) : null,
    voice.continuous && voice.mode === 'continuous'
      ? h('span', { key: 'mode', className: 'vp-hud-chip' }, t('actionContinuous'))
      : null,
    cancelCombo && active
      ? h('span', { key: 'hint', className: 'vp-hud-hint' }, t('hudCancelHint', { key: comboText(cancelCombo) }))
      : null,
  ].filter(Boolean)
  return ReactDOM.createPortal(h('div', { className: classes.join(' '), 'data-vp-hud': voice.phase }, ...children), document.body)
}

/* ---------------------------------------------------------------- settings widgets */

function switchControl(checked, onChange) {
  return h('label', { className: 'vp-switch' },
    h('input', { type: 'checkbox', checked: !!checked, onChange: event => onChange(event.target.checked) }),
    h('span', { className: 'vp-switch-track' }),
  )
}

function ToggleRow({ label, desc, checked, onChange, disabled }) {
  return h('div', { className: 'vp-row vp-row-inline' },
    h('div', { style: { minWidth: 0 } },
      h('div', { className: 'vp-label' }, label),
      desc ? h('div', { className: 'vp-desc' }, desc) : null,
    ),
    disabled ? h('span', { className: 'vp-inline-note' }, disabled) : switchControl(checked, onChange),
  )
}

function RangeRow({ label, desc, value, min, max, step, display, onChange }) {
  return h('div', { className: 'vp-row' },
    h('div', { className: 'vp-row-head' },
      h('span', { className: 'vp-label' }, label),
      h('span', { className: 'vp-value' }, display),
    ),
    h('input', {
      type: 'range', className: 'vp-range', min, max, step, value,
      onChange: event => onChange(Number(event.target.value)),
    }),
    desc ? h('div', { className: 'vp-desc' }, desc) : null,
  )
}

function Section({ title, children }) {
  const list = Array.isArray(children) ? children : (children === undefined || children === null ? [] : [children])
  return h('section', { className: 'vp-section' },
    title ? h('div', { className: 'vp-section-title' }, title) : null,
    ...list,
  )
}

function HotkeyInput({ action, combo, hotkeys, onChange, onCaptureChange }) {
  const [capturing, setCapturing] = useState(false)
  const [error, setError] = useState('')
  const fieldRef = useRef(null)

  const stopCapture = useCallback(() => {
    setCapturing(false)
    setError('')
    onCaptureChange(null)
  }, [onCaptureChange])

  useEffect(() => {
    if (!capturing) return undefined
    const onKey = event => {
      if (event.repeat) { event.preventDefault(); event.stopPropagation(); return }
      if (event.isComposing) return
      const isPlain = !event.ctrlKey && !event.altKey && !event.shiftKey && !event.metaKey
      if (/^(Control|Alt|Shift|Meta|OS)(Left|Right)$/.test(event.code)) {
        event.preventDefault(); event.stopPropagation(); return
      }
      event.preventDefault()
      event.stopPropagation()
      if (event.code === 'Escape' && isPlain) { stopCapture(); return }
      if ((event.code === 'Backspace' || event.code === 'Delete') && isPlain) {
        onChange('')
        setCapturing(false); setError(''); onCaptureChange(null)
        return
      }
      const next = comboFromEvent(event)
      if (!next || !comboIsUsable(next, action)) { setError(t('hotkeyInvalid')); return }
      for (const [otherAction, otherCombo] of Object.entries(hotkeys || {})) {
        if (otherAction === action) continue
        if (otherCombo && otherCombo === next) {
          setError(t('hotkeyConflict', { name: t('action' + otherAction.charAt(0).toUpperCase() + otherAction.slice(1)) }))
          return
        }
      }
      setError('')
      onChange(next)
      setCapturing(false)
      onCaptureChange(null)
    }
    const onPointerDown = event => {
      if (fieldRef.current && !fieldRef.current.contains(event.target)) stopCapture()
    }
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('keyup', onKey, true)
    window.addEventListener('pointerdown', onPointerDown, true)
    return () => {
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('keyup', onKey, true)
      window.removeEventListener('pointerdown', onPointerDown, true)
    }
  }, [capturing, action, hotkeys, onChange, onCaptureChange, stopCapture])

  useEffect(() => () => { if (capturing) onCaptureChange(null) }, [capturing, onCaptureChange])

  const caps = comboKeycaps(combo)
  let content
  if (capturing) content = [h('span', { key: 'press' }, t('hotkeyPress'))]
  else if (caps.length === 0) content = [h('span', { key: 'none', style: { opacity: 0.55 } }, t('hotkeyNotSet'))]
  else {
    content = []
    caps.forEach((cap, index) => {
      if (index > 0) content.push(h('span', { key: `p${index}`, className: 'vp-kbd-plus' }, '+'))
      content.push(h('span', { key: `k${index}`, className: 'vp-kbd' }, cap))
    })
  }
  return h('div', { className: 'vp-row' },
    h('button', {
      type: 'button', ref: fieldRef,
      className: `vp-hotkey-field${capturing ? ' vp-capturing' : ''}`,
      'data-vp-hotkey': action,
      onClick: () => { setError(''); setCapturing(true); onCaptureChange(action) },
    }, ...content),
    error ? h('div', { className: 'vp-err-text' }, error) : null,
  )
}

/* ---------------------------------------------------------------- settings drawer */

function historyDateTime(timestamp) {
  try {
    const d = new Date(timestamp)
    const p = n => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
  } catch { return '' }
}

function shortSessionId(sessionId) {
  const raw = String(sessionId || '')
  const stripped = raw.replace(/^session[-_]/i, '')
  return (stripped || raw).slice(0, 8)
}

function historyFileStamp(timestamp) {
  try {
    const d = new Date(timestamp)
    const p = n => String(n).padStart(2, '0')
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`
  } catch { return String(timestamp) }
}

function historyStatusLabel(status) {
  const value = String(status || 'pending')
  return t(`status${value.charAt(0).toUpperCase()}${value.slice(1)}`)
}

function historyMarkdown(title, entries, exportedAt) {
  const lines = [
    `# ${t('recentTitle')} · ${title}`,
    '',
    `- ${t('historyCountSummary', { count: entries.length, sessions: new Set(entries.map(item => item.sessionId || '')).size })}`,
    `- ${historyDateTime(exportedAt)}`,
    '',
  ]
  for (const item of entries) {
    const meta = [historyDateTime(item.at), historyStatusLabel(item.status)]
    if (item.engine) {
      const label = engineName(item.engine)
      meta.push(item.model && item.model !== label ? `${label} · ${item.model}` : label)
    }
    if (Number.isFinite(item.inferenceSeconds)) meta.push(`${item.inferenceSeconds.toFixed(2)}s`)
    lines.push(`## ${meta.join(' · ')}`, '', String(item.text || ''), '')
  }
  return `${lines.join('\n').trim()}\n`
}

function downloadTextFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.style.display = 'none'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => { try { URL.revokeObjectURL(url) } catch { /* ignore */ } }, 1500)
}

function SettingsDrawer({ voice, actions }) {
  const open = voice.settingsOpen
  const [tab, setTab] = useState('general')
  const [historySearch, setHistorySearch] = useState('')
  const bodyRef = useRef(null)
  const [replaceText, setReplaceText] = useState('')
  const [replaceDirty, setReplaceDirty] = useState(false)
  const [replaceApplied, setReplaceApplied] = useState(false)
  const [capturingAction, setCapturingAction] = useState(null)
  const [busy, setBusy] = useState(null)
  const [copiedId, setCopiedId] = useState(null)
  const [modelPathDraft, setModelPathDraft] = useState('')
  const [customRepo, setCustomRepo] = useState('')
  const [customFolder, setCustomFolder] = useState('')
  const [customFiles, setCustomFiles] = useState(null)
  const [customChecked, setCustomChecked] = useState(() => new Set())
  const [customInspecting, setCustomInspecting] = useState(false)
  const [customError, setCustomError] = useState('')
  const [vocabularyText, setVocabularyText] = useState('')
  const [vocabularyDirty, setVocabularyDirty] = useState(false)
  const [vocabularyApplied, setVocabularyApplied] = useState(false)
  const [confirm, setConfirm] = useState(null)

  useEffect(() => {
    if (!open) return
    const settings = voice.settings
    setReplaceText((settings.replacements || []).map(rule => `${rule.from}=>${rule.to}`).join('\n'))
    setReplaceDirty(false)
    setReplaceApplied(false)
    setCapturingAction(null)
    setModelPathDraft(settings.modelPath || '')
    setVocabularyText((Array.isArray(settings.vocabulary) ? settings.vocabulary : []).join('\n'))
    setVocabularyDirty(false)
    setVocabularyApplied(false)
    setHistorySearch('')
    setConfirm(null)
  }, [open])

  useEffect(() => {
    if (!open) return
    setModelPathDraft(voice.settings.modelPath || '')
  }, [voice.settings.modelPath, open])

  useEffect(() => {
    if (!open) return undefined
    const onKey = event => {
      if (event.key === 'Escape' && !event.ctrlKey && !event.altKey && !event.shiftKey && !event.metaKey) {
        event.preventDefault()
        event.stopPropagation()
        if (confirm) setConfirm(null)
        else actions.closeSettings()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, actions, confirm])

  const onCaptureChange = useCallback(value => {
    setCapturingAction(value)
    actions.setHotkeyCapture(value !== null)
  }, [actions])

  if (!open) return null

  const settings = voice.settings
  const engines = voice.engines || []
  const models = voice.models || []
  const active = voice.active || null
  const hotkeys = settings.hotkeys || {}
  const hotkeysInfo = voice.hotkeysInfo || null

  const save = patch => actions.saveSettings(patch)

  const applyReplacements = () => {
    const rules = []
    for (const rawLine of replaceText.split(/\r?\n/)) {
      const line = rawLine.trim()
      if (!line) continue
      const index = line.indexOf('=>')
      if (index <= 0) continue
      const from = line.slice(0, index).trim()
      const to = line.slice(index + 2).trim()
      if (from) rules.push({ from, to })
    }
    save({ replacements: rules })
    setReplaceDirty(false)
    setReplaceApplied(true)
    setTimeout(() => setReplaceApplied(false), 1800)
  }

  const applyVocabulary = () => {
    const terms = []
    const seen = new Set()
    for (const rawLine of vocabularyText.split(/\r?\n/)) {
      const term = rawLine.trim().replace(/\s+/g, ' ')
      if (!term) continue
      const key = term.toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      terms.push(term)
      if (terms.length >= 200) break
    }
    save({ vocabulary: terms })
    setVocabularyDirty(false)
    setVocabularyApplied(true)
    setTimeout(() => setVocabularyApplied(false), 1800)
  }

  const commitModelPath = () => {
    const value = modelPathDraft.trim()
    if (value !== (settings.modelPath || '')) save({ modelPath: value })
  }

  const runBusy = async (key, fn) => {
    if (busy) return
    setBusy(key)
    try { await fn() } finally { setBusy(null) }
  }

  const copyText = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => setCopiedId(current => current === id ? null : current), 1500)
    } catch {
      actions.notice('error', t('copyFailed'))
    }
  }

  const inspectCustomRepo = async () => {
    const input = customRepo.trim()
    if (!input) { setCustomError(t('customRepoRequired')); return }
    setCustomInspecting(true)
    setCustomError('')
    try {
      const data = await actions.inspectRepo(input)
      setCustomFiles(data)
      setCustomFolder(data.suggestedFolder || '')
      setCustomChecked(new Set(data.suggestedFiles || []))
    } catch (error) {
      setCustomFiles(null)
      setCustomChecked(new Set())
      setCustomError((error && error.message) || String(error))
    } finally {
      setCustomInspecting(false)
    }
  }

  const toggleCustomFile = path => {
    setCustomChecked(prev => {
      const next = new Set(prev)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return next
    })
  }

  const startCustomDownload = () => {
    if (!customFiles) return
    const selected = (customFiles.files || [])
      .filter(file => customChecked.has(file.path))
      .map(file => ({ path: file.path, sizeBytes: file.sizeBytes || 0 }))
    if (selected.length === 0) { setCustomError(t('customNothingSelected')); return }
    setCustomError('')
    actions.startCustomDownload({ repo: customFiles.repo, files: selected, folder: customFolder.trim() })
  }

  const statusClass = !voice.hostReady ? 'vp-warn' : (active && active.model && active.loaded && !active.error ? 'vp-ok' : (active && active.error ? 'vp-err' : 'vp-warn'))
  let statusLine
  if (!voice.hostReady) statusLine = voice.hostInitError ? voice.hostInitError : (voice.connected ? t('hostConnecting') : t('hostOffline'))
  else if (!active || !active.model) statusLine = (active && active.reason) || t('noModels')
  else if (active.error) statusLine = `${active.model.name} · ${active.error}`
  else if (active.loaded) {
    const suffix = active.loadMs ? ` · ${active.loadMs} ms` : ''
    const engineLabel = engineName(active.model.engine)
    const detail = active.model.name === engineLabel ? active.model.kind : `${engineLabel} / ${active.model.kind}`
    statusLine = `${t('modelLoaded')} · ${active.model.name} (${detail})${suffix}`
  } else if (active.loading) statusLine = `${t('modelLoading')} · ${active.model.name}`
  else {
    const engineLabel = engineName(active.model.engine)
    const detail = active.model.name === engineLabel ? active.model.kind : `${engineLabel} / ${active.model.kind}`
    statusLine = `${t('modelNotLoaded')} · ${active.model.name} (${detail})`
  }

  const engineOptions = [
    h('option', { key: 'auto', value: 'auto' }, t('engineAuto')),
    ...engines.map(engine => h('option', { key: engine.id, value: engine.id }, `${engine.name}${engine.available ? '' : ` · ${engine.checking ? t('modelLoading') : '×'}`}`)),
  ]
  const modelOptions = [h('option', { key: 'auto', value: 'auto' }, t('modelAuto'))]
  if (settings.modelId !== 'auto' && !models.some(model => model.id === settings.modelId)) {
    modelOptions.push(h('option', { key: 'missing', value: settings.modelId }, `${settings.modelId} (?)`))
  }
  for (const model of models) {
    modelOptions.push(h('option', { key: model.id, value: model.id }, `${model.label || model.name}${model.available ? '' : ' ×'}`))
  }

  const engineChips = engines.map(engine => h('span', {
    key: engine.id, className: `vp-chip${engine.available ? ' vp-chip-ok' : ' vp-chip-off'}`, title: `${engine.detail || ''}\n${engine.hint || ''}`,
  }, h('span', { className: 'vp-chip-dot' }), `${engine.name}${engine.checking ? '…' : ''}`))

  const insertModes = [['cursor', 'insertCursor'], ['append', 'insertAppend'], ['replace', 'insertReplace']]

  const downloads = voice.downloads || null
  const dlActive = downloads && downloads.active ? downloads.active : null
  const dlBusy = !!(dlActive && dlActive.active)
  const dlSources = (downloads && downloads.sources && downloads.sources.length)
    ? downloads.sources
    : [{ id: 'hf-mirror' }, { id: 'huggingface' }]
  const dlPresets = (downloads && downloads.presets) || []
  const dlSourceValue = settings.downloadSource || 'hf-mirror'
  const sourceLabel = source => {
    const label = localizedText(source.labels, { zh: source.label, en: source.labelEn || source.label })
    if (label) return label
    return source.id === 'huggingface' ? t('downloadSourceHuggingFace') : t('downloadSourceHfMirror')
  }
  const presetName = preset => localizedText(preset.names, { zh: preset.name, en: preset.nameEn || preset.name })
  const activePreset = dlActive ? dlPresets.find(preset => preset.id === dlActive.presetId) : null
  const dlActiveName = dlActive
    ? (activePreset ? presetName(activePreset) : (dlActive.name || ''))
    : ''
  const downloadStatusNode = dlActive ? (() => {
    if (dlActive.active) {
      return h('div', { className: 'vp-download-panel', 'data-vp-download-progress': '' },
        h('div', { className: 'vp-row-head' },
          h('span', { className: 'vp-label' }, `${dlActiveName} · ${t('downloadProgressFiles', { index: dlActive.fileIndex, count: dlActive.fileCount })}`),
          h('span', { className: 'vp-value' }, `${Number(dlActive.percent || 0).toFixed(1)}%`),
        ),
        h('div', { className: 'vp-progress-track' }, h('div', { className: 'vp-progress-fill', style: { width: `${Math.max(2, Math.min(100, Number(dlActive.percent) || 0))}%` } })),
        h('div', { className: 'vp-row-head' },
          h('span', { className: 'vp-desc vp-mono' }, `${dlActive.fileName || ''} · ${formatBytesLocal(dlActive.receivedBytes)} / ${formatBytesLocal(dlActive.totalBytes)} · ${formatBytesLocal(dlActive.speedBytesPerSec)}/s`),
          h('button', { type: 'button', className: 'vp-btn', 'data-vp-download-cancel': '', onClick: () => actions.cancelDownload() }, t('downloadCancel')),
        ),
      )
    }
    if (dlActive.phase === 'done') {
      return h('div', { className: 'vp-status-line', 'data-vp-download-status': 'done' },
        h('span', { className: 'vp-status-dot vp-ok' }),
        h('div', null, `${t('downloadDone')}${dlActiveName ? ` · ${dlActiveName}` : ''}`),
      )
    }
    if (dlActive.phase === 'error') {
      return h('div', { className: 'vp-status-line', 'data-vp-download-status': 'error' },
        h('span', { className: 'vp-status-dot vp-err' }),
        h('div', { className: 'vp-err-text' }, t('downloadFailed', { message: dlActive.error || '' })),
      )
    }
    if (dlActive.phase === 'cancelled') {
      return h('div', { className: 'vp-desc', 'data-vp-download-status': 'cancelled' }, t('downloadCancelled'))
    }
    return null
  })() : null
  const downloadList = dlPresets.length === 0
    ? h('div', { className: 'vp-desc' }, t('downloadNoPresets'))
    : h('div', { className: 'vp-download-list' }, ...dlPresets.map(preset => {
      const installed = !!preset.installed
      const isCurrent = dlBusy && dlActive.presetId === preset.id
      return h('div', { key: preset.id, className: 'vp-download-item', 'data-vp-preset': preset.id },
        h('div', { className: 'vp-download-info' },
          h('div', { className: 'vp-download-name' }, presetName(preset)),
          h('div', { className: 'vp-download-desc' }, localizedText(preset.descriptions, { zh: preset.description, en: preset.descriptionEn || preset.description })),
          h('div', { className: 'vp-download-meta' }, `${engineName(preset.engine)} · ${String(preset.format || '').toUpperCase()} · ${formatBytesLocal(preset.sizeBytes)} · ${preset.repo}`),
        ),
        installed
          ? h('span', { className: 'vp-chip vp-chip-ok', 'data-vp-download-installed': preset.id }, t('downloadInstalled'))
          : h('button', {
            type: 'button', className: 'vp-btn vp-primary', 'data-vp-download': preset.id, disabled: dlBusy,
            onClick: () => actions.startDownload(preset.id),
          }, isCurrent ? t('downloading') : t('downloadBtn')),
      )
    }))

  const installState = voice.install || null
  const installing = !!(installState && installState.active)
  const installAction = installState && installState.action === 'uninstall' ? 'uninstall' : 'install'
  const installableEngines = engines.filter(engine => engine.installable)
  const engineInstallNode = installableEngines.length === 0 ? null : h('div', { className: 'vp-engine-install' },
    h('div', { className: 'vp-desc' }, t('engineInstallNote')),
    ...installableEngines.map(engine => {
      const isThis = !!(installState && installState.engine === engine.id)
      const taskActive = installing && isThis
      const thisInstalling = taskActive && installAction === 'install'
      const thisUninstalling = taskActive && installAction === 'uninstall'
      let action
      if (thisInstalling || thisUninstalling) {
        action = h('button', { type: 'button', className: 'vp-btn', 'data-vp-install-cancel': '', onClick: () => actions.cancelEngineInstall() },
          thisUninstalling ? t('engineUninstallCancel') : t('engineInstallCancel'))
      } else if (engine.available) {
        action = h('div', { className: 'vp-engine-actions' },
          h('span', { className: 'vp-chip vp-chip-ok', 'data-vp-engine-ready': engine.id }, t('engineReadyBadge')),
          h('button', {
            type: 'button', className: 'vp-btn vp-btn-danger-outline', 'data-vp-uninstall-engine': engine.id, disabled: installing || engine.checking,
            onClick: () => setConfirm({
              kind: 'engine', id: engine.id,
              title: t('engineUninstallConfirmTitle', { name: engine.name }),
              message: t('engineUninstallConfirmMessage', { name: engine.name, package: engine.packageName || engine.name }),
              detail: engine.detail || engine.packageName || '',
              confirmLabel: t('engineUninstall'),
            }),
          }, t('engineUninstall')),
        )
      } else {
        action = h('button', {
          type: 'button', className: 'vp-btn vp-primary', 'data-vp-install-engine': engine.id, disabled: installing || engine.checking,
          onClick: () => actions.installEngine(engine.id),
        }, installing ? t('engineInstalling') : t('installEngine'))
      }
      let desc = engine.hint
      if (thisInstalling) desc = installState.line || t('engineInstalling')
      else if (thisUninstalling) desc = installState.line || t('engineUninstalling')
      else if (!engine.available && engine.checking) desc = t('modelLoading')
      const stateLabel = engine.available
        ? (thisUninstalling ? t('engineUninstalling') : t('engineReadyBadge'))
        : (thisInstalling ? t('engineInstalling') : t('engineNeedInstall'))
      return h('div', { key: engine.id, className: 'vp-engine-row', 'data-vp-engine-row': engine.id },
        h('div', { style: { minWidth: 0, flex: 1 } },
          h('div', { className: 'vp-engine-name' }, engine.name, h('span', { className: 'vp-engine-state' }, stateLabel)),
          h('div', { className: 'vp-desc vp-engine-desc' }, desc),
        ),
        action,
      )
    }),
    installState && !installState.active && installState.phase === 'done'
      ? h('div', { className: 'vp-status-line', 'data-vp-install-status': 'done' }, h('span', { className: 'vp-status-dot vp-ok' }), h('div', null, installAction === 'uninstall' ? t('engineUninstallDone') : t('engineInstallDone')))
      : null,
    installState && !installState.active && installState.phase === 'error'
      ? h('div', { className: 'vp-status-line', 'data-vp-install-status': 'error' }, h('span', { className: 'vp-status-dot vp-err' }), h('div', { className: 'vp-err-text' }, installAction === 'uninstall' ? t('engineUninstallFailed', { message: installState.error || '' }) : t('engineInstallFailed', { message: installState.error || '' })))
      : null,
  )

  const modelList = models.length === 0 ? null : h('div', { className: 'vp-model-list', 'data-vp-model-list': '' },
    h('div', { className: 'vp-desc' }, t('installedModelsTitle', { count: models.length })),
    ...models.map(model => {
      const deletable = model.deletable !== false
      const isActive = !!(active && active.model && active.model.id === model.id)
      return h('div', { key: model.id, className: 'vp-model-item', 'data-vp-model-row': model.id },
        h('div', { className: 'vp-model-info' },
          h('div', { className: 'vp-model-name' },
            h('span', null, model.name),
            model.recommended ? h('span', { className: 'vp-chip vp-chip-accent', 'data-vp-model-recommended': model.id }, t('qualityRecommended')) : null,
            isActive ? h('span', { className: 'vp-chip vp-chip-ok', 'data-vp-model-active': model.id }, t('modelActiveBadge')) : null,
            model.quality === 'low' ? h('span', { className: 'vp-chip vp-chip-warn', 'data-vp-model-quality': 'low' }, t('qualityLow')) : null,
          ),
          h('div', { className: 'vp-model-meta' }, `${engineName(model.engine)} · ${model.kind}${model.sizeBytes > 0 ? ` · ${formatBytesLocal(model.sizeBytes)}` : ''}`),
          h('div', { className: 'vp-model-path vp-mono', title: model.path }, model.path),
        ),
        h('button', {
          type: 'button', className: 'vp-btn vp-btn-danger-outline', 'data-vp-delete-model': model.id,
          disabled: !deletable,
          title: deletable ? model.path : (model.deletableReason || ''),
          onClick: () => setConfirm({
            kind: 'model', id: model.id,
            title: t('modelDeleteConfirmTitle', { name: model.name }),
            message: t('modelDeleteConfirmMessage', { size: formatBytesLocal(model.sizeBytes || 0) }),
            detail: model.path,
            confirmLabel: t('modelDelete'),
          }),
        }, t('modelDelete')),
      )
    }),
  )

  const activeModelInfo = active && active.model ? models.find(model => model.id === active.model.id) || null : null
  const activeIsLowQuality = !!((active && active.model && active.model.quality === 'low') || (activeModelInfo && activeModelInfo.quality === 'low'))
  const bestSenseVoice = models.find(model => model.engine === 'sherpa-onnx' && model.kind === 'sensevoice' && model.available) || null
  const lowQualityHint = activeIsLowQuality ? h('div', { className: 'vp-status-line vp-status-warn', 'data-vp-quality-hint': '' },
    h('span', { className: 'vp-status-dot vp-warn' }),
    h('div', { style: { flex: 1, minWidth: 0 } },
      h('div', null, t('lowQualityHint')),
      h('div', { className: 'vp-btn-row', style: { marginTop: '6px' } },
        bestSenseVoice
          ? h('button', {
            type: 'button', className: 'vp-btn vp-primary', 'data-vp-switch-recommended': '',
            onClick: () => save({ modelId: bestSenseVoice.id, modelPath: '' }),
          }, t('switchToRecommended'))
          : h('button', {
            type: 'button', className: 'vp-btn vp-primary', 'data-vp-download-recommended': '', disabled: dlBusy,
            onClick: () => actions.startDownload('sensevoice-small'),
          }, t('downloadRecommended')),
      ),
    ),
  ) : null

  const usingCloud = settings.engine === 'deepseek-asr'
  const iconStyleOptions = [['classic', 'iconStyleClassic'], ['minimal', 'iconStyleMinimal'], ['soft', 'iconStyleSoft']]
  const soundThemeOptions = [['soft', 'soundThemeSoft'], ['crisp', 'soundThemeCrisp'], ['tech', 'soundThemeTech'], ['chime', 'soundThemeChime']]
  const audioProcessingOptions = [['compat', 'audioProcessingCompat'], ['standard', 'audioProcessingStandard'], ['raw', 'audioProcessingRaw']]

  const history = Array.isArray(voice.history) ? voice.history : []
  const historyQuery = historySearch.trim().toLowerCase()
  const filteredHistory = history.filter(item => {
    if (!historyQuery) return true
    const hay = `${item.text || ''} ${item.model || ''} ${item.engine || ''} ${item.sessionId || ''}`.toLowerCase()
    return hay.includes(historyQuery)
  })
  const historyGroupMap = new Map()
  for (const item of filteredHistory) {
    const key = item.sessionId || ''
    if (!historyGroupMap.has(key)) historyGroupMap.set(key, [])
    historyGroupMap.get(key).push(item)
  }
  const historyGroups = [...historyGroupMap.entries()]
    .map(([sessionId, entries]) => ({ sessionId, entries, latestAt: entries[0]?.at || 0 }))
    .sort((a, b) => b.latestAt - a.latestAt)
  const historySessionCount = new Set(history.map(item => item.sessionId || '')).size
  const currentSessionId = voice.currentSessionId || ''
  const currentSessionEntries = currentSessionId ? history.filter(item => item.sessionId === currentSessionId) : []
  const historyRetention = settings.historyRetention || 'both'
  const showHistoryMaxItems = historyRetention === 'count' || historyRetention === 'both'
  const showHistoryMaxDays = historyRetention === 'days' || historyRetention === 'both'

  const exportHistoryMarkdown = (entries, scope, sessionId = '') => {
    if (!entries || entries.length === 0) { actions.notice('info', t('historyExportEmpty')); return }
    try {
      const exportedAt = Date.now()
      const sessionLabel = scope === 'session'
        ? (sessionId ? t('historySessionLabel', { id: shortSessionId(sessionId) }) : t('historyNoSession'))
        : t('recentTitle')
      const markdown = historyMarkdown(sessionLabel, entries, exportedAt)
      const suffix = scope === 'session'
        ? `session-${sessionId ? shortSessionId(sessionId).replace(/[^a-zA-Z0-9_-]/g, '') || 'none' : 'none'}`
        : 'all'
      downloadTextFile(`voice-plus-${suffix}-${historyFileStamp(exportedAt)}.md`, markdown, 'text/markdown;charset=utf-8')
      actions.notice('ok', t('historyExportDone', { count: entries.length }))
    } catch (error) {
      actions.notice('error', t('historyExportFailed', { message: (error && error.message) || String(error) }))
    }
  }

  const exportHistoryJson = entries => {
    if (!entries || entries.length === 0) { actions.notice('info', t('historyExportEmpty')); return }
    try {
      const exportedAt = Date.now()
      const payload = { exportedAt: new Date(exportedAt).toISOString(), scope: 'all', count: entries.length, entries }
      downloadTextFile(`voice-plus-history-${historyFileStamp(exportedAt)}.json`, `${JSON.stringify(payload, null, 2)}\n`, 'application/json;charset=utf-8')
      actions.notice('ok', t('historyExportDone', { count: entries.length }))
    } catch (error) {
      actions.notice('error', t('historyExportFailed', { message: (error && error.message) || String(error) }))
    }
  }

  const allSections = [
    h(Section, { key: 'general', title: t('generalTitle') },
      h('div', { className: 'vp-row vp-row-inline' },
        h('div', { style: { minWidth: 0, flex: 1 } },
          h('div', { className: 'vp-label' }, t('uiLanguageLabel')),
          h('div', { className: 'vp-desc' }, t('uiLanguageHint')),
        ),
        h('select', {
          className: 'vp-select', style: { width: '168px', flex: 'none' }, 'data-vp-ui-language': '',
          value: settings.uiLanguage || 'auto',
          onChange: event => save({ uiLanguage: event.target.value }),
        },
          h('option', { key: 'auto', value: 'auto' }, t('uiLanguageAuto')),
          ...UI_LOCALES.map(code => h('option', { key: code, value: code }, UI_LANGUAGE_NATIVE_LABELS[code])),
        ),
      ),
    ),

    h(Section, { key: 'appearance', title: t('appearanceTitle') },
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, t('micIconStyleLabel')),
        h('div', { className: 'vp-style-grid', 'data-vp-icon-style-grid': '', role: 'radiogroup', 'aria-label': t('micIconStyleLabel') },
          ...iconStyleOptions.map(([value, key]) => {
            const selected = (settings.micIconStyle || 'classic') === value
            return h('button', {
              key: value, type: 'button', role: 'radio', 'aria-checked': selected,
              className: `vp-style-option${selected ? ' vp-active' : ''}`, 'data-vp-icon-style': value,
              onClick: () => save({ micIconStyle: value }),
            },
              h('span', { className: 'vp-style-preview' }, h(MicIcon, { style: value, state: selected ? 'listening' : 'idle', size: 20 })),
              h('span', { className: 'vp-style-name' }, t(key)),
            )
          }),
        ),
        h('div', { className: 'vp-desc' }, t('micIconStyleDesc')),
      ),
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, t('soundThemeLabel')),
        h('div', { className: 'vp-sound-row' },
          h('select', {
            className: 'vp-select', 'data-vp-sound-theme': '', value: settings.soundTheme || 'soft',
            onChange: event => save({ soundTheme: event.target.value }),
          }, ...soundThemeOptions.map(([value, key]) => h('option', { key: value, value }, t(key)))),
          h('button', {
            type: 'button', className: 'vp-btn', 'data-vp-sound-preview': '', disabled: settings.sounds === false,
            onClick: () => actions.previewSound('sent'),
          }, t('soundPreview')),
        ),
        h('div', { className: 'vp-desc' }, t('soundThemeDesc')),
      ),
      h(RangeRow, {
        label: t('soundVolumeLabel'), min: 0, max: 100, step: 5, value: Number.isFinite(Number(settings.soundVolume)) ? Number(settings.soundVolume) : 60,
        display: `${Number.isFinite(Number(settings.soundVolume)) ? Number(settings.soundVolume) : 60}%`,
        onChange: value => save({ soundVolume: value }),
      }),
    ),

    h(Section, { key: 'engine', title: t('engineTitle') },
      h('div', { className: 'vp-chip' + '', style: { display: 'flex', gap: '6px', alignItems: 'center', background: 'transparent', padding: 0, whiteSpace: 'normal', flexWrap: 'wrap' } }, ...engineChips),
      engineInstallNode,
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, t('engineLabel')),
        h('select', { className: 'vp-select', 'data-vp-engine': '', value: settings.engine, onChange: event => save({ engine: event.target.value }) }, ...engineOptions),
        usingCloud ? h('div', { className: 'vp-desc', 'data-vp-cloud-note': '' }, t('cloudEngineNote')) : null,
      ),
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, `${t('modelLabel')}${models.length ? ` · ${t('modelsFound', { count: models.length })}` : ''}`),
        h('select', { className: 'vp-select', 'data-vp-model': '', value: settings.modelId, disabled: usingCloud, onChange: event => save({ modelId: event.target.value }) }, ...modelOptions),
      ),
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, t('modelPathLabel')),
        h('input', {
          className: 'vp-input', 'data-vp-model-path': '', value: modelPathDraft, placeholder: t('modelPathPlaceholder'), spellCheck: false, disabled: usingCloud,
          onChange: event => setModelPathDraft(event.target.value),
          onBlur: commitModelPath,
          onKeyDown: event => { if (event.key === 'Enter') { event.preventDefault(); commitModelPath() } },
        }),
      ),
      h('div', { className: 'vp-row vp-row-inline' },
        h('div', { style: { flex: '1 1 0', minWidth: 0 } },
          h('div', { className: 'vp-label' }, t('languageLabel')),
        ),
        h('select', { className: 'vp-select', style: { width: '150px', flex: 'none' }, 'data-vp-language': '', value: settings.language, onChange: event => save({ language: event.target.value }) },
          ...SUPPORTED_LANGUAGES.map(code => h('option', { key: code, value: code }, languageName(code))),
        ),
      ),
      h('div', { className: 'vp-row vp-row-inline' },
        h('span', { className: 'vp-label' }, t('threadsLabel')),
        h('input', {
          type: 'number', className: 'vp-input', style: { width: '92px', flex: 'none' }, min: 0, max: 64, step: 1,
          value: settings.threads, onChange: event => {
            const value = Number(event.target.value)
            if (Number.isFinite(value)) save({ threads: Math.max(0, Math.min(64, Math.round(value))) })
          },
        }),
      ),
      h('div', { className: 'vp-status-line' },
        h('span', { className: `vp-status-dot ${statusClass}` }),
        h('div', { style: { minWidth: 0 } },
          h('div', { 'data-vp-active-status': '' }, statusLine),
          active && active.model && active.model.path ? h('div', { className: 'vp-mono', style: { opacity: 0.72, marginTop: '3px' } }, active.model.path) : null,
          active && active.model && active.model.format ? h('div', { className: 'vp-mono', style: { opacity: 0.6, marginTop: '2px' } }, `${engineName(active.model.engine)} · ${active.model.kind}${active.model.format !== active.model.kind ? ` · ${active.model.format}` : ''}`) : null,
        ),
      ),
      h('div', { className: 'vp-btn-row' },
        h('button', { type: 'button', className: 'vp-btn vp-primary', 'data-vp-warmup': '', disabled: !active || !active.model || busy !== null, onClick: () => runBusy('warmup', () => actions.warmup()) }, busy === 'warmup' ? t('modelLoading') : t('warmup')),
        h('button', { type: 'button', className: 'vp-btn', disabled: busy !== null || !active || !active.model, onClick: () => runBusy('unload', () => actions.unloadModel()) }, t('unload')),
        h('button', { type: 'button', className: 'vp-btn', 'data-vp-scan': '', disabled: busy !== null, onClick: () => runBusy('scan', () => actions.rescan()) }, busy === 'scan' ? t('scanning') : t('scan')),
        h('button', { type: 'button', className: 'vp-btn', onClick: () => actions.openModelsFolder() }, h(IconFolder, { size: 13 }), t('openFolder')),
      ),
      !voice.hostReady ? null : (models.length === 0 ? h('div', { className: 'vp-desc' }, t('noModels')) : null),
      modelList,
      lowQualityHint,
    ),

    h(Section, { key: 'download', title: t('downloadTitle') },
      h('div', { className: 'vp-row vp-row-inline' },
        h('div', { style: { minWidth: 0 } },
          h('div', { className: 'vp-label' }, t('downloadSourceLabel')),
          h('div', { className: 'vp-desc' }, t('downloadSourceHint')),
        ),
        h('select', {
          className: 'vp-select', style: { width: '205px', flex: 'none' }, 'data-vp-download-source': '', value: dlSourceValue,
          onChange: event => save({ downloadSource: event.target.value }),
        }, ...dlSources.map(source => h('option', { key: source.id, value: source.id }, sourceLabel(source)))),
      ),
      h('div', { className: 'vp-desc' }, t('downloadDesc')),
      downloadStatusNode,
      downloadList,
    ),

    h(Section, { key: 'custom-download', title: t('customTitle') },
      h('div', { className: 'vp-desc' }, t('customDesc')),
      h('div', { className: 'vp-custom-row' },
        h('input', {
          className: 'vp-input', 'data-vp-custom-repo': '', value: customRepo, placeholder: t('customPlaceholder'), spellCheck: false,
          onChange: event => { setCustomRepo(event.target.value); setCustomError('') },
          onKeyDown: event => { if (event.key === 'Enter') { event.preventDefault(); void inspectCustomRepo() } },
        }),
        h('button', {
          type: 'button', className: 'vp-btn vp-primary', style: { flex: 'none' }, 'data-vp-custom-inspect': '', disabled: customInspecting,
          onClick: () => { void inspectCustomRepo() },
        }, customInspecting ? t('customInspecting') : t('customInspect')),
      ),
      customError ? h('div', { className: 'vp-err-text', 'data-vp-custom-error': '' }, customError) : null,
      customFiles ? h('div', { className: 'vp-custom-box', 'data-vp-custom-files': customFiles.repo },
        h('div', { className: 'vp-row-head' },
          h('span', { className: 'vp-label' }, `${customFiles.repo} · ${t('customFilesSelected', { selected: customChecked.size, total: (customFiles.files || []).length })}`),
          h('div', { className: 'vp-btn-row' },
            h('button', { type: 'button', className: 'vp-link-btn', 'data-vp-custom-all': '', onClick: () => setCustomChecked(new Set((customFiles.files || []).map(file => file.path))) }, t('customSelectAll')),
            h('button', { type: 'button', className: 'vp-link-btn', onClick: () => setCustomChecked(new Set()) }, t('customSelectNone')),
          ),
        ),
        h('div', { className: 'vp-file-list' }, ...(customFiles.files || []).map(file => h('label', { key: file.path, className: 'vp-file-item', title: file.path },
          h('input', { type: 'checkbox', checked: customChecked.has(file.path), onChange: () => toggleCustomFile(file.path) }),
          h('span', { className: 'vp-file-name' }, file.path),
          h('span', { className: 'vp-file-size' }, file.sizeBytes > 0 ? formatBytesLocal(file.sizeBytes) : ''),
        ))),
        h('div', { className: 'vp-row' },
          h('span', { className: 'vp-label' }, t('customFolderLabel')),
          h('input', {
            className: 'vp-input', 'data-vp-custom-folder': '', value: customFolder, placeholder: customFiles.suggestedFolder || '', spellCheck: false,
            onChange: event => setCustomFolder(event.target.value),
          }),
          h('div', { className: 'vp-desc' }, t('customFolderHint')),
        ),
        h('div', { className: 'vp-btn-row' },
          h('button', {
            type: 'button', className: 'vp-btn vp-primary', 'data-vp-custom-download': '', disabled: dlBusy || customChecked.size === 0,
            onClick: startCustomDownload,
          }, dlBusy && dlActive && String(dlActive.presetId || '').startsWith('custom:') ? t('downloading') : t('customDownload', { count: customChecked.size })),
        ),
      ) : null,
    ),

    h(Section, { key: 'hotkeys', title: t('hotkeyTitle') },
      ...['hold', 'toggle', 'continuous', 'cancel'].map(action => h('div', { key: action, className: 'vp-row vp-row-inline', style: { alignItems: 'flex-start' } },
        h('div', { style: { minWidth: 0, paddingTop: '4px' } },
          h('div', { className: 'vp-label' }, t(`hotkey${action.charAt(0).toUpperCase()}${action.slice(1)}`)),
        ),
        h(HotkeyInput, {
          action, combo: hotkeys[action] || '', hotkeys, onChange: value => save({ hotkeys: { [action]: value } }),
          onCaptureChange: value => { if (value === action) onCaptureChange(action); else if (value === null && capturingAction === action) onCaptureChange(null) },
        }),
      )),
      h(ToggleRow, {
        label: t('globalHotkeys'),
        desc: hotkeysInfo && hotkeysInfo.globalSupported === false
          ? t('globalHotkeysUnsupported', { reason: hotkeysInfo.globalError || '' })
          : t('globalHotkeysDesc'),
        checked: settings.globalHotkeys && !(hotkeysInfo && hotkeysInfo.globalSupported === false),
        disabled: hotkeysInfo && hotkeysInfo.globalSupported === false ? '' : undefined,
        onChange: value => save({ globalHotkeys: value }),
      }),
      h('div', { className: 'vp-desc' }, t('hotkeyHint')),
    ),

    h(Section, { key: 'voice', title: t('voiceTitle') },
      h(ToggleRow, {
        label: t('autoSend'), desc: t('autoSendDesc'),
        checked: settings.autoSend !== false,
        onChange: value => save({ autoSend: value }),
      }),
      settings.autoSend === false ? h('div', { className: 'vp-row vp-row-inline' },
        h('span', { className: 'vp-label' }, t('insertModeLabel')),
        h('select', { className: 'vp-select', style: { width: '168px', flex: 'none' }, value: settings.insertMode, onChange: event => save({ insertMode: event.target.value }) },
          ...insertModes.map(([value, key]) => h('option', { key: value, value }, t(key))),
        ),
      ) : null,
      h(ToggleRow, {
        label: t('pauseWhileRunning'), desc: t('pauseWhileRunningDesc'),
        checked: settings.pauseWhileRunning !== false,
        onChange: value => save({ pauseWhileRunning: value }),
      }),
    ),

    h(Section, { key: 'vad', title: t('vadTitle') },
      h(RangeRow, {
        label: t('silenceLabel'), min: 0.4, max: 6, step: 0.1, value: settings.silenceSeconds,
        display: t('silenceUnit', { seconds: Number(settings.silenceSeconds).toFixed(1) }),
        onChange: value => save({ silenceSeconds: value }),
      }),
      h(RangeRow, {
        label: t('sensitivityLabel'), desc: t('sensitivityHint'), min: 0, max: 100, step: 1, value: settings.vadSensitivity,
        display: String(settings.vadSensitivity),
        onChange: value => save({ vadSensitivity: value }),
      }),
      h(RangeRow, {
        label: t('maxSegmentLabel'), min: 5, max: 60, step: 1, value: settings.maxSegmentSeconds,
        display: t('maxSegmentUnit', { seconds: settings.maxSegmentSeconds }),
        onChange: value => save({ maxSegmentSeconds: value }),
      }),
      h(ToggleRow, { label: t('livePreview'), desc: t('livePreviewDesc'), checked: settings.livePreview !== false, onChange: value => save({ livePreview: value }) }),
      h(ToggleRow, { label: t('smartEndpoint'), desc: t('smartEndpointDesc'), checked: settings.smartEndpoint !== false, onChange: value => save({ smartEndpoint: value }) }),
    ),

    h(Section, { key: 'post', title: t('postTitle') },
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, t('vocabularyLabel')),
        h('textarea', {
          className: 'vp-textarea', 'data-vp-vocabulary': '', value: vocabularyText, spellCheck: false, placeholder: t('vocabularyPlaceholder'),
          onChange: event => { setVocabularyText(event.target.value); setVocabularyDirty(true); setVocabularyApplied(false) },
        }),
        h('div', { className: 'vp-desc' }, t('vocabularyDesc')),
        h('div', { className: 'vp-btn-row' },
          h('button', { type: 'button', className: 'vp-btn', 'data-vp-vocabulary-apply': '', disabled: !vocabularyDirty, onClick: applyVocabulary }, t('vocabularyApply')),
          vocabularyApplied ? h('span', { className: 'vp-ok-text' }, t('vocabularyApplied')) : null,
          Array.isArray(settings.vocabulary) && settings.vocabulary.length > 0
            ? h('span', { className: 'vp-inline-note', 'data-vp-vocabulary-count': String(settings.vocabulary.length) }, t('vocabularyCount', { count: settings.vocabulary.length }))
            : null,
        ),
      ),
      h(ToggleRow, { label: t('stripFillers'), checked: settings.stripFillers === true, onChange: value => save({ stripFillers: value }) }),
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, t('replacementsLabel')),
        h('textarea', {
          className: 'vp-textarea', value: replaceText, spellCheck: false,
          onChange: event => { setReplaceText(event.target.value); setReplaceDirty(true); setReplaceApplied(false) },
        }),
        h('div', { className: 'vp-btn-row' },
          h('button', { type: 'button', className: 'vp-btn', disabled: !replaceDirty, onClick: applyReplacements }, t('replacementsApply')),
          replaceApplied ? h('span', { className: 'vp-ok-text' }, t('replacementsApplied')) : null,
        ),
      ),
      h(ToggleRow, { label: t('sounds'), checked: settings.sounds !== false, onChange: value => save({ sounds: value }) }),
    ),

    h(Section, { key: 'mic', title: t('micSection') },
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, t('micDevice')),
        h('div', { style: { display: 'flex', gap: '6px', alignItems: 'center' } },
          h('select', {
            className: 'vp-select', 'data-vp-mic-select': '', value: voice.microphoneId || '',
            onChange: event => actions.setMicrophoneId(event.target.value),
          },
            h('option', { value: '' }, t('micDefault')),
            ...(voice.micDevices || []).filter(device => device.deviceId && device.deviceId !== 'default').map(device => h('option', { key: device.deviceId, value: device.deviceId }, device.label)),
            voice.microphoneId && !(voice.micDevices || []).some(device => device.deviceId === voice.microphoneId)
              ? h('option', { value: voice.microphoneId }, `${voice.microphoneId.slice(0, 10)}…`)
              : null,
          ),
          h('button', { type: 'button', className: 'vp-btn', style: { flex: 'none' }, onClick: () => actions.refreshDevices() }, h(IconRefresh, { size: 12 }), t('micRefresh')),
        ),
      ),
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, t('audioProcessingLabel')),
        h('select', {
          className: 'vp-select', 'data-vp-audio-processing': '', value: settings.audioProcessing || 'compat',
          onChange: event => save({ audioProcessing: event.target.value }),
        }, ...audioProcessingOptions.map(([value, key]) => h('option', { key: value, value }, t(key)))),
        h('div', { className: 'vp-desc' }, t('audioProcessingHint')),
      ),
    ),

    h(Section, { key: 'recent', title: t('recentTitle') },
      h(ToggleRow, {
        label: t('historyEnabled'), desc: t('historyEnabledDesc'),
        checked: settings.historyEnabled !== false,
        onChange: value => save({ historyEnabled: value }),
      }),
      settings.historyEnabled === false
        ? h('div', { className: 'vp-desc', 'data-vp-history-disabled': '' }, t('historyDisabledNote'))
        : null,
      h('div', { className: 'vp-row' },
        h('span', { className: 'vp-label' }, t('historyRetentionLabel')),
        h('select', {
          className: 'vp-select', 'data-vp-history-retention': '', value: historyRetention,
          onChange: event => save({ historyRetention: event.target.value }),
        },
          ...[['both', 'historyRetentionBoth'], ['count', 'historyRetentionCount'], ['days', 'historyRetentionDays'], ['forever', 'historyRetentionForever']]
            .map(([value, key]) => h('option', { key: value, value }, t(key))),
        ),
        (showHistoryMaxItems || showHistoryMaxDays) ? h('div', { className: 'vp-retention-row' },
          showHistoryMaxItems ? h('label', { className: 'vp-retention-field' },
            h('span', { className: 'vp-inline-note' }, t('historyMaxItems')),
            h('input', {
              type: 'number', className: 'vp-input', 'data-vp-history-max-items': '', min: 5, max: 2000, step: 5,
              value: Number.isFinite(Number(settings.historyMaxItems)) ? Number(settings.historyMaxItems) : 200,
              onChange: event => {
                const value = Number(event.target.value)
                if (Number.isFinite(value)) save({ historyMaxItems: Math.max(5, Math.min(2000, Math.round(value))) })
              },
            }),
            h('span', { className: 'vp-inline-note' }, t('historyUnitItems', { count: Number(settings.historyMaxItems ?? 200) })),
          ) : null,
          showHistoryMaxDays ? h('label', { className: 'vp-retention-field' },
            h('span', { className: 'vp-inline-note' }, t('historyMaxDays')),
            h('input', {
              type: 'number', className: 'vp-input', 'data-vp-history-max-days': '', min: 1, max: 3650, step: 1,
              value: Number.isFinite(Number(settings.historyMaxDays)) ? Number(settings.historyMaxDays) : 30,
              onChange: event => {
                const value = Number(event.target.value)
                if (Number.isFinite(value)) save({ historyMaxDays: Math.max(1, Math.min(3650, Math.round(value))) })
              },
            }),
            h('span', { className: 'vp-inline-note' }, t('historyUnitDays', { count: Number(settings.historyMaxDays ?? 30) })),
          ) : null,
        ) : null,
        h('div', { className: 'vp-desc' }, t('historyRetentionHint')),
      ),
      h('div', { className: 'vp-row-head', 'data-vp-history-summary': '' },
        h('span', { className: 'vp-inline-note' }, history.length > 0
          ? t('historyCountSummary', { count: history.length, sessions: historySessionCount })
          : t('recentEmpty')),
        h('div', { className: 'vp-btn-row' },
          currentSessionEntries.length > 0
            ? h('button', { type: 'button', className: 'vp-btn', 'data-vp-history-export-current': '', onClick: () => exportHistoryMarkdown(currentSessionEntries, 'session', currentSessionId) }, t('historyExportCurrent'))
            : null,
          h('button', { type: 'button', className: 'vp-btn', 'data-vp-history-export-md': '', disabled: history.length === 0, onClick: () => exportHistoryMarkdown(history, 'all') }, t('historyExportAllMd')),
          h('button', { type: 'button', className: 'vp-btn', 'data-vp-history-export-json': '', disabled: history.length === 0, onClick: () => exportHistoryJson(history) }, t('historyExportAllJson')),
          h('button', {
            type: 'button', className: 'vp-btn vp-btn-danger-outline', 'data-vp-history-clear': '', disabled: history.length === 0,
            onClick: () => setConfirm({
              kind: 'history-clear',
              title: t('historyClearTitle'),
              message: t('historyClearMessage', { count: history.length }),
              detail: null,
              confirmLabel: t('historyClear'),
            }),
          }, t('historyClear')),
        ),
      ),
      history.length === 0
        ? h('div', { className: 'vp-desc' }, t('historyEmptyHint'))
        : h(React.Fragment, null,
          h('div', { className: 'vp-history-toolbar' },
            h('input', {
              className: 'vp-input', 'data-vp-history-search': '', value: historySearch, spellCheck: false,
              placeholder: t('historySearchPlaceholder'),
              onChange: event => setHistorySearch(event.target.value),
            }),
          ),
          filteredHistory.length === 0
            ? h('div', { className: 'vp-desc' }, t('historyNoMatch'))
            : h('div', { className: 'vp-model-list', 'data-vp-history-list': '' },
              ...historyGroups.map(group => {
                const isCurrent = !!group.sessionId && group.sessionId === currentSessionId
                const label = group.sessionId
                  ? t('historySessionLabel', { id: shortSessionId(group.sessionId) })
                  : t('historyNoSession')
                return h('div', { key: group.sessionId || '__none__', className: 'vp-history-group', 'data-vp-history-group': group.sessionId || 'none' },
                  h('div', { className: 'vp-history-group-head' },
                    h('div', { className: 'vp-history-group-title' },
                      h('span', null, label),
                      isCurrent ? h('span', { className: 'vp-chip vp-chip-accent', 'data-vp-history-current-session': '' }, t('historyCurrentSession')) : null,
                      h('span', { className: 'vp-history-group-meta' }, t('historyUnitItems', { count: group.entries.length })),
                    ),
                    h('button', {
                      type: 'button', className: 'vp-link-btn', 'data-vp-history-export-session': group.sessionId || 'none',
                      onClick: () => exportHistoryMarkdown(group.entries, 'session', group.sessionId),
                    }, t('historyExportSession')),
                  ),
                  h('div', { className: 'vp-history' }, ...group.entries.map(item => h('div', { key: item.id, className: 'vp-history-item', 'data-vp-history-item': item.id },
                    h('div', { style: { flex: 1, minWidth: 0 } },
                      h('div', { className: 'vp-history-text' }, item.text),
                      h('div', { className: 'vp-history-meta' },
                        h('span', null, historyDateTime(item.at)),
                        h('span', null, historyStatusLabel(item.status)),
                        item.engine ? h('span', null, `${engineName(item.engine)}${item.model && item.model !== engineName(item.engine) ? ` · ${item.model}` : ''}`) : null,
                        Number.isFinite(item.inferenceSeconds) ? h('span', null, `${item.inferenceSeconds.toFixed(2)}s`) : null,
                      ),
                    ),
                    h('button', { type: 'button', className: 'vp-link-btn', onClick: () => copyText(item.id, item.text) }, copiedId === item.id ? t('copied') : t('copy')),
                    h('button', {
                      type: 'button', className: 'vp-icon-btn', 'data-vp-history-delete': item.id,
                      title: t('historyDeleteItem'), 'aria-label': t('historyDeleteItem'),
                      onClick: () => actions.deleteHistory(item.id),
                    }, h(IconTrash, { size: 13 })),
                  ))),
                )
              }),
            ),
        ),
    ),
  ]

  const tabs = [
    { id: 'general', label: t('tabGeneral') },
    { id: 'models', label: t('tabModels') },
    { id: 'voice', label: t('tabVoice') },
    { id: 'history', label: t('tabHistory'), count: history.length },
  ]
  const tabSections = {
    general: ['general', 'appearance', 'mic'],
    models: ['engine', 'download', 'custom-download'],
    voice: ['hotkeys', 'voice', 'vad', 'post'],
    history: ['recent'],
  }
  const activeTab = tabSections[tab] ? tab : 'general'
  const body = allSections.filter(section => tabSections[activeTab].includes(section.key))
  const switchTab = next => {
    setTab(next)
    requestAnimationFrame(() => { if (bodyRef.current) bodyRef.current.scrollTop = 0 })
  }
  const tabBar = h('div', { className: 'vp-tabs', role: 'tablist', 'data-vp-tabs': '' },
    ...tabs.map(item => h('button', {
      key: item.id, type: 'button', role: 'tab', 'aria-selected': activeTab === item.id,
      className: `vp-tab${activeTab === item.id ? ' vp-active' : ''}`, 'data-vp-tab': item.id,
      onClick: () => switchTab(item.id),
    },
      h('span', null, item.label),
      item.count > 0 ? h('span', { className: 'vp-tab-count', 'data-vp-tab-count': item.id }, String(item.count)) : null,
    )),
  )

  const panel = h('div', {
    className: 'vp-drawer', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('settings'), tabIndex: -1,
    onMouseDown: event => event.stopPropagation(),
  },
    h('div', { className: 'vp-drawer-header' },
      h('div', { className: 'vp-drawer-title' }, h(IconMic, { size: 18 }), h('span', null, t('settings'))),
      voice.saving ? h('span', { className: 'vp-inline-note' }, t('saving')) : null,
      h('button', { type: 'button', className: 'vp-icon-btn', 'aria-label': t('close'), title: t('close'), onClick: () => actions.closeSettings() }, h(IconClose, { size: 16 })),
    ),
    tabBar,
    h('div', { className: 'vp-drawer-body', ref: bodyRef }, ...body),
    h('div', { className: 'vp-drawer-footer' },
      h('span', { style: { minWidth: 0 } }, t('hostSettingsNote')),
      h('span', { style: { whiteSpace: 'nowrap' } }, `v${voice.version || '0.1.0'}`),
    ),
  )
  const confirmNode = confirm ? h('div', {
    className: 'vp-modal-overlay', 'data-vp-confirm': confirm.kind,
    onMouseDown: event => { if (event.target === event.currentTarget) setConfirm(null) },
  },
    h('div', { className: 'vp-modal', role: 'alertdialog', 'aria-modal': 'true', 'data-vp-confirm-id': confirm.id },
      h('div', { className: 'vp-modal-title' }, confirm.title),
      h('div', { className: 'vp-modal-text' }, confirm.message),
      confirm.detail ? h('div', { className: 'vp-modal-path vp-mono', 'data-vp-confirm-detail': '' }, confirm.detail) : null,
      h('div', { className: 'vp-modal-actions' },
        h('button', { type: 'button', className: 'vp-btn', 'data-vp-confirm-cancel': '', autoFocus: true, onClick: () => setConfirm(null) }, t('cancel')),
        h('button', {
          type: 'button', className: 'vp-btn vp-btn-danger', 'data-vp-confirm-ok': '',
          onClick: () => {
            const target = confirm
            setConfirm(null)
            if (target.kind === 'engine') void actions.uninstallEngine(target.id)
            else if (target.kind === 'history-clear') void actions.clearHistory()
            else void actions.deleteModel(target.id)
          },
        }, confirm.confirmLabel),
      ),
    ),
  ) : null

  return ReactDOM.createPortal(
    h(React.Fragment, null,
      h('div', { className: 'vp-overlay', onMouseDown: event => { if (event.target === event.currentTarget) actions.closeSettings() } }, panel),
      confirmNode,
    ),
    document.body,
  )
}

/* ---------------------------------------------------------------- activity slot component */

const noopSessionHook = selector => selector(undefined)
const noopInputHook = selector => selector(undefined)

function VoiceActivity(props) {
  const { sessionId, inputActions, locked, onActiveChange, useSession, useInput, useVoice, actions } = props
  const voice = useVoice(state => state)
  const [menuPos, setMenuPos] = useState(null)
  const useSessionHook = typeof useSession === 'function' ? useSession : noopSessionHook
  const running = useSessionHook(snapshot => !!(snapshot && snapshot.running))
  const useInputHook = typeof useInput === 'function' ? useInput : noopInputHook
  const draft = useInputHook(state => (state && typeof state.draft === 'string') ? state.draft : '')

  useEffect(() => {
    actions.bindSession({ sessionId, locked: !!locked, running, inputActions, draft })
  }, [sessionId, locked, running, inputActions, draft, actions])

  useEffect(() => () => { actions.unbindSession(sessionId) }, [sessionId, actions])

  const pending = voice.pendingDelivery
  useEffect(() => {
    if (!pending || locked) return
    const { id, text, kind, insertMode } = pending
    try {
      if (kind === 'send') {
        const base = (draft || '').trim()
        if (base === '') {
          inputActions.setDraft(text)
        } else {
          const separator = needsSpaceBetween(draft, text) ? ' ' : ''
          const span = inputActions.captureInsertion()
          const ok = inputActions.insertText(separator + text, span)
          if (!ok) inputActions.setDraft(base + separator + text)
        }
        actions.deliveryDone(id, 'sent')
        setTimeout(() => {
          try { inputActions.submit() } catch (error) { actions.submitFailed(id, (error && error.message) || String(error)) }
        }, 0)
      } else {
        let ok = false
        if (insertMode === 'replace') {
          inputActions.setDraft(text)
          ok = true
        } else if (insertMode === 'append') {
          const base = draft || ''
          const separator = needsSpaceBetween(base, text) ? ' ' : ''
          inputActions.setDraft(base + separator + text)
          ok = true
        } else {
          const span = inputActions.captureInsertion()
          ok = inputActions.insertText(text, span)
          if (!ok) {
            const base = draft || ''
            const separator = needsSpaceBetween(base, text) ? ' ' : ''
            inputActions.setDraft(base + separator + text)
            ok = true
          }
        }
        actions.deliveryDone(id, ok === false ? 'failed' : 'inserted')
      }
    } catch (error) {
      actions.deliveryDone(id, 'failed', (error && error.message) || String(error))
    }
  }, [pending && pending.id, locked, sessionId, actions])

  useEffect(() => {
    if (typeof onActiveChange === 'function') onActiveChange(false)
  }, [onActiveChange])

  useEffect(() => {
    if (!menuPos) return undefined
    const close = () => setMenuPos(null)
    const onDown = event => {
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('.vp-menu')) return
      close()
    }
    const onKey = event => { if (event.key === 'Escape') close() }
    window.addEventListener('mousedown', onDown, true)
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('blur', close)
    window.addEventListener('resize', close)
    window.addEventListener('scroll', close, true)
    return () => {
      window.removeEventListener('mousedown', onDown, true)
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('blur', close)
      window.removeEventListener('resize', close)
      window.removeEventListener('scroll', close, true)
    }
  }, [menuPos])

  const hotkeys = voice.settings.hotkeys || {}
  const cancelHint = comboText(hotkeys.cancel) || 'Esc'
  const micState = (voice.mode === 'continuous' || voice.continuous)
    ? 'continuous'
    : (voice.mode === 'toggle' || voice.mode === 'ptt') ? 'listening' : 'idle'
  const micTitle = micState === 'continuous'
    ? t('micTooltipContinuous', { cancel: cancelHint })
    : micState === 'listening'
      ? t('micTooltipListening', { cancel: cancelHint })
      : t('micTooltipIdle', { hold: comboText(hotkeys.hold) || '—' })
  const iconStyle = voice.settings.micIconStyle || 'classic'
  const micClass = `vp-icon-btn vp-mic-btn${micState === 'listening' ? ' vp-mic-listening' : micState === 'continuous' ? ' vp-mic-continuous' : ''}`
  const micIcon = h(MicIcon, { style: iconStyle, state: micState, size: micState === 'continuous' ? 19 : 18 })
  const openMenu = event => {
    event.preventDefault()
    event.stopPropagation()
    const menuWidth = 224
    const menuHeight = 200
    const x = Math.max(8, Math.min(event.clientX, window.innerWidth - menuWidth - 8))
    const y = Math.max(8, Math.min(event.clientY, window.innerHeight - menuHeight - 8))
    setMenuPos({ x, y })
  }
  const main = h('span', { className: 'vp-trigger-group', 'data-vp-mic-state': micState },
    h('button', {
      type: 'button', className: micClass, 'data-vp-mic': '', 'aria-pressed': micState !== 'idle',
      'aria-label': micTitle, title: `${micTitle}\n${t('micMenuHint')}`,
      onMouseDown: event => event.preventDefault(),
      onClick: actions.toggleRecording,
      onContextMenu: openMenu,
    }, micIcon),
    h('button', {
      type: 'button', className: 'vp-icon-btn vp-gear-trigger', 'data-vp-gear': '', 'aria-label': t('settings'), title: t('settings'),
      onMouseDown: event => event.preventDefault(),
      onClick: actions.openSettings,
    }, h(IconSettings, { size: 15 })),
  )

  const chooseState = target => {
    setMenuPos(null)
    actions.setMicState(target)
  }
  const menuItem = (target, label, desc, icon) => h('button', {
    key: target, type: 'button', role: 'menuitemradio', 'aria-checked': micState === target,
    className: `vp-menu-item${micState === target ? ' vp-active' : ''}`, 'data-vp-menu-state': target,
    onClick: () => chooseState(target),
  },
    h('span', { className: 'vp-menu-icon' }, icon),
    h('span', { className: 'vp-menu-text' },
      h('span', { className: 'vp-menu-label' }, label),
      h('span', { className: 'vp-menu-desc' }, desc),
    ),
    micState === target ? h('span', { className: 'vp-menu-check' }, h(IconCheck, { size: 13 })) : null,
  )
  const menu = menuPos ? ReactDOM.createPortal(h('div', {
    className: 'vp-menu', role: 'menu', 'data-vp-menu': '',
    style: { left: `${menuPos.x}px`, top: `${menuPos.y}px` },
    onContextMenu: event => event.preventDefault(),
  },
    menuItem('idle', t('micMenuIdle'), t('micMenuIdleDesc'), h('span', { className: 'vp-dot vp-idle' })),
    menuItem('listening', t('micMenuListening'), t('micMenuListeningDesc'), h(MicIcon, { style: iconStyle, state: 'listening', size: 15 })),
    menuItem('continuous', t('micMenuContinuous'), t('micMenuContinuousDesc'), h(MicIcon, { style: iconStyle, state: 'continuous', size: 16 })),
    h('div', { className: 'vp-menu-sep' }),
    h('button', {
      type: 'button', className: 'vp-menu-item', 'data-vp-menu-settings': '',
      onClick: () => { setMenuPos(null); actions.openSettings() },
    },
      h('span', { className: 'vp-menu-icon' }, h(IconSettings, { size: 14 })),
      h('span', { className: 'vp-menu-text' }, h('span', { className: 'vp-menu-label' }, t('micMenuSettings'))),
    ),
  ), document.body) : null

  return h(React.Fragment, null,
    main,
    menu,
    h(FloatingHud, { voice }),
    h(SettingsDrawer, { voice, actions }),
  )
}
