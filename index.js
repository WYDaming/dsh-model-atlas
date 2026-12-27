import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'

/**
 * Host half of DSH Model Atlas v1.0.0.
 *
 * The only job of the host module is availability probing: the renderer runs
 * under a strict CSP and cannot talk to arbitrary model endpoints itself, so
 * this module registers one same-origin route:
 *
 *   GET  /dsh-model-atlas/probe            -> cached health + current job state (zero tokens)
 *   GET  /dsh-model-atlas/probe?job=<id>   -> progress of one probe job (zero tokens)
 *   POST /dsh-model-atlas/probe {action:'probe', items:[{key,provider,model}]} -> start a job
 *   POST /dsh-model-atlas/probe {action:'cancel', jobId?}                       -> cancel a job
 *
 * Health records live in ~/.dsh/cache/dsh-model-atlas/health.json.
 */

const CACHE_DIR = join(homedir(), '.dsh', 'cache', 'dsh-model-atlas')

function isLoopbackHost(hostname) {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1' || hostname === '[::1]'
}

function isTrustedRequest(req) {
  const host = req.headers?.host
  if (typeof host !== 'string' || host === '') return false
  let hostUrl
  try {
    hostUrl = new URL(`http://${host}`)
  } catch {
    return false
  }
  if (!isLoopbackHost(hostUrl.hostname)) return false
  if (req.headers?.['sec-fetch-site'] === 'cross-site') return false
  const origin = req.headers?.origin
  if (origin === undefined) return true
  try {
    return new URL(origin).host === hostUrl.host
  } catch {
    return false
  }
}

async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'))
  } catch {
    return null
  }
}

async function writeJsonAtomic(file, value) {
  await mkdir(CACHE_DIR, { recursive: true })
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
  await writeFile(tmp, JSON.stringify(value))
  await rename(tmp, file)
}

/* ---------- Availability probing: account precheck + on-demand minimal request ---------- */

const PROBE_ROUTE = '/dsh-model-atlas/probe'
const HEALTH_FILE = join(CACHE_DIR, 'health.json')
const PROBE_TIMEOUT_MS = 12000
const PROBE_CONCURRENCY = 4
const PROBE_MAX_ITEMS = 500
const PROBE_BODY_LIMIT = 128 * 1024
const PROBE_PROMPT = '只回答两个字：收到'
const PROBE_SYSTEM = 'You are a helpful assistant.'
const HEALTH_MAX_FUTURE_MS = 12 * 60 * 60 * 1000
const HEALTH_TTL_MS = {
  available: 10 * 60 * 1000,
  rate_limited: 3 * 60 * 1000,
  busy: 3 * 60 * 1000,
  timeout: 3 * 60 * 1000,
  unavailable: 5 * 60 * 1000,
  auth: 10 * 60 * 1000,
  unsupported: 10 * 60 * 1000,
}

let healthCache = null
let healthChain = Promise.resolve()
let healthSaveTimer = null
const probeJobs = new Map()
let activeProbeJob = null
let probeJobSeq = 0

function safeGet(context, name) {
  try {
    return typeof context?.get === 'function' ? context.get(name) : undefined
  } catch {
    return undefined
  }
}

function sanitizeDetail(value) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .replace(/\b(?:sk-[A-Za-z0-9_-]{8,}|Bearer\s+[A-Za-z0-9._-]+)/gi, '***')
    .trim()
    .slice(0, 180)
}

async function loadHealthStore() {
  if (healthCache) return healthCache
  const raw = await readJson(HEALTH_FILE)
  const stored = raw && typeof raw === 'object' && raw.records && typeof raw.records === 'object' ? raw.records : {}
  const now = Date.now()
  const clean = {}
  for (const [key, record] of Object.entries(stored)) {
    if (!record || typeof record !== 'object' || typeof record.state !== 'string') continue
    const at = Number(record.at)
    if (!Number.isFinite(at) || now - at > 24 * 60 * 60 * 1000) continue
    clean[key] = record
  }
  healthCache = clean
  return healthCache
}

