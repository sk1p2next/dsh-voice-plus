/** Discover local speech models and classify their on-disk format. */
import { createHash } from 'node:crypto'
import { open, readdir, stat } from 'node:fs/promises'
import { basename, dirname, extname, join, resolve } from 'node:path'

const GGML_EXTENSIONS = new Set(['.bin', '.gguf', '.ggml'])

export const FORMAT_LABELS = {
  onnx: 'ONNX',
  ggml: 'GGML',
  gguf: 'GGUF',
  ctranslate2: 'CTranslate2',
  pytorch: 'PyTorch',
}

export const ENGINE_LABELS = {
  'sherpa-onnx': 'Sherpa-ONNX',
  'whisper-cpp': 'whisper.cpp',
  'faster-whisper': 'faster-whisper',
  funasr: 'FunASR',
}

function modelId(target) {
  return createHash('sha1').update(target.toLowerCase()).digest('hex').slice(0, 10)
}

function isTokenFile(lower) {
  return lower === 'tokens' || lower === 'tokens.txt' || lower.endsWith('-tokens.txt') || lower.endsWith('_tokens.txt') || /^tokens.*\.txt$/.test(lower)
}

function preferInt8(files) {
  return [...files].sort((a, b) => {
    const score = name => (/int8/.test(name) ? 0 : /q8/.test(name) ? 1 : /fp16/.test(name) ? 2 : 3)
    return score(a.lower) - score(b.lower) || a.name.length - b.name.length
  })
}

function makeDescriptor(fields) {
  return { id: modelId(fields.path), ...fields }
}

async function listDirectory(dir) {
  let entries
  try {
    entries = await readdir(dir, { withFileTypes: true })
  } catch {
    return null
  }
  const files = []
  const dirs = []
  for (const entry of entries) {
    if (entry.isDirectory()) dirs.push(entry.name)
    else if (entry.isFile()) {
      const full = join(dir, entry.name)
      let size = 0
      try { size = (await stat(full)).size } catch { /* ignore unreadable entries */ }
      files.push({ name: entry.name, lower: entry.name.toLowerCase(), path: full, size })
    }
  }
  return { files, dirs }
}

async function readMagic(file) {
  let handle
  try {
    handle = await open(file, 'r')
    const buf = Buffer.alloc(4)
    const { bytesRead } = await handle.read(buf, 0, 4, 0)
    return bytesRead === 4 ? buf.toString('ascii', 0, 4) : ''
  } catch {
    return ''
  } finally {
    try { await handle?.close() } catch { /* ignore */ }
  }
}

function classifyOnnx(dir, listing) {
  const { files } = listing
  const onnx = files.filter(f => f.lower.endsWith('.onnx'))
  if (onnx.length === 0) return null
  const tokenFile = files.find(f => isTokenFile(f.lower))
  if (!tokenFile) return null
  const sorted = preferInt8(onnx)
  const pick = regex => sorted.find(f => regex.test(f.lower))
  const dirHint = `${basename(dir)}/${files.map(f => f.lower).join('/')}`.toLowerCase()
  const base = {
    engine: 'sherpa-onnx',
    format: 'onnx',
    path: dir,
    tokens: tokenFile.path,
    sizeBytes: onnx.reduce((sum, f) => sum + f.size, 0),
  }

  const encoder = pick(/encoder/)
  const decoder = pick(/decoder/)
  const joiner = pick(/joiner/)
  const preprocess = pick(/preprocess/)
  const uncachedDecoder = sorted.find(f => /uncached/.test(f.lower) && /decode/.test(f.lower))
  const cachedDecoder = sorted.find(f => /cached/.test(f.lower) && !/uncached/.test(f.lower) && /decode/.test(f.lower))

  if (preprocess && encoder && uncachedDecoder && cachedDecoder) {
    return makeDescriptor({
      ...base, kind: 'moonshine', name: basename(dir),
      files: { preprocessor: preprocess.path, encoder: encoder.path, uncachedDecoder: uncachedDecoder.path, cachedDecoder: cachedDecoder.path },
    })
  }
  if (encoder && decoder && joiner) {
    return makeDescriptor({
      ...base, kind: 'transducer', name: basename(dir),
      files: { encoder: encoder.path, decoder: decoder.path, joiner: joiner.path },
    })
  }
  if (encoder && decoder) {
    let kind = 'whisper-onnx'
    if (/fire[_-]?red|firered/.test(dirHint)) kind = 'firered'
    else if (/canary/.test(dirHint)) kind = 'canary'
    else if (/whisper/.test(dirHint)) kind = 'whisper-onnx'
    if (kind === 'firered') {
      return makeDescriptor({ ...base, kind, name: basename(dir), files: { encoder: encoder.path, decoder: decoder.path } })
    }
    if (kind === 'canary') {
      return makeDescriptor({ ...base, kind, name: basename(dir), files: { encoder: encoder.path, decoder: decoder.path } })
    }
    return makeDescriptor({ ...base, kind: 'whisper-onnx', name: basename(dir), files: { encoder: encoder.path, decoder: decoder.path } })
  }

  const single = pick(/model/) ?? sorted[0]
  let kind = 'onnx-auto'
  if (/sensevoice|sense_voice/.test(dirHint)) kind = 'sensevoice'
  else if (/paraformer/.test(dirHint)) kind = 'paraformer'
  else if (/nemo/.test(dirHint)) kind = 'nemo-ctc'
  else if (/zipformer|ctc/.test(dirHint)) kind = 'zipformer-ctc'
  else if (/dolphin/.test(dirHint)) kind = 'dolphin'
  else if (/tdnn/.test(dirHint)) kind = 'tdnn'
  return makeDescriptor({ ...base, kind, name: basename(dir), files: { model: single.path } })
}

