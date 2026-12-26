/** Optional OS-level hotkey observation through GetAsyncKeyState (Windows only). */
import { loadRuntimeModule } from './runtime.js'
import { parseHotkey } from './settings.js'

const CODE_TO_VK = (() => {
  const map = {
    Space: 0x20, Enter: 0x0D, Tab: 0x09, Escape: 0x1B, Backspace: 0x08, Delete: 0x2E, Insert: 0x2D,
    Home: 0x24, End: 0x23, PageUp: 0x21, PageDown: 0x22,
    ArrowLeft: 0x25, ArrowUp: 0x26, ArrowRight: 0x27, ArrowDown: 0x28,
    Backquote: 0xC0, Minus: 0xBD, Equal: 0xBB, BracketLeft: 0xDB, BracketRight: 0xDD, Backslash: 0xDC,
    Semicolon: 0xBA, Quote: 0xDE, Comma: 0xBC, Period: 0xBE, Slash: 0xBF,
    NumpadAdd: 0x6B, NumpadSubtract: 0x6D, NumpadMultiply: 0x6A, NumpadDivide: 0x6F, NumpadDecimal: 0x6E,
  }
  for (let i = 0; i < 26; i++) map[`Key${String.fromCharCode(65 + i)}`] = 0x41 + i
  for (let i = 0; i < 10; i++) map[`Digit${i}`] = 0x30 + i
  for (let i = 1; i <= 12; i++) map[`F${i}`] = 0x6F + i
  for (let i = 0; i < 10; i++) map[`Numpad${i}`] = 0x60 + i
  return map
})()

const VK_CONTROL = 0x11
const VK_MENU = 0x12
const VK_SHIFT = 0x10
const VK_LWIN = 0x5B
const VK_RWIN = 0x5C
const GLOBAL_ACTIONS = ['hold', 'toggle', 'continuous']

/**
 * Poll global key state so the configured combos also work while the app window is unfocused.
 * The poller only observes key state and never suppresses the keys in other applications.
 */
export function createGlobalHotkeys({ onEvent }) {
  if (process.platform !== 'win32') {
    return { supported: false, error: 'Global hotkeys are only supported on Windows', update() {}, dispose() {} }
  }
  let user32
  let getAsyncKeyState
  try {
    const koffi = loadRuntimeModule('koffi')
    user32 = koffi.load('user32.dll')
    getAsyncKeyState = user32.func('short __stdcall GetAsyncKeyState(int vKey)')
  } catch (error) {
    return { supported: false, error: error?.message ?? String(error), update() {}, dispose() {} }
  }
  const states = new Map()
  const isDown = vk => (getAsyncKeyState(vk) & 0x8000) !== 0

  const tick = () => {
    if (states.size === 0) return
    const ctrl = isDown(VK_CONTROL)
    const alt = isDown(VK_MENU)
    const shift = isDown(VK_SHIFT)
    const win = isDown(VK_LWIN) || isDown(VK_RWIN)
    for (const [action, state] of states) {
      const hk = state.hk
      const modifiersMatch = ctrl === hk.ctrl && alt === hk.alt && shift === hk.shift && win === hk.meta
      const down = modifiersMatch && isDown(state.vk)
      if (down === state.down) continue
      state.down = down
      try { onEvent({ action, phase: down ? 'down' : 'up' }) } catch { /* listeners are isolated */ }
    }
  }
  const timer = setInterval(tick, 25)
  timer.unref?.()

  return {
    supported: true,
    error: null,
    update(hotkeys) {
      states.clear()
      for (const action of GLOBAL_ACTIONS) {
        const hk = parseHotkey(hotkeys?.[action])
        if (!hk) continue
        if (!hk.ctrl && !hk.alt && !hk.shift && !hk.meta) continue // plain keys stay app-local
        const vk = CODE_TO_VK[hk.code]
        if (vk === undefined) continue
        states.set(action, { hk, vk, down: false })
      }
    },
    dispose() {
      clearInterval(timer)
      states.clear()
    },
  }
}
