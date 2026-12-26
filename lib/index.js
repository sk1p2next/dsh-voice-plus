/** Host half of Voice Plus: local multi-format speech engines behind authenticated HTTP routes. */
import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { existsSync } from 'node:fs'
import { lstat, mkdir, readFile, rename, rm, unlink, writeFile } from 'node:fs/promises'
import { dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DOWNLOAD_PRESETS, DOWNLOAD_SOURCES, defaultDownloadState, downloadFiles, downloadPreset, inspectRepo, normalizeRepoInput, presetTotalBytes, sanitizeFolderName, sanitizeSubPath } from './download.js'
import { CloudAsrError, CLOUD_ENGINE_ID, CLOUD_MODEL_ID, inspectCloudReadiness, transcribeCloud } from './deepseek-asr.js'
import { createGlobalHotkeys } from './hotkeys.js'
import { createTranslator, resolveUiLocale } from './i18n.js'
import { detectModelAt, formatBytes, modelLabel, modelQualityTier, scanModels, sortModels } from './models.js'
import { looksLikeRepetition, postProcess } from './postprocess.js'
import { checkPythonModule, findPython } from './python-engines.js'
import { PythonEngineWorker, requestPythonWorker } from './python-worker.js'
import { dshHome } from './runtime.js'
import { loadSettings, mergeSettings, saveSettings, settingsFile } from './settings.js'
import { createSherpaRecognizer, loadSherpa, resolveThreads, transcribeSherpa } from './sherpa.js'
import { hasUsableSpeech, parseWav } from './wav.js'
import { findWhisperBinary, transcribeWhisper } from './whispercpp.js'

export const name = 'dsh-voice-plus'
export const inject = ['webServer']

const ROUTE_PREFIX = '/voice-plus'
const pluginRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const MAX_AUDIO_BYTES = 24 * 1024 * 1024
const MAX_JSON_BYTES = 512 * 1024

class HttpError extends Error {
  constructor(status, code, message) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.code = code
  }
}

function keyFor(model, settings) {
  return `${model.engine}|${model.path}|${model.kind}|${resolveThreads(settings.threads)}`
}

function sendJson(res, status, payload) {
  if (res.headersSent) { try { res.end() } catch { /* ignore */ } ; return }
  const body = Buffer.from(JSON.stringify(payload), 'utf8')
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': String(body.length),
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  res.end(body)
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let length = 0
    let done = false
    const fail = error => { if (!done) { done = true; reject(error) } }
    req.on('data', chunk => {
      if (done) return
      length += chunk.length
      if (length > limit) { fail(new HttpError(413, 'TOO_LARGE', `Request body exceeds ${limit} bytes`)); try { req.destroy() } catch { /* ignore */ }; return }
      chunks.push(chunk)
    })
    req.on('end', () => { if (!done) { done = true; resolve(Buffer.concat(chunks)) } })
    req.on('error', fail)
    req.on('aborted', () => fail(new HttpError(400, 'ABORTED', 'Request was aborted')))
  })
}

async function readJson(req) {
  const raw = await readBody(req, MAX_JSON_BYTES)
  if (raw.length === 0) return {}
  try {
    const parsed = JSON.parse(raw.toString('utf8'))
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('expected an object')
    return parsed
  } catch (error) {
    throw new HttpError(400, 'INVALID_JSON', `Invalid JSON body: ${error?.message ?? error}`)
  }
}

function runPipCommand(python, args, signal, onLine, t = key => key) {
  return new Promise((resolve, reject) => {
    let child
    try {
      child = spawn(python, args, {
        windowsHide: true,
        env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
        stdio: ['ignore', 'pipe', 'pipe'],
      })
    } catch (error) { reject(error); return }
    let settled = false
    let buffer = ''
    let tail = ''
    let timer
    const finish = (fn, value) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      signal?.removeEventListener('abort', onAbort)
      fn(value)
    }
    const onAbort = () => { try { child.kill() } catch { /* ignore */ } }
    if (signal) {
      if (signal.aborted) onAbort()
      else signal.addEventListener('abort', onAbort, { once: true })
    }
    const pushLine = line => {
      const cleaned = line.replace(/\r$/, '').trim()
      if (!cleaned) return
      tail = `${tail}\n${cleaned}`.slice(-4000)
      try { onLine?.(cleaned) } catch { /* ignore */ }
    }
    const handle = chunk => {
      buffer += chunk.toString('utf8')
      let index
      while ((index = buffer.indexOf('\n')) >= 0) {
        pushLine(buffer.slice(0, index))
        buffer = buffer.slice(index + 1)
      }
    }
    child.stdout?.on('data', handle)
    child.stderr?.on('data', handle)
    timer = setTimeout(() => {
      try { child.kill() } catch { /* ignore */ }
      finish(reject, new Error(t('pipTimeout')))
    }, 15 * 60 * 1000)
    timer.unref?.()
    child.on('error', error => finish(reject, error))
    child.on('close', code => {
      if (buffer.trim()) { pushLine(buffer); buffer = '' }
      if (signal?.aborted) { finish(reject, new Error('cancelled')); return }
      if (code === 0) { finish(resolve, { code, tail }); return }
      const detail = tail.trim().split(/\r?\n/).filter(Boolean).slice(-3).join(' ')
      finish(reject, new Error(`${t('pipFailed', { code })}${detail ? `: ${detail}` : ''}`))
    })
  })
}

function runPipInstall(python, packageName, signal, onLine, indexUrl, t) {
  const args = ['-m', 'pip', 'install', '--disable-pip-version-check', '--no-input', '--upgrade']
  if (indexUrl) args.push('-i', indexUrl)
  args.push(packageName)
  return runPipCommand(python, args, signal, onLine, t)
}

function runPipUninstall(python, packageName, signal, onLine, t) {
  return runPipCommand(python, ['-m', 'pip', 'uninstall', '-y', '--disable-pip-version-check', packageName], signal, onLine, t)
}

class VoicePlusService {
  constructor(ctx, config, logger) {
    this.ctx = ctx
    this.config = config ?? {}
    this.log = logger
    this.version = '0.1.0'
    this.dshHome = dshHome()
    this.dataDir = typeof this.config.dataDir === 'string' && this.config.dataDir.trim() !== ''
      ? this.config.dataDir.trim()
      : join(this.dshHome, 'voice-plus')
    this.modelsDir = join(this.dataDir, 'models')
    this.tmpDir = join(this.dataDir, 'tmp')
    this.settingsFile = settingsFile(this.dataDir)
    this.historyFile = join(this.dataDir, 'history.json')
    this.history = []
    this.pluginRoot = pluginRoot
    this.ready = false
    this.initError = null
    this.settings = null
    this.models = []
    this.engineInfo = []
    this.pythonInfo = null
    this.pythonProbe = null
    this.whisperBinary = findWhisperBinary({ settings: {}, pluginRoot: this.pluginRoot, dataDir: this.dataDir })
    this.customModel = null
    this.customError = null
    this.downloadState = defaultDownloadState()
    this.downloadAbort = null
    this.downloadCancelled = null
    this.installState = { active: false, action: null, engine: null, package: null, phase: 'idle', line: '', error: null, startedAt: null, finishedAt: null }
    this.installAbort = null
    this.installCancelled = false
    this.sherpa = null
    this.loadedKey = null
    this.status = { loading: false, error: null, errorKey: null, loadMs: null }
    this.sseClients = new Set()
    this.pendingFinals = 0
    this.finalActive = 0
    this.partialActive = false
    this.finalChain = Promise.resolve()
    this.lifetime = new AbortController()
    this.warmupTimer = null
    this.heartbeat = null
    this.globalHotkeys = null
    this.pythonWorkers = new Map()
    this.pythonWorkerStarts = new Map()
    this.cloudInfo = { available: false, checking: true, state: 'checking', kind: null, error: null }
    this.cloudProbe = 0
    this.trCache = null
    this.t = (key, vars) => this.translate(key, vars)
    this.refreshFastEngines()
  }

  translate(key, vars) {
    const locale = resolveUiLocale(this.settings?.uiLanguage)
    if (this.trCache?.locale !== locale) this.trCache = { locale, fn: createTranslator(locale) }
    return this.trCache.fn(key, vars)
  }

  // ---------------------------------------------------------------- lifecycle

