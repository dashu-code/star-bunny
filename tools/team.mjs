// Node 24+，无 npm 依赖。只向固定协作台追加公开评论，不运行收到的文本。
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { active, overlaps, replay, validBase, validSha } from './team-state.mjs';

const repo = 'repos/dashu-code/star-bunny';
const board = `${repo}/issues/7`;
const marker = '<!-- bunny-event-v1 ';
const accounts = new Map([[191487565, 'lead'], [370313443, 'dev']]);
const labels = {ready:'待领', working:'开发中', blocked:'待答复', review:'待验收', done:'已验收', cancelled:'已取消'};
// 联通测试是唯一没有代码范围的任务，不依赖游戏开发分支是否已更新。
const isHandshake = t => t?.key === 'link-check' && t.paths.join() === 'coord/link-check';
const help = `星际兔兔快递 · https://github.com/dashu-code/star-bunny/issues/7
  node tools/team.mjs status [任务键]                 查状态或完整记录
  node tools/team.mjs connect [--send]              开发端首次只读联通测试
  node tools/team.mjs new 键 基线 路径1,路径2 "说明与验收" [--send]
  node tools/team.mjs take [键] [--send]             开发端领取一个待办
  node tools/team.mjs 动作 键 上次回执ID "说明" [--send]
    开发端 progress / ask / submit；维护端 answer / revise / accept / cancel
  node tools/team.mjs wait [上次游标] [--send]       前台最多等 5 分钟；开发端加 --send 才会自动领取
未加 --send 时只读或预演。--send 追加公开评论，不会执行代码或合并 PR。`;

function github(path, {pages=false, body}={}) {
  const args = ['api', '--hostname', 'github.com', path];
  if (pages) args.push('--paginate', '--slurp');
  if (body) args.push('--method', 'POST', '--input', '-');
  try {
    const raw = execFileSync('gh', args, {encoding:'utf8', windowsHide:true, timeout:30000,
      maxBuffer:32*1024*1024, stdio:'pipe', input:body ? JSON.stringify({body}) : undefined});
    const data = JSON.parse(raw);
    return pages ? data.flat() : data;
  } catch (err) {
    if (err.code === 'ENOENT') throw Error('需要安装 GitHub CLI（gh），并使用自己的账号登录。');
    throw Error(`GitHub 请求未确认：${path.split('?')[0]}。检查网络和 gh 登录。` +
      (body ? '写入可能已成功，请先 status 核对，禁止盲目重发。' : ''));
  }
}

