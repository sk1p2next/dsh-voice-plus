/** Preset model catalog and streaming downloader for Hugging Face / hf-mirror.com. */
import { createWriteStream } from 'node:fs'
import { mkdir, rename, rm, stat } from 'node:fs/promises'
import { dirname, isAbsolute, join, relative } from 'node:path'
import { once } from 'node:events'
import { translate } from './i18n.js'

const defaultT = (key, vars) => translate('zh', key, vars)

export const DOWNLOAD_SOURCES = {
  'hf-mirror': {
    id: 'hf-mirror',
    labels: {
      zh: '国内镜像 hf-mirror.com',
      en: 'hf-mirror.com (China mirror)',
      ja: '中国ミラー hf-mirror.com',
      ko: '중국 미러 hf-mirror.com',
    },
    base: 'https://hf-mirror.com',
  },
  huggingface: {
    id: 'huggingface',
    labels: {
      zh: 'Hugging Face 官方 huggingface.co',
      en: 'Hugging Face official (huggingface.co)',
      ja: 'Hugging Face 公式 huggingface.co',
      ko: 'Hugging Face 공식 huggingface.co',
    },
    base: 'https://huggingface.co',
  },
}

export const DOWNLOAD_PRESETS = [
  {
    id: 'sensevoice-small',
    names: {
      zh: 'SenseVoice Small（ONNX int8）',
      en: 'SenseVoice Small (ONNX int8)',
      ja: 'SenseVoice Small（ONNX int8）',
      ko: 'SenseVoice Small (ONNX int8)',
    },
    descriptions: {
      zh: '多语种语音识别，支持中/英/日/韩/粤，速度快并自带标点，推荐首选。',
      en: 'Multilingual ASR for zh/en/ja/ko/yue. Fast with punctuation. Recommended.',
      ja: '多言語音声認識（中・英・日・韓・広東語対応）。高速で句読点も自動付与、最初の選択におすすめです。',
      ko: '다국어 음성 인식(중국어/영어/일본어/한국어/광둥어 지원). 빠르고 문장 부호가 자동으로 포함되어 우선 추천합니다.',
    },
    engine: 'sherpa-onnx',
    format: 'onnx',
    repo: 'csukuangfj/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17',
    targetDir: 'sensevoice-onnx',
    files: [
      { remote: 'model.int8.onnx', sizeBytes: 239233841 },
      { remote: 'tokens.txt', sizeBytes: 315894 },
    ],
    match: model => model.engine === 'sherpa-onnx' && model.kind === 'sensevoice',
  },
  {
    id: 'paraformer-zh',
    names: {
      zh: 'Paraformer 中文（ONNX int8）',
      en: 'Paraformer Chinese (ONNX int8)',
      ja: 'Paraformer 中国語（ONNX int8）',
      ko: 'Paraformer 중국어 (ONNX int8)',
    },
    descriptions: {
      zh: 'Paraformer 中文离线识别模型，中文整句准确率高。',
      en: 'Paraformer offline Chinese ASR with strong accuracy.',
      ja: 'Paraformer 中国語オフライン認識モデル。中国語の文全体で高い精度を発揮します。',
      ko: 'Paraformer 중국어 오프라인 인식 모델로 중국어 문장 정확도가 높습니다.',
    },
    engine: 'sherpa-onnx',
    format: 'onnx',
    repo: 'csukuangfj/sherpa-onnx-paraformer-zh-2023-09-14',
    targetDir: 'paraformer-zh',
    files: [
      { remote: 'model.int8.onnx', sizeBytes: 243371218 },
      { remote: 'tokens.txt', sizeBytes: 75756 },
    ],
    match: model => model.engine === 'sherpa-onnx' && model.kind === 'paraformer',
  },
  {
    id: 'whisper-tiny-onnx',
    names: {
      zh: 'Whisper Tiny（ONNX int8，Sherpa）',
      en: 'Whisper Tiny (ONNX int8, Sherpa)',
      ja: 'Whisper Tiny（ONNX int8、Sherpa）',
      ko: 'Whisper Tiny (ONNX int8, Sherpa)',
    },
    descriptions: {
      zh: 'Whisper tiny 的 ONNX int8 版本，约 98 MB，多语种，由 Sherpa-ONNX 运行。',
      en: 'ONNX int8 Whisper tiny (~98 MB), multilingual, runs on Sherpa-ONNX.',
      ja: 'Whisper tiny の ONNX int8 版（約 98 MB）。多言語対応で Sherpa-ONNX で動作します。',
      ko: 'Whisper tiny의 ONNX int8 버전(약 98MB)으로 다국어를 지원하며 Sherpa-ONNX에서 실행됩니다.',
    },
    engine: 'sherpa-onnx',
    format: 'onnx',
    repo: 'csukuangfj/sherpa-onnx-whisper-tiny',
    targetDir: 'whisper-tiny-onnx',
    files: [
      { remote: 'tiny-encoder.int8.onnx', local: 'tiny-encoder.int8.onnx', sizeBytes: 12937772 },
      { remote: 'tiny-decoder.int8.onnx', local: 'tiny-decoder.int8.onnx', sizeBytes: 89855401 },
      { remote: 'tiny-tokens.txt', local: 'tiny-tokens.txt', sizeBytes: 816730 },
    ],
    match: model => model.engine === 'sherpa-onnx' && model.kind === 'whisper-onnx' && /tiny/i.test(model.name),
  },
  {
    id: 'whisper-tiny-q5_1',
    names: {
      zh: 'Whisper Tiny（GGML q5_1）',
      en: 'Whisper Tiny (GGML q5_1)',
      ja: 'Whisper Tiny（GGML q5_1）',
      ko: 'Whisper Tiny (GGML q5_1)',
    },
    descriptions: {
      zh: 'whisper.cpp 量化版 tiny，约 31 MB，多语种，适合快速体验 GGML 模型。',
      en: 'Quantized whisper.cpp tiny (~31 MB), multilingual, quick way to try GGML.',
      ja: 'whisper.cpp の量子化版 tiny（約 31 MB）。多言語対応で、GGML モデルを手軽に試せます。',
      ko: 'whisper.cpp 양자화 버전 tiny(약 31MB)로 다국어를 지원하며 GGML 모델을 빠르게 체험하기 좋습니다.',
    },
    engine: 'whisper-cpp',
    format: 'ggml',
    repo: 'ggerganov/whisper.cpp',
    files: [{ remote: 'ggml-tiny-q5_1.bin', sizeBytes: 32152673 }],
  },
  {
    id: 'whisper-base-q5_1',
    names: {
      zh: 'Whisper Base（GGML q5_1）',
      en: 'Whisper Base (GGML q5_1)',
      ja: 'Whisper Base（GGML q5_1）',
      ko: 'Whisper Base (GGML q5_1)',
    },
    descriptions: {
      zh: 'whisper.cpp 量化版 base，约 57 MB，准确率高于 tiny。',
      en: 'Quantized whisper.cpp base (~57 MB), more accurate than tiny.',
      ja: 'whisper.cpp の量子化版 base（約 57 MB）。tiny より精度が高いです。',
      ko: 'whisper.cpp 양자화 버전 base(약 57MB)로 tiny보다 정확도가 높습니다.',
    },
    engine: 'whisper-cpp',
    format: 'ggml',
    repo: 'ggerganov/whisper.cpp',
    files: [{ remote: 'ggml-base-q5_1.bin', sizeBytes: 59707625 }],
  },
  {
    id: 'whisper-small-q5_1',
    names: {
      zh: 'Whisper Small（GGML q5_1）',
      en: 'Whisper Small (GGML q5_1)',
      ja: 'Whisper Small（GGML q5_1）',
      ko: 'Whisper Small (GGML q5_1)',
    },
    descriptions: {
      zh: 'whisper.cpp 量化版 small，约 181 MB，适合较复杂的中英文句子。',
      en: 'Quantized whisper.cpp small (~181 MB), better for harder sentences.',
      ja: 'whisper.cpp の量子化版 small（約 181 MB）。やや複雑な中英文の文章に適しています。',
      ko: 'whisper.cpp 양자화 버전 small(약 181MB)로 비교적 복잡한 중영문 문장에 적합합니다.',
    },
    engine: 'whisper-cpp',
    format: 'ggml',
    repo: 'ggerganov/whisper.cpp',
    files: [{ remote: 'ggml-small-q5_1.bin', sizeBytes: 190085487 }],
  },
  {
    id: 'whisper-large-v3-turbo-q5_0',
    names: {
      zh: 'Whisper Large v3 Turbo（GGML q5_0）',
      en: 'Whisper Large v3 Turbo (GGML q5_0)',
      ja: 'Whisper Large v3 Turbo（GGML q5_0）',
      ko: 'Whisper Large v3 Turbo (GGML q5_0)',
    },
    descriptions: {
      zh: '大模型量化版，约 547 MB，识别质量高、速度较快，需要较多内存。',
      en: 'Quantized large-v3-turbo (~547 MB), high quality and fast, needs more RAM.',
      ja: '大型モデルの量子化版（約 547 MB）。高い認識品質と高速処理を両立し、より多くのメモリが必要です。',
      ko: '대형 모델의 양자화 버전(약 547MB)으로 인식 품질이 높고 속도가 빠르며 메모리를 더 많이 사용합니다.',
    },
    engine: 'whisper-cpp',
    format: 'ggml',
    repo: 'ggerganov/whisper.cpp',
    files: [{ remote: 'ggml-large-v3-turbo-q5_0.bin', sizeBytes: 574041195 }],
  },
]

