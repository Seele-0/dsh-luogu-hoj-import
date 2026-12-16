# HOJ 原生题目 ZIP 格式

本流程只生成可手动导入 HOJ 的 ZIP；下面所有规则都服务于 ZIP 的结构与字段。

## 目录结构

ZIP 根目录**直接**放 JSON 和同名数据目录，不能再套一个总目录：

```text
problem_LUOGU-P1001.json
problem_LUOGU-P1001/
  1.in
  1.out
  ...
  10.in
  10.out
```

- `problem_<展示ID>.json` 的名字必须和对应的数据目录一致。本流程统一用 `LUOGU-<洛谷题号>` 作为 `problemId`、展示 ID 和 ZIP 文件名的一部分（大写，如 `LUOGU-P1001`）。
- 根目录只放这些 `.json` 和同名数据目录；不要把 README、CSV 或 `.DS_Store` 打进 ZIP。
- JSON 不能带注释或尾逗号。
- `samples` 数组是**全部评测用例清单**，每题 N 项（N 为本轮提示给出的 5–20 之间的整数，默认 10）：`{"input":"1.in","output":"1.out"}`…`{"input":"N.in","output":"N.out"}`。文件名相对该题数据目录。
- 题面展示的原样例保存在 `problem.examples` 字符串里，格式是拼接的 `<input>样例输入</input><output>样例输出</output>`（可多组、无分隔符）。

## JSON 结构

下面是默认 N=10 的 ACM 示例（JSON 实际不能带注释；用真实值替换）。OI 题目把 `problem.type` 改为 `1`，并在 `samples` 每一项中加入按本次顺序分配的正整数 `"score"`（N=10 时每项 10）。

```json
{
  "judgeMode": "default",
  "languages": ["C", "C++", "Python3"],
  "samples": [
    {"input": "1.in", "output": "1.out"},
    {"input": "2.in", "output": "2.out"},
    {"input": "3.in", "output": "3.out"},
    {"input": "4.in", "output": "4.out"},
    {"input": "5.in", "output": "5.out"},
    {"input": "6.in", "output": "6.out"},
    {"input": "7.in", "output": "7.out"},
    {"input": "8.in", "output": "8.out"},
    {"input": "9.in", "output": "9.out"},
    {"input": "10.in", "output": "10.out"}
  ],
  "tags": ["洛谷", "顺序结构"],
  "problem": {
    "auth": 1,
    "isRemote": false,
    "problemId": "LUOGU-P1001",
    "title": "A+B Problem",
    "description": "题面 Markdown",
    "source": "https://www.luogu.com.cn/problem/P1001",
    "type": 0,
    "timeLimit": 1000,
    "memoryLimit": 512,
    "stackLimit": 128,
    "input": "输入格式",
    "output": "输出格式",
    "difficulty": 0,
    "examples": "<input>20 30</input><output>50</output>",
    "ioScore": 100,
    "codeShare": true,
    "hint": "提示",
    "isRemoveEndBlank": true,
    "openCaseResult": true,
    "judgeCaseMode": "default",
    "isFileIO": false,
    "ioReadFileName": null,
    "ioWriteFileName": null
  },
  "codeTemplates": []
}
```

示例有意省略 `problem.author`：HOJ 导入时若该字段为空，会把当前上传账号的用户名设为作者；若显式写了 `author`，则原样使用该值。

## 字段说明

| 字段 | 值 / 说明 |
|---|---|
| `problem.auth` | 固定写 `1`（公开题目）。 |
| `problem.isGroup` | 固定写 `false`。 |
| `problem.type` | `0` ACM；`1` OI。按本轮所选的题目类型写，默认 ACM。 |
| `samples[].score` | **仅 OI 使用**：`samples` 的 N 个测试点每项都写正整数 `score`，按测试点顺序依次等于本次任务给出的分值（默认 N=10 时每项 10；N=6 时 17、17、17、17、16、16），合计 100，与 `problem.ioScore: 100` 对齐。一般分配：每点先取 `floor(100/N)`，余数 `100 % N` 依次给前面的点各加 1。缺少 `score` 会按 0 分计，所以 OI 不能省略。ACM 不写 `score`。 |
| `problem.ioScore` | 写 100；OI 时与测试点总分一致。 |
| `problem.difficulty` | 本流程采用 `0=简单，1=中等，2=困难`。按洛谷难度映射：入门→0；普及−、普及/提高−→1；其余→2。 |
| `problem.timeLimit` / `memoryLimit` | 毫秒 / MB。洛谷 `limits.time[0]` 是毫秒；`limits.memory[0]` 是 KB，除以 1024 后取整（128000 KB→125 MB，256000→250，131072→128，524288→512）。 |
| `problem.examples` | 洛谷原样例拼成 `<input>…</input><output>…</output>`；不要和 `samples` 混淆。样例 input 为“无”时改用空字符串，比如 B2002。 |
| `problem.description/input/output/hint` | 原始 Markdown，去掉广告与洛谷站务内容；空字段要补。数学公式保留 `$…$`。 |
| `problem.author` | **不要写入**（省略该字段）。HOJ 导入时若 `author` 为空，会用当前上传账号的用户名补全作者；不要写固定用户名。 |
| `problem.source` | `https://www.luogu.com.cn/problem/<pid>` |
| `problem.judgeMode` / `problem.judgeCaseMode` | 两种题型都保持 `default`，按整题评测。OI 的其他子任务模式不用于本流程；不要写 `groupNum`，不拆 subtask。 |
| 其它 | `stackLimit:128`、`ioScore:100`、`codeShare:true`、`openCaseResult:true`、`isRemoveEndBlank:true`、`isFileIO:false`；`userExtraFile`/`judgeExtraFile` 不用时省略。 |
