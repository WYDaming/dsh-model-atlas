#!/usr/bin/env node
/**
 * 模型口碑覆盖审计（离线）
 * 用法：node audit-reviews.mjs [--strict] [--snapshot <catalog-snapshot.json>]
 * 检查：
 *  1) 每个 MODEL_PROFILES 是否都有对应的 USAGE_FEELS（显式口碑）
 *  2) 基线 models 与当前 DSH 缓存里的模型，分别由「逐型号口碑 / 特殊规则 / 系列推断 / 资料有限」覆盖多少
 *  3) 列出缺少系列归属、只能显示「资料有限」的模型
 */
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))
const strict = process.argv.includes('--strict')
const snapArgIdx = process.argv.indexOf('--snapshot')
const snapArg = snapArgIdx >= 0 ? process.argv[snapArgIdx + 1] : ''

function firstExisting(paths) {
  for (const p of paths) if (p && fs.existsSync(p)) return p
  return ''
}
function extractLiteral(src, marker) {
  const start = src.indexOf(marker)
  if (start < 0) throw new Error('marker not found: ' + marker)
  let i = src.indexOf('{', start)
  const arr = src.slice(start, start + marker.length).includes('[')
  const open = arr ? '[' : '{'
  const close = arr ? ']' : '}'
  i = src.indexOf(open, start)
  let depth = 0, quote = '', esc = false, inClass = false
  for (let j = i; j < src.length; j++) {
    const ch = src[j]
    if (quote) {
      if (esc) { esc = false; continue }
      if (ch === '\\') { esc = true; continue }
      if (ch === quote) quote = ''
      continue
    }
    if (ch === '/' && src[j + 1] === '/') { while (j < src.length && src[j] !== '\n') j++; continue }
    if (ch === '/' && src[j + 1] === '*') { j += 2; while (j < src.length && !(src[j] === '*' && src[j + 1] === '/')) j++; j++; continue }
    if (ch === '/' && depth > 0) {
      // regex literal: skip until unescaped / outside char class
      let k = j + 1
      let cls = false
      for (; k < src.length; k++) {
        const c = src[k]
        if (c === '\\') { k++; continue }
        if (c === '[') { cls = true; continue }
        if (c === ']') { cls = false; continue }
        if (c === '/' && !cls) break
      }
      if (k < src.length) { j = k; while (/[a-z]/i.test(src[j + 1] || '')) j++; continue }
      depth++
      continue
    }
    if (ch === "'" || ch === '"' || ch === '`') { quote = ch; continue }
    if (ch === open) depth++
    else if (ch === close) {
      depth--
      if (depth === 0) return src.slice(i, j + 1)
    }
  }
  throw new Error('unclosed literal for ' + marker)
}

const piecesDir = firstExisting([path.join(root, 'pieces'), path.join(root, 'source', 'pieces')])
if (!piecesDir) {
  console.error('找不到 pieces/ 或 source/pieces/ 目录，请在仓库根目录或 source 目录运行。')
  process.exit(2)
}
const dataSrc = fs.readFileSync(path.join(piecesDir, 'data.js'), 'utf8')
const famSrc = fs.readFileSync(path.join(piecesDir, 'family.js'), 'utf8')
const profiles = Function('return ' + extractLiteral(dataSrc, 'const MODEL_PROFILES = {'))()
const feels = Function('return ' + extractLiteral(famSrc, 'const USAGE_FEELS = {'))()
const rules = Function('return ' + extractLiteral(famSrc, 'const FEEL_RULES = ['))()

const pkeys = Object.keys(profiles)
const fkeys = Object.keys(feels)
const missingFeels = pkeys.filter(k => !fkeys.includes(k))
const orphanFeels = fkeys.filter(k => !pkeys.includes(k))
console.log(`逐型号档案 ${pkeys.length} 个，显式口碑 ${fkeys.length} 个；缺口碑 ${missingFeels.length} 个，孤立口碑 ${orphanFeels.length} 个。`)
if (missingFeels.length) console.log('  缺口碑：' + missingFeels.join(', '))
if (orphanFeels.length) console.log('  孤立口碑：' + orphanFeels.join(', '))

