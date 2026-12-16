---
name: hoj-luogu-import
description: "把洛谷官方题单或题号（可多个）生成为 HOJ 导入 ZIP：抓取题面、保持输入顺序、按洛谷难度映射 HOJ 难度、可选题型 ACM 或 OI（默认 ACM）、可调每题测试点数量（5–20，默认 10）、可粘贴 HOJ 失败提示自动勾选或排除已在 HOJ 出现或已排除的题号后重新生成、生成并验证参考解与测试点、打包并给出回执。用户只给洛谷题单或题号并要求生成 ZIP、导出题包或排除重复题重新生成时使用。"
---

# 洛谷题单 / 题号 → HOJ ZIP

目标站点是 `http://106.53.163.212`（HOJ，HCode OnlineJudge）。

## 最新默认值（2026-12-15 起，优先于旧约定）

- **默认只生成 HOJ ZIP 包。** 不要登录、查询、上传或修改 HOJ，不要创建/修改团队比赛，不要调用 HOJ API；不要做 HOJ 公共题库查重或提交评测。
- **若本轮任务给出「需排除的洛谷题号」**（即用户在 HOJ 导入后确认已存在的题，或此前已排除的题）：本轮是**重新生成**，只能处理剩余题目。排除清单是硬约束，原始输入可以保留用于说明来源，但最终清单、题面、参考解、测试数据、manifest、ZIP 与回执都不得包含排除题号；原 ZIP 和已有产物保留不动，新 ZIP 必须单独保存、不得覆盖旧文件。
- **题目类型可选 ACM 或 OI（默认 ACM）**；以本轮任务里给出的「题目类型」为准，不要自行改选。用户没指定时用 ACM。具体字段差异见下面「题目格式」一条。
- **每题测试点数量可调**：以本轮任务里给出的「每题测试点数量」为准（面板允许 5–20 的整数，默认 10；旧记录或未指定时为 10）。不要自行改回 10。下文用 N 表示本次数量：提示词的数量声明、`samples` 数量、测试文件名 `1..N`、验证组数与回执计数都按这个 N 执行。
- **作者跟随上传账号**：生成 ZIP 时**不要写入 `problem.author`**（省略该键，不要写固定名字）；HOJ 导入时若 `author` 为空，会自动把当前上传账号的用户名设为作者。
- 用户可选择输入类型：**题单**（一个或多个题单号/链接）或 **题号**（一个或多个题号/题目链接），也包含单个题目的情况。同一批次的输入类型应一致。多个输入可用空格、换行、逗号、分号或顿号分隔；按输入顺序去重，同一洛谷题号只保留第一次出现。
- **不按难度排序。** 多个输入按用户给出的顺序依次展开：题单保持洛谷原题单顺序，题号就是单题。解析清单、ZIP 题目次序和建议展示 ID（A、B、C…）都按这个顺序。
- **HOJ 难度映射**：洛谷 `difficulty=1`（入门）→ HOJ `difficulty=0`（简单）；`difficulty=2`（普及−）或 `3`（普及/提高−）→ HOJ `difficulty=1`（中等）；其余（0、4–7）→ HOJ `difficulty=2`（困难）。不要沿用“全部写 0”的旧规则。
- 题目格式：展示 ID / ZIP 文件名用 `LUOGU-<洛谷题号>`（大写，如 `LUOGU-P1001`）；题面来自洛谷，来源填对应洛谷链接；`auth=1`、`isGroup=false`、语言 `C/C++/Python3`、标签 `洛谷` + 对应知识点；`problem.type` 按题目类型写：ACM = `0`，OI = `1`；**不要写 `problem.author`**。
- **ACM 与 OI 的测试点差异**：
  - **ACM（`problem.type=0`）**：`samples` 每项只写 `input`、`output`，不写 `score`。
