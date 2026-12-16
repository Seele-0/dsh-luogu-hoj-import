import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { Readable } from 'node:stream'

const tempHome = await mkdtemp(path.join(os.tmpdir(), 'lhi-plugin-'))
process.env.DSH_HOME = tempHome

const plugin = await import('../index.js')

function responseMock() {
  const res = {
    status: 0,
    headers: {},
    chunks: [],
    headersSent: false,
    writableEnded: false,
    writeHead(status, headers) {
      this.status = status
      this.headers = headers
      this.headersSent = true
    },
    end(chunk) {
      if (chunk !== undefined) this.chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)))
      this.writableEnded = true
    },
  }
  return res
}

function requestMock(method, url, body) {
  const req = Readable.from(body === undefined ? [] : [Buffer.from(body)])
  req.method = method
  req.url = url
  req.headers = body === undefined ? {} : { 'content-type': 'application/json' }
  return req
}

function setup() {
  const routes = []
  const effects = []
  const ctx = {
    effect(fn) {
      const disposer = fn()
      if (typeof disposer === 'function') effects.push(disposer)
      return disposer
    },
    webServer: {
      register(route) {
        routes.push(route)
        return () => undefined
      },
    },
    sessionController: {},
    workingDirectory: { defaultDirectory: path.join(tempHome, 'workspace') },
    get() { return undefined },
  }
  plugin.apply(ctx)
  return { routes, effects }
}

test('host plugin exports the expected manifest-facing API and required services', () => {
  assert.equal(plugin.name, 'luogu-hoj-import')
  assert.deepEqual(plugin.inject, ['webServer', 'sessionController', 'workingDirectory'])
  assert.equal(typeof plugin.apply, 'function')
})

test('apply registers one owner-authenticated prefix route and disposes it', async () => {
  const { routes, effects } = setup()
  assert.equal(routes.length, 1)
  assert.equal(routes[0].kind, 'prefix')
  assert.equal(routes[0].path, '/luogu-hoj-import')
  assert.equal(routes[0].auth, 'required')
  assert.equal(typeof routes[0].handler, 'function')
  for (const effect of effects) effect()
  assert.ok(effects.length >= 1)
})

test('state GET requires the owner and returns an empty run list', async () => {
  const { routes } = setup()
  const owner = { principal: { kind: 'owner' } }
  const req = requestMock('GET', '/luogu-hoj-import/state')
  const res = responseMock()
  await routes[0].handler(req, res, owner)
  assert.equal(res.status, 200)
  const payload = JSON.parse(Buffer.concat(res.chunks).toString('utf8'))
  assert.deepEqual(payload.runs, [])
  assert.equal(typeof payload.serverTime, 'number')

  const deniedReq = requestMock('GET', '/luogu-hoj-import/state')
  const deniedRes = responseMock()
  await routes[0].handler(deniedReq, deniedRes, { principal: { kind: 'visitor' } })
  assert.equal(deniedRes.status, 403)
})

test('the state route rejects other methods and unknown routes answer 404', async () => {
  const { routes } = setup()
  const owner = { principal: { kind: 'owner' } }
  const post = requestMock('POST', '/luogu-hoj-import/state', '{}')
  const postRes = responseMock()
  await routes[0].handler(post, postRes, owner)
  assert.equal(postRes.status, 405)
  assert.equal(postRes.headers.allow, 'GET')

  const missing = requestMock('GET', '/luogu-h0j-import/state')
  const missingRes = responseMock()
  await routes[0].handler(missing, missingRes, owner)
  assert.equal(missingRes.status, 404)
})

test('POST runs requires a type choice and validates the Luogu input before touching any network or session', async () => {
  const { routes } = setup()
  const owner = { principal: { kind: 'owner' } }
  const noModeReq = requestMock('POST', '/luogu-hoj-import/runs', JSON.stringify({ input: '' }))
  const noModeRes = responseMock()
  await routes[0].handler(noModeReq, noModeRes, owner)
  assert.equal(noModeRes.status, 400)
  assert.equal(JSON.parse(Buffer.concat(noModeRes.chunks).toString('utf8')).error.code, 'mode-invalid')

  const req = requestMock('POST', '/luogu-hoj-import/runs', JSON.stringify({ mode: 'training', input: '' }))
  const res = responseMock()
  await routes[0].handler(req, res, owner)
  assert.equal(res.status, 400)
  const payload = JSON.parse(Buffer.concat(res.chunks).toString('utf8'))
  assert.equal(payload.error.code, 'luogu-input-invalid')
  assert.equal(payload.error.field, 'luogu')

  const mismatchReq = requestMock('POST', '/luogu-hoj-import/runs', JSON.stringify({ mode: 'problem', input: '100' }))
  const mismatchRes = responseMock()
  await routes[0].handler(mismatchReq, mismatchRes, owner)
  assert.equal(mismatchRes.status, 400)
  const mismatchPayload = JSON.parse(Buffer.concat(mismatchRes.chunks).toString('utf8'))
  assert.equal(mismatchPayload.error.code, 'luogu-kind-mismatch')
  assert.equal(mismatchPayload.error.field, 'luogu')
})

test('POST runs rejects malformed JSON and non-JSON content types', async () => {
  const { routes } = setup()
  const owner = { principal: { kind: 'owner' } }
  const badReq = requestMock('POST', '/luogu-hoj-import/runs', '{')
  const badRes = responseMock()
  await routes[0].handler(badReq, badRes, owner)
  assert.equal(badRes.status, 400)
  assert.equal(JSON.parse(Buffer.concat(badRes.chunks).toString('utf8')).error.code, 'bad-json')

  const plain = Readable.from([Buffer.from('input=100')])
  plain.method = 'POST'
  plain.url = '/luogu-hoj-import/runs'
  plain.headers = { 'content-type': 'text/plain' }
  const plainRes = responseMock()
  await routes[0].handler(plain, plainRes, owner)
  assert.equal(plainRes.status, 415)
})