function queueHealthSave() {
  if (healthSaveTimer) return
  healthSaveTimer = setTimeout(() => {
    healthSaveTimer = null
    const snapshot = { version: 1, savedAt: new Date().toISOString(), records: healthCache || {} }
    healthChain = healthChain
      .then(() => writeJsonAtomic(HEALTH_FILE, snapshot))
      .catch(error => console.error('[dsh-model-atlas] health cache write failed:', error))
  }, 400)
}

async function flushHealthSave() {
  if (healthSaveTimer) {
    clearTimeout(healthSaveTimer)
    healthSaveTimer = null
  }
  const snapshot = { version: 1, savedAt: new Date().toISOString(), records: healthCache || {} }
  healthChain = healthChain
    .then(() => writeJsonAtomic(HEALTH_FILE, snapshot))
    .catch(error => console.error('[dsh-model-atlas] health cache write failed:', error))
  await healthChain
}

function makeHealthRecord(item, state, options = {}) {
  const now = Number.isFinite(options.at) ? options.at : Date.now()
  let expiresAt = now + (HEALTH_TTL_MS[state] || HEALTH_TTL_MS.unavailable)
  if ((state === 'rate_limited' || state === 'busy') && Number.isFinite(options.resetAt) && options.resetAt > now) {
    expiresAt = Math.max(expiresAt, Math.min(options.resetAt + 30000, now + HEALTH_MAX_FUTURE_MS))
  }
  return {
    key: item.key,
    provider: item.provider,
    model: item.model,
    state,
    code: String(options.code || ''),
    detail: sanitizeDetail(options.detail || ''),
    source: options.source || 'probe',
    latencyMs: Number.isFinite(options.latencyMs) ? Math.max(0, Math.round(options.latencyMs)) : null,
    ttftMs: Number.isFinite(options.ttftMs) ? Math.max(0, Math.round(options.ttftMs)) : null,
    at: now,
    expiresAt,
    ...(Number.isFinite(options.resetAt) && options.resetAt > now ? { resetAt: Math.round(options.resetAt) } : {}),
  }
}

/**
 * Zero-cost channel check through the channel pack's account pool: logged-in,
 * enabled accounts and per-model cooldown markers. Returns null for providers
 * that do not use the account pool.
 */
async function accountPrecheck(pool, item) {
  if (!pool || typeof pool.listAllAccounts !== 'function') return null
  let accounts
  try {
    accounts = await pool.listAllAccounts()
  } catch {
    return null
  }
  if (!Array.isArray(accounts)) return null
  const mine = accounts.filter(account => account && account.provider === item.provider)
  if (mine.length === 0) return null
  const now = Date.now()
  const enabled = mine.filter(account => account.enabled !== false)
  if (enabled.length === 0) {
    return { blocked: true, state: 'auth', code: 'NO_ACCOUNT', detail: '该渠道没有已启用的账号' }
  }
  if (typeof pool.hasLoggedInAccount === 'function') {
    let loggedIn = true
    try {
      loggedIn = await pool.hasLoggedInAccount(item.provider)
    } catch {
      loggedIn = true
    }
    if (!loggedIn) {
      return { blocked: true, state: 'auth', code: 'MISSING_CREDENTIAL', detail: '该渠道尚未登录，或账号凭据不可用' }
    }
  }
  let soonest = Infinity
  let usable = 0
  for (const account of enabled) {
    const suspendedUntil = Number(account.suspendedUntil) || 0
    const modelUntil = Number(account.modelRateLimits?.[item.model]) || 0
    const until = Math.max(suspendedUntil, modelUntil)
    if (until > now) {
      if (until < soonest) soonest = until
    } else {
      usable += 1
    }
  }
  if (usable === 0) {
    return {
      blocked: true,
      state: 'rate_limited',
      code: 'ACCOUNT_COOLDOWN',
      detail: `该渠道 ${enabled.length} 个账号都在冷却或限流中`,
      resetAt: Number.isFinite(soonest) ? soonest : undefined,
    }
  }
  return { blocked: false, usable, total: enabled.length }
}