async function classifyDirectory(dir, listing) {
  const { files } = listing
  const lowerNames = new Set(files.map(f => f.lower))

  const onnx = classifyOnnx(dir, listing)
  if (onnx) return onnx

  if (lowerNames.has('model.bin') && lowerNames.has('config.json')
    && (lowerNames.has('tokenizer.json') || lowerNames.has('vocabulary.txt') || lowerNames.has('vocabulary.json'))) {
    return makeDescriptor({
      engine: 'faster-whisper', kind: 'ctranslate2', format: 'ctranslate2', path: dir, name: basename(dir),
      sizeBytes: files.find(f => f.lower === 'model.bin').size,
    })
  }

  if (lowerNames.has('model.pt') && (lowerNames.has('config.yaml') || lowerNames.has('configuration.json') || lowerNames.has('configuration.yaml'))) {
    return makeDescriptor({
      engine: 'funasr', kind: 'pytorch', format: 'pytorch', path: dir, name: basename(dir),
      sizeBytes: files.find(f => f.lower === 'model.pt').size,
    })
  }
  return null
}

async function classifyGgmlFile(file, size) {
  if (!GGML_EXTENSIONS.has(extname(file).toLowerCase())) return null
  if (size < 4 * 1024 * 1024) return null
  const magic = (await readMagic(file)).toLowerCase()
  if (!magic.startsWith('gg') && !magic.startsWith('lmgg') && !magic.startsWith('fugg')) return null
  const format = extname(file).toLowerCase() === '.gguf' ? 'gguf' : 'ggml'
  return makeDescriptor({
    engine: 'whisper-cpp', kind: 'ggml', format, path: file, name: basename(file), sizeBytes: size,
  })
}

async function classifyListing(dir, listing) {
  const dirModel = await classifyDirectory(dir, listing)
  if (dirModel) return { dirModel, fileModels: [] }
  const fileModels = []
  for (const file of listing.files) {
    const candidate = await classifyGgmlFile(file.path, file.size)
    if (candidate) fileModels.push(candidate)
  }
  return { dirModel: null, fileModels }
}

/**
 * Recursively scan model roots for supported local model formats.
 * @param {{ roots: string[], maxDepth?: number }} options
 * @returns {Promise<object[]>}
 */
