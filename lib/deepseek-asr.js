/** DeepSeek official cloud speech recognition through /v1/tools/asr using Harness DeepSeek credentials. */
import { randomUUID } from 'node:crypto'

export const CLOUD_ENGINE_ID = 'deepseek-asr'
export const CLOUD_MODEL_ID = 'cloud:deepseek-asr'
export const DEEPSEEK_ASR_PATH = '/v1/tools/asr'
export const CLOUD_CONSUMER = 'dsh-voice-plus'

const ACCEPTS = ['account', 'api-key']
const ORDER = ['account', 'api-key']
const MAX_BYTES = 8 * 1024 * 1024
const MAX_SECONDS = 120
const MAX_RESPONSE_BYTES = 64 * 1024
const DEFAULT_TIMEOUT_MS = 30000
const MESSAGE_LIMIT = 200

const STATUS_CATEGORIES = new Map([
  [400, 'invalid-audio'], [402, 'quota-exceeded'], [404, 'service-unavailable'], [408, 'timeout'], [413, 'invalid-audio'],
  [429, 'rate-limited'], [503, 'rate-limited'], [504, 'timeout'],
])

export class CloudAsrError extends Error {
  constructor(category, message, extra = {}) {
    super(message)
    this.name = 'CloudAsrError'
    this.category = category
    Object.assign(this, extra)
  }
}

/** Resolve the Host deepseekAuth service if the current composition provides it. */
export function getDeepseekAuth(ctx) {
  try {
    if (ctx && typeof ctx.get === 'function') {
      const service = ctx.get('deepseekAuth')
      if (service) return service
    }
  } catch { /* service not mounted */ }
  try {
    if (ctx && ctx.deepseekAuth) return ctx.deepseekAuth
  } catch { /* ignore */ }
  return null
}

function cloudCandidates(auth) {
  return ORDER.flatMap(kind => auth.candidates({
    consumer: CLOUD_CONSUMER, accepts: ACCEPTS, billing: kind, destination: { path: DEEPSEEK_ASR_PATH },
  }))
}

/**
 * Check whether DeepSeek account sign-in or a DeepSeek API key can authorize cloud recognition.
 * Contacts nothing and reads no audio.
 * @returns {Promise<{ available: boolean, state: 'ready'|'unavailable'|'failed'|'disabled', kind?: 'account'|'api-key'|null, error?: string }>}
 */
export async function inspectCloudReadiness(ctx) {
  const auth = getDeepseekAuth(ctx)
  if (!auth || typeof auth.candidates !== 'function') {
    return { available: false, state: 'disabled', kind: null, error: null }
  }
  let candidates
  try { candidates = cloudCandidates(auth) } catch (error) {
    return { available: false, state: 'failed', kind: null, error: error?.message ?? String(error) }
  }
  for (const candidate of candidates) {
    if ('unresolved' in candidate) {
      return { available: false, state: 'failed', kind: candidate.kind ?? null, error: `The DeepSeek ${candidate.kind} ${candidate.unresolved} does not resolve: ${String(candidate.error ?? '')}` }
    }
    try {
      if (await candidate.configured()) return { available: true, state: 'ready', kind: candidate.kind }
    } catch (error) {
      return { available: false, state: 'failed', kind: candidate.kind ?? null, error: error?.message ?? String(error) }
    }
  }
  return { available: false, state: 'unavailable', kind: null, error: null }
}

async function authorize(auth, signal) {
  for (const candidate of cloudCandidates(auth)) {
    if ('unresolved' in candidate) {
      throw new CloudAsrError('service-error', `The DeepSeek ${candidate.kind} ${candidate.unresolved} does not resolve`)
    }
    let authorization
    try {
      authorization = await candidate.resolve(signal)
    } catch (error) {
      if (error?.name === 'DeepSeekAuthError' && error.code === 'INVALID_CREDENTIAL') {
        throw new CloudAsrError('api-key-invalid', error.message)
      }
      if (signal?.aborted) throw new CloudAsrError('cancelled', 'cancelled')
      throw new CloudAsrError('service-error', error?.message ?? String(error))
    }
    if (authorization) return authorization
  }
  throw new CloudAsrError('sign-in-required', 'Cloud recognition requires a DeepSeek account sign-in or a DeepSeek API key')
}