  async init() {
    try {
      await mkdir(this.modelsDir, { recursive: true })
      await mkdir(this.tmpDir, { recursive: true })
      try {
        const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
        if (typeof pkg.version === 'string') this.version = pkg.version
      } catch { /* keep fallback version */ }
      this.settings = await loadSettings(this.settingsFile)
      await this.loadHistory()
      this.whisperBinary = findWhisperBinary({ settings: this.settings, pluginRoot: this.pluginRoot, dataDir: this.dataDir })
      await this.refreshCustomModel()
      this.refreshFastEngines()
      await this.scanModelsOnly()
      this.ready = true
      this.log.info(`[voice-plus] ready · models=${this.models.length} · dir=${this.modelsDir}`)
      this.broadcastState()
      void this.probePython(true)
      void this.refreshCloudReadiness()
      this.scheduleWarmup(30)
    } catch (error) {
      this.initError = error?.message ?? String(error)
      this.ready = true
      this.log.error(`[voice-plus] initialization failed: ${this.initError}`)
      this.broadcastState()
    }
    this.heartbeat = setInterval(() => {
      for (const res of this.sseClients) { try { res.write(': ping\n\n') } catch { /* ignore */ } }
    }, 15000)
    this.heartbeat.unref?.()
    this.globalHotkeys = createGlobalHotkeys({
      onEvent: event => this.broadcast('hotkey', event),
    })
    this.updateHotkeys()
  }

  async dispose() {
    this.lifetime.abort(new Error('Voice Plus disposed'))
    try {
      const controller = this.downloadAbort
      if (controller) { this.downloadCancelled = controller; controller.abort(new Error('cancelled')) }
    } catch { /* ignore */ }
    try {
      if (this.installAbort) { this.installCancelled = true; this.installAbort.abort(new Error('cancelled')) }
    } catch { /* ignore */ }
    clearTimeout(this.warmupTimer)
    clearInterval(this.heartbeat)
    this.stopPythonWorkers()
    try { this.globalHotkeys?.dispose() } catch { /* ignore */ }
    for (const res of this.sseClients) { try { res.end() } catch { /* ignore */ } }
    this.sseClients.clear()
    this.sherpa = null
    this.loadedKey = null
  }

  // ---------------------------------------------------------------- engine info

  refreshFastEngines() {
    const sherpa = loadSherpa()
    const py = this.pythonInfo
    const pending = py === null
    const pyDetail = python => {
      if (pending) return this.t('engineDetectingPython')
      if (!python) return this.t('enginePythonNotFound')
      return python
    }
    const fasterOk = !!py?.python && py.fasterWhisper?.ok === true
    const funasrOk = !!py?.python && py.funasr?.ok === true
    const cloud = this.cloudInfo || { available: false, checking: true, state: 'checking', kind: null, error: null }
    let cloudDetail
    let cloudHint
    if (cloud.checking || cloud.state === 'checking') {
      cloudDetail = this.t('cloudDetailChecking')
      cloudHint = this.t('cloudHintSignIn')
    } else if (cloud.available) {
      cloudDetail = cloud.kind === 'account' ? this.t('cloudDetailAccount') : this.t('cloudDetailApiKey')
      cloudHint = this.t('cloudHintReady')
    } else if (cloud.state === 'disabled') {
      cloudDetail = this.t('cloudDetailNoAuth')
      cloudHint = this.t('cloudHintDisabled')
    } else if (cloud.state === 'failed') {
      cloudDetail = cloud.error || this.t('cloudUnavailable')
      cloudHint = this.t('cloudHintSignIn')
    } else {
      cloudDetail = this.t('cloudDetailSignIn')
      cloudHint = this.t('cloudHintSignIn')
    }
    this.engineInfo = [
      {
        id: 'sherpa-onnx', name: 'Sherpa-ONNX', formats: ['onnx'],
        available: sherpa.available,
        checking: false,
        detail: sherpa.available ? (sherpa.version ? `v${sherpa.version}` : this.t('engineReady')) : (sherpa.error ?? this.t('engineUnavailable')),
        hint: sherpa.available ? this.t('sherpaHintReady') : this.t('sherpaHintMissing'),
        installable: false,
      },
      {
        id: 'whisper-cpp', name: 'whisper.cpp', formats: ['ggml', 'gguf'],
        available: !!this.whisperBinary,
        checking: false,
        detail: this.whisperBinary ?? this.t('whisperBinaryMissing'),
        hint: this.whisperBinary ? this.t('whisperHintReady') : this.t('whisperHintMissing'),
        installable: false,
      },
      {
        id: 'faster-whisper', name: 'faster-whisper', formats: ['ctranslate2'],
        available: fasterOk,
        checking: pending,
        detail: fasterOk ? `Python: ${py.python}` : (py?.python && py.fasterWhisper?.error ? py.fasterWhisper.error.split(/\r?\n/).pop() : pyDetail(py?.python)),
        hint: this.t('fasterWhisperHint'),
        installable: true,
        packageName: 'faster-whisper',
      },
      {
        id: 'funasr', name: 'FunASR', formats: ['pytorch'],
        available: funasrOk,
        checking: pending,
        detail: funasrOk ? `Python: ${py.python}` : (py?.python && py.funasr?.error ? py.funasr.error.split(/\r?\n/).pop() : pyDetail(py?.python)),
        hint: this.t('funasrHint'),
        installable: true,
        packageName: 'funasr',
      },
      {
        id: CLOUD_ENGINE_ID, name: 'DeepSeek ASR', formats: ['cloud'],
        available: !!cloud.available,
        checking: !!cloud.checking,
        detail: cloudDetail,
        hint: cloudHint,
        installable: false,
        cloud: true,
      },
    ]
  }

  async refreshCloudReadiness() {
    const generation = ++this.cloudProbe
    if (!this.cloudInfo) this.cloudInfo = { available: false, checking: true, state: 'checking', kind: null, error: null }
    let result
    try {
      result = await inspectCloudReadiness(this.ctx)
    } catch (error) {
      result = { available: false, state: 'failed', kind: null, error: error?.message ?? String(error) }
    }
    if (generation !== this.cloudProbe) return this.cloudInfo
    this.cloudInfo = {
      available: !!result.available, checking: false, state: result.state || (result.available ? 'ready' : 'unavailable'),
      kind: result.kind ?? null, error: result.error ?? null,
    }
    this.refreshFastEngines()
    this.broadcastState()
    return this.cloudInfo
  }

  async probePython(force = false) {
    if (this.pythonProbe && !force) return this.pythonProbe
    const run = (async () => {
      let python = null
      try { python = await findPython(this.settings?.pythonPath) } catch { python = null }
      let fasterWhisper = { ok: false, error: 'Python interpreter not found' }
      let funasr = { ok: false, error: 'Python interpreter not found' }
      if (python) {
        fasterWhisper = await checkPythonModule(python, 'faster_whisper')
        funasr = await checkPythonModule(python, 'funasr')
      }
      this.pythonInfo = { python, fasterWhisper, funasr }
      this.refreshFastEngines()
      this.broadcastState()
      this.scheduleWarmup(40)
      return this.pythonInfo
    })().finally(() => { this.pythonProbe = null })
    this.pythonProbe = run
    return await run
  }

  engineAvailable(id) {
    const info = this.engineInfo.find(item => item.id === id)
    return !!info?.available
  }

  // ---------------------------------------------------------------- models

  modelRoots() {
    const roots = [this.modelsDir, join(this.dshHome, 'speech-to-text', 'sensevoice', 'models'), ...(this.settings?.extraModelDirs ?? [])]
    const envDirs = (process.env.DSH_VOICE_MODELS ?? '').split(process.platform === 'win32' ? ';' : ':').map(v => v.trim()).filter(Boolean)
    roots.push(...envDirs)
    return roots
  }

  canDeleteModel(model) {
    try {
      const norm = value => {
        const absolute = resolve(String(value))
        return process.platform === 'win32' ? absolute.toLowerCase() : absolute
      }
      const normalized = norm(model.path)
      const roots = this.modelRoots().map(norm)
      if (roots.includes(normalized)) return { deletable: false, reason: this.t('deleteReasonRoot') }
      if (!roots.some(root => normalized.startsWith(root + sep))) return { deletable: false, reason: this.t('deleteReasonOutside') }
      const includesOther = this.models.some(other => {
        if (other.id === model.id) return false
        const otherPath = norm(other.path)
        return otherPath === normalized || otherPath.startsWith(normalized + sep)
      })
      if (includesOther) return { deletable: false, reason: this.t('deleteReasonContainsOther') }
      return { deletable: true, reason: null }
    } catch {
      return { deletable: false, reason: this.t('deleteReasonInvalid') }
    }
  }

  async scanModelsOnly() {
    const roots = this.modelRoots()
    try {
      this.models = await scanModels({ roots, maxDepth: 4 })
    } catch (error) {
      this.log.warn(`[voice-plus] model scan failed: ${error?.message ?? error}`)
    }
  }

  async refreshCustomModel() {
    const target = (this.settings?.modelPath ?? '').trim()
    if (target === '') { this.customModel = null; this.customError = null; return }
    let found = null
    try { found = await detectModelAt(target) } catch { found = null }
    this.customModel = found
    this.customError = found ? null : this.t('customModelUnrecognized', { path: target })
  }