export async function scanModels(options) {
  const roots = [...new Set((options.roots ?? []).filter(Boolean).map(root => resolve(root)))]
  const maxDepth = options.maxDepth ?? 4
  const found = new Map()
  let visited = 0
  const limit = 3000

  const walk = async (dir, depth) => {
    if (visited >= limit) return
    const key = dir.toLowerCase()
    if (found.has(key)) return
    visited++
    const listing = await listDirectory(dir)
    if (!listing) return
    if (listing.files.length > 600) return
    const { dirModel, fileModels } = await classifyListing(dir, listing)
    for (const model of fileModels) {
      if (!found.has(model.path.toLowerCase())) found.set(model.path.toLowerCase(), model)
    }
    if (dirModel) {
      found.set(dirModel.path.toLowerCase(), dirModel)
      return
    }
    if (depth >= maxDepth) return
    for (const child of listing.dirs) {
      if (child.startsWith('.') || child === 'node_modules' || child === '__pycache__') continue
      await walk(join(dir, child), depth + 1)
    }
  }

  for (const root of roots) await walk(root, 0)
  return sortModels([...found.values()])
}

const KIND_ORDER = ['sensevoice', 'whisper-onnx', 'paraformer', 'transducer', 'onnx-auto', 'moonshine', 'zipformer-ctc', 'nemo-ctc', 'firered', 'canary', 'dolphin', 'tdnn', 'ggml', 'ctranslate2', 'pytorch']
const ENGINE_ORDER = ['sherpa-onnx', 'whisper-cpp', 'faster-whisper', 'funasr']

export function sortModels(models) {
  return [...models].sort((a, b) => {
    const engine = (ENGINE_ORDER.indexOf(a.engine) + 1 || 99) - (ENGINE_ORDER.indexOf(b.engine) + 1 || 99)
    if (engine !== 0) return engine
    const kind = (KIND_ORDER.indexOf(a.kind) + 1 || 99) - (KIND_ORDER.indexOf(b.kind) + 1 || 99)
    if (kind !== 0) return kind
    return a.name.localeCompare(b.name)
  })
}

/**
 * Detect a model from an explicit file or directory path chosen by the user.
 * @param {string} target
 * @returns {Promise<object | null>}
 */
export async function detectModelAt(target) {
  if (typeof target !== 'string' || target.trim() === '') return null
  const full = resolve(target.trim().replace(/^~(?=$|[\\/])/, process.env.USERPROFILE ?? process.env.HOME ?? '~'))
  let info
  try { info = await stat(full) } catch { return null }
  if (info.isFile()) {
    const lower = basename(full).toLowerCase()
    if (GGML_EXTENSIONS.has(extname(lower))) {
      const model = await classifyGgmlFile(full, info.size)
      if (model) return model
    }
    if (lower.endsWith('.onnx')) {
      const dir = dirname(full)
      const listing = await listDirectory(dir)
      if (listing) {
        const onnx = classifyOnnx(dir, listing)
        if (onnx) return onnx
      }
    }
    return null
  }
  if (info.isDirectory()) {
    const listing = await listDirectory(full)
    if (!listing) return null
    const direct = await classifyDirectory(full, listing)
    if (direct) return direct
    for (const file of listing.files) {
      const candidate = await classifyGgmlFile(file.path, file.size)
      if (candidate) return candidate
    }
    // A user-chosen parent folder: look one or two levels down for the first model.
    const nested = await scanModels({ roots: [full], maxDepth: 2 })
    return nested[0] ?? null
  }
  return null
}

/**
 * Rough quality tier used for recommendation badges and auto-selection guardrails.
 * @param {object} model
 * @returns {'high' | 'medium' | 'low'}
 */
export function modelQualityTier(model) {
  const name = String(model?.name ?? '').toLowerCase()
  if (model?.engine === 'whisper-cpp') {
    if (/tiny/.test(name)) return 'low'
    if (/base|small/.test(name)) return 'medium'
    if (/medium|large/.test(name)) return 'high'
    return 'medium'
  }
  if (model?.engine === 'faster-whisper') {
    if (/tiny/.test(name)) return 'low'
    if (/base|small/.test(name)) return 'medium'
    return 'high'
  }
  if (model?.kind === 'sensevoice') return 'high'
  return 'high'
}

/** Friendly one-line label used by the settings UI. */
export function modelLabel(model) {
  const format = FORMAT_LABELS[model.format] ?? model.format
  const engine = ENGINE_LABELS[model.engine] ?? model.engine
  const size = model.sizeBytes > 0 ? ` · ${formatBytes(model.sizeBytes)}` : ''
  return `${model.name} · ${engine} · ${format}${size}`
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MB`
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`
}
