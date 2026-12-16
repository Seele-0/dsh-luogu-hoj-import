# HOJ：导入包格式与接口

> **默认只生成 ZIP，用户手动导入。** 第 1 节的 ZIP/JSON 格式用于默认流程；第 2 节起的上传、查重、建赛、加题接口**仅在用户本轮明确要求自动导入时**才能使用，不要因为生成了 ZIP 就自动调用。

在 2026-12-15 对着 `http://106.53.163.212` 实测通过的笔记。站点是 2024 年构建的 HCode OnlineJudge（前端 bundle 名 `app.02112510.js`），和 GitHub 最新版字段略有差别。

## 1. HOJ 原生题目 ZIP

ZIP 根目录**直接**放 JSON 和同名数据目录，不能再套一个总目录：

```text
problem_1000.json
problem_1000/
  1.in
  1.out
  ...
  10.in
  10.out
```

- 根目录只能有 `.json` 和这些目录；不要再放 README、`.DS_Store` 等松散文件。
- `problem_1000.json` 的名字必须和 `problem_1000/` 文件夹一致；这个“编号”不必等于展示题号。
- JSON 不能带注释或尾逗号。上传文件名用 `.zip`。
- 一篇 JSON 的 `samples` 数组不是仅题面样例，而是**全部评测用例的清单**（本次每题 N 项，写成 `{"input":"1.in","output":"1.out"}`…）；文件是相对该题数据目录的文件名。
- 题面里展示的样例保存在 `problem.examples` 字符串里，格式是拼接的 `<input>样例输入</input><output>样例输出</output>`（可多组、无分隔符）。

一个 ACM 题目的合法 JSON 结构（真实文件用实际值替换，不要保留注释；下面的 10 项只是默认 N=10 的示例）。OI 题目把 `problem.type` 改为 `1`，并在 `samples` 每一项中加入按本次顺序分配的正整数 `"score"`（如 N=10 时每项 10）：

```json
{
  "judgeMode": "default",
  "languages": ["C", "C++", "Python3"],
  "samples": [
    {"input": "1.in", "output": "1.out"},
    {"input": "2.in", "output": "2.out"}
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

字段要点：

| 字段 | 值 / 说明 |
|---|---|
| `problem.auth` | `1` 公开；本任务题目导入主站公开题库。`2` 私有、`3` 比赛题目。 |
| `problem.type` | `0` ACM；`1` OI。按本轮所选的题目类型写，默认 ACM。 |
| `samples[].score` | **仅 OI 使用**：`samples` 的 N 个测试点每项都写正整数 `score`，按测试点顺序依次等于本次任务给出的分值（默认 N=10 时每项 10；N=6 时 17、17、17、17、16、16），合计 100，与 `problem.ioScore: 100` 对齐。一般分配：每点先取 `floor(100/N)`，余数 `100 % N` 依次给前面的点各加 1。HOJ 评测时缺 `score` 会按 0 分计（源码 `testcase.getInt("score", 0)`），所以 OI 不能省略。ACM 不写 `score`。 |
| `problem.ioScore` | OI 总得分 100，与测试点总分一致。 |
| `problem.difficulty` | **这个站点的映射是 0=简单，1=中等，2=困难**（不要照新版文档写 1=简单）。按洛谷难度映射：入门→0；普及−、普及/提高−→1；其余→2。 |
| `problem.timeLimit` / `memoryLimit` | 毫秒 / MB。洛谷 `limits.time[0]` 是毫秒；`limits.memory[0]` 是 KB，除以 1024（128000 KB→125 MB，256000→250，131072→128，524288→512）。 |
| `problem.examples` | 洛谷原样例拼成 `<input>…</input><output>…</output>`；不要和 `samples` 混淆。样例 `input` 为“无”时改用空字符串，比如 B2002。 |
| `problem.description/input/output/hint` | 原始 Markdown，去掉广告与洛谷站务内容；空字段要补。数学公式保留 `$…$`。 |
| `problem.author` | **不要写入**（省略该字段）。HOJ 导入时若 `author` 为空，会用当前上传账号的用户名补全作者；不要写固定用户名。 |
| `problem.source` | `https://www.luogu.com.cn/problem/<pid>` |
| `problem.judgeMode` / `problem.judgeCaseMode` | 两种题型都保持 `default`，按整题评测。OI 的其他子任务模式不用于本流程；不要写 `groupNum`，不拆 subtask。 |
| 其它 | `stackLimit:128`、`ioScore:100`、`codeShare:true`、`openCaseResult:true`、`isRemoveEndBlank:true`、`isFileIO:false`；`userExtraFile`/`judgeExtraFile` 不用时省略。 |

