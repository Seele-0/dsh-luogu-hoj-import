import test from 'node:test'
import assert from 'node:assert/strict'
import {
  canonicalProblemId,
  difficultyLabel,
  fetchLuoguManifest,
  LuoguFetchError,
  parseLuoguInput,
  parseLuoguInputs,
  parseTeamLink,
} from '../lib/luogu.js'

test('parseLuoguInput recognises training URLs, training IDs and problem IDs', () => {
  assert.deepEqual(parseLuoguInput('https://www.luogu.com.cn/training/100'), {
    ok: true,
    value: { kind: 'training', trainingId: '100', url: 'https://www.luogu.com.cn/training/100' },
  })
  assert.equal(parseLuoguInput('https://www.luogu.com.cn/training/100?page=2#problems').value.trainingId, '100')
  assert.equal(parseLuoguInput('100').value.kind, 'training')
  assert.equal(parseLuoguInput('00100').value.trainingId, '100')
  assert.equal(parseLuoguInput('P1001').value.problemId, 'P1001')
  assert.equal(parseLuoguInput('p1001').value.problemId, 'P1001')
  assert.equal(parseLuoguInput('https://www.luogu.com.cn/problem/P1001').value.problemId, 'P1001')
  assert.equal(parseLuoguInput('B2002').value.problemId, 'B2002')
  assert.equal(parseLuoguInput('AT_abc123_a').value.problemId, 'AT_abc123_a')
  assert.equal(parseLuoguInput('www.luogu.com.cn/training/100').value.trainingId, '100')
  assert.equal(parseLuoguInput('').ok, false)
  assert.equal(parseLuoguInput('0').ok, false)
  assert.equal(parseLuoguInput('not-a-problem').ok, false)
  assert.equal(parseLuoguInput('abc').ok, false)
  assert.equal(parseLuoguInput('hello world').ok, false)
  assert.equal(parseLuoguInput('https://example.com/training/100').ok, false)
  assert.equal(parseLuoguInput('https://www.luogu.com.cn/problem/').ok, false)
  assert.equal(parseLuoguInput('https://www.luogu.com.cn/training/100/solutions').value.kind, 'training')
})

test('parseTeamLink extracts gid and a canonical contest URL', () => {
  assert.deepEqual(parseTeamLink('http://106.53.163.212/group/1234/contest'), {
    ok: true,
    value: { gid: 1234, url: 'http://106.53.163.212/group/1234/contest' },
  })
  assert.equal(parseTeamLink('http://106.53.163.212/group/1234').value.gid, 1234)
  assert.equal(parseTeamLink('106.53.163.212/group/88/contest').value.url, 'http://106.53.163.212/group/88/contest')
  assert.equal(parseTeamLink('1234').value.url, 'http://106.53.163.212/group/1234/contest')
  assert.deepEqual(parseTeamLink(''), { ok: true, value: null })
  assert.deepEqual(parseTeamLink(undefined), { ok: true, value: null })
  assert.equal(parseTeamLink('https://example.org/team/1234').ok, false)
  assert.equal(parseTeamLink('0').ok, false)
})

test('canonicalProblemId and difficultyLabel keep their Luogu meaning', () => {
  assert.equal(canonicalProblemId('p1001'), 'P1001')
  assert.equal(canonicalProblemId('at_abc123_a'), 'AT_abc123_a')
  assert.equal(difficultyLabel(1), '入门')
  assert.equal(difficultyLabel(7), 'NOI/NOI+/CTSC')
  assert.equal(difficultyLabel(99), '难度 99')
})

test('parseLuoguInputs accepts multiple list IDs or problem IDs, separated by commas or whitespace', () => {
  const lists = parseLuoguInputs('100，101\n102  https://www.luogu.com.cn/training/103 ')
  assert.equal(lists.ok, true)
  assert.deepEqual(lists.values.map(item => `${item.kind}:${item.trainingId}`), [
    'training:100', 'training:101', 'training:102', 'training:103',
  ])

  const problems = parseLuoguInputs('P1001, p1002、B2002；https://www.luogu.com.cn/problem/P1003')
  assert.equal(problems.ok, true)
  assert.deepEqual(problems.values.map(item => item.problemId), ['P1001', 'P1002', 'B2002', 'P1003'])

  const duplicates = parseLuoguInputs('100 101 100 P1001 p1001 P1001')
  assert.equal(duplicates.ok, true)
  assert.deepEqual(duplicates.values.map(item => item.kind === 'training' ? item.trainingId : item.problemId), [
    '100', '101', 'P1001',
  ])
  assert.equal(parseLuoguInputs('100 not-a-problem').ok, false)
  assert.equal(parseLuoguInputs('').ok, false)
})

