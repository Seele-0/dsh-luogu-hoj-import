import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { createHttpHandler, RUNS_PATH, ZIP_PATH } from '../lib/http.js'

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

test('POST runs routes sourceRunId requests to regenerateRun and keeps createRun for new inputs', async () => {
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
      async createRun(body) {
        calls.push({ method: 'createRun', body })
        return makeRun('run-created')
      },
      async regenerateRun(body) {
        calls.push({ method: 'regenerateRun', body })
        return makeRun('run-regenerated', { request: { ...body, entries: [] } })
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
    const base = `http://127.0.0.1:${port}${RUNS_PATH}`
    const post = body => fetch(base, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })

    const created = await post({ mode: 'training', input: '100' })
    assert.equal(created.status, 200)
    assert.equal((await created.json()).run.id, 'run-created')

    const regenerated = await post({ sourceRunId: 'run-source', excludePids: ['P1002'] })
    assert.equal(regenerated.status, 200)
    assert.equal((await regenerated.json()).run.id, 'run-regenerated')

    assert.deepEqual(calls, [
      { method: 'createRun', body: { mode: 'training', input: '100' } },
      { method: 'regenerateRun', body: { sourceRunId: 'run-source', excludePids: ['P1002'] } },
    ])
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
})