const profileNorm = pkeys.map(k => ({ k, norm: k.replace(/[^a-z0-9]/g, '') })).sort((a, b) => b.norm.length - a.norm.length)
const brandPatterns = [
  ['deepseek', /deepseek/i],
  ['zhipu', /glm|zhipu|chatglm/i],
  ['kimi', /kimi|moonshot/i],
  ['qwen', /qwen|qwq|qvq/i],
  ['doubao', /doubao|seed(?!ance)|bytedance/i],
  ['minimax', /minimax|abab/i],
  ['stepfun', /stepfun|step[-_.]?\d/i],
  ['hunyuan', /hunyuan|(^|[^a-z])hy[._-]?\d/i],
  ['mimo', /(^|[^a-z])mimo([^a-z]|$)/i],
  ['longcat', /longcat/i],
  ['openai', /gpt|openai|(^|[^a-z])o[1-9]([^a-z]|$)/i],
  ['anthropic', /claude|anthropic/i],
  ['google', /gemini|gemma|google|lyria|imagen|veo/i],
  ['meta', /llama|meta-llama/i],
  ['mistral', /mistral|mixtral|codestral|devstral/i],
  ['xai', /grok|x-ai/i],
  ['nvidia', /nemotron|nvidia/i],
  ['groq', /groq/i],
  ['yi', /01-ai|(^|[^a-z])yi([^a-z]|$)/i],
  ['flint', /flint|kilo/i],
  ['muse', /muse/i],
]
function classify(name) {
  const s = String(name || '').toLowerCase()
  for (const r of rules) if (r.re.test(s)) return 'rule'
  const compact = s.replace(/[^a-z0-9]/g, '')
  for (const p of profileNorm) {
    if (p.norm.length >= 4 && compact.includes(p.norm)) return 'profile'
  }
  for (const [key, re] of brandPatterns) if (re.test(s)) return 'family:' + key
  return 'limited'
}

function auditList(label, names) {
  const counts = { profile: 0, rule: 0, family: 0, limited: 0 }
  const limited = []
  const families = new Set()
  for (const name of names) {
    const c = classify(name)
    if (c === 'profile') counts.profile++
    else if (c === 'rule') counts.rule++
    else if (c.startsWith('family:')) { counts.family++; families.add(c.slice(7)) }
    else { counts.limited++; limited.push(name) }
  }
  const total = names.length || 1
  const pct = n => (n / total * 100).toFixed(1) + '%'
  console.log(`\n[${label}] 共 ${names.length} 款：逐型号口碑 ${counts.profile}（${pct(counts.profile)}）· 特殊规则 ${counts.rule}（${pct(counts.rule)}）· 系列推断 ${counts.family}（${pct(counts.family)}）· 资料有限 ${counts.limited}（${pct(counts.limited)}）`)
  if (families.size) console.log('  系列推断覆盖品牌：' + [...families].sort().join(', '))
  if (limited.length) {
    console.log('  仅「资料有限」的模型（可优先补逐型号或系列资料）：')
    for (const n of limited.slice(0, 40)) console.log('   - ' + n)
    if (limited.length > 40) console.log(`   … 其余 ${limited.length - 40} 款`)
  }
  return { counts, limited }
}

let baselineLimited = []
const baselinePath = firstExisting([path.join(root, 'baseline.compact.json'), path.join(root, 'source', 'baseline.compact.json')])
if (baselinePath) {
  const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'))
  const names = (baseline.models || []).map(row => Array.isArray(row) ? row[0] : row && (row.name || row.id)).filter(Boolean)
  baselineLimited = auditList('基线模型', names).limited
} else {
  console.log('\n未找到 baseline.compact.json，跳过基线审计。')
}

const snapshotPath = snapArg || path.join(os.homedir(), '.dsh', 'cache', 'dsh-model-atlas', 'catalog-snapshot.json')
let snapLimited = []
if (fs.existsSync(snapshotPath)) {
  try {
    const snap = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'))
    const entries = Array.isArray(snap.entries) ? snap.entries : []
    const names = entries.map(e => [e.name, e.id].filter(Boolean).join(' / ')).filter(Boolean)
    snapLimited = auditList('当前 DSH 缓存（' + snapshotPath + '）', names).limited
  } catch (e) {
    console.log('\n读取 DSH 缓存失败：' + e.message)
  }
} else {
  console.log('\n未找到当前 DSH 缓存（可用 --snapshot 指定），跳过实机覆盖审计。')
}

if (missingFeels.length || orphanFeels.length) {
  console.error('\n存在逐型号口碑与档案不配对，请修正。')
  process.exit(1)
}
if (strict && (baselineLimited.length || snapLimited.length)) {
  console.error(`\n严格模式下仍有模型只享受「资料有限」：基线 ${baselineLimited.length} 款，当前缓存 ${snapLimited.length} 款。`)
  process.exit(1)
}
console.log('\n审计完成。')