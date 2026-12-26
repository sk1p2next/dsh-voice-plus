/** Text cleanup and custom-vocabulary correction applied after speech recognition. */

const ZH_FILLERS = /(^|[，,、。.!！?？；;\s])(?:嗯+|呃+|额+|唔+|诶+|哎+)(?:[，,、\s]+|(?=$))/gu
const EN_FILLERS = /(^|[\s,.;!?])(?:um+|uh+|erm+|hmm+|ah+)(?=[\s,.;!?]|$)[\s,.;!?]*/giu

function stripFillers(text) {
  return text.replace(ZH_FILLERS, '$1').replace(EN_FILLERS, '$1').replace(/\s{2,}/g, ' ')
}

function tidyPunctuation(text) {
  return text
    .replace(/\s+([，。！？；：、,.!?;:])/g, '$1')
    .replace(/([，。！？；：、])\s+/g, '$1')
    .replace(/([\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])/g, '$1')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function isCjkChar(ch) {
  return /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/.test(ch)
}

/**
 * Apply a custom vocabulary to a transcript:
 * - Latin / digit terms are canonicalized ignoring case and inserted separators ("deep seek" -> "DeepSeek").
 * - Chinese terms of 4+ characters fix one wrong character inside a same-length CJK window.
 * @param {string} text
 * @param {string[]} vocabulary
 * @returns {string}
 */
export function applyVocabulary(text, vocabulary) {
  if (typeof text !== 'string' || text === '' || !Array.isArray(vocabulary)) return text
  const terms = []
  const seen = new Set()
  for (const raw of vocabulary) {
    if (typeof raw !== 'string') continue
    const term = raw.trim().replace(/\s+/g, ' ')
    if (!term || term.length > 80 || seen.has(term)) continue
    seen.add(term)
    terms.push(term)
  }
  if (terms.length === 0) return text
  terms.sort((a, b) => b.length - a.length)
  let out = text

  // Latin / digit terms: allow optional spaces / hyphens / underscores between characters and canonicalize the casing.
  for (const term of terms) {
    if (!/[A-Za-z0-9]/.test(term)) continue
    if (!/^[A-Za-z0-9][A-Za-z0-9\s\-_.+]*$/.test(term)) continue
    const compact = term.replace(/\s+/g, '').replace(/[\-_]+/g, '')
    if (compact.length < 3) continue
    const body = [...compact].map(escapeRegExp).join('[\\s\\-_]*')
    let pattern
    try {
      pattern = new RegExp(`(?<![A-Za-z0-9])${body}(?![A-Za-z0-9])`, 'gi')
    } catch {
      pattern = new RegExp(body, 'gi')
    }
    out = out.replace(pattern, term)
  }

  // Chinese terms (>= 4 chars): fix a single misrecognized character in the same-length window.
  for (const term of terms) {
    const target = [...term]
    if (target.length < 4 || !target.every(isCjkChar)) continue
    if (out.includes(term)) continue
    const chars = [...out]
    const len = target.length
    let changed = false
    for (let i = 0; i + len <= chars.length; i++) {
      const window = chars.slice(i, i + len)
      if (!window.every(isCjkChar)) continue
      let diff = 0
      for (let k = 0; k < len; k++) {
        if (window[k] !== target[k]) {
          diff++
          if (diff > 1) break
        }
      }
      if (diff === 1) {
        for (let k = 0; k < len; k++) chars[i + k] = target[k]
        i += len - 1
        changed = true
      }
    }
    if (changed) out = chars.join('')
  }

  return out
}

/**
 * Detect repetition loops typical of Whisper-family hallucinations
 * (e.g. "李夹 李夹 李夹", "接触触触触…", repeated phrases).
 * Conservative: requires long overlapping repetitions, so normal short
 * repeated speech ("好的好的", "哈哈哈") is not flagged.
 * @param {string} text
 * @returns {boolean}
 */
export function looksLikeRepetition(text) {
  if (typeof text !== 'string') return false
  const trimmed = text.trim()
  if (!trimmed) return false
  const compact = trimmed.replace(/[\s\p{P}\p{S}]+/gu, '')
  if (compact.length >= 6 && /(.)\1{5,}/u.test(compact)) return true
  if (compact.length >= 8) {
    for (let unit = 1; unit <= 12 && unit * 3 <= compact.length; unit++) {
      let covered = 0
      let i = 0
      while (i + unit <= compact.length) {
        const piece = compact.slice(i, i + unit)
        let count = 1
        let j = i + unit
        while (j + unit <= compact.length && compact.slice(j, j + unit) === piece) { count++; j += unit }
        if (count >= 3) covered += count * unit
        i = j
      }
      if (covered >= compact.length * 0.6) return true
    }
  }
  const words = trimmed.toLowerCase().match(/[a-z0-9']+/g)
  if (words && words.length >= 6) {
    let run = 1
    for (let i = 1; i < words.length; i++) {
      if (words[i] === words[i - 1]) {
        run++
        if (run >= 4 && run >= words.length * 0.5) return true
      } else run = 1
    }
  }
  return false
}

/**
 * Clean up a raw transcript according to user preferences.
 * @param {string} raw
 * @param {object} settings
 * @returns {string}
 */
export function postProcess(raw, settings) {
  let text = typeof raw === 'string' ? raw.trim() : ''
  if (text === '') return ''
  if (settings?.stripFillers) text = stripFillers(text)
  text = tidyPunctuation(text)
  if (Array.isArray(settings?.vocabulary)) text = applyVocabulary(text, settings.vocabulary)
  for (const rule of Array.isArray(settings?.replacements) ? settings.replacements : []) {
    if (!rule || typeof rule.from !== 'string' || rule.from === '') continue
    text = text.split(rule.from).join(typeof rule.to === 'string' ? rule.to : '')
  }
  return text.trim()
}
