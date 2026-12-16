window.__ModuleLoader__.load({
  id: '@dsh-local/view-59190c63-cf81-41c7-94fc-53bd944a6f64',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useMemo, useState } = React

    const NS = 'luogu-hoj-import'
    const PANEL_ID = 'luogu-hoj-import'

    const ZH = {
      'nav.title': '洛谷 → HOJ',
      'page.kicker': "五区联盟 HOJ · ZIP 导出",
      'page.title': "洛谷题单 / 题号 → HOJ ZIP",
      "page.description": "填写洛谷题单或题号，生成可直接上传的 HOJ ZIP 包。你手动导入，插件不会自动上传或修改 HOJ。",
      'page.refresh': '刷新',
      'page.refreshing': '刷新中…',
      'page.loadError': '无法读取本机记录：{message}',
      'page.footer': "ZIP 只保存在本机，生成记录保存在 DSH 数据目录；手动把 ZIP 上传到 HOJ 后台即可。",
      'form.title': "生成导入包",
      'form.subtitle': "先选择题单或题号，再读取洛谷清单并新建会话来生成、验证 ZIP。",
      'form.luoguLabel': '洛谷题单链接、题单编号或单个题号',
      'form.teamLabel': '目标团队链接',
      'form.teamOptional': '题单必填',
      'form.luoguPlaceholder': 'https://www.luogu.com.cn/training/100 或 P1001',
      'form.teamPlaceholder': 'http://106.53.163.212/group/<gid>/contest',
      'form.luoguHelp': '支持洛谷官方题单 URL、纯数字题单编号，或单个题号（如 P1001、B2002）。',
      'form.teamHelp': '题单会在该团队创建同名 ACM 公开团队比赛；单题只导入公开题库，不会创建比赛。',
      'form.singleNoTeam': '单题导入不会创建团队比赛，填写的团队链接会被忽略。',
      'form.submit': "生成 ZIP 包",
      'form.submitting': "正在解析并启动…",
      'form.parsedTraining': "将生成题单 {id} 的 ZIP",
      'form.parsedProblem': "将生成题号 {pid} 的 ZIP",
      "form.errorLuoguRequired": "请输入洛谷题单号或题号。",
      "form.errorLuoguInvalid": "无法识别为洛谷题单号或题号。",
      'form.errorTeamRequired': '题单导入需要在目标团队创建比赛，请填写团队链接。',
      'form.errorTeamInvalid': '无法识别团队编号，链接应形如 http://106.53.163.212/group/<gid>/contest。',
      'steps.title': "生成方式",
      'steps.oneTitle': "1 · 解析清单",
      "steps.oneBody": "读取洛谷题单或题号，保留输入顺序和原题单顺序。",
      'steps.twoTitle': "2 · 生成与验证",
      "steps.twoBody": "新会话加载 hoj-luogu-import 技能，生成并验证题面、参考解与指定数量的测试点，打包成 ZIP。",
      'steps.threeTitle': "3 · 交付 ZIP",
      'steps.threeBody': "只回传 ZIP 路径与验证结果，不会上传 HOJ 或创建比赛；你在 HOJ 后台手动导入。",
      'history.title': '历史记录',
      'history.count': '{count} 条',
      'history.loading': '加载中…',
      'history.empty': "暂无记录",
      'history.kind.training': '题单',
      'history.kind.problem': '单题',
      'history.select': '查看记录：{title}',
      'history.untitled': '未命名记录',
      'status.starting': '正在启动',
      'status.running': '运行中',
      'status.completed': '已完成',
      'status.blocked': '已阻塞',
      'status.ended': '已结束',
      'status.failed': '失败',
      'run.source': '洛谷原页',
      'run.teamLink': '目标团队',
      'run.gid': 'gid {gid}',
      'run.startedAt': '发起于 {time}',
      'run.openSession': '打开执行会话',
      'run.sessionMissing': '尚未创建执行会话',
      'run.manifestTitle': '解析清单',
      'run.manifestCount.training': '{count} 道题 · 官方题单',
      'run.manifestCount.problem': '单个题号',
      'run.manifestNote': "清单为插件预取的洛谷结果；最终 ZIP 中的题面、题序和测试点以生成会话的实际验证为准。",
      'run.table.index': '#',
      'run.table.pid': '洛谷题号',
      'run.table.name': '题目',
      'run.table.difficulty': '难度',
      'run.generating': '生成中',
      'run.drawerTitle': '记录详情',
      'run.drawerLabel': '历史记录详情',
      'run.close': '关闭',
      'run.progress.title': '运行进度',
      'run.progress.busy': '技能正在执行；页面每 2.5 秒同步一次最新状态。若执行会话请求批准操作，请打开执行会话处理。',
      'run.progress.toolCount': '{count} 次工具调用',
      'run.progress.activityTitle': '最近活动',
      'run.progress.waiting': '等待执行会话开始…',
      'run.progress.none': '暂无活动记录。',
      'run.progress.errors': '错误',
      'run.result.title': "生成结果",
      'run.result.contest': '团队比赛',
      'run.result.contestMeta': 'cid {cid} · gid {gid} · ACM · 公开',
      'run.result.openContest': '打开比赛',
      'run.result.contestMissing': '回执没有提供比赛信息。',
      'run.result.noContest': '本次只导入公开题库，没有创建比赛。',
      'run.result.mappings': "题目清单",
      'run.result.verification': '验证结果',
      'run.result.summary': '查看完整回复',
      'run.result.noStructured': "执行已结束，但未收到可解析的结构化回执。请打开执行会话查看完整结果。",
      'run.result.noMappings': "回执里没有题目列表。",
      'run.result.noVerification': '回执里没有验证条目。',
      'run.result.col.pid': '洛谷题号',
      'run.result.col.problemId': 'HOJ 展示 ID',
      'run.result.col.hojId': '内部 ID',
      'run.result.col.displayId': '比赛展示 ID',
      'run.result.col.reused': '复用已有',
      'run.result.col.verified': '验证',
      'run.result.yes': '是',
      'run.result.no': '否',
      'run.result.passed': '通过',
      'run.result.failed': '未通过',
      'run.result.blockedHint': "生成被阻塞：请查看错误信息，或打开执行会话了解需要你决定的事项。",
      'run.result.failedHint': "生成失败：请查看错误信息与执行会话。",
      'time.justNow': '刚刚',
      'time.minutes': '{count} 分钟前',
      'time.hours': '{count} 小时前',
      'time.days': '{count} 天前',
      "form.modeLabel": "输入类型",
      "form.modeTraining": "题单",
      "form.modeProblem": "题号",
      "form.luoguLabel.training": "洛谷题单号（可填多个）",
      "form.luoguLabel.problem": "洛谷题号（可填多个）",
      "form.luoguPlaceholder.training": "100 101 102",
      "form.luoguPlaceholder.problem": "P1001 P1002 P1003",
      "form.luoguHelp.training": "支持洛谷官方题单 URL 或纯数字题单编号。",
      "form.luoguHelp.problem": "支持单个洛谷题号（如 P1001、B2002）或题目链接。",
      "form.exampleLabel": "输入示范",
      "form.example.training": "100、101、102，或 https://www.luogu.com.cn/training/100",
      "form.example.problem": "P1001、B2002，或 https://www.luogu.com.cn/problem/P1001",
      "form.errorTrainingExpected": "题单类型只能填题单号或题单链接。",
      "form.errorProblemExpected": "题号类型只能填洛谷题号或题目链接。",
      "run.result.zip": "ZIP 导入包",
      "run.result.downloadZip": "下载 ZIP",
      "run.result.zipMissing": "回执没有提供 ZIP 路径。",
      "run.result.zipCounts": "{problems} 题 · {cases} 个测试点",
      "run.result.showFileInfo": "查看文件路径与 SHA-256",
      "run.result.pathLabel": "文件路径",
      "run.result.shaLabel": "SHA-256",
      "run.result.copyPath": "复制路径",
      "run.result.copySha": "复制",
      "run.result.copied": "已复制",
      "run.result.copyFailed": "复制失败",
      "run.result.verificationSummary": "通过 {passed}/{total} 项",
      "run.result.col.title": "题目",
      "run.manifestCount.batch": "{count} 道题 · {sources} 个输入",
      "history.kind.batch": "批量",
      "history.problemType.acm": "ACM",
      "history.problemType.oi": "OI",
      "run.problemType.acm": "题目类型：ACM",
      "run.problemType.oi": "题目类型：OI",
      "form.problemTypeLabel": "题目类型",
      "form.typeAcm": "ACM",
      "form.typeOi": "OI",
      "form.testCaseCountLabel": "每题测试点数量",
      "form.testCaseCountHelp": "默认 10，可输入 5–20 的整数。",
      "form.errorTestCaseCount": "测试点数量必须是 5–20 的整数。",
      "run.testCaseCount": "测试点：每题 {count} 个",
      "history.excluded": "排除 {count} 题",
      "run.exclude.col": "排除",
      "run.exclude.choose": "排除 {pid}",
      "run.exclude.pasteLabel": "粘贴 HOJ 导入失败信息（自动勾选重复题号）",
      "run.exclude.pastePlaceholder": "例：[导入结果] 成功数：0, 失败数：35, 重复失败的题目ID：[LUOGU-P2141, LUOGU-P5731, ...]",
      "run.exclude.pasteEmpty": "没有从粘贴内容里识别到题号。请粘贴包含「重复失败的题目ID：[LUOGU-P...]」的完整 HOJ 提示。",
      "run.exclude.pasteNoMatch": "已识别 {parsed} 个题号，但当前记录中没有匹配的剩余题目（可能此前已排除或属于其他记录）。",
      "run.exclude.pasteMatched": "已识别 {parsed} 个题号：匹配当前记录 {matched} 题，已勾选其中 {selected} 题。",
      "run.exclude.pasteExtra": "另有 {count} 个不在本记录的剩余题目中（可能此前已排除）。",
      "run.exclude.allSelected": "已勾选全部 {count} 题，没有剩余题目可生成。请至少保留 1 题不排除（取消该题勾选或清空已选）。",
      "run.exclude.selected": "已选 {count} 题排除",
      "run.exclude.action": "排除所选并重新生成 ZIP",
      "run.exclude.clear": "清空已选",
      "run.exclude.regenerating": "正在重新生成…",
      "run.exclude.applied": "已排除 {count} 题（不包含在新 ZIP 中）：{pids}",
    }

    const EN = {
      'nav.title': 'Luogu → HOJ',
      'page.kicker': "Wuqu Alliance HOJ · ZIP export",
      'page.title': "Luogu list / problem → HOJ ZIP",
      "page.description": "Enter Luogu training lists or problem IDs to generate a ready-to-upload HOJ ZIP. You import it manually; the plugin never uploads or changes HOJ.",
      'page.refresh': 'Refresh',
      'page.refreshing': 'Refreshing…',
      'page.loadError': 'Could not read local history: {message}',
      'page.footer': "Generated ZIP files stay on this machine and the run history is kept in the DSH data folder. Upload the ZIP to HOJ manually.",
      'form.title': "Generate an import package",
      'form.subtitle': "Choose a training list or a problem, read the Luogu manifest, then start a new session to generate and verify the ZIP.",
      'form.luoguLabel': 'Luogu training link, training ID or single problem ID',
      'form.teamLabel': 'Target team link',
      'form.teamOptional': 'Required for a training list',
      'form.luoguPlaceholder': 'https://www.luogu.com.cn/training/100 or P1001',
      'form.teamPlaceholder': 'http://106.53.163.212/group/<gid>/contest',
      'form.luoguHelp': 'Accepts a Luogu training URL, a numeric training ID, or a problem ID such as P1001 or B2002.',
      'form.teamHelp': 'A list creates a same-named public ACM team contest in this team; a single problem only goes to the public bank.',
      'form.singleNoTeam': 'A single problem creates no contest; the team link is ignored.',
      'form.submit': "Generate ZIP",
      'form.submitting': "Reading the input and starting…",
      'form.parsedTraining': "A ZIP for training {id} will be generated",
      'form.parsedProblem': "A ZIP for problem {pid} will be generated",
      "form.errorLuoguRequired": "Enter Luogu training IDs or problem IDs.",
      "form.errorLuoguInvalid": "Not a recognised Luogu training ID or problem ID.",
      'form.errorTeamRequired': 'A training import needs the target team link before the contest can be created.',
      'form.errorTeamInvalid': 'Could not recognise the team ID; use a link like http://106.53.163.212/group/<gid>/contest.',
      'steps.title': "How it works",
      'steps.oneTitle': "1 · Manifest",
      "steps.oneBody": "Reads the Luogu lists or problems, keeping input order and each original list order.",
      'steps.twoTitle': "2 · Generate and verify",
      "steps.twoBody": "A new session loads hoj-luogu-import, verifies statements, reference solutions and the chosen number of test cases, then packs a ZIP.",
      'steps.threeTitle': "3 · Deliver the ZIP",
      'steps.threeBody': "Only the ZIP path and verification results come back. HOJ is not modified and no contest is created; you upload the ZIP manually.",
      'history.title': 'History',
      'history.count': '{count} runs',
      'history.loading': 'Loading…',
      'history.empty': "No runs yet",
      'history.kind.training': 'List',
      'history.kind.problem': 'Problem',
      'history.select': 'Show run: {title}',
      'history.untitled': 'Untitled run',
      'status.starting': 'Starting',
      'status.running': 'Running',
      'status.completed': 'Completed',
      'status.blocked': 'Blocked',
      'status.ended': 'Ended',
      'status.failed': 'Failed',
      'run.source': 'Luogu page',
      'run.teamLink': 'Target team',
      'run.gid': 'gid {gid}',
      'run.startedAt': 'Started {time}',
      'run.openSession': 'Open run session',
      'run.sessionMissing': 'No session yet',
      'run.manifestTitle': 'Manifest',
      'run.manifestCount.training': '{count} problems · official list',
      'run.manifestCount.problem': 'Single problem',
      'run.manifestNote': "The manifest is prefetched from Luogu by the panel; the statements, order and test cases inside the final ZIP are confirmed by the actual generation run.",
      'run.table.index': '#',
      'run.table.pid': 'Luogu ID',
      'run.table.name': 'Problem',
      'run.table.difficulty': 'Difficulty',
      'run.generating': 'Generating',
      'run.drawerTitle': 'Run details',
      'run.drawerLabel': 'History run details',
      'run.close': 'Close',
      'run.progress.title': 'Progress',
      'run.progress.busy': 'The skill is running; this page syncs the latest state every 2.5 seconds. If the run session requests approval, open it to respond.',
      'run.progress.toolCount': '{count} tool calls',
      'run.progress.activityTitle': 'Recent activity',
      'run.progress.waiting': 'Waiting for the run session to start…',
      'run.progress.none': 'No activity recorded.',
      'run.progress.errors': 'Errors',
      'run.result.title': "Generation result",
      'run.result.contest': 'Team contest',
      'run.result.contestMeta': 'cid {cid} · gid {gid} · ACM · public',
      'run.result.openContest': 'Open contest',
      'run.result.contestMissing': 'The receipt did not provide contest details.',
      'run.result.noContest': 'This run imported to the public bank only and created no contest.',
      'run.result.mappings': "Problems",
      'run.result.verification': 'Verification results',
      'run.result.summary': 'View full reply',
      'run.result.noStructured': "Execution ended without a parsable structured receipt. Open the run session to see the full result.",
      'run.result.noMappings': "The receipt has no problem list.",
      'run.result.noVerification': 'The receipt has no verification entries.',
      'run.result.col.pid': 'Luogu ID',
      'run.result.col.problemId': 'HOJ display ID',
      'run.result.col.hojId': 'Internal ID',
      'run.result.col.displayId': 'Contest display ID',
      'run.result.col.reused': 'Reused',
      'run.result.col.verified': 'Verified',
      'run.result.yes': 'Yes',
      'run.result.no': 'No',
      'run.result.passed': 'Passed',
      'run.result.failed': 'Failed',
      'run.result.blockedHint': "Generation is blocked. Read the error or open the run session to see what needs your decision.",
      'run.result.failedHint': "Generation failed. Check the error and the run session.",
      'time.justNow': 'just now',
      'time.minutes': '{count} min ago',
      'time.hours': '{count} h ago',
      'time.days': '{count} d ago',
      "form.modeLabel": "Input type",
      "form.modeTraining": "Training list",
      "form.modeProblem": "Problem",
      "form.luoguLabel.training": "Luogu training IDs (one or more)",
      "form.luoguLabel.problem": "Luogu problem IDs (one or more)",
      "form.luoguPlaceholder.training": "100 101 102",
      "form.luoguPlaceholder.problem": "P1001 P1002 P1003",
      "form.luoguHelp.training": "Accepts a Luogu training URL or a numeric training ID.",
      "form.luoguHelp.problem": "Accepts a single Luogu problem ID such as P1001 or B2002, or a problem URL.",
      "form.exampleLabel": "Input examples",
      "form.example.training": "100, 101, 102, or https://www.luogu.com.cn/training/100",
      "form.example.problem": "P1001, B2002, or https://www.luogu.com.cn/problem/P1001",
      "form.errorTrainingExpected": "Training list accepts training IDs or training links only.",
      "form.errorProblemExpected": "Problem accepts Luogu problem IDs or problem links only.",
      "run.result.zip": "ZIP import package",
      "run.result.downloadZip": "Download ZIP",
      "run.result.zipMissing": "The receipt did not provide a ZIP path.",
      "run.result.zipCounts": "{problems} problems · {cases} test cases",
      "run.result.showFileInfo": "Show file path and SHA-256",
      "run.result.pathLabel": "File path",
      "run.result.shaLabel": "SHA-256",
      "run.result.copyPath": "Copy path",
      "run.result.copySha": "Copy",
      "run.result.copied": "Copied",
      "run.result.copyFailed": "Copy failed",
      "run.result.verificationSummary": "{passed}/{total} checks passed",
      "run.result.col.title": "Problem",
      "run.manifestCount.batch": "{count} problems · {sources} inputs",
      "history.kind.batch": "Batch",
      "history.problemType.acm": "ACM",
      "history.problemType.oi": "OI",
      "run.problemType.acm": "Problem type: ACM",
      "run.problemType.oi": "Problem type: OI",
      "form.problemTypeLabel": "Problem type",
      "form.typeAcm": "ACM",
      "form.typeOi": "OI",
      "form.testCaseCountLabel": "Test cases per problem",
      "form.testCaseCountHelp": "Default 10; enter a whole number from 5 to 20.",
      "form.errorTestCaseCount": "Test cases per problem must be a whole number from 5 to 20.",
      "run.testCaseCount": "Test cases: {count} per problem",
      "history.excluded": "Excluded {count}",
      "run.exclude.col": "Exclude",
      "run.exclude.choose": "Exclude {pid}",
      "run.exclude.pasteLabel": "Paste the HOJ import failure message (duplicates are selected automatically)",
      "run.exclude.pastePlaceholder": "Example: [导入结果] 成功数：0, 失败数：35, 重复失败的题目ID：[LUOGU-P2141, LUOGU-P5731, ...]",
      "run.exclude.pasteEmpty": "No problem IDs were recognized. Paste the complete HOJ message including “重复失败的题目ID：[LUOGU-P...]”.",
      "run.exclude.pasteNoMatch": "Recognized {parsed} IDs, but none match the remaining problems in this record (they may already be excluded or belong to another record).",
      "run.exclude.pasteMatched": "Recognized {parsed} IDs: {matched} match this record and {selected} of them are selected.",
      "run.exclude.pasteExtra": "{count} more are not among this record's remaining problems (they may already be excluded).",
      "run.exclude.allSelected": "All {count} problems are selected, leaving nothing to generate. Leave at least one problem out of the exclusion (untick it or clear the selection).",
      "run.exclude.selected": "{count} selected to exclude",
      "run.exclude.action": "Exclude selected and regenerate ZIP",
      "run.exclude.clear": "Clear selection",
      "run.exclude.regenerating": "Regenerating…",
      "run.exclude.applied": "Excluded {count} problems (not included in this ZIP): {pids}",
    }

    const CSS_TEXT = `
.lhi-page {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
  font-size: 14px;
  line-height: 1.55;
}
.lhi-page *, .lhi-page *::before, .lhi-page *::after { box-sizing: border-box; }
.lhi-scroll { flex: 1 1 auto; min-width: 0; min-height: 0; overflow: auto; scrollbar-gutter: stable; }
.lhi-content {
  max-width: calc(1120px + 2 * clamp(24px, 4vw, 44px));
  margin: 0 auto;
  padding: 0 clamp(24px, 4vw, 44px) 48px;
  min-height: 100%;
}
.lhi-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-top: 28px;
  margin-bottom: 22px;
}
[data-platform="darwin"] .lhi-heading {
  padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px));
}
.lhi-headingMain { min-width: 0; flex: 1 1 420px; }
.lhi-kicker {
  font-size: 11px;
  line-height: 18px;
  letter-spacing: .12em;
  text-transform: uppercase;
  font-weight: 600;
  color: var(--dsw-alias-brand-primary);
  margin-bottom: 3px;
}
.lhi-title { margin: 0; font-size: 20px; line-height: 28px; font-weight: 500; }
.lhi-desc {
  margin: 7px 0 0;
  max-width: 660px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 1.65;
}
.lhi-layout { display: flex; gap: 20px; align-items: flex-start; }
.lhi-main { flex: 1 1 0; min-width: 0; }
.lhi-side { flex: 0 0 292px; width: 292px; min-width: 0; }
.lhi-card {
  background: var(--dsw-alias-bg-layer-1);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  padding: 18px 20px;
}
.lhi-card + .lhi-card { margin-top: 14px; }
.lhi-cardHead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}
.lhi-cardTitle { margin: 0; font-size: 15px; line-height: 22px; font-weight: 600; }
.lhi-cardSub { margin: 4px 0 0; font-size: 12px; line-height: 1.55; color: var(--dsw-alias-label-secondary); }
.lhi-eyebrow {
  font-size: 11px;
  line-height: 16px;
  letter-spacing: .08em;
  text-transform: uppercase;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary);
  margin-bottom: 2px;
}
.lhi-runHead { align-items: flex-start; flex-wrap: wrap; }
.lhi-runHeadMain { min-width: 0; flex: 1 1 260px; }
.lhi-runTitle { margin: 0; font-size: 17px; line-height: 25px; font-weight: 600; overflow-wrap: anywhere; }
.lhi-runActions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.lhi-runMeta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 3px 14px;
  margin-top: 5px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--dsw-alias-label-secondary);
}
.lhi-link {
  color: var(--dsw-alias-brand-primary);
  text-decoration: none;
  overflow-wrap: anywhere;
}
.lhi-link:hover { text-decoration: underline; }
.lhi-link:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; border-radius: 3px; }
.lhi-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 32px;
  padding: 0 13px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
  white-space: nowrap;
}
.lhi-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.lhi-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.lhi-btn:disabled { opacity: .55; cursor: not-allowed; }
.lhi-btn--primary {
  border-color: transparent;
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-label-primary-foreground);
}
.lhi-btn--primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }
.lhi-btn--small { min-height: 26px; padding: 0 9px; font-size: 12px; }
.lhi-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 1px 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 18px;
  font-weight: 500;
  white-space: nowrap;
}
.lhi-pillDot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex: none; }
.lhi-pill--running, .lhi-pill--starting { color: var(--dsw-alias-brand-primary); }
.lhi-pill--completed { color: var(--dsw-alias-state-success-primary); }
.lhi-pill--blocked { color: var(--dsw-alias-state-warn-primary); }
.lhi-pill--failed { color: var(--dsw-alias-state-error-primary); }
.lhi-pill--ended { color: var(--dsw-alias-label-secondary); }
.lhi-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.lhi-field + .lhi-field { margin-top: 15px; }
.lhi-label { display: flex; align-items: baseline; gap: 7px; font-size: 13px; line-height: 20px; font-weight: 500; }
.lhi-required { font-size: 11.5px; font-weight: 400; color: var(--dsw-alias-label-secondary); }
.lhi-input {
  width: 100%;
  height: 38px;
  padding: 0 11px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
}
textarea.lhi-input { height: auto; min-height: 78px; padding: 8px 11px; resize: vertical; }
.lhi-input::placeholder { color: var(--dsw-alias-label-secondary); opacity: .9; }
.lhi-input:focus { outline: none; border-color: var(--dsw-alias-brand-primary); }
.lhi-input[aria-invalid="true"] { border-color: var(--dsw-alias-state-error-primary); }
.lhi-help { margin: 0; font-size: 12px; line-height: 1.55; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
.lhi-fieldError { margin: 0; font-size: 12px; line-height: 1.55; color: var(--dsw-alias-state-error-primary); overflow-wrap: anywhere; }
.lhi-parseHint { margin: 0; font-size: 12px; line-height: 1.55; color: var(--dsw-alias-brand-primary); }
.lhi-formActions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 18px; }
.lhi-spinner {
  display: inline-block;
  width: 13px;
  height: 13px;
  flex: none;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: lhi-spin .7s linear infinite;
}
.lhi-generating {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 128px;
}
.lhi-spinner--large { width: 34px; height: 34px; border-width: 3px; }
@keyframes lhi-spin { to { transform: rotate(360deg); } }
.lhi-progress {
  position: relative;
  height: 4px;
  margin: 5px 0 8px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  overflow: hidden;
}
.lhi-progressBar {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 36%;
  border-radius: inherit;
  background: var(--dsw-alias-brand-primary);
  animation: lhi-progressSlide 1.35s ease-in-out infinite;
}
@keyframes lhi-progressSlide {
  0% { transform: translateX(-110%); }
  100% { transform: translateX(300%); }
}
.lhi-activityHead {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--dsw-alias-border-l1);
  font-size: 12px;
  line-height: 18px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary);
}
.lhi-activities { list-style: none; margin: 4px 0 0; padding: 0; max-height: 280px; overflow: auto; }
.lhi-activity {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 6px 0;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  font-size: 12.5px;
  line-height: 1.55;
}
.lhi-activity:last-child { border-bottom: none; }
.lhi-activityTime {
  flex: none;
  width: 59px;
  padding-top: 1px;
  font-size: 11px;
  color: var(--dsw-alias-label-secondary);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.lhi-toolTag {
  flex: none;
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0 6px;
  border-radius: 5px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  line-height: 19px;
}
.lhi-activityText { min-width: 0; overflow-wrap: anywhere; }
.lhi-errors {
  margin: 0 0 10px;
  padding: 9px 12px 9px 13px;
  border-left: 3px solid var(--dsw-alias-state-error-primary);
  border-radius: 0 8px 8px 0;
  background: var(--dsw-alias-bg-layer-2);
}
.lhi-errorsTitle {
  margin: 0 0 4px;
  font-size: 12px;
  line-height: 18px;
  font-weight: 600;
  color: var(--dsw-alias-state-error-primary);
}
.lhi-errors ul { list-style: none; margin: 0; padding: 0; }
.lhi-errors li { padding: 2px 0; font-size: 12.5px; line-height: 1.55; overflow-wrap: anywhere; }
.lhi-tableWrap {
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 9px;
  overflow: auto;
  max-height: 320px;
}
.lhi-table { width: 100%; border-collapse: collapse; font-size: 12.5px; line-height: 1.55; }
.lhi-table th {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 8px 10px;
  text-align: left;
  white-space: nowrap;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-weight: 500;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.lhi-table td { padding: 7px 10px; vertical-align: top; border-bottom: 1px solid var(--dsw-alias-border-l1); overflow-wrap: anywhere; }
.lhi-table tbody tr:last-child td { border-bottom: none; }
.lhi-table .lhi-num { width: 44px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; white-space: nowrap; }
.lhi-table .lhi-excludeCol { width: 40px; padding-inline: 12px; text-align: center; vertical-align: middle; }
.lhi-excludeCheck { width: 16px; height: 16px; accent-color: var(--dsw-alias-brand-primary); cursor: pointer; }
.lhi-excludeCheck:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.lhi-excludePanel {
  margin-top: 12px;
  padding: 12px 14px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 9px;
  background: var(--dsw-alias-bg-layer-2);
}
.lhi-excludeHint { margin: 0; font-size: 12.5px; line-height: 1.65; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
.lhi-excludePastePanel { margin-top: 0; margin-bottom: 12px; }
.lhi-excludePasteLabel { margin: 0 0 7px; font-size: 12.5px; line-height: 1.55; font-weight: 600; }
textarea.lhi-excludePaste { min-height: 58px; padding: 7px 10px; font-size: 12px; line-height: 1.55; resize: vertical; }
.lhi-excludePasteStatus { margin: 7px 0 0; font-size: 12px; line-height: 1.55; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
.lhi-excludePasteStatus--error { color: var(--dsw-alias-state-error-primary); }
.lhi-excludeWarning { margin: 7px 0 0; font-size: 12px; line-height: 1.55; font-weight: 600; color: var(--dsw-alias-state-warn-primary); overflow-wrap: anywhere; }
.lhi-excludeActions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-start; gap: 10px; margin-top: 10px; }
.lhi-excludeCount { font-size: 12.5px; line-height: 20px; font-weight: 600; }
.lhi-excludeApplied { margin: 10px 0 0; font-size: 12.5px; line-height: 1.6; color: var(--dsw-alias-state-success-primary); overflow-wrap: anywhere; }
.lhi-excludeError { margin-top: 8px; }
.lhi-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; }
.lhi-nowrap { white-space: nowrap; }
.lhi-srOnly {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.lhi-subTitle { margin: 15px 0 6px; font-size: 12.5px; line-height: 19px; font-weight: 600; }
.lhi-hint {
  margin: 0 0 8px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--dsw-alias-label-secondary);
}
.lhi-hint--error { color: var(--dsw-alias-state-error-primary); }
.lhi-contest {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  padding: 11px 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 9px;
  background: var(--dsw-alias-bg-layer-2);
}
.lhi-contestTitle { font-size: 13.5px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }
.lhi-contestMeta { margin-top: 2px; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.lhi-verification { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.lhi-verifyRow { display: flex; align-items: flex-start; gap: 8px; font-size: 12.5px; line-height: 1.55; }
.lhi-verifyRow > span:last-child { min-width: 0; overflow-wrap: anywhere; }
.lhi-verdict {
  flex: none;
  display: inline-block;
  padding: 0 7px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  font-size: 11px;
  line-height: 19px;
  white-space: nowrap;
}
.lhi-verdict--ok { color: var(--dsw-alias-state-success-primary); }
.lhi-verdict--bad { color: var(--dsw-alias-state-error-primary); }
.lhi-details { margin-top: 12px; padding-top: 9px; border-top: 1px solid var(--dsw-alias-border-l1); }
.lhi-details summary { cursor: pointer; font-size: 12.5px; color: var(--dsw-alias-label-secondary); }
.lhi-details summary:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; border-radius: 3px; }
.lhi-rawText {
  margin: 8px 0 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font: inherit;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--dsw-alias-label-secondary);
}
.lhi-historyList { display: flex; flex-direction: column; gap: 6px; max-height: 68vh; overflow: auto; }
.lhi-historyItem {
  display: block;
  width: 100%;
  padding: 9px 10px;
  text-align: left;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 9px;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.lhi-historyItem:hover { background: var(--dsw-alias-interactive-bg-hover); }
.lhi-historyItem[aria-pressed="true"] { border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-bg-layer-2); }
.lhi-historyItem:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.lhi-historyTitle {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
  font-size: 12.5px;
  line-height: 1.45;
  font-weight: 500;
}
.lhi-historyMeta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px 8px;
  margin-top: 5px;
  font-size: 11px;
  line-height: 1.5;
  color: var(--dsw-alias-label-secondary);
}
.lhi-historyEmpty { margin: 2px 0 0; font-size: 12.5px; line-height: 1.65; color: var(--dsw-alias-label-secondary); }
.lhi-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; }
.lhi-step { padding: 11px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 9px; min-width: 0; }
.lhi-stepTitle { margin: 0 0 3px; font-size: 12.5px; line-height: 19px; font-weight: 600; }
.lhi-stepBody { margin: 0; font-size: 12px; line-height: 1.6; color: var(--dsw-alias-label-secondary); }
.lhi-banner {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 14px;
  padding: 9px 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 9px;
  background: var(--dsw-alias-bg-layer-1);
  font-size: 12.5px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}
.lhi-banner--error { border-color: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-state-error-primary); }
.lhi-footer { margin: 18px 0 0; font-size: 11.5px; line-height: 1.6; color: var(--dsw-alias-label-secondary); }
@media (max-width: 920px) {
  .lhi-layout { display: block; }
  .lhi-side { width: auto; margin-top: 14px; }
  .lhi-historyList { max-height: 360px; }
}
@media (max-width: 720px) {
  .lhi-steps { grid-template-columns: 1fr; }
  .lhi-content { padding-inline: 20px; }
  .lhi-heading { padding-top: 20px; }
  [data-platform="darwin"] .lhi-heading { padding-top: calc(20px + var(--dsh-frame-top-clearance, 0px)); }
}
@media (prefers-reduced-motion: reduce) {
  .lhi-spinner { animation-duration: 2.4s; }
  .lhi-progressBar { animation: none; transform: none; }
}

/* DawnUI-inspired editorial shell, with the ui-spec token and motion rules. */
.lhi-page {
  --lhi-ease: cubic-bezier(.2, .8, .2, 1);
  --lhi-ease-out: cubic-bezier(0, 0, .2, 1);
  --lhi-ease-emph: cubic-bezier(.32, .72, 0, 1);
}
.lhi-scroll {
  background:
    radial-gradient(1000px 360px at 30% -180px,
      color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent), transparent 72%);
}
.lhi-content {
  max-width: 1200px;
  padding: 0 24px 64px;
  border-inline: 1px solid var(--dsw-alias-border-l1);
}
.lhi-heading {
  align-items: flex-end;
  gap: 24px;
  padding-top: 32px;
  padding-bottom: 20px;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
[data-platform="darwin"] .lhi-heading {
  padding-top: calc(32px + var(--dsh-frame-top-clearance, 0px));
}
.lhi-title {
  font-size: clamp(28px, 3vw, 40px);
  line-height: 1.15;
  letter-spacing: -.025em;
  font-weight: 650;
  text-wrap: balance;
}
.lhi-title::after {
  content: '';
  display: block;
  width: 48px;
  height: 4px;
  margin-top: 16px;
  border-radius: 999px;
  background: var(--dsw-alias-label-primary);
}
.lhi-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 24px;
  align-items: start;
}
.lhi-main { min-width: 0; }
.lhi-side { width: auto; min-width: 0; }
.lhi-card {
  padding: 24px;
  border-radius: 12px;
  border-color: var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
}
.lhi-card + .lhi-card { margin-top: 16px; }
.lhi-cardHead { gap: 16px; margin-bottom: 16px; }
.lhi-cardTitle { font-size: 16px; line-height: 24px; }
.lhi-cardSub { margin: 0; font-size: 12px; line-height: 18px; }
.lhi-eyebrow { font-size: 12px; line-height: 18px; letter-spacing: .08em; }
.lhi-runHead { gap: 16px; }
.lhi-runTitle { font-size: 20px; line-height: 28px; letter-spacing: -.02em; }
.lhi-runMeta { gap: 4px 16px; margin-top: 8px; font-size: 12px; line-height: 18px; }
.lhi-runActions { gap: 8px; }
.lhi-field { gap: 8px; }
.lhi-field + .lhi-field { margin-top: 16px; }
.lhi-label { gap: 8px; font-size: 14px; line-height: 22px; font-weight: 600; }
.lhi-input {
  min-height: 40px;
  height: 40px;
  padding: 0 12px;
  border-radius: 8px;
  font-size: 14px;
  line-height: 22px;
  transition: border-color 160ms var(--lhi-ease), background-color 160ms var(--lhi-ease);
}
textarea.lhi-input { min-height: 96px; height: auto; padding: 12px; line-height: 1.6; resize: vertical; }
.lhi-input:hover { border-color: var(--dsw-alias-border-l2); }
.lhi-input:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.lhi-formActions { justify-content: flex-end; gap: 12px; margin-top: 20px; }
.lhi-btn {
  min-height: 40px;
  padding: 0 16px;
  border-radius: 999px;
  font-size: 14px;
  line-height: 22px;
  font-weight: 550;
  transition: background-color 160ms var(--lhi-ease), border-color 160ms var(--lhi-ease),
    color 160ms var(--lhi-ease), transform 120ms var(--lhi-ease);
}
.lhi-btn:active:not(:disabled) { transform: scale(.98); }
.lhi-btn--small { min-height: 32px; padding: 0 12px; font-size: 12px; line-height: 20px; }
.lhi-formActions .lhi-btn--primary::after {
  content: '→';
  margin-left: 8px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 16px;
  line-height: 1;
  transition: transform 160ms var(--lhi-ease);
}
.lhi-formActions .lhi-btn--primary:hover:not(:disabled)::after { transform: translateX(4px); }
.lhi-modeSwitch {
  display: inline-flex;
  width: fit-content;
  gap: 4px;
  padding: 4px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  background: var(--dsw-alias-bg-base);
}
.lhi-modeBtn {
  min-width: 72px;
  min-height: 32px;
  padding: 0 20px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 14px;
  line-height: 22px;
  font-weight: 550;
  cursor: pointer;
  transition: background-color 160ms var(--lhi-ease), color 160ms var(--lhi-ease),
    transform 120ms var(--lhi-ease);
}
.lhi-modeBtn:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-interactive-bg-hover); }
.lhi-modeBtn[aria-pressed="true"] {
  color: var(--dsw-alias-bg-base);
  background: var(--dsw-alias-label-primary);
}
.lhi-modeBtn:active { transform: scale(.98); }
.lhi-modeBtn:focus-visible, .lhi-btn:focus-visible, .lhi-link:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.lhi-errors { margin: 0 0 16px; padding: 12px 16px 12px 16px; border-radius: 8px; border-left-width: 3px; }
.lhi-errorsTitle { margin-bottom: 8px; font-size: 14px; line-height: 22px; }
.lhi-errors li { font-size: 14px; line-height: 22px; }
.lhi-tableWrap { max-height: 360px; border-radius: 8px; }
.lhi-table { font-size: 14px; line-height: 22px; }
.lhi-table th { padding: 10px 12px; font-size: 12px; line-height: 18px; }
.lhi-table td { padding: 10px 12px; }
.lhi-table .lhi-num { width: 40px; }
.lhi-table tbody tr:hover { background: var(--dsw-alias-interactive-bg-hover); }
.lhi-subTitle { margin: 24px 0 8px; font-size: 14px; line-height: 22px; }
.lhi-hint { margin: 0 0 16px; padding: 12px 16px; border-radius: 8px; font-size: 14px; line-height: 22px; }
.lhi-contest { gap: 16px; padding: 16px; border-radius: 8px; }
.lhi-contestTitle { font-size: 14px; line-height: 22px; }
.lhi-contestMeta { margin-top: 4px; font-size: 12px; line-height: 18px; }
.lhi-details { margin-top: 24px; padding-top: 16px; }
.lhi-details summary { font-size: 14px; line-height: 22px; }
.lhi-rawText { font-size: 14px; line-height: 1.65; }
.lhi-historyList { gap: 8px; }
.lhi-historyItem {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr);
  gap: 8px;
  padding: 12px;
  border-radius: 8px;
  transition: background-color 160ms var(--lhi-ease), border-color 160ms var(--lhi-ease);
}
.lhi-historyNo {
  padding-top: 2px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
  font-variant-numeric: tabular-nums;
}
.lhi-historyBody { min-width: 0; }
.lhi-historyTitle { font-size: 14px; line-height: 22px; font-weight: 550; }
.lhi-historyMeta { gap: 4px 8px; margin-top: 8px; font-size: 12px; line-height: 18px; }
.lhi-historyEmpty {
  margin: 0;
  padding: 24px 12px;
  border: 1px dashed var(--dsw-alias-border-l1);
  border-radius: 8px;
  text-align: center;
  font-size: 14px;
  line-height: 22px;
  color: var(--dsw-alias-label-secondary);
}
.lhi-pill { padding: 0 8px; font-size: 12px; line-height: 20px; }
/* Edge Chase loading motion adapted from DawnUI (see THIRD_PARTY_NOTICES.md). */
.lhi-edgeChase { display: block; }
.lhi-edgeChase rect { fill: none; stroke-width: 4; }
.lhi-edgeChase .lhi-edgeTrack { stroke: var(--dsw-alias-border-l1); }
.lhi-edgeChase .lhi-edgeHead {
  stroke: var(--dsw-alias-label-primary);
  stroke-linecap: round;
  stroke-dasharray: 2 98;
  animation: lhi-edgeChase 1.8s cubic-bezier(.45, .1, .55, .9) infinite;
}
@keyframes lhi-edgeChase {
  0% { stroke-dasharray: 2 98; stroke-dashoffset: 0; }
  50% { stroke-dasharray: 42 58; stroke-dashoffset: -18; }
  100% { stroke-dasharray: 2 98; stroke-dashoffset: -100; }
}
@media (max-width: 920px) {
  .lhi-layout { display: block; }
  .lhi-side { margin-top: 16px; }
}
@media (max-width: 720px) {
  .lhi-content { padding: 0 16px 32px; border-inline: 0; }
  .lhi-heading { padding-top: 20px; padding-bottom: 16px; margin-bottom: 20px; }
  [data-platform="darwin"] .lhi-heading {
    padding-top: calc(20px + var(--dsh-frame-top-clearance, 0px));
  }
  .lhi-card { padding: 16px; }
  .lhi-modeBtn { min-height: 44px; }
  .lhi-formActions .lhi-btn--primary { min-height: 48px; }
}
@media (prefers-reduced-motion: reduce) {
  .lhi-page *, .lhi-page *::before, .lhi-page *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
  .lhi-edgeChase .lhi-edgeHead { stroke-dasharray: 42 58; stroke-dashoffset: -18; }
}
.lhi-drawerLayer {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: flex;
  justify-content: flex-end;
}
.lhi-drawerScrim {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, .45);
  animation: lhiFadeIn 180ms var(--lhi-ease-out);
}
.lhi-drawer {
  position: relative;
  width: min(640px, 100vw);
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--dsw-alias-bg-base);
  border-left: 1px solid var(--dsw-alias-border-l1);
  box-shadow: 0 8px 24px rgba(0, 0, 0, .12);
  animation: lhiDrawerIn 280ms var(--lhi-ease-emph);
}
.lhi-drawerBar {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 24px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.lhi-drawerTitle { margin: 0; font-size: 16px; line-height: 24px; font-weight: 600; }
.lhi-drawerClose { min-height: 40px; padding: 0 16px; }
.lhi-drawerBody {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 24px;
}
.lhi-drawer .lhi-card { padding: 0; border: 0; border-radius: 0; background: transparent; }
.lhi-drawer .lhi-card + .lhi-card {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}
@keyframes lhiFadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes lhiDrawerIn { from { transform: translateX(32px); opacity: 0; } to { transform: none; opacity: 1; } }
.lhi-pill--running .lhi-pillDot, .lhi-pill--starting .lhi-pillDot {
  animation: lhiBreathe 1.2s var(--lhi-ease) infinite;
}
@keyframes lhiBreathe {
  0%, 100% { opacity: .35; transform: scale(.8); }
  50% { opacity: 1; transform: scale(1); }
}
@media (max-width: 720px) {
  .lhi-drawer { width: 100vw; }
  .lhi-drawerBar { padding: 12px 16px; }
  .lhi-drawerBody { padding: 16px; }
}
.lhi-modeExample {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 8px;
  margin: 10px 0 0;
  padding: 8px 11px;
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
  font-size: 12px;
  line-height: 1.55;
  color: var(--dsw-alias-label-secondary);
  overflow-wrap: anywhere;
}
.lhi-modeExampleLabel { flex: none; font-weight: 600; color: var(--dsw-alias-label-primary); }
.lhi-modeExampleText { min-width: 0; }
.lhi-resultZip {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background:
    linear-gradient(155deg,
      color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, var(--dsw-alias-bg-layer-2)),
      var(--dsw-alias-bg-layer-2) 140px);
}
.lhi-resultZipHead {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}
.lhi-resultZipInfo { flex: 1 1 260px; min-width: 0; }
.lhi-resultZipLabel {
  font-size: 11.5px;
  line-height: 18px;
  font-weight: 600;
  letter-spacing: .04em;
  color: var(--dsw-alias-label-secondary);
}
.lhi-resultZipFile {
  margin-top: 2px;
  font-size: 16px;
  line-height: 24px;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.lhi-resultZipMeta {
  margin-top: 3px;
  font-size: 12.5px;
  line-height: 19px;
  color: var(--dsw-alias-label-secondary);
}
.lhi-resultDownload { flex: none; text-decoration: none; }
.lhi-resultFileInfo {
  display: flex;
  flex-direction: column;
  min-width: 0;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 65%, transparent);
  overflow: hidden;
}
.lhi-fileField {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  padding: 10px 12px;
}
.lhi-fileField + .lhi-fileField { border-top: 1px solid var(--dsw-alias-border-l1); }
.lhi-fileFieldHead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px 10px;
  min-width: 0;
}
.lhi-fileFieldLabel {
  font-size: 12px;
  line-height: 18px;
  font-weight: 600;
  letter-spacing: .02em;
  color: var(--dsw-alias-label-secondary);
}
.lhi-fileFieldValue {
  display: block;
  min-width: 0;
  margin: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  line-height: 1.65;
  font-weight: 400;
  color: var(--dsw-alias-label-primary);
  overflow-wrap: anywhere;
}
.lhi-resultShaText { word-break: break-all; }
.lhi-copyBtn {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 26px;
  padding: 0 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 11.5px;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 160ms var(--lhi-ease), color 160ms var(--lhi-ease), background-color 160ms var(--lhi-ease);
}
.lhi-copyBtn:hover {
  border-color: var(--dsw-alias-brand-primary);
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.lhi-copyBtn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.lhi-copyBtn--ok { border-color: var(--dsw-alias-state-success-primary); color: var(--dsw-alias-state-success-primary); }
.lhi-copyBtn--bad { border-color: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-state-error-primary); }
.lhi-testCountRow { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
.lhi-testCountInput { flex: 0 0 112px; width: 112px; max-width: 112px; }
.lhi-resultFileDetails { margin-top: 0; padding-top: 12px; }
.lhi-resultFileDetails[open] > .lhi-resultPanelSummary { margin-bottom: 10px; }
.lhi-resultPanel { margin-top: 18px; padding-top: 14px; }
.lhi-resultPanelSummary {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: wrap;
  gap: 8px 12px;
  list-style: none;
  cursor: pointer;
  user-select: none;
}
.lhi-resultPanelSummary::-webkit-details-marker { display: none; }
.lhi-resultPanelSummary::marker { content: ''; }
.lhi-resultPanelTitle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  line-height: 22px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.lhi-resultPanelTitle::before {
  content: '▸';
  display: inline-block;
  flex: none;
  font-size: 12px;
  line-height: 1;
  color: var(--dsw-alias-label-secondary);
  transition: transform 160ms var(--lhi-ease);
}
details[open] > .lhi-resultPanelSummary .lhi-resultPanelTitle::before { transform: rotate(90deg); }
.lhi-resultPanelBadge {
  flex: none;
  padding: 1px 9px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  font-size: 11.5px;
  line-height: 19px;
  font-weight: 600;
  white-space: nowrap;
}
.lhi-resultPanelBadge--ok { color: var(--dsw-alias-state-success-primary); }
.lhi-resultPanelBadge--bad { color: var(--dsw-alias-state-error-primary); }
.lhi-resultPanel[open] > .lhi-resultPanelSummary { margin-bottom: 10px; }
.lhi-resultVerifyList { gap: 0; }
.lhi-resultVerifyRow { padding: 9px 0; border-top: 1px solid var(--dsw-alias-border-l1); gap: 10px; }
.lhi-resultVerifyRow:first-child { padding-top: 2px; border-top: 0; }
.lhi-resultVerifyRow .lhi-verdict--ok { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); }
.lhi-resultVerifyRow .lhi-verdict--bad { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); }
.lhi-resultVerifyBody { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.lhi-resultVerifyName { font-size: 12.5px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.lhi-resultVerifyDetail { font-size: 12.5px; line-height: 1.6; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
.lhi-resultRaw { max-height: 360px; overflow: auto; padding-right: 4px; }
@media (max-width: 720px) {
  .lhi-resultDownload { width: 100%; }
  .lhi-resultZipHead { align-items: stretch; }
  .lhi-resultZipInfo { flex-basis: 100%; }
}
`

    function apiUrl(path) {
      return new URL(`luogu-hoj-import/${path}`, document.baseURI).href
    }

    async function requestJson(url, init) {
      const options = { ...(init ?? {}) }
      options.credentials = 'same-origin'
      options.cache = 'no-store'
      options.headers = {
        accept: 'application/json',
        ...(options.body !== undefined ? { 'content-type': 'application/json' } : {}),
        ...(options.headers ?? {}),
      }
      let response
      try {
        response = await fetch(url, options)
      } catch (error) {
        throw new Error(error && error.message ? error.message : '无法连接 DSH 本机服务')
      }
      let payload = null
      try { payload = await response.json() } catch { payload = null }
      if (!response.ok) {
        const detail = payload && payload.error && typeof payload.error === 'object' ? payload.error : {}
        const error = new Error(detail.message || `请求失败（HTTP ${response.status}）`)
        error.code = detail.code
        error.field = detail.field
        error.status = response.status
        throw error
      }
      return payload ?? {}
    }

    function isBusy(status) {
      return status === 'starting' || status === 'running'
    }

    function classifyLuogu(raw) {
      const text = String(raw ?? '').trim()
      if (text === '') return { kind: null, issue: 'empty', id: null }
      if (text.length > 500 || /\s/.test(text)) return { kind: null, issue: 'invalid', id: null }
      if (/^\d+$/.test(text)) return { kind: 'training', issue: null, id: text }
      try {
        const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(text) ? text : `https://${text}`
        const url = new URL(candidate)
        if (!/(^|\.)luogu\.com\.cn$/i.test(url.hostname)) return { kind: null, issue: 'invalid', id: null }
        let match = url.pathname.match(/^\/training\/(\d+)(?:\/|$)/)
        if (match) return { kind: 'training', issue: null, id: match[1] }
        match = url.pathname.match(/^\/problem\/([A-Za-z][A-Za-z0-9_]*)(?:\/|$)/)
        if (match) return { kind: 'problem', issue: null, id: match[1] }
        return { kind: null, issue: 'invalid', id: null }
      } catch {
        // fall through to a plain problem-ID check
      }
      if (/^[A-Za-z][A-Za-z0-9_]*$/.test(text) && /\d/.test(text)) {
        return { kind: 'problem', issue: null, id: text }
      }
      return { kind: null, issue: 'invalid', id: null }
    }

    function runProblemType(run) {
      const raw = run && run.request && run.request.problemType !== undefined
        ? run.request.problemType
        : (run && run.input ? run.input.problemType : undefined)
      return raw === 'oi' ? 'oi' : 'acm'
    }

    function runTestCaseCount(run) {
      const raw = run && run.request && run.request.testCaseCount !== undefined
        ? run.request.testCaseCount
        : (run && run.input ? run.input.testCaseCount : undefined)
      const count = typeof raw === 'string' ? Number(raw.trim()) : raw
      return Number.isInteger(count) && count >= 5 && count <= 20 ? count : 10
    }

    function runExcludedProblems(run) {
      const manifest = run && run.manifest
      return manifest && Array.isArray(manifest.excludedProblems) ? manifest.excludedProblems : []
    }

    function runExcludedCount(run) {
      return runExcludedProblems(run).length
    }

    function parseHojDuplicatePids(raw) {
      const text = String(raw ?? '')
      const pids = []
      const seen = new Set()
      const add = value => {
        const token = String(value ?? '').trim()
        if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(token) || !/\d/.test(token)) return
        const key = token.toUpperCase()
        if (seen.has(key)) return
        seen.add(key)
        pids.push(key)
      }
      // HOJ displays Luogu-origin problems as LUOGU-<pid>, for example LUOGU-P2141.
      for (const match of text.matchAll(/LUOGU[-_ ]*([A-Za-z][A-Za-z0-9_]*)/gi)) add(match[1])
      // Also allow pasting just the bracketed PID list without the LUOGU- prefix.
      if (pids.length === 0) {
        for (const match of text.matchAll(/\b([A-Za-z][A-Za-z0-9_]*\d[A-Za-z0-9_]*)\b/g)) add(match[1])
      }
      return pids
    }

    function matchHojDuplicatePids(raw, problems) {
      const wanted = new Set(parseHojDuplicatePids(raw))
      if (wanted.size === 0) return []
      const matched = []
      const seen = new Set()
      for (const problem of Array.isArray(problems) ? problems : []) {
        const pid = problem && typeof problem.pid === 'string' ? problem.pid : ''
        if (pid === '') continue
        const key = pid.trim().toUpperCase()
        if (!wanted.has(key) || seen.has(key)) continue
        seen.add(key)
        matched.push(pid)
      }
      return matched
    }

    function teamLooksValid(raw) {
      const text = String(raw ?? '').trim()
      if (text === '') return false
      if (/^\d+$/.test(text)) return Number(text) > 0
      try {
        const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(text) ? text : `http://${text}`
        const url = new URL(candidate)
        if (url.protocol !== 'http:' && url.protocol !== 'https:') return false
        return /^\/group\/\d+(?:\/|$)/.test(url.pathname)
      } catch {
        return false
      }
    }

    function timeText(at, t, now = Date.now()) {
      const diff = Math.max(0, now - Number(at || 0))
      if (!Number.isFinite(diff) || diff < 60_000) return t('time.justNow')
      if (diff < 3_600_000) return t('time.minutes', { count: Math.floor(diff / 60_000) })
      if (diff < 86_400_000) return t('time.hours', { count: Math.floor(diff / 3_600_000) })
      if (diff < 7 * 86_400_000) return t('time.days', { count: Math.floor(diff / 86_400_000) })
      try { return new Date(at).toLocaleDateString() } catch { return '' }
    }

    function dateText(at) {
      try { return new Date(at).toLocaleString() } catch { return '' }
    }

    function clockText(at) {
      try {
        return new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      } catch {
        return ''
      }
    }

    function contestLink(run) {
      const contest = run?.result?.contest
      if (!contest) return null
      if (typeof contest.url === 'string' && contest.url !== '') return contest.url
      if (contest.cid !== null && contest.cid !== undefined && run?.request?.team?.url) {
        try {
          const teamUrl = new URL(run.request.team.url)
          return `${teamUrl.origin}/group/${run.request.team.gid}/contest/${contest.cid}`
        } catch {
          return null
        }
      }
      return null
    }

    function Spinner() {
      return h('span', { className: 'lhi-spinner', 'aria-hidden': true })
    }

    function StatusPill({ status, t }) {
      const safe = typeof status === 'string' && status !== '' ? status : 'starting'
      return h('span', { className: `lhi-pill lhi-pill--${safe}` },
        h('span', { className: 'lhi-pillDot', 'aria-hidden': true }),
        t(`status.${safe}`),
      )
    }

    function ImportForm(props) {
      const { t, luogu, mode, problemType, testCaseCount, fieldErrors, submitting,
        onLuoguChange, onModeChange, onProblemTypeChange, onTestCaseCountChange, onSubmit } = props
      return h('section', { className: 'lhi-card' },
        h('div', { className: 'lhi-cardHead' },
          h('div', null,
            h('h2', { className: 'lhi-cardTitle' }, t('form.title')),
          ),
        ),
        h('form', { onSubmit, noValidate: true },
          h('div', { className: 'lhi-field' },
            h('span', { className: 'lhi-label', id: 'lhi-mode-label' }, t('form.modeLabel')),
            h('div', {
              className: 'lhi-modeSwitch', role: 'group', 'aria-labelledby': 'lhi-mode-label',
              'aria-describedby': 'lhi-mode-example',
            },
              [['training', 'form.modeTraining'], ['problem', 'form.modeProblem']].map(([value, label]) =>
                h('button', {
                  key: value, type: 'button', className: 'lhi-modeBtn',
                  'aria-pressed': mode === value,
                  onClick: () => onModeChange(value),
                }, t(label)),
              ),
            ),
            h('p', { className: 'lhi-modeExample', id: 'lhi-mode-example' },
              h('span', { className: 'lhi-modeExampleLabel' }, t('form.exampleLabel')),
              h('span', { className: 'lhi-modeExampleText' }, t(`form.example.${mode}`)),
            ),
          ),
          h('div', { className: 'lhi-field' },
            h('span', { className: 'lhi-label', id: 'lhi-problem-type-label' }, t('form.problemTypeLabel')),
            h('div', {
              className: 'lhi-modeSwitch', role: 'group', 'aria-labelledby': 'lhi-problem-type-label',
            },
              [['acm', 'form.typeAcm'], ['oi', 'form.typeOi']].map(([value, label]) =>
                h('button', {
                  key: value, type: 'button', className: 'lhi-modeBtn',
                  'aria-pressed': problemType === value,
                  onClick: () => onProblemTypeChange(value),
                }, t(label)),
              ),
            ),
          ),
          h('div', { className: 'lhi-field' },
            h('label', { className: 'lhi-label', htmlFor: 'lhi-test-case-count' }, t('form.testCaseCountLabel')),
            h('div', { className: 'lhi-testCountRow' },
              h('input', {
                id: 'lhi-test-case-count', className: 'lhi-input lhi-testCountInput', type: 'number',
                min: 5, max: 20, step: 1, inputMode: 'numeric', value: testCaseCount,
                'aria-invalid': fieldErrors.testCaseCount ? 'true' : undefined,
                'aria-describedby': fieldErrors.testCaseCount
                  ? 'lhi-test-case-count-error'
                  : 'lhi-test-case-count-help',
                onChange: event => onTestCaseCountChange(event.target.value),
              }),
              h('span', { id: 'lhi-test-case-count-help', className: 'lhi-help' }, t('form.testCaseCountHelp')),
            ),
            fieldErrors.testCaseCount
              ? h('p', { id: 'lhi-test-case-count-error', className: 'lhi-fieldError', role: 'alert' },
                  fieldErrors.testCaseCount)
              : null,
          ),
          h('div', { className: 'lhi-field' },
            h('label', { className: 'lhi-label', htmlFor: 'lhi-luogu-input' },
              t(`form.luoguLabel.${mode}`)),
            h('textarea', {
              id: 'lhi-luogu-input', className: 'lhi-input', rows: 3, value: luogu,
              autoComplete: 'off', spellCheck: false,
              'aria-invalid': fieldErrors.luogu ? 'true' : undefined,
              'aria-describedby': fieldErrors.luogu ? 'lhi-luogu-error' : undefined,
              onChange: event => onLuoguChange(event.target.value),
            }),
            fieldErrors.luogu
              ? h('p', { id: 'lhi-luogu-error', className: 'lhi-fieldError', role: 'alert' }, fieldErrors.luogu)
              : null,
          ),
          h('div', { className: 'lhi-formActions' },
            h('button', { type: 'submit', className: 'lhi-btn lhi-btn--primary', disabled: submitting },
              submitting ? h(React.Fragment, null, h(Spinner), t('form.submitting')) : t('form.submit'),
            ),
          ),
        ),
      )
    }

    function ManifestCard({
      run, t, onOpenSession, selectionEnabled = false, excludePids = [],
      onToggleProblem, onRegenerate, regenerating = false, regenerateError = null,
      hojErrorText = '', onHojErrorChange, onClearSelection,
    }) {
      const manifest = run.manifest
      if (!manifest) return null
      const problemCount = manifest.problemCount ?? (manifest.problems ? manifest.problems.length : 0)
      const countLabel = manifest.kind === 'training'
        ? t('run.manifestCount.training', { count: problemCount })
        : manifest.kind === 'batch'
          ? t('run.manifestCount.batch', {
              count: problemCount,
              sources: Array.isArray(manifest.sources) ? manifest.sources.length : 0,
            })
          : t('run.manifestCount.problem')
      const problems = Array.isArray(manifest.problems) ? manifest.problems : []
      const excludedProblems = runExcludedProblems(run)
      const excludedCount = excludedProblems.length
      const selectedPids = Array.isArray(excludePids) ? excludePids : []
      const selectedSet = new Set(selectedPids)
      const allSelected = problems.length > 0 && problems.every(problem => selectedSet.has(problem.pid))
      const parsedHojPids = parseHojDuplicatePids(hojErrorText)
      let pasteStatus = null
      let pasteStatusIsError = false
      if (hojErrorText.trim() !== '') {
        if (parsedHojPids.length === 0) {
          pasteStatus = t('run.exclude.pasteEmpty')
          pasteStatusIsError = true
        } else {
          const matchedPids = matchHojDuplicatePids(hojErrorText, problems)
          if (matchedPids.length === 0) {
            pasteStatus = t('run.exclude.pasteNoMatch', { parsed: parsedHojPids.length })
            pasteStatusIsError = true
          } else {
            const selectedMatched = matchedPids.filter(pid => selectedSet.has(pid)).length
            const extra = parsedHojPids.length - matchedPids.length
            pasteStatus = t('run.exclude.pasteMatched', {
              parsed: parsedHojPids.length,
              matched: matchedPids.length,
              selected: selectedMatched,
            })
            if (extra > 0) pasteStatus += ` ${t('run.exclude.pasteExtra', { count: extra })}`
          }
        }
      }
      return h('section', { className: 'lhi-card' },
        h('div', { className: 'lhi-cardHead lhi-runHead' },
          h('div', { className: 'lhi-runHeadMain' },
            h('div', { className: 'lhi-eyebrow' }, t('run.manifestTitle')),
            h('h2', { className: 'lhi-runTitle' }, run.title || manifest.title),
            h('div', { className: 'lhi-runMeta' },
              h('span', null, t('run.startedAt', { time: dateText(run.createdAt) })),
              h('span', null, t(`run.problemType.${runProblemType(run)}`)),
              h('span', null, t('run.testCaseCount', { count: runTestCaseCount(run) })),
              manifest.sourceUrl
                ? h('a', { className: 'lhi-link', href: manifest.sourceUrl, target: '_blank', rel: 'noreferrer' }, t('run.source'))
                : null,
            ),
          ),
          h('div', { className: 'lhi-runActions' },
            h(StatusPill, { status: run.status, t }),
            run.sessionId
              ? h('button', {
                  type: 'button', className: 'lhi-btn lhi-btn--small',
                  onClick: () => onOpenSession(run.sessionId),
                }, t('run.openSession'))
              : h('span', { className: 'lhi-help' }, t('run.sessionMissing')),
          ),
        ),
        h('div', { className: 'lhi-cardSub', style: { margin: '2px 0 9px' } }, countLabel),
        selectionEnabled
          ? h('div', { className: 'lhi-excludePanel lhi-excludePastePanel' },
              h('p', { className: 'lhi-excludePasteLabel' }, t('run.exclude.pasteLabel')),
              h('textarea', {
                className: 'lhi-input lhi-excludePaste',
                rows: 2,
                value: hojErrorText,
                disabled: regenerating,
                placeholder: t('run.exclude.pastePlaceholder'),
                'aria-label': t('run.exclude.pasteLabel'),
                spellCheck: false,
                onChange: event => {
                  if (typeof onHojErrorChange === 'function') onHojErrorChange(event.target.value)
                },
              }),
              pasteStatus !== null
                ? h('p', {
                    className: `lhi-excludePasteStatus${pasteStatusIsError ? ' lhi-excludePasteStatus--error' : ''}`,
                    role: 'status',
                  }, pasteStatus)
                : null,
            )
          : null,
        problems.length > 0
          ? h('div', { className: 'lhi-tableWrap' },
              h('table', { className: 'lhi-table', 'aria-label': t('run.manifestTitle') },
                h('thead', null,
                  h('tr', null,
                    selectionEnabled
                      ? h('th', { scope: 'col', className: 'lhi-excludeCol' }, h('span', { className: 'lhi-srOnly' }, t('run.exclude.col')))
                      : null,
                    h('th', { scope: 'col', className: 'lhi-num' }, t('run.table.index')),
                    h('th', { scope: 'col' }, t('run.table.pid')),
                    h('th', { scope: 'col' }, t('run.table.name')),
                    h('th', { scope: 'col' }, t('run.table.difficulty')),
                  ),
                ),
                h('tbody', null,
                  problems.map((problem, index) => h('tr', { key: `${problem.pid}-${index}` },
                    selectionEnabled
                      ? h('td', { className: 'lhi-excludeCol' },
                          h('input', {
                            type: 'checkbox', className: 'lhi-excludeCheck',
                            checked: selectedSet.has(problem.pid),
                            disabled: regenerating,
                            onChange: () => onToggleProblem(problem.pid),
                            'aria-label': t('run.exclude.choose', { pid: problem.pid }),
                          }),
                        )
                      : null,
                    h('td', { className: 'lhi-num' }, String(index + 1)),
                    h('td', { className: 'lhi-nowrap' }, h('span', { className: 'lhi-mono' }, problem.pid)),
                    h('td', null, problem.name || '—'),
                    h('td', { className: 'lhi-nowrap' }, problem.difficultyLabel || String(problem.difficulty ?? '')),
                  )),
                ),
              ),
            )
          : null,
        excludedCount > 0
          ? h('p', { className: 'lhi-excludeApplied' },
              t('run.exclude.applied', {
                count: excludedCount,
                pids: excludedProblems.map(problem => problem.pid).join('、'),
              }),
            )
          : null,
        selectionEnabled
          ? h('div', { className: 'lhi-excludePanel' },
              h('div', { className: 'lhi-excludeActions' },
                h('button', {
                  type: 'button', className: 'lhi-btn lhi-btn--primary',
                  disabled: selectedPids.length === 0 || regenerating || allSelected,
                  onClick: onRegenerate,
                }, regenerating
                  ? h(React.Fragment, null, h(Spinner), t('run.exclude.regenerating'))
                  : t('run.exclude.action')),
                selectedPids.length > 0
                  ? h('button', {
                      type: 'button', className: 'lhi-btn lhi-btn--small',
                      disabled: regenerating,
                      onClick: () => {
                        if (typeof onClearSelection === 'function') onClearSelection()
                      },
                    }, t('run.exclude.clear'))
                  : null,
                h('span', { className: 'lhi-excludeCount' }, t('run.exclude.selected', { count: selectedPids.length })),
              ),
              allSelected
                ? h('p', { className: 'lhi-excludeWarning', role: 'status' }, t('run.exclude.allSelected', { count: problems.length }))
                : null,
            )
          : null,
        regenerateError !== null && regenerateError !== undefined && regenerateError !== ''
          ? h('p', { className: 'lhi-fieldError lhi-excludeError', role: 'alert' }, regenerateError)
          : null,
      )
    }

    function ProgressCard({ run, t }) {
      const active = isBusy(run.status)
      const activities = Array.isArray(run.activities) ? run.activities : []
      const errors = Array.isArray(run.errors) ? run.errors : []
      return h('section', { className: 'lhi-card' },
        h('div', { className: 'lhi-cardHead' },
          h('h2', { className: 'lhi-cardTitle' }, t('run.progress.title')),
          h('span', { className: 'lhi-cardSub' }, t('run.progress.toolCount', { count: run.toolCalls ?? 0 })),
        ),
        active
          ? h('div', {
              className: 'lhi-progress', role: 'progressbar',
              'aria-label': t('run.progress.title'),
              'aria-valuetext': t(`status.${run.status}`),
            }, h('span', { className: 'lhi-progressBar' }))
          : null,
        errors.length > 0
          ? h('div', { className: 'lhi-errors', role: 'group', 'aria-label': t('run.progress.errors') },
              h('p', { className: 'lhi-errorsTitle' }, t('run.progress.errors')),
              h('ul', null, errors.map((error, index) => h('li', { key: `${index}-${error.at ?? ''}` }, error.message))),
            )
          : null,
        h('div', { className: 'lhi-activityHead' }, t('run.progress.activityTitle')),
        activities.length > 0
          ? h('ol', { className: 'lhi-activities' },
              activities.map((activity, index) => h('li', { key: activity.seq ?? index, className: 'lhi-activity' },
                h('span', { className: 'lhi-activityTime' }, activity.at ? clockText(activity.at) : '—'),
                h('span', { className: 'lhi-toolTag', title: activity.name }, activity.name || 'tool'),
                h('span', { className: 'lhi-activityText' }, activity.detail || '—'),
              )),
            )
          : h('p', { className: 'lhi-help' }, active ? t('run.progress.waiting') : t('run.progress.none')),
      )
    }

    function CopyButton({ value, label, copiedLabel, failedLabel }) {
      const [state, setState] = useState('idle')
      const handleCopy = async () => {
        if (typeof value !== 'string' || value === '') return
        try {
          if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
            throw new Error('clipboard-unavailable')
          }
          await navigator.clipboard.writeText(value)
          setState('copied')
        } catch {
          setState('failed')
        }
        setTimeout(() => setState('idle'), 2000)
      }
      return h('button', {
        type: 'button',
        className: `lhi-copyBtn${state === 'copied' ? ' lhi-copyBtn--ok' : state === 'failed' ? ' lhi-copyBtn--bad' : ''}`,
        onClick: handleCopy,
        'aria-label': label,
      }, state === 'copied' ? copiedLabel : state === 'failed' ? failedLabel : label)
    }

    function ResultCard({ run, t }) {
      const result = run.result
      const outcome = result ? result.outcome : null
      const problems = result && Array.isArray(result.problems) ? result.problems : []
      const zipPath = result && typeof result.zipPath === 'string' ? result.zipPath : ''
      const zipSha256 = result && typeof result.zipSha256 === 'string' ? result.zipSha256 : ''
      const problemCount = result && Number.isFinite(result.problemCount)
        ? result.problemCount
        : problems.length
      const testCaseCount = result && Number.isFinite(result.testCaseCount) ? result.testCaseCount : null
      const verification = result && Array.isArray(result.verification) ? result.verification : []
      const verificationPassed = verification.filter(item => item && item.ok === true).length
      const summary = result && typeof result.summary === 'string' ? result.summary.trim() : ''
      const zipFileName = zipPath.split(/[\\/]/).filter(Boolean).pop() || zipPath
      const zipHref = zipPath !== '' ? apiUrl(`zip?run=${encodeURIComponent(run.id)}`) : null
      let hint = null
      if (run.status === 'blocked' || outcome === 'blocked') hint = t('run.result.blockedHint')
      else if (run.status === 'failed' || outcome === 'failed') hint = t('run.result.failedHint')
      else if (!result) hint = t('run.result.noStructured')

      return h('section', { className: 'lhi-card lhi-resultCard' },
        h('h2', { className: 'lhi-cardTitle' }, t('run.result.title')),
        hint !== null
          ? h('p', { className: `lhi-hint${(run.status === 'failed' || outcome === 'failed') ? ' lhi-hint--error' : ''}` }, hint)
          : null,
        outcome !== 'success' && Array.isArray(run.errors) && run.errors.length > 0
          ? h('div', { className: 'lhi-errors', role: 'group', 'aria-label': t('run.progress.errors') },
              h('p', { className: 'lhi-errorsTitle' }, t('run.progress.errors')),
              h('ul', null, run.errors.map((error, index) => h('li', { key: `${index}-${error.at ?? ''}` }, error.message))),
            )
          : null,
        result !== null
          ? h(React.Fragment, null,
              zipPath !== ''
                ? h('div', { className: 'lhi-resultZip' },
                    h('div', { className: 'lhi-resultZipHead' },
                      h('div', { className: 'lhi-resultZipInfo' },
                        h('div', { className: 'lhi-resultZipLabel' }, t('run.result.zip')),
                        h('div', { className: 'lhi-resultZipFile', title: zipPath }, zipFileName),
                        h('div', { className: 'lhi-resultZipMeta' },
                          t('run.result.zipCounts', { problems: problemCount, cases: testCaseCount ?? '—' })),
                      ),
                      zipHref !== null
                        ? h('a', {
                            className: 'lhi-btn lhi-btn--primary lhi-btn--small lhi-resultDownload',
                            href: zipHref, download: '',
                          }, t('run.result.downloadZip'))
                        : null,
                    ),
                    h('details', { className: 'lhi-details lhi-resultFileDetails' },
                      h('summary', { className: 'lhi-resultPanelSummary' },
                        h('span', { className: 'lhi-resultPanelTitle' }, t('run.result.showFileInfo')),
                      ),
                      h('div', { className: 'lhi-resultFileInfo' },
                        h('div', { className: 'lhi-fileField lhi-resultPath' },
                          h('div', { className: 'lhi-fileFieldHead' },
                            h('span', { className: 'lhi-fileFieldLabel' }, t('run.result.pathLabel')),
                            h(CopyButton, {
                              value: zipPath, label: t('run.result.copyPath'),
                              copiedLabel: t('run.result.copied'), failedLabel: t('run.result.copyFailed'),
                            }),
                          ),
                          h('code', { className: 'lhi-fileFieldValue lhi-resultPathText' }, zipPath),
                        ),
                        zipSha256 !== ''
                          ? h('div', { className: 'lhi-fileField lhi-resultSha' },
                              h('div', { className: 'lhi-fileFieldHead' },
                                h('span', { className: 'lhi-fileFieldLabel' }, t('run.result.shaLabel')),
                                h(CopyButton, {
                                  value: zipSha256, label: t('run.result.copySha'),
                                  copiedLabel: t('run.result.copied'), failedLabel: t('run.result.copyFailed'),
                                }),
                              ),
                              h('code', { className: 'lhi-fileFieldValue lhi-resultShaText' }, zipSha256),
                            )
                          : null,
                      ),
                    ),
                  )
                : h('p', { className: 'lhi-help' }, t('run.result.zipMissing')),
              verification.length > 0
                ? h('details', { className: 'lhi-details lhi-resultPanel' },
                    h('summary', { className: 'lhi-resultPanelSummary' },
                      h('span', { className: 'lhi-resultPanelTitle' }, t('run.result.verification')),
                      h('span', {
                        className: `lhi-resultPanelBadge${verificationPassed === verification.length ? ' lhi-resultPanelBadge--ok' : ' lhi-resultPanelBadge--bad'}`,
                      }, t('run.result.verificationSummary', { passed: verificationPassed, total: verification.length })),
                    ),
                    h('ul', { className: 'lhi-verification lhi-resultVerifyList' },
                      verification.map((item, index) => {
                        const ok = Boolean(item && item.ok === true)
                        return h('li', {
                          key: `${index}-${item && item.name ? item.name : 'check'}`,
                          className: 'lhi-verifyRow lhi-resultVerifyRow',
                        },
                          h('span', { className: `lhi-verdict ${ok ? 'lhi-verdict--ok' : 'lhi-verdict--bad'}` },
                            ok ? t('run.result.passed') : t('run.result.failed')),
                          h('span', { className: 'lhi-resultVerifyBody' },
                            h('strong', { className: 'lhi-resultVerifyName' }, item && item.name ? item.name : '—'),
                            item && item.detail
                              ? h('span', { className: 'lhi-resultVerifyDetail' }, item.detail)
                              : null,
                          ),
                        )
                      }),
                    ),
                  )
                : null,
              summary !== ''
                ? h('details', { className: 'lhi-details lhi-resultPanel' },
                    h('summary', { className: 'lhi-resultPanelSummary' },
                      h('span', { className: 'lhi-resultPanelTitle' }, t('run.result.summary')),
                    ),
                    h('p', { className: 'lhi-rawText lhi-resultRaw' }, summary),
                  )
                : null,
            )
          : null,
      )
    }

    function RunDetail({
      run, t, onOpenSession, selectionEnabled = false, excludePids = [],
      onToggleProblem, onRegenerate, regenerating = false, regenerateError = null,
      hojErrorText = '', onHojErrorChange, onClearSelection,
    }) {
      const active = isBusy(run.status)
      return h(React.Fragment, null,
        h(ManifestCard, {
          run, t, onOpenSession, selectionEnabled, excludePids,
          onToggleProblem, onRegenerate, regenerating, regenerateError,
          hojErrorText, onHojErrorChange, onClearSelection,
        }),
        active
          ? h('section', {
              className: 'lhi-card lhi-generating',
              role: 'status',
              'aria-label': t('run.generating'),
            }, h('svg', {
                className: 'lhi-edgeChase', viewBox: '0 0 80 80', width: 86, height: 86,
                'aria-hidden': true, focusable: 'false',
              },
                h('rect', { className: 'lhi-edgeTrack', x: 6, y: 6, width: 68, height: 68, rx: 20 }),
                h('rect', { className: 'lhi-edgeHead', x: 6, y: 6, width: 68, height: 68, rx: 20, pathLength: 100 }),
              ))
          : h(ResultCard, { run, t }),
      )
    }

    function DetailDrawer({ run, t, onClose, onOpenSession, onRegenerate }) {
      const [excludePids, setExcludePids] = useState([])
      const [regenerating, setRegenerating] = useState(false)
      const [regenerateError, setRegenerateError] = useState(null)
      const [hojErrorText, setHojErrorText] = useState('')
      const problems = run.manifest && Array.isArray(run.manifest.problems) ? run.manifest.problems : []
      const selectionEnabled = !isBusy(run.status) && problems.length > 0 && typeof onRegenerate === 'function'
      const toggleProblem = (pid) => {
        setRegenerateError(null)
        setExcludePids(previous => (
          previous.includes(pid) ? previous.filter(item => item !== pid) : [...previous, pid]
        ))
      }
      const handleHojErrorChange = (value) => {
        setRegenerateError(null)
        setHojErrorText(value)
        const matchedPids = matchHojDuplicatePids(value, problems)
        if (matchedPids.length === 0) return
        setExcludePids(previous => {
          const next = new Set(previous)
          for (const pid of matchedPids) next.add(pid)
          return [...next]
        })
      }
      const clearSelection = () => {
        setRegenerateError(null)
        setHojErrorText('')
        setExcludePids([])
      }
      const handleRegenerate = async () => {
        if (regenerating || !selectionEnabled || excludePids.length === 0) return
        if (problems.length > 0 && problems.every(problem => excludePids.includes(problem.pid))) return
        setRegenerating(true)
        setRegenerateError(null)
        try {
          await onRegenerate(run.id, excludePids)
        } catch (error) {
          setRegenerateError(error && error.message ? error.message : String(error))
        } finally {
          setRegenerating(false)
        }
      }
      return h('div', { className: 'lhi-drawerLayer' },
        h('div', { className: 'lhi-drawerScrim', onClick: onClose, 'aria-hidden': true }),
        h('aside', {
          className: 'lhi-drawer', role: 'dialog', 'aria-modal': 'true',
          'aria-label': t('run.drawerLabel'),
        },
          h('div', { className: 'lhi-drawerBar' },
            h('h2', { className: 'lhi-drawerTitle' }, t('run.drawerTitle')),
            h('button', {
              type: 'button', className: 'lhi-btn lhi-btn--small lhi-drawerClose',
              onClick: onClose, autoFocus: true,
            }, t('run.close')),
          ),
          h('div', { className: 'lhi-drawerBody' },
            h(RunDetail, {
              run, t, onOpenSession, selectionEnabled, excludePids,
              onToggleProblem: toggleProblem, onRegenerate: handleRegenerate,
              regenerating, regenerateError, hojErrorText, onHojErrorChange: handleHojErrorChange,
              onClearSelection: clearSelection,
            }),
          ),
        ),
      )
    }

    function History({ t, runs, selectedId, onSelect, loading }) {
      return h('aside', { className: 'lhi-side' },
        h('section', { className: 'lhi-card' },
          h('div', { className: 'lhi-cardHead' },
            h('h2', { className: 'lhi-cardTitle' }, t('history.title')),
            h('span', { className: 'lhi-cardSub' }, t('history.count', { count: runs.length })),
          ),
          loading
            ? h('p', { className: 'lhi-historyEmpty' }, t('history.loading'))
            : runs.length === 0
              ? h('p', { className: 'lhi-historyEmpty' }, t('history.empty'))
              : h('div', { className: 'lhi-historyList' },
                  runs.map((run, index) => {
                    const title = run.title || t('history.untitled')
                    const kind = run.request && run.request.kind === 'problem'
                      ? 'problem'
                      : (run.request && run.request.kind === 'batch' ? 'batch' : 'training')
                    return h('button', {
                      key: run.id, type: 'button', className: 'lhi-historyItem',
                      'aria-pressed': selectedId === run.id,
                      title: t('history.select', { title }),
                      onClick: () => onSelect(run.id),
                    },
                      h('span', { className: 'lhi-historyNo', 'aria-hidden': true },
                        String(index + 1).padStart(2, '0')),
                      h('span', { className: 'lhi-historyBody' },
                        h('span', { className: 'lhi-historyTitle' }, title),
                        h('span', { className: 'lhi-historyMeta' },
                          h(StatusPill, { status: run.status, t }),
                          h('span', null, t(`history.kind.${kind}`)),
                          h('span', null, t(`history.problemType.${runProblemType(run)}`)),
                          runExcludedCount(run) > 0
                            ? h('span', null, t('history.excluded', { count: runExcludedCount(run) }))
                            : null,
                          h('span', null, timeText(run.createdAt, t)),
                        ),
                      ),
                    )
                  }),
                ),
        ),
      )
    }

    function Page(props) {
      const t = props.t
      const openSession = props.openSession
      const [runs, setRuns] = useState([])
      const [selectedId, setSelectedId] = useState(null)
      const [loading, setLoading] = useState(true)
      const [refreshing, setRefreshing] = useState(false)
      const [loadError, setLoadError] = useState(null)
      const [luogu, setLuogu] = useState('')
      const [mode, setMode] = useState('training')
      const [problemType, setProblemType] = useState('acm')
      const [testCaseCount, setTestCaseCount] = useState('10')
      const [fieldErrors, setFieldErrors] = useState({ luogu: null, testCaseCount: null })
      const [submitError, setSubmitError] = useState(null)
      const [submitting, setSubmitting] = useState(false)

      const applyState = useCallback((data) => {
        const list = data && Array.isArray(data.runs) ? data.runs : []
        setRuns(list)
        setSelectedId(previous => {
          if (previous !== null && list.some(run => run.id === previous)) return previous
          return null
        })
        setLoadError(null)
      }, [])

      useEffect(() => {
        let cancelled = false
        ;(async () => {
          try {
            const data = await requestJson(apiUrl('state?refresh=1'))
            if (!cancelled) applyState(data)
          } catch (error) {
            if (!cancelled) setLoadError(error.message || String(error))
          } finally {
            if (!cancelled) setLoading(false)
          }
        })()
        return () => { cancelled = true }
      }, [applyState])

      const busy = runs.some(run => isBusy(run.status))
      useEffect(() => {
        if (!busy) return undefined
        let cancelled = false
        let timer = null
        const tick = async () => {
          if (cancelled) return
          try {
            const data = await requestJson(apiUrl('state'))
            if (!cancelled) applyState(data)
          } catch (error) {
            if (!cancelled) setLoadError(error.message || String(error))
          }
          if (!cancelled) timer = setTimeout(tick, 2500)
        }
        timer = setTimeout(tick, 2500)
        return () => {
          cancelled = true
          if (timer !== null) clearTimeout(timer)
        }
      }, [busy, applyState])

      const handleRefresh = async () => {
        setRefreshing(true)
        try {
          const data = await requestJson(apiUrl('state?refresh=1'))
          applyState(data)
        } catch (error) {
          setLoadError(error.message || String(error))
        } finally {
          setRefreshing(false)
        }
      }

      const selected = useMemo(
        () => runs.find(run => run.id === selectedId) ?? null,
        [runs, selectedId],
      )

      useEffect(() => {
        if (selectedId === null) return undefined
        const handleKeyDown = (event) => {
          if (event.key === 'Escape') setSelectedId(null)
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
      }, [selectedId])

      const handleLuoguChange = (value) => {
        setLuogu(value)
        setSubmitError(null)
        if (fieldErrors.luogu !== null) setFieldErrors(previous => ({ ...previous, luogu: null }))
      }
      const handleModeChange = (value) => {
        setMode(value === 'problem' ? 'problem' : 'training')
        setSubmitError(null)
        if (fieldErrors.luogu !== null) setFieldErrors(previous => ({ ...previous, luogu: null }))
      }
      const handleProblemTypeChange = (value) => {
        setProblemType(value === 'oi' ? 'oi' : 'acm')
        setSubmitError(null)
      }
      const handleTestCaseCountChange = (value) => {
        setTestCaseCount(value)
        setSubmitError(null)
        if (fieldErrors.testCaseCount !== null) {
          setFieldErrors(previous => ({ ...previous, testCaseCount: null }))
        }
      }

      const handleSubmit = async (event) => {
        event.preventDefault()
        if (submitting) return
        const errors = { luogu: null, testCaseCount: null }
        if (luogu.trim() === '') errors.luogu = t('form.errorLuoguRequired')
        const trimmedCount = testCaseCount.trim()
        if (!/^\d+$/.test(trimmedCount) || Number(trimmedCount) < 5 || Number(trimmedCount) > 20) {
          errors.testCaseCount = t('form.errorTestCaseCount')
        }
        setFieldErrors(errors)
        if (errors.luogu !== null || errors.testCaseCount !== null) return
        setSubmitting(true)
        setSubmitError(null)
        try {
          const data = await requestJson(apiUrl('runs'), {
            method: 'POST',
            body: JSON.stringify({
              mode,
              problemType,
              testCaseCount: Number(trimmedCount),
              input: luogu.trim(),
            }),
          })
          const run = data && data.run ? data.run : null
          if (!run || typeof run.id !== 'string') throw new Error('服务没有返回运行记录。')
          setRuns(previous => [run, ...previous.filter(item => item.id !== run.id)])
          setSelectedId(null)
          setFieldErrors({ luogu: null, testCaseCount: null })
          setLoadError(null)
        } catch (error) {
          if (error && (error.field === 'luogu' || error.field === 'testCaseCount')) {
            setFieldErrors(previous => ({ ...previous, [error.field]: error.message }))
          } else {
            setSubmitError(error.message || String(error))
          }
        } finally {
          setSubmitting(false)
        }
      }

      const handleOpenSession = (sessionId) => {
        try {
          if (typeof openSession === 'function') openSession(sessionId)
        } catch (error) {
          setLoadError(error.message || String(error))
        }
      }

      const handleRegenerate = async (sourceRunId, excludePids) => {
        const data = await requestJson(apiUrl('runs'), {
          method: 'POST',
          body: JSON.stringify({ sourceRunId, excludePids }),
        })
        const run = data && data.run ? data.run : null
        if (!run || typeof run.id !== 'string') throw new Error('服务没有返回运行记录。')
        setRuns(previous => [run, ...previous.filter(item => item.id !== run.id)])
        setSelectedId(run.id)
        setLoadError(null)
        return run
      }

      return h('div', { className: 'lhi-page' },
        h('style', null, CSS_TEXT),
        h('div', { className: 'lhi-scroll' },
          h('div', { className: 'lhi-content' },
            h('header', { className: 'lhi-heading' },
              h('div', { className: 'lhi-headingMain' },
                h('h1', { className: 'lhi-title' }, t('page.title')),
              ),
              h('button', {
                type: 'button', className: 'lhi-btn', onClick: handleRefresh,
                disabled: refreshing || loading,
              }, refreshing ? h(React.Fragment, null, h(Spinner), t('page.refreshing')) : t('page.refresh')),
            ),
            loadError !== null
              ? h('div', { className: 'lhi-banner lhi-banner--error', role: 'alert' }, t('page.loadError', { message: loadError }))
              : null,
            submitError !== null
              ? h('div', { className: 'lhi-banner lhi-banner--error', role: 'alert' }, submitError)
              : null,
            h('div', { className: 'lhi-layout' },
              h('div', { className: 'lhi-main' },
                h(ImportForm, {
                  t, luogu, mode, problemType, testCaseCount, fieldErrors, submitting,
                  onLuoguChange: handleLuoguChange, onModeChange: handleModeChange,
                  onProblemTypeChange: handleProblemTypeChange,
                  onTestCaseCountChange: handleTestCaseCountChange,
                  onSubmit: handleSubmit,
                }),
              ),
              h(History, {
                t, runs, loading,
                selectedId: selected !== null ? selected.id : null,
                onSelect: id => setSelectedId(current => (current === id ? null : id)),
              }),
            ),
          ),
        ),
        selected !== null
          ? h(DetailDrawer, {
              key: selected.id,
              run: selected, t, onOpenSession: handleOpenSession,
              onRegenerate: handleRegenerate,
              onClose: () => setSelectedId(null),
            })
          : null,
      )
    }

    function SidebarIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 18
      return h('svg', {
        width: size, height: size, viewBox: '0 0 20 20',
        fill: 'none', stroke: 'currentColor', strokeWidth: 1.45,
        strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true, focusable: 'false', style: { display: 'block' },
      },
        h('rect', { x: 2.4, y: 3.3, width: 7.8, height: 13.4, rx: 1.9 }),
        h('path', { d: 'M4.8 6.9h3.1M4.8 9.7h2.1M4.8 12.5h3.1' }),
        h('path', { d: 'M11.9 10h5.6' }),
        h('path', { d: 'M15.1 7.5 17.7 10l-2.6 2.5' }),
      )
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'luogu-hoj-import: dictionaries')
      const t = ctx.locale.bind(NS)

      ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: PANEL_ID,
        locale: NS,
        inject: () => ({
          openSession: (sessionId) => {
            const uiWorkspace = typeof ctx.get === 'function' ? ctx.get('uiWorkspace') : ctx.uiWorkspace
            if (uiWorkspace && typeof uiWorkspace.openSession === 'function') {
              uiWorkspace.openSession(sessionId)
            }
          },
        }),
      }, Page))

      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 15,
        locale: NS,
        label: () => t('nav.title'),
      }, SidebarIcon))
    }

    return {
      inject: ['slots', 'locale'], apply,
      helpers: { parseHojDuplicatePids, matchHojDuplicatePids, runTestCaseCount },
    }
  },
})
