/**
 * Luogu input parsing and the small public-page reader used for the manifest.
 *
 * The import itself is performed by the hoj-luogu-import skill in its own
 * session. This module only recognises what the user pasted and prefetches the
 * training list / problem heading so the panel can show a manifest before the
 * skill starts.
 */

export const LUOGU_ORIGIN = 'https://www.luogu.com.cn'
export const DEFAULT_HOJ_ORIGIN = 'http://106.53.163.212'

const USER_AGENT = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36'
const MAX_INPUT_LENGTH = 500
const MAX_BATCH_INPUT_LENGTH = 5000
const MAX_BATCH_ITEMS = 100
const MAX_MANIFEST_PROBLEMS = 500

const DIFFICULTY_LABELS = [
  '暂无评定',
  '入门',
  '普及−',
  '普及/提高−',
  '普及+/提高',
  '提高+/省选−',
  '省选/NOI−',
  'NOI/NOI+/CTSC',
]

/** A readable failure of the public Luogu page read. */
export class LuoguFetchError extends Error {
  constructor(message) {
    super(message)
    this.name = 'LuoguFetchError'
  }
}

function isLuoguHost(hostname) {
  const host = String(hostname).toLowerCase()
  return host === 'luogu.com.cn' || host.endsWith('.luogu.com.cn')
}

function oneLine(value, max = 200) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
}

/** The difficulty label Luogu shows for its 0..7 scale. */
export function difficultyLabel(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return DIFFICULTY_LABELS[0]
  if (n >= 0 && n < DIFFICULTY_LABELS.length) return DIFFICULTY_LABELS[n]
  return `难度 ${n}`
}

/** Canonical spelling of a Luogu problem id. */
export function canonicalProblemId(token) {
  const text = String(token ?? '').trim()
  // AT_ ids keep their lowercase suffix on Luogu; other families are uppercase.
  if (/^at_/i.test(text)) return `AT_${text.slice(3)}`
  return text.toUpperCase()
}

function parseUrlLike(text, defaultProtocol = 'https:') {
  try {
    const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(text)
    const url = new URL(hasScheme ? text : `${defaultProtocol}//${text}`)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    return url
  } catch {
    return null
  }
}

/**
 * Recognise a Luogu training URL/ID or a single problem id.
 * @param {unknown} raw user input.
 * @returns {{ok: true, value: {kind: 'training'|'problem', trainingId?: string, problemId?: string, url: string}} | {ok: false, message: string}}
 */
export function parseLuoguInput(raw) {
  if (typeof raw !== 'string') {
    return { ok: false, message: '请输入洛谷题单链接、题单编号或题号。' }
  }
  const text = raw.trim()
  if (text === '') return { ok: false, message: '请输入洛谷题单链接、题单编号或题号。' }
  if (text.length > MAX_INPUT_LENGTH) return { ok: false, message: '输入过长，请只粘贴一条洛谷题单链接或题号。' }
  if (/\s/.test(text)) return { ok: false, message: '输入中包含空白字符，请只粘贴一条洛谷题单链接或题号。' }

  if (/^\d+$/.test(text)) {
    const id = text.replace(/^0+(?=\d)/, '')
    if (id === '0' || !Number.isSafeInteger(Number(id))) {
      return { ok: false, message: '题单编号无效。' }
    }
    return {
      ok: true,
      value: { kind: 'training', trainingId: id, url: `${LUOGU_ORIGIN}/training/${id}` },
    }
  }

  // A bare token such as P1001 or AT_abc123_a is a problem ID; check it before
  // URL parsing (new URL('https://P1001') would otherwise look like a host).
  if (/^[A-Za-z][A-Za-z0-9_]*$/.test(text) && /\d/.test(text)) {
    const pid = canonicalProblemId(text)
    return {
      ok: true,
      value: { kind: 'problem', problemId: pid, url: `${LUOGU_ORIGIN}/problem/${encodeURIComponent(pid)}` },
    }
  }

  const url = parseUrlLike(text)
  if (url !== null) {
    if (!isLuoguHost(url.hostname)) {
      return { ok: false, message: '只支持洛谷官方 (luogu.com.cn) 的题单或题目链接。' }
    }
    const training = url.pathname.match(/^\/training\/(\d+)(?:\/|$)/)
    if (training !== null) {
      const id = training[1].replace(/^0+(?=\d)/, '')
      if (id === '0' || !Number.isSafeInteger(Number(id))) {
        return { ok: false, message: '题单编号无效。' }
      }
      return {
        ok: true,
        value: { kind: 'training', trainingId: id, url: `${LUOGU_ORIGIN}/training/${id}` },
      }
    }
    const problem = url.pathname.match(/^\/problem\/([A-Za-z][A-Za-z0-9_]*)(?:\/|$)/)
    if (problem !== null) {
      const pid = canonicalProblemId(decodeURIComponent(problem[1]))
      return {
        ok: true,
        value: { kind: 'problem', problemId: pid, url: `${LUOGU_ORIGIN}/problem/${encodeURIComponent(pid)}` },
      }
    }
    return { ok: false, message: '链接不是洛谷官方题单或题目页，应形如 /training/100 或 /problem/P1001。' }
  }

  return { ok: false, message: '无法识别为洛谷官方题单链接、题单编号或题号。' }
}

