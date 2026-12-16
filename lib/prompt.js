/**
 * Build the user message that starts one hoj-luogu-import ZIP-export run in a
 * fresh ordinary DSH session. The installed skill remains the source of the
 * detailed procedure; this prompt supplies the concrete task, output directory
 * and the machine-readable receipt the panel reads back.
 *
 * This workflow is local-only: it generates a ZIP for the user to upload to
 * HOJ manually. It must never call HOJ write APIs or create a contest.
 */

import { fileURLToPath } from 'node:url'

const BUNDLED_SKILL_DIR = fileURLToPath(new URL('../skills/hoj-luogu-import/', import.meta.url))
const MAX_PROMPT_MANIFEST = 200

export const PROBLEM_TYPES = Object.freeze(['acm', 'oi'])
export const DEFAULT_TEST_CASE_COUNT = 10
export const MIN_TEST_CASE_COUNT = 5
export const MAX_TEST_CASE_COUNT = 20

/**
 * Normalise the selected HOJ problem type. A missing value falls back to ACM
 * so runs and requests saved before the type selector existed stay valid.
 *
 * @param {unknown} value raw type from a request or a stored run.
 * @returns {'acm' | 'oi' | null} null when the value is present but unsupported.
 */
export function normalizeProblemType(value) {
  if (value === undefined || value === null) return 'acm'
  if (typeof value !== 'string') return null
  const normalized = value.trim().toLowerCase()
  if (normalized === '') return 'acm'
  return PROBLEM_TYPES.includes(normalized) ? normalized : null
}

/**
 * Normalise the optional number of test cases per problem. Older runs predate
 * this selector, so a missing value means the original default of 10.
 *
 * @param {unknown} value raw count from a request or a stored run.
 * @returns {number | null} null when the value is present but invalid.
 */
export function normalizeTestCaseCount(value) {
  if (value === undefined || value === null) return DEFAULT_TEST_CASE_COUNT
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (trimmed === '') return DEFAULT_TEST_CASE_COUNT
    if (!/^\d+$/.test(trimmed)) return null
    value = Number(trimmed)
  }
  if (typeof value !== 'number' || !Number.isInteger(value)) return null
  if (value < MIN_TEST_CASE_COUNT || value > MAX_TEST_CASE_COUNT) return null
  return value
}

/**
 * Split the 100 OI points into integer per-case scores. Remainder points go to
 * the earliest test cases, so the plan is deterministic and always totals 100.
 *
 * @param {unknown} count requested test cases per problem.
 * @returns {number[]} per-case scores in test-case order.
 */
export function oiScorePlan(count) {
  const normalized = normalizeTestCaseCount(count)
  if (normalized === null) return []
  const base = Math.floor(100 / normalized)
  const remainder = 100 % normalized
  return Array.from({ length: normalized }, (_, index) => base + (index < remainder ? 1 : 0))
}

function manifestLine(problem, index) {
  const difficulty = problem.difficultyLabel ? `（${problem.difficultyLabel}）` : ''
  return `${index + 1}. ${problem.pid} ${problem.name}${difficulty}`.trim()
}

function entryLine(entry, index) {
  const label = entry.kind === 'training' ? `题单 ${entry.trainingId}` : `题号 ${entry.problemId}`
  return `${index + 1}. ${label}｜${entry.title || ''}｜${entry.url || ''}`.trim()
}

function suggestedZipName(entries, excludedCount = 0) {
  let name
  if (entries.length === 1) {
    const entry = entries[0]
    name = entry.kind === 'training'
      ? `hoj_luogu_training_${entry.trainingId}.zip`
      : `hoj_luogu_problem_${String(entry.problemId).toLowerCase()}.zip`
  } else {
    name = 'hoj_luogu_batch.zip'
  }
  return excludedCount > 0 ? name.replace(/\.zip$/, `_excluded_${excludedCount}.zip`) : name
}

/**
 * @param {{run: object}} input the run (request + prefetched manifest).
 * @returns {string} prompt text for the new session.
 */