function contextHtml(context) {
  return `<!DOCTYPE html><html><head><script id="lentille-context" type="application/json">${JSON.stringify(context)}</script></head><body></body></html>`
}

test('fetchLuoguManifest follows the Luogu cookie self-redirect and builds a training manifest', async () => {
  const calls = []
  const fetchImpl = async (url, init) => {
    calls.push({ url, headers: init.headers })
    if (calls.length === 1) {
      assert.equal(init.headers.cookie, undefined)
      return new Response('', {
        status: 302,
        headers: { location: 'https://www.luogu.com.cn/training/100', 'set-cookie': 'C3VK=test; Max-Age=300; Path=/' },
      })
    }
    assert.match(init.headers.cookie, /C3VK=test/)
    assert.equal(url, 'https://www.luogu.com.cn/training/100')
    return new Response(contextHtml({
      data: {
        training: {
          id: 100,
          name: '【入门1】顺序结构',
          problems: [
            { pid: 'B2002', name: 'Hello,World!', difficulty: 2, tags: [353] },
            { pid: 'P1001', name: 'A+B Problem', difficulty: 1, tags: [1] },
          ],
        },
      },
    }), { status: 200 })
  }

  const manifest = await fetchLuoguManifest({
    kind: 'training', trainingId: '100', url: 'https://www.luogu.com.cn/training/100',
  }, { fetchImpl })
  assert.equal(calls.length, 2)
  assert.equal(manifest.kind, 'training')
  assert.equal(manifest.title, '【入门1】顺序结构')
  assert.equal(manifest.problemCount, 2)
  // The list order is kept; no difficulty sorting is applied.
  assert.deepEqual(manifest.problems.map(problem => problem.pid), ['B2002', 'P1001'])
  assert.equal(manifest.problems[0].difficultyLabel, '普及−')
  assert.equal(manifest.problems[1].difficultyLabel, '入门')
  assert.equal(manifest.sourceUrl, 'https://www.luogu.com.cn/training/100')
})

test('fetchLuoguManifest builds a single-problem manifest', async () => {
  const fetchImpl = async () => new Response(contextHtml({
    data: { problem: { pid: 'P1001', name: 'A+B Problem', difficulty: 1 } },
  }), { status: 200 })
  const manifest = await fetchLuoguManifest({
    kind: 'problem', problemId: 'P1001', url: 'https://www.luogu.com.cn/problem/P1001',
  }, { fetchImpl })
  assert.equal(manifest.kind, 'problem')
  assert.equal(manifest.problemCount, 1)
  assert.equal(manifest.title, 'P1001 A+B Problem')
  assert.deepEqual(manifest.problems, [{ pid: 'P1001', name: 'A+B Problem', difficulty: 1, difficultyLabel: '入门' }])
})

test('fetchLuoguManifest reports a challenge-looking page as a readable error', async () => {
  const fetchImpl = async () => new Response('<html><body>verify</body></html>', { status: 200 })
  await assert.rejects(
    () => fetchLuoguManifest({ kind: 'training', trainingId: '100', url: 'https://www.luogu.com.cn/training/100' }, { fetchImpl }),
    error => error instanceof LuoguFetchError && /验证页/.test(error.message),
  )
})

test('fetchLuoguManifest reports HTTP 403 as a readable error', async () => {
  const fetchImpl = async () => new Response('no', { status: 403 })
  await assert.rejects(
    () => fetchLuoguManifest({ kind: 'training', trainingId: '100', url: 'https://www.luogu.com.cn/training/100' }, { fetchImpl }),
    error => error instanceof LuoguFetchError && /403/.test(error.message),
  )
})
