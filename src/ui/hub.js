const guest=hubRole==='guest',hosting=hubRole==='host';
const areas=gameDirectory(hubRole);
const games=areas.flatMap(a=>a.items||[]);
const recentKey='starBunny.hub.recent.'+hubRole;
const glyph=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const arrow=glyph('M4 12h15m-6-6 6 6-6 6');
const people=glyph('M11 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM1 20v-1q0-5 6-5t6 5v1M15 5a3 3 0 1 1 0 6m1 3q6 0 6 5v1');
const localState=hubRole==='practice'?'本机 · 自动存档':'本地游戏';
$('connection').textContent=guest?'受邀玩家':hosting?'局域网 · 房主':localState;
$('guideStatus').textContent=guest?'你已收到邀请。返回房间即可，不需要再次开房。':hosting?'开房服务已启动。进入多人玩法的准备页即可邀请室友。':'当前为本机游戏。和好友玩可以用好友大厅，或在同一网络开房。';
$('how').onclick=()=>$('guide').showModal();
bindScreenGuard($('full'));
$('manualBtn').onclick=()=>{
 const area=areas.find(a=>a.id===directorySection(location.hash));
 const first=location.hash==='#casual'?area?.items?.find(item=>item.section==='casual'):area?.items?.[0]||recentGame();
 showHandbook({scope:'hub',role:hubRole,selected:first?.href,launch:guest?null:remember});
};
bindHelpKey(()=>$('manualBtn').click());

// 仅记住本标签页最近打开的目录项；链接始终由目录生成，不能直接信任存储值。
function remember(game){try{sessionStorage.setItem(recentKey,game.id)}catch{}}
function recentGame(){
 try{const name=sessionStorage.getItem(recentKey);return games.find(m=>m.id===name||m.name===name)}catch{}
}
function cover(area){
 const a=document.createElement('a');
 a.className='cover '+area.id;a.href=area.href||'#'+area.id;
 a.style.setProperty('--tint',area.color);
 a.innerHTML=`<canvas aria-hidden="true"></canvas><span class="players">${people}${area.players}</span>
  <div class="label"><strong>${area.name}</strong><span>${area.brief}</span></div><i>${arrow}</i>`;
 poster(a.firstChild,area.id);return a;
}
function tile(area,game){
 const a=document.createElement('a');a.href=game.href;a.className='mode';
 const arcade=game.engine==='arcade';
 if(arcade){a.id='openArcade';a.setAttribute('aria-haspopup','dialog')}
 a.style.setProperty('--tint',game.color);
 if(area.id!=='versus'){
  const art=document.createElement('canvas');art.setAttribute('aria-hidden','true');
  poster(art,area.id,game);a.append(art);
 }
 a.insertAdjacentHTML('beforeend',`<div class="copy"><div class="line"><i>${glyph(game.icon)}</i><strong>${game.name}</strong><small>${arcade?radioGames.length+' 款 · 解谜':game.tag}</small></div>
  <p>${game.brief}</p><span class="enter">${arcade?'选择谜题':game.engine==='local'?'开始游戏':'进入准备'} ${arrow}</span></div>`);
 a.onclick=()=>remember(game);return a;
}
function renderDirectory(focus=false){
 const area=guest?null:areas.find(a=>a.id===directorySection(location.hash));
 const title=guest?'返回房间':area?.name||'游戏大厅';
 document.title=title+' · 星际兔兔';
 $('heading').textContent=title;$('caption').textContent=guest?'ROOM':area?.en||'GAME LOBBY';
 $('shuffle').hidden=!!area||guest;
 $('sections').hidden=!area;
 $('summary').hidden=!area&&!guest;
 $('summary').textContent=guest?'按房主的邀请选择房间。玩法由房主设置。':area?.intro||'';
 if(area){
  $('sections').innerHTML=`<a href="#home">${glyph('M20 12H5m6-6-6 6 6 6')}游戏大厅</a>`+areas.map(a=>
   `<a href="#${a.id}" ${a===area?'aria-current="page"':''}>${a.name}</a>`).join('');
 }
 const list=$('games');list.className=guest?'guest':area?'list '+area.id:'home';
 if(area?.id==='squad'){
  list.replaceChildren();
  for(const [section,label] of [['squad','对抗与闯关'],['casual','合作冲分 · 45 秒争三星']]){
   const h=document.createElement('h2');h.textContent=label;
   if(section==='casual')h.id='casual';
   list.append(h,...area.items.filter(item=>item.section===section).map(item=>tile(area,item)));
  }
 }else list.replaceChildren(...(area?area.items.map(item=>tile(area,item)):areas.map(cover)));
 $('hint').textContent=guest?'也可以重新打开室友发来的完整邀请链接。':hosting?'选好玩法后，在准备页复制邀请链接。单人单机和休闲不开放邀请。':hubRole==='practice'?'本机练习中。如需联机，请改用「双击开房.cmd」。':'直接打开网页时，存档仅保留在当前浏览器。';
 const recent=!area&&recentGame();$('recent').hidden=!recent;
 if(recent){$('recent').href=recent.href;$('recent').innerHTML=`最近打开 <b>${recent.name}</b>${arrow}`}
 if(focus){window.scrollTo(0,0);$('heading').focus({preventScroll:true})}
 if(location.hash==='#casual')$('casual')?.scrollIntoView({block:'start'});
}
$('shuffle').onclick=()=>{
 // 不随机进入长篇远征或启动战斗，让玩家有机会先看规则。
 const last=recentGame();
 const pool=areas.filter(a=>['versus','squad'].includes(a.id)).flatMap(a=>a.items).filter(m=>m!==last);
 const next=pool[Math.floor(Math.random()*pool.length)];
 remember(next);location.hash=next.href;
};
addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!event.repeat&&!event.defaultPrevented&&!document.querySelector('dialog[open]')&&!document.fullscreenElement&&!$('sections').hidden)location.hash='home';
});
addEventListener('hashchange',()=>{
 manualBook.close();
 if(mainRoute(location.hash,hubRole).screen==='hub')renderDirectory(true);
});
renderDirectory();