- **OI（`problem.type=1`）**：`samples` 的 N 个测试点每项必须写正整数 `score`，按测试点顺序依次是本次提示词给出的分值序列，合计 100，与 `problem.ioScore: 100` 对齐。题面指定的分配方式（任务若给出）：每点先取 `floor(100/N)` 分，余数 `100 % N` 依次给前面的点各加 1 分（N=10 时每点 10；N=6 时 17、17、17、17、16、16）。**缺 `score` 时 HOJ 按 0 分计**（源码读取 `testcase.getInt("score", 0)`）。仍按整题评测：`judgeMode=default`、`judgeCaseMode=default`，不要写 `groupNum`，不拆 subtask，也不改变每题 N 个测试点的约定。
- 测试数据：每题 **N 个测试点**（N 为本轮设置值，5–20，默认 10），洛谷原样例计入前几个，其余用边界/普通数据补足；**无输入固定输出题**用 N 份相同的空输入。写正确的 C++17 参考解并实际运行验证全部 N 组期望输出；较难或不能确信的题用第二个独立解法/暴力程序交叉验证。**不要下载或复制洛谷官方隐藏测试数据**。
- ZIP 输出：每次输出实际 ZIP 绝对路径、SHA-256、题数、测试点数。建议放在工作区的 `hoj_luogu_exports/` 下；单个题单建议 `hoj_luogu_training_<id>.zip`，单个题号 `hoj_luogu_problem_<pid小写>.zip`，多个输入 `hoj_luogu_batch.zip`。若本轮有排除题号（重新生成），建议在 `.zip` 前加 `_excluded_<累计排除题数>`，例如 `hoj_luogu_training_100_excluded_1.zip`。同名文件存在时不要覆盖，使用带序号/时间的新名字，并以实际路径为准。
- 不要删除或覆盖已有题目、比赛、ZIP、插件或配置；不要安装插件；不要改 DSH profile 配置。无法确认正确性或遇到用户决定点时停下来，在回执里说明。

## ZIP 导出流程（默认）

### 1. 解析输入并预取洛谷清单

- 输入可以是题单 URL/编号（如 `https://www.luogu.com.cn/training/101`、`101`）或题号（如 `P1001`、`B2002`）。可能一次有多个，组件会按当前选择的类型校验；同一批次不能混入另一种类型。
- 多个输入按用户书写顺序处理；相同题号（含 URL 与裸题号重复）去重，保留第一次出现的位置。
- 题单：读取 `data.training.name` 和题目清单，**保持题目在题单中的原始顺序，不要按难度重排**。题单完整名称用于会话标题、manifest 与 README。
- 题号：每题作为一个单题处理，不建比赛；多个题号按输入顺序合并。
- **排除题号（仅重新生成时）**：先读取本轮提示的「需排除的洛谷题号」（累计排除清单）；在原始输入/预取清单中按洛谷题号不区分大小写比对并剔除所有排除项。剩余题目保持原来的相对顺序；`manifest.problemCount` 等于剩余题目数。不要为排除项抓题面、写参考解/测试数据、建 JSON/目录或计入统计，也不要修改原 ZIP。
- 详细抓取方式见 [references/luogu-data.md](references/luogu-data.md)。

### 2. 准备题面、参考解与 N 个测试点（ACM / OI 通用）

- 读取洛谷题面、样例、时限、内存；保留 Markdown、公式、代码块、字符画的原始空白。清理广告和无关站务文字，但不要改变题意。
- 为每题写正确的 C++17 参考解，检查边界条件（负数、溢出、0、最大最小值、四舍五入、向上取整、无输入等）。
- 每题生成 N 组输入/期望输出：先放洛谷原样例（多组原样例全部计入），再补边界和普通数据；输入必须满足题面约束。用参考解实际运行全部 N 组做比较验证。
- 验证经验与脚本参考见 [references/testing-and-evidence.md](references/testing-and-evidence.md)。

### 3. 打包成 HOJ 原生 ZIP 并本地验证

- 合并所有题到一个 ZIP（跨输入重复题只保留第一次出现，题目次序保持第 1 步得到的顺序）。根目录直接放 `problem_<展示ID>.json` 和同名数据目录 `problem_<展示ID>/1.in`…`N.out`；**不要外层总文件夹**。JSON 与目录名一致，不能有注释或尾逗号。
- JSON 字段：`auth=1`、`type` 按题目类型写（ACM `0` / OI `1`）、`timeLimit` 毫秒、`memoryLimit` 的 MB 值（洛谷 KB ÷ 1024）、`stackLimit=128`、`ioScore=100`、`codeShare=true`、`openCaseResult=true`、`isRemoveEndBlank=true`、`judgeMode=default`、`judgeCaseMode=default`。`samples` 的 `score` 仅在 OI 下每项写本次顺序分值的正整数，ACM 不写。`difficulty` 按上面的洛谷难度映射写入对应 HOJ 值 0/1/2。字段表见 [references/hoj-api.md](references/hoj-api.md)。
- 本地写 `manifest.csv`（建议含 sort_order、display_id、luogu_pid、hoj_problem_id、title、luogu_difficulty、hoj_difficulty、problem_type、test_cases）和 `README.md`（题目顺序表、难度映射、题目类型、字段与验证结果）。
- 实际运行验证脚本后，核对：每题参考解对 N 个测试点输出一致；样例顺序包含全部原始样例；题目顺序等于“输入顺序 → 原题单顺序”（去重，且本轮已排除的题不在清单中）；HOJ 难度值符合映射；`problem.type` 等于所选类型，OI 时全部 N 个 `samples[].score` 依次等于本次分配序列、都是正整数且合计等于 `ioScore`（ACM 不含 `score`）；JSON 字段、samples 引用和 ZIP 根目录都通过。若本轮为重新生成，还要单独核查：ZIP 的条目、题目 JSON 与数据目录、`manifest.csv`、`README.md`、验证计数和回执只包含剩余题目，均不出现排除题号，剩余题目相对顺序未变，新 ZIP 路径与旧 ZIP 不同且旧文件仍存在。
- 计算实际 ZIP 的 SHA-256。**ZIP 只保存在本机**，不要上传到 HOJ，也不要用 HOJ API 查重。手动导入若提示 HOJ 题库中已有部分题：由用户回到面板打开原记录，把 HOJ 的失败提示（如 `重复失败的题目ID：[LUOGU-P2141, ...]`）整段粘贴到解析清单上方的粘贴框，插件会自动识别并勾选当前记录中匹配的题号（也可手动勾选或清空），确认后点「排除所选并重新生成 ZIP」；插件会新建记录并只导出剩余题目。不要修改旧 ZIP，也不要替用户自动上传或调用 HOJ 接口。

