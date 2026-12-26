/** Persistent Python worker for faster-whisper / FunASR: loads the model once and serves multiple utterances. */
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const WORKER_SCRIPT = fileURLToPath(new URL('./pyscripts/engine_worker.py', import.meta.url))
const PY_ENV = { PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' }
const START_TIMEOUT_MS = 300000

export class PythonEngineWorker {
  constructor({ python, engine, modelDir, threads, log }) {
    this.python = python
    this.engine = engine
    this.modelDir = modelDir
    this.threads = threads
    this.log = log
    this.proc = null
    this.ready = false
    this.starting = null
    this.seq = 0
    this.pending = new Map()
    this.stderrTail = ''
    this.loadSeconds = null
  }

  get busy() {
    return this.pending.size > 0
  }

  get alive() {
    return !!this.proc && this.ready
  }

  start() {
    if (this.starting) return this.starting
    this.starting = new Promise((resolve, reject) => {
      let settled = false
      let buffer = ''
      let timer
      const finishStart = (fn, value) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        fn(value)
      }
      let child
      try {
        child = spawn(this.python, [WORKER_SCRIPT, this.engine, this.modelDir, String(this.threads)], {
          windowsHide: true,
          env: { ...process.env, ...PY_ENV },
          stdio: ['pipe', 'pipe', 'pipe'],
        })
      } catch (error) {
        finishStart(reject, error)
        return
      }
      this.proc = child
      this.ready = false
      this.stderrTail = ''
      const tail = () => this.stderrTail.trim().split(/\r?\n/).filter(Boolean).slice(-2).join(' ')
      const failPending = message => {
        for (const [, job] of this.pending) {
          clearTimeout(job.timer)
          job.reject(new Error(message))
        }
        this.pending.clear()
      }
      const handleLine = raw => {
        const line = raw.trim()
        if (!line) return
        let msg
        try { msg = JSON.parse(line) } catch { return }
        if (!msg || typeof msg !== 'object') return
        if ('ready' in msg) {
          if (msg.ready === true) {
            this.ready = true
            this.loadSeconds = Number.isFinite(Number(msg.loadSeconds)) ? Number(msg.loadSeconds) : null
            finishStart(resolve, this)
          } else {
            finishStart(reject, new Error(String(msg.error || 'Python engine failed to load')))
            try { child.kill() } catch { /* ignore */ }
          }
          return
        }
        if (msg.id === undefined || msg.id === null) return
        const job = this.pending.get(msg.id)
        if (!job) return
        this.pending.delete(msg.id)
        clearTimeout(job.timer)
        if (msg.error) job.reject(new Error(String(msg.error)))
        else job.resolve(msg)
      }
      timer = setTimeout(() => {
        finishStart(reject, new Error(`Python engine startup timed out after ${Math.round(START_TIMEOUT_MS / 1000)}s`))
        try { child.kill() } catch { /* ignore */ }
      }, START_TIMEOUT_MS)
      timer.unref?.()
      child.stdout?.on('data', chunk => {
        buffer += chunk.toString('utf8')
        let index
        while ((index = buffer.indexOf('\n')) >= 0) {
          const line = buffer.slice(0, index)
          buffer = buffer.slice(index + 1)
          handleLine(line)
        }
      })
      child.stderr?.on('data', chunk => {
        this.stderrTail = `${this.stderrTail}${chunk.toString('utf8')}`.slice(-4000)
      })
      child.stdin?.on('error', () => { /* surfaced through exit / pending rejection */ })
      child.on('error', error => {
        finishStart(reject, error)
      })
      child.on('close', code => {
        const detail = tail()
        const message = `Python engine worker exited (code ${code})${detail ? `: ${detail}` : ''}`
        if (this.proc === child) {
          this.proc = null
          this.ready = false
          this.starting = null
        }
        finishStart(reject, new Error(message))
        failPending(message)
      })
    })
    return this.starting
  }

  request(payload, { timeoutMs = 180000 } = {}) {
    if (!this.proc || !this.ready) return Promise.reject(new Error('Python engine worker is not ready'))
    const id = ++this.seq
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (!this.pending.has(id)) return
        this.pending.delete(id)
        reject(new Error(`Python engine timed out after ${Math.round(timeoutMs / 1000)}s`))
      }, timeoutMs)
      timer.unref?.()
      this.pending.set(id, { resolve, reject, timer })
      try {
        this.proc.stdin.write(`${JSON.stringify({ id, ...payload })}\n`)
      } catch (error) {
        clearTimeout(timer)
        this.pending.delete(id)
        reject(error)
      }
    })
  }

  stop() {
    this.ready = false
    const child = this.proc
    this.proc = null
    this.starting = null
    if (child) { try { child.kill() } catch { /* ignore */ } }
    for (const [, job] of this.pending) {
      clearTimeout(job.timer)
      job.reject(new Error('cancelled'))
    }
    this.pending.clear()
  }
}

/** Send one job to a worker, rejecting promptly if the caller's signal aborts. */
export async function requestPythonWorker(worker, payload, signal) {
  if (signal?.aborted) {
    const error = new Error('cancelled')
    error.name = 'AbortError'
    throw error
  }
  const job = worker.request(payload)
  if (!signal) return await job
  let onAbort
  const cancelled = new Promise((_, reject) => {
    onAbort = () => {
      const error = new Error('cancelled')
      error.name = 'AbortError'
      reject(error)
    }
    signal.addEventListener('abort', onAbort, { once: true })
  })
  try {
    return await Promise.race([job, cancelled])
  } finally {
    signal.removeEventListener('abort', onAbort)
    job.catch(() => undefined)
  }
}