  officialModel() {
    return { id: CLOUD_MODEL_ID, engine: CLOUD_ENGINE_ID, kind: 'cloud', format: 'cloud', name: 'DeepSeek ASR', path: '', sizeBytes: 0 }
  }

  resolveActive() {
    if (!this.settings) return null
    if (this.settings.engine === CLOUD_ENGINE_ID) return this.officialModel()
    if (this.settings.modelPath.trim() !== '') return this.customModel
    let model = null
    if (this.settings.modelId !== 'auto') {
      model = this.models.find(item => item.id === this.settings.modelId) ?? null
    }
    if (!model) {
      const preferred = this.models.filter(item => this.settings.engine === 'auto' || item.engine === this.settings.engine)
      model = preferred.find(item => this.engineAvailable(item.engine))
        ?? this.models.find(item => this.engineAvailable(item.engine))
        ?? null
    }
    if (!model && this.settings.engine === 'auto' && this.engineAvailable(CLOUD_ENGINE_ID)) return this.officialModel()
    return model
  }

  noModelMessage() {
    if (this.customError) return this.customError
    return this.t('noModelMessage', { dir: this.modelsDir })
  }

  modelsView(active) {
    const scored = this.models.map(model => ({ model, quality: modelQualityTier(model) }))
    const recommendedId = scored.find(item => item.quality === 'high' && this.engineAvailable(item.model.engine))?.model.id
      ?? scored.find(item => this.engineAvailable(item.model.engine))?.model.id
      ?? null
    return scored.map(({ model, quality }) => {
      const deletion = this.canDeleteModel(model)
      return {
        id: model.id, engine: model.engine, kind: model.kind, format: model.format, name: model.name,
        path: model.path, sizeBytes: model.sizeBytes, label: modelLabel(model),
        quality, recommended: model.id === recommendedId,
        available: this.engineAvailable(model.engine), active: active ? model.id === active.id : false,
        deletable: deletion.deletable, deletableReason: deletion.reason,
      }
    })
  }

  activeView() {
    const model = this.resolveActive()
    if (!model) {
      return { model: null, engineId: null, loaded: false, loading: false, error: this.status.error ?? this.customError, loadMs: null, busy: this.pendingFinals > 0 || this.partialActive, pending: this.pendingFinals, reason: this.noModelMessage() }
    }
    const key = keyFor(model, this.settings)
    const available = this.engineAvailable(model.engine)
    const loaded = model.engine === 'sherpa-onnx' ? (this.sherpa !== null && this.sherpa.key === key) : available
    const error = available ? (this.status.errorKey === key ? this.status.error : null) : this.engineInfo.find(item => item.id === model.engine)?.hint ?? this.t('engineUnavailableGeneric')
    return {
      model: { id: model.id, name: model.name, engine: model.engine, kind: model.kind, format: model.format, path: model.path, sizeBytes: model.sizeBytes, quality: modelQualityTier(model), cloud: model.engine === CLOUD_ENGINE_ID },
      engineId: model.engine, loaded, loading: this.status.loading,
      error, loadMs: this.sherpa?.key === key ? this.status.loadMs : null,
      busy: this.pendingFinals > 0 || this.partialActive, pending: this.pendingFinals, reason: null,
    }
  }

  buildState() {
    const active = this.activeView()
    return {
      ok: true,
      ready: this.ready,
      version: this.version,
      initError: this.initError,
      settings: this.settings,
      engines: this.engineInfo,
      models: this.modelsView(active.model),
      active,
      paths: {
        dshHome: this.dshHome, dataDir: this.dataDir, modelsDir: this.modelsDir,
        whisperBinary: this.whisperBinary, python: this.pythonInfo?.python ?? null,
      },
      hotkeys: { globalSupported: !!this.globalHotkeys?.supported, globalError: this.globalHotkeys?.error ?? null },
      downloads: this.downloadsView(),
      install: this.installState,
      history: this.history,
      platform: process.platform,
    }
  }

  /* ------------------------------------------------------------ recognition history */

  normalizeHistoryEntry(raw) {
    if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return null
    const id = typeof raw.id === 'string' ? raw.id.trim().slice(0, 80) : ''
    const text = typeof raw.text === 'string' ? raw.text.trim().slice(0, 4000) : ''
    if (!id || !text) return null
    const statuses = new Set(['pending', 'sent', 'inserted', 'failed', 'discarded'])
    const at = Number.isFinite(Number(raw.at)) ? Math.max(0, Number(raw.at)) : Date.now()
    const inferenceSeconds = Number.isFinite(Number(raw.inferenceSeconds)) && Number(raw.inferenceSeconds) >= 0 ? Number(raw.inferenceSeconds) : null
    return {
      id, text, at,
      status: statuses.has(raw.status) ? raw.status : 'pending',
      engine: typeof raw.engine === 'string' ? raw.engine.slice(0, 40) : '',
      model: typeof raw.model === 'string' ? raw.model.slice(0, 200) : '',
      inferenceSeconds,
      sessionId: typeof raw.sessionId === 'string' ? raw.sessionId.slice(0, 160) : '',
    }
  }