function classifyProbeFailure(code, message, timedOut) {
  const rawCode = String(code || '').toUpperCase()
  const msg = String(message || '')
  if (timedOut || rawCode === 'TIMEOUT') {
    return { state: 'timeout', code: rawCode || 'TIMEOUT', detail: `超过 ${Math.round(PROBE_TIMEOUT_MS / 1000)} 秒未响应` }
  }
  if (rawCode === 'EMPTY_RESPONSE') {
    return { state: 'available', code: rawCode, detail: '模型有响应，但这次没有返回文本' }
  }
  if (['RATE_LIMIT', 'RATE_LIMITED', 'QUOTA', 'ACCOUNT_QUOTA', 'FREE_USAGE_LIMIT', 'HTTP_429'].includes(rawCode)
    || /rate[\s_-]?limit|too many requests|quota|usage limit|额度|配额|请求过于频繁/i.test(msg)) {
    return { state: 'rate_limited', code: rawCode || 'RATE_LIMIT', detail: msg || '请求被限流' }
  }
  if (['QUEUE', 'QUEUED', 'MODEL_QUEUED', 'BUSY', 'OVERLOADED', 'HTTP_503', 'HTTP_529'].includes(rawCode)
    || /queue|overload|busy|排队|繁忙/i.test(msg)) {
    return { state: 'busy', code: rawCode || 'BUSY', detail: msg || '模型服务繁忙' }
  }
  if (['AUTH', 'MISSING_CREDENTIAL', 'INVALID_CREDENTIAL', 'NO_CREDENTIAL_STORE', 'ACCOUNT_SIGN_IN_REQUIRED', 'ACCOUNT_TOKEN_INVALID', 'HTTP_401', 'HTTP_403'].includes(rawCode)
    || /unauthor|forbidden|invalid.*(?:token|key|credential)|sign.?in|not logged/i.test(msg)) {
    return { state: 'auth', code: rawCode || 'AUTH', detail: msg || '登录状态或凭据不可用' }
  }
  if (['NO_ADAPTER', 'UNKNOWN_MODEL', 'MODEL_UNSUPPORTED', 'INVALID_MODEL_INFO', 'INVALID_MODEL_CONTEXT', 'INVALID_MODEL_MAX_TOKENS', 'INVALID_MODEL_REASONING'].includes(rawCode)) {
    return { state: 'unsupported', code: rawCode, detail: msg || '当前环境不支持探测这个模型路线' }
  }
  if (rawCode === 'ABORTED') {
    return { state: 'timeout', code: 'ABORTED', detail: '探测被中断' }
  }
  return { state: 'unavailable', code: rawCode || 'UNKNOWN', detail: msg || '模型不可用' }
}

