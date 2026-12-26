/* ---------------------------------------------------------------- shared client utilities */

const DEFAULT_HOTKEYS = {
  hold: 'Ctrl+Shift+Space',
  toggle: 'Ctrl+Alt+Space',
  continuous: 'Ctrl+Alt+KeyC',
  cancel: 'Escape',
}

const DEFAULT_SETTINGS = {
  uiLanguage: 'auto',
  micIconStyle: 'classic',
  soundTheme: 'soft',
  soundVolume: 60,
  audioProcessing: 'compat',
  smartEndpoint: true,
  historyEnabled: true,
  historyRetention: 'both',
  historyMaxItems: 200,
  historyMaxDays: 30,
  engine: 'auto',
  modelId: 'auto',
  modelPath: '',
  language: 'auto',
  threads: 0,
  whisperCliPath: '',
  pythonPath: '',
  extraModelDirs: [],
  downloadSource: 'hf-mirror',
  pipIndexUrl: 'https://mirrors.aliyun.com/pypi/simple/',
  vadSensitivity: 60,
  silenceSeconds: 1.5,
  minSpeechMs: 250,
  maxSegmentSeconds: 30,
  preRollMs: 320,
  autoSend: true,
  insertMode: 'cursor',
  pauseWhileRunning: true,
  livePreview: true,
  sounds: true,
  stripFillers: false,
  replacements: [],
  vocabulary: [],
  hotkeys: { ...DEFAULT_HOTKEYS },
  globalHotkeys: true,
}

const SUPPORTED_LANGUAGES = ['auto', 'zh', 'en', 'yue', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'pt', 'it']

const MIC_STORAGE_KEY = 'dsh.voicePlus.microphoneId'

function clone(value) {
  return value === undefined ? value : JSON.parse(JSON.stringify(value))
}

function createStore(initial) {
  let snapshot = initial
  const listeners = new Set()
  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    set(patch) {
      const next = typeof patch === 'function' ? patch(snapshot) : { ...snapshot, ...patch }
      if (next === snapshot) return
      snapshot = next
      for (const listener of [...listeners]) {
        try { listener() } catch (error) { console.error('[voice-plus] store listener failed', error) }
      }
    },
  }
}

function mergeSettingsLocal(base, patch) {
  const next = { ...base, ...patch }
  next.hotkeys = { ...(base.hotkeys || {}), ...(patch && patch.hotkeys ? patch.hotkeys : {}) }
  next.replacements = patch && Array.isArray(patch.replacements) ? patch.replacements : (base.replacements || [])
  next.extraModelDirs = patch && Array.isArray(patch.extraModelDirs) ? patch.extraModelDirs : (base.extraModelDirs || [])
  return next
}

function mergePatch(a, b) {
  const next = { ...(a || {}), ...(b || {}) }
  if ((a && a.hotkeys) || (b && b.hotkeys)) next.hotkeys = { ...(a?.hotkeys || {}), ...(b?.hotkeys || {}) }
  return next
}

function readStoredMicId() {
  try { return window.localStorage.getItem(MIC_STORAGE_KEY) || '' } catch { return '' }
}

function writeStoredMicId(id) {
  try {
    if (id) window.localStorage.setItem(MIC_STORAGE_KEY, id)
    else window.localStorage.removeItem(MIC_STORAGE_KEY)
  } catch { /* ignore */ }
}

/* ---------------------------------------------------------------- hotkey helpers */

const MODIFIER_ORDER = ['Ctrl', 'Alt', 'Shift', 'Meta']
const CODE_RE = /^(Key[A-Z]|Digit[0-9]|F([1-9]|1[0-2])|Space|Enter|Tab|Escape|Backspace|Delete|Insert|Home|End|PageUp|PageDown|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Backquote|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Comma|Period|Slash|Numpad[0-9]|NumpadAdd|NumpadSubtract|NumpadMultiply|NumpadDivide|NumpadDecimal)$/

