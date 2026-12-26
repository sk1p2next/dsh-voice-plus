/** Optional Python-backed engines: interpreter discovery and module checks. */
import { pythonCandidates } from './runtime.js'
import { runProcess } from './whispercpp.js'

const pythonEnv = { PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' }

export async function findPython(configured) {
  for (const candidate of pythonCandidates(configured)) {
    try {
      const result = await runProcess(candidate, ['--version'], { timeoutMs: 8000, env: pythonEnv })
      if (result.code === 0) return candidate
    } catch { /* try next candidate */ }
  }
  return null
}

/** Check whether an importable module exists for the given interpreter. */
export async function checkPythonModule(python, moduleName) {
  if (!python) return { ok: false, error: 'Python interpreter not found' }
  try {
    const result = await runProcess(python, ['-c', `import ${moduleName}`], { timeoutMs: 20000, env: pythonEnv })
    if (result.code === 0) return { ok: true, error: null }
    const detail = (result.stderr || result.stdout || '').trim().split(/\r?\n/).slice(-1)[0] ?? ''
    return { ok: false, error: detail || `module ${moduleName} is not installed` }
  } catch (error) {
    return { ok: false, error: error?.message ?? String(error) }
  }
}
