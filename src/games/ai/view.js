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
// 只在独立 AI 的星核场景首次绘制时生成。不消耗对局随机数，不动其他赛道缓存。
let mailDeck;
function portFloor(){
 if(mailDeck)return mailDeck;
 const sheet=document.createElement('canvas');sheet.width=W;sheet.height=H;
 g.save();
 rr(0,0,W,H,0,grad(0,79,0,600,'#101d32','#263a52','#132338'));
 // 码头外的海面与远岸。立柱背侧、检修缝和轨道不表示可碰撞障碍。
 for(let x=0;x<W;x+=27){
  const h=9+Math.abs(Math.sin(x*.37))*18;
  rr(x,110-h,24,h,0,'#445469');rr(x+4,114-h,8,2,0,'#d1af7a8a');
  rr(x,573,18,2,0,'#6a94af70');rr(x+6,580,9,1,0,'#bcd1d95c');
 }
 path('M0 170L93 109H1107L1200 170V530L1107 581H93L0 530Z','#0a1324');
 path('M0 151L93 102H1107L1200 151V516L1107 569H93L0 516Z',grad(0,110,0,576,'#2b455b','#20334d','#283f56'),'#597386',2);
 for(let i=0;i<8;i++){
  const x=105+124*i;
  for(const y of [120,347])local(x,y,0,1,()=>{
   path('M10 0H109L121 12V193L108 206H12L0 194V10Z',i%2?'#132a411d':'#97acc709','#0c203361',1.4);
   path('M10 2H109L118 12 M3 165V192L12 202',null,'#b5d3db29',1.5);
   for(const j of [14,108])disk(j,16,2,'#10223a80');
  });
 }
 // 中央分拣转盘：底座、压边、金属扇区和压印邮戳。
 local(600,336,0,1,()=>{
  oval(0,10,203,174,'#07132668');
  oval(0,4,197,171,'#172c40','#51677c',2);
  oval(0,0,197,170,grad(0,-170,0,170,'#395469','#273c53'),'#6e8496',1.6);
  g.save();g.scale(1,.86);
  for(let i=0;i<24;i++)local(0,0,TAU*i/24,1,()=>{
   path('M-20 -188H20L17 -170H-17Z',i%3?'#263d50':'#5c7180');
   if(i%3===0)disk(0,-180,3.5,'#283e55');
  });
  disk(0,0,162,'#20364d','#182d41',4);disk(0,0,150,'#284057','#405b70',2);
  path('M-48 -32Q-76 -111 -53 -113Q-37 -116 -16 -44H15Q35 -115 52 -113Q76 -110 48 -32Q101 38 0 61Q-101 38 -48 -32Z','#425d70');
  rr(-48,-19,96,48,24,'#294357');disk(-19,2,7,'#526d7b');disk(19,2,7,'#526d7b');
  path('M-52 53H52V107H-52Z M-52 53L0 87L52 53',null,'#587182',6);g.restore();
 });
 for(const i of [0,1]){
  const accent=i?'#c38869':'#70a8ae',side=i?'#7f594f':'#355d68';
  g.save();g.translate(i?W:0,0);g.scale(i?-1:1,1);
  path('M0 147L86 106H394L357 140H140L85 192H0Z M0 519H83L135 540H357L390 568H84Z','#122337');
  path('M0 140L86 103H394L357 133H140L85 181H0Z M0 511H83L135 533H357L390 560H84Z',side);
  for(let j=0;j<7;j++){
   const x=134+j*34;
   rr(x,111,30,16,3,'#192d40');rr(x,112,28,11,2,'#435973');rr(x+9,112,6,11,0,accent);
   path('M'+x+' 543h24l6 9h-24Z',j%2?accent:'#223447');
  }
  // 侧向寄件槽、叠放邮袋和护栏。弱化场地颜色，弹体与双方标记优先。
  local(0,338,0,1,()=>{
   path('M0 -140H84L144 -87V87L84 140H0Z','#0f213458',accent+'69',2);
   path('M0 -96H68L102 -64V64L68 96H0Z','#13273b');
   path('M0 -96H68L102 -64V-51L62 -84H0Z',accent);
   rr(10,-70,52,140,8,'#0b1a2b');
   for(let j=-1;j<=1;j++){
    rr(15,j*44-17,40,34,5,side);rr(16,j*44-18,38,27,3,accent);
    path('M16 '+(j*44-15)+'l19 13 19 -13',null,'#24394a',2);
   }
   for(let j=0;j<3;j++)local(160+24*j,0,0,1,()=>path('M-7 -15L7 0L-7 15',null,accent+'60',5));
  });
  for(const y of [107,555])for(let j=0;j<3;j++){
   const x=410+j*59;rr(x,y,53,11,3,'#0e2133');rr(x+2,y+1,49,4,1,accent);
  }
  g.restore();
 }
 g.restore();sheet.getContext('2d').drawImage(C,0,0);mailDeck=sheet;return sheet;
}
function portParcel(o,t){
 const {x,y,type:m}=o,large=m==='big'||m==='gold',mag=m==='carrot';
 const life=(m==='star'?11:9)-o.age;
 const lift=reducedMotion?0:Math.sin(t*2.6+o.id)*2;
 oval(x,y+13,large?20:13,5,'#06132789');
 local(x,y+lift,0,large?1.34:1,()=>{
  // 即将消失：环形余量而非高频闪烁；加时金星不会消失。
  if(m!=='gold'&&life<2){g.beginPath();g.arc(0,0,20,-Math.PI/2,Math.PI*(Math.max(0,life)-.5));g.lineWidth=2.5;g.strokeStyle='#fbc59d';g.stroke()}
  if(mag){
   disk(0,0,17,'#203341','#a4ddc1',2);
   path('M-12 -8V1a12 12 0 0 0 24 0V-8H5V1a5 5 0 0 1 -10 0V-8Z','#ad9ada');
   rr(-12,-10,7,6,1,'#ffae83');rr(5,-10,7,6,1,'#9fe6ef');return;
  }
  const top=m==='big'?'#b5f4ff':'#ffeda5',mid=m==='big'?'#69c4d4':'#f6bd56',wall=m==='big'?'#367898':'#ae613e';
  if(large){
   path('M-20 -1H-11L-7 9H-13Z M20 -1H11L7 9H13Z',top);
   if(m==='gold')path('M-11 -14L-14 -25L-5 -19L0 -27L5 -19L14 -25L11 -14Z','#ffcb6a','#fff0b0',1.2);
  }
  path('M0 -16L13 -3V4L0 18L-13 4V-3Z',wall,'#102034',2);
  path('M0 -16L13 -3L0 12L-13 -3Z',mid,top,1.6);path('M-12 -3L0 -15V-3Z',top);
  path('M0 -10L6 -3L0 5L-6 -3Z','#304358');path('M0 -6L3 -3L0 0L-3 -3Z',top);
 });
}
function portPilot(p,i,t){
 const {x,y}=p,skin=look(i),[,light,cloth,dark]=looks[skin];
 const mark=i?'#ffac81':'#93dedc',speed=Math.hypot(p.vx,p.vy);
 const heading=speed>8?Math.atan2(p.vy,p.vx):p.heading??i*Math.PI;
 const lean=reducedMotion?0:clamp(p.vx/1700,-.24,.24);
 oval(x,y+23,30,9,'#0413219c');
 if(p.mag){
  g.save();g.setLineDash([5,12]);disk(x,y,157,'#c0a7ed09','#ccb4f37c',1.7);g.restore();
  for(const o of s.items){
   if((o.type!=='star'&&o.type!=='big')||dxy(o,p)>=159)continue;
   const a=Math.atan2(o.y-y,o.x-x),r=dxy(o,p);
   local(x,y,a,1,()=>{for(const k of [.4,.73])oval(r*k,0,4,1.8,'#ddc2fb')});
  }
 }
 if(p.guard||p.gold)disk(x,y,44,p.gold?'#ffe69916':'#8cdee315',p.guard>=.75?'#ffea9a':mark,2.5);
 local(x,y,heading,1,()=>{
  if(p.burst){
   path('M-13 -19L-103 0L-13 19Z',grad(-104,0,-12,0,mark+'00',mark+'44',mark+'9e'));
   path('M-20 -6L-78 0L-20 6Z','#ecffff9c');
  }else if(speed>60)path('M-17 -5L-43 0L-17 5Z',mark+'93');
  path('M23 -10 L35 0 L23 10Z',mark,'#142436',1.7);
 });
 local(x,y,lean,1,()=>{
  if(p.immune&&!p.stun)g.globalAlpha=.78;
  // 28.5 为两人碰撞半径；耳翼与喷气在舱体外，不画成命中圈。
  disk(0,1,28,'#122437',mark,2);
  for(const j of [-1,1]){
   const a=j*.35+lean+(p.burst?Math.cos(heading)*.46:0);
   oval(j*12,-21,7,15,'#e7ebf2','#172b46',2,a);oval(j*12,-21,3,10,cloth,null,0,a);
   rr(j*21-6,-1,12,18,4,dark,mark,1.4);rr(j*21-4,1,8,9,2,cloth);
  }
  oval(0,-4,21,18,grad(0,-23,0,14,'#fffef6','#dae6f5','#8b9fbd'),'#1a2c46',1.6);
  rr(-17,-14,34,20,10,'#172a41',cloth,1.5);
  rr(-10,-11,18,2,1,'#50667f');
  for(const j of [-1,1]){
   const dx=j*7+Math.cos(heading)*2;
   if(p.stun)path('M'+(dx-3)+' -6l6 6m0 -6l-6 6',null,'#ffb7a6',2);
   else oval(dx,-3,2.1,3.2,'#e8ffff');
  }
  const emblem=['M-4 1H4','M-3 2L0 -2L3 2','M0 -3L3 2H-3Z','M-3 -2L3 2M3 -2L-3 2','M2 -3L-2 0H2L-2 3','M-3 0H3M0 -3V3','M-4 1L0 3L4 -2','M-4 -2L0 1L4 -2'];
  rr(-17,9,34,15,5,cloth,'#12243b',2);rr(-12,10,24,10,2,light);
  path('M-12 11L0 17L12 11',null,dark,1.6);
  local(0,14,0,1,()=>{disk(0,0,5,dark);path(emblem[skin],null,'#f8f7ee',1.3)});
 });
 // 名牌让位于附近星核、陨石和对方；拥挤时保留舱体阵营环，不盖住危险物。
 const yy=[y-50,y+48].find(v=>v>96&&v<582&&
  !s.items.some(o=>Math.abs(o.x-x)<39&&Math.abs(o.y-v)<28)&&
  !(Math.abs(s.p[1-i].x-x)<51&&Math.abs(s.p[1-i].y-v)<44));
 if(yy===undefined)return;
 rr(x-22,yy-11,44,22,6,mark,'#142737',1.5);text(p.stun?'眩晕':i?'AI':'你',x,yy+1,15,'#102338');
}
function drawItem(o,t){
 if(s.rule===0&&o.type!=='rock')return portParcel(o,t);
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
function ship(p,i,t){
 if(s.rule===0)return portPilot(p,i,t);
 fluxTrail(p,i,t);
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
 if(isRing())return drawRing(dt);g.drawImage(s.rule===0?portFloor():floor,0,0);g.save();g.beginPath();g.rect(0,84,W,510);g.clip();
 if(flash>0){flash-=dt;if(!reducedMotion)g.translate(rand(-2,2),rand(-2,2))}
 drawObjective(cinema);drawPowers(cinema);for(const o of s.items)drawItem(o,cinema);for(const i of [1,0])ship(s.p[i],i,cinema);drawCarrier();
 for(let k=particles.length-1;k>=0;k--){
  const p=particles[k];p.life-=dt;if(p.life<=0){particles.splice(k,1);continue}
  p.x+=p.vx*dt;p.y+=p.vy*dt;g.globalAlpha=Math.min(1,p.life*4);
  if(p.txt){g.shadowColor='#050811';g.shadowBlur=6;text(p.txt,clamp(p.x+38,66,1134),Math.max(p.y,108),20,p.color);g.shadowBlur=0}
  else if(s.rule===0){
   if(!reducedMotion)disk(p.x,p.y,p.size*.64,p.color);
  }else glint(p.x,p.y,p.size,p.color);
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
initGarage();choose(difficulty);renderMenu();requestAnimationFrame(tick);
if(location.pathname.endsWith('/host/solo'))$('partyPractice').href=location.hash==='#room'?'./#home':'practice#home';
