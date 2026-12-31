/**
 * Run orchestration for the Luogu → HOJ ZIP panel.
 *
 * A run: validates the selected input type and Luogu input, prefetches the
 * manifest, stores the run, starts one ordinary DSH session with the default
 * preset and model, and sends that session a prompt asking it to follow the
 * installed hoj-luogu-import skill's ZIP-export workflow. The session only
 * writes local files; the user uploads the resulting ZIP to HOJ manually.
 * Progress and the final receipt are read back from the session log; the
 * panel only reads this plugin's own history file.
 */

import { randomUUID } from 'node:crypto'
import { stat } from 'node:fs/promises'
import path from 'node:path'
import {
  fetchLuoguManifest,
  LuoguFetchError,
  parseLuoguInputs,
} from './luogu.js'
import { buildImportPrompt, normalizeProblemType, normalizeTestCaseCount } from './prompt.js'
import { extractStructuredResult, isSettled, summarizeEvents } from './session-summary.js'

const MAX_RUN_SUMMARY = 12_000
const MAX_ERROR_MESSAGE = 1_000
const MAX_ERRORS = 40
const MAX_ACTIVITIES = 30
const MAX_FORCE_RECONCILE = 30

/** An error whose message and HTTP status are meant for the panel. */
export class RunInputError extends Error {
  constructor(status, code, message, field) {
    super(message)
    this.name = 'RunInputError'
    this.status = status
    this.code = code
    this.field = field
  }
}

function clip(value, max) {
  const text = String(value ?? '')
  return text.length > max ? `${text.slice(0, max)}…` : text
}

function errorMessage(error) {
  if (error && typeof error === 'object' && typeof error.message === 'string') return error.message
  return String(error)
}

function outcomeStatus(outcome) {
  if (outcome === 'success') return 'completed'
  if (outcome === 'blocked') return 'blocked'
  if (outcome === 'failed') return 'failed'
  return null
}

function statusFromTurnEnd(kind, hasReceipt = false) {
  if (kind === 'completed') return hasReceipt ? 'completed' : 'ended'
  if (kind === 'blocked') return 'blocked'
  if (kind === 'error' || kind === 'aborted' || kind === 'max-tokens' || kind === 'interrupted') return 'failed'
  return hasReceipt ? 'completed' : 'ended'
}

/** Copy of a run safe to send to the browser (no internal bookkeeping). */
export function viewRun(run) {
  return {
    id: run.id,
    createdAt: run.createdAt,
    updatedAt: run.updatedAt,
    input: run.input,
    request: run.request,
    exportDir: run.exportDir ?? null,
    title: run.title,
    manifest: run.manifest,
    sessionId: run.sessionId ?? null,
    status: run.status,
    activities: Array.isArray(run.activities) ? run.activities : [],
    errors: Array.isArray(run.errors) ? run.errors : [],
    toolCalls: run.toolCalls ?? 0,
    turns: run.turns ?? 0,
    summary: run.summary ?? '',
    result: run.result ?? null,
  }
}

function signature(run) {
  return JSON.stringify({
    status: run.status,
    activities: run.activities,
    errors: run.errors,
    toolCalls: run.toolCalls,
    turns: run.turns,
    summary: run.summary,
    result: run.result,
  })
}

function addError(run, message, at = Date.now()) {
  const text = clip(String(message ?? '').trim(), MAX_ERROR_MESSAGE)
  if (text === '') return false
  if (run.errors.some(item => item.message === text)) return false
  run.errors.push({ at, message: text })
  if (run.errors.length > MAX_ERRORS) run.errors.splice(0, run.errors.length - MAX_ERRORS)
  return true
}

function normalizeSelectedPids(value) {
  if (value === undefined || value === null) return null
  if (!Array.isArray(value)) {
    throw new RunInputError(400, 'selected-pids-invalid', '要导入的洛谷题号格式无效。', 'selectedPids')
  }
  const pids = []
  const seen = new Set()
  for (const item of value) {
    if (typeof item !== 'string') {
      throw new RunInputError(400, 'selected-pids-invalid', '要导入的洛谷题号格式无效。', 'selectedPids')
    }
    const pid = item.trim()
    if (pid === '') continue
    const key = pid.toUpperCase()
    if (seen.has(key)) continue
    seen.add(key)
    pids.push(key)
  }
  if (pids.length === 0) {
    throw new RunInputError(400, 'selected-pids-required', '请至少选择一道要导入的题目。', 'selectedPids')
  }
  return pids
}

