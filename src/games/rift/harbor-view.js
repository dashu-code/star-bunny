// 月港 · 画面只读房主状态；静态甲板只缓存当前房间的一张画布。
let riftDeckArt=null;
function riftPortCrate(x,y,c){
 local(x,y,0,1,()=>{
  path('M-40 18L40 18L56 38L-23 38Z','#02091788');
  path('M-40 -23H40V19L33 27H-33L-40 19Z',grad(0,-22,0,28,'#131f31','#2a445d','#0c162a'),'#071325',3);
  path('M-40 -18L-30 -39H30L40 -18L32 -10H-32Z',grad(0,-39,0,-10,'#adc9d2','#527895','#2c4764'),'#192d42',2);
  path('M-29 -21L-23 -34H23L29 -21Z','#192f4c','#9ab8c9',1);
  path('M-19 -30L17 -24M-19 -24L17 -30',null,'#567286',3);
  for(const i of [-1,1]){
   rr(i*29-5,-14,10,37,2,'#53728a','#11233c',2);rr(i*29-3,-10,6,13,1,c);
   disk(i*29,17,2,'#0c1c32');
  }
  rr(-18,-6,36,24,3,'#122439','#345372');rr(-12,-1,24,14,2,c);
  path('M-11 0L0 7L11 0',null,'#223852',2);line(-33,-15,32,-15,'#d5f4ff',1.6);
 });
}
function riftPortDeck(id){
 const room=riftPortRooms[id],c=room.color,battle=riftPortFight(id);
 portSky(W,H,worlds[id==='lift'?3:2],1015,146,98);
 // 悬空舷窗、支撑肋和埋在地板下面的两层甲板。
 path('M57 141H1143L1171 176V512L1137 565H63L29 512V176Z','#050d20','#677f9c',3);
 for(let x=90;x<1130;x+=66){
  path(`M${x} 132l-22 -49h13l24 49M${x} 555l-12 30h12l15 -30`,'#15243b','#425774');
  rr(x,564,43,9,2,'#101928','#436181');rr(x+4,566,35,2,1,c+'b0');
 }
 for(const x of [46,1154]){
  rr(x-19,169,38,347,8,grad(x-19,0,x+19,0,'#283854','#7d94a9','#243356','#0c1429'));
  for(let y=178;y<513;y+=46){rr(x-20,y,40,11,2,'#122239','#49647b',2);rr(x-11,y+12,5,22,2,c)}
 }
 const floor=new Path2D('M118 138H1082L1133 185V501L1083 547H117L67 501V185Z');
 path(floor,grad(0,138,0,547,'#16213a',battle?'#3a2d46':'#20445b','#192c44','#152038'),'#041327',15);
 g.save();g.clip(floor);
 for(let j=0;j<7;j++)for(let i=0;i<10;i++){
  const x=120*i+(j%2)*60-40,y=130+j*66;
  rr(x,y,119,65,6,(i+j)%3?'#728aab0a':'#99b3dd15','#03172c77',2);
  line(x+9,y+2,x+110,y+2,'#bceaff22',1);
  for(const dx of [7,112])disk(x+dx,y+57,1.3,'#04152a');
 }
 for(const x of [153,1047]){
  rr(x-17,135,34,418,3,'#0919298f');
  for(let y=150;y<540;y+=13)line(x-9,y,x+9,y-4,'#46648380',4);
 }
 for(const y of [182,503]){
  line(112,y,1088,y,'#06162bac',7);line(112,y-2,1088,y-2,'#91b0c94a',2);
  for(let x=210;x<1010;x+=42)line(x,y,x+23,y,c+'72',2);
 }
 // 由房间真实出口决定导向漆和轨道的走向。
 for(const d of Object.keys(room.doors)){
  const {dx,dy}=riftPortDoors[d];
  local(600,342,Math.atan2(dy,dx),1,()=>{
   for(const y of [-51,51]){
    line(94,y,550,y,'#030f2480',7);line(94,y,550,y,c+'51',2);
    for(let x=124;x<545;x+=26)line(x,y-5,x+6,y+5,'#dae5ff38',3);
   }
  });
 }
 if(id==='lift')for(const y of [239,445]){
  for(const dy of [-37,37])line(465,y+dy,1047,y+dy,'#0a1126',8);
  for(let x=503;x<860;x+=50)local(x,y,0,1,()=>path('M-9 -21L8 0L-9 21',null,c+'66',6));
 }else if(id==='shop'){
  path('M435 141H765L820 431L600 471L380 431Z','#601e40a8','#ffb06390',4);
  path('M449 141L401 421L600 455L799 421L751 141',null,'#f4c87870',2);
 }else{
  const r=id==='chief'?240:id==='vault'?159:136;
  oval(600,342,r,r*.63,'#0b18315c','#03112596',13);
  oval(600,341,r,r*.63,null,c+'72',2);
  g.save();g.setLineDash([5,12]);oval(600,342,r-11,r*.63-9,null,c+'6a',5);g.restore();
  local(600,342,0,1,()=>{
   g.globalAlpha=.24;
   path('M-53 -15L0 12L53 -15V28H-53ZM-48 -22H48L0 3Z M-22 -29Q-55 -82 -27 -64L-10 -29M-3 -29L18 -70Q42 -78 14 -29Z',c);
   if(battle)for(const sign of [-1,1])local(0,0,0,1,()=>{g.scale(sign,1);path('M65 -15L150 -41L124 -14L65 3ZM65 10L121 -5L88 20L65 26Z',c)});
  });
 }
 for(const x of [115,1085])for(const y of [181,504])glow(x,y,190,c+'32');
 rr(0,120,W,85,0,grad(0,140,0,200,'#020a1bd9','#08132200'));
 g.restore();path(floor,null,'#566e84',5);path(floor,null,c+'36',2);
 // 前挡板比后墙更低；顶部灯管向地面投光。
 for(let x=77;x<1115;x+=105){
  local(x,118,0,1,()=>{
   path('M0 0L11 -12H95L104 0V27H0Z',grad(0,-12,0,27,'#7b9ab2','#354967','#19263d','#0d1424'),'#08172c',2);
   path('M2 0H102M11 -10H95',null,'#a9c0db73',2);
   rr(11,6,83,14,3,'#071a2c');rr(20,9,66,4,2,c);glow(53,11,51,c+'41');
   path('M20 12H86L122 84H-17Z',grad(0,12,0,84,c+'22',c+'00'));
   rr(0,422,104,19,5,grad(0,422,0,441,'#647c9b','#2a405b','#0c162b'),'#111a32',2);
   for(let i=15;i<96;i+=13)line(i,426,i-6,434,'#08172c',4);
  });
 }
 for(const [x,y] of room.cover)riftPortCrate(x,y,c);
}
function riftPortDoor(h,d,to,t){
 const {x,y,dx,dy}=riftPortDoors[d],open=riftPortOpen(h,to),reset=h.safe.includes(d);
 const color=reset?amber:open?mint:'#ff526a',known=h.seen.includes(to);
 const away=open&&to!==h.from&&riftPortFight(h.id)?1-h.unseal**4:+open;
 local(x,y,Math.atan2(dy,dx),1,()=>{
  path('M-45 -53H39L63 -35V35L39 53H-45Z','#060d1b','#384960',3);
  for(let i=0;i<6;i++)line(-40+i*16,-47,-40+i*16,47,'#203046',5);
  for(const sign of [-1,1])local(0,0,0,1,()=>{
   g.scale(1,sign);
   if(away<1){
    const a=away*49;
    rr(-9,a,43,51-a,2,grad(-10,0,34,0,'#1b2a3e','#536682','#1a2640'),'#08142a',2);
    line(-5,a+1,29,a+1,color,3);
   }
   path('M-47 49L-28 43H45L54 57L33 72H-31L-47 64Z',grad(0,42,0,72,'#bacad2','#496782','#203349'),'#091326',3);
   path('M-31 53H27L19 61H-31Z',color);rr(-43,51,7,10,2,'#fffced');
   glow(-28,53,43,color+'73');
  });
  if(open){
   path('M48 -42V42L-114 63V-63Z',grad(48,0,-114,0,color+'45',color+'00'));
   for(let i=0;i<3;i++)local(-93+i*23+(t*30)%23,0,0,1,()=>path('M-6 -13L5 0L-6 13',null,color,4));
  }
 });
 if(!open){
  rr(x-12,y-6,24,20,4,color);path(`M${x-8} ${y-4}v-7a8 8 0 0 1 16 0v7`,null,color,4);disk(x,y+3,3,'#240f20');
 }else if(known)text(to===h.from?'↩':'✓',x,y,24,color);
 else text('?',x,y,22,'#fff');
}
function riftNightShop(done,t){
 local(600,295,0,1,()=>{
  oval(0,16,159,30,'#040c2088');
  rr(-123,-94,246,105,7,'#241932','#e99255',3);
  for(const x of [-103,103]){
   rr(x-8,-85,16,101,3,'#764742','#f0b46f',2);
   for(const y of [-58,-28]){line(x-24,y,x+24,y,'#e8a56b',3);riftLetter(x,y-11,t,.47)}
  }
  // 独立的兔邮夜班店员，帽徽和摊位用同一种信封纹样。
  rabbit(0,-23,-25,.45,1,.04,t,false,6);
  for(let j=0;j<11;j++)local(-142+j*26,-102,0,1,()=>{
   const c=j%2?'#fff3cf':'#fb6156';
   path('M6 -18H27L26 5Q13 29 0 5Z',grad(0,-18,0,19,c,c,'#a94b44'),'#8b4040',1);
  });
  for(const x of [-141,141]){
   line(x,-102,x,-60,'#c2824d',2);glow(x,-56,67,'#ffa14388');
   oval(x,-52,14,22,'#ff6852','#ffd184',2);rr(x-8,-72,16,40,7,'#ffce72');
   line(x,-28,x,-13,amber,3);
  }
  rr(-126,-12,252,38,9,grad(0,-12,0,26,'#ffd387','#bc5148','#68354a'),'#452137',3);
  for(let x=-107;x<115;x+=30)disk(x,6,3,'#fff1ab');
  if(!done)local(54,-39+4*Math.sin(t*3),0,1,()=>{
   glow(0,0,64,mint+'96');path('M0 -28L25 -17Q27 11 0 27Q-27 11 -25 -17Z',grad(0,-28,0,27,'#fff',mint,'#176c80'),mint,2);
   path('M0 -20V18Q18 7 17 -11Z','#167594');glint(8,-7,9,'#fff');
  });
 });
}
function riftLostChest(done,t){
 local(600,305,0,1,()=>{
  oval(0,23,92,23,'#05091e9e');glow(0,-15,145,done?'#6a829044':'#ffb13c7f');
  if(!done){
   path('M-39 8L-84 -148H84L39 8Z',grad(0,8,0,-146,'#ffba4877','#ffba4800'));
   for(let j=0;j<10;j++)glint(67*Math.sin(14*j),-44-(j*23+t*27)%100,2+(j%4),'#ffe9ac');
   local(0,-83+Math.sin(t*3)*4,0,1,()=>{
    for(const y of [-10,0,10])oval(0,y,21,8,null,cyan,4,-.35);
    glint(18,-16,10,'#fff');
   });
  }
  const metal=done?'#79929c':'#ffcf67';
  local(0,done?-34:0,0,1,()=>{
   path('M-61 -16Q-61 -50 -46 -50H46Q61 -50 61 -16Z',grad(0,-50,0,-16,metal,'#ba5d36','#5d2840'),metal,3);
   for(const x of [-44,44])rr(x-5,-49,10,34,3,metal);
  });
  if(done)path('M-60 -48H60L65 -13H-65Z','#1d1931',metal,4);
  rr(-64,-14,128,44,7,grad(0,-14,0,30,'#8f422e','#46263c'),metal,4);
  for(const x of [-46,46])rr(x-5,-15,10,46,3,metal);
  rr(-15,-25,30,32,5,metal,'#633041',2);
  if(done)text('✓',0,-9,18,'#202844');else {disk(0,-13,6,'#572541');line(0,-12,0,-3,'#572541',5)}
 });
}
function riftHarborStation(h,t){
 const done=h.done.includes(h.id);
 if(h.id==='shop'||h.id==='vault'){
  const shop=h.id==='shop',c=shop?mint:amber;
  if(!done){
   const {x,y,r}=shop?riftPortCounter:riftPortChest;
   oval(x,y,r,r*.83,c+'18',c+'8f',2);glow(x,y,72,c+'55');
   for(let i=0;i<3;i++)glint(x+(i-1)*46,y+r*.78-7*Math.sin(3*t+i),5,c);
  }
  if(shop)riftNightShop(done,t);else riftLostChest(done,t);
  if(h.charge)meter(521,410,158,8,h.charge/(shop?1.2:.45),c);
 }else if(h.id==='relay'){
  for(const y of [323,361]){
   line(365,y,835,y,'#060e25',12);line(365,y,835,y,'#43608a',6);
   if(h.relay||done){g.save();g.setLineDash([28,10]);g.lineDashOffset=-t*132;line(365,y,835,y,mint,4);g.restore()}
  }
  for(const x of [365,835])local(x,342,0,1,()=>{
   const c=done?mint:x===(h.relay?835:365)?amber:cyan;
   glow(0,0,96,c+'64');oval(0,8,58,39,'#091125','#5a799b',6);
   oval(0,-3,53,36,'#102b46',c,4);
   path('M-42 0L-18 -20H16L42 0L16 22H-18Z',c+'2b',c,2);text(done?'✓':x===365?'1':'2',0,1,26,c);
  });
  if(h.relay)meter(407,300,386,6,h.relay/2.1,amber);
 }else if(h.id==='lift')for(const {x,y,to} of riftPortGates)local(x,y,0,1,()=>{
  const c=to==='A2'?mint:violet;
  glow(0,0,138,c+'99');oval(0,34,97,32,'#101b3a',c,3);oval(0,26,85,29,c+'46',c,2);
  disk(0,-10,61,grad(0,-74,0,49,'#10162e','#202450',c),c,4);
  for(let j=0;j<5;j++)local(0,-10,j*TAU/5+t,1,()=>{
   path('M-44 -57Q4 -89 37 -62L28 -54Q-4 -66 -32 -49Z','#1c2a49',c,2);
   path('M-19 -49Q33 -60 43 -11Q21 -49 -19 -49Z',c);glint(-35,-56,6,'#fff');
  });
  for(let j=0;j<3;j++)oval(0,26-(j*17+t*19)%54,31,8,null,'#ffffff69',2);
  text(to,-140,-17,31,c);text(to==='A2'?'转运带 · 涡轮':'浮冰坞 · 长镜',-147,12,15,'#fff');
 });
}
function riftPortEnemy(e,t){
 const a=e.aiming,c=e.jam?cyan:'#ff794c',hot=e.hp<e.max/2;
 oval(e.x,e.y+19,e.captain?46:21,10,'#03061b77');
 if(e.captain)local(e.x,e.y,0,1,()=>{
  for(const side of [-1,1])local(0,0,0,1,()=>{
   g.scale(side,1);g.translate(hot?5:0,Math.sin(t*4)*3);
   path('M19 -26L61 -42L49 -14L65 -18L51 15L27 30L27 3Z',grad(0,-36,0,30,'#ffdcac','#ac4564','#312447'),c,2);
   path('M36 -19L49 -30L38 0L51 -7L34 17Z','#360f30',c,2);
   glint(51,-29,a?10:5,'#fffcda');
  });
  path('M-18 -31L-27 -51L-8 -42L0 -59L8 -42L27 -51L18 -31Z',amber,'#6d2743',2);
 });
 if(e.hit)for(let j=0;j<5;j++)local(e.x,e.y,j*TAU/5+e.id,1,()=>line(22,0,25+e.hit*170,0,'#ffefb4',3));
 if(!a)return;
 const heat=clamp(1-a.t/teamRules().warning,0,1),angle=Math.atan2(a.y-e.y,a.x-e.x);
 g.save();g.setLineDash([14,7]);g.lineDashOffset=-t*32;
 for(let j=0;j<a.n;j++){
  const theta=angle+(j-(a.n-1)/2)*.23;
  const dx=1150*Math.cos(theta),dy=1150*Math.sin(theta);
  const stop=riftPortClearance(e,{x:e.x+dx,y:e.y+dy});
  line(e.x,e.y,e.x+stop*dx,e.y+stop*dy,e.jam?'#89f3ff77':'#ff654b9c',1+heat);
 }
 g.restore();
 if(a.ring)for(let j=0;j<9;j++)local(e.x,e.y,(e.shots+1)*.47+j*TAU/9,1,()=>path('M58 -6L73 0L58 6Z',amber));
 disk(e.x,e.y,(e.captain?45:24)+19*(1-heat),null,c,2+2*heat);
 if(!e.jam){disk(a.x,a.y,26-10*heat,null,'#ff7056',2);glint(a.x,a.y,9,'#ff9d77')}
}
function drawRiftHarbor(f,t){
 const h=f.harbor;
 if(riftDeckArt?.room!==h.id){
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;canvas.room=h.id;
  paint(canvas,()=>riftPortDeck(h.id));riftDeckArt=canvas;
 }
 g.drawImage(riftDeckArt,0,0);
 for(const [d,to] of Object.entries(riftPortRooms[h.id].doors))riftPortDoor(h,d,to,t);
 riftHarborStation(h,t);
 for(const e of f.foes)riftPortEnemy(e,t);
 for(const drop of s.drops){
  glow(drop.x,drop.y,48,mint+'81');oval(drop.x,drop.y+15,23,6,null,mint,2);
  for(let j=0;j<4;j++)glint(drop.x+Math.cos(j*4)*21,drop.y-((t*44+21*j)%47),4,mint);
 }
 if(h.fade>0){g.save();g.globalAlpha=h.fade;rr(0,83,W,502,0,'#08254e');g.restore()}
}
function drawRiftHarborHud(f){
 const h=f.harbor,room=riftPortRooms[h.id],done=h.done.includes(h.id),c=room.color;
 const goal={dock:'↑ 寻宝　 /　→ 速攻',guard:'巡逻队',raid:`截邮队　${h.wave} / 2`,vault:'速递线圈',shop:'折射盾　3 ◇',relay:'接力修复',chief:'稽查长',lift:'选择传送点'};
 // 占用通用远征进度条的位置；两侧各留足两张队员卡。
 rr(385,0,430,82,0,'#071225');
 text(`一层  /  A1   ${room.name}　·　${gradeNames[partyGrade(s)]}`,403,19,16,c,'left');
 const info=done?(riftPortFight(h.id)?'已开闸':'已领取'):goal[h.id];
 const boss=f.foes.find(e=>e.captain);
 text(info+(boss?'　'+Math.ceil(boss.hp)+' HP':''),403,45,20,'#fff','left');
 if(boss)meter(403,65,254,6,boss.hp/boss.max,pink);
 else text([riftKit(f.run.atlas),`已探 ${h.seen.length} / 8`].filter(Boolean).join('　'),403,68,14,'#a2bfdb','left');
 const pos=id=>{const [i,j]=riftPortRooms[id].xy;return [709+i*36,12+j*19]};
 for(const id of h.seen)for(const to of Object.values(riftPortRooms[id].doors))line(...pos(id),...pos(to),'#507393',3);
 for(const id of riftPortMap(h)){
  const [x,y]=pos(id),here=h.id===id,seen=h.seen.includes(id);
  if(here){glow(x,y,19,c+'67');path(`M${x-8} ${y}l8 -8l8 8l-8 8Z`,c,'#fff',1.5)}
  else if(seen)rr(x-8,y-5,16,10,3,h.done.includes(id)?mint:'#6b8caf');
  else {disk(x,y,8,'#152d4c','#7198b7');text('?',x,y,13,'#f4faff')}
 }
}
function riftHarborHint(f,p){
 const h=f.harbor,room=riftPortRooms[h.id],done=h.done.includes(h.id);
 for(const [d,to] of Object.entries(room.doors)){
  const door=riftPortDoors[d];if(dxy(p,door)>92)continue;
  if(!riftPortOpen(h,to))return '闸门锁定 · 击破守卫，或从入口撤退';
  if(h.safe.includes(d))return '闸门已开 · 先离开门口再踏入';
  if(riftPortTouch(p,door))return '等待队友到同一扇门 · 倒地与离线不计';
  return h.seen.includes(to)?'返回 '+riftPortRooms[to].name:'走进发光门 · 探索未知房间';
 }
 if(h.id==='lift'){
  const gate=riftPortGates.find(o=>riftAtGate(p,o));
  if(gate){
   const crew=s.p.filter(riftOnDeck),n=crew.filter(q=>riftAtGate(q,gate)).length;
   return `${gate.to}　${n} / ${crew.length} 抵达 · 等队友进入同一座传送门`;
  }
  return '全队进入同一座传送门　↑ A2 涡轮　↓ B1 长镜';
 }
 if(done)return {raid:'↑ 失物舱　→ 夜班补给所',guard:'向东，进入稽查长坞',chief:'南门通往发射月台 · 也可折返探索',shop:'折射盾已装配 · 按 E 蓄能，东门去换轨',vault:'冲刺减 Q 冷却 · 原路返回后向东',relay:'修复完成 · 南门通向稽查长坞'}[h.id];
 if(h.id==='dock')return '走进绿灯门　北：截邮夺宝　东：哨站近路';
 if(h.id==='vault')return '靠近宝箱停留 · 线圈干扰首次齐射，冲刺减 Q 冷却';
 if(h.id==='shop')return '房主在摊前停留 1.2 秒购买 · 过路可直走';
 if(h.id==='relay')return h.relay?'冲向右侧 ②　剩 '+h.relay.toFixed(1)+' 秒':h.onFirst?'超时 · 离开 ① 后重新踩下':'从 ① 到 ② 限时 2.1 秒 · 可直接走南门';
 if(h.id==='chief'&&f.foes[0]?.jam)return '线圈干扰首轮齐射 · 趁现在靠近输出';
 return ['跟踪线锁定后侧移 · 货柜挡子弹','避开扇射 · 冲刺穿弹可蓄能','扇射后小心追击落雷 · 不要停步'][partyGrade(s)];
}