  async loadHistory() {
    try {
      const parsed = JSON.parse(await readFile(this.historyFile, 'utf8'))
      const list = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.entries) ? parsed.entries : [])
      const seen = new Set()
      const entries = []
      for (const raw of list.slice(0, 2000)) {
        const entry = this.normalizeHistoryEntry(raw)
        if (!entry || seen.has(entry.id)) continue
        seen.add(entry.id)
        entries.push(entry)
      }
      this.history = entries.sort((a, b) => b.at - a.at)
    } catch {
      this.history = []
    }
    this.pruneHistory()
  }

  pruneHistory(persist = true) {
    const settings = this.settings || {}
    const mode = settings.historyRetention || 'both'
    const maxItems = Math.max(5, Math.min(2000, Math.round(Number(settings.historyMaxItems) || 200)))
    const maxDays = Math.max(1, Math.min(3650, Math.round(Number(settings.historyMaxDays) || 30)))
    let list = [...this.history].sort((a, b) => b.at - a.at)
    if (mode !== 'forever') {
      if (mode === 'days' || mode === 'both') {
        const cutoff = Date.now() - maxDays * 86400000
        list = list.filter(entry => entry.at >= cutoff)
      }
      if (mode === 'count' || mode === 'both') list = list.slice(0, maxItems)
    } else {
      list = list.slice(0, 2000)
    }
    const before = this.history.map(entry => entry.id).join('\u0000')
    const after = list.map(entry => entry.id).join('\u0000')
    this.history = list
    if (persist && before !== after) return this.saveHistory()
  }

  async saveHistory() {
    try {
      await mkdir(this.dataDir, { recursive: true })
      const temp = `${this.historyFile}.${process.pid}.${Date.now()}.tmp`
      await writeFile(temp, `${JSON.stringify({ version: 1, entries: this.history }, null, 2)}\n`, 'utf8')
      await rename(temp, this.historyFile)
    } catch (error) {
      this.log.warn(`[voice-plus] failed to save history: ${error?.message ?? error}`)
    }
  }

  historyChanged() {
    this.broadcastState()
    return this.buildState()
  }

  async addHistory(rawEntry) {
    if (!this.ready || !this.settings) throw new HttpError(503, 'NOT_READY', this.t('notReady'))
    const entry = this.normalizeHistoryEntry(rawEntry)
    if (!entry) throw new HttpError(400, 'INVALID_HISTORY', this.t('invalidHistoryEntry'))
    if (!this.settings.historyEnabled) return this.buildState()
    this.history = [entry, ...this.history.filter(item => item.id !== entry.id)]
    await this.pruneHistory(false)
    await this.saveHistory()
    this.log.info(`[voice-plus] history entry added (${this.history.length} stored)`)
    return this.historyChanged()
  }

  async updateHistory(body) {
    if (!this.ready || !this.settings) throw new HttpError(503, 'NOT_READY', this.t('notReady'))
    const id = typeof body.id === 'string' ? body.id : ''
    const index = this.history.findIndex(item => item.id === id)
    if (index < 0) return this.buildState()
    const current = this.history[index]
    const patch = body.patch && typeof body.patch === 'object' ? body.patch : {}
    const next = { ...current }
    if (typeof patch.status === 'string' && ['pending', 'sent', 'inserted', 'failed', 'discarded'].includes(patch.status)) next.status = patch.status
    if (typeof patch.text === 'string' && patch.text.trim() !== '') next.text = patch.text.trim().slice(0, 4000)
    this.history = this.history.map((item, i) => i === index ? next : item)
    await this.saveHistory()
    return this.historyChanged()
  }

  async deleteHistory(id) {
    if (!this.ready || !this.settings) throw new HttpError(503, 'NOT_READY', this.t('notReady'))
    const target = typeof id === 'string' ? id : ''
    const next = this.history.filter(item => item.id !== target)
    if (next.length === this.history.length) return this.buildState()
    this.history = next
    await this.saveHistory()
    return this.historyChanged()
  }

  async clearHistory() {
    if (!this.ready || !this.settings) throw new HttpError(503, 'NOT_READY', this.t('notReady'))
    this.history = []
    await this.saveHistory()
    this.log.info('[voice-plus] history cleared')
    return this.historyChanged()
  }

  /* ------------------------------------------------------------ model downloads */

  isPresetInstalled(preset) {
    try {
      if (preset.targetDir) {
        if (existsSync(join(this.modelsDir, preset.targetDir))) return true
      } else {
        const target = join(this.modelsDir, preset.files[0].local ?? preset.files[0].remote)
        if (existsSync(target)) return true
      }
    } catch { /* ignore */ }
    if (typeof preset.match === 'function') {
      try { return this.models.some(model => preset.match(model)) } catch { /* ignore */ }
    }
    return false
  }

  downloadsView() {
    return {
      source: this.settings?.downloadSource ?? 'hf-mirror',
      sources: Object.values(DOWNLOAD_SOURCES).map(item => ({
        id: item.id, labels: item.labels, label: item.labels.zh, labelEn: item.labels.en, base: item.base,
      })),
      active: this.downloadState,
      presets: DOWNLOAD_PRESETS.map(preset => ({
        id: preset.id, names: preset.names, name: preset.names.zh, nameEn: preset.names.en,
        descriptions: preset.descriptions, description: preset.descriptions.zh, descriptionEn: preset.descriptions.en,
        engine: preset.engine, format: preset.format, repo: preset.repo,
        sizeBytes: presetTotalBytes(preset), fileCount: preset.files.length,
        fileName: preset.targetDir ? null : (preset.files[0].local ?? preset.files[0].remote),
        installed: this.isPresetInstalled(preset),
      })),
    }
  }

  finishDownload(phase, error) {
    this.downloadAbort = null
    this.downloadCancelled = null
    this.downloadState = { ...this.downloadState, active: false, phase, error: error ?? null, speedBytesPerSec: 0, finishedAt: Date.now() }
    this.broadcastState()
  }

  startDownloadJob({ id, name, nameEn, fileName, fileCount, totalBytes, run }) {
    const controller = new AbortController()
    this.downloadAbort = controller
    this.downloadCancelled = null
    this.downloadState = {
      ...defaultDownloadState(), active: true, phase: 'downloading', presetId: id,
      name, nameEn, fileName, fileIndex: 1, fileCount, totalBytes, startedAt: Date.now(),
    }
    this.broadcastState()
    void (async () => {
      let lastBroadcast = 0
      const cancelled = () => this.downloadCancelled === controller
      try {
        const result = await run(controller.signal, progress => {
          if (cancelled() || this.lifetime.signal.aborted) return
          const elapsed = Math.max(0.05, (Date.now() - progress.startedAt) / 1000)
          this.downloadState = {
            ...this.downloadState, active: true, phase: 'downloading',
            presetId: progress.id ?? id, name: progress.name ?? name, nameEn: progress.nameEn ?? nameEn,
            fileName: progress.fileName, fileIndex: progress.fileIndex, fileCount: progress.fileCount,
            receivedBytes: progress.receivedBytes, totalBytes: progress.totalBytes || totalBytes,
            percent: progress.totalBytes > 0 ? Math.min(100, Math.round((progress.receivedBytes / progress.totalBytes) * 1000) / 10) : 0,
            speedBytesPerSec: Math.round(progress.receivedBytes / elapsed), error: null, startedAt: progress.startedAt,
          }
          const now = Date.now()
          if (now - lastBroadcast >= 450) { lastBroadcast = now; this.broadcastState() }
        })
        if (cancelled()) {
          await rm(result.targetPath, { recursive: true, force: true }).catch(() => undefined)
          this.finishDownload('cancelled', null)
          return
        }
        await this.scanModelsOnly()
        this.refreshFastEngines()
        this.downloadAbort = null
        this.downloadCancelled = null
        this.downloadState = {
          ...this.downloadState, active: false, phase: 'done', percent: 100,
          receivedBytes: this.downloadState.totalBytes || this.downloadState.receivedBytes,
          speedBytesPerSec: 0, error: null, target: result.targetPath, finishedAt: Date.now(),
        }
        this.log.info(`[voice-plus] model downloaded: ${name} -> ${result.targetPath}`)
        this.broadcastState()
        this.scheduleWarmup(60)
      } catch (error) {
        if (this.downloadAbort === controller) this.downloadAbort = null
        if (cancelled()) { this.finishDownload('cancelled', null); return }
        const message = error?.message ?? String(error)
        this.log.warn(`[voice-plus] download failed (${name}): ${message}`)
        this.downloadCancelled = null
        this.downloadState = { ...this.downloadState, active: false, phase: 'error', error: message, speedBytesPerSec: 0, finishedAt: Date.now() }
        this.broadcastState()
      }
    })()
  }

  startDownload(presetId) {
    if (!this.ready || !this.settings) throw new HttpError(503, 'NOT_READY', this.t('notReady'))
    if (this.downloadState.active) throw new HttpError(409, 'DOWNLOAD_BUSY', this.t('downloadBusy'))
    const preset = DOWNLOAD_PRESETS.find(item => item.id === presetId)
    if (!preset) throw new HttpError(400, 'UNKNOWN_PRESET', this.t('unknownPreset', { id: presetId }))
    if (this.isPresetInstalled(preset)) throw new HttpError(409, 'ALREADY_INSTALLED', this.t('alreadyInstalled'))
    const source = DOWNLOAD_SOURCES[this.settings.downloadSource]?.id ?? 'hf-mirror'
    this.startDownloadJob({
      id: preset.id, name: preset.names.zh, nameEn: preset.names.en,
      fileName: preset.files[0].local ?? preset.files[0].remote,
      fileCount: preset.files.length, totalBytes: presetTotalBytes(preset),
      run: (signal, onProgress) => downloadPreset({ preset, source, modelsDir: this.modelsDir, signal, onProgress, t: this.t }),
    })
    return this.buildState()
  }

  startCustomDownload(body) {
    if (!this.ready || !this.settings) throw new HttpError(503, 'NOT_READY', this.t('notReady'))
    if (this.downloadState.active) throw new HttpError(409, 'DOWNLOAD_BUSY', this.t('downloadBusy'))
    const parsed = normalizeRepoInput(typeof body.repo === 'string' ? body.repo : '')
    if (!parsed) throw new HttpError(400, 'INVALID_REPO', this.t('invalidRepo'))
    const requested = Array.isArray(body.files) ? body.files : []
    if (requested.length === 0) throw new HttpError(400, 'NO_FILES', this.t('noFiles'))
    const files = []
    const seen = new Set()
    for (const item of requested.slice(0, 300)) {
      const rawPath = typeof item === 'string' ? item : item?.path
      const path = sanitizeSubPath(rawPath)
      if (!path) throw new HttpError(400, 'INVALID_PATH', this.t('invalidPath', { path: String(rawPath) }))
      if (seen.has(path)) continue
      seen.add(path)
      files.push({ remote: path, local: path, sizeBytes: Math.max(0, Number(item?.sizeBytes) || 0) })
    }
    if (files.length === 0) throw new HttpError(400, 'NO_FILES', this.t('noFiles'))
    const singleDirect = files.length === 1 && /\.(bin|gguf|ggml)$/i.test(files[0].remote)
    let target
    let targetPath
    if (singleDirect) {
      const baseName = sanitizeSubPath(String(files[0].remote.split('/').pop()))
      if (!baseName) throw new HttpError(400, 'INVALID_PATH', this.t('invalidFileName'))
      files[0].local = baseName
      target = { kind: 'file', path: baseName }
      targetPath = join(this.modelsDir, baseName)
    } else {
      const folder = sanitizeFolderName(typeof body.folder === 'string' && body.folder.trim() !== '' ? body.folder : parsed.repo.split('/').pop())
      if (!folder) throw new HttpError(400, 'INVALID_FOLDER', this.t('invalidFolder'))
      target = { kind: 'dir', path: folder }
      targetPath = join(this.modelsDir, folder)
    }
    if (existsSync(targetPath)) throw new HttpError(409, 'ALREADY_INSTALLED', this.t('targetExists'))
    const source = DOWNLOAD_SOURCES[this.settings.downloadSource]?.id ?? 'hf-mirror'
    const totalBytes = files.reduce((sum, file) => sum + file.sizeBytes, 0)
    const id = `custom:${parsed.repo}`
    const label = parsed.repo
    this.startDownloadJob({
      id, name: label, nameEn: label,
      fileName: files[0].local, fileCount: files.length, totalBytes,
      run: (signal, onProgress) => downloadFiles({
        repo: parsed.repo, source, modelsDir: this.modelsDir, files, target, signal, onProgress, t: this.t,
        meta: { id, name: label, nameEn: label },
      }),
    })
    return this.buildState()
  }

  cancelDownload() {
    if (!this.downloadState.active) return this.buildState()
    const controller = this.downloadAbort
    if (controller) {
      this.downloadCancelled = controller
      try { controller.abort(new Error('cancelled')) } catch { /* ignore */ }
    }
    return this.buildState()
  }

  /* ------------------------------------------------------------ engine installs */

  async startEngineInstall(engineId) {
    if (!this.ready || !this.settings) throw new HttpError(503, 'NOT_READY', this.t('notReady'))
    if (this.installState.active) throw new HttpError(409, 'INSTALL_BUSY', this.t('installBusy'))
    const engine = this.engineInfo.find(item => item.id === engineId)
    if (!engine || !engine.installable || !engine.packageName) throw new HttpError(400, 'NOT_INSTALLABLE', this.t('notInstallable'))
    if (engine.available) throw new HttpError(409, 'ALREADY_INSTALLED', this.t('engineAlreadyAvailable'))
    let python = this.pythonInfo?.python ?? null
    if (!python) {
      try { python = await findPython(this.settings.pythonPath) } catch { python = null }
    }
    if (!python) throw new HttpError(503, 'NO_PYTHON', this.t('noPythonInstall'))
    const controller = new AbortController()
    this.installAbort = controller
    this.installCancelled = false
    this.installState = { active: true, action: 'install', engine: engine.id, package: engine.packageName, phase: 'installing', line: this.t('installPreparing'), error: null, startedAt: Date.now(), finishedAt: null }
    this.broadcastState()
    void (async () => {
      let lastBroadcast = 0
      try {
        const onLine = line => {
          if (this.installCancelled || this.lifetime.signal.aborted) return
          this.installState = { ...this.installState, line: line.slice(0, 280) }
          const now = Date.now()
          if (now - lastBroadcast >= 350) { lastBroadcast = now; this.broadcastState() }
        }
        const mirror = typeof this.settings?.pipIndexUrl === 'string' ? this.settings.pipIndexUrl.trim() : ''
        let installed = false
        if (mirror) {
          try {
            await runPipInstall(python, engine.packageName, controller.signal, onLine, mirror, this.t)
            installed = true
          } catch (error) {
            if (this.installCancelled || controller.signal.aborted) throw error
            this.log.warn(`[voice-plus] pip mirror failed (${engine.packageName}): ${error?.message ?? error}; retrying default index`)
            this.installState = { ...this.installState, line: this.t('installMirrorFallback') }
            this.broadcastState()
          }
        }
        if (!installed) {
          await runPipInstall(python, engine.packageName, controller.signal, onLine, undefined, this.t)
        }
        if (this.installCancelled) { this.finishEngineInstall('cancelled', null); return }
        this.log.info(`[voice-plus] Python package installed via pip: ${engine.packageName}`)
        this.installAbort = null
        this.pythonInfo = null
        await this.probePython(true)
        this.installState = { ...this.installState, active: false, phase: 'done', line: '', error: null, finishedAt: Date.now() }
        this.broadcastState()
      } catch (error) {
        if (this.installAbort === controller) this.installAbort = null
        if (this.installCancelled) { this.finishEngineInstall('cancelled', null); return }
        const message = error?.message ?? String(error)
        this.log.warn(`[voice-plus] engine install failed (${engine.packageName}): ${message}`)
        this.installState = { ...this.installState, active: false, phase: 'error', error: message, line: '', finishedAt: Date.now() }
        this.broadcastState()
      }
    })()
    return this.buildState()
  }

  finishEngineInstall(phase, error) {
    this.installAbort = null
    this.installCancelled = false
    this.installState = { ...this.installState, active: false, phase, error: error ?? null, line: '', finishedAt: Date.now() }
    this.broadcastState()
  }

  cancelEngineInstall() {
    if (!this.installState.active) return this.buildState()
    const controller = this.installAbort
    if (controller) {
      this.installCancelled = true
      try { controller.abort(new Error('cancelled')) } catch { /* ignore */ }
    }
    return this.buildState()
  }

  async startEngineUninstall(engineId) {
    if (!this.ready || !this.settings) throw new HttpError(503, 'NOT_READY', this.t('notReady'))
    if (this.installState.active) throw new HttpError(409, 'INSTALL_BUSY', this.t('installBusy'))
    const engine = this.engineInfo.find(item => item.id === engineId)
    if (!engine || !engine.installable || !engine.packageName) throw new HttpError(400, 'NOT_UNINSTALLABLE', this.t('notUninstallable'))
    if (!engine.available) throw new HttpError(409, 'NOT_INSTALLED', this.t('notInstalled'))
    let python = this.pythonInfo?.python ?? null
    if (!python) {
      try { python = await findPython(this.settings.pythonPath) } catch { python = null }
    }
    if (!python) throw new HttpError(503, 'NO_PYTHON', this.t('noPythonUninstall'))
    const controller = new AbortController()
    this.installAbort = controller
    this.installCancelled = false
    this.installState = { active: true, action: 'uninstall', engine: engine.id, package: engine.packageName, phase: 'uninstalling', line: this.t('uninstallPreparing'), error: null, startedAt: Date.now(), finishedAt: null }
    this.broadcastState()
    void (async () => {
      let lastBroadcast = 0
      try {
        const onLine = line => {
          if (this.installCancelled || this.lifetime.signal.aborted) return
          this.installState = { ...this.installState, line: line.slice(0, 280) }
          const now = Date.now()
          if (now - lastBroadcast >= 350) { lastBroadcast = now; this.broadcastState() }
        }
        await runPipUninstall(python, engine.packageName, controller.signal, onLine, this.t)
        if (this.installCancelled) { this.finishEngineInstall('cancelled', null); return }
        this.log.info(`[voice-plus] Python package uninstalled via pip: ${engine.packageName}`)
        this.installAbort = null
        const previous = this.settings
        const patch = {}
        if (previous.engine === engine.id) patch.engine = 'auto'
        if (this.models.some(item => item.id === previous.modelId && item.engine === engine.id)) patch.modelId = 'auto'
        if (Object.keys(patch).length > 0) {
          const next = mergeSettings(previous, patch)
          this.settings = next
          try { await saveSettings(this.settingsFile, next) } catch (error) { this.log.warn(`[voice-plus] failed to save settings: ${error?.message ?? error}`) }
          this.updateHotkeys()
        }
        this.pythonInfo = null
        this.invalidateLoaded()
        await this.probePython(true)
        this.reapPythonWorkers()
        this.installState = { ...this.installState, active: false, phase: 'done', line: '', error: null, finishedAt: Date.now() }
        this.broadcastState()
        this.scheduleWarmup(60)
      } catch (error) {
        if (this.installAbort === controller) this.installAbort = null
        if (this.installCancelled) { this.finishEngineInstall('cancelled', null); return }
        const message = error?.message ?? String(error)
        this.log.warn(`[voice-plus] engine uninstall failed (${engine.packageName}): ${message}`)
        this.finishEngineInstall('error', message)
      }
    })()
    return this.buildState()
  }

  async deleteModel(modelId) {
    if (!this.ready || !this.settings) throw new HttpError(503, 'NOT_READY', this.t('notReady'))
    const model = this.models.find(item => item.id === modelId)
    if (!model) throw new HttpError(404, 'MODEL_NOT_FOUND', this.t('modelNotFound'))
    const verdict = this.canDeleteModel(model)
    if (!verdict.deletable) throw new HttpError(400, 'MODEL_NOT_DELETABLE', verdict.reason ?? this.t('modelNotDeletable'))
    const target = resolve(model.path)
    const norm = value => {
      const absolute = resolve(String(value))
      return process.platform === 'win32' ? absolute.toLowerCase() : absolute
    }
    const targetNorm = norm(target)
    this.invalidateLoaded()
    for (const [key, worker] of this.pythonWorkers) {
      const workerModel = norm(worker.modelDir)
      if (workerModel === targetNorm || workerModel.startsWith(targetNorm + sep)) {
        worker.stop()
        this.pythonWorkers.delete(key)
      }
    }
    try {
      const info = await lstat(target)
      if (info.isDirectory()) await rm(target, { recursive: true, force: true })
      else await unlink(target)
    } catch (error) {
      if (error?.code === 'ENOENT') throw new HttpError(404, 'MODEL_NOT_FOUND', this.t('modelFileMissing'))
      throw new HttpError(500, 'DELETE_FAILED', this.t('deleteFailed', { message: error?.message ?? error }))
    }
    this.log.info(`[voice-plus] model deleted: ${model.name} (${target})`)
    const previous = this.settings
    const patch = {}
    if (previous.modelId === model.id) patch.modelId = 'auto'
    const rawPath = (previous.modelPath ?? '').trim()
    if (rawPath !== '') {
      const customNorm = norm(rawPath.replace(/^~(?=$|[\\/])/, process.env.USERPROFILE ?? process.env.HOME ?? '~'))
      if (customNorm === targetNorm || customNorm.startsWith(targetNorm + sep)) patch.modelPath = ''
    }
    if (Object.keys(patch).length > 0) {
      const next = mergeSettings(previous, patch)
      this.settings = next
      try { await saveSettings(this.settingsFile, next) } catch (error) { this.log.warn(`[voice-plus] failed to save settings: ${error?.message ?? error}`) }
      this.updateHotkeys()
    }
    await this.refreshCustomModel()
    await this.scanModelsOnly()
    this.refreshFastEngines()
    this.invalidateLoaded()
    this.reapPythonWorkers()
    this.broadcastState()
    this.scheduleWarmup(60)
    return this.buildState()
  }

  // ---------------------------------------------------------------- warmup & loading

  invalidateLoaded() {
    this.sherpa = null
    this.loadedKey = null
    this.status = { loading: false, error: null, errorKey: null, loadMs: null }
  }

  scheduleWarmup(delay = 120) {
    if (!this.ready || this.lifetime.signal.aborted) return
    clearTimeout(this.warmupTimer)
    this.warmupTimer = setTimeout(() => { void this.warmup() }, delay)
    this.warmupTimer.unref?.()
  }

  async ensureSherpaLoaded(model) {
    const key = keyFor(model, this.settings)
    if (this.sherpa && this.sherpa.key === key) { this.loadedKey = key; return this.sherpa }
    this.sherpa = null
    this.loadedKey = null
    this.status = { loading: true, error: null, errorKey: null, loadMs: null }
    this.broadcastState()
    const started = performance.now()
    try {
      const loaded = createSherpaRecognizer(model, this.settings)
      this.sherpa = { key, ...loaded }
      this.loadedKey = key
      this.status = { loading: false, error: null, errorKey: null, loadMs: Math.round(performance.now() - started) }
      this.log.info(`[voice-plus] loaded ${model.name} (${model.kind}) in ${this.status.loadMs}ms`)
      return this.sherpa
    } catch (error) {
      this.status = { loading: false, error: error?.message ?? String(error), errorKey: key, loadMs: null }
      throw error
    } finally {
      this.broadcastState()
    }
  }

  async warmup() {
    if (!this.ready) return this.buildState()
    const model = this.resolveActive()
    if (!model) { this.status.error = null; this.broadcastState(); return this.buildState() }
    if (!this.engineAvailable(model.engine)) {
      this.status = { loading: false, error: this.engineInfo.find(item => item.id === model.engine)?.detail ?? this.t('engineUnavailableGeneric'), errorKey: keyFor(model, this.settings), loadMs: null }
      this.broadcastState()
      return this.buildState()
    }
    if (model.engine === CLOUD_ENGINE_ID) {
      this.status = { loading: false, error: null, errorKey: null, loadMs: null }
      this.broadcastState()
      return this.buildState()
    }
    if (model.engine === 'sherpa-onnx') {
      try { await this.ensureSherpaLoaded(model) } catch { /* status already recorded */ }
    } else {
      this.status = { loading: false, error: null, errorKey: null, loadMs: null }
      this.broadcastState()
      if ((model.engine === 'faster-whisper' || model.engine === 'funasr') && this.pythonInfo?.python && !this.lifetime.signal.aborted) {
        void this.pythonWorkerFor(model.engine, model).catch(error => {
          this.log.warn(`[voice-plus] Python engine prewarm failed (${model.engine}): ${error?.message ?? error}`)
        })
      }
    }
    this.reapPythonWorkers()
    return this.buildState()
  }

  unload() {
    this.invalidateLoaded()
    this.stopPythonWorkers()
    this.broadcastState()
    return this.buildState()
  }

  // ---------------------------------------------------------------- settings

  async updateSettings(patch) {
    const previous = this.settings
    const next = mergeSettings(previous, patch)
    const targetKeys = ['engine', 'modelId', 'modelPath', 'language', 'threads', 'whisperCliPath', 'pythonPath']
    const targetChanged = targetKeys.some(key => JSON.stringify(previous[key]) !== JSON.stringify(next[key]))
    this.settings = next
    try { await saveSettings(this.settingsFile, next) } catch (error) { this.log.warn(`[voice-plus] failed to save settings: ${error?.message ?? error}`) }
    if (previous.modelPath !== next.modelPath) await this.refreshCustomModel()
    if (previous.whisperCliPath !== next.whisperCliPath) {
      this.whisperBinary = findWhisperBinary({ settings: next, pluginRoot: this.pluginRoot, dataDir: this.dataDir })
      this.refreshFastEngines()
    }
    if (previous.pythonPath !== next.pythonPath) { void this.probePython(true) }
    if (JSON.stringify(previous.extraModelDirs) !== JSON.stringify(next.extraModelDirs)) await this.scanModelsOnly()
    if (previous.uiLanguage !== next.uiLanguage) {
      this.refreshFastEngines()
      await this.refreshCustomModel()
    }
    if (next.engine === CLOUD_ENGINE_ID && (!this.cloudInfo || this.cloudInfo.checking === false && previous.engine !== next.engine)) {
      void this.refreshCloudReadiness()
    }
    if (previous.historyEnabled !== next.historyEnabled || previous.historyRetention !== next.historyRetention
      || previous.historyMaxItems !== next.historyMaxItems || previous.historyMaxDays !== next.historyMaxDays) {
      await this.pruneHistory()
    }
    if (targetChanged) {
      this.invalidateLoaded()
      this.reapPythonWorkers()
      if (previous.modelPath !== next.modelPath) this.scheduleWarmup(60)
      else this.scheduleWarmup(120)
    }
    this.updateHotkeys()
    this.broadcastState()
    return this.buildState()
  }

  async rescan() {
    this.whisperBinary = findWhisperBinary({ settings: this.settings, pluginRoot: this.pluginRoot, dataDir: this.dataDir })
    await this.refreshCustomModel()
    await this.scanModelsOnly()
    this.refreshFastEngines()
    await this.probePython(true)
    this.invalidateLoaded()
    this.broadcastState()
    this.scheduleWarmup(60)
    return this.buildState()
  }

  updateHotkeys() {
    if (!this.globalHotkeys) return
    try {
      this.globalHotkeys.update(this.settings?.globalHotkeys ? this.settings.hotkeys : {})
    } catch (error) {
      this.log.warn(`[voice-plus] hotkey update failed: ${error?.message ?? error}`)
    }
  }

  // ---------------------------------------------------------------- transcription

  async writeTempWav(wavBytes) {
    await mkdir(this.tmpDir, { recursive: true })
    const file = join(this.tmpDir, `vp-${randomBytes(8).toString('hex')}.wav`)
    await writeFile(file, wavBytes)
    return file
  }

  hotwordPrompt(separator = ', ') {
    const list = Array.isArray(this.settings?.vocabulary) ? this.settings.vocabulary : []
    const terms = list.map(item => String(item).trim()).filter(Boolean).slice(0, 60)
    if (terms.length === 0) return ''
    const prompt = terms.join(separator)
    return prompt.length > 400 ? prompt.slice(0, 400) : prompt
  }

  /* ------------------------------------------------------------ persistent Python engines */

  pythonWorkerKey(engineId, model, python) {
    const workerEngine = engineId === 'faster-whisper' ? 'faster_whisper' : engineId
    const threads = resolveThreads(this.settings?.threads)
    return `${workerEngine}|${model.path}|${threads}|${python}`
  }

  async pythonWorkerFor(engineId, model) {
    let python = this.pythonInfo?.python ?? null
    if (!python) {
      try { python = await findPython(this.settings?.pythonPath) } catch { python = null }
    }
    if (!python) throw new Error(this.t('enginePythonNotFound'))
    const key = this.pythonWorkerKey(engineId, model, python)
    const existing = this.pythonWorkers.get(key)
    if (existing?.alive) return existing
    const pending = this.pythonWorkerStarts.get(key)
    if (pending) return await pending
    if (existing) {
      existing.stop()
      this.pythonWorkers.delete(key)
    }
    const workerEngine = engineId === 'faster-whisper' ? 'faster_whisper' : engineId
    const worker = new PythonEngineWorker({
      python, engine: workerEngine, modelDir: model.path,
      threads: resolveThreads(this.settings?.threads), log: this.log,
    })
    const startPromise = (async () => {
      const startedAt = Date.now()
      try {
        await worker.start()
        if (this.lifetime.signal.aborted) {
          worker.stop()
          throw new Error('cancelled')
        }
        this.pythonWorkers.set(key, worker)
        this.log.info(`[voice-plus] Python worker ready (${workerEngine}${worker.loadSeconds != null ? `, load ${worker.loadSeconds}s` : ''}, total ${Date.now() - startedAt}ms)`)
        for (const [otherKey, other] of this.pythonWorkers) {
          if (otherKey !== key && !other.busy) {
            other.stop()
            this.pythonWorkers.delete(otherKey)
          }
        }
        return worker
      } catch (error) {
        worker.stop()
        throw error
      } finally {
        this.pythonWorkerStarts.delete(key)
      }
    })()
    this.pythonWorkerStarts.set(key, startPromise)
    return await startPromise
  }

  reapPythonWorkers() {
    const active = this.resolveActive()
    const python = this.pythonInfo?.python ?? null
    let keepKey = null
    if (active && python && (active.engine === 'faster-whisper' || active.engine === 'funasr')) {
      keepKey = this.pythonWorkerKey(active.engine, active, python)
    }
    for (const [key, worker] of this.pythonWorkers) {
      if (key === keepKey) continue
      if (worker.busy) continue
      worker.stop()
      this.pythonWorkers.delete(key)
    }
  }

  stopPythonWorkers() {
    for (const worker of this.pythonWorkers.values()) {
      try { worker.stop() } catch { /* ignore */ }
    }
    this.pythonWorkers.clear()
  }

  cloudHttpError(error) {
    const category = error?.category || 'service-error'
    const status = category === 'rate-limited' ? 429
      : category === 'timeout' ? 504
        : category === 'invalid-audio' ? 400
          : 503
    let message
    switch (category) {
      case 'sign-in-required': message = this.t('cloudSignInRequired'); break
      case 'api-key-invalid': message = this.t('cloudApiKeyInvalid'); break
      case 'credentials-rejected':
        message = error.kind === 'api-key'
          ? this.t('cloudApiKeyInvalid')
          : this.t('cloudCredentialsRejected', { detail: error.detail || '' })
        break
      case 'revoked': message = this.t('cloudRevoked'); break
      case 'quota-exceeded': message = this.t('cloudQuota'); break
      case 'rate-limited': message = this.t('cloudRateLimited'); break
      case 'timeout': message = this.t('cloudTimeout'); break
      case 'service-unavailable': message = this.t('cloudUnavailable'); break
      case 'invalid-audio': message = this.t('cloudInvalidAudio', { message: error.detail || error.message || '' }); break
      case 'no-auth': message = this.t('cloudNoAuth'); break
      default: message = this.t('cloudServiceError', { detail: error?.detail || error?.message || String(error) })
    }
    return new HttpError(status, 'CLOUD_ASR_ERROR', message)
  }

  async executeModel(model, wav, wavBytes, language, partial, signal) {
    const started = performance.now()
    let result
    switch (model.engine) {
      case CLOUD_ENGINE_ID: {
        try {
          result = await transcribeCloud({ ctx: this.ctx, wavBytes, durationSeconds: wav.audioSeconds, signal })
        } catch (error) {
          if (error instanceof CloudAsrError) {
            if (error.category === 'cancelled') throw new HttpError(499, 'CANCELLED', this.t('cancelled'))
            throw this.cloudHttpError(error)
          }
          throw error
        }
        break
      }
      case 'sherpa-onnx': {
        let loaded
        try { loaded = await this.ensureSherpaLoaded(model) } catch (error) {
          throw new HttpError(503, 'ENGINE_UNAVAILABLE', this.t('modelLoadFailed', { message: error?.message ?? error }))
        }
        result = transcribeSherpa(loaded, wav.samples, language)
        break
      }
      case 'whisper-cpp': {
        const binary = findWhisperBinary({ settings: this.settings, pluginRoot: this.pluginRoot, dataDir: this.dataDir })
        if (!binary) throw new HttpError(503, 'ENGINE_UNAVAILABLE', this.t('whisperCliMissing'))
        const file = await this.writeTempWav(wavBytes)
        try {
          result = await transcribeWhisper({ binary, modelPath: model.path, wavPath: file, language, settings: this.settings, signal, prompt: this.hotwordPrompt() })
        } finally { await unlink(file).catch(() => undefined) }
        break
      }
      case 'faster-whisper': {
        const py = this.pythonInfo
        if (!py?.python || !py.fasterWhisper?.ok) throw new HttpError(503, 'ENGINE_UNAVAILABLE', this.t('fasterWhisperUnavailable'))
        const file = await this.writeTempWav(wavBytes)
        try {
          const worker = await this.pythonWorkerFor('faster-whisper', model)
          const response = await requestPythonWorker(worker, {
            wavPath: file,
            language: language && language !== 'auto' ? language : 'auto',
            hotwords: this.hotwordPrompt(),
          }, signal)
          result = { text: typeof response.text === 'string' ? response.text : '', inferenceSeconds: response.inferenceSeconds }
        } finally { await unlink(file).catch(() => undefined) }
        break
      }
      case 'funasr': {
        const py = this.pythonInfo
        if (!py?.python || !py.funasr?.ok) throw new HttpError(503, 'ENGINE_UNAVAILABLE', this.t('funasrUnavailable'))
        const file = await this.writeTempWav(wavBytes)
        try {
          const worker = await this.pythonWorkerFor('funasr', model)
          const response = await requestPythonWorker(worker, {
            wavPath: file,
            language: language && language !== 'auto' ? language : 'auto',
            hotwords: this.hotwordPrompt(' '),
          }, signal)
          result = { text: typeof response.text === 'string' ? response.text : '', inferenceSeconds: response.inferenceSeconds }
        } finally { await unlink(file).catch(() => undefined) }
        break
      }
      default:
        throw new HttpError(500, 'ENGINE_UNKNOWN', this.t('unknownEngine', { engine: model.engine }))
    }
    let rawText = typeof result.text === 'string' ? result.text : ''
    let filtered = null
    if ((model.engine === 'whisper-cpp' || model.engine === 'faster-whisper' || model.engine === 'funasr') && looksLikeRepetition(rawText)) {
      this.log.warn(`[voice-plus] discarded repetitive transcript (${model.engine}): ${rawText.slice(0, 80)}`)
      rawText = ''
      filtered = 'repetition'
    }
    const text = postProcess(rawText, this.settings)
    return {
      ok: true, text, rawText, partial, ...(filtered ? { filtered } : {}),
      engine: model.engine, model: { id: model.id, name: model.name, kind: model.kind, format: model.format },
      language, audioSeconds: wav.audioSeconds,
      inferenceSeconds: Number.isFinite(result.inferenceSeconds) ? result.inferenceSeconds : (performance.now() - started) / 1000,
    }
  }

  async transcribe(wavBytes, { language, partial = false, signal } = {}) {
    let wav
    try { wav = parseWav(wavBytes, { maxSeconds: 180 }) } catch (error) { throw new HttpError(400, 'INVALID_AUDIO', error?.message ?? String(error)) }
    const model = this.resolveActive()
    if (!model) throw new HttpError(409, 'NO_MODEL', this.noModelMessage())
    if (!this.engineAvailable(model.engine)) {
      const info = this.engineInfo.find(item => item.id === model.engine)
      throw new HttpError(503, 'ENGINE_UNAVAILABLE', this.t('engineUnavailableDetail', { name: info?.name ?? model.engine, detail: info?.detail ?? '' }))
    }
    const lang = typeof language === 'string' && language.trim() !== '' ? language.trim() : (this.settings.language || 'auto')
    const combined = signal ? AbortSignal.any([signal, this.lifetime.signal]) : this.lifetime.signal
    if (combined.aborted) throw new HttpError(499, 'CANCELLED', this.t('cancelled'))
    if (!hasUsableSpeech(wav.samples, wav.sampleRate, { minDurationMs: partial ? 320 : 280, minActiveMs: partial ? 160 : 180 })) {
      return {
        ok: true, text: '', rawText: '', partial, filtered: 'no-speech',
        engine: model.engine, model: { id: model.id, name: model.name, kind: model.kind, format: model.format },
        language: lang, audioSeconds: wav.audioSeconds, inferenceSeconds: 0,
      }
    }
    if (partial && model.engine === CLOUD_ENGINE_ID) {
      return {
        ok: true, text: '', rawText: '', partial: true, filtered: 'preview-disabled',
        engine: model.engine, model: { id: model.id, name: model.name, kind: model.kind, format: model.format },
        language: lang, audioSeconds: wav.audioSeconds, inferenceSeconds: 0,
      }
    }

    if (partial) {
      if (this.finalActive > 0 || this.pendingFinals > 0 || this.partialActive) throw new HttpError(429, 'BUSY', this.t('busy'))
      this.partialActive = true
      try {
        return await this.executeModel(model, wav, wavBytes, lang, true, combined)
      } catch (error) {
        throw this.mapError(error, model)
      } finally {
        this.partialActive = false
      }
    }

    this.pendingFinals++
    this.broadcastState()
    const run = this.finalChain.then(async () => {
      if (combined.aborted) throw new HttpError(499, 'CANCELLED', this.t('cancelled'))
      this.finalActive++
      try {
        return await this.executeModel(model, wav, wavBytes, lang, false, combined)
      } catch (error) {
        throw this.mapError(error, model)
      } finally {
        this.finalActive--
      }
    })
    this.finalChain = run.then(() => undefined, () => undefined)
    try {
      return await run
    } finally {
      this.pendingFinals--
      this.broadcastState()
    }
  }

  mapError(error, model) {
    if (error instanceof HttpError) return error
    if (error?.name === 'AbortError' || /cancelled|aborted/i.test(error?.message ?? '') || this.lifetime.signal.aborted) {
      return new HttpError(499, 'CANCELLED', this.t('cancelled'))
    }
    const message = error?.message ?? String(error)
    if (model.engine === 'sherpa-onnx') {
      this.status = { loading: false, error: message, errorKey: keyFor(model, this.settings), loadMs: null }
      this.broadcastState()
    }
    return new HttpError(500, 'INFERENCE_FAILED', message)
  }

  // ---------------------------------------------------------------- SSE

  broadcast(event, data) {
    const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
    for (const res of this.sseClients) {
      try { res.write(payload) } catch { this.sseClients.delete(res) }
    }
  }

  broadcastState() {
    if (this.sseClients.size === 0) return
    try { this.broadcast('state', this.buildState()) } catch { /* ignore */ }
  }

  handleEvents(req, res) {
    res.writeHead(200, {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      connection: 'keep-alive',
      'x-accel-buffering': 'no',
      'x-content-type-options': 'nosniff',
    })
    res.write('retry: 1500\n\n')
    res.write(`event: state\ndata: ${JSON.stringify(this.buildState())}\n\n`)
    this.sseClients.add(res)
    const cleanup = () => { this.sseClients.delete(res); try { res.end() } catch { /* ignore */ } }
    res.on('close', cleanup)
    res.on('error', cleanup)
    req.on('aborted', cleanup)
  }

  // ---------------------------------------------------------------- HTTP

  async handle(req, res) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1')
    const sub = url.pathname.startsWith(ROUTE_PREFIX) ? url.pathname.slice(ROUTE_PREFIX.length) || '/' : url.pathname
    const method = (req.method ?? 'GET').toUpperCase()
    try {
      if (sub === '/events' && method === 'GET') { this.handleEvents(req, res); return }
      if (sub === '/state' && method === 'GET') { sendJson(res, 200, this.buildState()); return }
      if (method !== 'POST') throw new HttpError(405, 'METHOD_NOT_ALLOWED', `Unsupported method ${method} for ${sub}`)

      if (sub === '/settings') {
        const patch = await readJson(req)
        const state = await this.updateSettings(patch)
        sendJson(res, 200, state)
        return
      }
      if (sub === '/scan') {
        const state = await this.rescan()
        sendJson(res, 200, state)
        return
      }
      if (sub === '/warmup') {
        const state = await this.warmup()
        sendJson(res, 200, state)
        return
      }
      if (sub === '/unload') {
        sendJson(res, 200, this.unload())
        return
      }
      if (sub === '/download') {
        const body = await readJson(req)
        const state = this.startDownload(typeof body.id === 'string' ? body.id : '')
        sendJson(res, 200, state)
        return
      }
      if (sub === '/download/inspect') {
        const body = await readJson(req)
        try {
          const result = await inspectRepo({
            input: typeof body.repo === 'string' ? body.repo : '',
            source: this.settings?.downloadSource ?? 'hf-mirror',
            t: this.t,
          })
          sendJson(res, 200, result)
        } catch (error) {
          throw new HttpError(400, 'INSPECT_FAILED', error?.message ?? String(error))
        }
        return
      }
      if (sub === '/download/custom') {
        const body = await readJson(req)
        sendJson(res, 200, this.startCustomDownload(body))
        return
      }
      if (sub === '/download/cancel') {
        sendJson(res, 200, this.cancelDownload())
        return
      }
      if (sub === '/engines/install') {
        const body = await readJson(req)
        const state = await this.startEngineInstall(typeof body.engine === 'string' ? body.engine : '')
        sendJson(res, 200, state)
        return
      }
      if (sub === '/engines/install/cancel') {
        sendJson(res, 200, this.cancelEngineInstall())
        return
      }
      if (sub === '/engines/uninstall') {
        const body = await readJson(req)
        const state = await this.startEngineUninstall(typeof body.engine === 'string' ? body.engine : '')
        sendJson(res, 200, state)
        return
      }
      if (sub === '/models/delete') {
        const body = await readJson(req)
        const state = await this.deleteModel(typeof body.id === 'string' ? body.id : '')
        sendJson(res, 200, state)
        return
      }
      if (sub === '/history') {
        const body = await readJson(req)
        const action = typeof body.action === 'string' ? body.action : ''
        let state
        if (action === 'add') state = await this.addHistory(body.entry)
        else if (action === 'update') state = await this.updateHistory(body)
        else if (action === 'delete') state = await this.deleteHistory(body.id)
        else if (action === 'clear') state = await this.clearHistory()
        else throw new HttpError(400, 'UNKNOWN_ACTION', this.t('unknownHistoryAction', { action }))
        sendJson(res, 200, state)
        return
      }
      if (sub === '/open-folder') {
        await mkdir(this.modelsDir, { recursive: true })
        const command = process.platform === 'win32' ? 'explorer.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open'
        try {
          const child = spawn(command, [this.modelsDir], { detached: true, stdio: 'ignore', windowsHide: false })
          child.on('error', () => undefined)
          child.unref()
        } catch { /* opening the folder is best-effort */ }
        sendJson(res, 200, { ok: true, path: this.modelsDir })
        return
      }
      if (sub === '/transcribe') {
        const controller = new AbortController()
        res.on('close', () => { if (!res.writableEnded) controller.abort() })
        const raw = await readBody(req, MAX_AUDIO_BYTES)
        const headerLang = typeof req.headers['x-voice-plus-language'] === 'string' ? decodeURIComponent(req.headers['x-voice-plus-language']) : undefined
        const partial = req.headers['x-voice-plus-partial'] === '1'
        const result = await this.transcribe(raw, { language: headerLang, partial, signal: controller.signal })
        sendJson(res, 200, result)
        return
      }
      throw new HttpError(404, 'NOT_FOUND', `Unknown Voice Plus endpoint: ${sub}`)
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500
      const code = error instanceof HttpError ? error.code : 'INTERNAL_ERROR'
      const message = error?.message ?? String(error)
      if (status >= 500 || error instanceof HttpError === false) this.log.warn(`[voice-plus] ${method} ${sub} failed: ${message}`)
      sendJson(res, status, { ok: false, error: code, message })
    }
  }
}

