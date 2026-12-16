import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createRunService, RunInputError, viewRun } from '../lib/service.js'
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

async function setup() {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'lhi-regenerate-'))
  const store = new RunStore(path.join(temp, 'runs.json'))
  const calls = { create: [], rename: [], prompt: [] }
  const ctx = {
    workingDirectory: { defaultDirectory: temp },
    sessionController: {
      async create(request) {
        calls.create.push(request)
        return { sessionId: `session-regenerate-${calls.create.length}` }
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
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => new Response(htmlWith(context), { status: 200 })
  let source
  try {
    const service = createRunService({ ctx, store, dataDir: temp, lifetime: new AbortController() })
    source = await service.createRun({
      mode: 'training', input: '300', problemType: 'oi', testCaseCount: 7,
    })
    return { temp, store, calls, service, source }
  } finally {
    globalThis.fetch = originalFetch
  }
}

test('regenerateRun creates a new cumulative subset and leaves the source run untouched', async () => {
  const { temp, store, calls, service, source } = await setup()
  const originalSource = JSON.stringify(source)

  const first = await service.regenerateRun({
    sourceRunId: source.id,
    excludePids: [' p2002 ', 'P2002'],
  })
  assert.notEqual(first.id, source.id)
  assert.deepEqual(first.manifest.problems.map(problem => problem.pid), ['P2001', 'P2003'])
  assert.equal(first.manifest.problemCount, 2)
  assert.equal(first.manifest.excludedProblemCount, 1)
  assert.deepEqual(first.manifest.excludedPids, ['P2002'])
  assert.deepEqual(first.manifest.excludedProblems.map(problem => problem.pid), ['P2002'])
  assert.equal(first.manifest.sourceRunId, source.id)
  assert.deepEqual(first.request.excludedPids, ['P2002'])
  assert.equal(first.request.sourceRunId, source.id)
  assert.equal(first.request.problemType, 'oi')
  assert.equal(first.input.problemType, 'oi')
  assert.equal(first.request.testCaseCount, 7)
  assert.equal(first.input.testCaseCount, 7)
  assert.equal(first.request.kind, 'training')
  assert.deepEqual(first.request.entries, source.request.entries)
  assert.notEqual(first.request.entries, source.request.entries)
  assert.deepEqual(first.input.excludedPids, ['P2002'])
  assert.equal(first.input.sourceRunId, source.id)
  assert.equal(first.exportDir, path.join(temp, 'hoj_luogu_exports'))
  assert.equal(first.title, '【入门】阶段测试')
  assert.equal(first.sessionId, 'session-regenerate-2')
  assert.equal(JSON.stringify(source), originalSource, 'the source run must not be mutated')
  assert.equal(store.runs.length, 2)
  assert.equal(JSON.stringify(store.runs.find(run => run.id === source.id)), originalSource)
  assert.equal('excludedProblems' in JSON.parse(originalSource).manifest, false)

  assert.equal(calls.create.length, 2)
  assert.equal(calls.rename.length, 2)
  assert.match(calls.rename[1].title, /^洛谷 ZIP：/)
  assert.match(calls.rename[1].title, /（排除 1 题）$/)
  assert.equal(calls.prompt.length, 2)
  const prompt = calls.prompt[1].content[0].text
  assert.match(prompt, /题目类型：OI（HOJ `problem\.type` = 1）/)
  assert.match(prompt, /每题测试点数量：7 个/)
  assert.ok(prompt.includes('"score": 15、"score": 15、"score": 14'))
  assert.match(prompt, /"testCaseCount": 14/)
  assert.match(prompt, /需排除的题目数：1/)
  assert.match(prompt, /需排除的洛谷题号：P2002/)
  assert.match(prompt, /只导出剩余的 2 题/)
  assert.match(prompt, /hoj_luogu_training_300_excluded_1\.zip/)
  assert.match(prompt, /^## 排除已在 HOJ 题库出现的题目（本次为重新生成）$/m)
  assert.match(prompt, /1\. P2001 First（入门）\n2\. P2003 Third（入门）/)
  assert.doesNotMatch(prompt, /^\d+\. P2002 /m)
  assert.deepEqual(viewRun(first).manifest.excludedPids, ['P2002'])

  // Exclusions accumulate across regenerations, while each snapshot stays immutable.
  const second = await service.regenerateRun({
    sourceRunId: first.id,
    excludePids: ['P2003'],
  })
  assert.deepEqual(second.manifest.problems.map(problem => problem.pid), ['P2001'])
  assert.equal(second.manifest.problemCount, 1)
  assert.deepEqual(second.manifest.excludedPids, ['P2002', 'P2003'])
  assert.deepEqual(second.manifest.excludedProblems.map(problem => problem.pid), ['P2002', 'P2003'])
  assert.equal(second.manifest.excludedProblemCount, 2)
  assert.deepEqual(second.request.excludedPids, ['P2002', 'P2003'])
  assert.equal(second.request.sourceRunId, first.id)
  assert.equal(second.manifest.sourceRunId, first.id)
  assert.deepEqual(first.manifest.problems.map(problem => problem.pid), ['P2001', 'P2003'])
  assert.deepEqual(first.manifest.excludedPids, ['P2002'])
  const secondPrompt = calls.prompt[2].content[0].text
  assert.equal(second.request.testCaseCount, 7)
  assert.equal(second.input.testCaseCount, 7)
  assert.match(secondPrompt, /每题测试点数量：7 个/)
  assert.match(secondPrompt, /"testCaseCount": 7/)
  assert.match(secondPrompt, /要排除的洛谷题号（累计，共 2 题）：P2002、P2003/)
  assert.match(secondPrompt, /只导出剩余的 1 题/)
  assert.match(secondPrompt, /hoj_luogu_training_300_excluded_2\.zip/)
  assert.match(secondPrompt, /已排除 2 题/)
  assert.match(secondPrompt, /排除后额外核对：\*\* 最终题目清单、ZIP、计数和回执均不得出现排除题号（P2002、P2003）/)
  assert.match(secondPrompt, /^1\. P2001 First（入门）$/m)
  assert.doesNotMatch(secondPrompt, /^\d+\. P200[23] /m)

  // The remainder is visible in history after persistence.
  const reopened = new RunStore(path.join(temp, 'runs.json'))
  const loaded = await reopened.load()
  assert.equal(loaded.length, 3)
  const persisted = loaded.find(run => run.id === second.id)
  assert.deepEqual(persisted.manifest.excludedPids, ['P2002', 'P2003'])
  assert.deepEqual(persisted.manifest.problems.map(problem => problem.pid), ['P2001'])
})

test('regenerateRun validates the source, selection and remaining problem count', async () => {
  const { store, calls, service, source } = await setup()
  const expectError = async (payload, status, code, field) => {
    await assert.rejects(
      () => service.regenerateRun(payload),
      error => error instanceof RunInputError
        && error.status === status
        && error.code === code
        && (field === undefined || error.field === field),
    )
  }

  await expectError(null, 400, 'bad-request')
  await expectError({ excludePids: ['P2002'] }, 400, 'source-run-invalid', 'sourceRunId')
  await expectError({ sourceRunId: '   ', excludePids: ['P2002'] }, 400, 'source-run-invalid', 'sourceRunId')
  await expectError({ sourceRunId: 'run-missing', excludePids: ['P2002'] }, 404, 'source-run-not-found', 'sourceRunId')
  await expectError({ sourceRunId: source.id }, 400, 'exclude-pids-invalid', 'excludePids')
  await expectError({ sourceRunId: source.id, excludePids: [] }, 400, 'exclude-pids-required', 'excludePids')
  await expectError({ sourceRunId: source.id, excludePids: [' ', ''] }, 400, 'exclude-pids-required', 'excludePids')
  await expectError({ sourceRunId: source.id, excludePids: [42] }, 400, 'exclude-pids-invalid', 'excludePids')
  await expectError({ sourceRunId: source.id, excludePids: ['P2002', 'P9999'] }, 400, 'exclude-pids-unknown', 'excludePids')
  await assert.rejects(
    () => service.regenerateRun({ sourceRunId: source.id, excludePids: ['P2002', 'p9999'] }),
    error => error.code === 'exclude-pids-unknown' && error.message.includes('P9999'),
  )
  await expectError(
    { sourceRunId: source.id, excludePids: ['P2001', 'P2002', 'P2003'] },
    400, 'exclude-all-problems', 'excludePids',
  )
  assert.equal(store.runs.length, 1, 'failed requests must not create runs')
  assert.equal(calls.create.length, 1, 'failed requests must not create sessions')
  assert.equal(calls.prompt.length, 1, 'failed requests must not send prompts')

  // A corrupted case count is rejected rather than silently reused; legacy
  // records without the field still resolve to the default of 10 elsewhere.
  store.runs[0].request.testCaseCount = 99
  await expectError({ sourceRunId: source.id, excludePids: ['P2002'] }, 409, 'source-test-case-count-invalid', 'sourceRunId')
  store.runs[0].request.testCaseCount = 7

  // Corrupt or old records without a usable parsed manifest are rejected too.
  store.runs[0].manifest.problems = []
  await expectError({ sourceRunId: source.id, excludePids: ['P2002'] }, 409, 'source-manifest-empty', 'sourceRunId')
  assert.equal(store.runs.length, 1)
})
