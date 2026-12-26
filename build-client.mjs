/** Assemble client-src fragments into the lazy-CJS browser bundle expected by the Harness module loader. */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const fragments = ['i18n.js', 'base.js', 'audio.js', 'styles.js', 'icons.js', 'controller.js', 'ui.js', 'entry.js']
const parts = []
for (const fragment of fragments) {
  parts.push(`/* ---- ${fragment} ---- */\n${await readFile(join(here, 'client-src', fragment), 'utf8')}`)
}
const body = `var React = require('react');\nvar ReactDOM = require('react-dom');\n${parts.join('\n')}`
const output = `window.__ModuleLoader__.load({
  id: \`dsh-voice-plus\`,
  factory: require => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: \`Module\` });
${body}
    return module.exports;
  },
});
`
await mkdir(join(here, 'lib'), { recursive: true })
await writeFile(join(here, 'lib', 'client.js'), output, 'utf8')
console.log(`built lib/client.js (${output.length} bytes)`)