export function defaultDownloadState() {
  return {
    active: false, phase: 'idle', presetId: null, name: null, nameEn: null,
    fileName: null, fileIndex: 0, fileCount: 0,
    receivedBytes: 0, totalBytes: 0, percent: 0, speedBytesPerSec: 0,
    error: null, target: null, startedAt: null, finishedAt: null,
  }
}

export function presetTotalBytes(preset) {
  return preset.files.reduce((sum, file) => sum + (file.sizeBytes || 0), 0)
}

export function sourceBase(source) {
  return (DOWNLOAD_SOURCES[source] ?? DOWNLOAD_SOURCES['hf-mirror']).base
}

function fileUrl(base, repo, remote) {
  const encoded = remote.split('/').map(part => encodeURIComponent(part)).join('/')
  return `${base}/${repo}/resolve/main/${encoded}?download=true`
}

function readWithTimeout(reader, timeoutMs, t = defaultT) {
  return new Promise((resolve, reject) => {
    let settled = false
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      reject(new Error(t('dlTimeout', { seconds: Math.round(timeoutMs / 1000) })))
    }, timeoutMs)
    timer.unref?.()
    reader.read().then(result => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(result)
    }, error => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      reject(error)
    })
  })
}

async function downloadOne(url, destination, { signal, onBytes, stallMs = 45000, t = defaultT }) {
  await mkdir(dirname(destination), { recursive: true })
  const controller = new AbortController()
  const forwardAbort = () => { try { controller.abort(new Error('cancelled')) } catch { /* ignore */ } }
  if (signal) {
    if (signal.aborted) controller.abort(new Error('cancelled'))
    else signal.addEventListener('abort', forwardAbort, { once: true })
  }
  let reader = null
  let out = null
  try {
    const fetchPromise = fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'user-agent': 'dsh-voice-plus/0.1.0', accept: '*/*' },
    })
    let connectTimer
    const connectTimeout = new Promise((_, reject) => {
      connectTimer = setTimeout(() => {
        try { controller.abort(new Error('connect-timeout')) } catch { /* ignore */ }
        reject(new Error(t('dlConnectTimeout')))
      }, 30000)
      connectTimer.unref?.()
    })
    let response
    try {
      response = await Promise.race([fetchPromise, connectTimeout])
    } finally {
      clearTimeout(connectTimer)
    }
    if (!response.ok) throw new Error(`${t('dlHttpError', { status: response.status })}${response.statusText ? ` ${response.statusText}` : ''}`)
    if (!response.body) throw new Error(t('dlNoBody'))
    const expected = Number(response.headers.get('content-length')) || 0
    reader = response.body.getReader()
    out = createWriteStream(destination)
    let received = 0
    while (true) {
      const { done, value } = await readWithTimeout(reader, stallMs, t)
      if (done) break
      if (!value || value.byteLength === 0) continue
      received += value.byteLength
      if (!out.write(Buffer.from(value.buffer, value.byteOffset, value.byteLength))) {
        await Promise.race([once(out, 'drain'), once(out, 'error').then(([error]) => { throw error })])
      }
      if (typeof onBytes === 'function') onBytes(received)
    }
    await new Promise((resolve, reject) => {
      const onError = error => reject(error)
      out.once('error', onError)
      out.end(() => { out.removeListener('error', onError); resolve() })
    })
    out = null
    if (expected > 0 && received < expected) throw new Error(t('dlIncomplete', { received, expected }))
    return received
  } catch (error) {
    if (out) { try { out.destroy() } catch { /* ignore */ } }
    if (reader) { try { await reader.cancel() } catch { /* ignore */ } }
    throw error
  } finally {
    signal?.removeEventListener('abort', forwardAbort)
  }
}