/** Merge one or more prefetched manifests without changing the item order. */
function combineLuoguManifests(parts) {
  const problems = []
  const seen = new Set()
  const sources = []
  let inputProblemCount = 0
  for (const { entry, manifest } of parts) {
    sources.push({
      kind: entry.kind,
      ...(entry.kind === 'training'
        ? { trainingId: entry.trainingId }
        : { problemId: entry.problemId }),
      title: manifest.title,
      sourceUrl: manifest.sourceUrl,
      problemCount: manifest.problemCount,
    })
    inputProblemCount += manifest.problemCount
    for (const problem of manifest.problems) {
      if (seen.has(problem.pid)) continue
      seen.add(problem.pid)
      problems.push(problem)
    }
  }
  const single = parts.length === 1
  return {
    kind: single ? parts[0].manifest.kind : 'batch',
    refId: single ? parts[0].manifest.refId : null,
    title: single
      ? parts[0].manifest.title
      : parts.map(part => part.manifest.title).join(' + '),
    sourceUrl: single ? parts[0].manifest.sourceUrl : null,
    problemCount: problems.length,
    inputProblemCount,
    duplicateProblemCount: Math.max(0, inputProblemCount - problems.length),
    problems,
    sources,
    truncated: parts.some(part => part.manifest.truncated),
    fetchedAt: new Date().toISOString(),
  }
}

/**
 * @param {{ctx: object, store: import('./store.js').RunStore, dataDir: string, lifetime?: AbortController}} options
 */
