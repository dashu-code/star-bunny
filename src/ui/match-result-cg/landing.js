// 终帧就是战报的场景。只接手背景与过渡，名字、胜局、战绩、在线状态和操作一直用原节点。
function bunnyLanding(page,shot,canvas){
 const body=document.body,css=document.createElement('style'),id=k=>document.getElementById(k);
 const seat=shot.seat,duel=page==='duel',ai=page==='ai';
 const box=el=>el?.getBoundingClientRect();
 const arena=duel?id('board'):ai?id('shade'):id('arena');
 if(!arena)throw Error('结果容器缺失');
 css.textContent=`
 .bunny-result-flight::backdrop{background:transparent!important;backdrop-filter:none!important}
 body[data-landing]{isolation:isolate}
 [data-landing] .flight-sea{position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;z-index:-1;pointer-events:none;max-width:none!important;max-height:none!important;border:0!important;border-radius:0!important;opacity:1!important;filter:none!important}
 body[data-landing] :is(main, #board, .stampFrame, #arena, #shade, #app, #results){background:transparent!important;backdrop-filter:none!important;box-shadow:none!important}
 body[data-landing] #board:after{display:none}
 body[data-landing] #field,body[data-landing=ai] :is(#guide,#stage,#app>header){visibility:hidden!important}
 body[data-landing] :is(#eyebrow,#title,#subtitle,#eyeline,#endTitle,#results>h1){opacity:var(--flight-label)!important}
 body[data-landing] :is(#vs,#finalScore,#results>section,#results>p,#dock>*,#shade .stats,#shade #rounds){opacity:var(--flight-points)!important}
 body[data-landing] :is(#menu .name,#podium){opacity:var(--flight-names)!important}
 body[data-landing] :is(#actions,#hint,#mic,#controls,#results>.cta,#shade .row,#continue,main>header,main>footer,#hubBack,.linkbar){opacity:var(--flight-keys)!important}
 body[data-landing] :is(#shade .panel,#dock){opacity:var(--flight-panel)!important}
 body[data-landing=party] #results{background:radial-gradient(ellipse at center,#121c34ad,transparent 83%)!important}
  body[data-landing=ai] #shade{isolation:isolate}
 body[data-landing=duel] #menu{background:none!important}
 body[data-landing=duel] #menu .name{background:#101b3ad6;border-radius:1cqw;padding-inline:.9cqw}
 body[data-landing=duel] #menu #vs{color:#fff8da;text-shadow:0 2px 12px #0d1b39,0 0 35px #0d1b3980}
 `;
 const vars=['panel','label','points','names','keys'];
 const windows=[[.21,.42],[.22,.5],[.3,.63],[.51,.81],[.77,1]];
 function reveal(t){
  for(const [i,name] of vars.entries()){
   const [lo,hi]=windows[i],f=Math.max(0,Math.min(1,(t-lo)/(hi-lo)));
   const value=(f*f*(3-2*f)).toFixed(3),key='--flight-'+name;
   if(body.style.getPropertyValue(key)!==value)body.style.setProperty(key,value);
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
   const panel=box(arena.querySelector('.panel')),flag=box(id('finish0'));
   if(panel?.left>105){const side=panel.left;return slot(side/2,Math.max(50,(flag?.top||h*.55)*.56),Math.min(side/437,h/1260))}
   return slot(w*.21,Math.max(33,(panel?.top||0)*.58),Math.min(w/1400,h/1740));
  }
  // 四席按原结果卡的实际排列，而非按名次猜本人。无卡片的长航程落在界面外侧。
  const strip=id('results'),card=box(strip?.querySelector(`[data-flight-seat="${seat}"]`));
  const x=card?.width?card.x+card.width/2:frame.left+(seat%2?.85:.15)*frame.width;
  return slot(x,card?.width?card.top-23:frame.top+frame.height*.36,Math.min(frame.width/2850,frame.height/1860));
 }
 const release=()=>{
  delete body.dataset.landing;css.remove();canvas.remove();
  for(const name of vars)body.style.removeProperty('--flight-'+name);
 };
 document.head.append(css);body.dataset.landing=page;reveal(0);
 // 从对话框移出同一张位图，不复制截图。直到换局才释放，缩放只重投影。
 function transfer(){if(!canvas.classList.contains('flight-sea')){canvas.className='flight-sea';(ai?arena:body).prepend(canvas)}}
 return {measure,reveal,release,transfer,arena};
}
