import {summarize,SKINS} from './profile.js';
import {slotKeys} from './slots.js';
import {legacySlots,openCache} from './cache.js';

const byId=id=>document.getElementById(id);
const accountURL=new URL('relay',new URL('./',location.href));
accountURL.protocol=location.protocol==='https:'?'wss:':'ws:';
const errors={
  offline:'账号服务暂时连不上，请稍后重试。',unavailable:'读写失败，未确认同步。请稍后重试。',
  busy:'请求较多，请稍后再试。',session:'会话已变化，请允许本站 Cookie 并刷新，或重新登录。',
  name:'昵称为 1–16 个字符，不能包含尖括号或控制字符。',taken:'账号已被使用或已绑定，请换一个账号。',
  credentials:'账号、密码或恢复码不正确。',fields:'账号用 4–24 位字母、数字或下划线，密码用 10–128 位。',
  format:'存档格式不受支持，未覆盖云端。',size:'云档超过 512 KiB，请保留本机进度。'
};
function request(body){
  return new Promise((resolve,reject)=>{
    const ws=new WebSocket(accountURL,body?'bunny.account.v1':'bunny.start.v1');
    const failed=()=>reject(Error(errors.offline));
    const timeout=setTimeout(()=>{ws.close();failed();},10000);
    ws.onopen=()=>{if(body)ws.send(JSON.stringify(body));};
    ws.onmessage=e=>{
      try {const result=JSON.parse(e.data);if(result.error)reject(Error(errors[result.error]||errors.unavailable));else resolve(result);}
      catch {failed();}
      ws.close();
    };
    ws.onclose=()=>{clearTimeout(timeout);failed();};
  });
}
const marker='starBunny.player.active', nickname='starBunny.friends.nickname';
let player=null, cache=null, timer, view, stale=false, blocked='', editing=false;
function changed(){view?.refresh();}
function attach(p){
  const store=openCache(localStorage,p,request,changed);
  localStorage.setItem(marker,p.uid);
  localStorage.setItem(nickname,p.name);
  byId('nickname').value=p.name;
  player=p;cache=store;blocked='';
  if(cache.state.dirty&&!cache.conflict)cache.sync();
  changed();
}
function ensureCurrent(){
  if(stale||player&&localStorage.getItem(marker)!==player.uid)throw Error(errors.session);
  if(blocked)throw Error(blocked);
}
async function signIn(q){
  ensureCurrent();
  // 在创建游客前先确认浏览器允许本机缓存。
  if(localStorage.getItem(marker))throw Error(errors.session);
  const {nonce}=await request();
  const result=await request({...q,nonce});
  const {player:p}=await request({op:'me'});
  if(p?.uid!==result.uid)throw Error(errors.session);
  attach(p);return result;
}
async function enter(name){
  ensureCurrent();
  if(!player)return signIn({op:'guest',name});
  if(player.name!==name){
    const result=await request({op:'rename',uid:player.uid,name});
    player.name=result.name;localStorage.setItem(nickname,player.name);changed();
  }
}
// 一个游戏文档只持有装载时的存档视图。切号后旧文档不能写入新玩家。
window.playerStorage=()=>{
  // 大厅可能在登录前已挂载；首次登入后立即接管，退出登录则重载整页。
  let store=cache;
  const local=k=>'starBunny.local.'+player.uid+'.'+k;
  return {
    getItem(k){
      store??=cache;
      if(!store)return localStorage.getItem(k);
      return slotKeys.includes(k)?store.getItem(k):localStorage.getItem(local(k));
    },
    setItem(k,v){
      store??=cache;
      if(!store){localStorage.setItem(k,v);return;}
      if(store!==cache)throw Error(errors.session);
      ensureCurrent();
      if(!slotKeys.includes(k)){localStorage.setItem(local(k),v);return;}
      store.setItem(k,String(v));
      clearTimeout(timer);timer=setTimeout(()=>store.sync(),400);
    },
    get rushRecord(){return this.getItem('rushRecord');},
    get bunnyMute(){return localStorage.bunnyMute;},set bunnyMute(v){localStorage.bunnyMute=v;},
    get rushMute(){return localStorage.rushMute;},set rushMute(v){localStorage.rushMute=v;},
    get nightQuiet(){return localStorage.nightQuiet;},set nightQuiet(v){localStorage.nightQuiet=v;}
  };
};
window.addEventListener('storage',e=>{
  if(e.key===marker||cache&&e.key===cache.key||e.key===null){clearTimeout(timer);stale=true;changed();}
});
window.addEventListener('online',()=>{if(!stale)cache?.sync();});
window.addEventListener('pagehide',()=>{if(!stale&&cache?.state.dirty)cache.sync();});
function describe(snapshot,catalog){
  const {slots,updated}=snapshot, {games}=summarize(slots,catalog);
  const progress=[6,7].map(m=>{
    const raw=slots['starBunny.expedition.1.friends.'+m];
    return raw?JSON.parse(JSON.parse(raw)[1])[4]:0;
  });
  const skin=slots['starBunny.party.look'];
  const look=skin===undefined?'':' · 多人角色 '+SKINS[Number(skin)];
  return `${games} 场 · 两篇远征 ${progress.join(' / ')} 站 · ${Object.keys(slots).length} 项`+look+
    (updated?' · '+new Date(updated).toLocaleString():'');
}
function install(doc,catalog,inRoom){
  const get=id=>doc.getElementById(id);
  const fragment=doc.importNode(byId('accountTemplate').content,true);
  get('manualBtn').before(fragment.querySelector('#profileOpen'));
  doc.body.append(fragment);
  const panel=get('profile'),form=get('profileForm'),error=get('profileError');
  let mode='',legacy,working=false;
  const text=(id,v)=>get(id).textContent=v;
  function refresh(){
    const problem=stale?errors.session:blocked;
    get('profileOpen').dataset.pending=String(!!(problem||cache?.error||cache?.conflict||cache?.state.dirty||legacy));
    if(problem)error.textContent=problem;
    if(!player)return;
    const stats=summarize(cache.state.slots,catalog);
    text('playerName',player.name);text('playerUID','UID '+player.uid);
    text('statGames',stats.games);text('statRate',stats.rate);text('statRecord',`${stats.wins} / ${stats.losses} / ${stats.draws}`);
    text('statSkin',stats.favoriteSkin);text('statGame',stats.favoriteGame);
    get('showBind').hidden=!!player.login||inRoom;
    get('logoutPlayer').hidden=get('renamePlayer').hidden=inRoom;
    text('binding',(player.login?'已绑定 · '+player.login:'游客 · 清理浏览器或会话到期后可能无法找回，请先绑定。')+(inRoom?' 退出房间后可管理账号和存档。':''));
    get('cloudConflict').hidden=!cache.conflict||inRoom;
    get('syncNow').hidden=!!cache.conflict||inRoom;
    get('oldSave').hidden=!legacy||!!cache.conflict||inRoom;
    if(legacy)text('legacyNote',`发现旧版记录：${describe(legacy,catalog)}。仅导入自己的进度，原件保留。`+(legacy.skipped?` 已跳过 ${legacy.skipped} 个无效项。`:''));
    if(cache.conflict){
      text('compareLocal','本机：'+describe(cache.state,catalog));text('compareCloud','云端：'+describe(cache.conflict,catalog));
    }
    text('syncStatus',problem||cache.error||(cache.conflict?'等待选择，未自动覆盖。':cache.busy?'同步中…':cache.state.dirty?'待同步 · 已保存在本机':
      cache.state.rev?'已同步 · '+new Date(cache.state.updated).toLocaleString():'尚无云存档 · 游戏保存后自动同步'));
  }
  function show(next=''){
    mode=next;error.textContent='';form.reset();
    get('profileCard').hidden=!player||!!mode;get('noPlayer').hidden=!!player;
    get('recoveryResult').hidden=mode!=='result';
    form.hidden=!mode||mode==='result';get('cancelEdit').hidden=!player;
    if(!form.hidden){
      const named=mode==='guest'||mode==='rename';
      for(const [id,hide] of Object.entries({nameField:!named,loginField:named,passwordField:named,recoveryField:mode!=='recover'})){
        get(id).hidden=get(id).querySelector('input').disabled=hide;
      }
      for(const [key,op] of [['showGuest','guest'],['showLogin','login'],['showRecover','recover']])get(key).setAttribute('aria-pressed',String(mode===op));
      get('newNickname').value=player?.name||byId('nickname').value;
      get('playerPassword').autocomplete=mode==='login'?'current-password':'new-password';
      text('passwordLabel',mode==='recover'?'新密码':'账号密码');
      text('profileSubmit',({guest:'创建游客',rename:'保存昵称',login:'登录',bind:'绑定账号',recover:'重置密码并登录'})[mode]);
      text('accountTip',({guest:'自动记住这台设备。跨设备或清理浏览器前，记得先绑定。',bind:'绑定后 UID 和进度不变。请妥善保管接下来显示的恢复码。',recover:'将退出所有旧设备，并生成新的恢复码。'})[mode]||'');
    }
    refresh();
  }
  async function run(fn){
    if(working)return;
    working=editing=true;error.textContent='';
    panel.querySelectorAll('button').forEach(b=>b.disabled=true);
    try {ensureCurrent();await fn();}
    catch(e){error.textContent=e.message;}
    finally{working=editing=false;panel.querySelectorAll('button').forEach(b=>b.disabled=false);refresh();}
  }
  get('profileOpen').onclick=()=>{
    show(player?'':'guest');panel.showModal();get('profileForm').parentElement.scrollTop=0;
  };
  panel.oncancel=e=>{if(working||mode==='result')e.preventDefault();};
  panel.onclose=()=>{form.reset();text('recoveryValue','');};
  get('profileClose').onclick=()=>{if(mode!=='result')panel.close();};
  get('recoveryDone').onclick=()=>{text('recoveryValue','');get('profileClose').hidden=false;show();};
  for(const [key,op] of [['showGuest','guest'],['showLogin','login'],['showRecover','recover'],['renamePlayer','rename'],['showBind','bind'],['cancelEdit','']])get(key).onclick=()=>show(op);
  form.onsubmit=e=>{
    e.preventDefault();run(async()=>{
      const name=get('newNickname').value.trim();
      const credentials={login:get('playerLogin').value.trim(),password:get('playerPassword').value};
      let result;
      if(mode==='bind'){
        result=await request({op:mode,uid:player.uid,...credentials});player.login=result.login;
      }else if(mode==='rename')await enter(name);
      else if(mode==='guest')await signIn({op:mode,name});
      else result=await signIn({op:mode,...credentials,code:get('playerRecovery').value.trim()});
      if(result?.code){get('profileClose').hidden=true;text('recoveryValue',result.code);show('result');}
      else show();
    });
  };
  get('logoutPlayer').onclick=()=>run(async()=>{
    if(!player.login&&!confirm('游客还没有绑定，退出后将无法重新登录。仍要退出吗？'))return;
    clearTimeout(timer);await cache.sync();
    if(cache.state.dirty||cache.conflict||cache.error)throw Error('请先完成存档同步，再退出。');
    await request({op:'logout',uid:player.uid});
    localStorage.removeItem(nickname);localStorage.removeItem(marker);location.reload();
  });
  get('syncNow').onclick=()=>run(async()=>{
    await cache.sync();
    if(!cache.error){
      const {player:p}=await request({op:'me'});
      if(p?.uid!==player.uid)throw Error(errors.session);
      if(p.rev!==cache.state.rev)location.reload();
    }
  });
  for(const local of [true,false])get(local?'keepLocal':'keepCloud').onclick=()=>run(async()=>{
    if(!confirm(local?'使用整份本机存档替换云端？':'使用整份云端存档替换本机？本机原进度会留一份备份。'))return;
    cache.resolve(local);await cache.sync();
  });
  get('importSave').onclick=()=>run(async()=>{
    if(!confirm('将旧记录导入当前 UID，同名存档将被替换。当前进度：'+describe(cache.state,catalog)+'。旧版原件保留。'))return;
    await cache.sync();
    if(cache.error||cache.conflict)throw Error('请先处理当前同步。');
    cache.import(legacy.slots);localStorage.setItem('starBunny.legacy.imported',player.uid);legacy=null;await cache.sync();
  });
  try{
    const data=legacySlots(localStorage);
    if(!localStorage.getItem('starBunny.legacy.imported')&&Object.keys(data.slots).length)legacy=data;
  }catch{/* 无存储权限时由账号入口显示错误。 */}
  view={refresh,panel};refresh();
}
async function init(){
  try{
    const {player:p}=await request({op:'me'});
    if(p)attach(p);
    else if(localStorage.getItem(marker)){
      localStorage.removeItem(marker);localStorage.removeItem(nickname);byId('nickname').value='';
    }
  } catch(e){blocked=e.message;}
  window.startLobby({install,enter,dialogOpen:()=>editing||!!view?.panel.open});
}
init();
