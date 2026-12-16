import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { HISTORY_LIMIT, resolveHistoryFile, RunStore } from '../lib/store.js'

function run(id, createdAt) {
  return { id, createdAt, updatedAt: createdAt, status: 'completed', title: id }
}

test('resolveHistoryFile uses DSH_HOME and otherwise falls back to ~/.dsh', () => {
  assert.equal(resolveHistoryFile({ DSH_HOME: '/tmp/custom-dsh' }), '/tmp/custom-dsh/luogu-hoj-import/runs.json')
  assert.equal(resolveHistoryFile({}), path.join(os.homedir(), '.dsh', 'luogu-hoj-import', 'runs.json'))
})

test('RunStore persists and reloads the newest-first history atomically', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'lhi-store-'))
  const file = path.join(dir, 'nested', 'runs.json')
  const store = new RunStore(file)
  assert.deepEqual(await store.load(), [])
  await store.add(run('older', 1))
  await store.add(run('newer', 2))
  await store.flush()

  const onDisk = JSON.parse(await readFile(file, 'utf8'))
  assert.equal(onDisk.version, 1)
  assert.deepEqual(onDisk.runs.map(item => item.id), ['newer', 'older'])
  assert.equal((await readdir(path.dirname(file))).filter(name => name.endsWith('.tmp')).length, 0)

  const reopened = new RunStore(file)
  const loaded = await reopened.load()
  assert.deepEqual(loaded.map(item => item.id), ['newer', 'older'])
  assert.equal(loaded.length, 2)
})

test('RunStore caps history at HISTORY_LIMIT', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'lhi-store-limit-'))
  const store = new RunStore(path.join(dir, 'runs.json'))
  for (let i = 0; i < HISTORY_LIMIT + 5; i += 1) store.runs.push(run(`r${i}`, i))
  await store.save()
  const reopened = new RunStore(path.join(dir, 'runs.json'))
  const loaded = await reopened.load()
  assert.equal(loaded.length, HISTORY_LIMIT)
  assert.equal(loaded[0].id, `r${HISTORY_LIMIT + 4}`)
})

test('RunStore moves an unreadable history aside instead of throwing it away', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'lhi-store-corrupt-'))
  const file = path.join(dir, 'runs.json')
  await mkdir(dir, { recursive: true })
  await writeFile(file, '{not json', 'utf8')
  const store = new RunStore(file)
  assert.deepEqual(await store.load(), [])
  const names = await readdir(dir)
  assert.equal(names.filter(name => name.startsWith('runs.json.corrupt-')).length, 1)
  assert.equal(await store.load().then(items => items.length), 0)
})

test('RunStore ignores malformed entries but keeps valid runs', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'lhi-store-shape-'))
  const file = path.join(dir, 'runs.json')
  await writeFile(file, JSON.stringify({ version: 1, runs: [run('ok', 5), null, { id: 'bad' }] }), 'utf8')
  const store = new RunStore(file)
  assert.deepEqual((await store.load()).map(item => item.id), ['ok'])
})
