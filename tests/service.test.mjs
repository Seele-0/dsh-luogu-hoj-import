import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createRunService, viewRun } from '../lib/service.js'
import { RunStore } from '../lib/store.js'

function htmlWith(context) {
  return `<!DOCTYPE html><html><head><script id="lentille-context" type="application/json">${JSON.stringify(context)}</script></head><body></body></html>`
}

const trainingContext = {
  data: {
    training: {
      id: 100,
      name: '【入门1】顺序结构',
      problems: [
        { pid: 'B2002', name: 'Hello,World!', difficulty: 1 },
        { pid: 'P1001', name: 'A+B Problem', difficulty: 1 },
      ],
    },
  },
}

const receipt = {
  outcome: 'success',
  zipPath: '/tmp/hoj_luogu_training_100.zip',
  zipSha256: 'a'.repeat(64),
  problemCount: 2,
  testCaseCount: 20,
  problems: [
    { pid: 'B2002', problemId: 'LUOGU-B2002', title: 'Hello,World!', verified: true },
    { pid: 'P1001', problemId: 'LUOGU-P1001', title: 'A+B Problem', verified: true },
  ],
  verification: [{ name: '本地参考解验证', ok: true, detail: '2 题，20 个测试点' }],
  errors: [],
}

function sessionEventsWithReceipt(zipPath = receipt.zipPath) {
  return [
    { type: 'turn/start', seq: 1, time: 1, data: { turn: 1 } },
    { type: 'tool/call', seq: 2, time: 2, data: { name: 'bash', arguments: JSON.stringify({ description: '读取题单' }) } },
    { type: 'tool/result', seq: 3, time: 3, data: { message: { isError: true, content: [{ type: 'text', text: '一次可恢复的工具错误' }] } } },
    {
      type: 'assistant/message', seq: 4, time: 4,
      data: { message: { content: [{ type: 'text', text: `已完成 ZIP 生成。\n\n\`\`\`json\n${JSON.stringify({ ...receipt, zipPath })}\n\`\`\`` }] } },
    },
    { type: 'turn/end', seq: 5, time: 5, data: { reason: { kind: 'completed' } } },
  ]
}

