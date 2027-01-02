// 从第一帧起，同一个 canvas 固定在菜单下。模态层只拦输入，交接时不换父节点、不开新上下文。
function bunnyLanding(page,shot,canvas,layer){
 const body=document.body,css=document.createElement('style'),id=k=>document.getElementById(k);
 const seat=shot.seat,duel=page==='duel',ai=page==='ai';
 const box=el=>el?.getBoundingClientRect();
 const arena=duel?id('board'):ai?id('shade'):id('arena');
 if(!arena)throw Error('结果容器缺失');
 css.textContent=`
 .flight-guard::backdrop{background:transparent!important;backdrop-filter:none!important}
 body[data-landing]{isolation:isolate}
 .flight-stage{position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;z-index:-1;pointer-events:none;overflow:hidden}
 .flight-stage canvas{width:100%!important;height:100%!important;filter:none!important;opacity:1!important;max-height:none!important;max-width:none!important}
 body[data-landing] :is(main,#board,.stampFrame,#arena,#shade,#app,#results){background:transparent!important;backdrop-filter:none!important;box-shadow:none!important}
 body[data-landing] #board:after{display:none}
 body[data-landing] #field,body[data-landing=ai] :is(#guide,#stage,#app>header){visibility:hidden!important}
 body[data-landing=party] #results{background:radial-gradient(ellipse at center,#121c34ad,transparent 83%)!important}
 body[data-landing] .flight-bit{opacity:0;transition:none!important;animation:none!important;will-change:opacity}
 body[data-landing] .flight-fold{display:none!important}
 body[data-landing=duel] #menu{background:none!important}
 body[data-landing=duel] #menu .name{background:#101b3ad6;border-radius:16px;padding-inline:.9cqw;font-size:clamp(12px,1.72cqw,22px)}
 body[data-landing=duel] #menu #vs{color:#fff8da;transform:none;text-shadow:0 2px 4px #0d1b39;top:43%;font-size:clamp(23px,6.4cqw,86px)}
 body[data-landing=duel] #menu #title{filter:none;text-shadow:0 2px 3px #18244d;transform:none;top:10%;font-size:clamp(22px,5.1cqw,66px)}
 body[data-landing=duel] #menu #subtitle{top:29%;font-size:clamp(12px,1.5cqw,19px)}
 body[data-landing=duel] #menu #actions{top:79%;bottom:auto;align-items:center}
 body[data-landing=duel] #actions .action{min-height:44px;box-shadow:none;animation:none;filter:none}
 body[data-landing=duel] #menu #hint{top:auto;bottom:1.5%;font-size:clamp(11px,1.6cqw,16px);white-space:nowrap}
 body[data-landing=duel] #menu #hint:empty{display:none}
 body[data-landing=duel] main{width:min(1080px,95vw,calc((100dvh - 104px)*1.818))}
 @media(max-height:540px){
  body[data-landing=duel]:not(.touchDuel) main{min-width:0;width:min(95vw,calc((100dvh - 76px)*1.818))}
  body[data-landing=duel] #menu #hint{display:none}
  body[data-landing=duel] #menu #actions{top:auto;bottom:2%}
 }
 @media(orientation:landscape){body[data-landing=duel].touchDuel main{width:100%}}
 body[data-landing=ai] #shade:not([hidden]){display:block!important;position:fixed!important;inset:0!important;padding:0!important;isolation:isolate;overflow:hidden;animation:none!important}
 body[data-landing=ai] #shade .panel{display:block!important;position:absolute;inset:0;max-width:none;max-height:none;width:100%!important;height:100%;margin:0;padding:0!important;border:0;box-shadow:none;overflow:visible;background:transparent;animation:none;transform:none;color:#f8fbff}
 body[data-landing=ai] #shade .panel::before,body[data-landing=ai] #shade .panel::after{display:none}
 body[data-landing=ai] #shade :where(#eyeline,#endTitle,#finalScore,.row,#continue,.flight-call){position:absolute;inset:auto;left:50%;transform:translateX(-50%);margin:0;white-space:nowrap;width:auto;letter-spacing:0}
 body[data-landing=ai] #shade #eyeline{top:6%;font:700 clamp(12px,2dvh,18px)/1.25 system-ui;letter-spacing:.07em;color:#ffdda3}
 body[data-landing=ai] #shade #endTitle{top:13%;font:900 clamp(24px,7.8dvh,62px)/1.2 system-ui;text-shadow:0 2px 4px #121b39;color:#fff7db}
 body[data-landing=ai] #shade #finalScore{top:32%;gap:.25em;font:900 clamp(34px,min(15dvh,12vw),104px)/1.05 system-ui;color:#8dffef;text-shadow:0 2px 4px #101a39}
 body[data-landing=ai] #shade #finalScore span{color:#8dffef}body[data-landing=ai] #shade #finalScore b{color:#ffb397}body[data-landing=ai] #shade #finalScore i{color:#fff7db}
 body[data-landing=ai] #shade .flight-call{position:absolute;transform:translateX(-50%);top:62%;padding:4px 12px;border-radius:14px;background:#0c1e3edc;font:800 clamp(12px,2.4dvh,19px)/1.2 system-ui;color:#acfef1}
 body[data-landing=ai] #shade .flight-call.rival{color:#ffc4b2}
 body[data-landing=ai] #shade #continue,body[data-landing=ai] #shade #home,body[data-landing] .flight-more,body[data-landing] .flight-close{font:800 clamp(13px,2.4dvh,17px)/1 system-ui;color:#e2f0ff;border-radius:16px;border:1px solid #8fafcf99;background:#122844e8;cursor:pointer;box-shadow:none;clip-path:none;min-width:0;min-height:44px;height:clamp(44px,7dvh,56px);padding:0 16px;white-space:nowrap}
 body[data-landing=ai] #shade .row{position:absolute;left:auto;right:calc(50% + 6px);bottom:6%;transform:none;display:flex;gap:0}
 body[data-landing=ai] #shade #continue{left:calc(50% + 6px);bottom:6%;transform:none;width:clamp(130px,21vw,235px);background:#ffce79;color:#212742;border-color:#ffecbb;justify-content:center}
 body[data-landing=ai] #shade #continue :is(svg,kbd),body[data-landing=ai] #shade #continue:before,body[data-landing=ai] #shade #continue:after{display:none}
 body[data-landing] .flight-more{position:absolute;z-index:9;right:max(2%,env(safe-area-inset-right));bottom:5%;pointer-events:auto;padding:0 12px;color:#a6f6ea}
 body[data-landing=duel] .flight-more{left:50%;right:auto;bottom:23%;transform:translateX(-50%);background:#10213ac9}
 body[data-landing] .flight-details{margin:auto;width:min(94vw,600px);max-height:92dvh;overflow:auto;overflow-x:hidden;overscroll-behavior:contain;padding:16px;border-radius:22px;border:1px solid #89e7e878;background:#101e37;color:#f1f4ff;box-shadow:0 12px 44px #07102080;font:500 14px/1.5 system-ui}
 body[data-landing] .flight-details::backdrop{background:#070c1caa}
 body[data-landing] .flight-details .flight-close{float:right;margin-bottom:6px;position:sticky;top:0;z-index:6;background:#112942}
 body[data-landing] .flight-details h3{margin:0;line-height:44px;color:#a6f6ea}
 body[data-landing] .flight-details #podium:not([hidden]){display:flex;position:relative;inset:auto;max-width:100%;width:100%;clear:both}
 body[data-landing] .flight-details .finishSlot{width:45%;max-width:240px}body[data-landing] .flight-details .finishSlot:before{inset:-18% -4%}
 body[data-landing] .flight-details #mic:not([hidden]){position:relative;inset:auto;display:block;width:100%;margin:10px auto;background:none;box-shadow:none;padding:6px 0;max-height:none}
 body[data-landing] .flight-details :is(.stats,#rounds){display:flex;gap:10px;justify-content:space-around;flex-wrap:wrap;margin:8px 0}
 body[data-landing] .flight-details :is(#seeHelp,#endBook){min-height:44px;color:#ffe2aa;border:0;background:transparent;margin:0 8px}
 body[data-landing] .flight-details button,body[data-landing] .flight-details #mic button{min-height:44px}
 body[data-landing] .flight-details #mic{padding-inline:8px;box-sizing:border-box;overflow:visible}
 body[data-landing] .flight-details #lines{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
 body[data-landing] .flight-details #lines button{white-space:normal;font-size:13px;padding:5px 8px}
 @media(max-height:460px){
  body[data-landing] .flight-details{padding:8px 14px;max-height:96dvh;width:min(96vw,750px)}
  body[data-landing] .flight-details .finishSlot{max-width:155px}
  body[data-landing] .flight-details #mic:not([hidden]){margin-top:2px;padding:2px 8px}
  body[data-landing] .flight-details #lines{grid-template-columns:repeat(4,minmax(0,1fr))}
  body[data-landing] .flight-details #quotes{margin-block:1px}
 }
 @media(max-width:540px),(max-height:360px){
  body[data-landing=duel] .flight-more{top:0;bottom:auto;left:auto;right:0;transform:none;font-size:12px;padding:0 8px}
  body[data-landing=duel] #menu #actions{top:auto;bottom:1.5%;gap:6px}body[data-landing=duel] #menu .action{font-size:12px;min-width:0;padding-inline:9px}
 }
 @media(max-width:540px){
  body[data-landing=duel] #menu #hint{display:none}
  body[data-landing=duel] #menu .name{top:66%;background:#0d1835}
  body[data-landing=duel] #menu #title{top:9%}
  body[data-landing=duel] #menu .name :is(i,small,b){font-size:12px}
  body[data-landing=ai] #shade #finalScore{top:26%}body[data-landing=ai] .flight-more{right:50%;bottom:17%;transform:translateX(50%)}
  body[data-landing=ai] #shade .row,body[data-landing=ai] #shade #continue{bottom:7%}
 }
 `;
 const folded=[],calls=[];
 let more,details;
 function unfold(){
  for(const [node,at] of folded)if(at.parentNode){at.replaceWith(node);node.classList.add('flight-fold')}
  more?.setAttribute('aria-expanded','false');
 }
 if(duel||ai){
  more=document.createElement('button');more.type='button';more.className='flight-more';more.textContent=ai?'战报 · 表情':'对局表情';
  more.setAttribute('aria-haspopup','dialog');more.setAttribute('aria-expanded','false');
  details=document.createElement('dialog');details.className='flight-details';details.setAttribute('aria-label','对局详情');
  const close=document.createElement('button'),title=document.createElement('h3');
  close.className='flight-close';close.type='button';close.textContent='收起 ×';close.onclick=()=>details.close();
  title.textContent=ai?'航次战报':'对局表情';details.append(close,title);body.append(details);arena.append(more);
  for(const el of document.querySelectorAll(ai?'#shade :is(.stats,#rounds,#podium,#mic,#endBook,#seeHelp)':'#mic,#podium')){
   el.classList.add('flight-fold');folded.push([el,document.createComment('战报原位')]);
  }
  if(!ai)queueMicrotask(()=>{more.hidden=!folded.some(([el])=>!el.hidden)});
  more.onclick=()=>{
   if(details.open)return;unfold();
   for(const [el,at] of folded){el.replaceWith(at);el.classList.remove('flight-fold');details.append(el)}
   more.setAttribute('aria-expanded','true');details.showModal();
  };
  details.onclose=()=>{if(!details.open)unfold()};
  if(ai)for(const i of [0,1]){
   const el=document.createElement('span');el.className='flight-call'+(i?' rival':'');el.textContent=i?'02　AI':'01　你';el.style.left=i?'80%':'20%';
   arena.querySelector('.panel').append(el);calls.push(el);
  }
 }
 const groups=[
  ['#eyebrow,#title,#subtitle,#eyeline,#endTitle,#results>h1',.21,.49],
  ['#vs,#finalScore,#results>section,#results>p,#dock>*',.23,.59],
  ['#menu .name,.flight-call',.36,.67],
  ['#actions,#hint,#controls,#results>.cta,#shade .row,#continue,main>header,main>footer,.linkbar,.flight-more',.60,.985]
 ];
 const bits=groups.map(([sel,a,b])=>({a,b,list:[...document.querySelectorAll(sel)]}));
 const opacity=new Map(),fades=[];
 for(const {list} of bits)for(const el of list)opacity.set(el,[el.style.opacity,el.style.getPropertyPriority('opacity')]);
 for(const {list} of bits)for(const el of list)el.classList.add('flight-bit');
 // 同一条文档时间线把交接交给合成器；跳过/低动态/收尾直接落到终值。
 // 预先建立透明关键帧与变换层，不在首个可见分数时才触发其后所有样式重算。
 function schedule(start,duration){
  if(!Element.prototype.animate||document.timeline?.currentTime==null)return;
  for(const group of bits){
   const at=u=>shot.handoff+(1-shot.handoff)*u;
   for(const el of group.list){
    const anim=el.animate([{opacity:0,offset:0},{opacity:0,offset:at(group.a),easing:'cubic-bezier(.333,0,.667,1)'},
     {opacity:1,offset:at(group.b)},{opacity:1,offset:1}],{duration,fill:'both'});
    anim.startTime=start;fades.push(anim);
   }
  }
 }
 function reveal(t){
  if(fades.length){if(t<1)return;for(const a of fades)a.cancel();fades.length=0}
  for(const group of bits){
   const f=Math.max(0,Math.min(1,(t-group.a)/(group.b-group.a))),value=(f*f*(3-2*f)).toFixed(3);
   if(group.value===value)continue;group.value=value;
   for(const el of group.list)el.style.setProperty('opacity',value);
  }
 }
 function measure(){
  const w=innerWidth,h=innerHeight,k=Math.min(w/1140,h/620);
  const frame=box(arena),slot=(x,y,size)=>({x:(x-w/2)/k,y:(y-h/2)/k,k:size/k});
  if(duel){
   const here=i=>box(id('tag'+i)?.closest('.name'));
   const at=i=>{const b=here(i);return b?.width?b.left+b.width/2:frame.left+frame.width*(i?.755:.245)};
   const y=here(seat)?.top||frame.top+frame.height*.7;
   const size=Math.min(frame.width/1640,frame.height/923);
   return {...slot(at(seat),y-135*size,size),other:slot(at(1-seat),y-147*size,size*1.08)};
  }
  if(ai){
   const k=Math.min(w/1200,h/850),y=.62*h;
   return {...slot(w*.2,y-132*k,k),other:slot(w*.8,y-151*k,k*1.65)};
  }
  // 四席按原结果卡的实际排列，而非按名次猜本人。无卡片的长航程落在界面外侧。
  const strip=id('results'),card=box(strip?.querySelector(`[data-flight-seat="${seat}"]`));
  const x=card?.width?card.x+card.width/2:frame.left+(seat%2?.85:.15)*frame.width;
  return slot(x,card?.width?card.top-23:frame.top+frame.height*.36,Math.min(frame.width/2850,frame.height/1860));
 }
 let cached;
 const release=()=>{
  for(const a of fades)a.cancel();
  if(details){details.onclose=null;if(details.open)details.close()}unfold();details?.remove();more?.remove();
  for(const el of calls)el.remove();for(const [el] of folded)el.classList.remove('flight-fold');
  for(const {list} of bits)for(const el of list){el.classList.remove('flight-bit');el.style.setProperty('opacity',...opacity.get(el))}
  delete body.dataset.landing;css.remove();
 };
 document.head.append(css);body.dataset.landing=page;(ai?arena:body).prepend(layer);reveal(0);
 function transfer(){if(!canvas.classList.contains('flight-sea'))canvas.classList.add('flight-sea')}
 return {measure:()=>cached??=measure(),invalidate(){cached=null},schedule,reveal,release,transfer,arena};
}
