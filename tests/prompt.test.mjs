import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  buildImportPrompt,
  normalizeProblemType,
  normalizeTestCaseCount,
  oiScorePlan,
  DEFAULT_TEST_CASE_COUNT,
  MIN_TEST_CASE_COUNT,
  MAX_TEST_CASE_COUNT,
} from '../lib/prompt.js'

const skillSource = fileURLToPath(new URL('../skills/hoj-luogu-import/', import.meta.url))

function trainingRun() {
  const problems = [
    { pid: 'B2002', name: 'Hello,World!', difficulty: 1, difficultyLabel: '入门' },
    { pid: 'P1001', name: 'A+B Problem', difficulty: 1, difficultyLabel: '入门' },
  ]
  const entries = [{
    kind: 'training', trainingId: '100', url: 'https://www.luogu.com.cn/training/100',
    title: '【入门1】顺序结构', problemCount: 2,
  }]
  return {
    input: { luogu: 'https://www.luogu.com.cn/training/100', mode: 'training' },
    exportDir: '/tmp/hoj_luogu_exports',
    request: {
      kind: 'training', entries, sourceUrl: entries[0].url, exportDir: '/tmp/hoj_luogu_exports',
    },
    title: '【入门1】顺序结构',
    manifest: {
      kind: 'training', refId: '100', title: '【入门1】顺序结构',
      sourceUrl: 'https://www.luogu.com.cn/training/100', problemCount: 2,
      sources: [{ kind: 'training', trainingId: '100', title: '【入门1】顺序结构', problemCount: 2 }],
      problems,
    },
  }
}

