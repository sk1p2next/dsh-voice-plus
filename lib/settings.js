/** Settings schema, defaults, validation and small JSON persistence helpers for Voice Plus. */
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { UI_LANGUAGES } from './i18n.js'

export const HOTKEY_ACTIONS = ['hold', 'toggle', 'continuous', 'cancel']

export const DEFAULT_HOTKEYS = {
  hold: 'Ctrl+Shift+Space',
  toggle: 'Ctrl+Alt+Space',
  continuous: 'Ctrl+Alt+KeyC',
  cancel: 'Escape',
}

export const DEFAULT_SETTINGS = {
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

const ENGINE_VALUES = new Set(['auto', 'sherpa-onnx', 'whisper-cpp', 'faster-whisper', 'funasr', 'deepseek-asr'])
const LANGUAGE_RE = /^[a-zA-Z][a-zA-Z0-9-]{0,15}$/
const CODE_RE = /^(Key[A-Z]|Digit[0-9]|F([1-9]|1[0-2])|Space|Enter|Tab|Escape|Backspace|Delete|Insert|Home|End|PageUp|PageDown|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Backquote|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Comma|Period|Slash|Numpad[0-9]|NumpadAdd|NumpadSubtract|NumpadMultiply|NumpadDivide|NumpadDecimal)$/
const MODIFIER_ORDER = ['Ctrl', 'Alt', 'Shift', 'Meta']
const CODE_ALIASES = {
  space: 'Space', enter: 'Enter', return: 'Enter', tab: 'Tab', esc: 'Escape', escape: 'Escape',
  backspace: 'Backspace', delete: 'Delete', del: 'Delete', insert: 'Insert', ins: 'Insert',
  home: 'Home', end: 'End', pageup: 'PageUp', pagedown: 'PageDown',
  up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight',
  arrowup: 'ArrowUp', arrowdown: 'ArrowDown', arrowleft: 'ArrowLeft', arrowright: 'ArrowRight',
  backquote: 'Backquote', '`': 'Backquote', '~': 'Backquote', minus: 'Minus', '-': 'Minus',
  equal: 'Equal', '=': 'Equal', bracketleft: 'BracketLeft', '[': 'BracketLeft', bracketright: 'BracketRight', ']': 'BracketRight',
  backslash: 'Backslash', '\\': 'Backslash', semicolon: 'Semicolon', ';': 'Semicolon', quote: 'Quote', "'": 'Quote',
  comma: 'Comma', ',': 'Comma', period: 'Period', '.': 'Period', slash: 'Slash', '/': 'Slash',
  plus: 'NumpadAdd', '+': 'NumpadAdd', add: 'NumpadAdd', subtract: 'NumpadSubtract', multiply: 'NumpadMultiply', divide: 'NumpadDivide', decimal: 'NumpadDecimal',
}

/** Map a physical key name, single letter/digit or friendly alias to its canonical code. */
export function normalizeCode(raw) {
  if (typeof raw !== 'string') return null
  const code = raw.trim()
  if (CODE_RE.test(code)) return code
  const lower = code.toLowerCase()
  if (/^[a-z]$/.test(lower)) return `Key${lower.toUpperCase()}`
  if (/^[0-9]$/.test(lower)) return `Digit${lower}`
  if (/^f([1-9]|1[0-2])$/.test(lower)) return `F${lower.slice(1)}`
  if (/^numpad[0-9]$/.test(lower)) return `Numpad${lower.slice(6)}`
  if (CODE_ALIASES[lower]) return CODE_ALIASES[lower]
  return null
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function finite(value) {
  return typeof value === 'number' && Number.isFinite(value)
}

/**
 * Parse a canonical hotkey such as `Ctrl+Shift+Space`.
 * @param {unknown} combo
 * @returns {{ctrl: boolean, alt: boolean, shift: boolean, meta: boolean, code: string} | null}
 */
export function parseHotkey(combo) {
  if (typeof combo !== 'string' || combo.trim() === '') return null
  // A trailing "++" (or a lone "+") stands for the plus key itself.
  const trimmed = combo.trim()
  let raw
  if (trimmed === '+') raw = ['+']
  else if (trimmed.endsWith('++') && trimmed.length > 2) raw = [...trimmed.slice(0, -2).split('+').map(part => part.trim()).filter(Boolean), '+']
  else raw = trimmed.split('+').map(part => part.trim()).filter(Boolean)
  if (raw.length === 0) return null
  const code = normalizeCode(raw.pop())
  if (code === null) return null
  const mods = { ctrl: false, alt: false, shift: false, meta: false }
  const parts = raw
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

/** Return the canonical string for a hotkey, or null when it is not usable. */
export function normalizeHotkey(combo) {
  const parsed = parseHotkey(combo)
  if (!parsed) return null
  const mods = MODIFIER_ORDER.filter(name => parsed[name.toLowerCase()]).join('+')
  const normalized = mods ? `${mods}+${parsed.code}` : parsed.code
  const pureFunctionKey = /^F([1-9]|1[0-2])$/.test(parsed.code)
  const hasModifier = mods.length > 0
  if (parsed.code === 'Escape') return hasModifier || normalized === 'Escape' ? normalized : null
  if (!hasModifier && !pureFunctionKey) return null
  return normalized
}

function sanitizeReplacements(value, fallback) {
  if (!Array.isArray(value)) return fallback
  const rules = []
  for (const item of value.slice(0, 100)) {
    if (item === null || typeof item !== 'object') continue
    const from = typeof item.from === 'string' ? item.from.slice(0, 200) : ''
    const to = typeof item.to === 'string' ? item.to.slice(0, 200) : ''
    if (from.trim() === '') continue
    rules.push({ from, to })
  }
  return rules
}

function sanitizeHotkeys(source, base) {
  const next = { ...base }
  if (source === null || typeof source !== 'object') return next
  for (const action of HOTKEY_ACTIONS) {
    if (!(action in source)) continue
    const raw = source[action]
    if (raw === '' || raw === null) { next[action] = ''; continue }
    const normalized = normalizeHotkey(raw)
    if (normalized !== null) next[action] = normalized
  }
  return next
}

/**
 * Apply a user patch over existing settings; invalid fields keep their previous value.
 * @param {object} base - current complete settings.
 * @param {unknown} patch - partial update from the client.
 * @returns {object} complete validated settings.
 */
export function mergeSettings(base, patch) {
  const next = { ...base, hotkeys: { ...base.hotkeys } }
  if (patch === null || typeof patch !== 'object') return next
  const p = patch
  if (typeof p.uiLanguage === 'string' && UI_LANGUAGES.includes(p.uiLanguage)) next.uiLanguage = p.uiLanguage
  if (p.micIconStyle === 'classic' || p.micIconStyle === 'minimal' || p.micIconStyle === 'soft') next.micIconStyle = p.micIconStyle
  if (p.soundTheme === 'soft' || p.soundTheme === 'crisp' || p.soundTheme === 'tech' || p.soundTheme === 'chime') next.soundTheme = p.soundTheme
  if (finite(p.soundVolume)) next.soundVolume = clamp(Math.round(p.soundVolume), 0, 100)
  if (p.audioProcessing === 'compat' || p.audioProcessing === 'standard' || p.audioProcessing === 'raw') next.audioProcessing = p.audioProcessing
  if (typeof p.smartEndpoint === 'boolean') next.smartEndpoint = p.smartEndpoint
  if (typeof p.historyEnabled === 'boolean') next.historyEnabled = p.historyEnabled
  if (p.historyRetention === 'count' || p.historyRetention === 'days' || p.historyRetention === 'both' || p.historyRetention === 'forever') next.historyRetention = p.historyRetention
  if (finite(p.historyMaxItems)) next.historyMaxItems = clamp(Math.round(p.historyMaxItems), 5, 2000)
  if (finite(p.historyMaxDays)) next.historyMaxDays = clamp(Math.round(p.historyMaxDays), 1, 3650)
  if (typeof p.engine === 'string' && ENGINE_VALUES.has(p.engine)) next.engine = p.engine
  if (typeof p.modelId === 'string') next.modelId = p.modelId.slice(0, 200)
  if (typeof p.modelPath === 'string') next.modelPath = p.modelPath.slice(0, 1000)
  if (typeof p.language === 'string' && (p.language === 'auto' || LANGUAGE_RE.test(p.language))) next.language = p.language
  if (finite(p.threads)) next.threads = clamp(Math.round(p.threads), 0, 64)
  if (typeof p.whisperCliPath === 'string') next.whisperCliPath = p.whisperCliPath.slice(0, 1000)
  if (typeof p.pythonPath === 'string') next.pythonPath = p.pythonPath.slice(0, 1000)
  if (Array.isArray(p.extraModelDirs)) next.extraModelDirs = p.extraModelDirs.filter(v => typeof v === 'string' && v.trim() !== '').slice(0, 20).map(v => v.slice(0, 1000))
  if (p.downloadSource === 'hf-mirror' || p.downloadSource === 'huggingface') next.downloadSource = p.downloadSource
  if (typeof p.pipIndexUrl === 'string') {
    const value = p.pipIndexUrl.trim()
    if (value === '' || /^https?:\/\/[^\s]+$/i.test(value)) next.pipIndexUrl = value
  }
  if (finite(p.vadSensitivity)) next.vadSensitivity = clamp(Math.round(p.vadSensitivity), 0, 100)
  if (finite(p.silenceSeconds)) next.silenceSeconds = clamp(p.silenceSeconds, 0.4, 8)
  if (finite(p.minSpeechMs)) next.minSpeechMs = clamp(Math.round(p.minSpeechMs), 50, 3000)
  if (finite(p.maxSegmentSeconds)) next.maxSegmentSeconds = clamp(Math.round(p.maxSegmentSeconds), 5, 120)
  if (finite(p.preRollMs)) next.preRollMs = clamp(Math.round(p.preRollMs), 0, 1500)
  if (typeof p.autoSend === 'boolean') next.autoSend = p.autoSend
  if (p.insertMode === 'cursor' || p.insertMode === 'append' || p.insertMode === 'replace') next.insertMode = p.insertMode
  if (typeof p.pauseWhileRunning === 'boolean') next.pauseWhileRunning = p.pauseWhileRunning
  if (typeof p.livePreview === 'boolean') next.livePreview = p.livePreview
  if (typeof p.sounds === 'boolean') next.sounds = p.sounds
  if (typeof p.stripFillers === 'boolean') next.stripFillers = p.stripFillers
  if ('replacements' in p) next.replacements = sanitizeReplacements(p.replacements, base.replacements)
  if ('vocabulary' in p && Array.isArray(p.vocabulary)) {
    const seen = new Set()
    const terms = []
    for (const raw of p.vocabulary.slice(0, 300)) {
      if (typeof raw !== 'string') continue
      const term = raw.trim().replace(/\s+/g, ' ')
      if (!term || term.length > 80 || seen.has(term)) continue
      seen.add(term)
      terms.push(term)
      if (terms.length >= 200) break
    }
    next.vocabulary = terms
  }
  if ('hotkeys' in p) next.hotkeys = sanitizeHotkeys(p.hotkeys, base.hotkeys)
  if (typeof p.globalHotkeys === 'boolean') next.globalHotkeys = p.globalHotkeys
  return next
}

/** Read settings.json, falling back to defaults on a missing or malformed file. */
export async function loadSettings(file) {
  try {
    const raw = await readFile(file, 'utf8')
    const parsed = JSON.parse(raw)
    return mergeSettings({ ...DEFAULT_SETTINGS, hotkeys: { ...DEFAULT_HOTKEYS } }, parsed)
  } catch {
    return { ...DEFAULT_SETTINGS, hotkeys: { ...DEFAULT_HOTKEYS } }
  }
}

/** Atomically persist settings; Windows transient rename failures are retried briefly. */
export async function saveSettings(file, settings) {
  await mkdir(dirname(file), { recursive: true })
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`
  await writeFile(temp, `${JSON.stringify(settings, null, 2)}\n`, 'utf8')
  for (let attempt = 0; ; attempt++) {
    try {
      await rename(temp, file)
      return
    } catch (error) {
      if (attempt >= 6 || !['EACCES', 'EBUSY', 'EPERM'].includes(error?.code)) throw error
      await new Promise(resolve => setTimeout(resolve, 20 * (attempt + 1)))
    }
  }
}

export function settingsFile(dataDir) {
  return join(dataDir, 'settings.json')
}
