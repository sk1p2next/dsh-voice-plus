/** Canonical 16 kHz mono PCM16 WAV validation, encoding and speech-activity checks shared by host engines. */

/**
 * Estimate speech activity of a decoded clip using 20 ms frame energy.
 * Used as a cheap gate before running any recognition engine (guards against
 * silent / ultra-short clips that make some engines hallucinate).
 * @param {Float32Array} samples
 * @param {number} [sampleRate]
 * @returns {{ durationMs: number, activeMs: number, speechRatio: number, noiseFloor: number, rms: number, threshold: number }}
 */
export function analyzeSpeech(samples, sampleRate = 16000) {
  const durationMs = samples.length > 0 ? (samples.length / sampleRate) * 1000 : 0
  const frameSize = Math.max(1, Math.round(sampleRate * 0.02))
  const frameCount = Math.floor(samples.length / frameSize)
  let energy = 0
  for (let i = 0; i < samples.length; i++) energy += samples[i] * samples[i]
  const rms = samples.length > 0 ? Math.sqrt(energy / samples.length) : 0
  if (frameCount === 0) return { durationMs, activeMs: 0, speechRatio: 0, noiseFloor: rms, rms, threshold: 0.001 }
  const frameRms = new Float32Array(frameCount)
  for (let i = 0; i < frameCount; i++) {
    let sum = 0
    const start = i * frameSize
    for (let k = 0; k < frameSize; k++) { const value = samples[start + k]; sum += value * value }
    frameRms[i] = Math.sqrt(sum / frameSize)
  }
  const sorted = Array.from(frameRms).sort((a, b) => a - b)
  const noiseFloor = sorted[Math.floor(frameCount * 0.1)] ?? 0
  const threshold = Math.max(0.001, noiseFloor * 2.2)
  let activeFrames = 0
  for (let i = 0; i < frameCount; i++) if (frameRms[i] >= threshold) activeFrames++
  return {
    durationMs,
    activeMs: activeFrames * 20,
    speechRatio: activeFrames / frameCount,
    noiseFloor,
    rms,
    threshold,
  }
}

/** Whether a clip contains enough voiced audio to be worth recognizing. */
export function hasUsableSpeech(samples, sampleRate = 16000, options = {}) {
  const minDurationMs = options.minDurationMs ?? 280
  const minActiveMs = options.minActiveMs ?? 180
  if (!samples || samples.length === 0) return false
  if ((samples.length / sampleRate) * 1000 < minDurationMs) return false
  const stats = analyzeSpeech(samples, sampleRate)
  return stats.activeMs >= minActiveMs
}

export class WavError extends Error {
  constructor(message) {
    super(message)
    this.name = 'WavError'
    this.code = 'INVALID_AUDIO'
  }
}

/**
 * Validate a canonical WAV and decode its samples to Float32.
 * @param {Uint8Array} bytes - complete WAV recording.
 * @param {{ maxSeconds?: number }} [options]
 * @returns {{ samples: Float32Array, sampleRate: number, audioSeconds: number }}
 */
export function parseWav(bytes, options = {}) {
  const maxSeconds = options.maxSeconds ?? 180
  if (!(bytes instanceof Uint8Array)) throw new WavError('Audio payload must be bytes')
  if (bytes.byteLength < 44) throw new WavError('Audio payload is too short to be a WAV file')
  const buf = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') {
    throw new WavError('Audio payload is not a RIFF/WAVE file')
  }
  let offset = 12
  let fmt
  let data
  while (offset + 8 <= buf.length) {
    const id = buf.toString('ascii', offset, offset + 4)
    const size = buf.readUInt32LE(offset + 4)
    const start = offset + 8
    if (start + size > buf.length) throw new WavError(`WAV chunk ${id} exceeds the payload size`)
    if (id === 'fmt ') {
      if (size < 16) throw new WavError('WAV fmt chunk is malformed')
      fmt = {
        format: buf.readUInt16LE(start),
        channels: buf.readUInt16LE(start + 2),
        sampleRate: buf.readUInt32LE(start + 4),
        bitsPerSample: buf.readUInt16LE(start + 14),
      }
    } else if (id === 'data') {
      data = buf.subarray(start, start + size)
    }
    offset = start + size + (size % 2)
  }
  if (!fmt) throw new WavError('WAV file has no fmt chunk')
  if (!data || data.byteLength === 0) throw new WavError('WAV file has no audio data')
  if (fmt.format !== 1) throw new WavError('Only uncompressed PCM WAV audio is accepted')
  if (fmt.channels !== 1) throw new WavError('Audio must be mono')
  if (fmt.bitsPerSample !== 16) throw new WavError('Audio must use 16-bit PCM samples')
  if (fmt.sampleRate !== 16000) throw new WavError(`Audio must be sampled at 16000 Hz (received ${fmt.sampleRate} Hz)`)
  if (data.byteLength % 2 !== 0) throw new WavError('WAV data chunk has an odd byte length')
  const audioSeconds = data.byteLength / 2 / fmt.sampleRate
  if (audioSeconds > maxSeconds) throw new WavError(`Audio exceeds the ${maxSeconds}s limit`)
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength)
  const samples = new Float32Array(data.byteLength / 2)
  for (let i = 0; i < samples.length; i++) samples[i] = view.getInt16(i * 2, true) / 32768
  return { samples, sampleRate: fmt.sampleRate, audioSeconds }
}

/**
 * Encode mono Float32 samples (at 16 kHz) as a canonical PCM16 WAV.
 * @param {Float32Array} samples
 * @returns {Uint8Array}
 */
export function encodeWav(samples) {
  const bytes = new Uint8Array(44 + samples.length * 2)
  const view = new DataView(bytes.buffer)
  const text = (at, value) => { for (let i = 0; i < value.length; i++) bytes[at + i] = value.charCodeAt(i) }
  text(0, 'RIFF'); view.setUint32(4, bytes.length - 8, true); text(8, 'WAVE'); text(12, 'fmt ')
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true)
  view.setUint32(24, 16000, true); view.setUint32(28, 32000, true)
  view.setUint16(32, 2, true); view.setUint16(34, 16, true); text(36, 'data')
  view.setUint32(40, samples.length * 2, true)
  for (let i = 0; i < samples.length; i++) {
    const value = Math.max(-1, Math.min(1, samples[i]))
    view.setInt16(44 + i * 2, Math.round(value * (value < 0 ? 32768 : 32767)), true)
  }
  return bytes
}