test('training prompt is ZIP-only, keeps list order, carries the mapping and receipt fields', () => {
  const prompt = buildImportPrompt({ run: trainingRun() })
  assert.match(prompt, /hoj-luogu-import/)
  assert.match(prompt, /只生成 ZIP/)
  assert.match(prompt, /用户手动导入/)
  assert.equal(prompt.includes('不要登录、查询、上传或修改 HOJ'), false)
  assert.equal(prompt.includes('不要创建团队比赛'), false)
  assert.equal(prompt.includes('自动导入'), false)
  assert.equal(prompt.includes('hoj-api.md'), false)
  assert.match(prompt, /references\/hoj-zip-format\.md/)
  assert.match(prompt, /不要按难度排序/)
  assert.doesNotMatch(prompt, /按洛谷难度从低到高|difficulty 数值从低到高|按难度升序打包/)
  assert.ok(prompt.includes('1. 题单 100｜【入门1】顺序结构｜https://www.luogu.com.cn/training/100'))
  assert.ok(prompt.includes('1. B2002 Hello,World!（入门）'))
  assert.ok(prompt.includes('2. P1001 A+B Problem（入门）'))
  assert.ok(prompt.includes('HOJ `difficulty` 取值按洛谷难度映射'))
  assert.ok(prompt.includes('洛谷 `difficulty`=1（入门）→ HOJ 0（简单）'))
  assert.ok(prompt.includes('`difficulty`=2（普及−）或 3（普及/提高−）→ HOJ 1（中等）'))
  assert.ok(prompt.includes('其余（0、4–7）→ HOJ 2（困难）'))
  assert.match(prompt, /10 个测试点/)
  assert.ok(prompt.includes('题目类型：ACM（HOJ `problem.type` = 0）'))
  assert.ok(prompt.includes('## 题目类型：ACM'))
  assert.ok(prompt.includes('- 每题的 `problem.type` 写 `0`。'))
  assert.ok(prompt.includes('不要写 `score`'))
  assert.equal(prompt.includes('"score": 10'), false)
  assert.match(prompt, /\/tmp\/hoj_luogu_exports/)
  assert.match(prompt, /hoj_luogu_training_100\.zip/)
  assert.match(prompt, /```json/)
  for (const field of ['outcome', 'zipPath', 'zipSha256', 'problemCount', 'testCaseCount',
    'problems', 'verification', 'errors', 'problemId', 'verified']) {
    assert.match(prompt, new RegExp(field))
  }
  assert.doesNotMatch(prompt, /gid=1234|创建团队比赛：是/)
})

test('prompt falls back to the skill copy bundled inside the installed plugin', () => {
  assert.ok(existsSync(path.join(skillSource, 'SKILL.md')))
  assert.ok(existsSync(path.join(skillSource, 'references', 'hoj-zip-format.md')))
  assert.ok(existsSync(path.join(skillSource, 'references', 'testing-and-evidence.md')))
  const prompt = buildImportPrompt({ run: trainingRun() })
  assert.ok(prompt.includes('如果 skill 工具没有列出 `hoj-luogu-import`'))
  assert.ok(prompt.includes(`${skillSource}SKILL.md`))
  assert.ok(prompt.includes('不要因为技能没有复制到用户技能目录而中止'))
})

test('batch prompt accepts multiple training lists or problem IDs and keeps their input order', () => {
  const run = trainingRun()
  const entries = [
    ...run.request.entries,
    { kind: 'training', trainingId: '101', url: 'https://www.luogu.com.cn/training/101', title: '【入门2】分支结构', problemCount: 18 },
    { kind: 'problem', problemId: 'P1001', url: 'https://www.luogu.com.cn/problem/P1001', title: 'P1001 A+B Problem', problemCount: 1 },
  ]
  run.input.luogu = '100 101 P1001'
  run.request = { kind: 'batch', entries, exportDir: '/tmp/hoj_luogu_exports' }
  run.title = '【入门1】顺序结构 + 【入门2】分支结构 + P1001 A+B Problem'
  run.manifest = {
    kind: 'batch', title: run.title, sourceUrl: null, problemCount: 3,
    sources: entries.map(entry => ({ ...entry, sourceUrl: entry.url })),
    problems: [
      { pid: 'B2002', name: 'Hello,World!', difficulty: 1, difficultyLabel: '入门' },
      { pid: 'P1001', name: 'A+B Problem', difficulty: 1, difficultyLabel: '入门' },
      { pid: 'P5709', name: 'Apples', difficulty: 1, difficultyLabel: '入门' },
    ],
  }
  const prompt = buildImportPrompt({ run })
  assert.match(prompt, /输入数量：3/)
  assert.ok(prompt.includes('1. 题单 100｜【入门1】顺序结构｜'))
  assert.ok(prompt.includes('2. 题单 101｜【入门2】分支结构｜'))
  assert.ok(prompt.includes('3. 题号 P1001｜P1001 A+B Problem｜'))
  assert.match(prompt, /hoj_luogu_batch\.zip/)
  assert.match(prompt, /只生成 ZIP/)
  assert.match(prompt, /不要按难度排序/)
  assert.match(prompt, /跨输入出现的同一洛谷题号只保留第一次出现/)
})

test('OI prompt sets HOJ type 1 and gives every test case a 10-point score', () => {
  const run = trainingRun()
  run.input.problemType = 'oi'
  run.request.problemType = 'oi'
  const prompt = buildImportPrompt({ run })
  assert.ok(prompt.includes('题目类型：OI（HOJ `problem.type` = 1）'))
  assert.ok(prompt.includes('## 题目类型：OI'))
  assert.ok(prompt.includes('- 每题的 `problem.type` 写 `1`。'))
  assert.ok(prompt.includes('"score": 10'))
  assert.ok(prompt.includes('problem.ioScore: 100'))
  assert.ok(prompt.includes('judgeCaseMode: "default"'))
  assert.ok(prompt.includes('不要写 `groupNum`'))
  assert.ok(!prompt.includes('`problem.type` 写 `0`'))
  assert.ok(!prompt.includes('samples` 每项只写'))
})

test('regenerated prompt lists cumulative exclusions, keeps OI settings and avoids overwriting the old ZIP', () => {
  const run = trainingRun()
  run.input.problemType = 'oi'
  run.request.problemType = 'oi'
  const excluded = run.manifest.problems.shift()
  run.manifest.problemCount = 1
  run.manifest.excludedProblems = [{ ...excluded, pid: 'b2002' }]
  run.manifest.excludedPids = ['b2002']
  run.manifest.excludedProblemCount = 1
  run.request.excludedPids = ['b2002']
  run.request.sourceRunId = 'run-source'
  const prompt = buildImportPrompt({ run })
  assert.ok(prompt.includes('题目类型：OI（HOJ `problem.type` = 1）'))
  assert.ok(prompt.includes('- 需排除的题目数：1'))
  assert.ok(prompt.includes('- 需排除的洛谷题号：B2002'))
  assert.ok(prompt.includes('## 排除已在 HOJ 题库出现的题目（本次为重新生成）'))
  assert.ok(prompt.includes('要排除的洛谷题号（累计，共 1 题）：B2002'))
  assert.ok(prompt.includes('本次只导出剩余的 1 题'))
  assert.ok(prompt.includes('**必须逐题跳过所有排除题号**'))
  assert.ok(prompt.includes('最终 ZIP、`manifest.csv`、`README.md`、验证计数和最终回执都只包含剩余题目'))
  assert.ok(prompt.includes('原 ZIP 和已有产物保留不动'))
  assert.ok(prompt.includes('hoj_luogu_training_100_excluded_1.zip'))
  assert.equal(prompt.includes('hoj_luogu_training_100.zip'), false)
  assert.ok(prompt.includes('1. **核对清单。** 先按「需排除的洛谷题号」逐题跳过排除项'))
  assert.ok(prompt.includes('**排除后额外核对：** 最终题目清单、ZIP、计数和回执均不得出现排除题号（B2002）'))
  assert.ok(prompt.includes('已按洛谷题号去重；已排除 1 题'))
  assert.match(prompt, /^1\. P1001 A\+B Problem（入门）$/m)
  assert.equal((prompt.match(/^1\. P1001 A\+B Problem（入门）$/gm) ?? []).length, 1)
  assert.doesNotMatch(prompt, /^\d+\. B2002 /m)
  // The source list remains in "输入明细", but only the single remaining
  // problem is fetched/generated. B2002 must appear as an exclusion, not a task.
  assert.ok(prompt.includes('合并后的题目数：1'))
  assert.match(prompt, /本次只导出剩余的 1 题[\s\S]*?绝不能包含排除题号/)
})

test('normalizeProblemType defaults to ACM and rejects unsupported values', () => {
  assert.equal(normalizeProblemType(undefined), 'acm')
  assert.equal(normalizeProblemType(null), 'acm')
  assert.equal(normalizeProblemType(''), 'acm')
  assert.equal(normalizeProblemType(' OI '), 'oi')
  assert.equal(normalizeProblemType('acm'), 'acm')
  assert.equal(normalizeProblemType('io'), null)
  assert.equal(normalizeProblemType(0), null)
  assert.equal(normalizeProblemType('0'), null)
})

test('test-case count defaults to 10, accepts only integers from 5 to 20 and applies a 100-point OI plan', () => {
  assert.equal(DEFAULT_TEST_CASE_COUNT, 10)
  assert.equal(MIN_TEST_CASE_COUNT, 5)
  assert.equal(MAX_TEST_CASE_COUNT, 20)
  assert.equal(normalizeTestCaseCount(undefined), 10)
  assert.equal(normalizeTestCaseCount(null), 10)
  assert.equal(normalizeTestCaseCount(''), 10)
  assert.equal(normalizeTestCaseCount(' 6 '), 6)
  assert.equal(normalizeTestCaseCount(5), 5)
  assert.equal(normalizeTestCaseCount(20), 20)
  for (const invalid of [4, 21, 5.5, '5.5', 'abc', '1e1', 0, -1, NaN, Infinity, {}]) {
    assert.equal(normalizeTestCaseCount(invalid), null, `rejects ${String(invalid)}`)
  }
  assert.equal(oiScorePlan(10).join(','), '10,10,10,10,10,10,10,10,10,10')
  assert.equal(oiScorePlan(5).join(','), '20,20,20,20,20')
  assert.equal(oiScorePlan(20).join(','), '5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5')
  assert.equal(oiScorePlan(6).join(','), '17,17,17,17,16,16')
  for (let count = 5; count <= 20; count++) {
    assert.equal(oiScorePlan(count).length, count)
    assert.equal(oiScorePlan(count).reduce((sum, score) => sum + score, 0), 100)
    assert.ok(oiScorePlan(count).every(score => Number.isInteger(score) && score > 0))
  }

  const run = trainingRun()
  run.input.problemType = 'oi'
  run.request.problemType = 'oi'
  run.input.testCaseCount = 7
  run.request.testCaseCount = 7
  const prompt = buildImportPrompt({ run })
  assert.match(prompt, /每题测试点数量：7 个/)
  assert.match(prompt, /每题生成 7 个测试点/)
  assert.ok(prompt.includes('/1.in`…`7.out`'))
  assert.ok(prompt.includes('{"input":"7.in","output":"7.out"}'))
  assert.ok(prompt.includes('"score": 15、"score": 15、"score": 14'))
  assert.ok(prompt.includes('15、15、14、14、14、14、14，合计 100'))
  assert.match(prompt, /"testCaseCount": 14/)
  assert.match(prompt, /testCaseCount` 应为实际题数 × 7/)
  assert.ok(!prompt.includes('10 个测试点'))

  run.input.problemType = 'acm'
  run.request.problemType = 'acm'
  const acmPrompt = buildImportPrompt({ run })
  assert.match(acmPrompt, /每题生成 7 个测试点/)
  assert.ok(!acmPrompt.includes('"score": 15'))
})

test('an invalid stored count falls back to 10 so legacy or damaged runs still build', () => {
  const run = trainingRun()
  run.request.testCaseCount = 99
  const prompt = buildImportPrompt({ run })
  assert.match(prompt, /每题测试点数量：10 个/)
  assert.match(prompt, /每题生成 10 个测试点/)
})

test('single-problem prompt is also ZIP-only and does not mention a team', () => {
  const entry = {
    kind: 'problem', problemId: 'P1001', url: 'https://www.luogu.com.cn/problem/P1001',
    title: 'P1001 A+B Problem', problemCount: 1,
  }
  const run = {
    input: { luogu: 'P1001', mode: 'problem' },
    exportDir: '/tmp/hoj_luogu_exports',
    request: { kind: 'problem', entries: [entry], exportDir: '/tmp/hoj_luogu_exports' },
    title: 'P1001 A+B Problem',
    manifest: {
      kind: 'problem', refId: 'P1001', title: 'P1001 A+B Problem',
      sourceUrl: 'https://www.luogu.com.cn/problem/P1001', problemCount: 1,
      problems: [{ pid: 'P1001', name: 'A+B Problem', difficulty: 1, difficultyLabel: '入门' }],
    },
  }
  const prompt = buildImportPrompt({ run })
  assert.match(prompt, /输入数量：1/)
  assert.match(prompt, /只生成 ZIP/)
  assert.match(prompt, /hoj_luogu_problem_p1001\.zip/)
  assert.match(prompt, /"zipPath"/)
  assert.doesNotMatch(prompt, /目标团队|gid=/)
})

test('prompt limits a giant manifest listing and says so', () => {
  const run = trainingRun()
  run.manifest.problemCount = 250
  run.manifest.problems = Array.from({ length: 250 }, (_, i) => ({
    pid: `P${1000 + i}`, name: `Problem ${i}`, difficulty: 1, difficultyLabel: '入门',
  }))
  const prompt = buildImportPrompt({ run })
  assert.match(prompt, /仅列出前 200 题，共 250 题/)
  assert.equal((prompt.match(/^\d+\. P\d+ Problem \d+（入门）$/gm) ?? []).length, 200)
})

test('prompt leaves problem.author unset so HOJ uses the uploading account', () => {
  const prompt = buildImportPrompt({ run: trainingRun() })
  assert.match(prompt, /`problem\.author` 不要写入/)
  assert.match(prompt, /HOJ 导入时会用当前上传账号的用户名自动补全作者/)
  assert.match(prompt, /每题 JSON 都不含 `problem\.author`/)
  assert.doesNotMatch(prompt, /作者\s*`?彭老师/)
  assert.doesNotMatch(prompt, /"author"\s*:/)
})