test('createRun prefetches the manifest, starts a ZIP session and reconciles the receipt', async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'lhi-service-'))
  const store = new RunStore(path.join(temp, 'runs.json'))
  const calls = { create: [], prompt: [], rename: [] }
  const modelSelections = []
  let events = []
  const ctx = {
    workingDirectory: { defaultDirectory: temp },
    sessionController: {
      async create(request) {
        calls.create.push(request)
        return { sessionId: 'session-test-1' }
      },
      async rename(request) { calls.rename.push(request) },
      async prompt(request, signal) {
        assert.ok(signal instanceof AbortSignal)
        calls.prompt.push(request)
        return { accepted: true }
      },
    },
    get(name) {
      if (name === 'agents') {
        return {
          get(sessionId) {
            if (sessionId !== 'session-test-1') return undefined
            return {
              model: {
                current: () => ({ provider: 'deepseek-account', model: 'deepseek-flash', reasoningEffort: 'max' }),
                select(selection) { modelSelections.push(selection) },
              },
            }
          },
        }
      }
      if (name === 'sessionQuery') {
        return { async readSession() { return { events } } }
      }
      return undefined
    },
  }
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => new Response(htmlWith(trainingContext), { status: 200 })
  try {
    const service = createRunService({ ctx, store, dataDir: temp, lifetime: new AbortController() })
    const run = await service.createRun({
      mode: 'training',
      input: 'https://www.luogu.com.cn/training/100',
    })

    assert.equal(run.title, '【入门1】顺序结构')
    assert.equal(run.manifest.problemCount, 2)
    assert.equal(run.request.kind, 'training')
    assert.equal(run.input.problemType, 'acm')
    assert.equal(run.request.problemType, 'acm')
    assert.equal(run.input.testCaseCount, 10)
    assert.equal(run.request.testCaseCount, 10)
    assert.equal('team' in run.request, false)
    assert.equal('team' in run.input, false)
    assert.equal(run.exportDir, path.join(temp, 'hoj_luogu_exports'))
    assert.equal(run.sessionId, 'session-test-1')
    assert.equal(calls.create.length, 1)
    assert.deepEqual(calls.create[0], { cwd: temp })
    assert.deepEqual(modelSelections, [
      { provider: 'deepseek-account', model: 'deepseek-flash', reasoningEffort: 'high' },
    ])
    assert.equal(run.modelSelection.reasoningEffort, 'high')
    assert.equal(calls.rename[0].sessionId, 'session-test-1')
    assert.match(calls.rename[0].title, /洛谷 ZIP/)
    assert.equal(calls.prompt.length, 1)
    assert.equal(calls.prompt[0].sessionId, 'session-test-1')
    assert.equal(calls.prompt[0].mode, 'queue')
    assert.match(calls.prompt[0].content[0].text, /hoj-luogu-import/)
    assert.match(calls.prompt[0].content[0].text, /只生成 ZIP/)
    assert.match(calls.prompt[0].content[0].text, /hoj_luogu_exports/)
    assert.match(calls.prompt[0].content[0].text, /"zipPath"/)
    assert.match(calls.prompt[0].content[0].text, /题目类型：ACM/)
    assert.match(calls.prompt[0].content[0].text, /每题测试点数量：10 个/)
    assert.match(calls.prompt[0].content[0].text, /每题生成 10 个测试点/)
    assert.match(calls.prompt[0].content[0].text, /`problem\.type` 写 `0`/)
    assert.doesNotMatch(calls.prompt[0].content[0].text, /gid=1234|目标团队链接/)

    // Before any turn starts the run is already active; the page can render it.
    assert.ok(['starting', 'running'].includes(run.status))

    events = sessionEventsWithReceipt()
    const state = await service.getState({ force: true })
    const viewed = state.runs[0]
    assert.equal(viewed.status, 'completed')
    assert.equal(viewed.result.outcome, 'success')
    assert.equal(viewed.result.zipPath, receipt.zipPath)
    assert.equal(viewed.result.zipSha256, receipt.zipSha256)
    assert.equal(viewed.result.problemCount, 2)
    assert.equal(viewed.result.testCaseCount, 20)
    assert.equal(viewed.result.problems[0].problemId, 'LUOGU-B2002')
    assert.equal(viewed.result.problems[0].title, 'Hello,World!')
    assert.equal(viewed.result.verification[0].ok, true)
    assert.equal(viewed.activities[0].name, 'bash')
    assert.equal(viewed.activities[0].detail, '读取题单')
    assert.ok(viewed.errors.some(error => error.message === '一次可恢复的工具错误'))
    assert.equal(viewed.toolCalls, 1)
    assert.equal(viewed.summary.includes('已完成 ZIP 生成'), true)

    // A second read of unchanged events must be idempotent (no duplicate errors or changes).
    const snapshot = JSON.stringify(viewRun(store.runs[0]))
    await service.getState({ force: true })
    assert.equal(JSON.stringify(viewRun(store.runs[0])), snapshot)
    assert.equal(store.runs[0].errors.filter(error => error.message === '一次可恢复的工具错误').length, 1)

    // History was persisted.
    const reopened = new RunStore(path.join(temp, 'runs.json'))
    const loaded = await reopened.load()
    assert.equal(loaded.length, 1)
    assert.equal(loaded[0].result.zipPath, receipt.zipPath)

    // The download helper only returns an existing regular .zip file.
    const zipFile = path.join(temp, 'export.zip')
    await writeFile(zipFile, Buffer.from('fake zip bytes'))
    store.runs[0].result.zipPath = zipFile
    await store.save()
    const artifact = await service.getZipArtifact(store.runs[0].id)
    assert.equal(artifact.name, 'export.zip')
    assert.equal(artifact.size, 14)
    assert.equal(await service.getZipArtifact('run-does-not-exist'), null)

    // A captured prompt is also accepted without a cached force refresh if the run is active.
    events = [
      { type: 'turn/start', seq: 1, time: 1, data: { turn: 1 } },
    ]
    store.runs[0].status = 'running'
    store.runs[0].result = null
    const activeState = await service.getState()
    assert.equal(activeState.runs[0].status, 'running')
  } finally {
    globalThis.fetch = originalFetch
  }
})

async function workspaceFixture(t, create = async () => ({ sessionId: 'workspace-session' })) {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'lhi-workspace-'))
  t.after(() => rm(temp, { recursive: true, force: true }))
  t.mock.method(globalThis, 'fetch', async () => new Response(htmlWith(trainingContext)))
  const registry = {}
  const controller = {
    create: t.mock.fn(create),
    prompt: t.mock.fn(async () => ({ accepted: true })),
  }
  const ctx = {
    workingDirectory: { defaultDirectory: temp },
    sessionController: controller,
    get: name => name === 'workspaceRegistry' ? registry : undefined,
  }
  const store = new RunStore(path.join(temp, 'runs.json'))
  const service = createRunService({ ctx, store, dataDir: temp })
  return { temp, registry, controller, service }
}

