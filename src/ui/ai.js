// Pre-render the floor. All arena art is generated locally.
const floor=document.createElement('canvas');floor.width=W;floor.height=H;
function buildTrack(){
 g.save();g.fillStyle=grad(0,80,0,590,'#0b1118','#171f28','#0e151d');g.fillRect(0,0,W,H);
 glow(72,335,425,'#a9ff1912');glow(1128,335,425,'#ff75441a');glow(600,340,380,'#6794bf13');
 g.translate(.5,.5);
 for(let x=0;x<=W;x+=40){for(let y=100;y<595;y+=40){
  path(`M${x} ${y}h40v40`,null,'#9bb5cf10');
  if((x%120)===0&&(y-100)%120===0){path(`M${x-4} ${y}h8m-4 -4v8`,null,'#b1c4d54d',1.2)}
 }}
 local(600,340,0,1,()=>{
  disk(0,0,210,'#161f2822','#96c4ef1b',2);disk(0,0,181,null,'#abcdf91f');disk(0,0,78,'#29384736','#abcdf91f',1.5);
  for(let k=0;k<120;k++)local(0,0,k*TAU/120,1,()=>path(k%10?'M0 201v4':'M0 191v14',null,k%10?'#c9e1fb35':'#c9e1fb62',1.5));
  g.setLineDash([8,7]);path('M0 -240v480',null,'#c1ddff32',1.4);g.setLineDash([]);
  path('M-38 -37h16L4 0l-27 37h-17L-13 0zM-8 -37H9L35 0 9 37h-18L17 0z','#b2d2ed0d');
 });
 for(let i=0;i<2;i++){
  g.save();g.translate(i?1200:0,0);g.scale(i?-1:1,1);const c=team[i];
  path('M0 101H64L135 172H373L412 134H486 M0 579H64L135 508H373L412 546H486',null,c+'14',2);
  path('M13 129L45 98H192 M13 551L45 582H192 M13 199V481',null,c+'6a',2);
  for(let k=0;k<20;k++)local(205+k*10,97,0,1,()=>path('M0 0h5l-4 6h-5Z M0 480h5l-4 6h-5Z',c+'39'));
  for(let k=0;k<4;k++)local(34+k*16,340,0,1,()=>path('M0 -31L20 0 0 31h-8L12 0 -8 -31Z',c+'26'));
  path('M124 236L91 269V411L124 444H267L304 410V270L267 236Z',null,c+'16',1.5);
  for(let k=0;k<8;k++){rr(9,236+k*27,4,18,0,c+'78')}
  g.restore();
 }
 for(let i=0;i<165;i++){const a=rand(.07,.33);g.globalAlpha=a;disk(rand(13,1187),rand(100,575),rand(.3,1.5),'#cff1ff')}
 g.restore();floor.getContext('2d').drawImage(C,0,0);
}
function drawItem(o,t){
 const x=o.x,y=o.y,m=o.type;
 if(m==='rock'){
  const dir=Math.sign(o.vx);local(x,y,Math.atan2(o.vy,o.vx),1,()=>{
   path('M12 -12L-105 0L12 12Z',grad(-105,0,5,0,'#ff3c2c00','#ff412736','#ff3928bf'));
   path('M-67 -6H-5 M-50 7H0',null,'#ff5a4288',1);
  });
  local(x,y,t*dir*1.5,1,()=>{
   glow(0,0,44,'#ff453770');path('M-22 -9L-9 -21 8 -20 21 -7 17 12 2 21 -16 15Z',grad(-14,-22,7,19,'#84464a','#3e2631','#1c1920'),'#ff624e',2);
   path('M-20 -9L-5 -5 8 -18 4 1 17 11 0 5 -14 15 -8 1Z','#ff533c');path('M-5 -5L0 4 4 1 6 -10Z','#ffb277');
  });return;
 }
 const big=m==='big'||m==='gold',mag=m==='magnet',c=m==='big'?'#65f4ff':mag?'#d395ff':'#ffcd45';
 const life=(big||mag?9:11)-o.age;
 g.save();if(m!=='gold'&&life<1.4)g.globalAlpha=.63+.36*Math.sin(t*18);
 local(x,y+2.7*Math.sin(t*3+o.id),0,big?1.4:1,()=>{
  glow(0,0,mag?44:34,c+'60');
  if(mag){disk(0,0,19,'#341f4e',c,1.6);path('M-10 -9V1a10 10 0 0 0 20 0V-9H4V1a4 4 0 0 1 -8 0V-9Z',c);path('M-10 -9h6v4h-6zM4 -9h6v4H4z','#fff');return}
  if(big){local(0,0,t*1.7,1,()=>path('M-19 -4V-13L-13 -19H-4M19 -4V-13L13 -19H4M19 4V13L13 19H4M-19 4V13L-13 19H-4',null,c,1.35))}
  path('M0 -15L12 0 0 15 -12 0Z',c,'#fff9cd',1.3);
  path('M0 -14L0 1 -11 0Z','#fffce6');path('M0 1L11 0 0 14Z','#53341165');path('M0 -8L6 0 0 8 -6 0Z','#172026');path('M0 -4L3 0 0 4 -3 0Z',c);
 });g.restore();
}
function ship(p,i,t){fluxTrail(p,i,t);
 const c=team[i],{x,y}=p,velocity=Math.hypot(p.vx,p.vy);
 if(velocity>8)p.heading=Math.atan2(p.vy,p.vx);
 if(p.mag){glow(x,y,157,'#ba69ff25');g.save();g.setLineDash([7,12]);g.lineDashOffset=-t*27;disk(x,y,153,null,'#d39bff7a',1.5);g.restore()}
 if(p.guard>=.75)disk(x,y,49,null,'#fff5a8',2.8);if(p.guard){glow(x,y,65,c+'59');disk(x,y,45,c+'12',c,2.4);disk(x,y,41,null,'#ffffffe0',.8)}
 glow(x,y,59,c+'54');
 local(x,y,p.stun?t*23:p.heading,1,()=>{
  if(p.immune&&!p.stun)g.globalAlpha=.72+.26*Math.sin(t*38);
  const r=p.burst?187:velocity>8?67:32+4*Math.sin(t*10);
  hull(look(i),r);
 });
 const label=p.stun?'眩晕':i?'AI':'你',yy=y<151?y+43:y-43;
 rr(x-21,yy-11,42,22,4,c);text(label,x,yy+1,15,'#0c1014','center',900);
}
function hud(){
 rr(0,0,W,84,0,'#0e1218');rr(0,594,W,66,0,'#0e1218');
 for(let i=0;i<2;i++){
  const p=s.p[i],c=team[i],X=n=>i?W-n:n,align=i?'right':'left',reverse=i?'left':'right';
  g.save();g.translate(i?1200:0,0);g.scale(i?-1:1,1);
  path('M0 0H503L474 83H0Z',grad(0,0,501,0,c+'19',c+'08'));
  path('M0 81H474L503 0',null,c,3);path('M0 594H451',null,c+'75',1.5);
  for(let n=0;n<3;n++)local(25+n*12,20,0,1,()=>path('M0 0H8L0 22H-8Z',c));
  for(let k=0;k<s.need;k++)local(22+k*16,56,0,.78,()=>path('M0 0H16L12 11H-4Z',k<s.wins[i]?c:'#ffffff12',c+'aa'));
  g.restore();
  text(i?'AI  /  '+levels[difficulty]:'你  /  '+looks[look(0)][0],X(75),32,21,c,align);text(kit(i)[0],X(112),61,14,'#abb6bc',align,600);
  if(p.chain>1)text('×'+p.chain+' 连击',X(227),42,18,'#ffe294',align);
  text(p.score,X(448),40,47,'#f9fbfc',reverse,900);
  powerHUD(i);
 }
 text(`R${s.round} · ${circuits[s.rule].name} · 先${s.need}胜`,600,20,16,'#c6ced7');text(s.ot?'加时':('0:'+String(Math.ceil(s.t)).padStart(2,'0')),600,54,s.ot?30:37,s.t<=10?'#ffcd55':'#fff');
 text(s.ot?'金核决胜':modeStatus(),600,626,17,s.t<=10?'#ffdc80':'#c2cbd1');
 if(s.mode==='fight'&&s.ttl>0){const w=s.label.length*19+40;rr(600-w/2,98,w,36,3,'#0e141de8','#ffdf7c9c');text(s.label,600,116,18,'#ffe68e')}
 if(s.mode==='count'||s.mode==='break'){
   const br=s.mode==='break';rr(0,84,W,509,0,'#0d11164d');
   rr(410,262,380,154,4,'#0d1219f5','#617079',1.5);rr(410,262,105,3,0,br?team[s.winner]:team[0]);
   text(br?(s.winner?'AI':'你')+' 拿下本局':s.ot?'抢到中央金核即获胜':s.t>=45?'第 '+s.round+' 局 · '+circuits[s.rule].name:'即将继续',600,300,22,br?team[s.winner]:'#dce6ed');
   if(br)text('局间表情 · 按 1–6 发送',600,450,19,'#ffec9a');
   text(br?s.wins.join('  :  '):Math.ceil(s.count),600,360,58,br?team[s.winner]:team[0]);
 }
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
function draw(dt){
 if(isRing())return drawRing(dt);g.drawImage(floor,0,0);g.save();g.beginPath();g.rect(0,84,W,510);g.clip();
 if(flash>0){flash-=dt;if(!reducedMotion)g.translate(rand(-2,2),rand(-2,2))}
 drawObjective(cinema);drawPowers(cinema);for(const o of s.items)drawItem(o,cinema);for(const i of [1,0])ship(s.p[i],i,cinema);drawCarrier();
 for(let k=particles.length-1;k>=0;k--){
  const p=particles[k];p.life-=dt;if(p.life<=0){particles.splice(k,1);continue}
  p.x+=p.vx*dt;p.y+=p.vy*dt;g.globalAlpha=Math.min(1,p.life*4);
  if(p.txt){g.shadowColor='#050811';g.shadowBlur=6;text(p.txt,clamp(p.x+38,66,1134),Math.max(p.y,108),20,p.color);g.shadowBlur=0}
  else glint(p.x,p.y,p.size,p.color);
 }
 g.restore();stampWaves();hud();
}
buildTrack();
let last=performance.now(),acc=0,lastCount=0;
function tick(now){
 const dt=clamp((now-last)/1000,0,.1);last=now;
 if(live()){
  axes();cinema+=dt;acc+=dt;
  while(acc>=1/120){update(1/120);acc-=1/120}
  if(s.mode==='count'&&Math.ceil(s.count)!==lastCount){lastCount=Math.ceil(s.count);tone(530,.1,.04)}else if(s.mode!=='count')lastCount=0;
  draw(dt);
 }else acc=0;
 requestAnimationFrame(tick);
}
initGarage();$('manual').querySelector('#ok').insertAdjacentHTML('beforebegin',ruleHelp());choose(difficulty);renderMenu();requestAnimationFrame(tick);
if(location.pathname.endsWith('/host/solo'))$('partyPractice').href=location.hash==='#room'?'./#home':'practice#home';
