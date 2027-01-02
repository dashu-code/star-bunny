// 每场只留一张 1200×660 的静态底。几何来自当局坐标，不靠改动障碍物、判定或随机数修图。
const lunarCourt=(()=>{
 let floor,key;const still=matchMedia('(prefers-reduced-motion: reduce)');
 function make(kind,r){
  const c=document.createElement('canvas');c.width=1200;c.height=660;const p=c.getContext('2d');
  p.lineJoin=p.lineCap='round';let seed=52079;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  function stamp(path,fill,edge,w=1){if(fill){p.fillStyle=fill;p.fill(path)}if(edge){p.strokeStyle=edge;p.lineWidth=w;p.stroke(path)}}
  const cut=(d,...args)=>stamp(new Path2D(d),...args);
  const pen=(d,hue,width)=>cut(d,null,hue,width);
  const line=(x,y,u,v,hue,width)=>pen(`M${x} ${y}L${u} ${v}`,hue,width);
  function oval(x,y,w,h,...args){const d=new Path2D();d.ellipse(x,y,w,h,0,0,2*Math.PI);stamp(d,...args)}
  function box(x,y,w,h,a,...args){const d=new Path2D();d.roundRect(x,y,w,h,a);stamp(d,...args)}
  function at(x,y,a,k,fn){p.save();p.translate(x,y);p.rotate(a);p.scale(k,k);fn();p.restore()}
  function tint(a,b,...tones){const gr=p.createLinearGradient(0,a,0,b);tones.forEach((s,i)=>gr.addColorStop(i/(tones.length-1),s));return gr}
  const ink='#0e2330',iron='#446578',rim='#afac87',clay='#ce7041',light='#ffe1a6';
  function valley(y,scale){
   for(let j=0;j<3;j++)for(let i=-1;i<24;i++){
    const w=45+rnd()*95,x=i*58+j*12,h=scale*(.11+.65*rnd()-.14*j);const v=y+j*45;
    cut(`M${x} ${v-h}l${w*.42} -17l${w*.5} 12l${w*.41} ${h+12}h${-w*1.6}Z`,['#4e6a78','#294b5e','#193848'][j]);
    cut(`M${x} ${v-h}l${w*.42} -17l15 32l-27 22Z`,'#d0b28531');
   }
  }
  function bolt(x,y){oval(x,y,4,4,'#192e38');line(x-2,y,x+2,y,'#a9ad96',2)}
  function horizon(mood){
   box(0,0,1200,660,0,tint(0,510,...mood));
   for(let i=0;i<104;i++)oval(rnd()*1200,rnd()*302,.4+rnd()*1.3,.99,'#ffedb9ab');
  }
  function roof(x,y,a,k){at(x,y,a,k,()=>{
   for(let j=-1;j<=1;j++){
    box(32*j-13,0,27,59,6,'#2b4352',ink,3);box(32*j-11,4,23,23,3,iron);
    box(32*j-9,32,19,8,3,j?rim:clay);bolt(32*j,49);
   }
   cut('M-61 59H61L74 78H-74Z',iron,ink,3);line(-58,62,58,62,rim,2);
  })}
  function observatory(){
   horizon(['#162636','#28526b','#578498','#c39269']);
   oval(881,218,123,123,tint(107,328,'#a9baa6','#689ca3','#3c7484'));
   pen('M678 327Q854 281 1071 121','#ebd9a66e',8);pen('M707 336Q873 285 1068 139','#f1ca8c87',2);
   valley(422,190);
   // 圆顶观测室外圈，地面嵌黄铜准星，星核与陨石保持高对比。
   cut('M0 384Q600 155 1200 384V695H0Z',tint(282,599,'#183445','#345269','#142a3a'),ink,11);
   for(let i=-2;i<=2;i++)line(600+i*120,287+Math.abs(i)*13,600+i*305,663,'#102f415e',4);
   for(let j=0;j<5;j++)pen(`M-52 ${387+j*59}Q607 ${139+j*84} 1260 ${387+j*59}`,'#c7dfda22',2);
   for(const s of [-1,1])at(s<0?0:1200,314,0,.95,()=>{
    if(s>0)p.scale(-1,1);pen('M8 258Q11 -193 515 -251',ink,63);pen('M8 258Q11 -193 515 -251',iron,39);pen('M17 258Q29 -164 515 -242','#a79c7a',5);
    for(let i=0;i<6;i++)at(84+i*53,-57-i*34+i*i*2,.7,.48,()=>roof(0,0,0,1));
    at(46,150,-.78,1,()=>{box(-70,-32,138,64,10,iron,ink,6);box(52,-42,26,84,8,'#a05f3d',ink,5);oval(79,0,20,38,'#558b97',ink,6);oval(83,-8,5,23,'#8dc9c5')});
   });
  }
  function freight(){
   horizon(['#2c4a59','#1a3647','#324d5a']);
   for(let j=0;j<2;j++){
    const y=j?568:110;
    for(let i=0;i<18;i++)roof(24+i*69,y,j?Math.PI:0,.57);
   }
   for(const x of [105,1095]){
    box(x-94,186,188,303,47,'#142f40',ink,14);box(x-82,193,164,291,41,'#476471',iron,5);
    for(let j=-3;j<=3;j++)box(x-76,331+j*30,152,12,5,ink);
    for(const u of [-64,64])for(const v of [-130,130])bolt(x+u,340+v);
    oval(x,340,81,81,'#1b3645',rim,6);
    for(let i=0;i<16;i++)at(x,340,i*Math.PI/8,1,()=>line(0,-95,0,-86,i%2?iron:'#d6a875',5));
   }
   for(let j=-1;j<=1;j+=2){
    const a=340+j*53,b=340+j*72;
    pen(`M201 ${a}H482L553 ${b+27*j}H650L714 ${a}H997`,ink,35);
    for(let x=209;x<=1002;x+=26){const y=a+j*Math.max(0,1-Math.abs(x-603)/132)*56;line(x,y-9,x,y+9,iron,9)}
   }
   for(const x of [264,934])for(const y of [192,460])at(x,y,.14,1,()=>{p.globalAlpha=.47;
    box(-34,-29,71,69,5,'#896449',ink,4);box(-34,-36,71,66,5,'#a77d53',ink,4);pen('M-26 -29L28 21M22 -29L-21 20','#674732',9);
   });
   for(const y of [164,515]){oval(600,y,64,64,'#1b2932',iron,5);for(let j=0;j<7;j++)at(600,y,j*.8976,1,()=>box(-8,49,15,16,3,'#a3774a'))}
   oval(600,340,52,52,'#1d3644',rim,8);oval(600,340,44,44,'#172e40',iron,4);
  }
  function race(){
   horizon(['#1e485a','#397989','#4c8989']);
   for(let i=0;i<160;i++){
    const x=rnd()*1200,y=80+rnd()*513;pen(`M${x} ${y}q14 -5 36 -2`,'#aaccc855',1+rnd()*3);
   }
   for(const x of [0,1200])for(const y of [88,570])at(x,y,x?Math.PI:0,1,()=>{
    for(let i=0;i<18;i++)oval(rnd()*120,rnd()*135-71,22+rnd()*69,15+rnd()*41,'#183844','#739b88',3);
   });
   // 每一局都按实际门序画向心弯，不能在弯上生成新的判定。交叉处后画的桥面压住前段。
   const pts=r.gates;
   for(let i=0;i<6;i++){
    const A=pts[(i+5)%6],B=pts[i],C=pts[(i+1)%6],D=pts[(i+2)%6];
    const a=(v,l,n)=>v+(n-l)*.13;
    const path=`M${B.x} ${B.y}C${a(B.x,A.x,C.x)} ${a(B.y,A.y,C.y)} ${a(C.x,D.x,B.x)} ${a(C.y,D.y,B.y)} ${C.x} ${C.y}`;
    for(const [width,color] of [[139,'#112a36'],[132,'#98a799'],[124,'#743d30'],[112,'#304c5e']])pen(path,color,width);
    p.setLineDash([17,20]);pen(path,'#e1d0a982',3);p.setLineDash([]);
   }
   // 沿桥面画实际通行方向；特意避开各门的目标指示。
   for(let i=0;i<6;i++){
    const A=pts[(i+5)%6],B=pts[i],C=pts[(i+1)%6],D=pts[(i+2)%6];
    const mid=k=>(B[k]+C[k])/2+.04875*(C[k]-A[k]+B[k]-D[k]);
    const angle=Math.atan2(C.y-B.y,C.x-B.x);
    at(mid('x'),mid('y'),angle,1,()=>{
     for(const s of [-1,1]){pen(`M-9 ${s*17}l10 ${s*10} -10 ${s*10}`,'#d9dbb995',5);pen(`M5 ${s*17}l10 ${s*10} -10 ${s*10}`,'#d9dbb995',5)}
    });
   }
   for(const {x,y}of pts){oval(x,y,62,62,'#304e60',ink,5);for(let i=0;i<8;i++)at(x,y,.7854*i,1,()=>box(-8,-63,16,8,2,i%2?clay:light))}
  }
  function press(){
   horizon(['#3d4038','#52443b','#363636']);
   for(let j=0;j<21;j++){
    const x=96+j%7*168,y=171+Math.floor(j/7)*166;
    box(x-80,y-77,161,159,14,'#192b38',ink,5);
    box(x-78,y-80,157,151,10,tint(y-74,y+72,'#586a65','#3d535a','#364954'),ink,3);
    for(const u of [x-63,x+63])for(const v of [y-66,y+54])bolt(u,v);
    for(let i=0;i<16;i++)line(x-58+rnd()*20,y-48+i*7,x+53-rnd()*16,y-49+i*7,'#daeaed0a',2);
    line(x-57,y-76,x+53,y-76,rim,2);
   }
  }
  function gallery(){
   horizon(['#543842','#744a43','#445774']);
   for(let i=0;i<7;i++){
    const x=i*194+18;box(x-83,97,166,265,79,'#1e3046','#a87649',8);box(x-58,118,116,255,52,'#415675',ink,3);
    pen(`M${x} 124V289M${x-62} 187H${x+62}`,'#243047',9);
    line(x+88,101,x+88,371,rim,17);line(x+99,101,x+99,371,'#5c4432',11);
    cut(`M${x-120} 85q96 139 240 0Z`,'#8c3d46','#ae8754',5);
   }

   cut('M0 344Q650 296 1200 345L1270 610H-70Z',tint(325,580,'#364453','#1f3044'),ink,8);
   cut('M473 328H722L929 626H281Z','#6e3a46','#966c48',10);
   for(let i=0;i<6;i++){
    const x=i*194+18;
    cut(`M${x-47} 191h39l-22 119h-31Z`,'#ffe7ae19');
    for(const dx of [-77,77]){box(x+dx-9,107,18,201,6,'#704e41');line(x+dx-3,113,x+dx-3,280,'#c49060',3);box(x+dx-17,272,34,13,3,rim,ink,2)}
   }
   for(let i=0;i<4;i++){const x=600,y=357+57*i;pen(`M${x-38} ${y}l38 -16 38 16 -38 16Z`,'#eeae7945',4)}
   for(const x of [0,1200])at(x,81,0,1,()=>{
    if(x)p.scale(-1,1);cut('M-12 0H201Q134 214 69 220L139 612H-10Z',tint(0,502,'#a34b46','#4f2b42','#973f3f'),ink,7);
    pen('M23 205L88 225M10 216L86 238','#ad834b',9);
   });
  }
  function deck(night){
   horizon(night?['#0d2747','#335e7a','#779795']:['#164961','#cb8566','#fab571']);
   oval(609,255,112,112,tint(162,372,night?'#daeecd':'#fff1b6',night?'#698ba1':'#e89257'));
   if(night)oval(647,223,109,109,'#294e69');
   valley(445,183);
   for(const x of [0,1200])at(x,0,0,1,()=>{
    if(x)p.scale(-1,1);pen('M24 468V199L129 112H255',ink,38);pen('M23 467V197L132 111H253',iron,19);
    pen('M89 164H240L211 189H96',ink,13);line(196,173,196,216,ink,6);
    box(163,213,68,93,27,'#ba5733',ink,7);box(176,231,41,58,20,'#fbb25f');line(165,223,224,223,ink,6);line(167,293,224,293,ink,6);
    for(let j=0;j<21;j++){
     const a=17+j*27,b=459+Math.sin(j)*9;oval(a,b+14,19,19,ink);oval(a+4,b,13,12,iron,ink,2);
     for(const u of [-6,5])oval(a+4+u,b-11,3,9,iron,ink,2);
    }
   });
   box(0,477,1200,21,2,ink);box(0,496,1200,172,1,tint(500,651,'#98694e','#65473e','#1f3343'),ink,4);
   for(let i=-1;i<18;i++){const x=i*80;line(x,496,x+(x-600)*.44,660,'#432f2e',3);bolt(x+22,513)}
   line(0,497,1200,497,'#e7c481',5);line(0,538,1200,538,'#704d44',3);
  }
  function board(){
   horizon(['#102c3a','#375b68','#a37f62']);
   oval(610,274,290,247,'#274f62',ink,17);oval(610,274,258,219,tint(194,515,'#28445d','#6a8a88','#ffc783'),iron,13);
   oval(653,273,143,135,'#689196');valley(466,121);
   pen('M192 83Q104 316 268 506M1004 83Q1093 316 939 506',ink,51);
   pen('M192 83Q104 316 268 506M1004 83Q1093 316 939 506',iron,24);
   cut('M0 440L1200 452V671H0Z',tint(458,637,'#2f5363','#152e3f'),ink,8);
   // 座台下方的起重臂、左右两架装货滑轨。明度让给实选的皮肤和名字。
   for(const x of [0,1200])at(x,0,0,1,()=>{
    if(x)p.scale(-1,1);
    for(let j=0;j<9;j++){
     const y=102+j*39;line(113,y,149,y-9,ink,9);line(113,y-4,147,y-13,j===4?clay:rim,3);
     const z=75+j*58;line(z,472,z-108+j*16,648,'#102c36',3);
    }
    for(let j=0;j<5;j++){
     const z=40+j*31;pen(`M${z} 574l16 -26`,'#ab7545',12);
    }
    pen('M21 414H120L182 451H442L500 413',ink,13);
    pen('M21 411H120L182 448H442L500 410',rim,4);
    pen('M34 115V278M47 122V246M62 128V176','#d9c89568',3);
    for(let n=0;n<7;n++){
     const a=n*.31+1.73;
     at(610+280*Math.cos(a),274+243*Math.sin(a),a,.7,()=>{box(-23,-14,58,28,6,iron,ink,4);bolt(10,0)});
    }
   });
   for(const x of [288,912]){oval(x,438,129,28,ink);oval(x,429,126,26,iron,ink,4);oval(x,425,113,19,'#172e3f','#d8ae74',3)}

  }
  if(kind==='lobby')board();else if(kind==='ring')deck(r===1);else if(kind===2)freight();else if(kind===3)race();else if(kind===5)press();else if(kind===7)gallery();else observatory();
  if(kind!=='ring')box(0,0,1200,660,0,kind==='lobby'?'#08162555':'#07182942');
  // 透明雾、侧光和细颗粒在创建底板时烘焙一次，完全独立于模拟随机流。
  const shade=p.createRadialGradient(704,264,69,633,340,677);
  shade.addColorStop(0,'#ffc26d0e');shade.addColorStop(.53,'#16293702');shade.addColorStop(1,'#04142158');
  p.fillStyle=shade;p.fillRect(0,0,1200,660);
  for(let j=0;j<2400;j++){
   p.fillStyle=j%3?'#ffe8b312':'#09151d32';p.fillRect(rnd()*1200,80+rnd()*520,1+rnd()*5,.65+rnd()*.7);
  }
  return c;
 }
 function ground(ctx,kind,r){
  resetLabels();
  if(kind===1||kind===6||kind===8)return false;
  if(kind===2&&!r.boost)mark(600,r.top?164:515,122,122);
  const tag=kind===3?r.gates.map(({x,y})=>x+':'+y).join('|'):kind;
  if(key!==tag||!floor){floor=make(kind,r);key=tag}
  ctx.drawImage(floor,0,0);return true;
 }
 function tiles(ctx,r){
  ctx.save();
  for(const [j,owner] of r.tiles.entries())if(owner>=0){
   const {x,y}=tileCenter(j);ctx.save();ctx.translate(x,y);ctx.rotate(owner ? .24 : -.24);
   ctx.globalAlpha=.38;ctx.fillStyle=team[owner];ctx.beginPath();ctx.roundRect(-53,-48,106,92,19);ctx.fill();
   for(let i=0;i<7;i++)ctx.fillRect(-44+14*i,i%2?32:-50,8,11+(i*13)%20);
   ctx.globalAlpha=.74;ctx.strokeStyle='#152434';ctx.lineWidth=6;ctx.beginPath();
   if(owner)ctx.rect(-17,-17,34,34);else ctx.arc(0,0,20,0,Math.PI*2);ctx.stroke();ctx.restore();
  }
  ctx.restore();
 }
 // 客机每帧可能替换实体，按席位保留一帧运动历史。切场、过门、暂停和瞬移均不跨段绘制。
 const pose=[];
 function motion(ctx,p,t,i){
  const x=p.x,y=p.y,speed=Math.hypot(p.vx,p.vy),angle=Math.atan2(p.vy,p.vx);
  let prev=pose[i];
  if(!prev||t<prev.t||t-prev.t>.18||s.mode!=='fight'||s.round!==prev.round||s.rule!==prev.rule||s.ot!==prev.ot||Math.hypot(x-prev.lastX,y-prev.lastY)>158){
   prev=pose[i]={speed,angle,t,skid:-5,round:s.round,rule:s.rule,ot:s.ot};
  }
  prev.lastX=x;prev.lastY=y;
  if(!still.matches){
   if(t>prev.t&&prev.speed>170&&(speed<prev.speed*.55||Math.cos(prev.angle-angle)<-.25)){
    prev.skid=t;prev.heel=prev.angle;prev.x=x;prev.y=y;
   }
   const age=(t-prev.skid)/.21;
   if(age>=0&&age<1){
    ctx.save();ctx.translate(prev.x,prev.y);ctx.rotate(prev.heel);ctx.strokeStyle='#ffe7b2';ctx.lineWidth=2.8;ctx.globalAlpha=(1-age)*.74;
    for(let n=-1;n<=1;n+=2){ctx.beginPath();ctx.ellipse(-20-11*age,22*n,6+age*6,3,.27*n,0,6.284);ctx.stroke()}ctx.restore();
   }
   if(speed>145&&!p.stun){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.strokeStyle=team[i];ctx.lineWidth=3;ctx.globalAlpha=p.burst?.78:.45;
    for(const n of [-1,1]){ctx.beginPath();ctx.moveTo(-18,10*n);ctx.quadraticCurveTo(-28,19*n,p.burst?-70:-40,17*n);ctx.stroke()}ctx.restore();
   }
  }
  prev.speed=speed;prev.angle=angle;prev.t=t;
 }
 // 擂台浮字与头标共享避让位置；仅布置本帧的可见文字，不改动事件或粒子寿命。
 const labels=[];
 function resetLabels(){labels.length=0}
 function mark(x,y,w,h){labels.push({x,y,w,h})}
 function message(str,x,y,sz,color){
  if(s.rule===6&&!s.ot){text(str,x,y,sz,color);return}
  const w=Math.min(380,Array.from(str).length*sz+12),h=sz+7;
  for(const dx of [0,w*.74,-w*.74,w*1.5,-w*1.5]){
   const px=clamp(x+dx,w/2+7,W-w/2-7);
   for(const dy of [0,-30,-60,-90,30,60,90,-120,120]){
    const py=y+dy;
    if(py<107||py>571||labels.some(n=>Math.abs(px-n.x)*2<n.w+w&&Math.abs(py-n.y)*2<n.h+h))continue;
    mark(px,py,w,h);text(str,px,py,sz,color);return;
   }
  }
  text(str,clamp(x,w/2+7,W-w/2-7),y,sz,color);
 }
 function result(p){
  const w=Math.min(410,Array.from(p.txt).length*22+16),x=clamp(p.x,w/2+5,W-w/2-5),base=clamp(p.y-134,120,456);
  let y=base;
  for(const offset of [0,-33,-66,-99,33,66,99,-132,132]){
   const option=base+offset;
   if(option<114||option>480||labels.some(label=>Math.abs(option-label.y)*2<label.h+31&&Math.abs(x-label.x)*2<label.w+w))continue;
   y=option;break;
  }
  mark(x,y,w,29);g.shadowColor='#0e1923';g.shadowBlur=4;text(p.txt,x,y,22,p.color);
 }
 // 非球场：将跑动的步幅和急停的收脚带到兔兔身上，不替换头饰或人物数据。
 function gait(t,actor){
  if(still.matches||!actor)return 0;
  if(actor.stun)return -7;
  if(actor.burst)return 14;
  return Math.min(1,Math.hypot(actor.vx,actor.vy)/160)*Math.sin(t*23)*12;
 }
 function charge(i,z){
  if(!mobilePad){plate(z.x,z.y+99,i===me?'我方基地':'对方基地',team[i]);return}
  plate(z.x,z.y-101,i===me?'我方基地':'对方基地',team[i]);
 }
 return {ground,motion,tiles,dock:(i)=>make('ring',i),resetLabels,mark,result,gait,charge,message};
})();
