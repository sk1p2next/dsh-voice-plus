/* ---------------------------------------------------------------- voice controller */

const SOUND_THEMES = {
  soft: {
    wave: 'sine', gain: 0.055, decay: 0.1,
    notes: { start: [[660, 0], [880, 0.075]], sent: [[880, 0], [1175, 0.07]], error: [[330, 0], [247, 0.13]], stop: [[520, 0]], info: [[440, 0]] },
  },
  crisp: {
    wave: 'triangle', gain: 0.045, decay: 0.08,
    notes: { start: [[784, 0], [1047, 0.06]], sent: [[1047, 0], [1319, 0.055], [1568, 0.11]], error: [[415, 0], [311, 0.11]], stop: [[622, 0]], info: [[698, 0]] },
  },
  tech: {
    wave: 'square', gain: 0.016, decay: 0.07,
    notes: { start: [[523, 0], [784, 0.055]], sent: [[784, 0], [1047, 0.05], [1319, 0.1]], error: [[392, 0], [262, 0.1]], stop: [[440, 0]], info: [[587, 0]] },
  },
  chime: {
    wave: 'sine', gain: 0.05, decay: 0.26, partial: 2, partialGain: 0.22,
    notes: { start: [[523, 0], [659, 0.09]], sent: [[659, 0], [880, 0.08], [1175, 0.17]], error: [[349, 0], [262, 0.16]], stop: [[392, 0]], info: [[523, 0]] },
  },
}

class VoiceController {
  constructor() {
    this.micId = readStoredMicId()
    this.store = createStore({
      hostReady: false,
      connected: false,
      version: '',
      hostInitError: null,
      settings: clone(DEFAULT_SETTINGS),
      engines: [],
      models: [],
      active: null,
      paths: null,
      hotkeysInfo: null,
      downloads: null,
      install: null,
      phase: 'idle',
      mode: null,
      continuous: false,
      paused: false,
      level: 0,
      interimText: '',
      silenceRemainingMs: null,
      speechMs: 0,
      pendingJobs: 0,
      pendingDelivery: null,
      notice: null,
      history: [],
      currentSessionId: null,
      micDevices: [],
      microphoneId: this.micId,
      settingsOpen: false,
      saving: false,
    })
    this.disposed = false
    this.session = null
    this.capture = null
    this.captureSourceRate = 48000
    this.captureGeneration = 0
    this.mode = null
    this.continuous = false
    this.paused = false
    this.starting = false
    this.vad = this.freshVad()
    this.segmentToken = 0
    this.abortController = new AbortController()
    this.previewInFlight = false
    this.previewAbort = null
    this.activeFinalJobs = 0
    this.deliverySeq = 0
    this.deliveryQueue = []
    this.pendingDelivery = null
    this.noticeSeq = 0
    this.noticeTimer = null
    this.holdHeld = false
    this.holdCode = null
    this.holdFromGlobal = false
    this.hotkeyCapture = false
    this.eventSource = null
    this.stateRetryTimer = null
    this.pendingPatch = null
    this.saveTimer = null
    this.savingCount = 0
    this.lastCountdownPush = 0
    this.soundContext = null
    this.styleEl = null
    this.boundKeyDown = event => this.onKeyDown(event)
    this.boundKeyUp = event => this.onKeyUp(event)
    this.boundBlur = () => this.onWindowBlur()
    this.boundVisibility = () => this.onVisibilityChange()
  }

  freshVad() {
    return {
      noiseFloor: null, speechRun: 0, speaking: false, segmentToken: 0,
      chunks: [], segSamples: 0, segDurationMs: 0, speechMs: 0, silenceMs: 0,
      ring: [], ringMs: 0, previewAt: 0, previewText: '',
    }
  }

  resetVad() {
    const kept = this.vad ? this.vad.noiseFloor : null
    this.vad = this.freshVad()
    if (kept !== null && Number.isFinite(kept)) this.vad.noiseFloor = kept
  }

  url(path) {
    return new URL(path, document.baseURI).href
  }

  async api(path, options = {}) {
    const { method = 'GET', body, signal } = options
    const headers = {}
    let payload
    if (body !== undefined) {
      headers['content-type'] = 'application/json'
      payload = JSON.stringify(body)
    }
    let response
    try {
      response = await fetch(this.url(path), { method, headers, body: payload, credentials: 'same-origin', signal })
    } catch (error) {
      if (error && (error.name === 'AbortError' || error.code === 'ABORT_ERR')) throw error
      throw new Error(error && error.message ? error.message : String(error))
    }
    let data = null
    try { data = await response.json() } catch { /* non json */ }
    if (!response.ok) {
      const message = (data && (data.message || data.error)) || `HTTP ${response.status}`
      const error = new Error(message)
      error.status = response.status
      error.code = data && data.error
      throw error
    }
    return data
  }

  async apiTranscribe(wavBytes, { language, partial, signal }) {
    const headers = { 'content-type': 'audio/wav' }
    if (language) headers['x-voice-plus-language'] = encodeURIComponent(language)
    if (partial) headers['x-voice-plus-partial'] = '1'
    const response = await fetch(this.url('/voice-plus/transcribe'), {
      method: 'POST', headers, body: wavBytes, credentials: 'same-origin', signal,
    })
    let data = null
    try { data = await response.json() } catch { /* ignore */ }
    if (!response.ok) {
      const message = (data && (data.message || data.error)) || `HTTP ${response.status}`
      const error = new Error(message)
      error.status = response.status
      error.code = data && data.error
      throw error
    }
    return data
  }

  /* ------------------------------------------------------------ lifecycle */

