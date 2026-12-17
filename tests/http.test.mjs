import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { createHttpHandler, PREVIEW_PATH, RUNS_PATH, ZIP_PATH } from '../lib/http.js'

test('GET ZIP streams an existing .zip for an owner and returns 404 for an unknown run', async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'lhi-http-zip-'))
  const zipBytes = Buffer.from('PK\u0005\u0006fake-zip-bytes')
  const zipFile = path.join(temp, 'test.zip')
  await writeFile(zipFile, zipBytes)

  const handler = createHttpHandler({
    service: {
      async getState() { return { runs: [] } },
      async createRun() { throw new Error('not used') },
      async getZipArtifact(runId) {
        return runId === 'run-1'
          ? { path: zipFile, name: '测试导入包.zip', size: zipBytes.length }
          : null
      },
    },
  })
  const server = createServer((req, res) => {
    void handler(req, res, { principal: { kind: 'owner' } })
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  try {
    const { port } = server.address()
    const response = await fetch(`http://127.0.0.1:${port}${ZIP_PATH}?run=run-1`)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('content-type'), 'application/zip')
    assert.match(response.headers.get('content-disposition'), /filename\*=UTF-8''/)
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), zipBytes)

    const missing = await fetch(`http://127.0.0.1:${port}${ZIP_PATH}?run=missing`)
    assert.equal(missing.status, 404)
    assert.equal((await missing.json()).error.code, 'zip-not-found')
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
})

test('POST preview returns the parsed list without creating a run, and POST runs keeps the submitted selection', async () => {
  const calls = []
  const makeRun = (id, overrides = {}) => ({
    id, createdAt: 1, updatedAt: 1,
    input: { luogu: '100', mode: 'training', problemType: 'acm' },
    request: { kind: 'training', entries: [], problemType: 'acm' }, manifest: {},
    title: 'Test', status: 'starting', ...overrides,
  })
  const handler = createHttpHandler({
    service: {
      async getState() { return { runs: [], serverTime: 1 } },
      async previewRun(body) {
        calls.push({ method: 'previewRun', body })
        return {
          title: 'Test',
          manifest: {
            title: 'Test', problemCount: 1, availableProblemCount: 2, unselectedProblemCount: 1,
            problems: [{ pid: 'P1002', name: 'Chosen', difficulty: 1, difficultyLabel: '入门' }],
          },
          request: { kind: 'training', entries: [], problemType: 'acm' },
        }
      },
      async createRun(body) {
        calls.push({ method: 'createRun', body })
        return makeRun('run-created')
      },
      async getZipArtifact() { return null },
    },
  })
  const server = createServer((req, res) => {
    void handler(req, res, { principal: { kind: 'owner' } })
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  try {
    const { port } = server.address()
    const post = (route, body) => fetch(`http://127.0.0.1:${port}${route}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })

    const parsed = await post(PREVIEW_PATH, {
      mode: 'training', input: '100', selectedPids: ['P1002'],
    })
    assert.equal(parsed.status, 200)
    const parsedBody = await parsed.json()
    assert.equal(parsedBody.preview.title, 'Test')
    assert.equal(parsedBody.preview.manifest.problemCount, 1)
    assert.equal(parsedBody.run, undefined)

    const created = await post(RUNS_PATH, {
      mode: 'training', input: '100', selectedPids: ['P1002'],
    })
    assert.equal(created.status, 200)
    assert.equal((await created.json()).run.id, 'run-created')

    assert.deepEqual(calls, [
      { method: 'previewRun', body: { mode: 'training', input: '100', selectedPids: ['P1002'] } },
      { method: 'createRun', body: { mode: 'training', input: '100', selectedPids: ['P1002'] } },
    ])
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
})
