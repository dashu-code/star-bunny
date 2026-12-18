// Procedural illustrations use the same helmet, ears and scarf as the classic game.
function portSky(w,h,world,x,y,r){
 const [, ,c,z]=world;
 rr(0,0,w,h,0,grad(0,0,w,h,'#080f22','#12213f','#0a1021'));
 glow(x-r,y+r*.2,r*3,z+'7a');glow(x+r,y-r*.7,r*2,c+'66');
 for(let j=1;j<Math.floor(w*h/1400);j++){
  const u=randPort(j,7)%w,v=randPort(j,9)%h;
  if(j%23===0)glint(u,v,5,c);else disk(u,v,j%5===0?1.35:.7,j%2?'#fffffd80':c+'a0');
 }
 local(x,y,-.23,1,()=>{
  for(let j=1;j<5;j++)oval(0,0,r*(1.49+j*.17),r*(.38+j*.06),null,c+'50',j===2?3:1,-.15);
  glow(0,0,r*1.5,c+'99');
  disk(0,0,r,grad(-r*.8,-r*.6,r*.7,r*.77,'#fff7ce',c,z,'#382957','#101c39'),c,1.7);
  g.save();g.beginPath();g.arc(0,0,r,0,TAU);g.clip();
  for(let j=0;j<31;j++)oval(2,r*(j/14-1.08),r*1.6,r*.18,null,j%2?'#1014241c':'#ffc8af20',1+(j*7%9));
  disk(r*.38,r*.28,r*1.11,grad(-r,-r,r*.5,r*.5,'#22254914','#2021479c','#0b1529db'));g.restore();
  g.save();g.rotate(-.15);for(let j=1;j<5;j++){g.beginPath();g.ellipse(0,0,r*(1.49+j*.17),r*(.38+j*.06),0,0,pi);g.strokeStyle=c+(j===2?'a9':'55');g.lineWidth=j===2?3:1;g.stroke()}g.restore();
 });
 for(let j=0;j<9;j++){const a=randPort(j,41)%w,b=randPort(j,54)%h;line(a,b,a+132,b-51,'#ffffff28',1.2);glint(a+132,b-51,3,c)}
}
function portCover(el,m,skin){
 if(el.dataset.skin===String(skin))return;el.dataset.skin=skin;el.width=1120;el.height=300;
 paint(el,()=>{g.scale(2,2);const isLong=m===7,w=worlds[isLong?1:0];portSky(560,150,w,isLong?154:396,91,79);
  if(isLong){ship(253,79,.1,.96,cyan);for(let j=0;j<3;j++){const a=j*TAU/3;drawGun({x:253+88*Math.cos(a),y:77+50*Math.sin(a),i:j,l:1,hot:true},1,.69)}
   rabbit(0,431,87,.60,-1,-.17,2,false,skin);for(const j of [0,1,2])enemyArt({k:j,x:53+j*25,y:43+j*34},2,.68);
  }else{sentinel(401,79,1,.81);for(let j=0;j<3;j++)line(237,80+j*9,342,80-j*9,[amber,mint,cyan][j],2.5);
   rabbit(0,180,88,.62,1,.25,2,false,skin);gem(292,35,.32,.54);gem(312,119,-.15,.49)}
 });
}
function drawChart(){
 const v=s.v,m=s.mode,w=world(),c=w[2],final=s.deck==='final',loot=s.deck==='loot',radio=s.deck==='puzzle';
 const player=pilot(me)||s.p[0];portSky(W,H,w,radio?450:986,radio?228:142,radio?141:133);
 rr(0,0,W,H,0,grad(0,0,0,650,'#02071330','#07112424','#071124d8','#070f20'));
 if(radio){rabbit(player.i,436,242,.79,-1,-.14,2,false,player.skin);return}
 if(final){for(const [j,p] of s.p.entries())rabbit(p.i,608+(j-(s.p.length-1)/2)*207,321,.97,j<2?1:-1,.11,2,false,p.skin);return}
 rabbit(player.i,954,183,1.01,-1,-.23,1,false,player.skin);
 const start=worldAt(m,s.stage)*chapterSize(m),n=chapterSize(m),loc=j=>({x:81+j*607/(n-1),y:245-(j%2)*25});
 for(let j=1;j<n;j++){
  const a=loc(j-1),b=loc(j);line(a.x,a.y,b.x,b.y,'#071123',10);line(a.x,a.y,b.x,b.y,j+start<=s.stage?mint:'#7387ad77',2.5);
 }
 for(let j=0;j<n;j++){
  const a=loc(j),i=start+j,on=i===s.stage,won=v.done>i,col=won?mint:on?c:'#a7b1ca';
  if(on){glow(a.x,a.y,52,col+'88');disk(a.x,a.y,27,null,col,1.5)}
  disk(a.x,a.y,on?20:16,on?col:'#111e35',col,1.7);
  if(j===n-1&&!won)sentinel(a.x,a.y,1,.29);else text(won?'✓':String(i+1),a.x,a.y,16,on?'#0b1625':col);
 }
 if(loot){for(let j=0;j<3;j++)glint(856+j*102,143+j%2*77,9,amber)}
}
function drawGun(a,t,scale=1){
 const c=[mint,cyan,amber][a.i];local(a.x,a.y,0,scale,()=>{
  disk(0,0,26,'#0f2137',c,2);disk(0,0,20,null,c+'80',1);
  local(0,0,t*.7+a.i*2,1,()=>{for(let i=0;i<=a.i;i++)rr(3,(i-a.i/2)*8-3,28,6,2,c,'#112540',1)});
  disk(0,0,11,a.hot?'#fff':c);if(a.hot)glow(0,0,45,c+'98');
 });
}
function enemyArt(e,t,k=1){
 const c=e.ice||e.frost?cyan:[pink,'#ff9869','#ff6fad',amber,violet,'#ff625f'][e.k];
 local(e.x,e.y,0,k,()=>{
  if(e.k===4){ring({x:0,y:0},176,violet,t);glow(0,0,87,violet+'7c');for(let j=0;j<3;j++)oval(0,0,48,22,null,violet,2,t*.84+pi*j/3);gem(0,0,t,.98);return}
  const r=e.k===5?29:e.k===3?21:16;
  glow(0,0,r*2.3,c+'60');
  local(0,0,e.k===3?Math.atan2(334-e.y,600-e.x):t*.46,r/20,()=>{
   const shapes=['M-22 -13L-4 -9 0 -23 6 -8 23 -15 14 10 3 19 -14 11Z','M0 -24L20 0 0 24 -20 0Z','M-21 0L-12 -20H12L21 0 12 20H-12Z','M-23 -19L0 -15 25 0 0 15 -23 19 -13 0Z','', 'M-28 -16L-10 -11 0 -25 10 -11 28 -16 16 11 0 23 -16 11Z'];
   path(shapes[e.k],grad(0,-20,0,20,c,'#231834','#401934'),c,2);if(e.k===3)path('M-9 -10L6 0 -9 10',null,c,4);
   else {disk(0,0,10,'#130f22',c,2);disk(0,0,4.5,'#fff2df')}
   if(e.hit)disk(0,0,19,'#fff9');
  });
 });
 if(e.hp>0)meter(e.x-22,e.y+(e.k===4?43:31),44,4,e.hp/e.max,c);
}
function taskProgress(){const f=s.fight,b=s.boss;
 if(b&&f.run)return [f.lock?'锁盾 · 送达邮包':riftBossName(f.run)+'  '+Math.ceil(b.hp*100/b.max)+'%',b.hp/b.max];
 if(b)return [f.lock?'摧毁护盾核心':world()[1]+'  '+Math.ceil(b.hp*100/b.max)+'%',b.hp/b.max];
 if(f.gates)return [`跃迁　${f.part} / ${f.goal} 环`,f.part/f.goal];
 if(f.quiz){const q=f.quiz.question;return [`${q.includes('?')?q:q+' = ?'}　·　${f.part} / ${f.goal}`,f.part/f.goal]}
 const wave=f.kind===0||f.kind===5,unit=['波','座','段','枚','个','波'][f.kind];
 return [(wave?'第 ':'')+(f.part+ +wave)+' / '+f.goal+' '+unit,(f.part+(wave?f.arrived/waveSize():f.progress))/f.goal];
}
let voyageBG=null;
function flagshipArt(b,f,col,t){
 const c=f.lock?violet:col,count=[2,6,3,5,8,4][f.ch];
 const armor=[
  'M-23 -48L-45 -75 -26 -68 0 -113 9 -80 42 -91 23 -45Z',
  'M-12 -50L-19 -66 0 -99 19 -66 12 -50 0 -61Z',
  'M-26 -43Q-70 -99 23 -107L-9 -84 30 -61 8 -41Z',
  'M-30 -48L-24 -82 5 -94 33 -73 25 -46 2 -37Z',
  'M-11 -47L-18 -80 0 -62 19 -97 13 -54 1 -42Z',
  'M-36 -51L-39 -85 -13 -71 0 -109 13 -71 39 -85 36 -51 0 -34Z'
 ];
 local(b.x,b.y,0,1,()=>{
  glow(0,0,147,c+'78');
  for(let j=0;j<count;j++)local(0,0,j*TAU/count-t*(.37+.1*f.phase),.89,()=>{
   path(armor[f.ch],grad(0,-101,0,-45,c,world()[3],'#23142c'),c,2);glint(0,-72,7,'#fff');
  });
  sentinel(0,0,t,.69);if(b.hit)disk(0,0,38,'#fff6');if(f.lock)disk(0,0,76,violet+'44',violet,4);
 });
}
function drawVoyage(t){
 const f=s.fight,b=s.boss,w=world(),col=w[2];
 if(voyageBG?.ch!==f.ch){const m=voyageBG=document.createElement('canvas');m.ch=f.ch;m.width=W;m.height=H;paint(m,()=>{
  portSky(W,H,w,f.ch%2?129:1034,438,220);rr(0,0,W,H,0,'#081328a9');
  for(let x=0;x<=1200;x+=60)line(x,84,x,585,'#b5d5ff0d',1);
  for(let y=84;y<586;y+=60)line(0,y,W,y,'#b5d5ff0d',1);
  rr(5,86,1190,496,20,null,col+'80',1.5);rr(0,0,W,83,0,'#071225');rr(0,585,W,75,0,'#071225');
 })}
 g.drawImage(voyageBG,0,0);g.save();g.beginPath();g.rect(0,83,W,502);g.clip();
 if(f.run)drawRiftFloor(f,t);
 if(hold()||f.kind===3){ring(hub,84,mint,t);ship(600,334,t,.86);if(hold())label('中枢 '+f.base+'/'+f.maxBase,600,380,f.base<=5?pink:mint,'#071829',14)}
 for(const a of f.towers){ring(a,80,[mint,cyan,amber][a.i],t);drawGun(a,t);text(a.hot?'增幅中':towers[a.i][0]+' '+(a.l+1),a.x,a.y+43,14,a.hot?mint:'#dae6fc')}
 if(f.kind===2){track(convoy,mint);ring(s.ark,123,mint,t);ship(s.ark.x,s.ark.y,t);label('护送 '+Math.floor((f.part+f.progress)*100/f.goal)+'%',s.ark.x,s.ark.y+52,mint)}
 if(f.kind===1){const a=f.point;ring(a,100,mint,t);ship(a.x,a.y,t,.68);label('充能 '+Math.floor(f.progress*100)+'%',a.x,a.y+53,mint)}
 for(const a of s.drops){if(a.heal){disk(a.x,a.y,15,'#0f514b',mint,2);text('+',a.x,a.y,24,mint)}else gem(a.x,a.y,-.2,.82)}
 if(b){if(f.run?.mirage)riftNavigator(b,f,t);else if(f.run)riftInspector(b,f,t);else flagshipArt(b,f,col,t)}
 for(const a of f.foes){
  enemyArt(a,t);
  if(a.bounty){ring(a,45,amber,t);label('悬赏 +2',a.x,a.y-51,amber)}
 }
 for(const a of f.rays){line(a.x,a.y,a.u,a.v,a.color+'5d',a.w*3);line(a.x,a.y,a.u,a.v,a.color,a.w);glint(a.u,a.v,12,'#fff')}
 for(const o of s.ground){disk(o.x,o.y,o.r,'#ff395930','#ff6474',2);disk(o.x,o.y,o.r*(1-clamp(o.t/1.13,0,1)),'#ff425757',pink,1.5);text('!',o.x,o.y,33,'#ffd1c6')}
 for(const p of [...s.p].sort((a,b)=>+(a.i===me)-+(b.i===me))){courierArt(p,t);if(f.run&&!p.down)drawRiftArm(p,f,t);if(p.load)label('×'+p.load,p.x+44,p.y,amber,'#08122b',14);if(!p.down)meter(p.x-25,p.y+30,50,4,p.hp/maxHull(),p.hp<=3?pink:mint)}
 for(const o of s.bolts){glow(o.x,o.y,19,'#ff687fb3');disk(o.x,o.y,7,'#ff3159','#ffe3b3',2)}
 for(const o of s.fx){g.globalAlpha=clamp(o.life*3,0,1);if(f.run)riftSparks(o);if(o.r)disk(o.x,o.y,o.r*(1-o.life),null,o.color,2.5);if(o.msg)label(o.msg,clamp(o.x,85,1115),clamp(o.y-64+o.life*42,113,545),o.color)}g.restore();
 for(const [j,p] of s.p.entries()){
  const x=[16,207,818,1009][j],c=inks[p.i];rr(x,11,175,61,10,c+'11',p.i===me?c:c+'55');rabbit(p.i,x+29,45,.217,1,.03,0,true,p.skin);
  text(friendRoom?partyTag(p.i,4):(p.i+1)+'P '+(isBot(p)?'AI':p.i===me?'你':looks[p.skin][0]),x+57,31,16,c,'left');text(p.down?'倒地':p.hp+'/'+maxHull(),x+163,31,15,p.hp<3?pink:'#fff','right');meter(x+57,49,105,7,p.hp/maxHull(),c);
 }
 const [status,pct]=taskProgress();text(f.run?`${f.run.lap?'深潜 '+f.run.lap:'裂隙速递'}　0${s.stage+1} / 06　·　${riftTaskName(f.kind)}`:`${w[0]}   /   第 ${s.stage+1} 站　·　${assignments[f.kind][0]}`,600,20,16,col);text(status,600,45,21,'#effaff');meter(443,64,314,6,pct,b?pink:col);
 const p=pilot(me),mine=p&&!isBot(p);
 if(f.run)riftHud(f,p,mine);else{
 const task=f.lock?'进入紫圈 · 摧毁两枚护盾核心':assignments[f.kind][2];
 text(mine?(p.down?'等待救援':task):'观战 · 回大厅后可加入',23,609,20,'#fff','left');
 text(`击破 ${f.kills}    /    `+(hold()?'拦截橙色攻城舰 · 站在塔旁加速':`靠近自动射击 · ${s.p.length===1?'备用舱 × '+s.spares:'靠近倒地队友救援'}`),23,636,16,col,'left');
 }
 if(mine)[['Space 冲刺',p.cd],['E 护盾',p.sd],['Q '+(p.skin===5&&p.zone?'回溯':powers[p.skin][0]),p.skin===5&&p.zone?0:p.qd]].forEach(([a,cd],j)=>{const x=579+j*204,c=cd?'#a3afcd':mint;rr(x,600,190,45,9,c+'12',c+'58');text(a,x+12,622,16,c,'left');text(cd?cd.toFixed(1):'可用',x+176,622,15,c,'right')});
 roundOverlay();
}