test('DSH 0.4 keeps the chosen workspace ID when environments share a main directory', async t => {
  const { temp, registry, controller, service } = await workspaceFixture(t)
  const cwd = path.join(temp, 'default-workspace')
  const workspaces = [
    { id: 'other', title: 'other', defaultEnvironmentId: 'env-other' },
    { id: 'default', title: 'default-workspace', defaultEnvironmentId: 'env-default' },
  ]
  registry.list = () => workspaces
  registry.environments = { mainDirectory: id => ['env-other', 'env-default'].includes(id) ? cwd : undefined }
  registry.resolveByPath = async () => workspaces[0]
  const request = { mode: 'training', input: '100' }
  const exportDir = path.join(cwd, 'hoj_luogu_exports')
  assert.equal((await service.previewRun(request)).exportDir, exportDir)
  const run = await service.createRun(request)
  assert.deepEqual(controller.create.mock.calls[0].arguments, [{ workspaceId: 'default' }])
  assert.equal(run.exportDir, exportDir)
  assert.ok(controller.prompt.mock.calls[0].arguments[0].content[0].text.includes(exportDir))
})

test('DSH 0.3 still finds a renamed default workspace by its path', async t => {
  const { temp, registry, controller, service } = await workspaceFixture(t)
  const cwd = path.join(temp, 'default-workspace')
  registry.list = () => [{ id: 'legacy', title: 'renamed', path: cwd }]
  const run = await service.createRun({ mode: 'training', input: '100' })
  assert.equal(run.exportDir, path.join(cwd, 'hoj_luogu_exports'))
  assert.deepEqual(controller.create.mock.calls[0].arguments, [{ workspaceId: 'legacy' }])
})

test('a workspace attachment failure reuses the session DSH already created', async t => {
  const { registry, controller, service } = await workspaceFixture(t, async () => {
    throw Object.assign(new Error('attach failed'), {
      code: 'session/workspace-attach-failed',
      details: { sessionId: 'created', workspaceId: 'workspace' },
    })
  })
  registry.resolveByPath = async () => ({ id: 'workspace' })
  const run = await service.createRun({ mode: 'training', input: '100' })
  assert.equal(controller.create.mock.callCount(), 1)
  assert.deepEqual(controller.create.mock.calls[0].arguments, [{ workspaceId: 'workspace' }])
  assert.equal(run.sessionId, 'created')
  assert.equal(controller.prompt.mock.calls[0].arguments[0].sessionId, 'created')
})

test('reconciliation prefers async live events and falls back to persisted events on rejection', async () => {
  const live = {
    readEvents: async () => sessionEventsWithReceipt('/tmp/live.zip'),
    snapshotEvents: () => sessionEventsWithReceipt('/tmp/legacy.zip'),
  }
  const services = {
    sessions: { get: () => live },
    sessionQuery: { readSession: async () => ({ events: sessionEventsWithReceipt('/tmp/saved.zip') }) },
  }
  const service = createRunService({ ctx: { get: name => services[name] } })
  const run = { id: 'run-live', sessionId: 'live', errors: [], status: 'running' }
  await service.reconcileRun(run)
  assert.equal(run.status, 'completed')
  assert.equal(run.result.zipPath, '/tmp/live.zip')
  live.readEvents = async () => { throw new Error('session disposed') }
  await service.reconcileRun(run)
  assert.equal(run.result.zipPath, '/tmp/saved.zip')
  delete live.readEvents
  await service.reconcileRun(run)
  assert.equal(run.result.zipPath, '/tmp/legacy.zip')
})

test('createRun requires a valid type choice and rejects a type/input mismatch without fetching', async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'lhi-service-invalid-'))
  const store = new RunStore(path.join(temp, 'runs.json'))
  const ctx = {
    workingDirectory: { defaultDirectory: temp },
    sessionController: { async create() { throw new Error('must not be called') } },
    get() { return undefined },
  }
  const service = createRunService({ ctx, store, dataDir: temp, lifetime: new AbortController() })
  await assert.rejects(
    () => service.createRun({ input: '100' }),
    error => error.status === 400 && error.code === 'mode-invalid' && error.field === 'luogu',
  )
  await assert.rejects(
    () => service.createRun({ mode: 'problem', input: '100' }),
    error => error.status === 400 && error.code === 'luogu-kind-mismatch' && error.field === 'luogu',
  )
  await assert.rejects(
    () => service.createRun({ mode: 'training', input: 'P1001' }),
    error => error.status === 400 && error.code === 'luogu-kind-mismatch' && error.field === 'luogu',
  )
  await assert.rejects(
    () => service.createRun({ mode: 'training', input: '100', problemType: 'invalid' }),
    error => error.status === 400 && error.code === 'problem-type-invalid' && error.field === 'problemType',
  )
  await assert.rejects(
    () => service.createRun({ mode: 'training', input: '100 P1001' }),
    error => error.status === 400 && error.code === 'luogu-kind-mismatch' && error.field === 'luogu',
  )
  for (const testCaseCount of [4, 21, 5.5, '5.5', 'abc', 0]) {
    await assert.rejects(
      () => service.createRun({ mode: 'training', input: '100', testCaseCount }),
      error => error.status === 400
        && error.code === 'test-case-count-invalid'
        && error.field === 'testCaseCount'
        && error.message.includes('5–20'),
    )
  }
  assert.equal(store.runs.length, 0)
})