### 4. 交付与最终回执

给用户的简洁结果：题单/题号、题目类型（ACM/OI）、题目数、每题测试点数量与总测试点数、ZIP 实际绝对路径、SHA-256、难度映射是否已应用、本地验证是否全通过。若本次为排除后重新生成，还要写明累计排除了哪些洛谷题号，以及题数与回执仅对应新 ZIP（旧 ZIP 未改动）。

在最终回复最后附一个 ```json 代码块（页面会读取它；只填实际结果；下面示例假定每题 10 个测试点，实际数量按本轮 N）：

```json
{
  "outcome": "success",
  "zipPath": "/绝对路径/hoj_luogu_batch.zip",
  "zipSha256": "实际 SHA-256",
  "problemCount": 18,
  "testCaseCount": 180,
  "problems": [{"pid": "P5709", "problemId": "LUOGU-P5709", "title": "题目完整标题", "verified": true}],
  "verification": [{"name": "本地参考解验证", "ok": true, "detail": "18 题 180 个测试点全部一致"}],
  "errors": []
}
```

`outcome` 只能是 `"success"`、`"blocked"`、`"failed"`；`zipPath` 必填且必须实际存在；`problems` 按最终导出顺序列出，重新生成时只列剩余题目；没有实际验证过的项目不要写 `ok:true`。

## 仅当用户明确要求「自动导入 HOJ」时

以下旧能力不是默认路径。只有用户本轮明确说自动导入/创建比赛时才做，并且仍需先确认目标团队（绝不默认）：

- 目标团队必须由用户本轮给出链接/编号（例如 `http://106.53.163.212/group/<gid>/contest`），不要猜，也不要默认 1259。
- 题单 → 同名 ACM 公开团队比赛（完整题单名称、type=0、auth=0、创建时开始、一年后结束、无密码/封榜/账号限制/奖项）；团队比赛内展示 ID 仍按当前题单顺序从 A 起设置，不要按难度排序。
- 已存在且正确的 `LUOGU-*` 题复用；同名比赛存在先停下询问。不要用 `/api/admin/contest/add-problem-from-public` 给团队比赛加题；团队比赛用 `/api/group/...`。
- 自动导入的查重、上传、建赛、加题、复核细节见 [references/hoj-api.md](references/hoj-api.md)；浏览器自动化经验见 [references/browser-automation.md](references/browser-automation.md)。

## 参考资源

- [references/hoj-api.md](references/hoj-api.md) — HOJ 导入 JSON 字段、以及仅在明确要求自动导入时用的 HTTP 接口
- [references/luogu-data.md](references/luogu-data.md) — 洛谷题单/题目抓取与页面 JSON 结构
- [references/testing-and-evidence.md](references/testing-and-evidence.md) — 测试数据经验与已验证的构建/校验脚本
- [references/browser-automation.md](references/browser-automation.md) — 已登录 Chrome 的自动化方法（自动导入时）

可参考的脚本模板（随技能分发）：

- `references/templates/build_dataset.py` — 旧版「入门1」题单的构建脚本示例，演示如何从本地 HTML 快照生成题面、测试数据与 HOJ 导入包。
- `references/templates/verify_dataset.py` — 旧版对应验证脚本示例：编译 C++17 参考解、逐测试点比对、核对 ZIP 结构。

它们是固定题单（入门1，15 题 × 10 个测试点）的完整示例，**不是通用生成器**；做新题时先读懂并改写题单、输入和期望输出逻辑，不要直接照搬题号或测试数据。