/**
 * Parse one or more Luogu training IDs or problem IDs. Items may be separated
 * by whitespace, commas (ASCII or full width), semicolons or Chinese commas.
 * Duplicates are removed while preserving the first occurrence.
 * @param {unknown} raw user input.
 * @returns {{ok: true, values: Array<object>} | {ok: false, message: string}}
 */
export function parseLuoguInputs(raw) {
  if (typeof raw !== 'string') {
    return { ok: false, message: '请输入洛谷题单号或题号。' }
  }
  const text = raw.trim()
  if (text === '') return { ok: false, message: '请输入洛谷题单号或题号。' }
  if (text.length > MAX_BATCH_INPUT_LENGTH) {
    return { ok: false, message: '输入过长，最多 100 个题单号或题号。' }
  }
  const tokens = text.split(/[\s,，;；、]+/u).filter(token => token !== '')
  if (tokens.length > MAX_BATCH_ITEMS) {
    return { ok: false, message: `一次最多填写 ${MAX_BATCH_ITEMS} 个题单号或题号。` }
  }
  const values = []
  const seen = new Set()
  for (const token of tokens) {
    const parsed = parseLuoguInput(token)
    if (!parsed.ok) return { ok: false, message: `「${oneLine(token, 80)}」：${parsed.message}` }
    const value = parsed.value
    const key = value.kind === 'training'
      ? `training:${value.trainingId}`
      : `problem:${value.problemId}`
    if (seen.has(key)) continue
    seen.add(key)
    values.push(value)
  }
  return { ok: true, values }
}

/**
 * Recognise the optional target team link. A bare numeric gid is accepted as a
 * convenience and is assumed to belong to the Wuqu Alliance HOJ.
 * @param {unknown} raw user input.
 * @returns {{ok: true, value: null | {gid: number, url: string}} | {ok: false, message: string}}
 */
export function parseTeamLink(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: null }
  const text = String(raw).trim()
  if (text === '') return { ok: true, value: null }
  if (text.length > MAX_INPUT_LENGTH) return { ok: false, message: '团队链接过长。' }

  let gid
  let origin = DEFAULT_HOJ_ORIGIN
  if (/^\d+$/.test(text)) {
    gid = Number(text)
  } else {
    const url = parseUrlLike(text, 'http:')
    if (url === null) {
      return { ok: false, message: '无法识别团队链接，应形如 http://106.53.163.212/group/<gid>/contest。' }
    }
    const match = url.pathname.match(/^\/group\/(\d+)(?:\/|$)/)
    if (match === null) {
      return { ok: false, message: '团队链接中找不到 /group/<gid>，请粘贴团队比赛页链接。' }
    }
    gid = Number(match[1])
    origin = url.origin
  }
  if (!Number.isSafeInteger(gid) || gid <= 0) {
    return { ok: false, message: '团队编号无效。' }
  }
  return { ok: true, value: { gid, url: `${origin}/group/${gid}/contest` } }
}

function cookieHeader(jar) {
  return [...jar].map(([name, value]) => `${name}=${value}`).join('; ')
}

function absorbCookies(jar, headers) {
  let setCookies = []
  if (typeof headers.getSetCookie === 'function') {
    setCookies = headers.getSetCookie()
  } else {
    const single = headers.get('set-cookie')
    if (single) setCookies = [single]
  }
  for (const entry of setCookies) {
    const pair = String(entry).split(';', 1)[0]
    const eq = pair.indexOf('=')
    if (eq > 0) jar.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim())
  }
}

function describeFetchError(error) {
  if (error && (error.name === 'TimeoutError' || error.name === 'AbortError')) return '请求超时'
  return error && error.message ? String(error.message) : String(error)
}

/**
 * Read the JSON document embedded in a Luogu page (`#lentille-context`).
 *
 * Luogu answers a plain request with a self-redirect that plants a short-lived
 * cookie; the cookie jar is kept for the whole redirect chain, as the
 * hoj-luogu-import skill does with its curl cookie jar.
 *
 * @param {string} pageUrl absolute https Luogu page URL.
 * @param {{signal?: AbortSignal, timeoutMs?: number, fetchImpl?: typeof fetch}} [options]
 * @returns {Promise<object>} parsed lentille-context JSON.
 */
