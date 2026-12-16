import test from 'node:test'
import assert from 'node:assert/strict'
import {
  describeToolCall,
  extractStructuredResult,
  isSettled,
  summarizeEvents,
  textOfContent,
} from '../lib/session-summary.js'

function assistant(seq, text) {
  return { type: 'assistant/message', seq, time: seq, data: { message: { content: [{ type: 'text', text }] } } }
}

test('summarizeEvents folds tool calls, errors and the last assistant text', () => {
  const summary = summarizeEvents([
    { type: 'turn/start', seq: 1, time: 1, data: { turn: 1 } },
    {
      type: 'tool/call', seq: 2, time: 2, data: {
        name: 'bash', arguments: JSON.stringify({ description: '读取题单', command: 'curl https://www.luogu.com.cn/training/100' }),
      },
    },
    {
      type: 'tool/result', seq: 3, time: 3, data: {
        message: { isError: true, content: [{ type: 'text', text: 'curl failed' }] },
      },
    },
    assistant(4, '中间回复'),
    { type: 'turn/end', seq: 5, time: 5, data: { reason: { kind: 'completed' } } },
    assistant(6, '最终回复'),
  ])
  assert.equal(summary.turnStarts, 1)
  assert.equal(summary.toolCalls, 1)
  assert.equal(summary.activities[0].name, 'bash')
  assert.equal(summary.activities[0].detail, '读取题单')
  assert.equal(summary.errors.length, 1)
  assert.equal(summary.errors[0].message, 'curl failed')
  assert.equal(summary.lastAssistantText, '最终回复')
  assert.equal(summary.lastTurnEndKind, 'completed')
  assert.equal(isSettled(summary), true)
  assert.equal(summary.lastSeq, 6)
})

test('a new turn after a turn end means the log is not settled', () => {
  const summary = summarizeEvents([
    { type: 'turn/start', seq: 1, data: { turn: 1 } },
    { type: 'turn/end', seq: 2, data: { reason: { kind: 'completed' } } },
    { type: 'turn/start', seq: 3, data: { turn: 2 } },
  ])
  assert.equal(summary.lastTurnStartSeq, 3)
  assert.equal(summary.lastTurnEndSeq, 2)
  assert.equal(isSettled(summary), false)
})

test('turn end error variants become error messages', () => {
  const summary = summarizeEvents([
    { type: 'turn/start', seq: 1, data: { turn: 1 } },
    { type: 'turn/end', seq: 2, time: 2, data: { reason: { kind: 'error', error: { message: 'provider down' } } } },
  ])
  assert.equal(summary.errors.length, 1)
  assert.match(summary.errors[0].message, /provider down/)
})

test('describeToolCall prefers a readable description and never leaks long payloads', () => {
  assert.equal(describeToolCall('bash', JSON.stringify({ description: '抓题面', command: 'a'.repeat(5000) })), '抓题面')
  assert.equal(describeToolCall('read', JSON.stringify({ file_path: '/tmp/a.txt' })), '/tmp/a.txt')
  assert.equal(describeToolCall('unknown', 'not json'), 'not json')
  assert.equal(describeToolCall('unknown', '{"description":"  简介  "}'), '简介')
})

test('textOfContent concatenates text blocks and ignores non-text blocks', () => {
  assert.equal(textOfContent([
    { type: 'reasoning', text: 'ignore' },
    { type: 'text', text: 'a' },
    { type: 'text', text: 'b' },
  ]), 'a\nb')
  assert.equal(textOfContent(null), '')
})

const receipt = {
  outcome: 'success',
  title: '【入门1】顺序结构',
  zipPath: '/tmp/hoj_luogu_training_100.zip',
  zipSha256: 'abcdef0123456789',
  problemCount: 1,
  testCaseCount: 10,
  contest: { cid: 88, title: '【入门1】顺序结构', url: 'http://106.53.163.212/group/1234/contest/88' },
  problems: [
    { pid: 'P1001', problemId: 'LUOGU-P1001', title: 'A+B Problem', hojId: 5102, contestDisplayId: 'A', reused: false, verified: true },
  ],
  verification: [{ name: '测试点数量', ok: true, detail: '10 × 1' }],
  errors: [],
}

test('extractStructuredResult takes the last valid fenced JSON block and removes it from prose', () => {
  const text = [
    '已完成导入。',
    '```json',
    JSON.stringify({ ...receipt, outcome: 'failed' }),
    '```',
    '最终结果：',
    '```json',
    JSON.stringify(receipt),
    '```',
  ].join('\n')
  const result = extractStructuredResult(text)
  assert.equal(result.outcome, 'success')
  assert.equal(result.contest.cid, 88)
  assert.equal(result.zipPath, '/tmp/hoj_luogu_training_100.zip')
  assert.equal(result.zipSha256, 'abcdef0123456789')
  assert.equal(result.problemCount, 1)
  assert.equal(result.testCaseCount, 10)
  assert.equal(result.problems[0].problemId, 'LUOGU-P1001')
  assert.equal(result.problems[0].title, 'A+B Problem')
  assert.equal(result.problems[0].verified, true)
  assert.equal(result.verification[0].ok, true)
  assert.match(result.summary, /已完成导入/)
  assert.doesNotMatch(result.summary, /```/)
  assert.doesNotMatch(result.summary, /"outcome":"failed"/)
})

test('extractStructuredResult accepts a bare JSON message and rejects non-receipt JSON', () => {
  assert.equal(extractStructuredResult(JSON.stringify(receipt)).outcome, 'success')
  assert.equal(extractStructuredResult('```json\n{"foo":"bar"}\n```'), null)
  assert.equal(extractStructuredResult('I am not a receipt'), null)
  assert.equal(extractStructuredResult(''), null)
})

test('extractStructuredResult normalises optional and malformed receipt fields', () => {
  const result = extractStructuredResult('```json\n' + JSON.stringify({
    outcome: 'blocked',
    contest: null,
    problems: [{ pid: 'B2002', problemId: 'LUOGU-B2002', hojId: '7', contestDisplayId: null, reused: true }],
    verification: [{ label: '可检索', ok: false }],
    errors: ['同名比赛已存在，请确认是否复用'],
  }) + '\n```')
  assert.equal(result.outcome, 'blocked')
  assert.equal(result.contest, null)
  assert.equal(result.zipPath, '')
  assert.equal(result.zipSha256, '')
  assert.equal(result.problemCount, 1)
  assert.equal(result.testCaseCount, null)
  assert.equal(result.problems[0].hojId, '7')
  assert.equal(result.problems[0].contestDisplayId, null)
  assert.equal(result.problems[0].verified, false)
  assert.equal(result.verification[0].name, '可检索')
  assert.equal(result.verification[0].ok, false)
  assert.deepEqual(result.errors, ['同名比赛已存在，请确认是否复用'])
})

test('extractStructuredResult only accepts http(s) contest links', () => {
  const result = extractStructuredResult('```json\n' + JSON.stringify({
    outcome: 'success', contest: { cid: 1, title: 'x', url: 'javascript:alert(1)' }, problems: [], verification: [],
  }) + '\n```')
  assert.equal(result.contest.url, null)
})
