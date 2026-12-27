import { readFileSync, writeFileSync } from 'node:fs'

const dir = new URL('.', import.meta.url)
const read = (name) => readFileSync(new URL(name, dir), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')

const parts = ['pieces-v2/core.js', 'pieces-v2/brand.js', 'pieces-v2/settings.js', 'pieces-v2/view.js']
const cssSource = read('pieces-v2/style.css').replace(/\s+$/, '')
// Keep style.css readable in the repo; embed a compact copy so client.js stays lean.
const css = cssSource
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .split('\n')
  .map(line => line.trim())
  .filter(Boolean)
  .join('')
  .replace(/\s*([{};:,])\s*/g, '$1')
const tail = read('pieces-v2/tail.js').replace(/\s+$/, '')

const body = parts.map(p => read(p).replace(/\s+$/, '')).join('\n\n')
const cssConst = '\n\n    const CSS = ' + JSON.stringify(css) + '\n\n'
const out = body + cssConst + tail + '\n'
const target = new URL('../client.js', dir)
writeFileSync(target, out)
console.log('assembled client.js', Buffer.byteLength(out), 'bytes,', out.split('\n').length, 'lines')