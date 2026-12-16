import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const source = await readFile(new URL('../client.js', import.meta.url), 'utf8')
const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))

let registration = null
globalThis.window = {
  __ModuleLoader__: {
    load(definition) { registration = definition },
  },
}

await import('../client.js')

const fakeReact = {
  createElement: () => null,
  useCallback: fn => fn,
  useEffect: () => undefined,
  useMemo: fn => fn(),
  useState: value => [value, () => undefined],
}

test('client registers a module-loader factory under the exact package name', () => {
  assert.ok(registration, 'window.__ModuleLoader__.load was called')
  assert.equal(registration.id, packageJson.name)
  assert.equal(typeof registration.factory, 'function')
  const module = registration.factory(name => {
    assert.equal(name, 'react')
    return fakeReact
  })
  assert.deepEqual(module.inject, ['slots', 'locale'])
  assert.equal(typeof module.apply, 'function')
})

test('client apply registers dictionaries, the main page and the sidebar launcher with the same panel id', () => {
  const module = registration.factory(() => fakeReact)
  const captured = { dictionaries: null, slots: [], localeNs: null, effects: [] }
  const fakeCtx = {
    effect(fn, label) {
      captured.effects.push(label)
      return fn()
    },
    locale: {
      register(ns, dicts) {
        captured.localeNs = ns
        captured.dictionaries = dicts
        return () => undefined
      },
      bind(ns) {
        return key => key
      },
    },
    slots: {
      inject(name, callback) {
        captured.slots.push({ injected: name })
        return callback()
      },
      register(spec, component) {
        captured.slots.push({ spec, component })
        return () => undefined
      },
    },
    get() { return undefined },
  }
  module.apply(fakeCtx)

  assert.equal(captured.localeNs, 'luogu-hoj-import')
  assert.deepEqual(Object.keys(captured.dictionaries).sort(), ['en', 'zh'])
  const zhKeys = Object.keys(captured.dictionaries.zh).sort()
  const enKeys = Object.keys(captured.dictionaries.en).sort()
  assert.deepEqual(zhKeys, enKeys)

  const main = captured.slots.find(entry => entry.spec && entry.spec.name === 'main')
  const sidebar = captured.slots.find(entry => entry.spec && entry.spec.name === 'sidebar.panellist')
  assert.ok(main, 'main registration exists')
  assert.ok(sidebar, 'sidebar.panellist registration exists')
  assert.equal(main.spec.key, 'luogu-hoj-import')
  assert.equal(sidebar.spec.id, 'luogu-hoj-import')
  assert.equal(main.spec.locale, 'luogu-hoj-import')
  assert.equal(sidebar.spec.locale, 'luogu-hoj-import')
  assert.equal(typeof sidebar.spec.label, 'function')
  assert.equal(sidebar.spec.label(), 'nav.title')
  assert.equal(typeof main.component, 'function')
  assert.equal(typeof sidebar.component, 'function')
  assert.ok(captured.slots.some(entry => entry.injected === 'main'))
  assert.ok(captured.slots.some(entry => entry.injected === 'sidebar.panellist'))
})