export function formatEvent(e) {
  const {action, key, prev, base, sha, paths, text} = e;
  const header = JSON.stringify({action, key, prev, base, sha, paths});
  const details = action === 'new' ? `\n\n基线：\`${base}\` @ \`${sha}\`　范围：${paths.map(p=>`\`${p}\``).join('、')}` : '';
  return `${marker}${header} -->\n**${key} · ${action}**${details}\n\n${text}`;
}

export function parseComment(c) {
  const actor = accounts.get(c.user?.id);
  const body = c.body?.replaceAll('\r\n','\n');
  if (!actor || !body?.startsWith(marker)) return null;
  try {
    if (c.created_at !== c.updated_at) throw Error();
    const meta = JSON.parse(body.split('\n')[0].slice(marker.length,-4));
    const text = body.split('\n\n').slice(meta.action === 'new' ? 2 : 1).join('\n\n');
    const event = {...meta, actor, id:c.id, text};
    if (formatEvent(event) !== body) throw Error();
    return event;
  } catch { throw Error(`回执 ${c.id} 被编辑或格式损坏，请人工核查，暂停写入。`); }
}

export function load(api) {
  const issue = api(board);
  if (issue.id !== 7081931564 || accounts.get(issue.user?.id) !== 'lead' || issue.pull_request ||
      issue.state !== 'open' || issue.locked || !issue.body?.startsWith('<!-- star-bunny-team-v1 -->')) {
    throw Error('协作台已关闭、锁定或身份不匹配。');
  }
  const comments = api(`${board}/comments?per_page=100`, {pages:true});
  if (comments.length !== issue.comments) throw Error('读取时评论数量发生变化，请刷新，不要重复发送。');
  const events = comments.map(parseComment).filter(Boolean).sort((a,b)=>a.id-b.id);
  const state = replay(events);
  return {...state, events, cursor:events.at(-1)?.id ?? 0};
}

function branchSha(api, branch) {
  if (!validBase(branch)) throw Error('基线必须为 main 或维护者的 codex/ 分支');
  const sha = api(`${repo}/branches/${encodeURIComponent(branch)}`).commit.sha;
  if (!validSha(sha)) throw Error('无法确认远端提交号');
  return sha;
}

// 同一条开发线的祖先 PR 不阻塞；未包含的 PR 有重叠就停下，不自动替人做取舍。
export function checkPRs(api, task) {
  const pulls = api(`${repo}/pulls?state=open&per_page=100`, {pages:true});
  for (const pr of pulls) {
    if (pr.head.sha === task.sha) continue;
    if (!Number.isSafeInteger(pr.number) || !validSha(pr.head.sha)) throw Error('PR 信息不完整');
    const files = api(`${repo}/pulls/${pr.number}/files?per_page=100`, {pages:true});
    if (!files.length || files.length >= 3000) throw Error(`请人工核对 PR #${pr.number} 的文件范围`);
    const paths = files.flatMap(f=>[f.filename, f.previous_filename].filter(Boolean));
    const hit = paths.find(p=>overlaps(task.paths, [p]));
    if (!hit) continue;
    const comparison = api(`${repo}/compare/${pr.head.sha}...${task.sha}?per_page=1`);
    if (comparison.merge_base_commit?.sha !== pr.head.sha) throw Error(`与未纳入基线的 PR #${pr.number} 重叠：${hit}，请先协调。`);
  }
}

function describe(t, full=false) {
  console.log(`${t.key}  ${labels[t.status]}  回执 ${t.last}  ${t.base}@${t.sha}  ${t.paths.join(', ')}`);
  for (const e of full ? t.history : [t.history.at(-1)]) console.log(`  ${e.id} ${e.actor}/${e.action}: ${e.text}`);
}