/**
 * Download a list of files from a Hugging Face repository into the models directory.
 * Directory targets are staged in a temporary folder and renamed into place atomically.
 * @param {{ repo: string, source: string, modelsDir: string, files: Array<{ remote: string, local?: string, sizeBytes?: number }>, target: { kind: 'dir' | 'file', path: string }, signal?: AbortSignal, onProgress?: (progress: object) => void, meta?: object }} options
 * @returns {Promise<{ targetPath: string }>}
 */
export async function downloadFiles({ repo, source, modelsDir, files, target, signal, onProgress, meta, t = defaultT }) {
  const base = sourceBase(source)
  const startedAt = Date.now()
  const totalBytes = files.reduce((sum, file) => sum + (Number(file.sizeBytes) || 0), 0)
  const id = meta?.id ?? `custom:${repo}`
  const name = meta?.name ?? repo
  const nameEn = meta?.nameEn ?? name
  let completedBytes = 0
  await mkdir(modelsDir, { recursive: true })

  if (target.kind === 'dir') {
    const tempDir = join(modelsDir, `.downloading-custom-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`)
    await mkdir(tempDir, { recursive: true })
    try {
      for (let index = 0; index < files.length; index++) {
        const file = files[index]
        const localName = file.local ?? file.remote
        const destination = join(tempDir, ...localName.split('/'))
        const rel = relative(tempDir, destination)
        if (rel.startsWith('..') || isAbsolute(rel)) throw new Error(t('invalidPath', { path: localName }))
        await downloadOne(fileUrl(base, repo, file.remote), destination, {
          signal, t,
          onBytes: receivedInFile => onProgress?.({
            id, name, nameEn,
            fileName: localName, fileIndex: index + 1, fileCount: files.length,
            receivedBytes: completedBytes + receivedInFile, totalBytes, startedAt,
          }),
        })
        const size = (await stat(destination)).size
        if (file.sizeBytes && size < file.sizeBytes) throw new Error(t('dlFileIncomplete', { file: localName, received: size, expected: file.sizeBytes }))
        completedBytes += file.sizeBytes || size
        onProgress?.({
          id, name, nameEn,
          fileName: localName, fileIndex: index + 1, fileCount: files.length,
          receivedBytes: completedBytes, totalBytes, startedAt,
        })
      }
      const finalDir = join(modelsDir, ...target.path.split('/'))
      await rename(tempDir, finalDir)
      return { targetPath: finalDir }
    } catch (error) {
      await rm(tempDir, { recursive: true, force: true }).catch(() => undefined)
      throw error
    }
  }

  const file = files[0]
  const localName = file.local ?? file.remote
  const finalPath = join(modelsDir, ...target.path.split('/'))
  const tempPath = `${finalPath}.part`
  await mkdir(dirname(finalPath), { recursive: true })
  await rm(tempPath, { force: true }).catch(() => undefined)
  try {
    await downloadOne(fileUrl(base, repo, file.remote), tempPath, {
      signal, t,
      onBytes: received => onProgress?.({
        id, name, nameEn,
        fileName: localName, fileIndex: 1, fileCount: 1,
        receivedBytes: received, totalBytes, startedAt,
      }),
    })
    const size = (await stat(tempPath)).size
    if (file.sizeBytes && size < file.sizeBytes) throw new Error(t('dlIncomplete', { received: size, expected: file.sizeBytes }))
    await rename(tempPath, finalPath)
    return { targetPath: finalPath }
  } catch (error) {
    await rm(tempPath, { force: true }).catch(() => undefined)
    throw error
  }
}