  mount() {
    setUiLanguage(this.store.getSnapshot().settings.uiLanguage)
    if (this.styleEl === null) this.styleEl = ensureVoiceStyles()
    window.addEventListener('keydown', this.boundKeyDown, true)
    window.addEventListener('keyup', this.boundKeyUp, true)
    window.addEventListener('blur', this.boundBlur)
    document.addEventListener('visibilitychange', this.boundVisibility)
    this.connectEvents()
    void this.fetchState()
    void this.refreshDevices()
  }

  dispose() {
    if (this.disposed) return
    this.disposed = true
    window.removeEventListener('keydown', this.boundKeyDown, true)
    window.removeEventListener('keyup', this.boundKeyUp, true)
    window.removeEventListener('blur', this.boundBlur)
    document.removeEventListener('visibilitychange', this.boundVisibility)
    try { this.eventSource?.close() } catch { /* ignore */ }
    this.eventSource = null
    clearTimeout(this.stateRetryTimer)
    clearTimeout(this.noticeTimer)
    clearTimeout(this.saveTimer)
    try { this.abortController.abort() } catch { /* ignore */ }
    const cap = this.capture
    this.capture = null
    if (cap) { try { void cap.stop() } catch { /* ignore */ } }
    try { this.soundContext?.close() } catch { /* ignore */ }
    this.soundContext = null
    if (this.styleEl) { try { this.styleEl.remove() } catch { /* ignore */ } }
    this.styleEl = null
  }

  connectEvents() {
    if (this.disposed) return
    try {
      const source = new EventSource(this.url('/voice-plus/events'))
      this.eventSource = source
      source.onopen = () => {
        if (this.eventSource !== source) return
        this.store.set({ connected: true })
        void this.fetchState()
      }
      source.onerror = () => {
        if (this.eventSource !== source) return
        this.store.set({ connected: false })
        this.scheduleStateRetry(1500)
      }
      source.addEventListener('state', event => {
        if (this.eventSource !== source) return
        try { this.applyHostState(JSON.parse(event.data)) } catch (error) { console.warn('[voice-plus] invalid state event', error) }
      })
      source.addEventListener('hotkey', event => {
        if (this.eventSource !== source) return
        try { this.handleGlobalHotkey(JSON.parse(event.data)) } catch (error) { console.warn('[voice-plus] invalid hotkey event', error) }
      })
    } catch (error) {
      console.warn('[voice-plus] event source unavailable', error)
      this.scheduleStateRetry(2000)
    }
  }

  scheduleStateRetry(delay) {
    clearTimeout(this.stateRetryTimer)
    this.stateRetryTimer = setTimeout(() => {
      if (!this.disposed) void this.fetchState()
    }, delay)
  }

  async fetchState() {
    if (this.disposed) return
    try {
      const state = await this.api('/voice-plus/state')
      if (this.disposed) return
      this.applyHostState(state)
      this.store.set({ connected: true })
    } catch (error) {
      if (this.disposed) return
      this.store.set({ connected: false })
      this.scheduleStateRetry(2500)
    }
  }

  applyHostState(state, options = {}) {
    if (!state || typeof state !== 'object') return
    const snap = this.store.getSnapshot()
    const keepSettings = options.keepSettings !== undefined
      ? options.keepSettings === true
      : (this.pendingPatch !== null || this.savingCount > 0)
    const incomingSettings = state.settings && typeof state.settings === 'object'
      ? mergeSettingsLocal(DEFAULT_SETTINGS, state.settings)
      : null
    const effectiveSettings = (!keepSettings && incomingSettings) ? incomingSettings : snap.settings
    setUiLanguage(effectiveSettings ? effectiveSettings.uiLanguage : 'auto')
    const updates = {
      hostReady: !!state.ready,
      hostInitError: state.initError || null,
      version: state.version || snap.version,
      engines: Array.isArray(state.engines) ? state.engines : snap.engines,
      models: Array.isArray(state.models) ? state.models : snap.models,
      history: Array.isArray(state.history) ? state.history : snap.history,
      active: state.active || null,
      paths: state.paths || snap.paths,
      hotkeysInfo: state.hotkeys || snap.hotkeysInfo,
      downloads: state.downloads || snap.downloads,
      install: state.install || snap.install,
    }
    if (!keepSettings && incomingSettings) updates.settings = incomingSettings
    this.store.set(updates)
  }

  /* ------------------------------------------------------------ settings */

  saveSettings(patch) {
    const snap = this.store.getSnapshot()
    if (patch && typeof patch === 'object' && 'uiLanguage' in patch) setUiLanguage(patch.uiLanguage)
    this.pendingPatch = mergePatch(this.pendingPatch, patch)
    this.store.set({ settings: mergeSettingsLocal(snap.settings, patch), saving: true })
    clearTimeout(this.saveTimer)
    this.saveTimer = setTimeout(() => { void this.flushSave() }, 180)
  }

  async flushSave() {
    const patch = this.pendingPatch
    this.pendingPatch = null
    if (!patch) {
      if (this.savingCount === 0) this.store.set({ saving: false })
      return
    }
    this.savingCount++
    this.store.set({ saving: true })
    try {
      const state = await this.api('/voice-plus/settings', { method: 'POST', body: patch })
      this.applyHostState(state, { keepSettings: this.pendingPatch !== null || this.savingCount > 1 })
    } catch (error) {
      this.notice('error', t('saveFailed', { message: (error && error.message) || String(error) }))
      void this.fetchState()
    } finally {
      this.savingCount = Math.max(0, this.savingCount - 1)
      if (this.savingCount === 0 && this.pendingPatch === null) this.store.set({ saving: false })
      if (this.pendingPatch !== null) void this.flushSave()
    }
  }