function multipartBody(recording) {
  const boundary = `dsh-voice-plus-${randomUUID()}`
  const body = Buffer.concat([
    Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="recording.wav"\r\nContent-Type: audio/wav\r\n\r\n`),
    recording,
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ])
  return { body, contentType: `multipart/form-data; boundary=${boundary}` }
}

function describe(error) {
  if (!(error instanceof Error)) return String(error)
  const cause = error.cause instanceof Error ? error.cause.message : undefined
  return cause === undefined ? error.message : `${error.message} (${cause})`
}

async function readBounded(response, limit) {
  const chunks = []
  let total = 0
  for await (const chunk of response.body ?? []) {
    total += chunk.byteLength
    if (total > limit) throw new CloudAsrError('service-error', `response exceeds ${limit} bytes`)
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString('utf8')
}

function classify(status, text) {
  let json
  try { json = JSON.parse(text) } catch { json = undefined }
  if (status === 200) {
    if (json && typeof json === 'object' && typeof json.text === 'string') {
      const durationMs = Number.isFinite(Number(json.duration_ms)) ? Number(json.duration_ms) : null
      return { text: json.text, durationMs }
    }
    throw new CloudAsrError('service-error', 'recognition result is invalid')
  }
  const message = json && typeof json === 'object' && typeof json.error?.message === 'string'
    ? `: ${json.error.message.slice(0, MESSAGE_LIMIT)}`
    : ''
  const category = STATUS_CATEGORIES.get(status) ?? 'service-error'
  throw new CloudAsrError(category, `HTTP ${status}${message}`, { detail: `HTTP ${status}${message}`, status })
}

/**
 * Recognize one canonical 16 kHz mono PCM16 WAV recording with DeepSeek's official ASR service.
 * @param {{ ctx: object, wavBytes: Uint8Array, durationSeconds?: number, signal?: AbortSignal, timeoutMs?: number }} options
 * @returns {Promise<{ text: string, inferenceSeconds: number }>}
 */
export async function transcribeCloud({ ctx, wavBytes, durationSeconds, signal, timeoutMs = DEFAULT_TIMEOUT_MS }) {
  const auth = getDeepseekAuth(ctx)
  if (!auth || typeof auth.candidates !== 'function') throw new CloudAsrError('no-auth', 'DeepSeek authentication service is unavailable')
  const audio = wavBytes instanceof Uint8Array ? wavBytes : new Uint8Array(wavBytes ?? [])
  if (audio.byteLength === 0) throw new CloudAsrError('invalid-audio', 'audio is empty')
  if (audio.byteLength > MAX_BYTES) throw new CloudAsrError('invalid-audio', `recording exceeds ${MAX_BYTES} bytes`)
  if (Number.isFinite(durationSeconds) && durationSeconds > MAX_SECONDS) {
    throw new CloudAsrError('invalid-audio', `recording exceeds ${MAX_SECONDS} seconds`)
  }
  const started = performance.now()
  const authorization = await authorize(auth, signal)
  const { body, contentType } = multipartBody(audio)
  const timeout = AbortSignal.timeout(timeoutMs)
  const combined = authorization.revoked
    ? AbortSignal.any([signal, timeout, authorization.revoked])
    : AbortSignal.any([signal, timeout])
  const interrupted = error => {
    if (signal?.aborted) return new CloudAsrError('cancelled', 'cancelled')
    if (authorization.revoked?.aborted) return new CloudAsrError('revoked', 'DeepSeek credential was withdrawn')
    if (timeout.aborted) return new CloudAsrError('timeout', `no response within ${timeoutMs} ms`)
    return new CloudAsrError('service-error', `request failed: ${describe(error)}`)
  }
  let response
  try {
    response = await fetch(authorization.endpoint, {
      method: 'POST', body, redirect: 'error', signal: combined,
      headers: { ...authorization.headers, 'content-type': contentType },
    })
  } catch (error) {
    throw interrupted(error)
  }
  if (response.status === 401) {
    try { await response.body?.cancel() } catch { /* ignore */ }
    try { await authorization.reject?.() } catch { /* ignore */ }
    if (authorization.kind === 'api-key') throw new CloudAsrError('api-key-invalid', 'The DeepSeek API key was rejected (HTTP 401)')
    throw new CloudAsrError('credentials-rejected', 'The DeepSeek account sign-in was rejected (HTTP 401)', { kind: 'account', detail: 'HTTP 401' })
  }
  let text
  try {
    text = await readBounded(response, MAX_RESPONSE_BYTES)
  } catch (error) {
    if (error instanceof CloudAsrError) throw error
    throw interrupted(error)
  }
  const parsed = classify(response.status, text)
  return { text: parsed.text, inferenceSeconds: (performance.now() - started) / 1000 }
}