export async function fetchLuoguContext(pageUrl, options = {}) {
  const fetchImpl = options.fetchImpl ?? globalThis.fetch
  if (typeof fetchImpl !== 'function') throw new LuoguFetchError('当前环境没有可用的 HTTP 客户端。')
  const timeoutMs = options.timeoutMs ?? 30_000
  const timeout = AbortSignal.timeout(timeoutMs)
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout
  const jar = new Map()
  let current = pageUrl

  for (let hop = 0; hop < 6; hop += 1) {
    let response
    try {
      response = await fetchImpl(current, {
        method: 'GET',
        redirect: 'manual',
        signal,
        headers: {
          'user-agent': USER_AGENT,
          accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'accept-language': 'zh-CN,zh;q=0.9,en;q=0.7',
          ...(jar.size > 0 ? { cookie: cookieHeader(jar) } : {}),
        },
      })
    } catch (error) {
      throw new LuoguFetchError(`读取洛谷页面失败：${describeFetchError(error)}`)
    }
    absorbCookies(jar, response.headers)

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get('location')
      if (!location) throw new LuoguFetchError(`洛谷返回了 HTTP ${response.status}，但没有重定向地址。`)
      let next
      try {
        next = new URL(location, current)
      } catch {
        throw new LuoguFetchError('洛谷返回了无法解析的重定向地址。')
      }
      if (next.protocol !== 'https:' && next.protocol !== 'http:') {
        throw new LuoguFetchError('洛谷重定向到了不支持的地址。')
      }
      current = next.href
      continue
    }

    if (response.status === 403 || response.status === 429) {
      throw new LuoguFetchError(`洛谷返回 HTTP ${response.status}，可能触发了访问限制，请稍后重试。`)
    }
    if (!response.ok) throw new LuoguFetchError(`洛谷返回 HTTP ${response.status}。`)

    let html
    try {
      html = await response.text()
    } catch (error) {
      throw new LuoguFetchError(`读取洛谷页面内容失败：${describeFetchError(error)}`)
    }
    const match = html.match(/<script\s+id=["']lentille-context["']\s+type=["']application\/json["']\s*>([\s\S]*?)<\/script>/i)
    if (match === null) {
      throw new LuoguFetchError('洛谷页面中没有可读的题目数据（可能返回了验证页），请稍后重试。')
    }
    try {
      const parsed = JSON.parse(match[1])
      if (parsed === null || typeof parsed !== 'object') throw new Error('not an object')
      return parsed
    } catch {
      throw new LuoguFetchError('洛谷页面的题目数据无法解析，页面结构可能已变化。')
    }
  }
  throw new LuoguFetchError('洛谷页面重定向次数过多。')
}

function cleanProblem(entry) {
  if (entry === null || typeof entry !== 'object') return null
  const pid = canonicalProblemId(entry.pid)
  if (pid === '') return null
  const name = oneLine(entry.name, 200)
  const difficulty = Number.isFinite(entry.difficulty) ? Number(entry.difficulty) : 0
  return { pid, name, difficulty, difficultyLabel: difficultyLabel(difficulty) }
}

/**
 * Prefetch the user-visible manifest from the official Luogu pages.
 * @param {{kind: 'training', trainingId: string, url: string} | {kind: 'problem', problemId: string, url: string}} request
 * @param {{signal?: AbortSignal, timeoutMs?: number, fetchImpl?: typeof fetch}} [options]
 * @returns {Promise<object>} manifest stored on the run.
 */
export async function fetchLuoguManifest(request, options = {}) {
  if (request.kind === 'training') {
    const context = await fetchLuoguContext(`${LUOGU_ORIGIN}/training/${request.trainingId}`, options)
    const training = context?.data?.training
    if (training === null || typeof training !== 'object') {
      throw new LuoguFetchError('洛谷页面中没有该题单的数据，题单可能不存在。')
    }
    const rawProblems = Array.isArray(training.problems) ? training.problems : []
    const problems = rawProblems
      .map(cleanProblem)
      .filter(problem => problem !== null)
      .slice(0, MAX_MANIFEST_PROBLEMS)
    return {
      kind: 'training',
      refId: String(request.trainingId),
      title: oneLine(training.name, 200) || `洛谷题单 ${request.trainingId}`,
      sourceUrl: `${LUOGU_ORIGIN}/training/${request.trainingId}`,
      problemCount: rawProblems.length > 0 ? rawProblems.length : problems.length,
      problems,
      truncated: rawProblems.length > problems.length,
      fetchedAt: new Date().toISOString(),
    }
  }

  if (request.kind === 'problem') {
    const context = await fetchLuoguContext(`${LUOGU_ORIGIN}/problem/${encodeURIComponent(request.problemId)}`, options)
    const problem = context?.data?.problem
    if (problem === null || typeof problem !== 'object') {
      throw new LuoguFetchError('洛谷页面中没有该题目的数据，题号可能不存在。')
    }
    const cleaned = cleanProblem({ ...problem, pid: problem.pid ?? request.problemId })
    if (cleaned === null) throw new LuoguFetchError('洛谷页面中的题目数据缺少题号。')
    return {
      kind: 'problem',
      refId: cleaned.pid,
      title: `${cleaned.pid} ${cleaned.name}`.trim(),
      sourceUrl: `${LUOGU_ORIGIN}/problem/${encodeURIComponent(cleaned.pid)}`,
      problemCount: 1,
      problems: [cleaned],
      truncated: false,
      fetchedAt: new Date().toISOString(),
    }
  }

  throw new LuoguFetchError('未知的洛谷输入类型。')
}
