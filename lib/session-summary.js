/**
 * Pure helpers that turn a Session event log into the progress information the
 * panel displays: recent tool activity, errors, the last assistant text and the
 * optional structured receipt appended to that text.
 */

const MAX_TEXT = 60_000
const MAX_SUMMARY = 16_000
const MAX_ACTIVITIES = 30
const MAX_ERRORS = 20

function clip(value, max) {
  const text = String(value ?? '')
  return text.length > max ? `${text.slice(0, max)}…` : text
}

function oneLine(value, max = 160) {
  return clip(String(value ?? '').replace(/\s+/g, ' ').trim(), max)
}

/** Concatenate the text blocks of a message content array. */
export function textOfContent(content) {
  if (!Array.isArray(content)) return ''
  const parts = []
  for (const block of content) {
    if (block && block.type === 'text' && typeof block.text === 'string') parts.push(block.text)
  }
  return parts.join('\n')
}

/**
 * A short, readable synopsis for one tool call, without dumping its payload
 * into the activity list.
 * @param {string} name tool name.
 * @param {string} argumentsText JSON arguments as stored on the event.
 * @returns {string}
 */
export function describeToolCall(name, argumentsText) {
  let args
  try {
    args = JSON.parse(argumentsText)
  } catch {
    args = null
  }
  if (args !== null && typeof args === 'object') {
    const candidates = []
    if (name === 'bash' || name === 'shell') candidates.push(args.description, args.command)
    else if (name === 'read' || name === 'write' || name === 'edit' || name === 'apply_patch') {
      candidates.push(args.description, args.file_path, args.path)
    } else if (name === 'skill') candidates.push(args.name, args.description)
    else candidates.push(args.description, args.query, args.path, args.name, args.title, args.id, args.command)
    for (const candidate of candidates) {
      if (typeof candidate === 'string' && candidate.trim() !== '') return oneLine(candidate)
    }
  }
  const fallback = oneLine(argumentsText)
  return fallback === '' ? '' : fallback
}

function errorFromToolResult(data) {
  const message = data?.message
  if (!data?.error && message?.isError !== true) return null
  const body = textOfContent(message?.content).trim()
  if (body !== '') return clip(body, 500)
  if (data.error) {
    const reason = data.error.reason ?? data.error.code ?? data.error.name
    if (reason) return `工具执行出错：${oneLine(reason, 300)}`
    return '工具执行出错。'
  }
  return '工具执行出错。'
}

function turnEndError(reason) {
  if (!reason || typeof reason !== 'object') return null
  switch (reason.kind) {
    case 'error':
      return `模型请求失败：${oneLine(reason.error?.message ?? reason.error?.code ?? '未知错误', 400)}`
    case 'aborted':
      return '执行被中止。'
    case 'max-tokens':
      return '模型输出达到上限，执行未完成。'
    case 'interrupted':
      return '执行被中断。'
    case 'blocked':
      return '执行被阻塞。'
    default:
      return null
  }
}

/**
 * Fold the interesting Session events into a compact snapshot. The function is
 * pure and permissive: unknown event types and malformed payloads are ignored.
 * @param {readonly object[]} events session events in ascending seq order.
 * @returns {object} summary consumed by the service.
 */
export function summarizeEvents(events) {
  const result = {
    turnStarts: 0,
    toolCalls: 0,
    lastTurnStartSeq: -1,
    lastTurnEndSeq: -1,
    lastTurnEndKind: null,
    lastTurnEndReason: null,
    lastAssistantText: '',
    activities: [],
    errors: [],
    lastSeq: 0,
  }
  if (!Array.isArray(events)) return result

  const activities = []
  const errors = []

  for (const event of events) {
    if (!event || typeof event.type !== 'string') continue
    if (typeof event.seq === 'number' && event.seq > result.lastSeq) result.lastSeq = event.seq

    if (event.type === 'turn/start') {
      result.turnStarts += 1
      result.lastTurnStartSeq = event.seq
    } else if (event.type === 'turn/end') {
      result.lastTurnEndSeq = event.seq
      result.lastTurnEndReason = event.data?.reason ?? null
      result.lastTurnEndKind = event.data?.reason?.kind ?? null
      const message = turnEndError(event.data?.reason)
      if (message !== null) errors.push({ seq: event.seq, at: event.time ?? null, message })
    } else if (event.type === 'tool/call') {
      result.toolCalls += 1
      const name = typeof event.data?.name === 'string' ? event.data.name : 'tool'
      activities.push({
        seq: event.seq,
        at: event.time ?? null,
        name,
        detail: describeToolCall(name, event.data?.arguments ?? ''),
      })
    } else if (event.type === 'tool/result') {
      const message = errorFromToolResult(event.data)
      if (message !== null) errors.push({ seq: event.seq, at: event.time ?? null, message })
    } else if (event.type === 'assistant/message') {
      const text = textOfContent(event.data?.message?.content).trim()
      if (text !== '') result.lastAssistantText = text
    }
  }

  result.activities = activities.slice(-MAX_ACTIVITIES)
  result.errors = errors.slice(-MAX_ERRORS)
  return result
}

/** Whether a session has settled: its latest turn has ended. */
export function isSettled(summary) {
  return summary.lastTurnEndSeq >= 0 && summary.lastTurnEndSeq > summary.lastTurnStartSeq
}

function asText(value, max = 400) {
  if (typeof value === 'string') return clip(value.trim(), max)
  if (value === null || value === undefined) return ''
  try {
    return clip(JSON.stringify(value), max)
  } catch {
    return clip(String(value), max)
  }
}

