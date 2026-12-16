---
name: hoj-luogu-import
description: "把洛谷官方题单或题号（可多个）在本地生成为 HOJ 导入 ZIP：抓取题面、保持输入顺序、按洛谷难度映射 HOJ 难度、可选题型 ACM 或 OI（默认 ACM）、可调每题测试点数量（5–20，默认 10）、排除已在 HOJ 出现或此前排除的题号后重新生成，生成并验证参考解与测试点，打包并给出回执。用户给出洛谷题单或题号并要求生成 ZIP、导出题包或排除重复题重新生成时使用。"
---

# 洛谷题单 / 题号 → HOJ ZIP

本技能服务于 DSH 的「洛谷题单 / 题号 → HOJ ZIP」流程：读取洛谷公开题目信息，在本地生成并验证可导入 HOJ 的 ZIP。输入、题型、测试点数量和排除题号由本轮提示给出；有冲突时以本轮提示为准。

## 本轮任务参数

- **输入**：一个或多个洛谷官方题单或题号。题单保持洛谷原始顺序，题号按给出顺序；多个输入按「输入明细」的顺序展开，跨输入出现的同一洛谷题号只保留第一次出现。**不要按难度排序。**
- **题目类型**：ACM（默认，`problem.type=0`）或 OI（`problem.type=1`）。没有指定时用 ACM。
- **每题测试点数量 N**：本轮给定 5–20 的整数，默认 10。不要自行改回 10；下文一律用 N 表示。
- **排除题号（仅重新生成时）**：本轮提示列出的「需排除的洛谷题号」是累计排除清单。原始输入可以保留用于说明来源，但最终清单、题面、参考解、测试数据、manifest、ZIP 与回执都不得包含排除题号；原 ZIP 和已有产物保留不动，新 ZIP 独立保存。
- **产物目录与建议 ZIP 名**：见本轮提示的「输出位置」。

## 固定规则

- **作者**：生成 ZIP 时**不要写入 `problem.author`**（省略该键，不要写固定名字）。HOJ 导入时若该字段为空，会用当前上传账号的用户名补全作者。
- **HOJ 难度映射**：洛谷 `difficulty=1`（入门）→ HOJ `difficulty=0`（简单）；`difficulty=2`（普及−）或 `3`（普及/提高−）→ HOJ `difficulty=1`（中等）；其余（0、4–7）→ HOJ `difficulty=2`（困难）。
- **测试数据**：每题生成 N 个测试点。洛谷原样例全部放在最前，其余用边界值和普通数据补足；无输入固定输出题用 N 份相同的空输入。写出正确的 C++17 参考解并实际运行，比对全部 N 组期望输出；较难或不能确信的题，再用第二个独立解法交叉验证。不要下载或复制洛谷官方隐藏测试数据。
- **题目格式**：展示 ID、`problemId` 和 ZIP 文件名用 `LUOGU-<洛谷题号>`（大写，如 `LUOGU-P1001`）；题面来自洛谷，来源填对应洛谷题目链接；`auth=1`、`isGroup=false`、语言 `C/C++/Python3`、标签 `洛谷` + 对应知识点；`stackLimit=128`、`codeShare=true`、`openCaseResult=true`、`isRemoveEndBlank=true`、`judgeMode=default`、`judgeCaseMode=default`。
- **ACM 与 OI 的测试点**：
  - **ACM（`problem.type=0`）**：`samples` 每项只写 `input`、`output`，不写 `score`。
  - **OI（`problem.type=1`）**：N 个测试点每项都写正整数 `score`，按测试点顺序依次是本次提示给出的分值序列，合计 100，与 `problem.ioScore=100` 对齐。本轮提示未给出序列时：每点先取 `floor(100/N)` 分，余数 `100 % N` 依次给前面的点各加 1 分（N=10 时每点 10 分，N=6 时 17、17、17、17、16、16）。缺少 `score` 时 HOJ 按 0 分计。`judgeMode` 与 `judgeCaseMode` 仍为 `default`，不要写 `groupNum`，不拆 subtask。
- **不覆盖已有文件**：不要删除或覆盖已有 ZIP、插件或配置；不要安装插件，不要修改 DSH 的 profile 配置。若同名 ZIP 存在，改用带序号/时间的文件名。
- **无法确认时**：在回执里写清真实原因，使用 `blocked` 或 `failed`，不要伪造验证结果。

## 工作流程

### 1. 核对输入与清单

- 输入可以是题单 URL/编号（如 `https://www.luogu.com.cn/training/101`、`101`）或题号（如 `P1001`、`B2002`）。同一批次必须使用提示指定的同一输入类型。
- 先读本轮提示的题目清单、输入顺序、题型和 N。若本轮有排除题号，逐题跳过这些题号（不区分大小写）：不要为排除项抓题面、写参考解或测试数据、创建 JSON 或数据目录，也不要将其计入任何统计。
- 按输入顺序读取洛谷公开页面并核对题号、标题、难度和样例。题单保持原始顺序，题号按给出顺序，跨输入同一题号只保留第一次出现。**不要按难度排序。** 若与插件预取清单不一致，以洛谷页面为准并把差异记入 manifest。
- 抓取页面与解析 `lentille-context` 的方法见 [references/luogu-data.md](references/luogu-data.md)。