async function probeOne(scope, item, jobSignal) {
  const startedAt = Date.now()
  const precheck = await accountPrecheck(safeGet(scope, 'accountPool'), item)
  if (precheck?.blocked) {
    return makeHealthRecord(item, precheck.state, {
      code: precheck.code,
      detail: precheck.detail,
      source: 'account',
      resetAt: precheck.resetAt,
    })
  }
  if (jobSignal?.aborted) return null
  const llm = safeGet(scope, 'llm')
  if (!llm || typeof llm.prepareCall !== 'function') {
    return makeHealthRecord(item, 'unsupported', { code: 'NO_LLM_SERVICE', detail: '当前环境没有可用的模型服务' })
  }
  const attempt = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    attempt.abort()
  }, PROBE_TIMEOUT_MS)
  const onJobAbort = () => attempt.abort()
  if (jobSignal) jobSignal.addEventListener('abort', onJobAbort, { once: true })
  try {
    const prepared = await llm.prepareCall(
      { provider: item.provider, model: item.model, maxTokens: 16 },
      attempt.signal,
      (controls, model) => {
        const efforts = Array.isArray(model?.reasoning?.efforts) ? model.reasoning.efforts : []
        const ids = efforts
          .map(level => String(typeof level === 'string' ? level : level?.id ?? ''))
          .filter(Boolean)
        if (ids.length === 0) return controls
        const pick = ids.find(id => /^(off|none|minimal|low)$/i.test(id)) || ids[0]
        return { ...controls, reasoningEffort: pick }
      },
    )
    const messages = [{ role: 'user', content: [{ type: 'text', text: PROBE_PROMPT }] }]
    let ttftMs = null
    let finish = null
    for await (const chunk of prepared.stream({ ...prepared.config, messages, system: PROBE_SYSTEM, signal: attempt.signal })) {
      if (ttftMs === null && chunk && (chunk.type === 'text-delta' || chunk.type === 'reasoning-delta' || chunk.type === 'block-start')) {
        ttftMs = Date.now() - startedAt
      }
      if (chunk && chunk.type === 'finish') finish = chunk.reason
    }
    const now = Date.now()
    if (finish && (finish.kind === 'error' || finish.kind === 'aborted')) {
      if (finish.kind === 'aborted' && jobSignal?.aborted) return null
      const failure = finish.failure || {}
      const verdict = classifyProbeFailure(failure.code, failure.message, timedOut)
      const retryAfter = Number(failure.providerRetryAfterMs)
      return makeHealthRecord(item, verdict.state, {
        code: verdict.code,
        detail: verdict.detail,
        latencyMs: now - startedAt,
        ttftMs,
        resetAt: Number.isFinite(retryAfter) && retryAfter > 0 ? now + retryAfter : undefined,
      })
    }
    if (timedOut) {
      return makeHealthRecord(item, 'timeout', { code: 'TIMEOUT', detail: `超过 ${Math.round(PROBE_TIMEOUT_MS / 1000)} 秒未响应`, latencyMs: now - startedAt })
    }
    return makeHealthRecord(item, 'available', {
      code: 'OK',
      detail: '已收到模型响应',
      latencyMs: now - startedAt,
      ttftMs,
    })
  } catch (error) {
    if (jobSignal?.aborted) return null
    const now = Date.now()
    const code = error?.code || error?.failure?.code || error?.name || ''
    const message = error?.message || String(error)
    const verdict = classifyProbeFailure(code, message, timedOut)
    return makeHealthRecord(item, verdict.state, {
      code: verdict.code,
      detail: verdict.detail,
      latencyMs: now - startedAt,
    })
  } finally {
    clearTimeout(timer)
    if (jobSignal) jobSignal.removeEventListener('abort', onJobAbort)
  }
}

function publicProbeJob(job) {
  return {
    id: job.id,
    state: job.state,
    total: job.total,
    done: job.done,
    keys: job.keys || job.items.map(item => item.key),
    results: { ...job.results },
    startedAt: job.startedAt,
    finishedAt: job.finishedAt,
  }
}

function cancelProbeJob(job) {
  if (!job || job.state !== 'running') return
  job.state = 'cancelled'
  job.finishedAt = Date.now()
  job.controller.abort()
}

async function runProbeJob(job, scope) {
  await loadHealthStore()
  let cursor = 0
  const worker = async () => {
    while (job.state === 'running') {
      const item = job.items[cursor]
      cursor += 1
      if (!item) return
      let record = null
      try {
        record = await probeOne(scope, item, job.controller.signal)
      } catch (error) {
        record = makeHealthRecord(item, 'unavailable', {
          code: error?.code || 'UNKNOWN',
          detail: error?.message || String(error),
        })
      }
      if (job.state !== 'running' || !record) continue
      job.results[item.key] = record
      job.done += 1
      healthCache[item.key] = record
      queueHealthSave()
    }
  }
  await Promise.all(Array.from({ length: Math.min(PROBE_CONCURRENCY, job.items.length) }, () => worker()))
  if (job.state === 'running') {
    job.state = 'done'
    job.finishedAt = Date.now()
  }
  if (activeProbeJob === job) activeProbeJob = null
  await flushHealthSave()
}