export function send(api, state, event, publish) {
  // 先按同一协议预演，POST 后再读回校验自己的回执，不能只凭 HTTP 201 开工。
  const candidate = {...event, id:Number.MAX_SAFE_INTEGER};
  const preview = replay([...state.events,candidate]);
  const invalid = preview.rejected.find(r=>r.id === candidate.id);
  if (invalid) throw Error(invalid.reason);
  if (event.text !== event.text.trim() || event.text.includes('\r')) throw Error('请去除说明两端的空白及回车符');
  const t = preview.tasks.get(event.key);
  if (!isHandshake(t) && ['new','claim','submit'].includes(event.action) && branchSha(api,t.base) !== t.sha) {
    throw Error('开发基线已更新，请先协调，不能按旧版本继续。');
  }
  if (!isHandshake(t) && ['new','claim'].includes(event.action)) checkPRs(api,t);
  const body = formatEvent(event);
  if (/(?:[a-z]:[\\/]|\\\\[^\\ ]+\\|-----BEGIN [A-Z ]*PRIVATE KEY-----|gh[pousr]_[a-zA-Z0-9]{20,}|github_pat_)/i.test(event.text.replace(/https?:\/\//gi,''))) {
    throw Error('疑似包含本机路径或私密信息，请先移除');
  }
  if (!publish) { console.log(`预演，尚未发送：\n${body}`); return; }
  // 范围核对可能耗时；再次读取可缩小并发窗口，最终以回读的有效记录为准。
  const latest = load(api);
  if (latest.cursor !== state.cursor) throw Error('协作台有新消息，请先查 status');
  const receipt = api(`${board}/comments`, {body});
  let after;
  try { after = load(api); }
  catch (e) { throw Error(`已发送 ${receipt.id}，但未核实：${e.message} 请先 status，勿重发。`); }
  const current = after.tasks.get(t.key);
  const accepted = current?.history.find(e=>e.id === receipt.id);
  if (!accepted || accepted.actor !== event.actor || formatEvent(accepted) !== body || current.last !== receipt.id) {
    throw Error(`回执 ${receipt.id} 未胜出或已有更新，停止操作，先查 status。`);
  }
  console.log(`已核实 https://github.com/dashu-code/star-bunny/issues/7#issuecomment-${receipt.id}`);
  describe(current);
  return after;
}

function take(api, state, actor, key, publish) {
  if (actor !== 'dev') throw Error('只有开发端可领取。');
  const tasks = [...state.tasks.values()];
  const busy = tasks.find(t=>t.status === 'working');
  if (busy) throw Error(`已有任务 ${busy.key} 开发中，请先核对进度，不重复领取。`);
  const task = key ? state.tasks.get(key) : tasks.find(t=>t.status === 'ready');
  if (!task || task.status !== 'ready') throw Error('没有匹配的待领任务。');
  return send(api,state,{actor,action:'claim',key:task.key,prev:task.last,text:'已领取，按记录的基线与范围执行。'},publish);
}

export async function run(argv, api=github) {
  const args = [...argv];
  const publish = args.at(-1) === '--send';
  if (publish) args.pop();
  const [cmd='status',key,prev,text,description] = args;
  if (['help','--help','-h'].includes(cmd)) return console.log(help);
  if (args.includes('--send')) throw Error('--send 只能放在末尾');
  const actor = accounts.get(api('user').id);
  if (!actor) throw Error('当前 gh 账号不是已约定的团队成员，停止。');
  let state = load(api);
  const list = () => [...state.tasks.values()];
  if (cmd === 'status' && args.length <= 2 && !publish) {
    console.log(`${actor} · 游标 ${state.cursor} · ${state.tasks.size} 项任务`);
    if (key && !state.tasks.has(key)) throw Error('任务不存在');
    for (const t of list()) if (!key || t.key === key) describe(t,!!key);
    for (const r of state.rejected) console.log(`忽略回执 ${r.id}：${r.reason}`);
    return;
  }
  if (cmd === 'new' && args.length === 5) {
    if (actor !== 'lead') throw Error('仅维护端可派单。');
    return send(api,state,{actor,action:cmd,key,prev:0,base:prev,sha:branchSha(api,prev),paths:text.split(','),text:description},publish);
  }
  if (cmd === 'take' && args.length <= 2) return take(api,state,actor,key,publish);
  if (cmd === 'connect' && args.length === 1 && actor === 'dev') {
    const t = state.tasks.get('link-check');
    if (!isHandshake(t)) throw Error('尚未收到专用联通测试。');
    if (t.status === 'ready') {
      state = take(api,state,actor,t.key,publish);
      if (!publish) return;
    } else if (t.status !== 'working') return describe(t);
    return send(api,state,{actor,action:'submit',key:t.key,prev:state.tasks.get(t.key).last,
      text:'开发端已收到并回传联通测试。未改动游戏，等待维护端确认。'},publish);
  }
  if (cmd === 'wait' && args.length <= 2) {
    const cursor = Number(key ?? 0);
    if (!Number.isSafeInteger(cursor) || cursor<0 || (publish && actor !== 'dev')) throw Error('请检查游标。仅开发端可加 --send。');
    const until = Date.now()+300000;
    for (;;) {
      const pending = list().filter(t=>t.last>cursor && t.history.at(-1).actor !== actor);
      if (pending.length) {
        pending.forEach(t=>describe(t,true));
        console.log(`游标 ${state.cursor}`);
        const ready = pending.find(t=>t.status === 'ready');
        if (publish && ready && !list().some(t=>t.status === 'working')) return take(api,state,actor,ready.key,true);
        return;
      }
      if (Date.now()>=until) return console.log(`暂无新消息，游标 ${state.cursor}`);
      await sleep(30000);
      state = load(api);
    }
  }
  if (['progress','ask','submit','answer','revise','accept','cancel'].includes(cmd) && args.length === 4) {
    return send(api,state,{actor,action:cmd,key,prev:Number(prev),text},publish);
  }
  throw Error(help);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run(process.argv.slice(2)).catch(err=>{console.error(err.message); process.exitCode=1;});
}