export function createRunService({ ctx, store, dataDir, lifetime }) {
  const inFlight = new Map()

  function defaultWorkingDirectory() {
    try {
      const directory = ctx.workingDirectory?.defaultDirectory
      if (typeof directory === 'string' && directory.trim() !== '') return directory
    } catch {
      // fall through to the plugin-owned fallback below
    }
    return path.join(dataDir, 'workspace')
  }

  function preferredWorkspace() {
    const cwd = defaultWorkingDirectory()
    let workspaceId
    let defaultDirectoryMatch
    try {
      const registry = optionalService('workspaceRegistry')
      for (const workspace of registry?.list?.() ?? []) {
        // In DSH 0.4 a workspace's default environment owns its main directory.
        // Keep its ID too, since several workspaces may start in that directory.
        let directory
        try {
          directory = workspace?.defaultEnvironmentId === undefined
            ? workspace?.path
            : registry.environments.mainDirectory(workspace.defaultEnvironmentId)
        } catch {
          continue
        }
        if (typeof directory !== 'string' || directory.trim() === '') continue
        if (workspace.title === 'default-workspace') return { cwd: directory, workspaceId: workspace.id }
        if (path.basename(directory) === 'default-workspace') {
          defaultDirectoryMatch ??= { cwd: directory, workspaceId: workspace.id }
        }
        if (directory === cwd) workspaceId ??= workspace.id
      }
    } catch {
      // fall back to the service default below
    }
    return defaultDirectoryMatch ?? { cwd, workspaceId }
  }

  function optionalService(name) {
    try {
      return typeof ctx.get === 'function' ? ctx.get(name) : undefined
    } catch {
      return undefined
    }
  }

  async function getSessionEvents(sessionId) {
    const sessions = optionalService('sessions')
    if (sessions && typeof sessions.get === 'function') {
      try {
        const live = sessions.get(sessionId)
        if (typeof live?.readEvents === 'function') return await live.readEvents()
        if (live && typeof live.snapshotEvents === 'function') return live.snapshotEvents()
      } catch {
        // fall back to the persisted read below
      }
    }
    const query = optionalService('sessionQuery')
    if (query && typeof query.readSession === 'function') {
      const snapshot = await query.readSession(sessionId)
      return Array.isArray(snapshot?.events) ? snapshot.events : null
    }
    return null
  }

  async function createSession({ cwd, workspaceId }) {
    if (workspaceId === undefined) {
      try {
        const registry = optionalService('workspaceRegistry')
        workspaceId = (await registry?.resolveByPath?.(cwd))?.id
      } catch {
        // Work without a Workspace; the session is still reachable from the panel.
      }
    }
    if (workspaceId !== undefined) {
      try {
        return await ctx.sessionController.create({ workspaceId })
      } catch (error) {
        // DSH reports attachment failures after creating the session in the
        // workspace's main directory. Retrying with cwd would create a second one.
        if (error?.code === 'session/workspace-attach-failed') {
          const sessionId = error.details?.sessionId
          if (typeof sessionId !== 'string' || !sessionId) throw error
          console.warn(`luogu-hoj-import: session ${sessionId} could not attach to workspace ${workspaceId}`)
          return { sessionId }
        }
        console.warn(`luogu-hoj-import: workspace session creation failed, using cwd instead: ${errorMessage(error)}`)
      }
    }
    return ctx.sessionController.create({ cwd })
  }

  /**
   * Set this run's session to HIGH reasoning without changing the user's
   * saved default model choice. The agent's runtime face is available through
   * the `agents` service once the session has been created.
   */
  function applyHighReasoning(run) {
    try {
      const agents = optionalService('agents')
      const agent = agents && typeof agents.get === 'function' ? agents.get(run.sessionId) : undefined
      const current = agent && agent.model && typeof agent.model.current === 'function'
        ? agent.model.current()
        : undefined
      if (!current || typeof current.provider !== 'string' || typeof current.model !== 'string') {
        return false
      }
      agent.model.select({ ...current, reasoningEffort: 'high' })
      run.modelSelection = { ...current, reasoningEffort: 'high' }
      return true
    } catch (error) {
      console.warn(`luogu-hoj-import: could not set HIGH reasoning: ${errorMessage(error)}`)
      return false
    }
  }

  function mergeSummaryErrors(run, summaryErrors) {
    let changed = false
    for (const error of summaryErrors) {
      if (addError(run, error.message, error.at ?? Date.now())) changed = true
    }
    return changed
  }

  async function doReconcile(run) {
    if (typeof run.sessionId !== 'string' || run.sessionId === '') return false
    let events
    try {
      events = await getSessionEvents(run.sessionId)
    } catch (error) {
      console.warn(`luogu-hoj-import: could not read session ${run.sessionId}: ${errorMessage(error)}`)
      return false
    }
    if (!Array.isArray(events)) return false

    const before = signature(run)
    const summary = summarizeEvents(events)
    mergeSummaryErrors(run, summary.errors)

    run.activities = summary.activities.slice(-MAX_ACTIVITIES)
    run.toolCalls = summary.toolCalls
    run.turns = summary.turnStarts
    run.summary = clip(summary.lastAssistantText, MAX_RUN_SUMMARY)

    if (isSettled(summary)) {
      const receipt = extractStructuredResult(summary.lastAssistantText)
      if (receipt !== null) {
        receipt.summary = clip(receipt.summary, MAX_RUN_SUMMARY)
        run.result = receipt
        for (const message of receipt.errors) addError(run, message, Date.now())
        const byOutcome = outcomeStatus(receipt.outcome)
        run.status = byOutcome ?? statusFromTurnEnd(summary.lastTurnEndKind, true)
        if (run.endedAt === undefined) run.endedAt = Date.now()
      } else {
        run.status = statusFromTurnEnd(summary.lastTurnEndKind, false)
        if (run.endedAt === undefined) run.endedAt = Date.now()
      }
    } else if (summary.lastTurnStartSeq >= 0) {
      run.status = 'running'
      run.endedAt = undefined
    } else {
      // The prompt was accepted but the first turn has not started yet.
      if (run.status === 'starting') run.status = 'running'
      run.endedAt = undefined
    }

    const changed = signature(run) !== before
    if (changed) run.updatedAt = Date.now()
    return changed
  }

  /** Reconcile one run, serialising concurrent reads of the same session. */
  function reconcileRun(run) {
    const existing = inFlight.get(run.id)
    if (existing !== undefined) return existing
    const promise = doReconcile(run)
      .catch((error) => {
        console.warn(`luogu-hoj-import: reconcile failed: ${errorMessage(error)}`)
        return false
      })
      .finally(() => { inFlight.delete(run.id) })
    inFlight.set(run.id, promise)
    return promise
  }

  async function reconcileAll(force = false) {
    await store.load()
    let changed = false
    const runs = store.runs
    for (let index = 0; index < runs.length; index += 1) {
      const run = runs[index]
      if (typeof run.sessionId !== 'string' || run.sessionId === '') continue
      const active = run.status === 'starting' || run.status === 'running'
      if (!active && !(force && index < MAX_FORCE_RECONCILE)) continue
      try {
        if (await reconcileRun(run)) changed = true
      } catch (error) {
        console.warn(`luogu-hoj-import: could not reconcile run ${run.id}: ${errorMessage(error)}`)
      }
    }
    if (changed) await store.save()
    return changed
  }

  async function resolveImport(body) {
    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
      throw new RunInputError(400, 'bad-request', '请求内容无效。')
    }

    const mode = body.mode
    if (mode !== 'training' && mode !== 'problem') {
      throw new RunInputError(400, 'mode-invalid', '请先选择「题单」或「题号」。', 'luogu')
    }

    const problemType = normalizeProblemType(body.problemType)
    if (problemType === null) {
      throw new RunInputError(400, 'problem-type-invalid', '题目类型只能选择 ACM 或 OI。', 'problemType')
    }
    const testCaseCount = normalizeTestCaseCount(body.testCaseCount)
    if (testCaseCount === null) {
      throw new RunInputError(400, 'test-case-count-invalid', '测试点数量必须是 5–20 的整数。', 'testCaseCount')
    }
    const requestedPids = normalizeSelectedPids(body.selectedPids)

    const parsed = parseLuoguInputs(body.input)
    if (!parsed.ok) throw new RunInputError(400, 'luogu-input-invalid', parsed.message, 'luogu')
    const inputs = parsed.values
    if (inputs.some(input => input.kind !== mode)) {
      const message = mode === 'training'
        ? '「题单」类型只能填写题单号或题单链接。'
        : '「题号」类型只能填写洛谷题号或题目链接。'
      throw new RunInputError(400, 'luogu-kind-mismatch', message, 'luogu')
    }

    const parts = []
    for (const entry of inputs) {
      try {
        const fetched = await fetchLuoguManifest(entry, { signal: lifetime?.signal })
        parts.push({ entry, manifest: fetched })
      } catch (error) {
        if (error instanceof LuoguFetchError) {
          const label = entry.kind === 'training'
            ? `题单 ${entry.trainingId}`
            : `题号 ${entry.problemId}`
          throw new RunInputError(502, 'luogu-fetch-failed', `${label}：${error.message}`, 'luogu')
        }
        throw error
      }
    }
    const combined = combineLuoguManifests(parts)
    const availableProblemCount = combined.problemCount
    let selectedProblems = combined.problems
    if (requestedPids !== null) {
      const availableByPid = new Map()
      for (const problem of combined.problems) {
        if (!problem || typeof problem.pid !== 'string' || problem.pid.trim() === '') continue
        availableByPid.set(problem.pid.trim().toUpperCase(), problem)
      }
      const missing = requestedPids.filter(pid => !availableByPid.has(pid))
      if (missing.length > 0) {
        throw new RunInputError(400, 'selected-pids-unknown', `以下题号不在解析出的题目清单中：${missing.join('、')}。`, 'selectedPids')
      }
      const wanted = new Set(requestedPids)
      selectedProblems = combined.problems.filter(problem => wanted.has(String(problem?.pid ?? '').trim().toUpperCase()))
    }
    const selectedPids = selectedProblems.map(problem => String(problem.pid).trim().toUpperCase())
    const manifest = {
      ...combined,
      problems: selectedProblems,
      problemCount: selectedProblems.length,
      availableProblemCount,
      unselectedProblemCount: availableProblemCount - selectedProblems.length,
    }

    const workspace = preferredWorkspace()
    const exportDir = path.join(workspace.cwd, 'hoj_luogu_exports')
    const entries = parts.map(({ entry, manifest: item }) => ({
      ...entry,
      title: item.title,
      problemCount: item.problemCount,
    }))
    const request = {
      kind: entries.length === 1 ? entries[0].kind : 'batch',
      entries,
      problemType,
      testCaseCount,
      selectedPids,
      exportDir,
    }
    if (entries.length === 1) request.sourceUrl = entries[0].url

    return {
      mode,
      problemType,
      testCaseCount,
      input: {
        luogu: clip(typeof body.input === 'string' ? body.input.trim() : '', 5000),
        mode,
        problemType,
        testCaseCount,
        selectedPids,
      },
      request,
      manifest,
      exportDir,
      workspace,
    }
  }

  async function previewRun(body) {
    const resolved = await resolveImport(body)
    return {
      title: resolved.manifest.title,
      input: resolved.input,
      request: resolved.request,
      exportDir: resolved.exportDir,
      manifest: resolved.manifest,
    }
  }

  async function createRun(body) {
    await store.load()
    const resolved = await resolveImport(body)
    const now = Date.now()
    const run = {
      id: `run-${randomUUID()}`,
      createdAt: now,
      updatedAt: now,
      input: resolved.input,
      exportDir: resolved.exportDir,
      request: resolved.request,
      title: resolved.manifest.title,
      manifest: resolved.manifest,
      sessionId: null,
      status: 'starting',
      activities: [],
      errors: [],
      toolCalls: 0,
      turns: 0,
      summary: '',
      result: null,
    }

    return launchRun(run, resolved.workspace)
  }

  async function launchRun(run, workspace) {
    await store.add(run)
    try {
      const created = await createSession(workspace)
      if (!created || typeof created.sessionId !== 'string' || created.sessionId === '') {
        throw new Error('sessionController.create 没有返回 sessionId')
      }
      run.sessionId = created.sessionId
      run.updatedAt = Date.now()
      await store.save()

      // Code-generation and test-data work benefits from deeper reasoning than
      // the default MAX; HIGH is a good balance of quality and latency.
      applyHighReasoning(run)

      // A readable title helps find this run's conversation in the session list.
      try {
        if (typeof ctx.sessionController.rename === 'function') {
          await ctx.sessionController.rename({
            sessionId: run.sessionId,
            title: clip(`洛谷 ZIP：${run.title}`, 80),
          })
        }
      } catch {
        // Naming is best effort; the run still works with the session's default title.
      }

      const signal = lifetime !== undefined
        ? AbortSignal.any([lifetime.signal, AbortSignal.timeout(60_000)])
        : AbortSignal.timeout(60_000)
      await ctx.sessionController.prompt({
        requestId: randomUUID(),
        sessionId: run.sessionId,
        mode: 'queue',
        content: [{ type: 'text', text: buildImportPrompt({ run }) }],
      }, signal)
      if (run.status === 'starting') run.status = 'running'
      run.updatedAt = Date.now()
    } catch (error) {
      addError(run, `${run.sessionId === null ? '创建执行会话失败' : '发送执行指令失败'}：${errorMessage(error)}`)
      run.status = 'failed'
      run.updatedAt = Date.now()
      await store.save()
    }

    await store.save()
    await reconcileRun(run)
    await store.save()
    return run
  }

  async function getState({ force = false } = {}) {
    await store.load()
    await reconcileAll(force)
    return {
      runs: store.runs.map(viewRun),
      serverTime: Date.now(),
    }
  }

  /**
   * Return the ZIP reported by a completed run, if it still exists.
   * Only the local owner-authenticated download route calls this.
   */
  async function getZipArtifact(runId) {
    await store.load()
    const run = store.runs.find(item => item.id === runId)
    const zipPath = run?.result?.zipPath
    if (typeof zipPath !== 'string' || zipPath.trim() === '') return null
    const resolved = path.resolve(zipPath)
    if (!path.isAbsolute(zipPath) || path.extname(resolved).toLowerCase() !== '.zip') return null
    try {
      const info = await stat(resolved)
      if (!info.isFile()) return null
      return { path: resolved, name: path.basename(resolved), size: info.size }
    } catch {
      return null
    }
  }

  return { previewRun, createRun, getState, reconcileRun, getZipArtifact }
}