async function startProbeJob(scope, rawItems) {
  const items = []
  const seen = new Set()
  for (const raw of (Array.isArray(rawItems) ? rawItems : []).slice(0, PROBE_MAX_ITEMS)) {
    if (!raw || typeof raw !== 'object') continue
    const key = String(raw.key || '').slice(0, 200)
    const provider = String(raw.provider || '').slice(0, 120)
    const model = String(raw.model || '').slice(0, 220)
    if (!key || !provider || !model || seen.has(key)) continue
    seen.add(key)
    items.push({ key, provider, model })
  }
  if (items.length === 0) return null
  if (activeProbeJob) cancelProbeJob(activeProbeJob)
  const job = {
    id: `p${++probeJobSeq}-${Date.now().toString(36)}`,
    state: 'running',
    total: items.length,
    done: 0,
    results: {},
    items,
    keys: items.map(item => item.key),
    startedAt: Date.now(),
    finishedAt: null,
    controller: new AbortController(),
  }
  probeJobs.set(job.id, job)
  while (probeJobs.size > 8) {
    const oldest = probeJobs.keys().next().value
    if (oldest === job.id) break
    probeJobs.delete(oldest)
  }
  activeProbeJob = job
  void runProbeJob(job, scope).catch(error => {
    console.error('[dsh-model-atlas] probe job failed:', error)
    job.state = 'done'
    job.finishedAt = Date.now()
    if (activeProbeJob === job) activeProbeJob = null
  })
  return job
}

function readJsonBody(req, limit = PROBE_BODY_LIMIT) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    let done = false
    req.on('data', chunk => {
      if (done) return
      size += chunk.length
      if (size > limit) {
        done = true
        reject(new Error('body too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (done) return
      done = true
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'))
      } catch {
        reject(new Error('invalid json'))
      }
    })
    req.on('error', error => {
      if (done) return
      done = true
      reject(error)
    })
  })
}

async function handleProbe(req, res, scope) {
  if (!isTrustedRequest(req)) return sendJson(res, 403, { ok: false, error: 'forbidden' })
  const url = new URL(req.url || '/', 'http://localhost')
  if (req.method === 'GET') {
    try {
      const requested = url.searchParams.get('job')
      if (requested) {
        // Progress polling: job.results already carries every record that can
        // have changed, so skip loading and serializing the whole health store.
        const job = probeJobs.get(requested)
        sendJson(res, 200, { ok: true, job: job ? publicProbeJob(job) : null })
        return
      }
      const health = await loadHealthStore()
      const job = activeProbeJob
      sendJson(res, 200, { ok: true, health, job: job ? publicProbeJob(job) : null })
    } catch (error) {
      sendJson(res, 500, { ok: false, error: String(error?.message || error) })
    }
    return
  }
  if (req.method !== 'POST') {
    res.writeHead(405).end()
    return
  }
  let body
  try {
    body = await readJsonBody(req)
  } catch (error) {
    sendJson(res, 400, { ok: false, error: String(error?.message || error) })
    return
  }
  try {
    if (body?.action === 'probe') {
      const job = await startProbeJob(scope, body.items)
      if (!job) return sendJson(res, 400, { ok: false, error: '没有可探测的模型' })
      const health = await loadHealthStore()
      sendJson(res, 200, { ok: true, job: publicProbeJob(job), health })
      return
    }
    if (body?.action === 'cancel') {
      const job = body.jobId ? probeJobs.get(String(body.jobId)) : activeProbeJob
      cancelProbeJob(job)
      if (job) await flushHealthSave()
      sendJson(res, 200, { ok: true, job: job ? publicProbeJob(job) : null, health: await loadHealthStore() })
      return
    }
    sendJson(res, 400, { ok: false, error: 'unknown action' })
  } catch (error) {
    sendJson(res, 500, { ok: false, error: String(error?.message || error) })
  }
}

function sendJson(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(JSON.stringify(body))
}

export const internals = {
  isTrustedRequest,
  classifyProbeFailure,
  accountPrecheck,
  probeOne,
  startProbeJob,
  handleProbe,
  loadHealthStore,
}

export function apply(ctx) {
  if (typeof ctx?.inject !== 'function') return
  ctx.inject(['webServer'], (scope) => {
    try {
      scope.effect(() => scope.webServer.register({
        name: 'dsh-model-atlas-probe',
        kind: 'exact',
        path: PROBE_ROUTE,
        handler: (req, res) => handleProbe(req, res, scope),
      }), 'dsh-model-atlas: probe route')
    } catch (error) {
      console.error('[dsh-model-atlas] probe route skipped:', error)
    }
  })
}
