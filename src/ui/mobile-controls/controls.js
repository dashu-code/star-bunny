// 每个页面只挂一份。没有额外帧循环、快照写入或第二套技能时钟。
function mountBunnyPad({page,read,send,wake,canvas}){
 if(!bunnyPads.coarse())return null;
 const doc=canvas.ownerDocument,body=doc.body,byId=id=>doc.getElementById(id);
 const abort=new AbortController(), on=(target,event,fn,capture=false)=>
  target.addEventListener(event,fn,{signal:abort.signal,capture});
 const layer=doc.createElement('div');layer.id='bunnyPad';layer.hidden=true;
 layer.innerHTML=`<div class="bp-system bp-left"></div><div class="bp-system bp-right"></div>
 <div class="bp-posture" aria-hidden="true"><b>星际兔兔</b><span>横过手机，放大对局画面</span></div>
 <div class="bp-drawer" hidden></div><div class="bp-deck" hidden></div><span class="bp-hint"></span>`;
 body.append(layer);body.dataset.bpPage=page;
 const find=name=>layer.querySelector('.bp-'+name),deck=find('deck'),drawer=find('drawer'),hint=find('hint');
 const glyphs={
  slash:'M3 20Q16 16 21 3L13 8l2 1Q12 15 3 20ZM3 13Q8 12 12 5M11 21Q19 18 21 12',
  dash:'M3 6h6l5 6-5 6H3l5-6zM14 5l7 7-7 7',
  shot:'M2 8h4M1 12h2m-1 4h4M14 4a8 8 0 1 0 .01 0M14 9l3 2-1 4h-4l-1-4zM14 9V4m-2 11-3 3m7-3 3 3',
  block:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM12 6v11M7 9v3m10-3v3',
  leap:'M4 13l8-9 8 9-8-3zM12 11v6m-5-2v4m10-4v4M5 22h14',
  heavy:'M6 4h12l3 6-5 5-8-2-5-4zM7 13l-4 7 4 1 4-6m4 3 1 3m3-5 3 2',
  nova:'M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM4 4l2 2m12 12 2 2m0-16-2 2M6 18l-2 2',
  face:'M7 10C1 1 9-1 10 9h4c1-10 9-8 3 1 9 5 3 12-5 12S-2 15 7 10ZM8 14v1m8-1v1m-6 2q2 2 4 0',
  left:'M15 4l-8 8 8 8',right:'M9 4l8 8-8 8'
 };
 const svg=key=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${glyphs[key]||key}"/></svg>`;
 find('posture').insertAdjacentHTML('afterbegin',svg('face'));
 const toggle=doc.createElement('button');toggle.type='button';toggle.className='bp-chat';
 toggle.innerHTML=svg('face');toggle.setAttribute('aria-label','对局表情');find('left').append(toggle);
 function emotes(show){drawer.hidden=!show;toggle.setAttribute('aria-expanded',String(show))}
 on(toggle,'click',()=>emotes(drawer.hidden));on(drawer,'click',()=>emotes(false));
 on(doc,'pointerdown',e=>{if(!drawer.hidden&&!drawer.contains(e.target)&&!toggle.contains(e.target))emotes(false)},true);
 // 搬动原按钮而不克隆：保留暂停、全屏的长按守卫、网络表情限速与屏蔽状态。
 const anchors=new Map();
 function dock(id,parent){
  const node=byId(id);if(!node)return;
  const marker=doc.createComment('bp:'+id);node.before(marker);anchors.set(node,marker);parent.append(node);
 }
 function restore(){for(const [node,marker] of anchors)marker.replaceWith(node);anchors.clear()}
 // 长按暂停会将按钮搬回原处。部分浏览器会把松手产生的 click 发给新露出的
 // 帮助、投票或再战按钮；只拦本次按压的合成 click，不锁下一次点击或键盘。
 let consumed=null;
 on(doc,'pointerdown',e=>{
  if(!e.isPrimary)return;
  consumed=deck.contains(e.target)||(!state?.paused&&layer.contains(e.target)&&e.target.closest('#pause'))?e.pointerId:null;
 },true);
 on(doc,'click',e=>{
  if(consumed===null||e.pointerId!==consumed)return;
  consumed=null;e.preventDefault();e.stopImmediatePropagation();
 },true);
 const stopTap=e=>{
  if(deck.contains(e.target)||(!state?.paused&&e.target.closest('#pause')))e.preventDefault();
 };
 layer.addEventListener('touchstart',stopTap,{passive:false,signal:abort.signal});
 function stage(show,overlay=false){
  restore();
  layer.hidden=!show;body.classList.toggle('bp-stage',show);emotes(false);
  if(show){
   dock('pause',find('right'));dock('full',find('right'));dock('sound',find('left'));
   if(page==='party'){dock('abandon',find('right'));dock('help',find('left'));dock('controls',drawer)}
   else dock('stickerTray',drawer);
  }else if(overlay){
   // 极夜的顶栏在暂停和结算时 inert，屏幕键必须跟随遮罩，不能困在全屏里。
   dock('full',byId('shade'));
  }
 }
 const held=new Map(),nodes=new Map();let state,layout='',stick,stickBox,boxes,ended=false;
 const port={axis:null,slash:false,sync,reset,unmount};
 function make(id,label){
  const b=doc.createElement('button');b.type='button';b.dataset.bp=id;b.tabIndex=-1;
  b.setAttribute('aria-label',label);nodes.set(id,b);deck.append(b);return b;
 }
 function build(model){
  nodes.clear();deck.replaceChildren();layout=deck.dataset.kind=model.kind;boxes=null;
  if(layout==='music'){
   for(const id of ['left','right'])make(id,id==='left'?'向左':'向右').innerHTML=svg(id);
  }else{
   stick=make('stick',layout==='ring'?'左右移动，下拉穿台':'移动');
   stick.innerHTML=`<i>${svg('left')}${svg('right')}${svg('right')}${layout==='ring'?'':svg('left')}</i><b>${svg('face')}</b>`;
   for(const a of model.buttons){
    const b=make(a.id,a.title);b.innerHTML='<i></i><span></span><strong></strong>';
   }
  }
 }
 function paint(a,count){
  const b=nodes.get(a.id),status=count&&a.id!=='slash'?'准备':a.status;
  if(b.dataset.icon!==a.icon){b.firstChild.innerHTML=svg(a.icon);b.dataset.icon=a.icon}
  if(b.children[1].textContent!==a.label){b.children[1].textContent=a.label;b.setAttribute('aria-label',a.title)}
  if(b.dataset.status!==status){
   b.dataset.status=status;b.lastChild.textContent=status;b.setAttribute('aria-disabled',String(!!status));
  }
 }
 function measure(){
  const c=canvas.getBoundingClientRect();if(!c.width||!c.height)return;
  boxes=[];
  for(const b of nodes.values()){
   const r=b.getBoundingClientRect();
   boxes.push({b,x:(r.x+r.width/2-c.x)*1200/c.width,y:(r.y+r.height/2-c.y)*660/c.height,
    dx:r.width*600/c.width+41,dy:r.height*330/c.height+54});
  }
 }
 function avoid(players){
  // 角色游到边角时只淡化相邻键，命中框绝不跟随角色跳动。几何只在布局变动时读取。
  if(!boxes)measure();
  for(const {b,x,y,dx,dy} of boxes||[]){
   const near=players.some(p=>Math.abs(p.x-x)<dx&&Math.abs((layout==='ring'?p.y-54:p.y)-y)<dy);
   b.classList.toggle('bp-near',near);
  }
 }
 function sync(){
  if(ended)return;
  const next=read();
  if(state?.key!==next.key||state?.paused!==next.paused){reset();emotes(false)}
  const overlay=page==='ai'&&(next.key==='pause'||next.key==='result');
  if(state?.stage!==next.stage||state?.overlay!==overlay)stage(next.stage,overlay);
  next.overlay=overlay;
  state=next;if(!next.stage)return;
  if(deck.hidden===next.open){deck.hidden=!next.open;boxes=null}
  if(hint.textContent!==(next.hint||''))hint.textContent=next.hint||'';
  const disabled=!!next.paused||!!byId('stickerTray')?.classList.contains('sleep');
  if(toggle.disabled!==disabled)toggle.disabled=disabled;
  if(!next.open)return;
  if(layout!==next.kind)build(next);
  for(const a of next.buttons)paint(a,next.count);
  avoid(next.players);
 }
 function steer(e,b){
  const r=(stickBox??=b.getBoundingClientRect()),x=(e.clientX-r.left)*2/r.width-1,y=(e.clientY-r.top)*2/r.height-1;
  const k=60/Math.max(1,Math.hypot(x,y));
  b.lastChild.style.translate=`${x*k}% ${y*k}%`;
  port.axis=bunnyPads.axis(layout,x,y);
 }
 function music(){
  const l=nodes.get('left').classList.contains('bp-down'),r=nodes.get('right').classList.contains('bp-down');
  port.axis=l||r?[+r-+l,0]:null;
 }
 function down(e){
  const b=e.target.closest('[data-bp]');if(!b||e.button!==0)return;
  e.preventDefault();sync();
  const id=b.dataset.bp;
  if(!state.open||nodes.get(id)!==b||held.has(e.pointerId)||b.classList.contains('bp-down')||
    b.getAttribute('aria-disabled')==='true'||doc.hidden||doc.querySelector('dialog[open]'))return;
  b.setPointerCapture(e.pointerId);held.set(e.pointerId,b);b.classList.add('bp-down');wake();
  if(id==='stick')steer(e,b);
  else if(layout==='music')music();
  else if(id==='slash')port.slash=true;
  send(id==='stick'||layout==='music'||state.count?'':id);
 }
 function move(e){
  const b=held.get(e.pointerId);if(!b||b!==stick)return;
  steer(e,b); // 引擎每帧取轴，网络版沿用原有发包节拍。
 }
 function release(id){
  const b=held.get(id);if(!b)return;
  held.delete(id);b.classList.remove('bp-down');
  if(b===stick){stickBox=null;port.axis=null;b.lastChild.style.translate=''}
  else if(layout==='music')music();
  else if(b.dataset.bp==='slash')port.slash=false;
  if(b.hasPointerCapture(id))b.releasePointerCapture(id);
  return b===stick||layout==='music'||b.dataset.bp==='slash';
 }
 function reset(){
  const dirty=port.axis!==null||port.slash;
  for(const id of held.keys())release(id);
  stickBox=null;boxes=null;if(dirty)send('');
 }
 function unmount(){
  if(ended)return;ended=true;reset();abort.abort();stage(false);layer.remove();delete body.dataset.bpPage;
 }
 on(deck,'pointerdown',down);on(deck,'pointermove',move);on(deck,'contextmenu',e=>e.preventDefault());
 for(const event of ['pointerup','pointercancel','lostpointercapture'])on(deck,event,e=>{if(release(e.pointerId))send('')});
 for(const event of ['blur','resize','orientationchange'])on(window,event,reset);
 on(doc,'visibilitychange',reset);on(doc,'fullscreenchange',reset);
 on(window,'pagehide',e=>e.persisted?reset():unmount());
 return port;
}