### 上传与导入

- 页面：`http://106.53.163.212/admin/problem/batch-operation` →「导入题目」→ 选择 zip → 上传。
- 接口：`POST /api/file/import-problem`，`multipart/form-data`，字段名 **`file`**。仅 **root** 角色可调用。
- 成功响应：`{"status":200,"data":null,"msg":"success"}`。如果 `msg` 含「成功数/失败数/重复」，可能有部分题导入失败；先查明，不要盲目重传。
- 导入后每题 `isUploadCase` 会变成 `true`，用例的 `input`/`output` 字段存的是文件名（`1.in`/`1.out`）。

## 2. 导入后核对用的只读接口

都要求当前登录上下文；管理员 GET 需 root/题目管理员权限。

```text
GET /api/admin/problem/get-problem-list?currentPage=1&limit=100&keyword=LUOGU-
  -> data.total / data.records[]（含 id, problemId, title, author, timeLimit, memoryLimit, description, examples, hint, isUploadCase 等）

GET /api/admin/problem?pid=<内部数字id>
  -> data 为 Problem（包含 isUploadCase:true）

GET /api/admin/problem/get-problem-cases?pid=<内部数字id>&isUpload=false
  -> data[]，数量应等于本次 N（默认 10），input/output 为 1.in/1.out 等，ACM 的 score 为 null 正常

GET /api/get-problem-languages?pid=<内部数字id>   -> data[] 对象，核对 name
GET /api/get-problem-tags?pid=<内部数字id>        -> data[] 对象，核对 name
GET /api/file/download-testcase?pid=<内部数字id>  -> 下载 zip，含全部 .in/.out 和 info（info 有 outputMd5/outputSize）
GET /api/get-problem-list?currentPage=1&limit=30&keyword=LUOGU-  -> 公开列表能搜到才算公开可见
```

`keyword` 也会匹配题目标题等；拿到列表后按 `problemId` 精确筛选。公开列表接口无需登录。

## 3. 团队比赛接口

设团队 `gid` 来自用户给的 `http://106.53.163.212/group/<gid>/contest`。不要默认团队 1259。

```text
GET  /api/group/get-admin-contest-list?currentPage=1&limit=100&gid=<gid>
       -> data.records[]（比赛完整对象，含 id/title/type/auth/startTime/endTime/gid）
GET  /api/group/contest?cid=<cid> -> 比赛详情
POST /api/group/contest  (JSON body) -> 创建比赛；返回 CommonResult<Void>，不返回新 cid，需再列一次按标题/创建时间找 cid
POST /api/group/add-contest-problem-from-public
     Content-Type: application/json
     {"pid": 5102, "cid": <cid>, "displayId": "A"}
     pid 是题目内部数字 id，不是 LUOGU-P1001 这个展示题号。
POST /api/group/add-contest-problem-from-group?problemId=<团队题的problemId>&cid=<cid>&displayId=<A>
     （query 参数；题目 problemId 一般带团队 shortName 前缀）
```

权限：创建/加题用于团队比赛时，后端允许**主站 root、比赛创建者(uid)、团队超管**；普通团队管理员在部分加题流程可能没权限。当前用户是主站 root。

重要：**团队比赛必须用 `/api/group/...` 接口**。`/api/admin/contest/add-problem-from-public` 是主站比赛接口，它会把公共题 `auth` 改成 `3`（比赛专属），而且要求不同权限。团队接口加公共题不会改变原题公开状态，可继续用于别的题单比赛。

### 创建团队比赛时的字段（按当前站点 group Contest.vue 默认值）

