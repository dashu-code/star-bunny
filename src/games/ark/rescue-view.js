// 屏幕上的舱门和设备直接使用房主碰撞坐标。没有独立的本地胜负计时器。
function arkDeck(r,t,self){
 const {pos,ports,door,room,nearestDoor}=arkRescue,p=r.crew[self],near=p?nearestDoor(p):-1;
 const ink='#061224',steel='#385478',brass='#f4c081',sky='#85fff3',warning='#ff895e';
 const pulse=.5+.5*Math.cos(t*5),goal=p?arkRescue.goal(r,p):0;
 rr(0,0,W,H,0,grad(0,0,W,H,'#091730','#1b2e51','#081427'));
 for(let i=0;i<76;i++)disk((i*397+Math.floor(t*12))%1200,i*111%660,1+i%3,'#baf5ff75');
 function cabin(j){
  const [x,y]=pos(j),air=r.pressure[j],hot=r.fire[j],cold=air<29;
  const lit=(j!==2||r.power&2)&&(j!==4||r.power&1),c=hot>30?warning:cold?'#f06ea1':lit?sky:'#72859f';
  local(x,y,0,1,()=>{
   rr(-176,-113,352,226,20,ink,steel,3);rr(-167,-106,334,212,17,grad(0,-109,0,107,lit?'#274766':'#192b48','#13233c',lit?'#1b3549':'#102137'),'#64869d',3);
   for(let i=-3;i<=3;i++)line(i*41,-98,i*41,97,'#d3fff70d');for(let j=-2;j<=2;j++)line(-159,j*39,159,j*39,'#d3fff70d');
   for(const sign of [-1,1])for(const v of [-1,1]){line(sign*149,v*83,sign*131,v*96,'#6a89a3',5);disk(sign*145,v*84,3,ink)}
   if(cold||hot>40)rr(-162,-100,324,200,16,c+(pulse>.5?'1e':'12'));
   text(arkRescue.names[j],-133,-77,23,'#edf8ff','left');text(Math.ceil(air)+'%',136,-77,20,c,'right');meter(28,-81,48,8,air/100,c);
   const ax=-87;local(ax,6,0,1,()=>{
    oval(0,29,62,17,'#040b2091');glow(0,1,65,c+'38');
    if(j===0){
     disk(0,0,44,steel,ink,4);disk(0,0,34,'#062944',c,4);oval(-8,-15,19,5,'#55d6ff63',null,1,-.4);
     for(let n=0;n<8;n++)disk(Math.cos(n*pi/4)*39,Math.sin(n*pi/4)*39,2.2,'#aac4d3');
     if(r.leak){path('M-13 -31L-5 -9 -11 -6 8 4 3 12 24 24M6 3L19 -8',null,amber,3);
      for(let n=0;n<6;n++){const u=(n/6+t*.7)%1;line(-15+u*96,28-n*10,-5+u*96,28-n*10,'#c6f8ffe8',2)}}else path('M-17 0L-6 11 16 -12',null,mint,6);
    }else if(j===1){
     rr(-51,-34,102,72,10,'#0a1931',steel,4);
     for(const k of [-1,1]){const on=r.power&(k<0?1:2),v=k*24;rr(v-13,-24,26,48,8,on?'#255f62':'#291f37',on?mint:'#965676',2);rr(v-9,on?-19:3,18,16,4,on?mint:'#be7897')}
     path('M0 -20L-11 4H-1L-6 20 10 -2H1L8 -20Z',amber);
    }else if(j===2){
     for(const a of [-1,1]){rr(a*37-15,-34,30,70,11,steel,ink,4);for(let k=0;k<4;k++)rr(a*37-10,-20+k*12,20,5,2,r.engine>+(a>0)?amber:'#0d1b34')}
     disk(0,0,33,'#09213c',brass,4);disk(0,0,24,r.load?amber:'#1b4358',c,2);
     for(let i=0;i<6;i++)local(0,0,i*pi/3+t*(r.load?4:.35),1,()=>path('M8 0L10 -22 16 -14Z',r.load?'#fff':c));disk(0,0,7,'#b1e6e8');
    }else if(j===3){
     rr(-58,-20,116,50,8,'#875440',brass,3);rr(-62,-32,124,23,6,'#df9460','#ffe4aa',3);
     for(let k=0;k<3;k++)rr(-48+34*k,-6,26,30,6,k<r.stock?'#ffd077':'#372844',ink,3);
    }else if(j===4){
     path('M-46 -27H-13V27H44',null,ink,21);path('M-46 -27H-13V27H44',null,lit?cyan:steel,12);
     disk(0,0,40,steel,ink,4);disk(0,0,32,'#092540',sky,2);
     for(let k=0;k<4;k++)local(0,0,k*pi/2+(lit?t*1.8:0),1,()=>path('M2 0Q-11 -18 7 -28L20 -20Z',lit?'#7ae7e8':steel));disk(0,0,8,brass);
    }else{
     rr(-37,-34,74,73,15,steel,ink,4);rr(-26,-24,52,48,12,'#081833',c,3);
     for(let k=-2;k<=2;k++)rr(-32,k*9-2,64,5,2,r.fuse?mint:'#7088aa');
    }
   });
   const job=[r.leak?'补裂口':'气密正常',r.power===3?'双路供电':r.power===1?'水泵供电':'引擎供电',r.load?'升压 '+Math.floor(r.charge)+'%':'装件 '+r.engine+'/2','库存 '+r.stock,lit?'注水 +12':'等待供电',r.fuse?'已接通':'冷却复位'][j];
   // 设备状态置于独立的舱底铭牌；四人聚在机台前也能读到供电和进度。
   const active=!r.done&&j===goal&&p;
   rr(-120,49,240,39,12,active?'#44313a':'#09182c',active?amber:steel,active?3:2);
   text(job,0,68,23,active?'#fff1b9':lit?c:'#bfd0e7');
   if(active)for(const side of [-1,1])local((94-6*pulse)*side,68,0,side,()=>path('M5 -10L-6 0 5 10',null,'#ffe998',5));
   if(hot>0){
    for(let i=0;i<4;i++)local(10+i*21,-3,0,.5+hot/185+.06*Math.sin(t*8+i),()=>{
     path('M0 0C-38 -6 -15 -25 -23 -36L-8 -28Q-1 -45 -2 -59Q32 -24 17 -7Z','#ff6845');path('M2 0Q-13 -6 0 -32Q20 -2 2 0','#ffed8a');
    });meter(5,38,124,7,hot/100,warning);
   }
  });
 }
 for(let i=0;i<6;i++)cabin(i);
 for(const [j,[a,b]] of ports.entries()){
  const [x,y]=door(j),shut=r.sealed>>j&1,c=shut?'#ff855c':mint;
  local(x,y,b-a===3?pi/2:0,1,()=>{
   rr(-17,-57,34,114,8,ink,near===j?'#fff':steel,near===j?4:2);
   for(const v of [-1,1]){rr(-13,v*49-5,26,10,4,c);rr(-11,v*(shut?21:36)-(shut?20:6),22,shut?40:12,3,shut?'#b54c4a':steel)}
   if(shut)path('M-8 -9L8 9M-8 9L8 -9',null,'#fff3c8',4);else path('M-6 -8L-12 0 -6 8 M6 -8L12 0 6 8',null,c,2);
  });
 }
 for(const [i,q] of r.crew.entries()){
  const player=s.p[i],color=inks[player.i];
  // 多人同时接触机台时只扇开头像，脚底锚点仍在真实操作位置；不改变判定。
  const group=r.crew.filter(o=>Math.hypot(o.x-q.x,o.y-q.y)<54);
    const center=pos(room(q.x,q.y))[0],spread=(group.length-1)*32;
  const anchor=group.length>1?Math.max(center-126+spread,Math.min(center+126-spread,q.x)):q.x;
  const x=anchor+group.indexOf(q)*64-spread,y=q.y;
  if(Math.abs(x-q.x)>2){line(q.x,q.y+27,x,y+21,color,3);disk(q.x,q.y+27,5,color)}
  oval(x,y+20,32,11,'#051732a0',color,i===self?4:2);
  if(q.flash>0)disk(x,y,35+(1-q.flash/.6)*32,null,color+'99',3);
  rabbit(player.i,x,y-.5+Math.sin(t*4+i)*2,.4,1,0,t,true,player.skin);
  if(q.part){rr(x+10,y+4,27,22,4,'#faab56',ink,3);rr(x+20,y+4,6,22,1,'#ffe9a9')}
  const y0=y<169?y+37:y-57;rr(x-28,y0-11,56,23,8,'#071325e8');text((player.i+1)+'P'+(i===self?' 你':q.bot?' AI':''),x,y0,17,color);
 }
 rr(0,0,W,90,0,ink);text('方舟抢修',68,44,32,'#fff','left');
 text('氧气',326,45,23,sky);meter(364,37,157,15,r.air/100,r.air<30?warning:mint);
 text('水 '+Math.floor(r.cool),561,45,24,cyan,'left');text('引擎 '+r.engine+'/2',686,45,23,amber,'left');
 text('复位 '+(r.fuse?'✓':'—'),838,45,23,r.fuse?mint:'#afc1d2','left');text(Math.ceil(r.time)+' s',1126,45,34,r.time<22?warning:'#fff','right');
 rr(0,579,W,81,0,ink);const goals=['舷窗 · 用零件密封裂口','配电 · 切换供电','引擎 · 安装零件','零件架 · 拿取零件','水泵 · 补充冷却水','冷却井 · 供水复位'];
 let hint=goals[goal];
 if(r.load)hint=!r.fuse?'保险烧断 · 重新供水复位':!(r.power&2)?'跳闸！回配电舱切至引擎':r.fire[5]>=36?'冷却井过热 · 用水灭火':'去配电或引擎舱加速升压';
 else if(r.engine===2&&goal===2)hint=r.leak&&(r.sealed&17)!==17?'先补漏或关紧舷窗两道门':'引擎 · 启动脱险';
 if(p?.deny>0){const j=room(p.x,p.y);
  if(p.denied==='guard')hint='靠近舱门，再开关隔断';
  else if(p.denied==='q')hint=p.part?'传件需要同舱空手队友':'对准着火舱室 · 水量至少 5';
  else if(Math.hypot(p.x-pos(j)[0],p.y-pos(j)[1])>115)hint='靠近舱内设备再操作';
  else if(!r.load)hint=['修补需手持零件',r.d?'电闸冷却中':'双路供电，无需切换',hint,p.part?'已经拿到零件':'零件已被队友取走',r.power&1?'水箱已满或泵过热':'先让配电舱给泵供电',r.fuse?'已复位':'需要至少 5 水'][j];
 }
 text(p?hint:'观战中',72,620,25,p?.deny>0||r.load&&!(r.power&2)?amber:'#cdedff','left');
 meter(582,615,330,12,r.charge/100,amber);text(Math.floor(r.charge)+'%',935,620,22,amber,'left');
 if(p)text(p.part?'携带零件':'双手空闲',1130,620,21,p.part?amber:'#9eb8ce','right');
}
const arkRefit={name:'抢修 · 暮光方舟',get rules(){return arkRescue},draw:arkDeck,
 brief:'抢修水泵、冷却复位，给引擎装满两件并供电启动。',keys:'移动 WASD / 按住船舱　空格 操作　E 隔门　Q 传件 / 灭火',
 grades:['双路供电 · 136 秒','单路切换 · 事故复燃','连续事故 · 更快失压'],
 help:['在机器附近按空格或点操作。零件架取件，先修舷窗保压或先封两道门，把零件留给引擎。','给水泵供电 → 在泵边注水 → 到冷却井复位。标准和挑战要去配电切回引擎。','引擎装入两件，再操作一次启动。升压时配电与引擎舱加速；标准档在 45% 跳闸，回配电重启。挑战档先重接冷却保险。','E 在最近门旁开关。Q 优先把手中零件传给同舱身边队友，否则用 5 水灭火。'],
 buttons(r,i){const p=r.crew[i],j=p?arkRescue.room(p.x,p.y):0,k=p?arkRescue.nearestDoor(p):-1;
  return [['补漏','切电',r.load?'升压中':r.engine<2?'安装':'启动','取件','注水','复位'][j]+' ␣',k>=0&&r.sealed>>k&1?'开门 E':'封门 E',p?.part?'传件 Q':'灭火 Q']},
 ending:r=>r.done===1?'引擎满压，方舟脱险':r.air<=0?'氧气耗尽，先隔舱止漏':'时间用尽，先注水复位再通引擎'
};