/** Download one built-in preset into the models directory. */
export async function downloadPreset({ preset, source, modelsDir, signal, onProgress, t = defaultT }) {
  const files = preset.files.map(file => ({
    remote: file.remote,
    local: file.local ?? file.remote,
    sizeBytes: file.sizeBytes,
  }))
  const target = preset.targetDir
    ? { kind: 'dir', path: preset.targetDir }
    : { kind: 'file', path: files[0].local }
  return downloadFiles({
    repo: preset.repo, source, modelsDir, files, target, signal, onProgress, t,
    meta: { id: preset.id, name: preset.names?.zh ?? preset.id, nameEn: preset.names?.en ?? preset.id },
  })
}

/* ---------------------------------------------------------------- custom repositories */

const REPO_PART_RE = /^[A-Za-z0-9_.-]+$/

/** Accept `owner/repo`, a full hf.co / huggingface.co / hf-mirror.com URL, or a file page URL. */
export function normalizeRepoInput(input) {
  let text = typeof input === 'string' ? input.trim() : ''
  if (!text) return null
  text = text.replace(/^https?:\/\/(?:www\.)?(?:huggingface\.co|hf-mirror\.com|hf\.co)\//i, '')
  text = text.split(/[?#]/)[0]
  const parts = text.split('/').filter(Boolean).map(part => {
    try { return decodeURIComponent(part) } catch { return part }
  })
  if (parts.length < 2) return null
  const [owner, name] = parts
  if (!REPO_PART_RE.test(owner) || !REPO_PART_RE.test(name)) return null
  let hintFile = null
  if ((parts[2] === 'blob' || parts[2] === 'resolve') && parts.length >= 5) {
    hintFile = parts.slice(4).join('/')
  }
  return { repo: `${owner}/${name}`, hintFile }
}

/** Validate a relative path coming from a repository file listing. */
export function sanitizeSubPath(raw) {
  if (typeof raw !== 'string') return null
  const text = raw.trim().replace(/\\/g, '/')
  if (!text || text.length > 500 || text.startsWith('/')) return null
  if (/[\x00-\x1f:*?"<>|]/.test(text)) return null
  const segments = text.split('/')
  if (segments.some(segment => segment === '' || segment === '.' || segment === '..')) return null
  return segments.join('/')
}

export function sanitizeFolderName(raw) {
  const text = typeof raw === 'string' ? raw.trim() : ''
  if (!text || text.length > 120) return null
  const cleaned = text.replace(/[^A-Za-z0-9_.\-\u4e00-\u9fff]+/g, '-').replace(/^[-.]+|[-.]+$/g, '')
  if (!cleaned || cleaned === '.' || cleaned === '..') return null
  return cleaned
}

export function suggestFilesForRepo(files, hintFile) {
  const paths = files.map(file => file.path)
  if (hintFile && paths.includes(hintFile)) return [hintFile]
  const baseName = path => path.split('/').pop().toLowerCase()
  if (paths.some(path => /^ggml-.*\.(bin|gguf)$/i.test(baseName(path)))) return []
  const tokens = paths.filter(path => /(^|[-_])tokens(\.txt)?$/i.test(baseName(path)) || /tokens\.txt$/i.test(baseName(path)))
  const onnx = paths.filter(path => /\.onnx$/i.test(baseName(path)))
  if (onnx.length > 0 && tokens.length > 0) {
    const int8 = onnx.filter(path => /int8/i.test(baseName(path)))
    const chosen = int8.length > 0 ? int8 : onnx
    return [...new Set([...chosen, tokens[0]])]
  }
  const ct2Required = ['model.bin', 'config.json', 'tokenizer.json', 'vocabulary.txt', 'vocabulary.json', 'preprocessor_config.json']
  const ct2 = paths.filter(path => ct2Required.includes(baseName(path)))
  if (ct2.some(path => /model\.bin$/i.test(path)) && ct2.some(path => /config\.json$/i.test(path))) return ct2
  const pytorch = paths.filter(path => ['model.pt', 'config.yaml', 'configuration.json', 'configuration.yaml', 'am.mvn'].includes(baseName(path)))
  if (pytorch.some(path => /model\.pt$/i.test(path)) && pytorch.length > 1) return pytorch
  if (paths.length <= 3) return paths
  return []
}

/** Query the Hugging Face compatible API for the file list of a repository. */
export async function inspectRepo({ input, source, t = defaultT }) {
  const parsed = normalizeRepoInput(input)
  if (!parsed) throw new Error(t('invalidRepo'))
  const base = sourceBase(source)
  const encodedRepo = parsed.repo.split('/').map(encodeURIComponent).join('/')
  const url = `${base}/api/models/${encodedRepo}?blobs=true`
  let response
  try {
    response = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(20000),
      headers: { 'user-agent': 'dsh-voice-plus/0.1.0', accept: 'application/json' },
    })
  } catch (error) {
    if (error && (error.name === 'TimeoutError' || error.name === 'AbortError')) throw new Error(t('dlTimeoutShort'))
    throw new Error(t('dlConnectFailed', { message: (error && error.message) || String(error) }))
  }
  if (response.status === 404) throw new Error(t('dlRepoNotFound'))
  if (response.status === 401 || response.status === 403) throw new Error(t('dlRepoAuth'))
  if (!response.ok) throw new Error(t('dlSourceHttp', { status: response.status }))
  let data
  try { data = await response.json() } catch { throw new Error(t('dlBadJson')) }
  if (data && (data.gated === true || data.private === true)) throw new Error(t('dlRepoRestricted'))
  const files = (Array.isArray(data?.siblings) ? data.siblings : [])
    .map(item => {
      const path = sanitizeSubPath(item?.rfilename)
      if (!path) return null
      if (path === '.gitattributes' || path === '.gitignore') return null
      const sizeBytes = Number(item?.lfs?.size ?? item?.size ?? 0) || 0
      return { path, sizeBytes }
    })
    .filter(Boolean)
    .sort((a, b) => {
      const aNested = a.path.includes('/') ? 1 : 0
      const bNested = b.path.includes('/') ? 1 : 0
      return aNested - bNested || a.path.localeCompare(b.path)
    })
  if (files.length === 0) throw new Error(t('dlEmptyRepo'))
  const suggestedFiles = suggestFilesForRepo(files, parsed.hintFile)
  const suggestedFolder = sanitizeFolderName(parsed.repo.split('/')[1]) || 'custom-model'
  return {
    ok: true, repo: parsed.repo, hintFile: parsed.hintFile, suggestedFolder, suggestedFiles,
    source: DOWNLOAD_SOURCES[source]?.id ?? 'hf-mirror', files,
  }
}
