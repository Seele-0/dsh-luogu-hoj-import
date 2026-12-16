/**
 * Local, machine-only run history. One JSON file under the DSH home keeps the
 * last runs so the panel can reopen after a page reload or a plugin reload.
 */

import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

export const HISTORY_LIMIT = 60
export const HISTORY_VERSION = 1

/**
 * Resolve the history file without touching anything on disk.
 * @param {Record<string, string | undefined>} [env]
 * @returns {string} absolute path to the plugin's runs.json.
 */
export function resolveHistoryFile(env = process.env) {
  const configured = typeof env.DSH_HOME === 'string' ? env.DSH_HOME.trim() : ''
  const home = configured !== '' ? configured : path.join(os.homedir(), '.dsh')
  return path.join(home, 'luogu-hoj-import', 'runs.json')
}

function isRun(value) {
  return value !== null && typeof value === 'object'
    && typeof value.id === 'string' && value.id !== ''
    && typeof value.createdAt === 'number'
    && typeof value.status === 'string'
}

function normaliseRun(run) {
  return {
    ...run,
    sessionId: typeof run.sessionId === 'string' ? run.sessionId : null,
    activities: Array.isArray(run.activities) ? run.activities : [],
    errors: Array.isArray(run.errors) ? run.errors : [],
    toolCalls: Number.isFinite(run.toolCalls) ? run.toolCalls : 0,
    turns: Number.isFinite(run.turns) ? run.turns : 0,
    summary: typeof run.summary === 'string' ? run.summary : '',
    result: run.result !== null && typeof run.result === 'object' ? run.result : null,
  }
}

export class RunStore {
  constructor(file) {
    this.file = file
    this.runs = []
    this.loaded = false
    this.loading = null
    this.writeChain = Promise.resolve()
    this.lastError = null
  }

  /**
   * Read persisted runs once. A corrupt file is moved aside (never silently
   * deleted) and an empty history is returned.
   * @returns {Promise<object[]>}
   */
  async load() {
    if (this.loaded) return this.runs
    if (this.loading !== null) return this.loading
    this.loading = this.loadOnce().finally(() => { this.loading = null })
    return this.loading
  }

  async loadOnce() {
    let text
    try {
      text = await readFile(this.file, 'utf8')
    } catch (error) {
      if (error && error.code === 'ENOENT') {
        this.loaded = true
        return this.runs
      }
      throw error
    }
    try {
      const parsed = JSON.parse(text)
      const list = Array.isArray(parsed)
        ? parsed
        : (parsed !== null && typeof parsed === 'object' && Array.isArray(parsed.runs) ? parsed.runs : null)
      if (list === null) throw new Error('runs.json has no runs array')
      this.runs = list.filter(isRun).map(normaliseRun).sort((a, b) => b.createdAt - a.createdAt).slice(0, HISTORY_LIMIT)
      this.loaded = true
      return this.runs
    } catch (error) {
      this.loaded = true
      this.runs = []
      try {
        await rename(this.file, `${this.file}.corrupt-${Date.now()}`)
      } catch {
        // The unreadable history is not allowed to break the panel; keep going.
      }
      this.lastError = error
      console.warn(`luogu-hoj-import: could not read history (${String(error && error.message ? error.message : error)}); starting empty.`)
      return this.runs
    }
  }

  add(run) {
    this.runs = [run, ...this.runs.filter(item => item.id !== run.id)]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, HISTORY_LIMIT)
    return this.save()
  }

  async save() {
    const snapshot = JSON.stringify({
      version: HISTORY_VERSION,
      savedAt: Date.now(),
      runs: this.runs,
    })
    const job = this.writeChain
      .catch(() => undefined)
      .then(() => this.writeSnapshot(snapshot))
      .catch((error) => {
        this.lastError = error
        console.warn(`luogu-hoj-import: could not save history: ${String(error && error.message ? error.message : error)}`)
      })
    this.writeChain = job
    return job
  }

  async writeSnapshot(text) {
    const directory = path.dirname(this.file)
    await mkdir(directory, { recursive: true, mode: 0o700 })
    const temporary = `${this.file}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`
    try {
      await writeFile(temporary, text, { encoding: 'utf8', mode: 0o600 })
      await rename(temporary, this.file)
    } catch (error) {
      await rm(temporary, { force: true }).catch(() => undefined)
      throw error
    }
  }

  async flush() {
    await this.writeChain
    return this.lastError
  }
}
