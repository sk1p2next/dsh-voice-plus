/* ---------------------------------------------------------------- microphone capture */

function rmsOf(frame) {
  let sum = 0
  for (let i = 0; i < frame.length; i++) sum += frame[i] * frame[i]
  return frame.length > 0 ? Math.sqrt(sum / frame.length) : 0
}

function concatFloat32(chunks) {
  let total = 0
  for (const chunk of chunks) total += chunk.length
  const out = new Float32Array(total)
  let offset = 0
  for (const chunk of chunks) { out.set(chunk, offset); offset += chunk.length }
  return out
}

function sliceLastSamples(samples, maxSamples) {
  if (!Number.isFinite(maxSamples) || samples.length <= maxSamples) return samples
  return samples.subarray(samples.length - maxSamples)
}

function friendlyMicError(error) {
  const name = error && error.name ? String(error.name) : ''
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') return new Error(t('micPermission'))
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') return new Error(t('micMissing'))
  if (name === 'NotReadableError' || name === 'TrackStartError') return new Error(t('micBusy'))
  return new Error(t('micGeneric', { message: (error && error.message) || String(error) }))
}

async function resampleTo16k(samples, fromRate) {
  if (!fromRate || fromRate === 16000) return samples
  const targetLength = Math.max(1, Math.round(samples.length * 16000 / fromRate))
  const OfflineCtor = window.OfflineAudioContext || window.webkitOfflineAudioContext
  const offline = new OfflineCtor(1, targetLength, 16000)
  const buffer = offline.createBuffer(1, samples.length, fromRate)
  buffer.getChannelData(0).set(samples)
  const source = offline.createBufferSource()
  source.buffer = buffer
  source.connect(offline.destination)
  source.start(0)
  const rendered = await offline.startRendering()
  return rendered.getChannelData(0).slice()
}

function encodeWav16k(samples) {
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

class MicCapture {
  constructor({ deviceId, audioProcessing, onFrame, onEnded }) {
    this.deviceId = deviceId || ''
    this.audioProcessing = audioProcessing || 'compat'
    this.onFrame = onFrame
    this.onEnded = onEnded
    this.stream = null
    this.context = null
    this.source = null
    this.processor = null
    this.sink = null
    this.sourceRate = 48000
    this.stopped = false
    this.closing = null
  }

  async start() {
    const mediaDevices = navigator.mediaDevices
    if (!mediaDevices || typeof mediaDevices.getUserMedia !== 'function') {
      throw new Error(t('micGeneric', { message: 'getUserMedia unavailable' }))
    }
    const processing = this.audioProcessing === 'raw'
      ? { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      : this.audioProcessing === 'standard'
        ? { echoCancellation: true, noiseSuppression: false, autoGainControl: false }
        : { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
    let stream
    try {
      stream = await mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          ...processing,
          ...(this.deviceId ? { deviceId: { exact: this.deviceId } } : {}),
        },
        video: false,
      })
    } catch (error) {
      throw friendlyMicError(error)
    }
    if (this.stopped) {
      for (const track of stream.getTracks()) { try { track.stop() } catch { /* ignore */ } }
      throw new Error('cancelled')
    }
    this.stream = stream
    const ContextCtor = window.AudioContext || window.webkitAudioContext
    this.context = new ContextCtor()
    if (this.context.state === 'suspended') {
      try { await this.context.resume() } catch { /* ignore */ }
    }
    this.sourceRate = this.context.sampleRate
    this.source = this.context.createMediaStreamSource(stream)
    this.processor = this.context.createScriptProcessor(2048, 1, 1)
    this.sink = this.context.createGain()
    this.sink.gain.value = 0
    this.source.connect(this.processor)
    this.processor.connect(this.sink)
    this.sink.connect(this.context.destination)
    this.processor.onaudioprocess = event => {
      if (this.stopped) return
      try {
        const input = event.inputBuffer.getChannelData(0)
        this.onFrame(new Float32Array(input), this.sourceRate)
      } catch (error) {
        console.error('[voice-plus] frame handler failed', error)
      }
    }
    for (const track of stream.getAudioTracks()) {
      track.addEventListener('ended', () => { if (!this.stopped && typeof this.onEnded === 'function') this.onEnded() })
    }
  }

  stop() {
    if (this.closing) return this.closing
    this.stopped = true
    this.closing = (async () => {
      if (this.processor) {
        try { this.processor.onaudioprocess = null } catch { /* ignore */ }
        try { this.processor.disconnect() } catch { /* ignore */ }
      }
      if (this.source) { try { this.source.disconnect() } catch { /* ignore */ } }
      if (this.sink) { try { this.sink.disconnect() } catch { /* ignore */ } }
      if (this.stream) {
        for (const track of this.stream.getTracks()) { try { track.stop() } catch { /* ignore */ } }
      }
      const context = this.context
      this.context = null
      this.stream = null
      this.source = null
      this.processor = null
      this.sink = null
      if (context && context.state !== 'closed') {
        try { await context.close() } catch { /* ignore */ }
      }
    })()
    return this.closing
  }
}
