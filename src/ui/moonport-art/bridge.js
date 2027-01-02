// 战中只缩放场地，不缩按钮。窄屏将表情折到原操作区之外，回厅/暂停/转屏都能收起。
const bridge=(()=>{
 let compact=false,unit=23,summary,show,toggle,stamp='',previous;
 const color='#ffdb8b',ink='#0a1a2a',light='#ffeecb';
 const small=()=>compact;
 function close(){if(show){show=false;toggle.setAttribute('aria-expanded','false');document.body.classList.remove('facesOpen')}}
 function measure(){
  if(!compact)return;
  const rect=C.getBoundingClientRect();
  if(rect.width&&rect.height)unit=Math.max(23,Math.ceil(12.25*Math.max(W/rect.width,H/rect.height)));
 }
 function mount(){
  const shell=$('shell');
  summary=document.createElement('aside');summary.id='crewCompass';summary.hidden=true;
  for(const tag of ['strong','span','small'])summary.append(document.createElement(tag));
  $('arena').before(summary);
  toggle=document.createElement('button');toggle.id='crewFaces';toggle.type='button';toggle.textContent='表情';
  toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','faces hush');
  toggle.onclick=()=>{if(show)return close();show=true;toggle.setAttribute('aria-expanded','true');document.body.classList.add('facesOpen')};
  shell.querySelector('header').append(toggle);$('faces').addEventListener('click',close);$('hush').addEventListener('click',close);
  shell.addEventListener('pointerdown',e=>{if(!e.target.closest('#faces,#crewFaces,#hush'))close()});
  window.addEventListener('resize',()=>{close();measure()});
  // 进战、转屏及可用空间变化时测量，不在每个绘制帧强制读取布局。
  new ResizeObserver(measure).observe(C);
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&show){close();e.stopPropagation();e.preventDefault()}},true);
 }
 function sync(){
  if(!toggle)mount();
  const state=active()&&s.mode<6?(s.paused?'pause':s.phase):'';
  if(state!==previous){previous=state;close()}
  const on=!!state&&(innerWidth<1000||innerHeight<610);
  if(on!==compact){compact=on;close();document.body.classList.toggle('compactCrew',on);if(on)measure();else unit=23}
  const hide=!on||s.paused;if(toggle.hidden!==hide)toggle.hidden=hide;
  if(!on){if(!summary.hidden)summary.hidden=true;return}
  const label=show?'收起':'表情';if(toggle.textContent!==label)toggle.textContent=label;

 }
 function compass(who,goal,status){
  const key=[who,goal,status].join('/');if(summary.hidden)summary.hidden=false;
  if(key===stamp)return;stamp=key;
  for(const [j,v] of [who,goal,status].entries())if(summary.children[j].textContent!==v)summary.children[j].textContent=v;
 }
 // 顶条与脚条按字段的真实字宽留缝。编辑时只传短句，不以压扁或绘制省略号兜底。
 function bar(y,entries,h=80){
  const a=entries.filter(Boolean);rr(0,y-h/2,W,h,0,ink);
  const size=Math.max(30,unit);g.font='800 '+size+'px "Segoe UI","Microsoft YaHei UI",sans-serif';
  const widths=a.map(([msg])=>g.measureText(msg).width),gap=(W-56-widths.reduce((x,y)=>x+y,0))/Math.max(1,a.length-1);
  let x=28;
  a.forEach(([msg,c],j)=>{text(msg,x,y,size,c||'#f6fbff','left');x+=widths[j]+gap});
 }
 function seat(i,self,bot=false){return (i+1)+'P'+(self?' 你':bot?' AI':'')}
 function rush(){
  const p=pilot(me),mine=p&&!isBot(p),track=s.mode===1,blueSide=blue(me),team=blueSide?'蓝 →':'← 红';
  const time=s.ot?'加时 '+Math.ceil(12-s.overtime):s.time<10?s.time.toFixed(1)+'s':Math.ceil(s.time)+'s';
  const held=me===s.hot,margin=Math.round((s.cart?.x-600)/4.96);
  const call=!mine?'观战中':track?(blueSide?'进圈右推 →':'← 进圈左推'):held?(s.lock?'锁定 '+s.lock.toFixed(1)+'s':p.stun?'眩晕中':'碰人传核'):'避开 '+(s.hot+1)+'P';
  const title=!mine?'观战中':seat(me,true)+(track?' · '+team:' · '+p.score+' 分');
  const stat=track?'蓝 '+Math.max(0,margin)+'%  :  '+Math.max(0,-margin)+'% 红':'第 '+(s.stage+1)+'/6 轮';
  const timer=v=>v>0?v.toFixed(1):'✓';
  bar(41,[[title,mine?side(me):mint],[stat,color],[time,s.time<5?pink:light]],82);
  bar(622,[[call,held?pink:light],...(mine?[['冲刺 '+timer(p.cd),mint],['盾 '+timer(p.sd),cyan],['专属 '+timer(p.skin===5&&p.zone?0:p.qd),color]]:[])],76);
  compass(title,track?(s.push?(s.push>0?'蓝队推进 →':'← 红队推进'):'争夺车圈')+(s.boost?' · 加力 '+Math.ceil(s.boost)+'s':''):call,
   track?(mine?'我的推车时间 '+p.score+' 秒':'观战')+'  ·  抢金晶加力':s.p.map(q=>(q.i+1)+'P '+q.score+'分').join('   '));
 }
 function badges(){
  // 最后绘制，避免后画的同伴把自己的席标盖住。十字锚点仍跟随原来的判定坐标。
  const ordered=s.p.slice().sort((a,b)=>+(b.i===me)-+(a.i===me)),taken=[];
  for(const p of ordered){
   const {i,x,y}=p,self=i===me&&!isBot(p),c=side(i),w=unit*1.78,h=unit+10;
   const around=[[0,-61],[0,60],[-74,-44],[74,-44],[-74,44],[74,44],[0,-114],[0,114],[-114,0],[114,0],[-134,-86],[134,-86],[-134,86],[134,86]];
   let best,score=Infinity;
   for(const [dx,dy]of around){
    const X=clamp(x+dx,w/2+6,1194-w/2),Y=clamp(y+dy,88+h/2,578-h/2);
    const cost=Math.hypot(X-x,Y-y)+taken.filter(a=>Math.abs(a.x-X)<(a.w+w)/2+4&&Math.abs(a.y-Y)<h+3).length*900+
     ordered.filter(a=>Math.abs(a.x-X)<w/2+21&&Math.abs(a.y-Y)<h/2+28).length*230;
    if(cost<score){score=cost;best={x:X,y:Y,w,p,self,c}}
   }
   taken.push(best);
  }
  for(const a of taken){
   const x=a.p.x,y=a.p.y-7,dx=a.x-x,dy=a.y-y,d=Math.hypot(dx,dy);
   // 不从脸部中央穿过，落在脚下的圈和名牌采用相同颜色。
   if(d>32)line(x+dx*32/d,y+dy*32/d,a.x,a.y,a.self?light:a.c,3);
   if(a.self)oval(x,a.p.y+22,28,8,null,light,3);
  }
  for(const {x,y,w,p,self,c}of taken){
   rr(x-w/2,y-unit/2-5,w,unit+10,10,self?light:ink,self?'#fff':c,3);
   text((p.i+1)+'P',x,y,unit,self?ink:c);
  }
 }
 return {sync,small,compass,bar,seat,rush,badges,get font(){return unit}};
})();