### 2. 准备题面、参考解与 N 个测试点

- 读取洛谷题面、样例、时限、内存；保留 Markdown、公式、代码块、字符画的原始空白。清理广告和无关站务文字，但不要改变题意。
- 时限写毫秒；内存把洛谷 KB 除以 1024 后取整为 MB。
- 为每题写正确的 C++17 参考解，检查负数、溢出、0、最大最小值、四舍五入、向上取整、无输入等边界。
- 生成 N 组输入/期望输出：先放全部洛谷原样例，再补边界和普通数据；输入必须满足题面约束。用参考解实际运行全部 N 组并比对输出。
- 测试数据经验与示例脚本见 [references/testing-and-evidence.md](references/testing-and-evidence.md)。

### 3. 打包成 HOJ 原生 ZIP

- 按最终顺序为每题写 `problem_<展示ID>.json` 和同名数据目录 `problem_<展示ID>/1.in`…`N.out`，全部放进一个 ZIP；**ZIP 根目录直接是这些 JSON 和数据目录，不要外层总文件夹**。
- JSON 与目录名一致，不能有注释或尾逗号。`samples` 是全部 N 个测试点的清单（`{"input":"1.in","output":"1.out"}`…）；题面样例放在 `problem.examples`，用 `<input>…</input><output>…</output>` 拼接，不要和 `samples` 混淆。
- `type` 和 `samples` 的 `score` 按上面「题目类型」要求写；字段表见 [references/hoj-zip-format.md](references/hoj-zip-format.md)。

### 4. 在本地验证

- 写 `manifest.csv`（建议含 sort_order、display_id、luogu_pid、hoj_problem_id、title、luogu_difficulty、hoj_difficulty、problem_type、test_cases）和 `README.md`（题目顺序表、难度映射、题目类型、字段与验证结果），并实际运行验证脚本。
- 逐项确认：题目顺序与去重正确；每题恰好 N 个测试点且参考解输出全部一致；全部原样例都在；难度映射、题目类型及 OI 分数设置正确（OI 的 N 个 `samples[].score` 按本次序列合计 100；ACM 不含 `score`）；每题 JSON 都不含 `problem.author`；ZIP 可解压、根目录结构正确、JSON 无注释且与数据目录同名。
- 若本轮为重新生成，额外核对：ZIP 条目、题目 JSON 与数据目录、`manifest.csv`、`README.md`、验证计数和回执只包含剩余题目，均不出现排除题号；剩余题目相对顺序未变；新 ZIP 路径与旧 ZIP 不同且旧文件仍在。
- 最后对实际 ZIP 计算 SHA-256。

### 5. 交付与最终回执

给用户的简洁结果：题单/题号、题目类型（ACM/OI）、题目数、每题测试点数量与总测试点数、ZIP 实际绝对路径、SHA-256、难度映射是否已应用、本地验证是否全部通过。若本次为排除后重新生成，还要写明累计排除了哪些洛谷题号，以及题数与回执仅对应新 ZIP。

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

`outcome` 只能是 `"success"`、`"blocked"`、`"failed"`；`zipPath` 必填且必须实际存在；`problems` 按最终导出顺序列出，重新生成时只列剩余题目；没有实际验证过的项目不要写 `ok:true`；`testCaseCount` 应为实际题数 × N。

## 导入后排除重复题（面板功能）

如果 HOJ 导入失败提示里含有重复题号（例如 `重复失败的题目ID：[LUOGU-P2141, ...]`），用户可以在插件的原记录详情里把失败提示整段粘贴到粘贴框。插件会即时识别其中的 `LUOGU-题号`，勾选当前记录中匹配的题号，用户也可以手动勾选或清空后点「排除所选并重新生成 ZIP」。插件会新建记录与新会话，只导出剩余题目；新记录的排除清单会累计。若勾选了全部题目，插件会阻止提交；用户至少要保留一道题。旧 ZIP 保持不动。

## 参考资源

- [references/hoj-zip-format.md](references/hoj-zip-format.md) — HOJ ZIP 字段与目录结构
- [references/luogu-data.md](references/luogu-data.md) — 洛谷题单/题目页面抓取与 JSON 结构
- [references/testing-and-evidence.md](references/testing-and-evidence.md) — 测试数据规则与固定题单示例
- `references/templates/build_dataset.py` — 旧版「入门1」题单的构建脚本示例，演示如何从本地 HTML 快照生成题面、测试数据与 HOJ 导入包。
- `references/templates/verify_dataset.py` — 对应的验证脚本示例：编译 C++17 参考解、逐测试点比对、核对 ZIP 结构。

两个模板是固定题单（入门1，15 题 × 10 个测试点）的示例，**不是通用生成器**；做新题时请按本轮题单、N 与期望输出逻辑改写，不要直接照搬题号或测试数据。
