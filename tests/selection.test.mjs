import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createRunService, RunInputError } from '../lib/service.js'
import { RunStore } from '../lib/store.js'

function htmlWith(context) {
  return `<!DOCTYPE html><html><head><script id="lentille-context" type="application/json">${JSON.stringify(context)}</script></head><body></body></html>`
}

const context = {
  data: {
    training: {
      id: 300,
      name: '【入门】阶段测试',
      problems: [
        { pid: 'P2001', name: 'First', difficulty: 1 },
        { pid: 'P2002', name: 'Second', difficulty: 2 },
        { pid: 'P2003', name: 'Third', difficulty: 1 },
      ],
    },
  },
}

async function setup(prefix) {
  const temp = await mkdtemp(path.join(os.tmpdir(), prefix))
  const store = new RunStore(path.join(temp, 'runs.json'))
  const calls = { create: [], rename: [], prompt: [] }
  const ctx = {
    workingDirectory: { defaultDirectory: temp },
    sessionController: {
      async create(request) {
        calls.create.push(request)
        return { sessionId: `session-selection-${calls.create.length}` }
      },
      async rename(request) { calls.rename.push(request) },
      async prompt(request, signal) {
        assert.ok(signal instanceof AbortSignal)
        calls.prompt.push(request)
        return { accepted: true }
      },
    },
    get(name) {
      if (name === 'sessionQuery') {
        return { async readSession() { return { events: [] } } }
      }
      return undefined
    },
  }
  const service = createRunService({ ctx, store, dataDir: temp, lifetime: new AbortController() })
  return { temp, store, calls, service }
}

async function expectInputError(fn, status, code, field) {
  await assert.rejects(fn, error => {
    assert.ok(error instanceof RunInputError)
    assert.equal(error.status, status)
    assert.equal(error.code, code)
    assert.equal(error.field, field)
    return true
  })
}