function parseCombo(combo) {
  if (typeof combo !== 'string' || combo.trim() === '') return null
  const parts = combo.split('+').map(part => part.trim()).filter(Boolean)
  if (parts.length < 1) return null
  const code = parts.pop()
  if (!CODE_RE.test(code)) return null
  const mods = { ctrl: false, alt: false, shift: false, meta: false }
  for (const part of parts) {
    const lower = part.toLowerCase()
    if (lower === 'ctrl' || lower === 'control') mods.ctrl = true
    else if (lower === 'alt' || lower === 'option') mods.alt = true
    else if (lower === 'shift') mods.shift = true
    else if (lower === 'meta' || lower === 'cmd' || lower === 'win' || lower === 'super') mods.meta = true
    else return null
  }
  return { ...mods, code }
}

function comboFromEvent(event) {
  if (!event || !CODE_RE.test(event.code || '')) return null
  const mods = []
  if (event.ctrlKey) mods.push('Ctrl')
  if (event.altKey) mods.push('Alt')
  if (event.shiftKey) mods.push('Shift')
  if (event.metaKey) mods.push('Meta')
  return mods.length > 0 ? `${mods.join('+')}+${event.code}` : event.code
}

function comboIsUsable(combo, action) {
  const parsed = parseCombo(combo)
  if (!parsed) return false
  const hasModifier = parsed.ctrl || parsed.alt || parsed.shift || parsed.meta
  if (hasModifier) return true
  if (/^F([1-9]|1[0-2])$/.test(parsed.code)) return true
  if (action === 'cancel' && parsed.code === 'Escape') return true
  return false
}

function eventMatchesCombo(event, combo) {
  const parsed = parseCombo(combo)
  if (!parsed) return false
  return event.code === parsed.code
    && !!event.ctrlKey === parsed.ctrl
    && !!event.altKey === parsed.alt
    && !!event.shiftKey === parsed.shift
    && !!event.metaKey === parsed.meta
}

const KEY_LABELS = {
  Space: 'Space', Enter: 'Enter', Tab: 'Tab', Escape: 'Esc', Backspace: 'Backspace', Delete: 'Del',
  Insert: 'Ins', Home: 'Home', End: 'End', PageUp: 'PgUp', PageDown: 'PgDn',
  ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
  Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\',
  Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/',
  NumpadAdd: 'Num+', NumpadSubtract: 'Num-', NumpadMultiply: 'Num*', NumpadDivide: 'Num/', NumpadDecimal: 'Num.', Meta: 'Meta',
}

function keyLabel(token) {
  if (KEY_LABELS[token]) return KEY_LABELS[token]
  if (/^Key[A-Z]$/.test(token)) return token.slice(3)
  if (/^Digit[0-9]$/.test(token)) return token.slice(5)
  if (/^Numpad[0-9]$/.test(token)) return `Num${token.slice(6)}`
  return token
}

function comboKeycaps(combo) {
  if (!combo) return []
  return combo.split('+').filter(Boolean).map(keyLabel)
}

/* ---------------------------------------------------------------- misc helpers */

function normalizeLevel(rms) {
  if (!Number.isFinite(rms) || rms <= 0) return 0
  const scaled = Math.min(1, Math.max(0, (Math.log10(rms + 1e-5) + 4.2) / 3.2))
  return scaled
}

function needsSpaceBetween(left, right) {
  if (!left || !right) return false
  return /[A-Za-z0-9.,!?;:]$/.test(left) && /^[A-Za-z0-9]/.test(right)
}

function timeText(timestamp) {
  try {
    const d = new Date(timestamp)
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
  } catch { return '' }
}

function formatBytesLocal(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MB`
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`
}

function engineName(id) {
  switch (id) {
    case 'sherpa-onnx': return 'Sherpa-ONNX'
    case 'whisper-cpp': return 'whisper.cpp'
    case 'faster-whisper': return 'faster-whisper'
    case 'funasr': return 'FunASR'
    case 'deepseek-asr': return 'DeepSeek ASR'
    default: return id || ''
  }
}
