/** Sherpa-ONNX offline recognition: SenseVoice, Whisper-ONNX, Paraformer, transducer and more. */
import { cpus } from 'node:os'
import { loadRuntimeModule } from './runtime.js'

let cached

export function loadSherpa() {
  if (cached) return cached
  try {
    const sherpa = loadRuntimeModule('sherpa-onnx-node')
    cached = { available: true, sherpa, version: String(sherpa.version ?? ''), error: null }
  } catch (error) {
    cached = { available: false, sherpa: null, version: '', error: error?.message ?? String(error) }
  }
  return cached
}

export function resolveThreads(configured) {
  if (Number.isFinite(configured) && configured > 0) return Math.min(64, Math.round(configured))
  const cores = typeof cpus().length === 'number' ? cpus().length : 4
  return Math.max(1, Math.min(4, Math.max(1, cores - 1)))
}

const SENSEVOICE_LANGUAGES = new Set(['auto', 'zh', 'en', 'ja', 'ko', 'yue'])

function applyLanguage(config, kind, language) {
  if (kind === 'sensevoice') {
    config.modelConfig.senseVoice.language = SENSEVOICE_LANGUAGES.has(language) ? language : 'auto'
  } else if (kind === 'whisper-onnx') {
    config.modelConfig.whisper.language = language && language !== 'auto' ? language : ''
    config.modelConfig.whisper.task = 'transcribe'
  }
}

function configFor(kind, model, threads) {
  const { files } = model
  const modelConfig = { tokens: model.tokens, numThreads: threads, provider: 'cpu', debug: 0 }
  switch (kind) {
    case 'sensevoice':
      modelConfig.senseVoice = { model: files.model, language: 'auto', useInverseTextNormalization: 1 }
      break
    case 'whisper-onnx':
      modelConfig.whisper = { encoder: files.encoder, decoder: files.decoder, language: '', task: 'transcribe', tailPaddings: -1 }
      break
    case 'paraformer':
      modelConfig.paraformer = { model: files.model }
      break
    case 'transducer':
      modelConfig.transducer = { encoder: files.encoder, decoder: files.decoder, joiner: files.joiner }
      break
    case 'zipformer-ctc':
      modelConfig.zipformerCtc = { model: files.model }
      break
    case 'nemo-ctc':
      modelConfig.nemoCtc = { model: files.model }
      break
    case 'firered':
      modelConfig.fireRedAsr = { encoder: files.encoder, decoder: files.decoder }
      break
    case 'canary':
      modelConfig.canary = { encoder: files.encoder, decoder: files.decoder }
      break
    case 'moonshine':
      modelConfig.moonshine = {
        preprocessor: files.preprocessor, encoder: files.encoder,
        uncachedDecoder: files.uncachedDecoder, cachedDecoder: files.cachedDecoder,
      }
      break
    case 'dolphin':
      modelConfig.dolphin = { model: files.model }
      break
    case 'tdnn':
      modelConfig.tdnn = { model: files.model }
      break
    default:
      throw new Error(`Unsupported Sherpa-ONNX model kind: ${kind}`)
  }
  return { featConfig: { sampleRate: 16000, featureDim: 80 }, modelConfig }
}

const AUTO_KINDS = ['sensevoice', 'paraformer', 'zipformer-ctc', 'nemo-ctc']

/**
 * Construct one native recognizer for a model descriptor.
 * @param {object} model
 * @param {{ threads?: number }} settings
 * @returns {{ recognizer: object, config: object, kind: string, languageAware: boolean, model: object, threads: number }}
 */
export function createSherpaRecognizer(model, settings) {
  const loaded = loadSherpa()
  if (!loaded.available) throw new Error(`Sherpa-ONNX is unavailable: ${loaded.error}`)
  const threads = resolveThreads(settings?.threads)
  const kinds = model.kind === 'onnx-auto' ? AUTO_KINDS : [model.kind]
  let lastError
  for (const kind of kinds) {
    try {
      const config = configFor(kind, model, threads)
      const recognizer = new loaded.sherpa.OfflineRecognizer(config)
      return { recognizer, config, kind, languageAware: kind === 'sensevoice' || kind === 'whisper-onnx', model, threads }
    } catch (error) {
      lastError = error
    }
  }
  throw new Error(`Failed to load Sherpa-ONNX model ${model.path}: ${lastError?.message ?? lastError}`)
}

/**
 * Decode 16 kHz mono samples with a prepared recognizer.
 * @param {ReturnType<typeof createSherpaRecognizer>} loaded
 * @param {Float32Array} samples
 * @param {string} language
 * @returns {{ text: string, inferenceSeconds: number }}
 */
export function transcribeSherpa(loaded, samples, language) {
  const started = performance.now()
  if (loaded.languageAware) {
    applyLanguage(loaded.config, loaded.kind, language)
    loaded.recognizer.setConfig(loaded.config)
  }
  const stream = loaded.recognizer.createStream()
  stream.acceptWaveform({ sampleRate: 16000, samples })
  loaded.recognizer.decode(stream)
  const result = loaded.recognizer.getResult(stream)
  return { text: typeof result?.text === 'string' ? result.text.trim() : '', inferenceSeconds: (performance.now() - started) / 1000 }
}