test('previewRun only parses the list; createRun then builds a run from the selected problems', async () => {
  const { temp, store, calls, service } = await setup('lhi-selection-')
  const originalFetch = globalThis.fetch
  let fetchCount = 0
  globalThis.fetch = async () => {
    fetchCount += 1
    return new Response(htmlWith(context), { status: 200 })
  }
  try {
    const request = {
      mode: 'training', input: '300', problemType: 'oi', testCaseCount: 7,
    }

    const preview = await service.previewRun(request)
    assert.equal(fetchCount, 1)
    assert.equal(preview.title, '【入门】阶段测试')
    assert.deepEqual(preview.manifest.problems.map(problem => problem.pid), ['P2001', 'P2002', 'P2003'])
    assert.equal(preview.manifest.problemCount, 3)
    assert.equal(preview.manifest.availableProblemCount, 3)
    assert.equal(preview.manifest.unselectedProblemCount, 0)
    assert.deepEqual(preview.request.selectedPids, ['P2001', 'P2002', 'P2003'])
    assert.deepEqual(preview.input.selectedPids, ['P2001', 'P2002', 'P2003'])
    assert.equal(preview.request.testCaseCount, 7)
    assert.equal(preview.exportDir, path.join(temp, 'hoj_luogu_exports'))
    assert.equal(calls.create.length, 0)
    assert.equal(calls.prompt.length, 0)
    assert.equal(store.runs.length, 0)

    const run = await service.createRun({
      ...request,
      selectedPids: ['p2003', 'P2001', 'p2001'],
    })
    assert.equal(fetchCount, 2)
    assert.equal(calls.create.length, 1)
    assert.equal(calls.prompt.length, 1)
    assert.equal(store.runs.length, 1)
    assert.equal(run.sessionId, 'session-selection-1')
    assert.equal(calls.rename[0].title, '洛谷 ZIP：【入门】阶段测试')
    assert.equal(run.manifest.availableProblemCount, 3)
    assert.equal(run.manifest.unselectedProblemCount, 1)
    assert.equal(run.manifest.problemCount, 2)
    assert.deepEqual(run.manifest.problems.map(problem => problem.pid), ['P2001', 'P2003'])
    assert.deepEqual(run.request.selectedPids, ['P2001', 'P2003'])
    assert.deepEqual(run.input.selectedPids, ['P2001', 'P2003'])
    assert.equal(run.request.testCaseCount, 7)
    assert.equal(run.input.testCaseCount, 7)
    assert.equal(run.request.problemType, 'oi')
    assert.deepEqual(run.request.entries.map(entry => entry.trainingId), ['300'])
    assert.equal(run.exportDir, path.join(temp, 'hoj_luogu_exports'))

    const prompt = calls.prompt[0].content[0].text
    assert.match(prompt, /解析出的题目总数：3/)
    assert.match(prompt, /本次导入的题目数：2/)
    assert.match(prompt, /未勾选（不导入）的题目数：1/)
    assert.match(prompt, /选择范围核对/)
    assert.match(prompt, /^1\. P2001 /m)
    assert.match(prompt, /^2\. P2003 /m)
    assert.doesNotMatch(prompt, /P2002/)
    assert.ok(!prompt.includes('排除'))
    assert.ok(!prompt.includes('_excluded_'))
    assert.match(prompt, /题目类型：OI/)
    assert.match(prompt, /每题测试点数量：7 个/)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('previewRun and createRun reject malformed or unknown selections before fetching or starting a session', async () => {
  const { temp, store, calls, service } = await setup('lhi-selection-invalid-')
  const originalFetch = globalThis.fetch
  let fetchCount = 0
  globalThis.fetch = async () => {
    fetchCount += 1
    return new Response(htmlWith(context), { status: 200 })
  }
  try {
    const base = { mode: 'training', input: '300' }
    await expectInputError(() => service.previewRun({ ...base, selectedPids: 'P2001' }), 400, 'selected-pids-invalid', 'selectedPids')
    await expectInputError(() => service.previewRun({ ...base, selectedPids: [42] }), 400, 'selected-pids-invalid', 'selectedPids')
    await expectInputError(() => service.previewRun({ ...base, selectedPids: [] }), 400, 'selected-pids-required', 'selectedPids')
    await expectInputError(() => service.previewRun({ ...base, selectedPids: [' ', ''] }), 400, 'selected-pids-required', 'selectedPids')
    await expectInputError(() => service.previewRun({ ...base, selectedPids: ['P9999'] }), 400, 'selected-pids-unknown', 'selectedPids')
    await assert.rejects(
      () => service.createRun({ ...base, selectedPids: ['P2001', 'p9999'] }),
      error => error instanceof RunInputError
        && error.code === 'selected-pids-unknown'
        && error.field === 'selectedPids'
        && error.message.includes('P9999'),
    )
    // Unknown selections can only be checked against the parsed manifest,
    // so those requests fetch once before returning the validation error.
    assert.equal(fetchCount, 2)
    assert.equal(calls.create.length, 0)
    assert.equal(calls.prompt.length, 0)
    assert.equal(store.runs.length, 0)
    assert.equal(temp.length > 0, true)

    const withoutSelection = await service.previewRun({ ...base, selectedPids: null, problemType: 'acm', testCaseCount: 10 })
    assert.equal(fetchCount, 3)
    assert.equal(withoutSelection.manifest.problemCount, 3)
    assert.equal(withoutSelection.manifest.unselectedProblemCount, 0)
    assert.deepEqual(withoutSelection.request.selectedPids, ['P2001', 'P2002', 'P2003'])

    await expectInputError(
      () => service.previewRun({ ...base, selectedPids: ['P2001', 'p9999'] }),
      400, 'selected-pids-unknown', 'selectedPids',
    )
    assert.equal(fetchCount, 4)
  } finally {
    globalThis.fetch = originalFetch
  }
})
