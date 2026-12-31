import test from 'node:test'
import assert from 'node:assert/strict'
import { access, readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(new URL('../package.json', import.meta.url)))
const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
const patchText = await readFile(new URL('../cordis.patch.yml', import.meta.url), 'utf8')

test('manifest keeps the reserved package name and bundle wiring', () => {
  assert.equal(pkg.name, '@dsh-local/view-59190c63-cf81-41c7-94fc-53bd944a6f64')
  assert.equal(pkg.type, 'module')
  assert.equal(pkg.private, true)
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh.client.platform, 'web')
  assert.equal(pkg.dsh.client.immediately, true)
  assert.ok(Array.isArray(pkg.dsh.client.inject) && pkg.dsh.client.inject.length > 0)
  assert.equal(pkg.engines.dsh, '^0.3.0-rc.2 || ^0.4.0-rc.2')
  assert.ok(Array.isArray(pkg.files))
  for (const entry of ['index.js', 'client.js', 'cordis.patch.yml', 'lib', 'locale', 'README.md', 'icon.svg']) {
    assert.ok(pkg.files.includes(entry), `files includes ${entry}`)
  }
})

test('all exported runtime paths exist inside the package', async () => {
  assert.equal(pkg.exports['.'], './index.js')
  assert.equal(pkg.exports['./client'], './client.js')
  assert.equal(pkg.exports['./icon'], './icon.svg')
  assert.equal(pkg.exports['./locale/*.json'], './locale/*.json')
  await access(path.join(root, 'index.js'))
  await access(path.join(root, 'client.js'))
  await access(path.join(root, 'icon.svg'))
  const locales = await readdir(path.join(root, 'locale'))
  assert.deepEqual(locales.sort(), ['en.json', 'zh.json'])
  for (const name of pkg.files) {
    if (name.includes('*')) continue
    await access(path.join(root, name))
  }
})

test('cordis.patch.yml contains only an insert array with package-prefixed row ids', () => {
  assert.match(patchText, /^\s*-\s+insert:\s*$/m)
  assert.doesNotMatch(patchText, /groups\s*:|aliases|<<:|!\w+|include/i)
  const ids = [...patchText.matchAll(/^\s*-\s+id:\s*['"]?([^'"]+?)['"]?\s*$/gm)].map(match => match[1])
  assert.ok(ids.length >= 1)
  for (const id of ids) assert.ok(id.startsWith(`${pkg.name}:`), `row id is prefixed: ${id}`)
  const names = [...patchText.matchAll(/^\s*name:\s*['"]?([^'"]+?)['"]?\s*$/gm)].map(match => match[1])
  assert.ok(names.length >= 1)
  for (const name of names) assert.equal(name, pkg.name)
})

test('locale metadata has a title and description in both languages', async () => {
  for (const locale of ['zh', 'en']) {
    const json = JSON.parse(await readFile(path.join(root, 'locale', `${locale}.json`), 'utf8'))
    assert.equal(typeof json.meta.title, 'string')
    assert.ok(json.meta.title.length > 0)
    assert.equal(typeof json.meta.description, 'string')
    assert.ok(json.meta.description.length > 60)
  }
})

test('user-facing package copy calls the platform HOJ and uses the ZIP-format reference', async () => {
  const files = [
    'README.md', 'locale/zh.json', 'locale/en.json',
    'skills/hoj-luogu-import/SKILL.md', 'skills/hoj-luogu-import/references/hoj-zip-format.md',
  ]
  const copy = [pkg.description]
  for (const file of files) copy.push(await readFile(path.join(root, file), 'utf8'))
  const text = copy.join('\n')
  for (const banned of [
    '五区联盟', 'Wuqu Alliance', '不会自动上传', '不会创建团队比赛',
    'never uploads', 'creates a team contest', 'panel never uploads',
  ]) {
    assert.equal(text.includes(banned), false, `public copy avoids: ${banned}`)
  }
  for (const locale of ['zh', 'en']) {
    const json = JSON.parse(await readFile(path.join(root, 'locale', `${locale}.json`), 'utf8'))
    assert.match(json.meta.title, /HOJ ZIP$/)
  }
})

test('skill guidance leaves problem.author to the uploading HOJ account', async () => {
  const skill = await readFile(path.join(root, 'skills/hoj-luogu-import/SKILL.md'), 'utf8')
  const api = await readFile(path.join(root, 'skills/hoj-luogu-import/references/hoj-zip-format.md'), 'utf8')
  const buildTemplate = await readFile(path.join(root, 'skills/hoj-luogu-import/references/templates/build_dataset.py'), 'utf8')
  const verifyTemplate = await readFile(path.join(root, 'skills/hoj-luogu-import/references/templates/verify_dataset.py'), 'utf8')
  assert.match(skill, /不要写入 `problem\.author`/)
  assert.match(api, /示例有意省略 `problem\.author`/)
  assert.match(api, /当前上传账号的用户名设为作者/)
  assert.equal(buildTemplate.includes('AUTHOR = '), false)
  assert.match(verifyTemplate, /assert "author" not in p/)
  assert.equal(skill.includes('作者 `彭老师`'), false)
})

test('bundled skill describes only the local ZIP workflow and has no obsolete API references', async () => {
  const skillRoot = path.join(root, 'skills/hoj-luogu-import')
  const entries = await readdir(skillRoot, { recursive: true, withFileTypes: true })
  const files = entries
    .filter(entry => entry.isFile())
    .map(entry => path.join(entry.parentPath, entry.name))
  const docs = []
  for (const file of files) {
    if (/\.(?:md|py)$/.test(file)) docs.push(await readFile(file, 'utf8'))
  }
  const text = docs.join('\n')
  await assert.rejects(access(path.join(skillRoot, 'references/hoj-api.md')))
  await assert.rejects(access(path.join(skillRoot, 'references/browser-automation.md')))
  for (const obsolete of ['自动导入', '团队比赛', '提交评测', '上传或修改 HOJ', '/api/submit', '\n## 2. 导入后核对', 'browser-automation.md', 'hoj-api.md']) {
    assert.equal(text.includes(obsolete), false, `skill docs avoid obsolete guidance: ${JSON.stringify(obsolete)}`)
  }
  assert.match(text, /hoj-zip-format\.md/)
  assert.match(text, /只生成可手动导入 HOJ 的 ZIP/)
  assert.equal(/https?:\/\/\d{1,3}(?:\.\d{1,3}){3}/.test(text), false)
})

test('the original icon is a self-contained image without scripts', async () => {
  const icon = await readFile(path.join(root, 'icon.svg'), 'utf8')
  assert.match(icon, /^<svg[^>]+viewBox="0 0 36 36"/)
  assert.doesNotMatch(icon, /<script|<image|<foreignObject|on\w+=/i)
  assert.ok(Buffer.byteLength(icon) < 256 * 1024)
})