  async rescan() {
    try {
      const state = await this.api('/voice-plus/scan', { method: 'POST' })
      this.applyHostState(state)
      this.store.set({ connected: true })
    } catch (error) {
      this.notice('error', t('saveFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async warmupNow() {
    try {
      const state = await this.api('/voice-plus/warmup', { method: 'POST' })
      this.applyHostState(state)
    } catch (error) {
      this.notice('error', t('saveFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async unloadModel() {
    try {
      const state = await this.api('/voice-plus/unload', { method: 'POST' })
      this.applyHostState(state)
    } catch (error) {
      this.notice('error', t('saveFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async startDownload(presetId) {
    try {
      const state = await this.api('/voice-plus/download', { method: 'POST', body: { id: presetId } })
      this.applyHostState(state)
      this.store.set({ connected: true })
    } catch (error) {
      this.notice('error', t('downloadFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async inspectRepo(repo) {
    const data = await this.api('/voice-plus/download/inspect', { method: 'POST', body: { repo } })
    return data
  }

  async startCustomDownload(selection) {
    try {
      const state = await this.api('/voice-plus/download/custom', { method: 'POST', body: selection })
      this.applyHostState(state)
      this.store.set({ connected: true })
    } catch (error) {
      this.notice('error', t('downloadFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async installEngine(engineId) {
    try {
      const state = await this.api('/voice-plus/engines/install', { method: 'POST', body: { engine: engineId } })
      this.applyHostState(state)
      this.store.set({ connected: true })
    } catch (error) {
      this.notice('error', t('engineInstallFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async cancelEngineInstall() {
    try {
      const state = await this.api('/voice-plus/engines/install/cancel', { method: 'POST' })
      this.applyHostState(state)
    } catch (error) {
      this.notice('error', t('engineInstallFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async uninstallEngine(engineId) {
    try {
      const state = await this.api('/voice-plus/engines/uninstall', { method: 'POST', body: { engine: engineId } })
      this.applyHostState(state)
      this.store.set({ connected: true })
    } catch (error) {
      this.notice('error', t('engineUninstallFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async deleteModel(modelId) {
    try {
      const state = await this.api('/voice-plus/models/delete', { method: 'POST', body: { id: modelId } })
      this.applyHostState(state)
      this.store.set({ connected: true })
    } catch (error) {
      this.notice('error', t('modelDeleteFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async cancelDownload() {
    try {
      const state = await this.api('/voice-plus/download/cancel', { method: 'POST' })
      this.applyHostState(state)
    } catch (error) {
      this.notice('error', t('downloadFailed', { message: (error && error.message) || String(error) }))
    }
  }

  async openModelsFolder() {
    try { await this.api('/voice-plus/open-folder', { method: 'POST' }) } catch (error) {
      this.notice('error', t('saveFailed', { message: (error && error.message) || String(error) }))
    }
  }

  /* ------------------------------------------------------------ microphone devices */

  async refreshDevices() {
    try {
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.enumerateDevices !== 'function') return
      const all = await navigator.mediaDevices.enumerateDevices()
      const inputs = all.filter(item => item.kind === 'audioinput').map((item, index) => ({
        deviceId: item.deviceId,
        label: item.label || `${t('micDevice')} ${index + 1}`,
      }))
      if (this.disposed) return
      this.store.set({ micDevices: inputs })
    } catch { /* enumeration is best-effort */ }
  }

  setMicrophoneId(deviceId) {
    const id = typeof deviceId === 'string' ? deviceId : ''
    this.micId = id
    writeStoredMicId(id)
    this.store.set({ microphoneId: id })
    if (this.capture && (this.mode === 'toggle' || this.mode === 'continuous')) {
      const mode = this.mode
      const hadSpeech = this.vad.speaking
      if (hadSpeech) this.finishSegment('manual')
      this.mode = null
      void (async () => {
        await this.stopCapture()
        if (this.disposed) return
        if (mode === 'continuous' && this.continuous) void this.startCapture('continuous')
        else if (mode === 'toggle') void this.startCapture('toggle')
        else this.syncStoppedPhase()
      })()
    }
  }

  /* ------------------------------------------------------------ settings drawer */

  setSettingsOpen(open) {
    const next = !!open
    if (this.store.getSnapshot().settingsOpen === next) return
    if (next) {
      if (this.mode === 'continuous') void this.stopContinuous()
      else if (this.mode === 'toggle') void this.endToggle()
      else if (this.mode === 'ptt') void this.holdUp()
    }
    this.store.set({ settingsOpen: next })
    if (next) void this.refreshDevices()
  }

  setHotkeyCapture(flag) {
    this.hotkeyCapture = !!flag
  }

  /* ------------------------------------------------------------ notices & sounds */

  notice(kind, text) {
    if (this.disposed) return
    const seq = ++this.noticeSeq
    this.store.set({ notice: { kind, text, seq } })
    clearTimeout(this.noticeTimer)
    this.noticeTimer = setTimeout(() => {
      const current = this.store.getSnapshot().notice
      if (current && current.seq === seq) this.store.set({ notice: null })
    }, 4500)
  }

  playSound(kind) {
    const snap = this.store.getSnapshot()
    if (!snap.settings || snap.settings.sounds === false) return
    const theme = SOUND_THEMES[snap.settings.soundTheme] || SOUND_THEMES.soft
    const volume = Number.isFinite(Number(snap.settings.soundVolume)) ? Math.max(0, Math.min(100, Number(snap.settings.soundVolume))) : 60
    if (volume <= 0) return
    try {
      const ContextCtor = window.AudioContext || window.webkitAudioContext
      if (!ContextCtor) return
      if (!this.soundContext) this.soundContext = new ContextCtor()
      const context = this.soundContext
      if (context.state === 'suspended') { context.resume().catch(() => undefined) }
      const now = context.currentTime
      const notes = theme.notes[kind] || theme.notes.info
      const baseGain = (theme.gain ?? 0.055) * (volume / 60)
      const decay = theme.decay ?? 0.1
      const stopAfter = decay + 0.03
      for (const [frequency, delay] of notes) {
        const voices = [[frequency, baseGain]]
        if (theme.partial) voices.push([frequency * theme.partial, baseGain * (theme.partialGain ?? 0.2)])
        for (const [tone, level] of voices) {
          const oscillator = context.createOscillator()
          const gain = context.createGain()
          oscillator.type = theme.wave || 'sine'
          oscillator.frequency.value = tone
          gain.gain.setValueAtTime(0.0001, now + delay)
          gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), now + delay + 0.012)
          gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + decay)
          oscillator.connect(gain)
          gain.connect(context.destination)
          oscillator.start(now + delay)
          oscillator.stop(now + delay + stopAfter)
        }
      }
    } catch { /* audio cues are optional */ }
  }

  previewSound(kind = 'sent') {
    this.playSound(kind)
  }

  /* ------------------------------------------------------------ session binding */

  bindSession(binding) {
    if (this.disposed) return
    const previous = this.session
    this.session = binding
    const sessionId = (binding && binding.sessionId) || null
    if (previous && binding && previous.sessionId !== binding.sessionId) this.cancelAll()
    if (this.store.getSnapshot().currentSessionId !== sessionId) this.store.set({ currentSessionId: sessionId })
    this.updatePause()
  }

  unbindSession(sessionId) {
    if (this.session && this.session.sessionId === sessionId) {
      this.cancelAll()
      this.session = null
      this.store.set({ currentSessionId: null })
    }
  }

  updatePause() {
    const running = !!(this.session && this.session.running)
    const settings = this.store.getSnapshot().settings
    const shouldPause = running && this.continuous && this.mode === 'continuous' && settings.pauseWhileRunning !== false
    if (shouldPause === this.paused) return
    this.paused = shouldPause
    if (!shouldPause) this.resetVad()
    this.store.set({ paused: shouldPause, silenceRemainingMs: null })
    if (!shouldPause && this.capture) {
      this.store.set({ phase: this.vad.speaking ? 'speech' : 'listening' })
    }
  }

  /* ------------------------------------------------------------ hotkey input */

  onKeyDown(event) {
    if (this.disposed || this.hotkeyCapture) return
    const snap = this.store.getSnapshot()
    if (snap.settingsOpen) return
    if (event.isComposing) return
    const hotkeys = snap.settings.hotkeys || {}
    if (hotkeys.cancel && eventMatchesCombo(event, hotkeys.cancel)) {
      if (this.isActive()) {
        event.preventDefault()
        event.stopPropagation()
        this.cancelAll()
      }
      return
    }
    if (event.repeat) {
      if (this.holdHeld) { event.preventDefault(); event.stopPropagation() }
      return
    }
    if (hotkeys.hold && eventMatchesCombo(event, hotkeys.hold)) {
      event.preventDefault()
      event.stopPropagation()
      if (!this.holdHeld && !this.holdFromGlobal) {
        this.holdHeld = true
        this.holdCode = event.code
        this.holdDown()
      }
      return
    }
    if (hotkeys.toggle && eventMatchesCombo(event, hotkeys.toggle)) {
      event.preventDefault()
      event.stopPropagation()
      this.toggle()
      return
    }
    if (hotkeys.continuous && eventMatchesCombo(event, hotkeys.continuous)) {
      event.preventDefault()
      event.stopPropagation()
      this.toggleContinuous()
    }
  }

  onKeyUp(event) {
    if (this.disposed || this.hotkeyCapture) return
    if (this.holdHeld && !this.holdFromGlobal && event.code === this.holdCode) {
      event.preventDefault()
      event.stopPropagation()
      void this.holdUp()
    }
  }

  onWindowBlur() {
    if (this.holdHeld && !this.holdFromGlobal) void this.holdUp()
  }

  onVisibilityChange() {
    if (document.hidden && this.holdHeld && !this.holdFromGlobal) void this.holdUp()
  }

  handleGlobalHotkey(event) {
    if (this.disposed || this.hotkeyCapture) return
    const snap = this.store.getSnapshot()
    if (snap.settingsOpen) return
    const action = event && event.action
    const phase = event && event.phase
    if (action === 'hold') {
      if (phase === 'down') {
        if (!document.hasFocus() && !this.holdHeld && !this.mode && !this.starting) {
          this.holdFromGlobal = true
          this.holdHeld = true
          this.holdCode = null
          this.holdDown()
        }
      } else if (phase === 'up' && this.holdFromGlobal) {
        void this.holdUp()
      }
      return
    }
    if (phase !== 'down' || document.hasFocus()) return
    if (action === 'toggle') this.toggle()
    else if (action === 'continuous') this.toggleContinuous()
  }

  isActive() {
    const snap = this.store.getSnapshot()
    return this.mode !== null || !!this.capture || this.starting || this.continuous
      || snap.pendingJobs > 0 || snap.pendingDelivery !== null
  }

  /* ------------------------------------------------------------ triggers */

  toggle() {
    if (this.store.getSnapshot().settingsOpen) return
    if (this.mode === 'continuous' || this.continuous) { void this.stopContinuous(); return }
    if (this.mode === 'toggle') { this.promoteToContinuous(); return }
    if (this.mode || this.starting) return
    void this.startCapture('toggle')
  }

  promoteToContinuous() {
    if (this.mode !== 'toggle') return
    this.mode = 'continuous'
    this.continuous = true
    this.paused = false
    this.store.set({ mode: 'continuous', continuous: true, paused: false })
    this.updatePause()
    this.playSound('start')
  }

  toggleContinuous() {
    if (this.store.getSnapshot().settingsOpen) return
    if (this.continuous || this.mode === 'continuous') { void this.stopContinuous(); return }
    if (this.mode === 'toggle') { this.promoteToContinuous(); return }
    if (this.mode || this.starting) { this.cancelAll() }
    this.continuous = true
    this.store.set({ continuous: true })
    void this.startCapture('continuous')
  }

  async setMicState(target) {
    if (this.disposed) return
    if (target !== 'idle' && target !== 'listening' && target !== 'continuous') return
    const current = () => (this.mode === 'continuous' || this.continuous)
      ? 'continuous'
      : (this.mode === 'toggle' || this.mode === 'ptt') ? 'listening' : 'idle'
    if (current() === target) return
    if (target === 'idle') {
      if (this.mode === 'continuous' || this.continuous) await this.stopContinuous()
      else if (this.mode === 'toggle') await this.endToggle()
      else if (this.mode === 'ptt') await this.holdUp()
      else if (this.mode || this.capture) this.cancelAll()
      return
    }
    if (target === 'listening') {
      if (this.mode === 'continuous' || this.continuous) await this.stopContinuous()
      else if (this.mode === 'ptt') await this.holdUp()
      else if (this.mode === 'toggle') return
      if (this.disposed) return
      if (this.store.getSnapshot().settingsOpen) return
      if (this.mode || this.starting) return
      void this.startCapture('toggle')
      return
    }
    if (this.mode === 'continuous' || this.continuous) return
    if (this.mode === 'toggle') { this.promoteToContinuous(); return }
    if (this.mode === 'ptt') await this.holdUp()
    if (this.disposed) return
    if (this.store.getSnapshot().settingsOpen) return
    if (this.mode || this.starting) return
    this.toggleContinuous()
  }

  holdDown() {
    if (this.store.getSnapshot().settingsOpen) return
    if (this.mode || this.starting) return
    void this.startCapture('ptt')
  }

  async holdUp() {
    this.holdHeld = false
    this.holdCode = null
    this.holdFromGlobal = false
    if (this.mode !== 'ptt') return
    this.mode = null
    const hadSpeech = this.vad.speaking
    if (hadSpeech) this.finishSegment('manual')
    await this.stopCapture()
    this.syncStoppedPhase()
    if (hadSpeech) this.playSound('stop')
  }

  finishNow() {
    if (this.mode === 'toggle') { void this.endToggle(); return }
    if (this.mode === 'ptt') { void this.holdUp(); return }
    if (this.mode === 'continuous' && this.vad.speaking) this.finishSegment('manual')
  }

  async endToggle() {
    if (this.mode !== 'toggle') return
    this.mode = null
    const hadSpeech = this.vad.speaking
    if (hadSpeech) this.finishSegment('manual')
    await this.stopCapture()
    this.syncStoppedPhase()
    if (hadSpeech) this.playSound('stop')
  }

  async stopContinuous() {
    const wasMode = this.mode === 'continuous'
    this.continuous = false
    this.paused = false
    this.store.set({ continuous: false, paused: false })
    if (!wasMode) return
    this.mode = null
    const hadSpeech = this.vad.speaking
    if (hadSpeech) this.finishSegment('manual')
    await this.stopCapture()
    this.syncStoppedPhase()
    if (hadSpeech) this.playSound('stop')
  }

  cancelAll() {
    if (this.disposed) return
    const active = this.isActive() || this.mode !== null || !!this.capture || this.starting
    try { this.abortController.abort() } catch { /* ignore */ }
    this.abortController = new AbortController()
    this.continuous = false
    this.paused = false
    this.holdHeld = false
    this.holdCode = null
    this.holdFromGlobal = false
    this.mode = null
    this.vad = this.freshVad()
    this.segmentToken++
    this.cancelPreview()
    const cap = this.capture
    this.capture = null
    this.captureGeneration++
    if (cap) { try { void cap.stop() } catch { /* ignore */ } }
    this.deliveryQueue = []
    const snap = this.store.getSnapshot()
    let history = snap.history
    let discardedId = null
    if (snap.pendingDelivery) {
      discardedId = snap.pendingDelivery.id
      history = history.map(item => item.id === discardedId ? { ...item, status: 'discarded' } : item)
    }
    this.pendingDelivery = null
    this.activeFinalJobs = 0
    this.store.set({
      phase: 'idle', mode: null, continuous: false, paused: false, level: 0, interimText: '',
      silenceRemainingMs: null, speechMs: 0, pendingJobs: 0, pendingDelivery: null, history,
    })
    if (discardedId) this.syncHistory({ action: 'update', id: discardedId, patch: { status: 'discarded' } })
    if (active) this.playSound('stop')
  }

  syncStoppedPhase() {
    const snap = this.store.getSnapshot()
    const phase = snap.pendingDelivery ? 'delivering' : (snap.pendingJobs > 0 ? 'transcribing' : 'idle')
    this.store.set({
      phase, mode: null, interimText: '', silenceRemainingMs: null, speechMs: 0, level: 0, paused: false,
    })
  }

  /* ------------------------------------------------------------ capture & VAD */

  async startCapture(mode) {
    if (this.disposed || this.capture || this.starting) return
    this.starting = true
    const generation = ++this.captureGeneration
    this.mode = mode
    this.paused = false
    this.vad = this.freshVad()
    this.cancelPreview()
    this.store.set({
      phase: 'listening', mode, paused: false, interimText: '', silenceRemainingMs: null,
      speechMs: 0, level: 0, notice: null,
    })
    const cap = new MicCapture({
      deviceId: this.micId,
      audioProcessing: this.store.getSnapshot().settings.audioProcessing || 'compat',
      onFrame: (frame, rate) => { if (this.capture === cap) this.onFrame(frame, rate) },
      onEnded: () => { if (this.capture === cap) this.handleCaptureLost(t('micBusy')) },
    })
    this.capture = cap
    try {
      await cap.start()
      if (this.capture !== cap || generation !== this.captureGeneration || this.disposed) return
      this.playSound('start')
      this.updatePause()
      void this.refreshDevices()
    } catch (error) {
      if (this.capture === cap) this.capture = null
      if (generation === this.captureGeneration && !this.disposed) {
        this.mode = null
        this.continuous = false
        this.store.set({ phase: 'idle', mode: null, continuous: false, paused: false, level: 0, interimText: '', silenceRemainingMs: null, speechMs: 0 })
        if (!error || error.message !== 'cancelled') {
          this.notice('error', (error && error.message) || t('micGeneric', { message: '' }))
          this.playSound('error')
        }
      }
    } finally {
      this.starting = false
    }
  }

  handleCaptureLost(message) {
    const hadSpeech = this.vad.speaking
    if (hadSpeech) this.finishSegment('manual')
    this.cancelPreview()
    this.mode = null
    this.continuous = false
    const cap = this.capture
    this.capture = null
    this.captureGeneration++
    if (cap) { try { void cap.stop() } catch { /* ignore */ } }
    this.vad = this.freshVad()
    this.store.set({ continuous: false, mode: null, phase: 'idle', interimText: '', level: 0, silenceRemainingMs: null, speechMs: 0, paused: false })
    this.notice('error', message)
    this.playSound('error')
  }

  async stopCapture() {
    const cap = this.capture
    this.capture = null
    this.captureGeneration++
    this.cancelPreview()
    this.vad = this.freshVad()
    if (cap) { try { await cap.stop() } catch { /* ignore */ } }
    this.store.set({ level: 0, silenceRemainingMs: null, speechMs: 0 })
  }

  cancelPreview() {
    const controller = this.previewAbort
    this.previewAbort = null
    this.previewInFlight = false
    if (controller) { try { controller.abort() } catch { /* ignore */ } }
  }

  /** Early endpoint threshold (ms of trailing silence) when live preview already shows a finished sentence. */
  earlyEndpointMs(st, silenceLimit, settings) {
    if (settings.smartEndpoint === false) return null
    if (this.mode !== 'toggle' && this.mode !== 'continuous') return null
    if (!st.speaking || st.speechMs < 320 || st.segDurationMs < 700) return null
    const text = String(st.previewText || '').trim()
    if (!text || !/[。！？!?…]$/.test(text)) return null
    const threshold = Math.min(silenceLimit, Math.max(450, silenceLimit * 0.45))
    return threshold < silenceLimit ? threshold : null
  }

  onFrame(frame, sampleRate) {
    this.captureSourceRate = sampleRate
    const now = performance.now()
    const durMs = (frame.length / sampleRate) * 1000
    const rms = rmsOf(frame)
    const view = this.store.getSnapshot()
    const prevLevel = view.level
    const nextLevel = Math.max(normalizeLevel(rms), prevLevel * 0.82)
    if (Math.abs(nextLevel - prevLevel) > 0.004) this.store.set({ level: Math.round(nextLevel * 100) / 100 })
    const settings = view.settings
    const st = this.vad
    const sensitivity = Math.min(100, Math.max(0, settings.vadSensitivity ?? 60))
    const minThreshold = 0.05 * Math.pow(0.008 / 0.05, sensitivity / 100)
    const threshold = Math.max(minThreshold, (st.noiseFloor ?? 0) * 2.4 + 0.0025)
    const paused = this.paused && this.mode === 'continuous'

    if (!st.speaking) {
      if (rms < threshold) st.noiseFloor = st.noiseFloor === null ? rms : st.noiseFloor * 0.92 + rms * 0.08
      if (paused) {
        st.ring = []
        st.ringMs = 0
        st.speechRun = 0
        return
      }
      st.ring.push({ frame, durMs })
      st.ringMs += durMs
      const maxRingMs = (settings.preRollMs ?? 320) + durMs * 2
      while (st.ringMs > maxRingMs && st.ring.length > 1) st.ringMs -= st.ring.shift().durMs
      const above = rms >= threshold
      if (above) st.speechRun += 1
      else st.speechRun = 0
      if (st.speechRun >= 2 || (above && rms >= threshold * 1.9)) {
        st.speaking = true
        st.silenceMs = 0
        st.speechMs = durMs
        st.chunks = st.ring.map(item => item.frame)
        st.segSamples = st.ring.reduce((total, item) => total + item.frame.length, 0)
        st.segDurationMs = st.ring.reduce((total, item) => total + item.durMs, 0)
        st.ring = []
        st.ringMs = 0
        st.speechRun = 0
        st.previewAt = 0
        st.segmentToken = ++this.segmentToken
        this.onSpeechStart()
      }
      return
    }

    st.chunks.push(frame)
    st.segSamples += frame.length
    st.segDurationMs += durMs
    if (rms >= threshold * 0.72) {
      st.silenceMs = 0
      st.speechMs += durMs
    } else {
      st.silenceMs += durMs
    }
    const silenceLimit = Math.max(0.4, settings.silenceSeconds ?? 1.5) * 1000
    const earlyLimit = this.earlyEndpointMs(st, silenceLimit, settings)
    const endpointLimit = earlyLimit ?? silenceLimit
    if (this.mode === 'continuous' || this.mode === 'toggle') {
      if (now - this.lastCountdownPush > 90) {
        this.lastCountdownPush = now
        this.store.set({
          silenceRemainingMs: Math.max(0, Math.round(endpointLimit - st.silenceMs)),
          speechMs: Math.round(st.speechMs),
        })
      }
    }
    const activeEngine = view.active && view.active.engineId
    const previewEngineOk = activeEngine !== 'faster-whisper' && activeEngine !== 'funasr' && activeEngine !== 'deepseek-asr'
    if (settings.livePreview !== false && previewEngineOk && !this.previewInFlight && this.activeFinalJobs === 0) {
      const cheapPreview = !activeEngine || activeEngine === 'sherpa-onnx'
      const minSegMs = cheapPreview ? 800 : 1200
      const intervalMs = cheapPreview ? 1200 : 2200
      if (st.segDurationMs >= minSegMs && now - (st.previewAt || 0) >= intervalMs) {
        st.previewAt = now
        this.maybePreview(st, sampleRate, settings, cheapPreview ? 8 : 5)
      }
    }
    const maxMs = Math.max(5, settings.maxSegmentSeconds ?? 30) * 1000
    if (st.segDurationMs >= maxMs) {
      const mode = this.mode
      this.finishSegment('max-length')
      if (mode === 'ptt') void this.holdUp()
      else if (mode === 'toggle') void this.endToggle()
      return
    }
    if (this.mode !== 'ptt' && st.silenceMs >= endpointLimit) {
      if (this.mode === 'toggle') void this.endToggle()
      else if (this.mode === 'continuous') this.finishSegment('silence')
    }
  }

  onSpeechStart() {
    this.vad.previewText = ''
    this.store.set({ phase: 'speech', interimText: '', silenceRemainingMs: null, speechMs: 0 })
  }

  finishSegment(reason) {
    const st = this.vad
    if (!st.speaking) return false
    const chunks = st.chunks
    const segDurationMs = st.segDurationMs
    const speechMs = st.speechMs
    const trailingSilenceMs = st.silenceMs
    const sourceRate = (this.capture && this.capture.sourceRate) || this.captureSourceRate || 48000
    const mode = this.mode
    st.speaking = false
    st.chunks = []
    st.segSamples = 0
    st.segDurationMs = 0
    st.speechMs = 0
    st.silenceMs = 0
    st.speechRun = 0
    st.ring = []
    st.ringMs = 0
    st.previewAt = 0
    st.previewText = ''
    this.segmentToken++
    this.cancelPreview()
    const settings = this.store.getSnapshot().settings
    const minDurationMs = Math.max(120, Math.min(settings.minSpeechMs ?? 250, 300))
    const usable = chunks.length > 0 && segDurationMs >= minDurationMs && speechMs >= 120
    if (usable) {
      let samples = concatFloat32(chunks)
      // Drop the excess trailing silence (keep a short 220 ms tail) so engines decode less audio.
      const cutMs = Math.max(0, trailingSilenceMs - 220)
      if (cutMs > 0) {
        const cutSamples = Math.min(samples.length - 1, Math.round((cutMs * sourceRate) / 1000))
        if (cutSamples > 0) samples = samples.subarray(0, samples.length - cutSamples)
      }
      this.enqueueFinal(samples, sourceRate, mode)
    } else if (mode !== 'continuous') {
      this.notice('info', t('noSpeech'))
    }
    if (mode === 'continuous') {
      this.store.set({ phase: 'listening', interimText: '', silenceRemainingMs: null, speechMs: 0 })
    }
    return true
  }

  maybePreview(st, sampleRate, settings, maxSeconds = 8) {
    const token = st.segmentToken
    const capture = this.capture
    const globalSignal = this.abortController.signal
    const chunks = st.chunks.slice()
    const controller = new AbortController()
    const onGlobalAbort = () => { try { controller.abort() } catch { /* ignore */ } }
    if (globalSignal.aborted) controller.abort()
    else globalSignal.addEventListener('abort', onGlobalAbort, { once: true })
    this.previewAbort = controller
    this.previewInFlight = true
    void (async () => {
      try {
        const samples = sliceLastSamples(concatFloat32(chunks), Math.round(sampleRate * maxSeconds))
        const pcm = await resampleTo16k(samples, sampleRate)
        const wav = encodeWav16k(pcm)
        const data = await this.apiTranscribe(wav, { language: settings.language, partial: true, signal: controller.signal })
        const text = (data && data.text ? String(data.text) : '').trim()
        if (!controller.signal.aborted && !this.disposed && this.vad.speaking && this.vad.segmentToken === token && this.capture === capture) {
          st.previewText = text
          if (text) this.store.set({ interimText: text })
        }
      } catch { /* previews are silent best-effort */ }
      finally {
        globalSignal.removeEventListener('abort', onGlobalAbort)
        if (this.previewAbort === controller) {
          this.previewAbort = null
          this.previewInFlight = false
        }
      }
    })()
  }

  enqueueFinal(samples, sourceRate, mode) {
    const signal = this.abortController.signal
    const settings = this.store.getSnapshot().settings
    this.activeFinalJobs++
    this.store.set({ pendingJobs: this.activeFinalJobs })
    void (async () => {
      try {
        const pcm = await resampleTo16k(samples, sourceRate)
        const wav = encodeWav16k(pcm)
        const data = await this.apiTranscribe(wav, { language: settings.language, partial: false, signal })
        if (this.disposed || signal.aborted) return
        const text = (data && data.text ? String(data.text) : '').trim()
        if (!text) {
          if (mode !== 'continuous') this.notice('info', t('noSpeech'))
          return
        }
        this.recordResult(text, data)
      } catch (error) {
        if (signal.aborted || this.disposed || (error && (error.name === 'AbortError' || error.code === 'ABORT_ERR'))) return
        this.notice('error', t('recognizeFailed', { message: (error && error.message) || String(error) }))
      } finally {
        this.activeFinalJobs = Math.max(0, this.activeFinalJobs - 1)
        const snap = this.store.getSnapshot()
        const patch = { pendingJobs: this.activeFinalJobs }
        if (this.activeFinalJobs === 0 && snap.phase === 'transcribing') {
          patch.phase = snap.pendingDelivery ? 'delivering' : 'idle'
        }
        this.store.set(patch)
      }
    })()
  }

  /* ------------------------------------------------------------ delivery */

  syncHistory(payload) {
    void this.api('/voice-plus/history', { method: 'POST', body: payload }).catch(error => {
      console.warn('[voice-plus] history sync failed', error)
    })
  }

  async deleteHistory(id) {
    const snap = this.store.getSnapshot()
    this.store.set({ history: snap.history.filter(item => item.id !== id) })
    try {
      const state = await this.api('/voice-plus/history', { method: 'POST', body: { action: 'delete', id } })
      if (state && Array.isArray(state.history)) this.applyHostState(state)
    } catch (error) {
      this.notice('error', t('saveFailed', { message: (error && error.message) || String(error) }))
      void this.fetchState()
    }
  }

  async clearHistory() {
    this.store.set({ history: [] })
    try {
      const state = await this.api('/voice-plus/history', { method: 'POST', body: { action: 'clear' } })
      if (state && Array.isArray(state.history)) this.applyHostState(state)
    } catch (error) {
      this.notice('error', t('saveFailed', { message: (error && error.message) || String(error) }))
      void this.fetchState()
    }
  }

  recordResult(text, data) {
    const id = `d${Date.now().toString(36)}-${++this.deliverySeq}`
    const settings = this.store.getSnapshot().settings
    const kind = settings.autoSend === false ? 'insert' : 'send'
    const historyEnabled = settings.historyEnabled !== false
    const entry = {
      id, text, at: Date.now(), status: 'pending',
      engine: (data && data.engine) || '', model: (data && data.model && data.model.name) || '',
      inferenceSeconds: data && data.inferenceSeconds,
      sessionId: (this.session && this.session.sessionId) || '',
    }
    this.deliveryQueue.push({ id, text, kind, insertMode: settings.insertMode || 'cursor' })
    const snap = this.store.getSnapshot()
    const updates = {}
    if (historyEnabled) {
      updates.history = [entry, ...snap.history].slice(0, 2000)
      this.syncHistory({ action: 'add', entry })
    }
    if (!snap.pendingDelivery && this.deliveryQueue.length > 0) {
      const next = this.deliveryQueue.shift()
      this.pendingDelivery = next
      updates.pendingDelivery = next
      if (!this.mode) updates.phase = 'delivering'
    }
    if (Object.keys(updates).length > 0) this.store.set(updates)
  }

  pumpDelivery() {
    if (this.pendingDelivery) return
    const snap = this.store.getSnapshot()
    if (this.deliveryQueue.length === 0) {
      if (!this.mode && snap.phase === 'delivering') {
        this.store.set({ phase: snap.pendingJobs > 0 ? 'transcribing' : 'idle' })
      }
      return
    }
    const next = this.deliveryQueue.shift()
    this.pendingDelivery = next
    this.store.set({ pendingDelivery: next, phase: this.mode ? snap.phase : 'delivering' })
  }

  deliveryDone(id, status, message) {
    const snap = this.store.getSnapshot()
    const current = this.pendingDelivery
    if (!current || current.id !== id) return
    this.pendingDelivery = null
    const finalStatus = status === 'failed' ? 'failed' : status
    const history = snap.history.map(item => item.id === id ? { ...item, status: finalStatus } : item)
    const updates = { history, pendingDelivery: null }
    if (finalStatus === 'failed') {
      this.notice('error', message || t('insertFailed'))
    } else {
      this.notice('ok', finalStatus === 'sent' ? t('sent') : t('inserted'))
      this.playSound('sent')
    }
    if (!this.mode) updates.phase = snap.pendingJobs > 0 ? 'transcribing' : 'idle'
    this.store.set(updates)
    this.syncHistory({ action: 'update', id, patch: { status: finalStatus } })
    this.pumpDelivery()
  }

  submitFailed(id, message) {
    const snap = this.store.getSnapshot()
    const history = snap.history.map(item => item.id === id ? { ...item, status: 'failed' } : item)
    this.store.set({ history })
    this.syncHistory({ action: 'update', id, patch: { status: 'failed' } })
    this.notice('error', message || t('insertFailed'))
  }

  /* ------------------------------------------------------------ actions for slots */

  buildActions() {
    return {
      toggleRecording: () => this.toggle(),
      toggleContinuous: () => this.toggleContinuous(),
      cancelActive: () => this.cancelAll(),
      finishNow: () => this.finishNow(),
      openSettings: () => this.setSettingsOpen(true),
      closeSettings: () => this.setSettingsOpen(false),
      saveSettings: patch => this.saveSettings(patch),
      previewSound: kind => this.previewSound(kind),
      rescan: () => this.rescan(),
      warmup: () => this.warmupNow(),
      unloadModel: () => this.unloadModel(),
      openModelsFolder: () => this.openModelsFolder(),
      startDownload: presetId => this.startDownload(presetId),
      cancelDownload: () => this.cancelDownload(),
      inspectRepo: repo => this.inspectRepo(repo),
      startCustomDownload: selection => this.startCustomDownload(selection),
      installEngine: engineId => this.installEngine(engineId),
      cancelEngineInstall: () => this.cancelEngineInstall(),
      uninstallEngine: engineId => this.uninstallEngine(engineId),
      deleteModel: modelId => this.deleteModel(modelId),
      deleteHistory: id => this.deleteHistory(id),
      clearHistory: () => this.clearHistory(),
      setMicState: target => this.setMicState(target),
      refreshDevices: () => this.refreshDevices(),
      setMicrophoneId: id => this.setMicrophoneId(id),
      setHotkeyCapture: flag => this.setHotkeyCapture(flag),
      bindSession: binding => this.bindSession(binding),
      unbindSession: sessionId => this.unbindSession(sessionId),
      deliveryDone: (id, status, message) => this.deliveryDone(id, status, message),
      submitFailed: (id, message) => this.submitFailed(id, message),
      notice: (kind, text) => this.notice(kind, text),
    }
  }
}
