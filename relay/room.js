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
  refresh:'好友大厅已更新，请刷新页面后重试。', tooMany:'双人对抗最多 2 人，掉线保留席位也计入人数。',
  duelFull:'房间正在双人对抗，已有 2 人。请等房主换游戏后再加入。',
  missing:'房间不存在或已结束，请核对六位房号。', password:'房间密码不正确，请向房主确认。',
  full:'房间已满，掉线的席位会保留 30 秒。', waiting:'房主正在重连，请稍后再加入。',
  busy:'当前房间或请求较多，请稍后重试。', invalid:'请检查昵称、房号和密码，再试一次。',
  kicked:'房主已将你移出房间。', closed:'房间已解散。', left:'你已退出房间。',
  replaced:'连接已被替换。', expired:'房间或原席位已失效，请重新建房或加入。',
  disconnected:'已关闭本页对局，服务器将在掉线超时后回收席位。',
  offline:'无法连接好友房服务，请确认服务已启动。', loading:'游戏加载失败，请刷新页面重试。'
};
let heartbeat, loading, lastReply=0;
let joining=false, pending=null, connection=null, room=null, retry, deadline=0, pingAt=0;
const action = data => connection.send('@'+JSON.stringify(data));
function select(join) {
  if (connection || room) return;
  notice('');
  if (joining!==join) $('password').value='';
  joining=join;
  $('quickJoin').hidden=!join;
  history.replaceState(null,'',join?joinPath:lobbyURL.pathname);
  $('create').setAttribute('aria-pressed', String(!join));
  $('joinTab').setAttribute('aria-pressed', String(join));
  $('lobby').hidden=false;
  $('session').hidden=true;
  $('selection').hidden=join;
  $('selection').textContent=pending?'已选 · '+pending.name:'最多 4 人 · 进房后再选游戏';
  $('number').hidden=$('code').disabled=!join;
  $('enter').textContent=join?'加入房间 →':'创建房间 →';
  $('message').textContent='';
  if (join) { $('code').focus(); $('code').select(); }
}
$('create').onclick=()=>select(false);
$('joinTab').onclick=()=>select(true);
$('scope').textContent=loopback ? '本机预览 · 请在同一台电脑另开标签页加入，外地好友暂时无法访问。' : '公网好友房 · 不用同一 Wi-Fi。邀请链接仅发给信任的好友，房主请保持页面在前台。';
// 房间邀请只预填一次。收藏和快捷方式都指向空白加入页，不携带本局信息。
function openLobby() {
  if (connection || room) return;
  const code=/^#[1-9]\d{5}$/.test(location.hash) ? location.hash.slice(1) : '';
  $('code').value=code;
  pending=null;
  if (code || location.hash==='#join') select(true);
  else browse();
}
window.addEventListener('hashchange',openLobby);
function joinKey(e){
  if (connection || room || e.defaultPrevented || e.repeat || e.isComposing || e.keyCode===229 ||
      e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !/^[jJ]$/.test(e.key) ||
      e.target.isContentEditable || ['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)) return;
  e.preventDefault();
  select(true);
}
document.addEventListener('keydown',joinKey);
$('joinLink').href=lobbyURL.origin+joinPath;
$('joinLink').onclick=e=>{ e.preventDefault(); select(true); };
$('browse').onclick=()=>{if(!connection) browse()};
function browse(){
  pending=null;
  $('password').value=$('code').value='';
  history.replaceState(null,'',lobbyURL.pathname);
  $('lobby').hidden=true;
  $('session').hidden=false;
  if(!window.friendHub) mount();
  $('number').hidden=$('code').disabled=true;
  $('game').focus();
}
function choose(game){
  if(!room?.authenticated || room.seat || connection?.readyState!==1) return;
  action({type:'select',game,revision:room.revision});
}
$('pick').onclick=()=>{
  if($('pick').hidden) return;
  if(window.friendRoom?.paused && !confirm('结束暂停中的对局，带全队返回游戏大厅？'))return;
  choose('home');
};
function notice(text){
  $('notice').textContent=text;
  $('notice').hidden=!text;
}
// 手机双人对抗：只旋转外层 iframe，画布、弹窗和指针始终共用游戏内坐标。
// 不支持原生全屏或方向锁时，仍能在当前可见区域内横屏操作。
const duelDisplay={
  lockRequested:false,
  get active(){return $('session').classList.contains('wideDuel')},
  async toggle(){
    if(this.active)return this.close();
    const session=$('session'),frame=$('game');
    session.classList.add('wideDuel');
    this.onchange?.();
    try {await session.requestFullscreen()} catch {return}
    if(frame!==$('game') || !this.active){this.close();return}
    // 锁屏请求可能长时间挂起，不能因此禁用退出按钮。
    this.lockRequested=true;
    screen.orientation?.lock?.('landscape').catch(()=>{});
  },
  close(){
    const session=$('session');
    if(this.active){
      session.classList.remove('wideDuel');
      if(this.lockRequested){
        try {screen.orientation?.unlock()} catch {}
        this.lockRequested=false;
      }
      this.onchange?.();
    }
    if(document.fullscreenElement===session)document.exitFullscreen().catch(()=>{});
  }
};
document.addEventListener('fullscreenchange',()=>{
  if(duelDisplay.active && !document.fullscreenElement)duelDisplay.close();
});
// 一个房间一个连接。切换时销毁旧文档，防止同引擎只改 hash，残留定时器或回退到上一局。
function mount(){
  duelDisplay.onchange=null;
  duelDisplay.close();
  clearTimeout(loading);
  notice('');
  $('pick').hidden=true;
  $('roomBar').hidden=!room;
  const old=$('game'), frame=old.cloneNode(false);
  const game=room?.game || 'home';
  $('session').classList.toggle('duelRoom',game.startsWith('duel/'));
  const role=game==='home'?'hub':room.seat?'guest':'host';
  window.friendRoom=game==='home'?null:transport(room.revision);
  window.friendHub=game==='home'?{
    inRoom:!!room, guest:!!room?.seat, local:loopback, joinKey, installPlaytest, duelDisplay,
    loaded(){if(this===window.friendHub)clearTimeout(loading)},
    get nickname(){
      const name=room?.players?.[room.seat]?.name || $('nickname').value.trim();
      return validName(name)?name:'';
    },
    get size(){return room?.players?.filter(Boolean).length || 1},
    enter(join,item=null){
      if(this!==window.friendHub)return;
      if(room){if(item)choose(item.href.slice(1));return}
      pending=item;
      select(join);
      if(!join)$('nickname').focus();
    }
  }:null;
  frame.src=lobbyURL.pathname+'play/'+role+'#'+game;
  old.replaceWith(frame);
  loading=setTimeout(()=>{
    if(window.friendRoom?.onopen || window.friendHub?.update)return;
    if(room)finish('loading');else notice(messages.loading);
  },12000);
}
openLobby();

// 反馈链接只包含公开的构建标记和固定文案，不读取玩家、房间或当前网址。
function feedbackLink(kind,version){
  const [title,question]={
    testBug:['问题','我做了什么：\n实际发生了什么：\n设备和大概时间（可选）：'],
    testIdea:['想法','希望改进的地方：\n我的建议：'],
    testBalance:['平衡','玩法和人数：\n哪里太难、太强、不好理解，或者特别好玩？']
  }[kind];
  const url=new URL('https://github.com/dashu-code/star-bunny/issues/new');
  url.searchParams.set('title',`[${title}] `);
  url.searchParams.set('body',`版本：${version}\n\n${question}\n\n<!-- 公开反馈，请遮住网址、邀请链接、房号、密码和个人信息。 -->`);
  return url.href;
}

// 版本探测仅在外层进行；内层游戏仍然没有联网权限。忽略网关错误页和无效响应。
async function nextBuild(){
  const r=await fetch(lobbyURL,{cache:'no-store',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(8000)});
  if(!r.ok)return;
  const html=await r.text();
  const build=html.match(/<html lang="zh-CN" [^>]*data-build="([a-f0-9]{12})"/)?.[1];
  if(!build || build===document.documentElement.dataset.build)return;
  return {build,news:html.match(/<p id="testNews">([^<]{1,160})<\/p>/)?.[1]||'刷新查看新内容和本轮任务。'};
}

// 挂在大厅文档里，全屏可用；切入游戏或换房后，旧文档不能触发刷新。
function installPlaytest(doc){
  const hub=this, get=id=>doc.getElementById(id);
  const content=doc.importNode($('playtest').content,true);
  get('manualBtn').before(content.querySelector('#testOpen'));
  doc.querySelector('header').after(content);
  const panel=get('testCenter'), banner=get('testUpdate');
  const {version,build}=document.documentElement.dataset;
  const stamp=`v${version} · ${build.slice(0,8)}`;
  get('testVersion').textContent=stamp;
  for(const id of ['testBug','testIdea','testBalance'])get(id).href=feedbackLink(id,stamp);
  get('testCopy').onclick=async()=>{
    const example=`星际兔兔 ${stamp}\n设备：\n我玩了：\n遇到的问题或建议：`;
    try{
      await navigator.clipboard.writeText(example);
      get('testCopied').textContent='已复制，粘贴到微信后补充即可。';
    }catch{get('testCopied').textContent='请手动复制：'+example}
  };
  get('testClose').onclick=()=>panel.close();
  get('testOpen').onclick=get('testDetails').onclick=()=>{
    get('testCopied').textContent='';
    panel.showModal();
    panel.querySelector('.testBody').scrollTop=0;
    if(!hub.inRoom)check();
  };
  let pendingCheck=false, snoozeUntil=0, dismissed='';
  const idle=()=>hub===window.friendHub && !room && !connection && !$('session').hidden &&
    !document.hidden && $('game').contentDocument===doc && doc.body.classList.contains('webHub');
  async function check(){
    if(!idle() || pendingCheck)return;
    pendingCheck=true;
    try{
      const next=await nextBuild();
      if(!idle())return;
      if(!next){banner.hidden=get('testPending').hidden=true;return}
      get('testPending').querySelector('p').textContent=next.news;
      get('testPending').hidden=false;
      banner.hidden=next.build===dismissed && Date.now()<snoozeUntil;
      banner.dataset.build=next.build;
    }catch{ /* 离线、超时或旧版浏览器不影响试玩。 */ }
    finally{pendingCheck=false}
  }
  if(hub.inRoom)return;
  get('testLater').onclick=()=>{
    dismissed=banner.dataset.build;
    snoozeUntil=Date.now()+30*60*1000;
    banner.hidden=true;
  };
  get('testReload').onclick=get('testApply').onclick=()=>{if(idle())location.reload()};
  const timer=doc.defaultView.setInterval(check,120000);
  doc.addEventListener('visibilitychange',check);
  doc.defaultView.addEventListener('pagehide',()=>doc.defaultView.clearInterval(timer),{once:true});
}

function roster(players) {
  room.players=players;
  window.friendHub?.update?.();
  const game=window.friendRoom;
  if(game){game.rosterVersion++;game.onroster?.()}
  $('people').replaceChildren();
  players.forEach((p,i)=>{
    if (!p) return;
    const label=document.createElement('span');
    label.textContent=p.name+(i===0?' · 房主':'')+(i===room.seat?' · 你':'')+(p.online?'':' · 掉线');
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
  clearTimeout(retry); clearTimeout(loading); clearInterval(heartbeat);
  const old=connection;
  const wasInRoom=!!room;
  if (wasInRoom) $('code').value='';
  connection=room=null;
  old?.close();
  $('enter').disabled=$('browse').disabled=false;
  $('roomBar').hidden=true;
  const message=wasInRoom && reason==='invalid'
    ? '对局数据异常，连接已结束。请重新建房或加入。' : messages[reason] || messages.offline;
  if (!wasInRoom) {
    $('message').textContent=message;
    return;
  }
  window.friendRoom=window.friendHub=null;
  browse();
  notice(message);
  setTimeout(()=>{if($('notice').textContent===message)notice('')},reason==='expired'||reason==='invalid'?12000:4000);
}
// 同源游戏沿用原有收发接口。凭据只在这一页内存中，绝不放入 URL 或浏览器存档。
function ping(){pingAt=performance.now();connection.send('?')}
function transport(revision) {
  return {
    // 双人引擎只区分主客，客人可能仍占原先的第三或第四席。多人必须核对本局席位代际。
    rosterVersion:0, duelDisplay,
    nickname(i,id){
      if(this!==window.friendRoom || !room?.players)return '';
      const player=room.game.startsWith('duel/') && i===1
        ? room.players.find((p,seat)=>seat>0 && p) : room.players[i];
      return player && (id===undefined || player.id===id) ? player.name : '';
    },
    get readyState(){return this===window.friendRoom && room?.authenticated ? connection.readyState : 3},
    get bufferedAmount(){return connection?.bufferedAmount ?? 0},
    send(data){if(this.readyState===1) data==='?'?ping():connection.send(data)},
    close(){if(this===window.friendRoom)connection?.close()},
    select(game){
      if(this.readyState!==1 || $('pick').hidden)return;
      this.reopenRules=true;
      choose(game);
    },
    switchable(enabled,paused=false){
      if(this!==window.friendRoom || room.seat) return;
      this.paused=paused;
      $('pick').hidden=!enabled;
    },
    start(){
      if (this.readyState!==1 || !this.onopen) return;
      clearTimeout(loading);
      action({type:'play',revision});
      this.onopen();
      ping();
    }
  };
}
function welcome(data, name) {
  deadline=0;
  const previous=room;
  room={...data,players:previous?.players,authenticated:true,hostOnline:true};
  $('latency').textContent='同步中…';
  lastReply=performance.now();
  clearInterval(heartbeat);
  // 大厅和切换期间没有游戏循环，必须独立保活。
  heartbeat=setInterval(()=>{
    if(!room?.authenticated || connection?.readyState!==1 || window.friendRoom?.onopen)return;
    if(performance.now()-lastReply>10000)connection.close();else ping();
  },3000);
  if (!previous) {
    $('nickname').value=name;
    try { localStorage.setItem(nicknameKey,name); } catch {}
    history.replaceState(null,'',lobbyURL.pathname+'#'+room.code);
    $('password').value='';
    $('identity').textContent=(loopback?'本机 · ':'公网 · ')+'房间 '+room.code+(room.locked?' · 有密码':'');
    $('leave').textContent=room.seat?'退出房间':'解散房间';
    $('lobby').hidden=true;
    $('session').hidden=false;
  }
  // 相同轮次保留原模拟；掉线时换过游戏则重新跟随房主。
  if(previous?.revision!==data.revision) mount();
  if(previous?.revision===data.revision && window.friendRoom?.onopen) window.friendRoom.start();
  else ping();
}
function connect(request) {
  const name=request.name;
  const url = new URL('relay',lobbyURL);
  url.protocol=location.protocol==='https:'?'wss:':'ws:';
  const ws=connection=new WebSocket(url);
  const timeout=setTimeout(()=>ws.close(),8000);
  ws.onopen=()=>{
    if (connection!==ws) return;
    action({...request,protocol:2});
    request=null;
  };
  ws.onmessage=event=>{
    if (connection!==ws) return;
    lastReply=performance.now();
    const text=event.data;
    if (text[0]==='@') {
      const data=JSON.parse(text.slice(1));
      if (data.type==='end') return finish(data.reason);
      if (data.type==='welcome') { clearTimeout(timeout); welcome(data,name); }
      if (data.type==='notice') notice(messages[data.reason]);
      if (data.type==='change' && data.revision>room.revision) {
        const reopenRules=window.friendRoom?.reopenRules && data.game.startsWith('duel/');
        room.game=data.game; room.revision=data.revision;
        mount();
        if(reopenRules)window.friendRoom.reopenRules=true;
        if(room.players)roster(room.players);
      }
      if (data.type==='roster') roster(data.players);
      return;
    }
    if (text==='!' && room.hostOnline) $('latency').textContent=Math.round(performance.now()-pingAt)+' ms';
    window.friendRoom?.onmessage?.(event);
  };
  ws.onclose=event=>{
    clearTimeout(timeout);
    if (connection!==ws) return;
    if (!room) return finish('offline');
    if (room.authenticated) {
      room.authenticated=false;
      window.friendRoom?.onclose?.();
    }
    deadline ||= Date.now()+30000;
    // 服务端限流只通过关闭码/固定原因告知，不向玩家展示原始 reason。
    const congested=event?.code===1013;
    $('latency').textContent=congested ? '网络拥堵 · 正在重连…' : '掉线 · 正在重连…';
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
  $('enter').disabled=$('browse').disabled=true;
  $('message').textContent='正在连接…';
  connect(joining ? {type:'join',code:$('code').value,name,password} : {type:'create',game:pending?.href.slice(1)||'home',name,password});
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
