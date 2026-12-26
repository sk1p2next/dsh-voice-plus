/** Locate modules bundled with the DeepSeek Harness installation and shared paths. */
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

export function dshHome() {
  return process.env.DSH_HOME && process.env.DSH_HOME.trim() !== ''
    ? process.env.DSH_HOME
    : join(homedir(), '.dsh')
}

/** Directories that may hold the harness' bundled node_modules (packaged asar or unpacked). */
export function runtimeNodeModulesCandidates() {
  const candidates = []
  if (process.env.DSH_VOICE_PLUS_NODE_MODULES) candidates.push(process.env.DSH_VOICE_PLUS_NODE_MODULES)
  const resources = []
  if (process.resourcesPath) resources.push(process.resourcesPath)
  try {
    const exeDir = dirname(process.execPath)
    resources.push(join(exeDir, 'resources'))
  } catch { /* ignore */ }
  for (const base of resources) {
    candidates.push(join(base, 'app.asar', 'dsh', 'node_modules'))
    candidates.push(join(base, 'app', 'dsh', 'node_modules'))
  }
  try {
    candidates.push(join(dirname(process.execPath), 'node_modules'))
  } catch { /* ignore */ }
  return [...new Set(candidates)]
}

/** Load a CommonJS package from the harness install or normal resolution. */
export function loadRuntimeModule(name) {
  const errors = []
  for (const dir of runtimeNodeModulesCandidates()) {
    try {
      if (!existsSync(dir)) continue
      const req = createRequire(join(dir, 'noop.js'))
      return req(name)
    } catch (error) {
      errors.push(`${dir}: ${error?.message ?? error}`)
    }
  }
  try {
    return createRequire(import.meta.url)(name)
  } catch (error) {
    errors.push(error?.message ?? String(error))
  }
  const failure = new Error(`Cannot load ${name}: ${errors.join(' | ')}`)
  failure.code = 'MODULE_NOT_FOUND'
  throw failure
}

export function pythonCandidates(configured) {
  const list = []
  if (typeof configured === 'string' && configured.trim() !== '') list.push(configured.trim())
  if (process.env.DSH_PYTHON) list.push(process.env.DSH_PYTHON)
  const exeDir = dirname(process.execPath)
  const runtimeRoots = [join(exeDir, 'resources', 'runtime'), join(dshHome(), 'dsh-runtimes', 'dsh-primary-runtime')]
  for (const root of runtimeRoots) {
    for (const exe of ['python.exe', 'python', 'Scripts/python.exe']) {
      list.push(join(root, 'primary-runtime', 'dependencies', 'python', exe))
      list.push(join(root, 'dependencies', 'python', exe))
    }
  }
  list.push(process.platform === 'win32' ? 'python.exe' : 'python3', 'python')
  return [...new Set(list)]
}
