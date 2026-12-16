/**
 * Host half of the Luogu → HOJ import panel: local run history plus the
 * authenticated same-origin routes the browser page calls.
 */

import path from 'node:path'
import { createHttpHandler, ROUTE_PREFIX } from './lib/http.js'
import { createRunService } from './lib/service.js'
import { resolveHistoryFile, RunStore } from './lib/store.js'

export const name = 'luogu-hoj-import'

/**
 * The web panel needs the DSH web carrier, the session controller that starts
 * ordinary sessions, and the deployment working directory.
 */
export const inject = ['webServer', 'sessionController', 'workingDirectory']

/**
 * @param {object} ctx Cordis context of this plugin row.
 */
export function apply(ctx) {
  const historyFile = resolveHistoryFile()
  const dataDir = path.dirname(historyFile)
  const store = new RunStore(historyFile)
  const lifetime = new AbortController()

  ctx.effect(() => () => lifetime.abort(), 'luogu-hoj-import: lifetime')

  // Read the local history once at activation. A read failure is reported by
  // the store and must not stop the panel from opening (it starts empty).
  const ready = store.load().catch((error) => {
    console.warn(`luogu-hoj-import: history load failed: ${String(error?.message ?? error)}`)
  })

  const service = createRunService({ ctx, store, dataDir, lifetime })
  const handler = createHttpHandler({ service })

  ctx.effect(() => {
    const dispose = ctx.webServer.register({
      kind: 'prefix',
      path: ROUTE_PREFIX,
      auth: 'required',
      handler: async (req, res, peer) => {
        await ready
        await handler(req, res, peer)
      },
    })
    return dispose
  }, 'luogu-hoj-import: routes')
}