function safeUrl(value) {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

function normalizeContest(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null
  const cid = typeof value.cid === 'number' && Number.isFinite(value.cid)
    ? value.cid
    : (typeof value.cid === 'string' && value.cid.trim() !== '' ? value.cid.trim() : null)
  const title = asText(value.title, 200)
  const url = safeUrl(value.url)
  if (cid === null && title === '' && url === null) return null
  return { cid, title, url }
}

function normalizeProblem(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null
  const pid = asText(value.pid, 80)
  const problemId = asText(value.problemId, 100)
  if (pid === '' && problemId === '') return null
  const hojIdRaw = value.hojId ?? value.id ?? value.pidInternal
  const hojId = typeof hojIdRaw === 'number' && Number.isFinite(hojIdRaw)
    ? hojIdRaw
    : (typeof hojIdRaw === 'string' && hojIdRaw.trim() !== '' ? hojIdRaw.trim() : null)
  const displayRaw = value.contestDisplayId ?? value.displayId ?? value.displayID
  const contestDisplayId = typeof displayRaw === 'string' && displayRaw.trim() !== '' ? displayRaw.trim() : null
  return {
    pid,
    problemId,
    title: asText(value.title ?? value.name, 300),
    hojId,
    contestDisplayId,
    reused: value.reused === true,
    verified: value.verified === true,
  }
}

function normalizeVerification(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null
  const name = asText(value.name ?? value.label ?? value.check, 200)
  if (name === '' && value.ok === undefined) return null
  return {
    name: name === '' ? '验证项' : name,
    ok: value.ok === true,
    detail: asText(value.detail ?? value.message ?? '', 500),
  }
}

function normalizeCount(value) {
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0) return value
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) return Number(value.trim())
  return null
}

function hasReceiptShape(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false
  return Object.prototype.hasOwnProperty.call(value, 'outcome')
    || (Array.isArray(value.problems) && (Object.prototype.hasOwnProperty.call(value, 'contest')
      || Object.prototype.hasOwnProperty.call(value, 'verification')))
}

function tryParseReceipt(text) {
  try {
    const value = JSON.parse(text)
    return hasReceiptShape(value) ? value : null
  } catch {
    return null
  }
}

function normalizeReceipt(value, summaryText) {
  const outcome = value.outcome === 'success' || value.outcome === 'blocked' || value.outcome === 'failed'
    ? value.outcome
    : null
  const problems = Array.isArray(value.problems)
    ? value.problems.map(normalizeProblem).filter(problem => problem !== null)
    : []
  const verification = Array.isArray(value.verification)
    ? value.verification.map(normalizeVerification).filter(item => item !== null)
    : []
  const errors = Array.isArray(value.errors)
    ? value.errors.map(item => asText(item, 600)).filter(Boolean)
    : (typeof value.errors === 'string' && value.errors.trim() !== '' ? [asText(value.errors, 600)] : [])
  const zip = value.zip !== null && typeof value.zip === 'object' && !Array.isArray(value.zip) ? value.zip : {}
  return {
    outcome,
    contest: normalizeContest(value.contest),
    zipPath: asText(value.zipPath ?? zip.path ?? zip.zipPath ?? '', 1200),
    zipSha256: asText(value.zipSha256 ?? zip.sha256 ?? zip.zipSha256 ?? '', 128).toLowerCase(),
    problemCount: normalizeCount(value.problemCount ?? zip.problemCount) ?? problems.length,
    testCaseCount: normalizeCount(value.testCaseCount ?? zip.testCaseCount),
    problems,
    verification,
    errors,
    summary: summaryText,
  }
}

/**
 * Find the receipt in the final assistant text. The last valid fenced JSON
 * block wins; a message that is only a JSON object is accepted as a fallback.
 * The block is removed from the displayed prose summary.
 *
 * @param {string} text final assistant message text.
 * @returns {null | {outcome: string|null, contest: object|null, problems: object[], verification: object[], errors: string[], summary: string}}
 */
export function extractStructuredResult(text) {
  if (typeof text !== 'string' || text.trim() === '') return null
  let match = null
  let receipt = null
  const fence = /```[ \t]*(?:json)?[ \t]*\r?\n?([\s\S]*?)```/gi
  let candidate
  while ((candidate = fence.exec(text)) !== null) {
    const raw = candidate[1].trim()
    if (raw === '') continue
    const value = tryParseReceipt(raw)
    if (value !== null) {
      match = candidate
      receipt = value
    }
  }
  if (receipt === null) {
    const trimmed = text.trim()
    const value = tryParseReceipt(trimmed)
    if (value !== null) {
      return normalizeReceipt(value, '')
    }
    return null
  }
  // Remove every valid receipt block from the prose. Earlier blocks may be
  // obsolete receipts from an interrupted attempt; leaving them in the
  // "full reply" would make the displayed history look contradictory.
  const cleaned = text.replace(
    /```[ \t]*(?:json)?[ \t]*\r?\n?([\s\S]*?)```/gi,
    (full, raw) => (tryParseReceipt(String(raw).trim()) !== null ? '' : full),
  )
  const summary = cleaned.replace(/\n{3,}/g, '\n\n').trim()
  return normalizeReceipt(receipt, clip(summary, MAX_SUMMARY))
}

export const LIMITS = { MAX_TEXT, MAX_SUMMARY, MAX_ACTIVITIES, MAX_ERRORS }
