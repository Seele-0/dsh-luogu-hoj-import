/**
 * The small same-origin HTTP surface for the panel. Every route is registered
 * with `auth: 'required'` by index.js and additionally requires the owner
 * principal, so a non-owner or a plain unauthenticated request cannot create
 * runs, read this machine's history or download a generated ZIP.
 */

import { createReadStream } from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { viewRun, RunInputError } from './service.js'

export const ROUTE_PREFIX = '/luogu-hoj-import'
export const STATE_PATH = `${ROUTE_PREFIX}/state`
export const PREVIEW_PATH = `${ROUTE_PREFIX}/preview`
export const RUNS_PATH = `${ROUTE_PREFIX}/runs`
export const ZIP_PATH = `${ROUTE_PREFIX}/zip`

const MAX_BODY_BYTES = 32 * 1024

function sendJson(res, status, payload, extraHeaders = {}) {
  if (res.writableEnded) return
  const body = Buffer.from(JSON.stringify(payload), 'utf8')
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': body.length,
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    ...extraHeaders,
  })
  res.end(body)
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    let settled = false
    const fail = (error) => {
      if (settled) return
      settled = true
      reject(error)
    }
    req.on('data', (chunk) => {
      if (settled) return
      total += chunk.length
      if (total > limit) {
        fail(new RunInputError(413, 'body-too-large', '请求内容过大。'))
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (settled) return
      settled = true
      resolve(Buffer.concat(chunks).toString('utf8'))
    })
    req.on('error', (error) => {
      fail(new RunInputError(400, 'body-read-failed', `读取请求内容失败：${String(error?.message ?? error)}`))
    })
  })
}

async function readJsonBody(req) {
  const contentType = String(req.headers['content-type'] ?? '').toLowerCase()
  if (!contentType.includes('application/json')) {
    throw new RunInputError(415, 'unsupported-media-type', '请求必须使用 application/json。')
  }
  const raw = await readBody(req, MAX_BODY_BYTES)
  if (raw.trim() === '') throw new RunInputError(400, 'bad-json', '请求内容为空。')
  try {
    return JSON.parse(raw)
  } catch {
    throw new RunInputError(400, 'bad-json', '请求内容不是合法的 JSON。')
  }
}

/**
 * @param {{service: {getState: Function, previewRun: Function, createRun: Function, getZipArtifact: Function}}} input
 * @returns {(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse, peer?: object) => Promise<void>}
 */
export function createHttpHandler({ service }) {
  return async function handleRequest(req, res, peer) {
    try {
      if (peer?.principal?.kind !== 'owner') {
        sendJson(res, 403, {
          error: { code: 'forbidden', message: '仅限本机 DSH 所有者访问这个导入面板。' },
        })
        return
      }

      let url
      try {
        url = new URL(req.url ?? '/', 'http://luogu-hoj-import.invalid')
      } catch {
        sendJson(res, 400, { error: { code: 'bad-url', message: '请求地址无效。' } })
        return
      }
      const pathname = url.pathname.replace(/\/+$/, '')
      const method = req.method ?? 'GET'

      if (method === 'GET' && pathname === STATE_PATH) {
        const force = url.searchParams.get('refresh') === '1'
        const state = await service.getState({ force })
        sendJson(res, 200, state)
        return
      }

      if (method === 'POST' && pathname === PREVIEW_PATH) {
        const body = await readJsonBody(req)
        const preview = await service.previewRun(body)
        sendJson(res, 200, { preview })
        return
      }

      if (method === 'POST' && pathname === RUNS_PATH) {
        const body = await readJsonBody(req)
        const run = await service.createRun(body)
        sendJson(res, 200, { run: viewRun(run) })
        return
      }

      if (method === 'GET' && pathname === ZIP_PATH) {
        const runId = url.searchParams.get('run') ?? ''
        const artifact = await service.getZipArtifact(runId)
        if (!artifact) {
          sendJson(res, 404, {
            error: { code: 'zip-not-found', message: '找不到这次生成的 ZIP 文件；请重新生成或打开执行会话查看。' },
          })
          return
        }
        const fallbackName = artifact.name.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_')
        res.writeHead(200, {
          'content-type': 'application/zip',
          'content-length': artifact.size,
          'content-disposition': `attachment; filename="${fallbackName}"; filename*=UTF-8''${encodeURIComponent(artifact.name)}`,
          'cache-control': 'no-store',
          'x-content-type-options': 'nosniff',
        })
        await pipeline(createReadStream(artifact.path), res)
        return
      }

      if (pathname === STATE_PATH || pathname === PREVIEW_PATH || pathname === RUNS_PATH || pathname === ZIP_PATH) {
        sendJson(res, 405, {
          error: { code: 'method-not-allowed', message: '不支持这个请求方法。' },
        }, { allow: pathname === RUNS_PATH || pathname === PREVIEW_PATH ? 'POST' : 'GET' })
        return
      }

      sendJson(res, 404, { error: { code: 'not-found', message: '这个地址不存在。' } })
    } catch (error) {
      if (error instanceof RunInputError) {
        sendJson(res, error.status, {
          error: {
            code: error.code,
            message: error.message,
            ...(error.field === undefined ? {} : { field: error.field }),
          },
        })
        return
      }
      console.warn(`luogu-hoj-import: request failed: ${String(error?.stack ?? error)}`)
      if (!res.headersSent) {
        sendJson(res, 500, {
          error: {
            code: 'internal',
            message: `插件内部错误：${String(error?.message ?? error)}`,
          },
        })
      } else if (!res.writableEnded) {
        res.end()
      }
    }
  }
}
