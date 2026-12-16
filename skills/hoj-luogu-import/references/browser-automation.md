# 用已登录 Chrome 调 HOJ 的实战方法

2026-12-15 在这个 macOS 环境实测有效。HT（HOJ）登录 cookie 是 HttpOnly，`document.cookie` 是空的；但 HOJ 页面里的 `fetch` 会自动带 cookie。当前 Chrome 常常是 root「彭老师」已登录状态。

## 拿窗口和读状态

在 `cua_run_code` 里（变量不会跨会话保留，按需重新创建）：

```ts
const caps = await cua.getCapabilities();        // 先确认 sessionLocked=false、权限正常
const app = await cua.getApp('com.google.Chrome');
const wins = await app.getWindows();
const w = await app.getWindow('<windowId>');
const tree = await w.getAccessibilityTree({maxElements: 1000});
const shot = await w.getScreenshot();
```

- 可以用 `app.activate()` 把 Chrome 带到前台，或 `w.show()` 恢复窗口；在打扰用户前说明一下。
- 有些窗口最小化时 `isOnScreen:false`，但 `getWindow(id).getAccessibilityTree()` 仍可读。
- `AXWindow` 第一行是标签页标题；`AXRadioButton subrole=AXTabButton` 是标签页；`AXButton` 有 action `AXPress`（`w.performAction(id,'AXPress')`）。切标签可能改掉当前选中的 tab，做完恢复。
- 页面正文的数据在 `AXStaticText expanded=false = "…"` 行里，是 JSON 字符串编码的。可把整棵树传给一个提取函数：匹配 `AXStaticText[^\n]*? = ("(?:\\.|[^"\\])*")` 再 `JSON.parse` 该捕获组，然后 join。HTML 页面正文可能有多个块，取需要的块。
- 窗口标题可直接用脚本设置 `document.title='OK 123'`，便于从树里轮询进度。

## 在页面上下文执行 JS

最省事的办法是地址栏 `javascript:` URL（Chrome 支持）：

```ts
await app.pressKey('l', ['command']);
await app.typeText("javascript:(async()=>{ try{ ... ; document.title='DONE'; }catch(e){ document.title='ERR '+e } })()");
await new Promise(r=>setTimeout(r, 500));   // 短脚本也等；长脚本要等约 1 秒再按 Enter
await app.pressKey('Enter');
```

- 不要写 `javascript:document.body.innerText=...` 这种最终返回 string 的表达式，否则 Chrome 会拿返回值替换整个 document（虽然看起来像 JSON 正常显示）。用 `void (…)`，或把逻辑放 async IIFE（返回 Promise 就不会被当作文档）。
- 页面同源 `fetch` 可调全部 HOJ API（带 cookie）。`GET` 也可以直接导航地址栏去 API URL，然后从树里读 JSON（更简单）；POST 用 `fetch`。
- JS URL 太长会让 Chrome 地址栏/无障碍读取卡住或 Enter 不生效。经验：≤3KB 分段，每次输入后等 0.8–1 秒再 Enter；大一些的脚本要拆段。写进 `window.__x` 的状态在同一 document 的多次 JS URL 之间保留（只要不 reload）。
- 每次 Enter 后读窗口标题/树核对是否真的执行；如果地址栏里仍是 `javascript:...` 说明没提交，别忙着重发业务请求（可能重复）。可以先等再按 Enter；或 Escape 退 Omnibox 后重来。
- 代码里的 `%` 在 javascript URL 文本里可能被 URL 解码（我们提交带 `%02d` 的 P5707 代码时返回 400，换成无 `%` 的等价 iomanip 版本立刻 Accepted）。在书签脚本中避免直接嵌入 `%`；需要时用 `\u0025` / `String.fromCharCode(37)` 构造。
- `chrome.typeText` 只应在 Chrome 已位于前台/焦点正确时用；如果之前打开了系统文件对话框，之后要等它关闭并 `app.activate()` 再发键盘。原生文件对话框的输入被 CUA 拒绝过（`PANEL_NOT_READY`），**改用页面内 File+FormData 上传**。

## 两步上传 zip（已验证）

1. Node 侧读 zip，转 base64。小文件 52KB → base64 约 70KB。用约 3000 字符的片段，多次在地址栏执行：
   ```js
   javascript:window.__z=(window.__z||'')+'<片段>';document.title='len='+window.__z.length;void 0
   ```
   全传完后确认 `window.__z.length === 本地base64长度`；页面里可以用 `atob` 解出 `Uint8Array` 算 FNV 等 checksum 与本机比对（我们这样核对过）。
2. 执行短脚本建 File 并 POST：
   ```js
   javascript:(async()=>{try{
     const b=atob(window.__z), u=Uint8Array.from(b,c=>c.charCodeAt(0));
     const f=new File([u],'hoj_luogu_rukou1.zip',{type:'application/zip'});
     const fd=new FormData(); fd.append('file', f);
     const r=await fetch('/api/file/import-problem',{method:'POST',body:fd,credentials:'same-origin'});
     const t=await r.text();
     document.body.innerText=t; document.title='IMP '+r.status;
   }catch(e){document.title='ERR '+e}})()
   ```
   然后从树里读 `document.body.innerText` 的响应（常常是 `{"status":200,"data":null,"msg":"success"}`）。响应覆盖了 Vue 页面的话，重新导航/刷新 `/admin/problem/batch-operation` 可恢复。

- 尝试过起一个 `127.0.0.1` 的 HTTP server 给页面 fetch：Chrome 直接 `TypeError: Failed to fetch`（本地网络访问限制），所以不要依赖这个路线。
- 用 `Cmd+L` 导航后地址栏可能仍是选择态；按 Escape 或刷新页面恢复。
- 截图有时看着发灰/聚焦不对；以 accessibility tree 和 API 返回为准，别凭截图猜。

## JS fetch 调 API 的小抄

```js
// 用 JSON 字符串做 body 时记得设置 Content-Type；fetch 同源默认带 cookie
await fetch('/api/group/add-contest-problem-from-public', {
  method:'POST', headers:{'Content-Type':'application/json'},
  body: JSON.stringify({pid:5102, cid:123, displayId:'A'})
});
// 许多接口返回的 text 可能是 JSON 字符串的 JSON 字符串：
let j = JSON.parse(text); if (typeof j === 'string') j = JSON.parse(j);
```

把数据顺便挂到 `window.__something` 可在后续 JS URL 继续用；要记得 `window.__z` 这类临时状态在刷新后消失。

## 提交验证的注意点

- `POST /api/submit-problem-judge` body 需要 `{pid:'LUOGU-P1001', language:'C++', code:'…', cid:0, isRemote:false}`。不带 `cid` 会 500（DTO 的 `@NotBlank Long cid`）。
- 响应 200 且 `data.submitId` 才算提交成功；之后轮询 `/api/get-submission-detail?submitId=…` 到 `data.submission.status` 不在 `[5,6,7,9]`。`0`=Accepted。
- 这站当前 `defaultSubmitInterval=8` 秒；两次提交间隔少于它会有 HTTP 400/无 submitId（看起来像 500 错误）。等 10 秒再下一条。
- 第一次试提交用了没带 `cid` 的 body 拿到 HTTP 500；后来带 `cid:0` 成功。错误业务也可能 HTTP 500，读响应/msg 别乱猜。
- 提交记录属于当前账号（root 彭老师）；15 次参考提交的编号见 workspace 样本的 `submission_verdicts.json`。