test('every literal translation key used by the client exists in both dictionaries', async () => {
  const module = registration.factory(() => fakeReact)
  let dicts = null
  const ctx = {
    effect: fn => fn(),
    locale: {
      register(ns, value) { dicts = value; return () => undefined },
      bind: () => key => key,
    },
    slots: { inject: (name, cb) => cb(), register: () => () => undefined },
  }
  module.apply(ctx)
  const keys = new Set()
  for (const match of source.matchAll(/\bt\('([^']+)'/g)) keys.add(match[1])
  for (const key of keys) {
    assert.ok(Object.prototype.hasOwnProperty.call(dicts.zh, key), `missing zh key: ${key}`)
    assert.ok(Object.prototype.hasOwnProperty.call(dicts.en, key), `missing en key: ${key}`)
  }
  for (const mode of ['training', 'problem']) {
    for (const prefix of ['form.luoguLabel', 'form.luoguPlaceholder', 'form.luoguHelp', 'form.example']) {
      const key = `${prefix}.${mode}`
      assert.ok(dicts.zh[key], `missing zh dynamic key: ${key}`)
      assert.ok(dicts.en[key], `missing en dynamic key: ${key}`)
    }
  }
  for (const status of ['starting', 'running', 'completed', 'blocked', 'ended', 'failed']) {
    assert.ok(dicts.zh[`status.${status}`], `missing status.${status}`)
  }
  assert.ok(dicts.zh['history.kind.training'] && dicts.zh['history.kind.problem'])
  for (const type of ['acm', 'oi']) {
    assert.ok(dicts.zh[`history.problemType.${type}`], `missing history.problemType.${type}`)
    assert.ok(dicts.en[`history.problemType.${type}`], `missing en history.problemType.${type}`)
    assert.ok(dicts.zh[`run.problemType.${type}`], `missing run.problemType.${type}`)
    assert.ok(dicts.en[`run.problemType.${type}`], `missing en run.problemType.${type}`)
  }
  for (const key of [
    'form.problemTypeLabel', 'form.typeAcm', 'form.typeOi',
    'form.testCaseCountLabel', 'form.testCaseCountHelp', 'form.errorTestCaseCount',
    'run.testCaseCount', 'run.result.showFileInfo',
    'run.result.pathLabel',
  ]) {
    assert.ok(dicts.zh[key], `missing zh key: ${key}`)
    assert.ok(dicts.en[key], `missing en key: ${key}`)
  }
  for (const removed of ['form.problemTypeHelp', 'run.exclude.hint', 'run.result.manualHint']) {
    assert.equal(dicts.zh[removed], undefined, `removed zh key: ${removed}`)
    assert.equal(dicts.en[removed], undefined, `removed en key: ${removed}`)
    assert.equal(source.includes(removed), false, `no stale UI usage: ${removed}`)
  }
  for (const [name, dict] of [['zh', dicts.zh], ['en', dicts.en]]) {
    const copy = Object.values(dict).join('\n')
    for (const banned of [
      '五区联盟', 'Wuqu', '不会上传', '不会创建团队', '不会自动上传',
      'never uploads', 'creates a team contest',
    ]) {
      assert.equal(copy.includes(banned), false, `${name} copy avoids: ${banned}`)
    }
  }
  assert.equal(source.includes('五区联盟'), false)
  assert.equal(source.includes('Wuqu'), false)
  assert.equal(source.includes('lhi-contest'), false)
  assert.match(source, /problemType/)
  assert.match(source, /onProblemTypeChange/)
  assert.ok(keys.size > 30, 'found translation usages')
})

test('client source has no top-level side effects besides registering the factory', () => {
  assert.equal(source.includes('document.body'), false)
  assert.equal(source.includes('localStorage'), false)
  assert.equal(source.includes('eval('), false)
})

test('client wires exclusion checkboxes to a regenerate request and resets them per record', () => {
  assert.match(source, /sourceRunId, excludePids/)
  assert.match(source, /onToggleProblem\(problem\.pid\)/)
  assert.match(source, /selectedSet\.has\(problem\.pid\)/)
  assert.match(source, /t\('run\.exclude\.action'\)/)
  assert.match(source, /t\('run\.exclude\.applied'/)
  assert.match(source, /runExcludedCount\(run\) > 0/)
  assert.match(source, /key: selected\.id/)
})

test('pasted HOJ duplicate list parses LUOGU ids, deduplicates and matches manifest problems', () => {
  const module = registration.factory(() => fakeReact)
  const { parseHojDuplicatePids, matchHojDuplicatePids } = module.helpers
  const sample = '[导入结果] 成功数：0, 失败数：35, 重复失败的题目ID：[LUOGU-P2141, LUOGU-P5731, LUOGU-P5730, LUOGU-P5015, LUOGU-P1554, LUOGU-P1598, LUOGU-P1553, LUOGU-P1597, LUOGU-P1614, LUOGU-P5733, LUOGU-P5732, LUOGU-P5734, LUOGU-P1308, LUOGU-P1428, LUOGU-P5729, LUOGU-P1161, LUOGU-P1320, LUOGU-P2550, LUOGU-P1125, LUOGU-P1047, LUOGU-P5728, LUOGU-P2911, LUOGU-P1321, LUOGU-P5727, LUOGU-P1200, LUOGU-P3741, LUOGU-P2615, LUOGU-P1603, LUOGU-P1427, LUOGU-P1789, LUOGU-P1205, LUOGU-P1765, LUOGU-P1914, LUOGU-P1957, LUOGU-P1319]'
  const pids = parseHojDuplicatePids(sample)
  assert.equal(pids.length, 35)
  assert.equal(pids[0], 'P2141')
  assert.ok(pids.every(pid => /^P\d+$/.test(pid)))

  assert.deepEqual(
    parseHojDuplicatePids('重复失败的题目ID：[LUOGU-P2141, luogu-p2141, LUOGU-P5731]'),
    ['P2141', 'P5731'],
  )
  assert.deepEqual(
    parseHojDuplicatePids('重复失败的题目ID：[P2141, P5731，p2141]'),
    ['P2141', 'P5731'],
  )
  assert.deepEqual(parseHojDuplicatePids('错误：网络异常'), [])
  assert.deepEqual(parseHojDuplicatePids(''), [])

  const problems = [{ pid: 'P5731' }, { pid: 'P1000' }, { pid: 'P2141' }]
  assert.deepEqual(matchHojDuplicatePids(sample, problems), ['P5731', 'P2141'])
  assert.deepEqual(matchHojDuplicatePids('重复失败的题目ID：[LUOGU-P9999]', problems), [])
  assert.deepEqual(matchHojDuplicatePids('', problems), [])
})

test('client auto-selects matched duplicate problems from pasted HOJ errors and guards all-selected state', () => {
  assert.match(source, /const \[hojErrorText, setHojErrorText\] = useState\(''\)/)
  assert.match(source, /const matchedPids = matchHojDuplicatePids\(value, problems\)/)
  assert.match(source, /setExcludePids\(previous => \{/)
  assert.match(source, /const allSelected = problems\.length > 0 && problems\.every\(problem => selectedSet\.has\(problem\.pid\)\)/)
  assert.match(source, /disabled: selectedPids\.length === 0 \|\| regenerating \|\| allSelected/)
  assert.match(source, /t\('run\.exclude\.pasteLabel'\)/)
  assert.match(source, /t\('run\.exclude\.pasteMatched'/)
  assert.match(source, /t\('run\.exclude\.allSelected'/)
  assert.match(source, /t\('run\.exclude\.clear'\)/)
  assert.match(source, /onClearSelection: clearSelection/)
})

test('client shows mode-specific input examples and a compact result card without repeating the manifest', () => {
  assert.match(source, /t\('form\.exampleLabel'\)/)
  assert.match(source, /t\(`form\.example\.\$\{mode\}`\)/)
  assert.match(source, /'aria-describedby': 'lhi-mode-example'/)

  const resultStart = source.indexOf('function ResultCard')
  const resultEnd = source.indexOf('function RunDetail', resultStart)
  assert.ok(resultStart > 0 && resultEnd > resultStart)
  const resultSource = source.slice(resultStart, resultEnd)
  assert.equal(resultSource.includes('run.result.mappings'), false)
  assert.equal(resultSource.includes('lhi-table'), false)
  assert.equal(resultSource.includes('lhi-tableWrap'), false)
  assert.match(resultSource, /t\('run\.result\.copyPath'\)/)
  assert.match(resultSource, /t\('run\.result\.copySha'\)/)
  assert.match(resultSource, /t\('run\.result\.verificationSummary'/)
  assert.match(resultSource, /t\('run\.result\.summary'\)/)
  assert.match(resultSource, /className: 'lhi-details lhi-resultPanel'/)
  assert.match(source, /navigator\.clipboard\.writeText\(value\)/)
  assert.match(source, /function CopyButton\(/)
})

test('client validates the optional test-case count and hides file path and SHA-256 behind a closed details block', () => {
  const module = registration.factory(() => fakeReact)
  const { runTestCaseCount } = module.helpers
  assert.equal(runTestCaseCount({ request: { testCaseCount: 7 }, input: {} }), 7)
  assert.equal(runTestCaseCount({ request: {}, input: { testCaseCount: '12' } }), 12)
  assert.equal(runTestCaseCount({ request: {}, input: {} }), 10)
  assert.equal(runTestCaseCount({ request: { testCaseCount: 4 }, input: {} }), 10)
  assert.equal(runTestCaseCount({ request: { testCaseCount: 21 }, input: {} }), 10)
  assert.equal(runTestCaseCount(null), 10)

  assert.match(source, /const \[testCaseCount, setTestCaseCount\] = useState\('10'\)/)
  assert.match(source, /const trimmedCount = testCaseCount\.trim\(\)/)
  assert.match(source, /!\/\^\\d\+\$\/\.test\(trimmedCount\) \|\| Number\(trimmedCount\) < 5 \|\| Number\(trimmedCount\) > 20/)
  assert.match(source, /t\('form\.errorTestCaseCount'\)/)
  assert.match(source, /testCaseCount: Number\(trimmedCount\),/)
  assert.match(source, /type: 'number',/)
  assert.match(source, /min: 5, max: 20, step: 1, inputMode: 'numeric'/)
  assert.match(source, /onTestCaseCountChange: handleTestCaseCountChange/)
  assert.match(source, /t\('run\.testCaseCount', \{ count: runTestCaseCount\(run\) \}\)/)
  assert.equal(source.includes('ACM 按通过测试点计'), false)
  assert.equal(source.includes('本插件不会自动上传，也不会创建比赛'), false)
  assert.equal(source.includes('若 HOJ 导入时提示部分题目已存在'), false)

  const resultStart = source.indexOf('function ResultCard')
  const resultEnd = source.indexOf('function RunDetail', resultStart)
  const resultSource = source.slice(resultStart, resultEnd)
  const fileDetailsStart = resultSource.indexOf("className: 'lhi-details lhi-resultFileDetails'")
  const verificationStart = resultSource.indexOf("t('run.result.verification')")
  assert.ok(fileDetailsStart > 0, 'file details block exists in ResultCard')
  assert.ok(verificationStart > fileDetailsStart, 'verification follows the hidden file details block')
  const fileBlock = resultSource.slice(fileDetailsStart, verificationStart)
  assert.match(fileBlock, /t\('run\.result\.showFileInfo'\)/)
  assert.match(fileBlock, /t\('run\.result\.pathLabel'\)/)
  assert.match(fileBlock, /lhi-resultPath/)
  assert.match(fileBlock, /lhi-resultSha/)
  assert.match(fileBlock, /className: 'lhi-fileField lhi-resultPath'/)
  assert.match(fileBlock, /className: 'lhi-fileField lhi-resultSha'/)
  assert.match(fileBlock, /className: 'lhi-fileFieldHead'/)
  assert.match(fileBlock, /className: 'lhi-fileFieldValue lhi-resultPathText'/)
  assert.match(fileBlock, /className: 'lhi-fileFieldValue lhi-resultShaText'/)
  assert.ok(fileBlock.indexOf('t(\'run.result.pathLabel\')') < fileBlock.indexOf('lhi-resultPathText'))
  assert.ok(fileBlock.indexOf('t(\'run.result.shaLabel\')') < fileBlock.indexOf('lhi-resultShaText'))
  assert.equal(fileBlock.includes('open:'), false, 'file details start collapsed')
  assert.match(source, /\.lhi-resultFileInfo \{\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n  border: 1px solid var\(--dsw-alias-border-l1\);/)
  assert.match(source, /\.lhi-fileFieldHead \{\n  display: flex;\n  align-items: center;\n  justify-content: space-between;/)
  assert.match(source, /\.lhi-fileFieldValue \{\n  display: block;\n  min-width: 0;/)
  assert.match(source, /\.lhi-resultShaText \{ word-break: break-all; \}/)
  assert.equal(source.includes('lhi-resultShaLabel'), false)
})