test('createRun merges multiple lists in input order, keeps original list order and de-duplicates', async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'lhi-service-batch-'))
  const store = new RunStore(path.join(temp, 'runs.json'))
  const prompts = []
  const ctx = {
    workingDirectory: { defaultDirectory: temp },
    sessionController: {
      async create() { return { sessionId: 'session-batch-1' } },
      async rename() {},
      async prompt(request) { prompts.push(request); return { accepted: true } },
    },
    get(name) {
      if (name === 'sessionQuery') return { async readSession() { return { events: [] } } }
      return undefined
    },
  }
  const pages = {
    'training/201': {
      data: { training: { id: 201, name: '【入门3】循环结构', problems: [
        { pid: 'P9001', name: 'Hard first', difficulty: 2 },
        { pid: 'P9002', name: 'Easy second', difficulty: 1 },
      ] } },
    },
    'training/202': {
      data: { training: { id: 202, name: '【入门4】数组', problems: [
        { pid: 'P9002', name: 'Easy second', difficulty: 1 },
        { pid: 'P9003', name: 'Easy third', difficulty: 1 },
      ] } },
    },
  }
  const originalFetch = globalThis.fetch
  globalThis.fetch = async url => {
    const key = Object.keys(pages).find(item => String(url).endsWith(item))
    if (key === undefined) throw new Error(`unexpected URL ${url}`)
    return new Response(htmlWith(pages[key]), { status: 200 })
  }
  try {
    const service = createRunService({ ctx, store, dataDir: temp, lifetime: new AbortController() })
    const run = await service.createRun({
      mode: 'training', input: '201，202', problemType: 'oi', testCaseCount: 6,
    })
    assert.equal(run.request.kind, 'batch')
    assert.equal(run.input.problemType, 'oi')
    assert.equal(run.request.problemType, 'oi')
    assert.equal(run.input.testCaseCount, 6)
    assert.equal(run.request.testCaseCount, 6)
    assert.equal(run.request.entries.length, 2)
    assert.deepEqual(run.request.entries.map(entry => entry.trainingId), ['201', '202'])
    assert.equal(run.title, '【入门3】循环结构 + 【入门4】数组')
    assert.equal(run.manifest.kind, 'batch')
    assert.equal(run.manifest.sourceUrl, null)
    assert.equal(run.manifest.sources.length, 2)
    assert.equal(run.manifest.problemCount, 3)
    assert.equal(run.manifest.inputProblemCount, 4)
    assert.equal(run.manifest.duplicateProblemCount, 1)
    // Both lists keep their original order; the duplicate P9002 is kept only
    // at its first occurrence.
    assert.deepEqual(run.manifest.problems.map(problem => problem.pid), ['P9001', 'P9002', 'P9003'])
    assert.match(prompts[0].content[0].text, /输入数量：2/)
    assert.match(prompts[0].content[0].text, /1\. 题单 201｜【入门3】循环结构｜/)
    assert.match(prompts[0].content[0].text, /2\. 题单 202｜【入门4】数组｜/)
    assert.match(prompts[0].content[0].text, /最终 ZIP 的题目次序与 manifest 按这个顺序/)
    assert.match(prompts[0].content[0].text, /hoj_luogu_batch\.zip/)
    assert.match(prompts[0].content[0].text, /题目类型：OI/)
    assert.match(prompts[0].content[0].text, /`problem\.type` 写 `1`/)
    assert.match(prompts[0].content[0].text, /每题测试点数量：6 个/)
    assert.ok(prompts[0].content[0].text.includes('/1.in`…`6.out`'))
    assert.match(prompts[0].content[0].text, /"score": 17/)
    assert.match(prompts[0].content[0].text, /"score": 16/)
    assert.ok(prompts[0].content[0].text.includes('17、17、17、17、16、16，合计 100'))
    assert.match(prompts[0].content[0].text, /"testCaseCount": 18/)
  } finally {
    globalThis.fetch = originalFetch
  }
})
