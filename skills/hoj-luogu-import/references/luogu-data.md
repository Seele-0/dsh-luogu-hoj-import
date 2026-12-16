# 洛谷题单/题目数据抓取

2026-12-15 实测。洛谷有反爬重定向：直接 curl 会看到 302 跳回自身并 `Set-Cookie: C3VK=...`。用 cookie jar 跟随重定向即可得到 200，无需登录。

## 抓页面（可用的 curl 做法）

```bash
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36'
# 题单：https://www.luogu.com.cn/training/100
# 单题：https://www.luogu.com.cn/problem/P1001
curl -sS --max-time 40 -A "$UA" \
  -c /tmp/lgcookie -b /tmp/lgcookie -L --max-redirs 5 \
  -o training.html -w '%{http_code} %{size_download}\n' \
  'https://www.luogu.com.cn/training/100'
```

- 使用同一个 cookie jar；必要时用新 jar。
- 15 个题目页按间隔约 1 秒逐个抓；不要并发轰炸。
- 如果拿到 403/挑战页，先停；不要绕过验证码。

## HTML 里的 JSON

两者页面都把完整数据放在：

```html
<script id="lentille-context" type="application/json"> … JSON … </script>
```

Python 解析：

```python
import re, json
html = open('training.html', encoding='utf-8').read()
ctx = json.loads(re.search(
    r'<script id="lentille-context" type="application/json">(.*?)</script>',
    html, re.S).group(1))
```

### 题单页面 `template=training.show`

`ctx['data']['training']` 里：

- `name`：完整题单名（`【入门1】顺序结构`）；用于会话标题、manifest 与 README。
- `id`, `description`, `provider`, `problemCount`, `markCount` 等。
- **`problems`**：题单里的题目数组（不是嵌套在 `trainingProblemList` 里）；每项含 `pid`、`name`、`difficulty`、`tags`、`fullScore` 等。
- **顺序规则**：不要按 `difficulty` 排序；保持题单里的原始顺序。多个输入按输入顺序依次展开，跨输入同一题号只保留第一次出现。解析清单与最终 ZIP 都按这个顺序；展示 ID 使用 `LUOGU-<洛谷题号>`，不要按位置编成 A、B、C…。
- 该题单有 15 道题。
- 已知 id 例子：100=【入门1】顺序结构、101=【入门2】分支结构（只是例子，不能靠猜，必须读页面标题）。

### 题目页面 `template=problem.show`

`ctx['data']['problem']` 里：

| 字段 | 用途 |
|---|---|
| `pid`, `name` | 洛谷题号、标题 |
| `samples` | `[输入字符串, 输出字符串]` 的数组（原样例）。有的输入是 `"无"`、有的输出无末尾换行；按实际内容处理。 |
| `limits.time` | 毫秒数组（按语言组）；15 题各数组内的值一致。`limits.time[0]` 作为 HOJ `timeLimit`。 |
| `limits.memory` | **KB** 数组；`limits.memory[0]` ÷1024 作为 HOJ `memoryLimit` MB。 |
| `difficulty` | 洛谷难度（1 起），**不是** HOJ 的难度值，不能直接抄。按用户约定映射：1 入门 → HOJ 0（简单）；2 普及−/3 普及/提高− → HOJ 1（中等）；其余 → HOJ 2（困难）。 |
| `tags` | 数字 tag id；我们默认不用它们，用「洛谷」+题单知识点。 |
| `contenu`（或 `content`） | `background` / `description` / `formatI` / `formatO` / `hint`，题面的 Markdown/纯文本。 |

注意事项：

- 题面的实际字段是 `contenu`（当前中文页）；写代码时保险地 `p.get('contenu') or p.get('content') or {}`。
- 很多 `background` 是洛谷站务说明、广告或无关推荐；`hint` 可能包含广告、推广、甚至整段语言模板。**要清理**，只保留解题所需内容。之前【入门1】的处理：
  - P1000 的 background 是推荐帖子、hint 是广告 → 丢弃，只留 description 的字符画；
  - P1001 的 hint 有广告+大量示例程序 → 只保留数据范围和“不能输出多余内容”的提醒；
  - P5704 的 `formatI/formatO` 为空 → 自己补「输入一个小写字母」「输出对应的大写字母」；
  - B2002 的输入为空、样例输入写「无」→ 采用空输入、补「无输入」。
- 字符画/样例里的前导空格、行宽、大小写、最后换行要按字节核对，别被编辑器 trim 掉。
- 题面里的 Markdown/LaTeX 尽量保留原样；不要把 `$...$` 改成纯文本。

## 从题目页面提取原样例 + 限制（示例）

```python
p = ctx['data']['problem']
c = p.get('contenu') or p.get('content') or {}
for inp, out in p['samples']:
    print(repr(inp), repr(out))
print(p['limits'])
```

- 原样例必须出现在生成的 N 个测试点中（作为前面几组；N 为本次设置值，5–20，默认 10）；也用于 `problem.examples`（去掉/统一末尾换行即可，避免 HTML 特殊字符问题）。
- 如果题面有无输入固定输出题，原样复用官方样例输出；生成 N 份相同空输入点。
