// 月港 · 画面只读房主状态；静态甲板只缓存当前房间的一张画布。
let riftDeckArt=null;
function riftPortCrate(x,y,c){
 local(x,y,0,1,()=>{
  riftPortFoot(0,19,42,11);
  path('M-40 18L40 18L56 38L-23 38Z','#02091788');
  for(const x of [-30,30])rr(x-8,20,16,10,3,'#0c1425','#48627d');
  path('M-40 -23H40V19L33 27H-33L-40 19Z',grad(0,-22,0,28,'#131f31','#2a445d','#0c162a'),'#071325',3);
  path('M-40 -18L-30 -39H30L40 -18L32 -10H-32Z',grad(0,-39,0,-10,'#adc9d2','#527895','#2c4764'),'#192d42',2);
  path('M-29 -21L-23 -34H23L29 -21Z','#192f4c','#9ab8c9',1);
  path('M-19 -30L17 -24M-19 -24L17 -30',null,'#567286',3);
  for(const i of [-1,1]){
   rr(i*29-5,-14,10,37,2,'#53728a','#11233c',2);rr(i*29-3,-10,6,13,1,c);
   disk(i*29,17,2,'#0c1c32');
  }
  rr(-18,-6,36,24,3,'#122439','#345372');rr(-12,-1,24,14,2,grad(0,-1,0,14,'#e4f8ff',c,c));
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
 const axis=Math.atan2(dy,dx);
 // 两扇闸板与锁舌一起缩回门墩；导向灯嵌在门槛内，不向人物方向漂移。
 local(x,y+6,axis,1,()=>{
  path('M-48 -63H38L54 -42V42L38 63H-48Z','#030a1ad9');
 });
 local(x,y,axis,1,()=>{
  path('M-45 -53H38L54 -35V35L38 53H-45Z','#071121','#384960',3);
  for(let i=0;i<6;i++)line(-40+i*16,-47,-40+i*16,47,'#203046',5);
  if(open){
   path('M44 -42V42L-102 54V-54Z',grad(44,0,-102,0,color+'45',color+'00'));
   path('M-84 -20L-73 -28H-14V28H-73L-84 20Z','#17283d','#52657b',2);
   for(let i=0;i<3;i++)local(-69+i*17,0,0,1,()=>{
    const chevron='M-6 -15L6 0L-6 15';
    path(chevron,null,'#020e20',9);
    path(chevron,null,reset||i===Math.floor(t*5)%3?color:color+'90',5);
   });
  }
  for(const sign of [-1,1])local(0,0,0,1,()=>{
   g.scale(1,sign);
   if(away<1){
    const a=away*46;
    rr(-21,a,59,49-a,2,grad(-21,0,38,0,'#1b283e','#587293','#24334c','#101d33'),'#071428',2);
    rr(-19,a,54,5,1,'#091528');line(-13,a+2,30,a+2,color,2);
    rr(-1,a,14,49-a,3,'#081629');rr(2,a,8,49-a,2,'#71869c');
   }
   path('M-47 49L-28 43H41L50 57L33 72H-31L-47 64Z',grad(0,42,0,72,'#a3bed1','#466584','#122640'),'#091326',3);
   path('M-38 50H27L19 62H-38Z','#07182e','#8cabbf');
   path('M-31 53H21L16 59H-31Z',color);disk(34,55,4,'#0c1c2e','#a4bbcf');
   glow(-28,53,39,color+'61');
  });
 });
 if(!open){
  // 横栓扣进两侧抱箍，中央是带锁眼的金属锁芯。
  local(x,y,axis,1,()=>{
   rr(-9,-46,18,92,3,'#091222','#071120',3);
   rr(-6,-45,12,90,3,grad(-6,0,6,0,'#60273a','#ff9d8e','#d94651','#58213d'));
   for(const v of [-37,37])rr(-15,v-6,30,12,3,grad(-15,0,15,0,'#526989','#b1ccde','#233855'),'#0b182e',2);
  });
  local(x,y-3,0,1,()=>{
   const block='M-24 -11L-15 -20H15L24 -11V11L15 20H-15L-24 11Z';
   local(0,6,0,1,()=>path(block,'#591e37','#081326',3));
   path(block,grad(-9,-20,10,18,'#ffcf9d','#d94655','#771f39'),'#390f25',2);
   disk(0,0,15,'#400e28','#fe9f84',2);disk(0,0,12,'#f85660');
   disk(0,-3,4.8,'#290e24');path('M-2 0L-4 8H4L2 0Z','#290e24');
   for(const a of [-19,19])disk(a,0,2,'#4a2433');
  });
 }else if(away>.75)local(x+10*dx,y+10*dy,0,1,()=>{
  riftPortDrum(-5,20,16,6,'#172c44','#13273a','#83a7bb');
  oval(0,-5,16,13,'#06192b',color,1.6);
  if(!known)text('?',0,-4,21,'#edffff');
  else if(to===h.from)path('M-8 -6H3C13 -6 11 3 4 3H0M-2 -12L-9 -6L-2 0',null,color,3);
  else path('M-9 -6L-3 0L9 -11',null,color,3);
 });
}
function riftNightShop(done,t){
 local(600,295,0,1,()=>{
  riftPortFoot(0,18,145,25);
  path('M-136 20L-116 -12H116L136 20V31H-136Z','#452337','#180f25',3);
  for(const i of [-1,1])local(0,0,0,1,()=>{
   g.scale(i,1);
   path('M106 -97L128 -114L144 -91V8L124 19Z',grad(110,0,144,0,'#4c2838','#ac4c40','#5a2a36'),'#452238',3);
   rr(117,-89,10,100,3,'#82383b','#ffbe70',2);
  });
  rr(-123,-94,246,105,7,'#241932','#e99255',3);
  for(const x of [-103,103]){
   rr(x-8,-85,16,101,3,'#764742','#f0b46f',2);
   for(const y of [-58,-28]){line(x-24,y,x+24,y,'#e8a56b',3);riftLetter(x,y-11,t,.47)}
  }
  // 独立的兔邮夜班店员，帽徽和摊位用同一种信封纹样。
  rabbit(0,-27,-42,.365,1,.04,t,false,6);
  path('M-147 -103L-113 -139H113L147 -103Z',grad(0,-139,0,-103,'#ffe8a2','#cc5149','#6a2435'),'#633448',3);
  for(let x=-96;x<=96;x+=24)line(x,-136,x*1.23,-118,'#7b273c',3);
  rr(-124,-142,248,9,4,'#ffbf68','#5d2935',2);
  for(let j=0;j<11;j++)local(-142+j*26,-102,0,1,()=>{
   const c=j%2?'#fff3cf':'#fb6156';
   path('M6 -18H27L26 5Q13 29 0 5Z',grad(0,-18,0,19,c,c,'#a94b44'),'#8b4040',1);
  });
  for(const x of [-141,141]){
   line(x,-102,x,-60,'#c2824d',2);glow(x,-56,67,'#ffa14388');
   oval(x,-52,14,22,'#ff6852','#ffd184',2);rr(x-8,-72,16,40,7,'#ffce72');
   for(const y of [-73,-31])rr(x-8,y-2,16,4,1,'#993924','#ffe091');
   line(x,-28,x,-13,amber,3);
  }
  path('M-126 -8L-110 -19H110L126 -8Z',grad(0,-19,0,-8,'#803c3b','#ffd285'),'#632536',2);
  rr(-126,-12,252,38,9,grad(0,-12,0,26,'#ffd387','#bc5148','#68354a'),'#452137',3);
  for(let x=-105;x<=105;x+=30)disk(x,6,3,'#fff1ab','#753443');
  for(const x of [-116,116])rr(x-4,-10,8,35,3,'#ffbc66','#893b3a',2);
  local(54,-18,0,1,()=>riftPortDrum(0,27,6,6,'#46243c',done?'#573249':mint,'#ffcf87'));
  if(!done)local(54,-53+4*Math.sin(t*3),0,1,()=>{
   glow(0,0,64,mint+'96');
   path('M-25 -17L-19 -21L31 -18Q33 13 5 28L0 27Z','#185477','#162842',2);
   path('M0 -28L25 -17Q27 11 0 27Q-27 11 -25 -17Z',grad(0,-28,0,27,'#fff',mint,'#176c80'),mint,2);
   path('M0 -20V18Q18 7 17 -11Z','#167594');glint(8,-7,9,'#fff');
  });
 });
}
function riftLostChest(done,t){
 local(600,305,0,1,()=>{
  riftPortFoot(0,25,77,19);glow(0,-15,145,done?'#6a829044':'#ffb13c7f');
  if(!done){
   path('M-39 8L-84 -148H84L39 8Z',grad(0,8,0,-146,'#ffba4877','#ffba4800'));
   for(let j=0;j<10;j++)glint(67*Math.sin(14*j),-44-(j*23+t*27)%100,2+(j%4),'#ffe9ac');
   local(0,-93+Math.sin(t*3)*4,-.35,1,()=>{
    rr(-12,-17,24,34,4,grad(-12,0,12,0,'#824535','#ffe3a5','#a04e32'),'#73343c',2);
    for(const y of [-10,0,10]){
     oval(0,y,21,8,null,'#084967',6);oval(0,y-2,21,8,null,cyan,3);
    }
    glint(18,-16,10,'#fff');
   });
  }
  const metal=done?'#79929c':'#ffcf67';
  const trim=grad(0,-60,0,30,metal,'#a96849',metal,'#824330',metal);
  local(0,done?-32:0,0,1,()=>{
   path('M-65 -14L-57 -47L-40 -61H40L57 -47L65 -14Z',grad(0,-61,0,-14,metal,'#ae5432','#5d2840'),'#452036',4);
   path('M-56 -46L-40 -59H40L56 -46Z','#ffd68b');
   for(const i of [-1,1])local(0,0,0,1,()=>{
    g.scale(i,1);path('M33 -60H42L51 -46V-14H40V-46Z',trim,'#603135',1.6);
    disk(45,-33,2,'#6d3031');
   });
   path('M-31 -36L0 -21L31 -36',null,metal,2);
  });
  if(done){
   path('M-60 -48H60L67 -13H-67Z','#1d1931',metal,4);
   path('M-59 -46L-44 -25H44L59 -46Z','#100f20');
  }
  rr(-65,-17,130,49,5,grad(0,-17,0,32,'#fa9a49','#913a30','#4f2139'),'#452034',4);
  for(const y of [-16,22])rr(-66,y,132,8,2,trim,'#67302d');
  for(const x of [-46,46]){
   rr(x-6,-17,12,49,3,trim,'#572c36',2);
   for(const y of [-8,19])disk(x,y,2.5,'#653139',metal);
  }
  rr(-15,-22,30,33,5,'#6a3533','#442036',2);rr(-15,-26,30,32,5,trim,'#572a32',2);
  if(done)path('M-8 -10L-2 -4L9 -16',null,'#202844',4);
  else {disk(0,-13,6,'#572541');line(0,-12,0,-3,'#572541',5)}
 });
}
function riftHarborStation(h,t){
 const done=h.done.includes(h.id);
 if(h.id==='shop'||h.id==='vault'){
  const shop=h.id==='shop',c=shop?mint:amber;
  if(!done){
   const {x,y,r}=shop?riftPortCounter:riftPortChest;
   local(x,y,0,1,()=>{
    riftPortDrum(0,r,r*.77,5,'#0b1729','#142139bb','#674653');
    oval(0,0,r-5,r*.77-4,c+'16',c+'83',2);glow(0,0,72,c+'55');
   });
   for(let i=0;i<3;i++)glint(x+(i-1)*46,y+r*.78-7*Math.sin(3*t+i),5,c);
  }
  if(shop)riftNightShop(done,t);else riftLostChest(done,t);
  if(h.charge)meter(521,410,158,8,h.charge/(shop?1.2:.45),c);
 }else if(h.id==='relay')riftPortTrack(h,t,done);
 else if(h.id==='lift')for(const gate of riftPortGates)riftPortLift(gate,t);
}
function riftPortEnemy(e,t){
 const a=e.aiming,c=e.jam?cyan:'#ff794c',hot=e.hp<e.max/2;
 const scale=e.captain?1.66:1;
 local(e.x,e.y,0,scale,()=>{
  riftPortFoot(0,23,24,7);oval(0,22,15,3,c+'51');
  // 前景通用敌舰是旋转的炮芯，这里补齐背面的悬挂支架与推进器。
  for(const i of [-1,1])local(0,0,0,1,()=>{
   g.scale(i,1);
   path('M7 -10L21 -15L26 -8L21 13L10 16Z',grad(11,-15,16,15,'#ffe4bf','#903a57','#331a39'),'#2e1331',1.6);
   path('M15 -6L22 -9L19 6L14 9Z','#340d22',c,1.5);
   oval(17,13,4,2,c);glow(17,15,9,c+'87');
  });
 });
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
 for(const cell of f.cells)riftPortCell(cell,t,f.run.forge==='turbo'?4:8);
 for(const drop of s.drops)if(drop.heal)riftPortMedkit(drop,t);
 for(const p of s.p){
  riftPortFoot(p.x,p.y+26,p.burst?34:27,8);
  if(!p.down)oval(p.x,p.y+26,19,4,inks[p.i]+'52');
 }
 // 预警在场景和机械件之后画；弹、地面落雷和人物仍由通用前景绘制。
 for(const e of f.foes)riftPortEnemy(e,t);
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