export function apply(ctx, config) {
  const logger = {
    info: message => { try { if (ctx.logger?.info) ctx.logger.info(message); else console.log(message) } catch { /* ignore */ } },
    warn: message => { try { if (ctx.logger?.warn) ctx.logger.warn(message); else console.warn(message) } catch { /* ignore */ } },
    error: message => { try { if (ctx.logger?.error) ctx.logger.error(message); else console.error(message) } catch { /* ignore */ } },
  }
  if (!ctx.webServer || typeof ctx.webServer.register !== 'function') {
    logger.warn('[voice-plus] webServer service is unavailable; voice routes are disabled')
    return
  }
  const service = new VoicePlusService(ctx, config, logger)
  const refreshCloud = () => { void service.refreshCloudReadiness() }
  try {
    ctx.on?.('credentials/record-updated', refreshCloud)
    ctx.on?.('credentials/reference-updated', refreshCloud)
    ctx.on?.('internal/service', name => { if (name === 'deepseekAccount' || name === 'deepseekAuth') refreshCloud() })
  } catch { /* credential events are optional */ }
  ctx.effect(() => {
    const offRoute = ctx.webServer.register({
      kind: 'prefix',
      path: ROUTE_PREFIX,
      auth: 'required',
      handler: (req, res) => { void service.handle(req, res).catch(error => { logger.warn(`[voice-plus] unhandled handler error: ${error?.message ?? error}`); sendJson(res, 500, { ok: false, error: 'INTERNAL_ERROR', message: 'Internal error' }) }) },
    })
    void service.init()
    return async () => {
      offRoute()
      await service.dispose()
    }
  })
}

export default { name, inject, apply }