export function buildImportPrompt({ run }) {
  const request = run.request
  const manifest = run.manifest
  const entries = Array.isArray(request.entries) ? request.entries : []
  const listed = manifest.problems.slice(0, MAX_PROMPT_MANIFEST)
  const exportDir = run.exportDir || '当前工作区的 hoj_luogu_exports 目录'
  const problemType = normalizeProblemType(request.problemType ?? run.input?.problemType) || 'acm'
  const isOi = problemType === 'oi'
  const testCaseCount = normalizeTestCaseCount(request.testCaseCount ?? run.input?.testCaseCount) ?? DEFAULT_TEST_CASE_COUNT
  const scorePlan = oiScorePlan(testCaseCount)
  const scorePlanText = scorePlan.map(score => `"score": ${score}`).join('、')
  const excluded = []
  const excludedSeen = new Set()
  const excludedCandidates = [
    ...(Array.isArray(manifest.excludedProblems) ? manifest.excludedProblems.map(item => item?.pid) : []),
    ...(Array.isArray(request.excludedPids) ? request.excludedPids : []),
  ]
  for (const value of excludedCandidates) {
    if (typeof value !== 'string' || value.trim() === '') continue
    const key = value.trim().toUpperCase()
    if (excludedSeen.has(key)) continue
    excludedSeen.add(key)
    excluded.push(key)
  }
  const excludedCount = excluded.length
  const name = suggestedZipName(entries, excludedCount)
  const lines = []

  lines.push('你正在执行 DSH 的「洛谷题单/题号 → HOJ ZIP 导入包」任务。请直接完成并交付可导入的 ZIP；不要只给计划，也不要把工作委托给其他会话。本次输入已经确定，不要再向用户确认。')
  lines.push('')
  lines.push('## 第一步：加载技能')
  lines.push('调用 `skill` 工具加载已安装的 `hoj-luogu-import` 技能并读取 SKILL.md；需要查字段或做法时读取它的 references（`hoj-api.md` = ZIP 字段，`luogu-data.md` = 抓取，`testing-and-evidence.md` = 测试与验证）。本提示的「本次任务」参数和交付标准优先于技能的默认值。')
  lines.push(`如果 skill 工具没有列出 \`hoj-luogu-import\`，请改用文件读取工具直接加载随本插件一起安装的副本：\`${BUNDLED_SKILL_DIR}SKILL.md\`，并在需要时读取同目录的 \`references/hoj-api.md\`、\`references/luogu-data.md\`、\`references/testing-and-evidence.md\`。不要因为技能没有复制到用户技能目录而中止。`)
  lines.push('')
  lines.push('## 本次任务（只生成 ZIP，用户手动导入）')
  lines.push(`- 洛谷原始输入：${run.input.luogu}`)
  lines.push(`- 输入数量：${entries.length}`)
  lines.push('- 输入明细（保持这个顺序）：')
  lines.push(entries.map(entryLine).join('\n'))
  lines.push(`- 合并后的题目数：${manifest.problemCount}`)
  lines.push(`- 题目类型：${isOi ? 'OI（HOJ `problem.type` = 1）' : 'ACM（HOJ `problem.type` = 0）'}`)
  lines.push(`- 每题测试点数量：${testCaseCount} 个（用户指定，所有题目统一使用这个数量）`)
  if (excludedCount > 0) {
    lines.push(`- 需排除的题目数：${excludedCount}`)
    lines.push(`- 需排除的洛谷题号：${excluded.join('、')}`)
  }
  lines.push('- 交付物：可上传到 HOJ 的原生 ZIP，以及便于本地复核的 manifest、README、参考解与验证脚本。')
  lines.push('')
  lines.push(`## 题目类型：${isOi ? 'OI' : 'ACM'}`)
  if (isOi) {
    lines.push('- 每题的 `problem.type` 写 `1`。')
    lines.push(`- 本次每题 ${testCaseCount} 个测试点，满分 100。\`samples\` 每个测试点都必须带整数 \`score\`，按测试点顺序依次是：${scorePlanText}；合计必须为 100，与 \`problem.ioScore: 100\` 对齐。缺少 \`score\` 可能让该测试点按 0 分计。`)
    lines.push(`- 保持 \`judgeMode: "default"\`、\`judgeCaseMode: "default"\`，按整题评测；不要写 \`groupNum\`，不要拆 subtask，也不要改变「每题 ${testCaseCount} 个测试点」的数量或分值顺序。`)
  } else {
    lines.push('- 每题的 `problem.type` 写 `0`。')
    lines.push('- `samples` 每项只写 `"input"` 和 `"output"`，不要写 `score`。')
    lines.push('- 保持 `judgeMode: "default"`、`judgeCaseMode: "default"`。')
  }
  if (excludedCount > 0) {
    lines.push('')
    lines.push('## 排除已在 HOJ 题库出现的题目（本次为重新生成）')
    lines.push(`- 要排除的洛谷题号（累计，共 ${excludedCount} 题）：${excluded.join('、')}。这些题号已从插件预取的清单中扣除，本次只导出剩余的 ${manifest.problemCount} 题。`)
    lines.push('- 原始输入（题单/题号）保持不变；抓取原题单时仍可能看到这些题。**必须逐题跳过所有排除题号**，不要为它们生成题面、参考解、测试数据、JSON、数据目录或任何统计。')
    lines.push('- 只按原顺序生成剩余题目：最终 ZIP、`manifest.csv`、`README.md`、验证计数和最终回执都只包含剩余题目，绝不能包含排除题号。原 ZIP 和已有产物保留不动；新 ZIP 单独保存，不要覆盖旧文件。')
  }
  lines.push('')
  lines.push('## 执行流程')
  lines.push(`1. **核对清单。** ${excludedCount > 0 ? '先按「需排除的洛谷题号」逐题跳过排除项（即使原始题单里仍能看到它们），只对剩余题目执行本流程。' : ''}按「输入明细」顺序在洛谷抓取并核对题号、标题、难度和样例。题单保持洛谷原题单顺序，题号按给出顺序，跨输入出现的同一洛谷题号只保留第一次出现；**不要按难度排序。** 最终 ZIP 的题目次序、manifest 和展示 ID 都按这个顺序。若与插件预取清单不一致，以洛谷页面为准并把差异记入 manifest，不要停下。`)
  lines.push('2. **题面与元数据。** 题面保留 Markdown、数学公式、代码块和字符画的原始空白，清掉广告和站务文字但不改题意。时限写毫秒，内存把洛谷 KB 除以 1024 后取整为 MB。展示 ID、`problemId` 和 ZIP 文件名用 `LUOGU-<洛谷题号>`（大写，如 `LUOGU-P1001`），并在合并 ZIP 内唯一；来源填对应洛谷题目链接。固定字段：`auth=1`、`isGroup=false`、语言 `C`/`C++`/`Python3`、标签为 `洛谷` + 对应知识点、`stackLimit=128`、`codeShare=true`、`openCaseResult=true`、`isRemoveEndBlank=true`。**`problem.author` 不要写入，直接省略这个字段；HOJ 导入时会用当前上传账号的用户名自动补全作者。**')
  lines.push('3. **难度映射。** HOJ `difficulty` 取值按洛谷难度映射：**洛谷 `difficulty`=1（入门）→ HOJ 0（简单）；`difficulty`=2（普及−）或 3（普及/提高−）→ HOJ 1（中等）；其余（0、4–7）→ HOJ 2（困难）**。不要沿用旧规则把所有题都写成 0。')
  lines.push(`4. **参考解与 ${testCaseCount} 个测试点。** 为每题写一份正确的 C++17 参考解，并覆盖负数、溢出、0、最大最小值、取整、无输入等边界。每题生成 ${testCaseCount} 个测试点：洛谷原样例（多组全部）放在最前，再用边界数据和普通数据补足；无输入固定输出题用 ${testCaseCount} 份相同的空输入。用参考解实际运行并比对全部 ${testCaseCount} 组期望输出；较难或不能确信的题再用第二个独立解法/暴力程序交叉验证。不要下载或复制洛谷官方隐藏测试数据。`)
  lines.push(`5. **打包。** 按最终顺序为每题写 \`problem_<展示ID>.json\` 和同名数据目录 \`problem_<展示ID>/1.in\`…\`${testCaseCount}.out\`，全部放进一个 ZIP；ZIP 根目录直接是这些 JSON 和数据目录，不要外层总文件夹。\`samples\` 是全部 ${testCaseCount} 个测试点的清单（\`{"input":"1.in","output":"1.out"}\`…\`{"input":"${testCaseCount}.in","output":"${testCaseCount}.out"}\`），不要与题面样例 \`problem.examples\` 混淆；\`examples\` 用 \`<input>…</input><output>…</output>\` 拼接。\`type\` 和 \`samples\` 的 score 按上面「题目类型」要求写，其余字段见 SKILL.md 与 references/hoj-api.md。`)
  lines.push(`6. **本地验证。** 写 \`manifest.csv\`（建议含 sort_order、display_id、luogu_pid、hoj_problem_id、title、luogu_difficulty、hoj_difficulty、problem_type、test_cases）和 \`README.md\`（题目顺序表、难度映射、字段与验证结果），并实际运行验证脚本。逐项确认：题目顺序与去重正确；每题恰好 ${testCaseCount} 个测试点且参考解输出全部一致；所有原样例都在；难度映射、题目类型及 OI 分数设置正确${isOi ? `（${testCaseCount} 个测试点的 score 按顺序为 ${scorePlan.join('、')}，合计 100）` : ''}；每题 JSON 都不含 \`problem.author\`（作者由 HOJ 按上传账号补全）；ZIP 可解压、根目录结构正确、JSON 无注释且与数据目录同名。最后计算实际 ZIP 的 SHA-256。${excludedCount > 0 ? ` **排除后额外核对：** 最终题目清单、ZIP、计数和回执均不得出现排除题号（${excluded.join('、')}），剩余题目仍保持原相对顺序。` : ''}`)
  lines.push('7. **交付。** 只有 ZIP 实际存在且上述本地验证全部通过，回执才写 `success`。无法确认正确性或确有阻塞时，保留已完成部分，把真实原因写进 `errors`，`outcome` 用 `blocked` 或 `failed`。')
  lines.push('')
  lines.push('## 禁止事项')
  lines.push('- **不要登录、查询、上传或修改 HOJ；不要调用 HOJ 的任何 API；不要创建团队比赛、提交评测或做 HOJ 公共题库查重。** 用户会在 HOJ 后台手动导入 ZIP。')
  lines.push('- 不要删除或覆盖已有 ZIP、题目、比赛、插件或配置；不要安装插件；不要修改 DSH 的 profile 配置。若同名 ZIP 已存在，改用带序号/时间的文件名，不要覆盖。')
  lines.push('')
  lines.push('## 输出位置')
  lines.push(`- 产物目录：${exportDir}`)
  lines.push(`- 建议 ZIP 文件名：${name}。如果同名文件已存在，不要覆盖，改用带序号/时间的文件名。`)
  lines.push('- 回执里的 `zipPath` 必须是实际存在、可读的 ZIP 绝对路径；`zipSha256` 必须对该文件实际计算。')
  lines.push('')
  lines.push('## 最终回执（必须）')
  lines.push('在最终回复的最后附上一个 ```json 代码块。页面会读取它来展示 ZIP 下载、题目清单和验证结果。代码块里是一个 JSON 对象，字段示例（以下数字只是示意）：')
  lines.push('```json')
  lines.push('{')
  lines.push('  "outcome": "success",')
  lines.push('  "zipPath": "/绝对路径/hoj_luogu_batch.zip",')
  lines.push('  "zipSha256": "实际计算出的 sha256 十六进制串",')
  lines.push('  "problemCount": 18,')
  lines.push(`  "testCaseCount": ${manifest.problemCount * testCaseCount},`)
  lines.push('  "problems": [')
  lines.push('    {"pid": "P5709", "problemId": "LUOGU-P5709", "title": "题目完整标题", "verified": true}')
  lines.push('  ],')
  lines.push('  "verification": [')
  lines.push('    {"name": "验证项名称", "ok": true, "detail": "实际验证到的结果"}')
  lines.push('  ],')
  lines.push('  "errors": []')
  lines.push('}')
  lines.push('```')
  lines.push('- outcome 只能是 "success"（ZIP 生成和本地验证确实通过）、"blocked"（需要用户决定或无法继续）或 "failed"（执行失败）。')
  lines.push('- 上面的数值和文字只是字段示例，不要照抄；只填你实际生成、实际验证过的事实。')
  lines.push(`- \`zipPath\` 必填；\`zipSha256\` 填 ZIP 的实际 SHA-256；\`problemCount\` 和 \`testCaseCount\` 填实际题数与测试点数（本次每题 ${testCaseCount} 个，所以 \`testCaseCount\` 应为实际题数 × ${testCaseCount}）。`)
  lines.push('- problems 中：pid 是洛谷题号；problemId 是 ZIP 里的 HOJ 展示 ID（`LUOGU-<pid>`）；title 是题目完整标题；verified 表示该题本地验证通过。按最终导出顺序列出。')
  lines.push('- verification 里每一项写清验证名称、ok 和实际结果；没有验证的项目不要写 ok:true。')
  lines.push('- 如果被阻塞或失败，尽量保留已完成部分，并在 errors 中写清原因。')
  lines.push('')
  lines.push(`## 附录：插件预取的合并题目清单（保持输入顺序和原题单顺序；已按洛谷题号去重${excludedCount > 0 ? `；已排除 ${excludedCount} 题` : ''}；仍请以实际抓取的洛谷页面核对）`)
  lines.push(listed.map(manifestLine).join('\n'))
  if (manifest.problemCount > listed.length) {
    lines.push(`… 仅列出前 ${listed.length} 题，共 ${manifest.problemCount} 题；完整清单保持同样顺序。`)
  }
  lines.push('')
  lines.push('请用中文向用户给出简洁的最终说明，并在最后附上回执。')
  lines.push('')

  return `${lines.join('\n')}\n`
}
