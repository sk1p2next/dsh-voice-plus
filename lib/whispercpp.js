/** whisper.cpp command-line adapter for GGML / GGUF Whisper models. */
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { resolveThreads } from './sherpa.js'

const MAX_OUTPUT_BYTES = 2 * 1024 * 1024

export function findWhisperBinary({ settings, pluginRoot, dataDir }) {
  const explicit = typeof settings?.whisperCliPath === 'string' ? settings.whisperCliPath.trim() : ''
  const candidates = []
  if (explicit) candidates.push(explicit)
  if (process.env.DSH_WHISPER_CLI) candidates.push(process.env.DSH_WHISPER_CLI)
  candidates.push(join(pluginRoot, 'vendor', 'whisper', 'whisper-cli.exe'))
  candidates.push(join(pluginRoot, 'vendor', 'whisper', 'whisper-cli'))
  candidates.push(join(dataDir, 'bin', 'whisper-cli.exe'))
  candidates.push(join(dataDir, 'bin', 'whisper-cli'))
  for (const c of candidates) {
    try { if (c && existsSync(c)) return c } catch { /* ignore */ }
  }
  const names = process.platform === 'win32'
    ? ['whisper-cli.exe', 'whisper.exe', 'main.exe']
    : ['whisper-cli', 'whisper', 'main']
  for (const dir of (process.env.PATH ?? '').split(process.platform === 'win32' ? ';' : ':')) {
    if (!dir) continue
    for (const name of names) {
      const full = join(dir, name)
      try { if (existsSync(full)) return full } catch { /* ignore */ }
    }
  }
  return null
}

function killTree(child) {
  try { child.kill() } catch { /* ignore */ }
}

/** Run a child process collecting bounded stdout/stderr, honoring timeout and abort signal. */
export function runProcess(command, args, { cwd, env, timeoutMs = 180000, signal } = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) { reject(new Error('Operation cancelled')); return }
    let child
    try {
      child = spawn(command, args, { cwd, env: { ...process.env, ...env }, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
    } catch (error) { reject(error); return }
    let stdout = ''
    let stderr = ''
    let settled = false
    let timedOut = false
    const finish = (fn, value) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      signal?.removeEventListener('abort', onAbort)
      fn(value)
    }
    const onAbort = () => { killTree(child); finish(reject, new Error('Operation cancelled')) }
    const timer = setTimeout(() => { timedOut = true; killTree(child); finish(reject, new Error(`Process timed out after ${Math.round(timeoutMs / 1000)}s`)) }, timeoutMs)
    timer.unref?.()
    signal?.addEventListener('abort', onAbort, { once: true })
    child.stdout?.on('data', chunk => {
      if (stdout.length < MAX_OUTPUT_BYTES) stdout += chunk.toString('utf8')
    })
    child.stderr?.on('data', chunk => {
      if (stderr.length < MAX_OUTPUT_BYTES) stderr += chunk.toString('utf8')
    })
    child.on('error', error => finish(reject, error))
    child.on('close', (code, sig) => {
      if (timedOut) return
      finish(resolve, { code, signal: sig, stdout, stderr })
    })
  })
}

/** Strip ANSI escapes and join whisper.cpp stdout lines into plain text. */
export function parseWhisperOutput(stdout) {
  const cleaned = stdout.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '')
  const lines = cleaned.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
  const kept = []
  for (const line of lines) {
    if (/^\[(BLANK_AUDIO|MUSIC|NOISE|SILENCE)[^\]]*\]$/i.test(line)) continue
    if (/^whisper_|^ggml_|^system_info|^main:/i.test(line)) continue
    let text = line.replace(/^\[[0-9:. ->]+\]\s*/, '').trim()
    if (text) kept.push(text)
  }
  return kept.join(' ').replace(/\s+/g, ' ').trim()
}

/**
 * Transcribe one WAV file with whisper.cpp.
 * @param {{ binary: string, modelPath: string, wavPath: string, language: string, settings?: object, signal?: AbortSignal, timeoutMs?: number }} options
 */
export async function transcribeWhisper(options) {
  const started = performance.now()
  const binary = options.binary
  const cli = basename(binary).toLowerCase()
  const modern = cli.includes('whisper-cli')
  const args = ['-m', options.modelPath, '-f', options.wavPath, '-l', options.language && options.language !== 'auto' ? options.language : 'auto']
  args.push('-t', String(resolveThreads(options.settings?.threads)))
  args.push('-nt')
  // Disable temperature fallback: avoids multi-second decoding loops on noisy input
  // (gate + repetition filter handle hallucinations; normal transcripts are unchanged).
  args.push('-nf')
  if (modern) { args.push('-np'); args.push('-ng') }
  const prompt = typeof options.prompt === 'string' ? options.prompt.trim() : ''
  if (prompt) args.push('--prompt', prompt)
  const result = await runProcess(binary, args, {
    cwd: dirname(binary), timeoutMs: options.timeoutMs ?? 180000, signal: options.signal,
  })
  if (result.code !== 0) {
    const detail = (result.stderr || result.stdout || '').trim().split(/\r?\n/).slice(-3).join(' ')
    throw new Error(`whisper.cpp exited with code ${result.code}${detail ? `: ${detail}` : ''}`)
  }
  return { text: parseWhisperOutput(result.stdout), inferenceSeconds: (performance.now() - started) / 1000 }
}
