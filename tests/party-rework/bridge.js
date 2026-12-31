// 只用于同版隔离试玩。动作通过原小队 command、I 和 S；不创建额外服务器或持久化。
const refit=(()=>{
 const version='party-rework-v1',byId={0:arkRefit,3:trailRefit,4:gardenRefit,5:musicRefit};
 const game=()=>byId[s.mode],mine=()=>s.p.findIndex(p=>p.i===me),records=new Map();
 const state=()=>s.refit?.schema===version&&s.refit.mode===s.mode&&s.refit.match===s.match?s.refit:null;
 let held='',seq=0,session='',buttons,extra,guideBox,offset=0,beat=-1,calibration=null;
 // 同版 S 的私有子树内只发不可逆判定结果。音符、时值由同一种子生成，避免每秒反复发送整张谱。
 const published=new Map();let scoreSheet=null;
 function snapshot(source){
  const a=state();
  // 同版回环是广播房：不传整套航标或答案，接收端按同一局签号只展开本席与已公开的条目。
  if(a&&s.mode===3){const {signals,...r}=a.r;return {...source,refit:{...a,r}}}
  if(!a||s.mode!==5)return source;
  const {notes,...light}=a.r,ms=Math.round(light.t*1000),now=performance.now();
  if(s.phase==='play'&&!s.paused){
   if(!published.has(ms))published.set(ms,now);
   for(const [k,t] of published)if(ms-k>390||now-t>550)published.delete(k);
  }
  light.marks=notes.map(n=>n.grade+1).join('');
  return {...source,refit:{...a,r:light}};
 }
 function receive(){
  const a=state();
  if(a&&s.mode===3){
   const r=a.r;
   r.signals=trailRoutes.hints(r,mine());
  }
  if(!a||s.mode!==5){scoreSheet=null;return}
  const r=a.r;if(scoreSheet?.match!==s.match)scoreSheet={match:s.match,notes:musicEnsemble.start(r.crew.length,r.d,r.seed).notes};
  if(typeof r.marks!=='string'||r.marks.length!==scoreSheet.notes.length||/[^012]/.test(r.marks)){delete s.refit;return}
  r.notes=scoreSheet.notes;for(let j=0;j<r.notes.length;j++)r.notes[j].grade=Number(r.marks[j])-1;delete r.marks;
 }
 function stage(n){
  published.clear();
  const scenario=game(),seed=parseInt(s.match.slice(0,6),16),r=scenario.rules.start(n,partyGrade(s),seed);
  s.refit={schema:version,match:s.match,mode:s.mode,epoch:0,r};s.time=r.time;
  for(const [j,p] of s.p.entries()){const q=r.crew[j];p.x=q.x??600;p.y=q.y??330;q.seq=0;q.edge=0;q.repeat=0;q.bot=isBot(p)}
  dirty=true;
 }
 function resetSeat(i){
  const a=state(),j=s.p.findIndex(p=>p.i===i),p=a?.r.crew[j];if(!a||!p)return;
  p.edge=p.repeat=p.seq=0;p.pressed=false;p.holding=-1;p.offset=0;
  if(a.r.ready)a.r.ready=a.r.ready.filter(k=>k!==j);
  // 换代后旧包失效；仍在线的队员保持自己的在途动作。
  p.epoch=(p.epoch||0)+1;dirty=true;
 }
 function clear(){
  held='';keys.clear();finger=null;published.clear();
  if(!host||!state())return;
  s.refit.epoch++;for(const p of s.refit.r.crew){p.pressed=false;p.holding=-1;p.edge=p.repeat=0}
 }
 function command(i,x,y,cmd,k){
  const a=state(),j=s.p.findIndex(p=>p.i===i),p=a?.r.crew[j];if(!host||!a||!p||s.phase!=='play'||s.paused||isBot(s.p[j]))return false;
  const r=a.r,c=input[i];
  if(s.mode===0||s.mode===3){
   c.x=clamp(x,-1,1);c.y=clamp(y,-1,1);
   if(s.mode===3){
    const edge=Math.abs(x)>.4?(x<0?'left':'right'):Math.abs(y)>.4?(y<0?'preview':'mark'):'';
    if(edge&&p.edge!==edge)trailRoutes.act(r,j,edge);p.edge=edge;
   }
   if(!['dash','guard','q'].includes(cmd))return false;
   const op=s.mode===0?cmd:{dash:'spin',guard:'undo',q:'go'}[cmd];
   const ok=game().rules.act(r,j,op);if(!ok&&s.mode===0){p.deny=1.45;p.denied=op}dirty=true;return !!ok;
  }
  if(!Array.isArray(k)||k.length!==7||k[0]!==version||k[1]!==a.match||k[2]!==a.epoch||k[3]!== (p.epoch||0)||!Number.isSafeInteger(k[4])||k[4]<=p.seq||k[4]>2147483647)return false;
  const [, , , ,number,stamp,arg]=k;
  if(s.mode===4){
   if(j!==r.turn||stamp!==r.serial||!['dash','guard','q'].includes(cmd))return false;
   const op=cmd==='guard'?'rotate':cmd==='q'?'seed':arg;
   if(!['rotate','seed','place','harvest','left','right','up','down'].includes(op)||cmd==='dash'&&['rotate','seed'].includes(op))return false;
   p.seq=number;const ok=gardenHouse.act(r,j,op,stamp);if(!ok)p.deny=.5;dirty=true;return ok;
  }
  // 两个时间都是当前局毫秒。按实际显示的房主拍面算往返年龄，不以收包时刻代替击键。
  if(s.mode!==5||!['dash','guard'].includes(cmd)||!Number.isSafeInteger(stamp)||!Number.isSafeInteger(arg)||Math.abs(arg)>140)return false;
  const seen=stamp+arg,age=r.t-seen/1000;
  // 远端必须实际收到过当前局的一个拍面；按房主单调时钟测发布到输入回来的时间。
  // 使用这条回路实测的年龄，而不是相信客户端声明的网络延迟或判定结果。
  const elapsed=i?performance.now()-published.get(seen):0;
  if(!Number.isFinite(elapsed)||elapsed>420||!i&&seen!==Math.round(r.t*1000))return false;
  if(seen<0||age<-.002||age>.37||seen<Math.round(p.last*1000)||stamp<(p.lastStamp??-150))return false;
  p.seq=number;p.lastStamp=stamp;p.offset=arg/1000;p.delay=Math.round(elapsed);
  const ok=musicEnsemble.play(r,j,cmd==='dash',seen/1000);dirty=true;return ok;
 }
 function tick(dt){
  const a=state();if(!a)return;const {r}=a,api=game().rules;
  for(const [j,p] of s.p.entries()){
   const q=r.crew[j],c=input[p.i],bot=isBot(p);
   if(q.bot!==bot){q.bot=bot;q.holding=-1;q.pressed=false;q.offset=0}
   if(bot){if(!s.mode)api.bot(r,j,dt);else if(s.mode===3)api.bot(r,j,s.p.some(player=>!isBot(player)));else api.bot(r,j)}
   else if(!s.mode)api.move(r,q,c.x,c.y,dt);
   if(q.deny>0)q.deny=Math.max(0,q.deny-dt);
   if(!s.mode){p.x=q.x;p.y=q.y}p.score=q.points;
  }
  api.tick(r,dt);s.time=Math.max(0,r.time);
  if(r.done&&s.phase==='play'){
   s.p.forEach((p,j)=>p.score=r.crew[j].points);end(r.done===1?s.p.map(p=>p.i):[],game().ending(r));
  }
 }
 function record(){
  if(!state()||s.phase!=='end')return;
  for(const p of s.p)if(p.id&&(host||p.i===me&&!isBot(p))){
   const key=s.match+':'+p.i;if(!records.has(key))records.set(key,{ruleset:version,mode:s.mode,match:s.match,seat:p.i,result:s.winners.includes(p.i)?'won':'lost'});
  }
 }
 function history(){
  const all=[...records.values()].filter(q=>q.seat===me),p=document.createElement('div');
  p.textContent=`新版合作 · 本次试玩 ${all.length} 场 · ${all.filter(v=>v.result==='won').length} 胜（旧履历另列）`;$('history').prepend(p);
 }
 function finish(board,watched){
  record();board.classList.add('crewResult');board.innerHTML='<h1></h1><p></p><section></section><p>同队共享成败 · 本轮仅记在新版试玩栏</p>';
  board.querySelector('h1').textContent=watched?'本局结束':s.winners.length?'全队完成！':'下次再来';board.querySelector('p').textContent=s.reason;
  for(const p of s.p){
   const card=document.createElement('article'),name=document.createElement('b');card.style.setProperty('--c',inks[p.i]);
   card.innerHTML=faceArt(s.winners.length?5:3);name.append(lobbySeatLabel(p.i,!p.id?'AI':p.i===me?'你':looks[p.skin][0]));
   card.append(name,document.createTextNode(`贡献 ${p.score}`));board.querySelector('section').append(card);
  }
 }
 function press(cmd,arg='place'){
  const a=state(),j=mine(),p=a?.r.crew[j];if(!p||!netReady||s.phase!=='play'||s.paused||isBot(s.p[j]))return;
  if(s.mode===0||s.mode===3){intent(cmd);return}
  if(s.mode===5&&cmd!=='dash'&&cmd!=='guard')return;
  const music=s.mode===5,stamp=music?Math.round(a.r.t*1000)-offset:a.r.serial;
  const seqNo=seq=Math.max(p.seq,seq)+1;
  intent(cmd,[version,a.match,a.epoch,p.epoch||0,seqNo,stamp,music?offset:arg]);
 }
 function hit(id,down){
  if(down){if(held||s.paused||s.phase!=='play')return;held=id;initAudio();press('dash');tone(256,.065,.055,101)}
  else if(held===id){held='';press('guard')}
 }
 const directions={KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'};
 function key(e,up=false){
  if(!game()||!active())return false;
  if(!state())return true;
  const k=e.code,cmd={KeyQ:'q',KeyE:'guard',Space:'dash',ShiftLeft:'dash',ShiftRight:'dash'}[k];
  if(!cmd&&!directions[k]&&k!=='KeyR')return false;
  e.preventDefault();if(e.repeat||s.paused)return true;
  if(s.mode===5){if(k==='Space'||k==='KeyD')hit(k,!up);return true}
  if(directions[k]){
   if(s.mode===4){if(!up)press('dash',directions[k]);return true}
   if(up)keys.delete(k);else keys.add(k);intent();return true;
  }
  if(!up){if(cmd)press(cmd);else if(k==='KeyR'&&s.mode===4)press('dash','harvest')}
  return true;
 }
 function direction(op){
  if(s.mode===4)return press('dash',op);
  const a=op==='left'?[-1,0]:op==='right'?[1,0]:op==='up'?[0,-1]:[0,1];
  for(const v of [[...a,'',0],[0,0,'',0]]){if(host)command(me,...v);else send('I'+JSON.stringify(v))}
 }
 function point(e){
  const a=state();if(!a)return !!game();if(!s.mode)return false;
  if(s.phase!=='play'||s.paused||mine()<0)return true;
  if(s.mode===5){C.setPointerCapture(e.pointerId);hit(e.pointerId,true);return true}
  const b=C.getBoundingClientRect(),x=(e.clientX-b.left)*W/b.width,y=(e.clientY-b.top)*H/b.height;
  const p=a.r.crew[mine()];if(!p)return true;
  if(s.mode===4){
   const pos=game().cell(x,y);if(!pos)return true;
   for(const [axis,A,B] of [['x','left','right'],['y','up','down']]){
    const n=pos[axis]-p[axis];for(let j=0;j<Math.abs(n);j++)direction(n>0?B:A);
   }
  }else{
   const k=game().pick(a.r,x,y);if(k===-1)return true;const n=k-p.cursor;
   if(!n)press('dash');else for(let j=0;j<Math.abs(n);j++)direction(n>0?'right':'left');
  }
  return true;
 }
 function draw(t){
  const a=state(),scenario=game();if(!a){rr(0,0,W,H,0,'#0d192e');text('版本不一致，请与房主使用同版试玩',600,330,34,amber);return}
  g.save();g.lineJoin=g.lineCap='round';scenario.draw(a.r,t,mine());
  if(s.phase==='count'||s.paused){
   rr(0,0,W,H,0,'#04091a91');rr(215,223,770,212,34,'#08142bf9','#62d9c5',2);
   text(s.paused?'已暂停':scenario.name,600,269,32,mint);text(s.paused?'Ⅱ':Math.ceil(s.wait),600,333,58,amber);
   text(s.paused?'房主恢复后继续':scenario.brief,600,394,23,'#ecf9ff');
  }
  g.restore();
 }
 function guide(){
  const a=game();guideBox.replaceChildren();const close=button('返回',()=>guideBox.close());guideBox.append(close);
  for(const line of [a.name,...a.help]){const p=document.createElement('p');p.textContent=line;guideBox.append(p)}guideBox.showModal();
 }
 function calibrate(){
  if(calibration)return;
  initAudio();const taps=[],period=570,start=performance.now()+660;
  guideBox.replaceChildren();const btn=button('跟随闪光轻点 6 次',()=>{
   const dt=performance.now()-start,beat=Math.round(dt/period);if(beat<0||taps.some(a=>a[0]===beat))return;
   taps.push([beat,(dt-beat*period)/1000]);if(taps.length>=6){offset=Math.round(musicEnsemble.calibrate(taps.map(a=>a[1]))*1000);guideBox.close()}
  });btn.style.cssText='font-size:22px;width:100%;height:128px';guideBox.append(btn,button('取消',()=>guideBox.close()));guideBox.showModal();
  let last=-1;const pulse=()=>{if(!guideBox.open||s.phase!=='lobby'||s.mode!==5){guideBox.close();calibration=null;return}
   const i=Math.floor((performance.now()-start)/period);if(i>last){last=i;tone(440,.08,.07,140);btn.animate([{background:'#3ffed9'},{background:'#17435e'}],{duration:300});btn.textContent='跟随闪光轻点 · '+taps.length+'/6'}
   calibration=requestAnimationFrame(pulse);
  };calibration=requestAnimationFrame(pulse);
 }
 function update(){
  const scenario=game(),a=state(),id=[s.match,s.mode,s.phase,+s.paused,+netReady,a?.epoch,a?.r.crew[mine()]?.epoch].join('|');
  if(id!==session){if(scenario){keys.clear();finger=null}if(s.phase!=='end')$('results').classList.remove('crewResult');held='';beat=-1;session=id;if(guideBox?.open&&s.phase!=='lobby'&&!s.paused)guideBox.close()}
  const write=(el,label)=>{if(el.textContent!==label)el.textContent=label};
  document.body.classList.toggle('crewPlay',!!scenario&&active());
  document.body.classList.toggle('crewLobby',!!scenario&&s.phase==='lobby');
  if(!scenario||!active()){
   if(!extra.hidden)extra.hidden=true;if(buttons[0].dataset.crew){for(const b of buttons){b.hidden=false;delete b.dataset.crew}buttons[0].textContent='冲刺 Space';buttons[1].textContent='护盾 E'}
   if(!scenario)return;
  }
  if(s.phase==='lobby'){
   write($('roomTip'),scenario.name+' · 同队协作');write($('explain'),scenario.brief);write($('trait'),scenario.keys);
   if(s.mode===5){let b=$('crewCalibrate');if(!b){b=button('',calibrate);b.id='crewCalibrate';$('config').append(b)}write(b,'节奏校准 '+offset+' ms')}
   return;
  }
  if(!active())return;
  if(!a){$('actions').hidden=extra.hidden=true;write($('keysHint'),'请与房主使用同版试玩');return}
  write($('keysHint'),scenario.keys);$('actions').hidden=mine()<0||isBot(pilot(me))||s.paused;
  const labels=scenario.buttons(a.r,mine());if(!buttons[0].dataset.crew)buttons[0].dataset.crew="1";if(extra.dataset.mode!==String(s.mode))extra.dataset.mode=String(s.mode);
  for(const [i,b] of buttons.entries()){if(b.hidden===!!labels[i])b.hidden=!labels[i];if(labels[i])write(b,labels[i])}
  const hideExtra=!labels[3]||$('actions').hidden;if(extra.hidden!==hideExtra)extra.hidden=hideExtra;
  if(s.mode===5){const n=Math.floor((a.r.t-2.2)/a.r.beat+1e-5);if(beat!==n){beat=n;if(n>=-3&&s.phase==='play'&&!s.paused)tone(n%4?131:226,.08,.047,59)}}
 }
 // 卡片沿用原插画的兔兔和配色，画出新目标，避免仍在招募打守卫的玩家。
 function cards(){
  for(const [key,v] of Object.entries(byId)){
   const id=Number(key),el=$('modes').children[id],b=el.querySelector('b'),sub=document.createElement('em');
   sub.textContent=({0:'舱内协作',3:'航线推理',4:'轮流拼放',5:'按拍交接'})[id];b.replaceChildren(modeNames[id],sub);
   el.querySelector('span').textContent=v.brief;
   paint(el.querySelector('canvas'),()=>{
    const c=accents[id];g.setTransform(2,0,0,2,0,0);rr(0,0,376,136,0,grad(0,0,376,136,'#071a38',c+'42'));glow(225,64,175,c+'64');
    for(let j=0;j<42;j++){const x=(j*79)%376,y=j*j*41%136;disk(x,y,.6+j%3,'#ecffff68');if(j%7===0)glint(x,y,6,c)}
    if(!id){
     for(let j=0;j<3;j++){rr(183+46*j,31,39,77,10,'#16324d','#6999a6',2);for(let k=0;k<5;k++)rr(190+46*j,40+k*12,25,8,3,j!==1?mint:k<2?pink:'#243f59')}
     local(233,75,-.54,1,()=>{rr(-9,0,18,55,7,'#ffe1a2','#29233c',3);path('M-8 0Q-32 -15 -11 -35L-8 -15H8L11 -35Q32 -15 8 0Z',amber,'#29233c',3)});
    }else if(id===3){
     for(const [y,tint] of [[37,cyan],[96,amber]]){path(`M150 ${y}H210L269 ${133-y}H340`,null,tint,4);for(const x of [209,268])disk(x,x===209?y:133-y,8,'#142452',tint,3);local(313,133-y,0,.95,()=>path('M-12 -15L19 0 -12 15 -7 0Z',tint,'#fff',2))}
    }else if(id===4){
     for(let j=0;j<8;j++){const x=187+39*(j%4),y=49+40*(j>>2);rr(x-18,y-18,36,36,8,'#734039','#ecb67f',2);if(j===4)continue;for(let k=0;k<5;k++)disk(x+8*Math.sin(k*TAU/5),y+8*Math.cos(k*TAU/5),6,[pink,cyan,amber][j%3]);disk(x,y,5,'#fff8a4')}
    }else{
     for(let j=0;j<4;j++){const x=188+j*41,tint=inks[j];line(x,0,x,136,tint+'65',5);disk(x,101,14,'#15192e',tint,4);rr(x-15,15+j*16,30,j===1?39:12,6,tint,'#fff',1.7)}
    }
    rabbit(0,78,92,.44,1,.17,.7,true,id);rabbit(1,131,62,.29,1,.12,.4,true,(id+2)%8);
   });
  }
 }
 function bind(){
  cards();
  buttons=[$('dash'),$('shield'),$('ability')];extra=document.createElement('span');extra.id='crewKeys';$('actions').after(extra);
  for(const [op,name] of [['up','预演'],['down','标记'],['harvest','收获']]){
   const b=button(name,()=>op==='harvest'?press('dash','harvest'):direction(op));b.dataset.extra=op;extra.append(b);
  }
  guideBox=document.createElement('dialog');guideBox.id='crewGuide';document.body.append(guideBox);
  const style=document.createElement('style');style.textContent=crewStyle;document.head.append(style);
  for(const el of [C,$('dash')]){
   if(el!==C)el.addEventListener('pointerdown',e=>{if(s.mode===5&&state()){el.setPointerCapture(e.pointerId);hit(e.pointerId,true)}});
   for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,e=>{if(s.mode===5)hit(e.pointerId,false)});
  }
  addEventListener('blur',()=>{if(!state())return;if(held)hit(held,false);keys.clear();finger=null;intent()});
 }
 for(const [id,scenario] of Object.entries(byId))partyRules[id]={...scenario,cooperative:true,stage,tick};
 return {snapshot,receive,game,command,record,records:()=>[...records.values()],finish,history,resetSeat,clear,press,key,point,draw,update,guide,bind};
})();
const crewStyle=`
#crewGuide{width:min(560px,94vw);max-height:94dvh;padding:22px;background:#12213b;color:#dcecff;border:1px solid #5bd8cb;border-radius:20px;font-size:16px;line-height:1.6}
#crewGuide::backdrop{background:#040919bf} #crewGuide button{min-height:44px} #crewGuide p:first-of-type{color:#7bffde;font-weight:bold;font-size:24px}
#crewKeys:not([hidden]){display:flex;gap:5px}#crewKeys button,.crewPlay #actions button{touch-action:none;min-height:44px}
.crewPlay #actions:not([hidden]){display:flex;gap:6px}.crewPlay #controls{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}
.crewPlay #field{touch-action:none}.crewPlay #actions button[hidden],#crewKeys[hidden]{display:none!important}
.crewPlay:has([data-extra]) #crewKeys[data-mode="3"] [data-extra=harvest],#crewKeys[data-mode="4"] :not([data-extra=harvest]){display:none}
body.crewPlay #keysHint{flex:1 1 0;min-width:0;line-height:1.35;text-wrap:balance}
body.crewPlay #actions #dash{background:linear-gradient(135deg,#89ffdb,#43cab9);border-color:#adffef;color:#071f2d;font-weight:900}
body.crewPlay #actions button:active,body.crewPlay #crewKeys button:active{transform:scale(.95);filter:brightness(1.25)}
body.crewPlay #controls #crewKeys:not([hidden]){display:flex}
body.crewPlay #status:not([hidden]){position:fixed;z-index:5;inset:12% auto auto 50%;transform:translateX(-50%);pointer-events:none}
body.playing #results.crewResult>section{margin:3.5cqw auto 2cqw}
body.playing #results.crewResult article{display:grid;justify-items:center;padding:1.2cqw;gap:.35cqw;background:#111e36}
body.playing #results.crewResult article svg{width:9cqw;height:9cqw}
body.playing #results.crewResult p{font-size:max(10px,1.8cqw)}
body.playing #results.crewResult button{font-size:max(12px,1.7cqw);min-height:34px}
@media(max-height:545px) and (orientation:landscape){
 /* 预览准备页不再上下重复同一句简介。先露出开局键，队形和八个外观仍可往下看。 */
 body.crewLobby #lobby.single{display:grid;grid-template-columns:minmax(0,1fr) minmax(242px,.82fr);gap:6px 12px;align-items:center}
 body.crewLobby #lobby.single>:is(.bar,article){grid-column:1/-1}
 body.crewLobby #lobby.single #modes{grid-column:1;grid-row:2/4;margin:0;min-width:0}
 body.crewLobby #lobby.single #modes button[aria-pressed="true"]:not([hidden]){display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:62px auto;align-items:center;padding:0}
 body.crewLobby #lobby.single #modes canvas{grid-area:1/1;object-fit:contain;height:62px;width:100%;min-width:0}
 body.crewLobby #lobby.single #modes b{grid-area:1/2;padding:2px 12px 0 0;margin:0;font-size:17px}
 body.crewLobby #lobby.single #modes em{display:block;font-size:12px;margin:0}
 body.crewLobby #lobby.single #modes span{grid-area:2/1/3/3;white-space:normal;margin:0;font-size:12px;line-height:1.4;padding:1px 8px 6px}
 body.crewLobby #lobby.single #gradeBar{grid-column:2;grid-row:2;margin:0;gap:4px;padding:0;flex-wrap:wrap}
 body.crewLobby #lobby.single #setup{grid-column:2;grid-row:3;min-height:0;justify-content:flex-start;padding:0;gap:4px}
 body.crewLobby #lobby.single #explain{display:none}
 body.crewLobby #lobby.single #config{flex-wrap:wrap;gap:4px}
 body.crewLobby #lobby.single #config button{min-height:36px;padding:5px 7px;font-size:12px}
 body.crewLobby #lobby.single #launch{grid-row:4;margin:0;flex-wrap:nowrap;gap:5px}
 body.crewLobby #lobby.single #launchButtons{width:auto;flex:0 1 auto}body.crewLobby #lobby.single #start{min-width:145px;min-height:44px;margin:0;font-size:16px}
 body.crewLobby #lobby.single #lane{min-width:0;flex:1}body.crewLobby #lobby.single #linkZone select{width:min(30vw,234px)}
 body.playing.crewPlay{padding:0;overflow:hidden}
 body.playing.crewPlay #shell{padding:0;width:min(100vw,calc((100dvh - 49px)*1.81818 + 108px));position:relative;display:grid;grid-template-columns:minmax(0,1fr) 102px;grid-template-rows:44px auto;gap:3px}
 body.crewPlay #shell header{grid-column:1/-1;margin:0;justify-content:flex-start;height:44px}
 body.crewPlay #shell header nav{margin:0;gap:4px}body.crewPlay #shell header nav button{min-height:36px}
 body.crewPlay #shell header .logo,body.crewPlay #keysHint{display:none}
 body.crewPlay #arena{width:100%;align-self:center;border-radius:14px}
 body.crewPlay #controls{width:100%;justify-content:center;align-content:center;gap:4px;margin:0}
 body.crewPlay #controls #faces,body.crewPlay #controls #hush{position:absolute;top:3px;height:38px;right:65px;gap:3px;flex-wrap:nowrap;order:0}
 body.crewPlay #controls #hush{right:2px;padding:4px;font-size:11px}
 body.crewPlay #controls #faces button{width:clamp(32px,5.6vw,45px);height:38px;justify-content:center;padding:1px}
 body.crewPlay #controls #faces svg{width:clamp(20px,3.5vw,26px);height:auto}
 body.crewPlay #shell:has(#abandon:not([hidden])) #controls :is(#faces,#hush){display:none}
 body.crewPlay #controls :is(#actions,#crewKeys){width:100%;flex-direction:column;gap:4px}
 body.crewPlay #controls :is(#actions,#crewKeys) button{width:100%;min-width:0;margin:0;font-size:14px;padding:3px;min-height:clamp(44px,14dvh,62px)}
 body.crewPlay #actions:has(#ability[hidden]) #dash{height:40dvh;font-size:16px}
}
@media(max-height:345px) and (orientation:landscape){body.playing #results.crewResult>section{margin:1cqw auto}body.playing #results.crewResult{padding-top:1cqw}}
`;