```json
{
  "title": "【入门1】顺序结构",
  "description": "洛谷官方题单：https://www.luogu.com.cn/training/100",
  "startTime": "2026-12-15T10:30:00.000Z",
  "endTime": "2027-12-15T10:30:00.000Z",
  "duration": 31536000,
  "type": 0,
  "auth": 0,
  "pwd": "",
  "sealRank": false,
  "sealRankTime": "",
  "autoRealRank": true,
  "openPrint": false,
  "rankShowName": "username",
  "openAccountLimit": false,
  "allowEndSubmit": false,
  "accountLimitRule": "",
  "starAccount": [],
  "oiRankScoreType": "Recent",
  "awardType": 0,
  "awardConfigList": [],
  "uid": "<当前账号 uid>",
  "author": "彭老师",
  "gid": 1234
}
```

- 日期字段是 Spring `Date`，ISO 字符串（如示例 `toISOString()`）可行；`duration` 是 `(end-start)/1000` 的整数秒。`startTime` 用当前时间、`endTime` 用恰好一年后，`duration` 跟它一致。
- `auth` 在比赛里：`0`=公开赛、`1`=私有赛（访问要密码）、`2`=保护赛（提交要密码）。用户要求公开赛 → `0`。
- `type`：`0` ACM，`1` OI。
- `gid`、`uid`、`author` 必填/必要；`uid` 可从当前用户信息或 `/api/admin/user/get-user-list` 查得。当前 root 用户名是 `彭老师`，uid 曾在页面中出现为 `dd55a8d867634421be39ea1de6884521`（使用前核对）。
- 接口成功也不返回 cid。创建后 `get-admin-contest-list` 按 `title` 和最新 `gmtCreate` 找新比赛取 `cid`。同名比赛已存在时不要重复创建，先报告并问用户。

### 加题时的展示 ID 冲突

`add-contest-problem-from-public` 若 `pid` 已在该比赛或 `displayId` 已被占用，返回 `status != 200`。先 `GET /api/group/get-contest-problem-list?currentPage=1&limit=100&cid=<cid>&queryExisted=false` 或读比赛详情，确认已有 displayId 后，从 A、B、C… 中跳过已占用的。添加完重新列题目验证题目数和 displayId。

## 4. 提交验证（可选但推荐）

在页面/已登录上下文里：

```javascript
fetch('/api/submit-problem-judge', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({pid: 'LUOGU-P1001', language: 'C++', code: '...', cid: 0, isRemote: false})
})
```

- `cid: 0` 必填（`@NotBlank` 的 Long）。`pid` 用题目的展示 ID（`LUOGU-P1001`）可行。
- 轮询 `GET /api/get-submission-detail?submitId=<id>`，看 `data.submission.status`：**0 = Accepted**；5 Pending、6 Compiling、7 Judging、9 Submitting 还在进行。等它不在这些状态即可。
- 这两种接口的响应有时是**被 JSON 编码了两次的字符串**：`let j=JSON.parse(text); if(typeof j==='string') j=JSON.parse(j);`。
- 提交间隔：`GET /api/admin/switch/info` 的 `data.defaultSubmitInterval` 当前是 **8 秒**。实测隔不够会返回 `status 200` 但 HTTP 400/无 submitId；每两次提交之间等 10 秒更稳。若拿到了 submitId，必须轮询到终态，不要重复提交。
- 提交会留下评测记录（当前 root 账号下）。验证完成后在报告里说明。

## 5. 已知实战坑

- 题目展示 ID 冲突：这个站已经有其他题的 `P1000`、`P1001`、`P1421`、`P1425`、`P3954`，所以用 `LUOGU-` 前缀；每次仍要精确查重。
- 中文作者/标题以 UTF-8 发送即可；请求成功不代表前端页面刷新，查 API 为准。
- `/api/admin/problem/get-problem-list` 的 `oj=Mine` 只筛主站题；用 `keyword=LUOGU-` 能查全部匹配。`/api/get-all-problem-tags?oj=ME` 可看现有标签（如 `洛谷`、`顺序结构` 已经存在）。
- 若 HOJ 升级后字段有出入，先用页面 bundle 的 API 函数/创建表单核对，再动手；别把整个 workspace 的旧样例当成绝对真值。
