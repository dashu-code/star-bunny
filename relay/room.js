'use strict';
const $ = id => document.getElementById(id);
const loopback = location.hostname==='127.0.0.1';
// Keep links, game frames and the socket under the same private mount, never copy search parameters.
const lobbyURL = new URL('./',location.href);
const joinPath=lobbyURL.pathname+'#join';
const nicknameKey='starBunny.friends.nickname';
const validName=name=>name.length>0 && name.length<=16 && !/[\p{Cc}\p{Cf}<>]/u.test(name);
try {
  const saved=localStorage.getItem(nicknameKey)?.trim();
  if (saved && validName(saved)) $('nickname').value=saved;
} catch {} // 禁用站点存储时仍可手动填写。
const messages = {
  missing:'房间不存在或已结束，请核对六位房号。', password:'房间密码不正确，请向房主确认。',
  full:'房间已满，掉线的席位会保留 30 秒。', waiting:'房主正在重连，请稍后再加入。',
  busy:'当前房间或请求较多，请稍后重试。', invalid:'请检查昵称、房号和密码，再试一次。',
  kicked:'房主已将你移出房间。', closed:'房间已解散。', left:'你已退出房间。',
  replaced:'连接已被替换。', expired:'房间或原席位已失效，请重新建房或加入。',
  disconnected:'已关闭本页对局，服务器将在掉线超时后回收席位。',
  offline:'无法连接好友房服务，请确认服务已启动。', loading:'游戏加载失败，请重启好友房服务后重试。'
};
let joining=false, mode='party', connection=null, room=null, retry, deadline=0, pingAt=0;
const action = data => connection.send('@'+JSON.stringify(data));
function select(join) {
  if (connection || room) return;
  if (joining!==join) $('password').value='';
  joining=join;
  $('quickJoin').hidden=!join;
  history.replaceState(null,'',join?joinPath:lobbyURL.pathname);
  $('create').setAttribute('aria-pressed', String(!join));
  $('joinTab').setAttribute('aria-pressed', String(join));
  $('modes').hidden=join;
  $('number').hidden=$('code').disabled=!join;
  $('enter').textContent=join?'加入房间 →':'创建房间 →';
  $('message').textContent='';
  if (join) { $('code').focus(); $('code').select(); }
}
const categories=['duel','party','expedition'];
function choose(id) {
  if (connection || room) return;
  mode=id;
  for (const key of categories) $(key).setAttribute('aria-pressed',String(id===key));
}
$('create').onclick=()=>select(false);
$('joinTab').onclick=()=>select(true);
for (const id of categories) $(id).onclick=()=>choose(id);
$('scope').textContent=loopback ? '本机预览 · 请在同一台电脑另开标签页加入，外地好友暂时无法访问。' : '公网好友房 · 不用同一 Wi-Fi。邀请链接仅发给信任的好友，房主请保持页面在前台。';
// 房间邀请只预填一次。收藏和快捷方式都指向空白加入页，不携带本局信息。
function openLobby() {
  if (connection || room) return;
  const code=/^#[1-9]\d{5}$/.test(location.hash) ? location.hash.slice(1) : '';
  $('code').value=code;
  select(location.hash==='#join' || !!code);
}
window.addEventListener('hashchange',openLobby);
document.addEventListener('keydown',e=>{
  if (connection || room || e.defaultPrevented || e.repeat || e.isComposing || e.keyCode===229 ||
      e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !/^[jJ]$/.test(e.key) ||
      e.target.isContentEditable || ['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)) return;
  e.preventDefault();
  select(true);
});
$('joinLink').href=lobbyURL.origin+joinPath;
$('joinLink').onclick=e=>{ e.preventDefault(); select(true); };
openLobby();
choose(mode);

function roster(players) {
  $('people').replaceChildren();
  players.forEach((p,i)=>{
    if (!p) return;
    const label=document.createElement('span');
    label.textContent=`${i+1}P ${p.name}`+(i===0?' · 房主':'')+(i===room.seat?' · 你':'')+(p.online?'':' · 掉线');
    label.classList.toggle('away',!p.online);
    if (!room.seat && i) {
      const kick=document.createElement('button');
      kick.textContent='移除';
      kick.onclick=()=>{
        if (confirm('将 '+p.name+' 移出房间？') && connection?.readyState===1) action({type:'kick',id:p.id});
      };
      label.append(kick);
    }
    $('people').append(label);
  });
  if (!players[0].online) $('latency').textContent='房主掉线 · 等待重连';
  room.hostOnline=players[0].online;
}
function finish(reason) {
  clearTimeout(retry);
  const old=connection;
  if (room) $('code').value='';
  connection=room=null;
  old?.close();
  $('enter').disabled=false;
  $('session').hidden=true;
  $('lobby').hidden=false;
  $('game').removeAttribute('src');
  window.friendRoom=null;
  $('message').textContent=messages[reason] || messages.offline;
  history.replaceState(null,'',joining?joinPath:lobbyURL.pathname);
}
// 同源游戏沿用原有收发接口。凭据只在这一页内存中，绝不放入 URL 或浏览器存档。
function transport() {
  return {
    get readyState(){return room?.authenticated ? connection.readyState : 3},
    get bufferedAmount(){return connection?.bufferedAmount ?? 0},
    send(data){if (data==='?') pingAt=performance.now(); connection.send(data)},
    close(){connection?.close()},
    start(){
      if (connection?.readyState!==1 || !room?.authenticated) return;
      action({type:'play'});
      this.onopen();
      this.send('?');
    }
  };
}
function welcome(data, name) {
  deadline=0;
  room={...data,authenticated:true,hostOnline:true};
  $('latency').textContent='同步中…';
  if (window.friendRoom) return window.friendRoom.start();
  // 只记住本次成功提交的昵称。重连、入房失败不会覆盖其他标签页的选择。
  $('nickname').value=name;
  try { localStorage.setItem(nicknameKey,name); } catch {}
  window.friendRoom=transport();
  history.replaceState(null,'',lobbyURL.pathname+'#'+room.code);
  $('password').value='';
  $('identity').textContent=(loopback?'本机 · ':'公网 · ')+'房间 '+room.code+(room.locked?' · 有密码':'');
  $('leave').textContent=room.seat?'退出房间':'解散房间';
  $('lobby').hidden=true;
  $('session').hidden=false;
  // 远征与多人短局仍是同一房型。只预选房主的入口，客人跟随房主同步。
  const route=room.mode==='duel'?'#duel':!room.seat&&mode==='expedition'?'#party/8':'#party';
  $('game').src=lobbyURL.pathname+'play/'+(room.seat?'guest':'host')+route;
}
function connect(request) {
  const name=request.name;
  const url = new URL('relay',lobbyURL);
  url.protocol=location.protocol==='https:'?'wss:':'ws:';
  const ws=connection=new WebSocket(url);
  const timeout=setTimeout(()=>ws.close(),8000);
  ws.onopen=()=>{
    if (connection!==ws) return;
    action(request);
    request=null;
  };
  ws.onmessage=event=>{
    if (connection!==ws) return;
    const text=event.data;
    if (text[0]==='@') {
      const data=JSON.parse(text.slice(1));
      if (data.type==='end') return finish(data.reason);
      if (data.type==='welcome') { clearTimeout(timeout); welcome(data,name); }
      if (data.type==='roster') roster(data.players);
      return;
    }
    if (text==='!' && room.hostOnline) $('latency').textContent=Math.round(performance.now()-pingAt)+' ms';
    window.friendRoom.onmessage(event);
  };
  ws.onclose=()=>{
    clearTimeout(timeout);
    if (connection!==ws) return;
    if (!room) return finish('offline');
    if (!window.friendRoom.onopen) return finish('loading');
    if (room.authenticated) window.friendRoom.onclose();
    room.authenticated=false;
    deadline ||= Date.now()+30000;
    $('latency').textContent='掉线 · 正在重连…';
    retry=setTimeout(()=>{
      if (Date.now()>=deadline) return finish('expired');
      connect({type:'resume',code:room.code,token:room.token});
    },1000);
  };
}
$('entry').onsubmit=e=>{
  e.preventDefault();
  if (connection) return;
  const name=$('nickname').value.trim(), password=$('password').value;
  if (!validName(name)) {
    $('message').textContent='请填写有效昵称，不要使用尖括号或控制字符。';
    return;
  }
  $('enter').disabled=true;
  $('message').textContent='正在连接…';
  connect(joining ? {type:'join',code:$('code').value,name,password} : {type:'create',mode:mode==='expedition'?'party':mode,name,password});
};
$('copy').onclick=async()=>{
  const url=lobbyURL.href+'#'+room.code;
  try {
    await navigator.clipboard.writeText(url);
    $('copy').textContent=loopback?'已复制 · 仅本机':room.locked?'已复制 · 密码另发':'已复制邀请链接';
    setTimeout(()=>$('copy').textContent='复制邀请链接',2200);
  } catch { prompt('复制邀请链接（不含密码）',url); }
};
$('leave').onclick=()=>{
  if (!room.seat && !confirm('解散房间？所有队友都会退出，当前对局将结束。')) return;
  const connected=connection?.readyState===1 && room.authenticated;
  if (connected) action({type:'leave'});
  finish(connected ? (room.seat?'left':'closed') : 'disconnected');
};
