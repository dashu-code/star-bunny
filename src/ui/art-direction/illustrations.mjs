// 月港邮航原画母版。不在游戏循环执行；离线光栅化为可独立检查的原件。
// 所有姿势用同一套手工轮廓：双耳、半球罩、橘色防拉织带、铆钉邮袋与气闸鞋。
export function illustrate(canvas,scene){
 const g=canvas.getContext('2d',{willReadFrequently:true}),W=canvas.width,H=canvas.height;
 let seed=23487;function dice(){return (seed=seed*16807%2147483647)/2147483647}
 const ink='#172f41',blue='#285068',milk='#fff4ce',rust='#b34828',orange='#ff873f',aqua='#4cabb5';
 g.lineCap='round';g.lineJoin='round';
 function inkIn(p,c,b,w=2){if(c){g.fillStyle=c;g.fill(p)}if(b){g.lineWidth=w;g.strokeStyle=b;g.stroke(p)}}
 const draw=(p,...v)=>inkIn(new Path2D(p),...v);
 const pen=(p,c,w)=>draw(p,null,c,w);
 function oval(x,y,w,h,...v){const p=new Path2D();p.ellipse(x,y,w,h,0,0,Math.PI*2);inkIn(p,...v)}
 function tile(x,y,w,h,r,...v){const p=new Path2D();p.roundRect(x,y,w,h,r);inkIn(p,...v)}
 function at(x,y,s,angle,f,sy=s){g.save();g.translate(x,y);g.rotate(angle);g.scale(s,sy);f();g.restore()}
 function layer(clip,paint){g.save();g.clip(new Path2D(clip));paint();g.restore()}
 function stops(q,colors){colors.forEach((c,i)=>q.addColorStop(i/(colors.length-1),c));return q}
 const sun=(x,y,u,v,...c)=>stops(g.createLinearGradient(x,y,u,v),c);
 const round=(x,y,r,...c)=>stops(g.createRadialGradient(x,y,0,x,y,r),c);
 const shell=(x,y,r)=>round(x,y,r,'#fffbe2','#f6efda','#bfcec6','#6a8899','#385771');
 const metal=(x,y,r)=>round(x,y,r,'#6d9cac','#41657c','#233d53','#132a3e');
 const fabric=(x,y,r)=>round(x,y,r,'#ffcf78','#fc8c41','#ce5329','#8b3829');
 function line(x,y,u,v,c,w){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function enamel(p,c,w=2.8){draw(p,c,ink,w)}
 function lug(x,y,r=2){oval(x,y,r,r,ink);oval(x-.25*r,y-.36*r,r*.72,r*.58,'#e9d8ac')}
 function badge(x,y,k,side){at(x,y,k,0,()=>{
  if(side)draw('M0 -12L12 0L0 12L-12 0Z',milk,ink,2);
  else draw('M-15 -9H15L0 1Z M-15 -5L0 5L15 -5V10H-15Z',milk);
 })}
 function ear(x,y,t,paint){at(x,y,1,t,()=>{
  enamel('M-16 5C-31 -49 -20 -105 -1 -104C19 -105 28 -51 14 5Z',shell(-9,-77,78),3.6);
  draw('M-8 -7C-16 -56 -11 -91 1 -91C11 -88 17 -52 7 -10Z',sun(-9,-74,17,-44,'#bd706b','#ffb989','#e4816e'));
  pen('M-17 -51Q-20 -86 -6 -99','#fffbd9',3.7);
  draw('M-21 -25L19 -29L19 -16L-18 -12Z',paint,ink,1.3);line(-17,-23,13,-26,'#fff8c7',2);
 })}
 function boot(x,y,k,t,hue){at(x,y,k,t,()=>{
  enamel('M-21 -18L12 -16L18 -5Q45 6 30 20L-17 20Q-26 14 -21 -18Z',shell(8,-9,35));
  draw('M-23 8Q10 14 36 5L32 19Q8 26 -19 20Z',ink);line(-14,16,21,16,'#7095a1',3);
  tile(-21,-19,37,13,4,hue,ink,2);line(-14,-15,7,-15,'#ffecc5',2);
 })}
 function mitten(x,y,k,t,hue){at(x,y,k,t,()=>{
  tile(-22,-14,20,31,4,hue,ink,2.7);
  enamel('M-9 -12Q-7 -26 3 -24L8 -16Q25 -20 24 -6L22 8Q21 19 -3 15Q-14 14 -9 -12Z',shell(5,-12,29));
  pen('M11 -5L23 -6 M10 3H22','#64818a',2.3);pen('M1 -21L-3 -16 M9 -13L18 -13',milk,2.5);
 })}
 function head(side,tilt,pose){
  const color=side?orange:aqua;
  at(0,0,1,tilt,()=>{
   ear(-25,-46,pose==='brace'?-1.35:pose==='dive'?-.88:pose==='ride'?-.95:-.4,color);ear(28,-50,pose==='brace'?-.86:pose==='dive'?-.36:pose==='ride'?-.58:.135,color);
   oval(-4,1,83,75,shell(23,-51,132),ink,5);
   draw('M-84 -9Q-76 -50 -43 -66L-26 -65Q-64 -33 -64 5Z',color,ink,2);
   oval(9,3,73,66,metal(15,-36,98),ink,3);oval(11,5,66,58,sun(4,-63,22,57,'#386b89','#78b5c0','#1f4659'),ink,3);
   // 头盔内的暖反光、软面罩与表情。逆光侧只留一条轮廓光。
   const face='M-44 10C-46 -32 6 -49 48 -29Q73 -12 69 17Q65 53 13 55Q-30 55 -44 10Z';
   draw(face,round(27,-16,69,'#fffde9','#ffeccf','#e9d5b7','#76939d'));
   draw('M-40 -2Q-22 -46 41 -39L56 -27Q36 -33 16 -24L11 -30Q-15 -26 -40 -2Z','#b9c9bc');
   for(const x of [-4,47]){
    oval(x-3,21,10,5,'#ee9276a8');oval(x,5,x===47?6:7,12,ink);
    oval(x+1,0,2.6,3.2,'#fffce5');oval(x-2,12,1.7,1.5,'#48829b');
   }
   if(pose==='dive'||pose==='ride'||pose==='brace')pen('M-13 -11L3 -6 M53 -11L42 -7',ink,3);
   draw('M17 13Q23 9 31 13Q24 22 17 13Z','#973d37');pen('M14 20Q20 26 24 17Q29 25 35 19',ink,2.5);
   draw('M-48 -13Q-35 -57 27 -52Q-10 -46 -28 -20Q-43 -1 -48 -13Z','#fffbdba1');
   pen('M42 -41Q65 -30 72 -9','#fff3cf',3.8);oval(-26,-11,5,3,'#ffe8bfbc');
   pen('M-61 25Q-31 76 27 66','#ffd786',3.6);
   oval(-67,11,23,29,metal(-55,-8,38),ink,3);oval(-72,9,19,23,shell(-64,-6,38),ink,2.2);
   oval(-72,10,11,14,color,ink,2);line(-73,5,-73,14,milk,3.5);lug(-72,-8);lug(-72,28);
  });
 }
 function bunny(x,y,k,pose='push',side=0,rot=0,flip=1){
  const hue=side?orange:aqua,far=side?'#a4412c':'#22657b',dive=pose==='dive',push=pose==='push',ride=pose==='ride',idle=pose==='idle',brake=pose==='brake';
  at(x,y,k,rot,()=>{
   if(flip===-1)g.scale(-1,1);
   // 先铺远腿、远臂再画背包，避免动作只剩一张贴图旋转。
   const hx=dive?52:push?30:ride?18:brake?-34:7,hy=dive?-19:ride?-53:brake?-46:-72;
   const foot=dive?[-144,44,-.91]:push?[50,109,-.12]:ride?[47,64,-.1]:idle?[29,101,.1]:brake?[85,88,-.44]:[53,77,.32];
   const leg=(u,v,t)=>{pen(`M-15 49Q${(u-20)/2} ${v-25} ${u} ${v}`,ink,40);pen(`M-15 49Q${(u-20)/2} ${v-25} ${u} ${v}`,'#587e92',32);boot(u,v,.97,t,hue)};
   leg(...foot);
   const reach=dive?[172,-68]:push?[124,10]:ride?[106,-5]:[66,23];
   line(0,6,...reach,ink,35);line(0,6,...reach,'#87a8ae',28);mitten(...reach,.98,-.42,hue);
   oval(-73,56,20,20,shell(-65,43,27),ink,2.8);
   at(-66,6,1,ride?.27:.16,()=>{
    tile(-38,-39,66,86,14,metal(-34,-20,90),ink,4);
    tile(-37,-35,61,30,8,fabric(6,-40,56),ink,3);line(-29,2,-29,34,'#73919e',3);
    tile(-15,-29,14,74,4,'#cf6235',ink,1.8);tile(-19,-10,22,18,3,'#e3cd98',ink,2);tile(-15,-5,14,7,1,ink);
    pen('M-36 21H25 M-36 28H25','#193046',1.7);
   });
   enamel('M-51 -24Q7 -42 33 -7Q51 44 21 64Q-10 80 -55 56Q-71 22 -51 -24Z',shell(17,-12,88),4);
   if(!ride)leg(...(dive?[-125,95,-.68]:push?[-101,95,.72]:idle?[-36,99,-.13]:brake?[24,111,-.38]:[-94,41,1.17]));
   pen('M-49 5Q-22 43 30 45',ink,18);pen('M-49 5Q-22 43 30 45',orange,12);line(-20,29,-4,35,'#fff7d1',2.7);
   draw('M-22 -5Q-98 -46 -145 -19L-121 -9L-150 16Q-97 -14 -36 20Z',fabric(-105,-20,79),ink,3);
   pen('M-126 -13L-98 -15L-70 -9','#ffe1a4',3);
   oval(-4,-8,57,24,fabric(-5,-22,58),ink,3);at(hx,hy,dive?.89:1,0,()=>head(side,dive?-.07:brake?-.22:push?.17:ride?.16:-.035,pose));
   const hand=dive?[145,19,.1]:push?[95,22,-.25]:ride?[77,21,-.48]:brake?[57,35,-.3]:idle?[-22,53,1.1]:[-77,32,2.9];
   const arm=`M-35 8Q${hand[0]*.31} ${hand[1]+25} ${hand[0]} ${hand[1]}`;
   pen(arm,ink,41);pen(arm,shell(3,0,65),34);pen(`M-37 2L-25 11`,'#fff2cc',6);
   oval(-35,10,19,18,hue,ink,2.5);badge(-35,10,.72,side);mitten(hand[0],hand[1],1.15,hand[2],hue);
  });
 }
 function ball(x,y,k,angle=0){at(x,y,k,angle,()=>{
  oval(0,0,48,48,round(-21,-25,80,'#fffdd8','#f8d585','#ef8435','#86332b'),ink,4);
  for(let i=0;i<5;i++)at(0,0,1,i*Math.PI*2/5,()=>{
   draw('M0 -16L-15 -32L-10 -45L6 -46L17 -30Z',ink);pen('M15 -31L29 -23','#70372b',1.8);
  });draw('M0 -18L18 -5L11 16H-11L-18 -5Z',milk,ink,3);pen('M-39 -18Q-27 -42 -6 -42','#fff6cf',4);
 })}
 function vapour(x,y,k,light,shade){at(x,y,k,0,()=>{
  const puff='M-154 5Q-129 -4 -101 -3Q-98 -31 -72 -24Q-59 -54 -28 -39C-23 -89 68 -76 69 -26Q104 -31 113 -6Q151 -7 176 6L-172 11Z';
  draw(puff,sun(0,-63,10,12,light,shade));draw('M-114 3Q-84 -19 -56 -10Q-44 -33 -15 -19Q20 -46 39 -23L10 -22Q-6 -4 -35 -8Q-67 12 -114 3Z',shade);
  line(85,14,244,14,light,2);
 })}
 // 所有舷窗远景都使用封舱飞行态。右侧驾驶罩、后掠翼、尾部轴向喷口；不带支架和梯子。
 function ferry(x,y,k,angle=0){at(x,y,k,angle,()=>{
  draw('M-214 -9L-492 -3L-298 11L-384 21L-204 25Z',sun(-470,0,-204,0,'#f7bd6000','#fff3c4'));
  enamel('M-200 8L-257 -124L-207 -118L-90 -33Z',shell(-190,-129,203),7);
  pen('M-243 -97L-198 -91',rust,14);
  enamel('M-191 -46L-61 -50L-21 -85Q72 -110 145 -57L254 -1Q304 37 217 50L-62 74L-203 40Z',sun(0,-86,1,71,milk,'#e9dfbd','#7491a3','#20394f'),6);
  draw('M70 -73Q126 -73 198 -17L122 -20Z',metal(169,-83,80),ink,5);pen('M109 -63L146 -22','#dfdeb9',6);
  pen('M-154 -12H16L84 18L239 12',rust,16);for(let i=0;i<4;i++)oval(-97+36*i,-32,12,13,'#ffcf78',ink,6);
  enamel('M70 6L-44 70L-201 127L-230 104L-124 9Z',sun(-96,9,-108,114,milk,'#afbeba','#66859a'),6);
  pen('M-184 114L-89 30',orange,13);tile(-245,-23,99,55,13,blue,ink,6);tile(-248,-15,20,42,7,'#ffe6a2',ink,4);
  pen('M-198 -11V20','#8eabba',8);oval(242,23,11,6,milk);
 })}
 // 断层海：巨弧深处的信标、隔谷的石阶与水面反光共用一条水平线。
 function reach(){
  tile(0,0,1600,560,0,sun(800,0,800,395,'#1a4669','#508da0','#a3c5b9','#ffe3aa','#ef9866'));
  oval(935,204,476,470,round(935,204,469,'#fff3b9','#ffe7b480','#fbd5af00'));
  const globe='M296 126a224 224 0 1 0 448 0a224 224 0 1 0 -448 0';
  draw(globe,sun(440,-65,715,213,'#21496e','#6da1ad','#c3d7c4','#ffe8b7'),'#ffe8b3',3);
  layer(globe,()=>{
   for(let i=0;i<18;i++){const y=-45+i*16;pen(`M261 ${y+85}Q607 ${y+32} 814 ${y-132}`,i%3?'#316a8724':'#fff4bc6e',3+dice()*17)}
  });
  pen('M158 339Q457 279 876 -67','#fee6b7b3',6);pen('M197 349Q526 239 804 11','#fff1c18a',1.5);
  for(let i=0;i<52;i++){const x=430+dice()*1055,y=3+dice()*133;oval(x,y,1.1,1.3,'#fff3d6bd')}
  for(const [x,y,k]of [[647,165,.69],[740,185,.43],[1021,128,.62],[1144,98,.6],[1333,255,1.6],[875,264,1.6]])vapour(x,y,k,'#fff2c6','#f2ca9c');
  // 目标是沉入云海的破环，缺口从任一横屏裁切都看得见。
  at(939,196,.81,-.1,()=>{
   const rim='M-33 97A105 105 0 0 1 -38 -97M-9 -105A105 105 0 0 1 88 57';
   pen(rim,'#66838a',22);pen(rim,'#bfd2b4',13);pen(rim,'#fff3c3',4);
   for(const a of [-2.72,-2.29,-.96,-.62,-.17,.25])at(0,0,1,a,()=>{tile(88,-9,37,18,3,'#7a9999');line(99,-6,123,-6,'#fbe9b4',3)});
   draw('M-54 114L-30 28L-14 19L-11 -33L0 -60L13 -29L13 27L30 35L64 121Z',sun(-33,-7,43,1,'#4f7788','#7f9390','#caac84'));
   draw('M-12 -30L0 -60L12 -30L0 -17Z','#fff9cc','#df8856',3);line(0,-26,0,19,'#fff4c6',5);line(0,-61,0,-187,'#fff6b77a',4);
  });
  function ridges(y,c,top){let x=-45;while(x<1600){const w=12+dice()*58,h=15+dice()*99;
   draw(`M${x} ${y}l3 -${h*.77}l${w*.34} -${h*.23}l${w*.66} 7l13 ${h}Z`,c);
   draw(`M${x+3} ${y-h*.77}l${w*.34-3} -${h*.23}l${w*.66} 7l-${w*.68} 4Z`,top);x+=w*.8;
  }}
  ridges(333,'#92a5a0','#e2d0a5');tile(0,319,1600,154,0,sun(0,319,0,450,'#ffe0ab','#b4c0a8','#426878'));
  for(let i=0;i<98;i++){const x=200+dice()*1260,y=320+dice()*102;line(x,y,x+14+dice()*122,y,dice()>.4?'#fff1b78e':'#42758562',1+dice()*2.6)}
  for(const [x,y,s] of [[550,282,.82],[1244,325,.56],[1390,265,1.37],[399,292,.86]])at(x,y,s,0,()=>{
   draw('M-191 85L-156 -123L-92 -176L-18 -189L-3 -142L4 -40L96 -35L112 86Z','#42677c');
   draw('M-23 -183L-3 -142L3 -40L61 -34L-6 47L-46 29Z','#668b96');pen('M-11 -132L-8 -94M7 -39L62 -33','#f3c494',4);
  });
 }
 function slate(x,y,k,a=0,flip=1){at(x,y,k,a,()=>{
  g.scale(flip,1);
  draw('M-145 63L-123 -31L-62 -80L73 -86L129 -42L155 57L-65 91Z',sun(-44,-76,36,90,'#385772','#202f4b','#112839'));
  draw('M-145 63L-123 -31L-74 -44L-53 -6L-65 91Z','#3f687a');draw('M-126 -31L-62 -80L73 -86L129 -42L31 -54L-53 -6L-74 -44Z',sun(59,-84,89,-22,'#9fa898','#60788a','#34526e'));
  draw('M-53 -6L31 -54L129 -42L66 2L-5 47Z','#2d4864');draw('M129 -42L155 57L62 27Z','#1a2e43');
  pen('M-117 -33L-61 -79L22 -82M37 -83L73 -86L112 -54','#ffcb86',4);pen('M-52 -5L29 -53L52 -51','#83acb4',3);
  pen('M-10 -28L-4 -9L-16 22M-4 -7L29 -28M-64 68L-73 11L-86 -4','#142d47',3);
  for(let j=0;j<12;j++){const x=-94+dice()*138,y=-50+dice()*65;line(x,y,x+dice()*18+1,y-8,'#a1b8aa3c',2)}
 })}
 function spark(x,y,k,a=0){at(x,y,k,a,()=>draw('M-45 -4L-13 -12L-22 -47L4 -18L24 -36L11 -7L55 0L15 6L28 24L6 14L-3 47L-9 14L-38 22L-21 4Z','#fff8c6','#ffb450',2.8))}
 // 反击手。后手压扳机，前手托住准星下的套管；石台承住枪托。
 function scout(){
  at(642,184,.68,-.045,()=>{
   tile(-94,-38,94,104,20,metal(-81,-24,104),ink,4);tile(-94,-31,23,72,6,fabric(-88,-33,82),ink,4);
   draw('M-54 4Q-105 -5 -164 -70L-153 -32L-186 -36Q-129 13 -69 24Z',fabric(-118,-33,92),ink,3);
   enamel('M-53 77Q-83 1 -22 -14Q41 -28 54 76Z',shell(24,4,81),4);
   oval(-10,4,60,22,fabric(-14,-9,65),ink,4);
   pen('M10 28Q74 84 141 35',ink,37);pen('M10 28Q74 84 141 35','#819ca4',29);
   at(-5,-65,.97,.015,()=>head(1,-.03,'ride'));
   at(104,2,1,-.158,()=>{
    enamel('M-102 9L-80 -6L-22 -9L-4 14L-99 30Z',metal(-62,0,49),4);
    tile(12,-16,84,36,6,ink);tile(37,-13,44,13,4,aqua);tile(39,-6,42,5,2,milk);
    tile(76,-22,32,45,5,shell(75,-15,55),ink,4);tile(99,-19,16,38,5,ink);tile(110,-13,8,26,1,'#ffbf73');
    tile(-56,-23,101,49,11,shell(6,-27,82),ink,4);tile(-31,-31,57,9,3,ink);tile(-20,-39,19,13,4,orange,ink,3);
    for(let j=0;j<3;j++)line(12+j*10,-11,8+j*10,3,ink,4);tile(-49,-16,43,19,5,orange,ink,3);line(-36,-8,-15,-8,milk,4);
    tile(-49,18,28,34,6,ink);mitten(26,28,1,-.21,orange);
    draw('M118 -10L132 -7L160 -22L149 -4L198 0L162 6L170 19L133 10L118 11Z','#ffbf57');draw('M118 -6L158 0L118 6Z',milk);
   });
   pen('M-40 16Q-66 77 61 40',ink,42);pen('M-40 16Q-66 77 61 40',shell(-7,22,89),34);oval(-40,17,20,20,orange,ink,3);badge(-40,17,.82,1);mitten(65,42,1.03,-.27,orange);
  });
  // 一发有体积的短弹越过前卫的耳尖；没有贯屏光束。
  at(967,116,1,-.20,()=>{
   draw('M-98 0L-18 -6L-38 -12L8 -8L23 0L9 9L-33 11L-23 5Z',sun(-106,0,4,0,'#ffa74300','#ff8842','#ffce58'));
   draw('M-5 -7Q24 -10 29 0Q22 9 -4 7Z',milk,'#df6c34',2.6);line(3,-3,3,3,orange,4);
  });
 }
 // 岩甲掠兽的爪尖落在盾沿；尾部的甲片和肋板沿弯曲脊线递减，不是平贴图标。
 function ravager(){
  at(1189,209,1.04,-.22,()=>{
   const hide=sun(0,-85,12,74,'#67526b','#422d51','#241f3e','#1e2c4a'),scale=sun(-24,-70,-3,45,'#f0a358','#bc5746','#6b3950','#281e3a');
   pen('M63 2C214 2 230 168 380 20',ink,41);pen('M63 2C214 2 230 168 380 20','#68445a',32);
   draw('M297 75Q365 34 392 -23L389 9L443 -9Q402 50 357 65Z',scale,ink,3);
   for(let j=0;j<6;j++)at(184+j*30,[45,60,72,76,69,58][j],1-j*.085,.6-j*.19,()=>{enamel('M-13 -4L27 -33L13 13L-6 17Z',scale,3)});
   enamel('M-11 -56Q133 -97 197 12L188 51L118 31L64 66L12 55Z',hide,5);
   enamel('M103 13Q213 -11 201 76L165 105L117 85L145 66L150 37L106 48Z',hide,4);
   for(let j=0;j<3;j++)draw(`M${127+j*12} ${82+j*6}q-21 0 -23 25l25 -10Z`,milk,ink,3);
   for(let j=3;j>=0;j--)at(19+j*34,-62+j*j*5,1-j*.084,.09*j,()=>{
    enamel('M-26 25Q-6 -18 67 -36L43 0L44 34L0 58Z',scale,4);pen('M-21 21Q12 -15 59 -31','#ffd278',4);draw('M0 48L15 11L37 3L26 24Z','#8a454c');
   });
   // 远臂位于下颚后。
   pen('M32 29Q-16 125 -99 74',ink,41);pen('M32 29Q-16 125 -99 74','#563950',34);
   draw('M-72 63L-108 43L-99 71L-126 61Q-108 99 -69 91Z',milk,ink,4);
   enamel('M-88 -50Q-70 -83 -12 -71L56 -53L44 21L1 57L-58 66L-94 45L-103 1Z',hide,5);
   draw('M-86 13Q-48 15 -36 7Q-48 58 -87 49Z','#992f42');draw('M-78 30L-66 48L-48 20L-45 39L-64 60L-87 50Z','#ff8669');
   draw('M-100 3L-79 13L-86 36L-91 22L-108 20Z M-61 14L-50 13L-57 27Z M-78 53L-68 36L-60 52Z',milk,ink,2.6);
   enamel('M-113 -1L-106 -37L-69 -79L-7 -88L54 -112L36 -70L73 -77L29 -21L3 -21L-16 -31L-64 3Z',scale,4);
   draw('M-106 -36L-69 -78L-8 -87L-47 -55Z','#ec8d49');pen('M-110 -9L-104 -37L-69 -78L-25 -84M-21 -83L44 -107','#ffd473',4);
   draw('M-95 -21L-46 -42L20 -59L-23 -32L-71 -4Z',ink);draw('M-82 -15L-38 -35Q-59 0 -82 -15Z','#ffb54f');oval(-69,-18,5,5,'#fffbc6');
   draw('M-14 -15L21 -7L47 -14L36 13L-18 42L-6 19Z',scale,ink,3);pen('M-9 -12L17 -5',orange,3);
   enamel('M66 -29Q136 -12 105 70L32 98L-35 100L-66 71L-21 64L39 38Z',hide,5);
   enamel('M65 -28Q111 -42 140 -3L119 19L132 26L78 54L58 33Z',scale,4);pen('M72 -26Q113 -33 130 -7','#fcaf60',4);
   draw('M-18 57L26 62L27 98L-21 114L-58 108L-67 77Z',scale,ink,4);
   for(const [x,y,t] of [[-56,71,.17],[-57,87,-.04],[-42,105,-.32]])at(x,y,1,t,()=>{
    draw('M13 6Q-9 -22 -57 -3L-21 2L7 18Z',sun(-39,-12,-38,21,'#ffda8b',milk,'#b97c5b'),ink,3);pen('M-43 -6Q-12 -12 5 0',milk,3);
   });
  });
 }
 function guard(){
  // 低重心弓步，前肘锁在横把上；后脚蹬住岩面。盾内缘、夹层玻璃与外缘分开。
  at(895,366,.95,.035,()=>{
   const leg=(d,x,y,t)=>{pen(d,ink,51);pen(d,'#617e94',42);pen(d,'#355370',22);boot(x,y,1.16,t,aqua)};
   leg('M-15 40Q76 13 67 98',67,91,-.05);
   line(4,-4,145,-53,ink,43);line(4,-4,145,-53,'#6a91a3',35);
   tile(-115,-40,94,98,20,metal(-109,-34,117),ink,5);tile(-114,-38,77,35,10,fabric(-88,-32,58),ink,3);
   tile(-91,-38,21,87,5,'#d85c32',ink,2);tile(-96,-15,30,21,5,'#e8c184',ink,3);tile(-89,-9,16,8,2,ink);
   line(-107,16,-107,31,'#75949d',3);oval(-88,65,24,25,shell(-97,46,47),ink,4);
   enamel('M-39 -41Q38 -44 53 36L27 61L-57 78L-72 29Z',shell(31,-27,122),5);
   pen('M-63 39Q-28 58 36 32',ink,20);pen('M-65 37Q-28 57 35 30',orange,12);
   leg('M-32 52Q-63 99 -124 99',-124,96,.56);
   draw('M-23 -25C-105 -12 -134 -102 -237 -55L-196 -45L-221 -14Q-173 -40 -123 -9Q-85 14 -23 -4Z',fabric(-139,-58,110),ink,3.5);
   pen('M-213 -54Q-160 -70 -104 -38','#ffdf90',4);pen('M-163 -37Q-130 -27 -127 -20','#a74635',3);
   oval(-4,-18,68,27,fabric(-22,-45,80),ink,4);
   at(1,-85,1.1,.005,()=>head(0,.085,'brace'));
   // 握把向后凸出。蜷指在内缘的前面，拳套永远有受力点。
   pen('M147 -94L98 -50L85 25L112 44',ink,23);pen('M147 -94L98 -50L85 25L112 44','#79949f',13);
   mitten(105,-52,1,-.4,aqua);
   at(146,-25,.967,.22,()=>{
    const rim='M-22 -146L44 -108L68 -24L47 46L1 114L-46 142L-66 66L-54 -95Z';
    enamel(rim,metal(1,-103,220),6);
    draw('M-21 -139L38 -105L49 -74L-22 -111L-48 -83L-49 -97Z',shell(28,-126,124));
    draw('M-18 -111L44 -76L54 -20L37 37L-4 101L-39 124L-53 52L-42 -75Z',sun(-27,-97,21,87,'#e6ffed','#50c4c5','#318aa0','#204767'),'#102e4a',5);
    draw('M-19 -104L43 -74L-46 18L-40 -37Z M-44 31L47 -58L48 -40L-45 45Z','#ffffff59');
    pen('M-21 -93L30 -64M35 -53L42 -12L27 35L-21 99','#acf7d9',4);
    draw('M-18 -35L16 -15L3 28L-19 53L-35 30L-39 -13Z',metal(-23,-20,59),ink,4);badge(-11,3,1.23,0);
    pen('M-65 45L-55 -92L-21 -145L40 -105','#fce2a2',5);pen('M44 -104L63 -25L45 44L7 100',orange,8);
    for(const [x,y]of [[-36,-103],[22,-108],[-54,52],[-43,101],[38,48]])lug(x,y,3.4);
   });
   pen('M-42 6Q6 38 85 6',ink,46);pen('M-42 6Q6 38 85 6',shell(34,-3,76),37);
   oval(-39,5,23,24,aqua,ink,3);badge(-39,5,.93,0);mitten(86,7,1.2,-.32,aqua);
  });
 }
 function expedition(){
  reach();
  // 跳下石台的兽与坚守的前卫隔着一小块明亮的天空。
  draw('M0 329L236 264L578 271L797 317L742 442L1076 442L1301 368L1600 351V563H0Z',sun(0,305,0,568,'#65848a','#364d67','#1c334b','#122841'));
  draw('M369 375L698 409L1033 431L1133 425L1028 456L1306 437L1138 494L823 503L591 452Z',sun(760,390,812,530,'#ecad70','#9d8d86','#465778'));
  pen('M798 416L1001 433L1110 427L1014 458L1214 444','#fbbc74',5);
  for(let j=0;j<68;j++){const x=390+849*dice(),y=432+dice()*109;line(x,y,x+4+dice()*44,y-dice()*6,j%3?'#fed38d62':'#25395099',1.2+dice()*4)}
  scout();slate(630,310,1.07,-.06);slate(529,381,.83,.16,-1);slate(706,340,.61,-.21);
  slate(1424,391,1.17,.04,-1);slate(1313,445,.72,.11,-1);
  oval(1214,410,103,12,'#1929406e');oval(875,481,171,19,'#172b42aa');oval(952,475,69,10,'#101b38a9');
  ravager();guard();spark(1088,304,.93,-.19);
  for(const [x,y,k,a]of [[1066,255,.21,.2],[1067,360,.19,.4],[1118,355,.14,0],[1046,294,.2,.25]])spark(x,y,k,a);
  for(const [x,y,w,h]of [[1067,265,-16,-55],[1097,337,27,33],[1099,319,61,7],[1039,296,-26,-9],[1076,354,-12,24]])draw(`M${x} ${y}l${w} ${h}l${-w+5} ${-h+3}Z`,'#ffe594');
  // 近景天然岩框，挂藤和发光蕨叶收束画幅。左下保留旧入口标题的静区。
  for(const [x,y,k,t]of [[271,431,1.9,.1],[420,528,1.37,.1],[578,551,.81,-.13],[1345,545,1.1,-.21],[1501,501,1.56,.1]])slate(x,y,k,t);
  draw('M0 0H512L443 52L361 69L364 191L286 290L256 439L422 560H0Z','#142945');
  draw('M0 0H567L479 24L345 37L273 227L200 282L242 478L401 561H0Z','#0e2437');
  for(const x of [376,399,426,455,501]){
   const y=71+dice()*134;pen(`M${x} 0Q${x+12} 67 ${x-7} ${y}`,ink,4);for(let j=0;j<5;j++)at(x-5,y-32+j*8,.53,j%2?-1.2:.94,()=>draw('M0 0Q-17 15 2 28Q14 7 0 0','#245363'));
  }
  for(const [x,y,k] of [[409,472,1.2],[529,526,.75],[656,571,1.1],[1213,541,.67],[1273,589,1.45],[1557,495,2.16]])at(x,y,k,0,()=>{
   for(let j=0;j<8;j++)at(0,0,.57+dice()*.75,j*.38-1.46,()=>{
    draw('M0 0Q-28 -54 -6 -102Q19 -67 0 0Z',sun(0,-91,0,0,'#499f99','#20516a','#142943'),ink,2.6);pen('M0 -6L-6 -95','#81bbae',1.7);pen('M-10 -83L-6 -95L-1 -81','#ffc36a',3);
   });
  });
  tile(0,0,1600,560,0,sun(209,350,588,208,'#0d233af0','#10274572','#16314a00'));
 }
 function trackPoster(){
  tile(0,0,640,340,0,sun(40,5,300,263,'#6bb6c9','#fed697','#d97747'));
  vapour(489,73,.85,'#fffad7','#f0c496');vapour(94,95,.52,milk,'#edb287');
  for(let j=0;j<25;j++){
   const x=j*30,y=dice()*64+60;tile(x,y,25,105,5,'#6e8992');line(x+7,y-10,x+7,y+14,'#667083',4);
  }
  // 环道从远端的左折回到眼前，近侧快艇切进内弯。
  const curve='M-25 96C357 108 590 72 561 128Q542 169 190 386';
  pen(curve,'#192e46',183);pen(curve,'#c27853',172);pen(curve,'#ffedb3',158);pen(curve,'#455670',143);
  g.save();g.setLineDash([36,22]);pen(curve,'#ffd78e',4);g.restore();
  for(let i=0;i<21;i++){
   const x=dice()*368,y=dice()*210+147;line(x,y,x+94,y-38,dice()<.37?'#ffe3a8a9':'#6da3b999',3+dice()*5);
  }
  function skiff(x,y,k,angle,side){at(x,y,k,angle,()=>{
   const paint=side?fabric(109,12,146):round(95,12,131,'#d4fff0','#57bbbe','#1f5c74','#233348');
   draw('M-122 21L-430 39L-147 46L-210 67L-78 56Z',sun(-370,0,-100,0,'#fd7c3200','#ff9440','#fffed4'));
   enamel('M-110 22L-164 -55L-54 -18L82 1L117 27L64 60L-96 58Z',paint,4);
   bunny(0,-21,.81,'ride',side,.33);
   enamel('M-102 20Q-92 3 20 8L109 -21L168 23L130 60L-85 66L-128 56Z',shell(98,-3,112),4);
   draw('M-122 43L166 21L130 60L-76 65L-120 53Z',paint);
   pen('M-53 47L100 34L144 47',milk,4);pen('M-8 60L118 51',ink,7);
   oval(-100,42,23,29,'#172e41',ink,4);oval(-107,40,16,20,'#f68342','#fff2ba',4);oval(-113,40,9,12,'#fff4c4');
   draw('M43 11L109 -20L136 4L70 17Z',metal(65,-8,52),ink,3);badge(11,25,.95,side);
  })}
  skiff(288,125,.52,-.12,1);skiff(385,248,1.26,-.26,0);
  for(let n=0;n<4;n++)pen(`M${n*153} 343l196 -89`,'#ffecbf8a',3+n);
  draw('M632 176Q534 304 351 354H655Z',sun(632,310,570,232,'#243449','#7a4b45','#f99641'));pen('M641 185Q567 294 374 349','#ffcc83',9);
 }
 function goaliePoster(){
  tile(0,0,640,340,0,sun(23,0,219,294,'#23476b','#78b8c3','#e6cf9d'));
  oval(479,57,104,104,round(442,12,147,'#fff2c5','#e3d7ac','#a3c3bf'));
  vapour(385,125,.82,milk,'#acd0cf');ferry(564,89,.22,.12);
  for(let n=0;n<16;n++)line(n*57,1,n*52-105,154,'#25476086',7);
  pen('M-30 21Q293 -48 678 108','#18354b',20);pen('M-30 27Q293 -41 678 112','#e3d5b4',4);
  tile(0,167,640,173,0,sun(100,160,80,325,'#194450','#28646b','#5c9189'));
  for(let j=0;j<65;j++)oval(j*11,174+dice()*17,6,8,j%3===0?'#c97b52':'#eedbbb');
  line(0,196,640,199,ink,14);line(0,193,640,196,milk,4);pen('M0 222L228 224L479 351 M607 234L653 238','#ffdf8d',6);
  const net='M-70 27L176 43Q194 42 190 70L85 345H-79Z';
  layer(net,()=>{draw(net,'#112d518f');for(let i=-12;i<16;i++){line(i*23,0,i*23-131,354,'#f1ebc5af',2.8);line(-40,i*24,245,i*24-11,'#ccf2df9c',2)}});
  pen(net,ink,24);pen(net,'#e9dab6',15);pen('M-51 29L172 45Q190 46 186 65','#fffbe1',6);
  for(let j=0;j<4;j++)line(97+5*j,301-14*j,99+5*j,295-14*j,rust,15);
  oval(295,297,167,17,'#11384a82');
  for(let i=0;i<16;i++)line(474+dice()*59,88+i*7,684+dice()*55,19+i*7,'#f8f3cf85',1.5+dice()*4);
  bunny(255,218,1.13,'dive',0,.03);ball(491,133,1.43,-.27);
  for(const [x,y,k]of [[390,129,.72],[430,63,.47],[417,200,.45],[455,225,.18]])at(x,y,k,0,()=>draw('M0 -32L6 -7L28 0L6 6L0 28L-6 6L-24 0L-7 -6Z','#fff1a5'));
  for(let i=0;i<50;i++){
   const x=dice()*595;line(x,293+dice()*47,x+11,301+dice()*42,'#d3d88651',2);
  }
 }
 function junctionPoster(){
  tile(0,0,640,340,0,sun(0,24,400,359,'#253e57','#476b76','#254356'));
  for(let n=0;n<12;n++)line(n*89,0,n*89-390,340,'#16324b68',2);
  for(const d of ['M-82 331L281 192L360 -39','M274 194Q490 204 717 18']){
   pen(d,ink,85);pen(d,'#73969d',77);pen(d,'#25344d',66);pen(d,'#4a6f78',42);
   g.save();g.setLineDash([20,15]);pen(d,'#fbdd96',7);g.restore();
  }
  at(281,192,1,-.25,()=>{
   oval(0,18,81,51,ink);oval(0,0,85,55,metal(-35,-55,122),'#edc58e',7);
   draw('M-42 12L-8 -31L23 -21L3 -18L67 1L44 31L34 12L-16 0L-23 20Z','#ffd275');
  });
  at(375,65,.84,0,()=>{
   oval(0,32,78,36,'#10233999');tile(-57,-22,114,73,19,metal(-21,-38,122),ink,4);oval(0,15,73,39,'#a3c7c5',ink,6);
   oval(0,11,59,29,ink);oval(0,-8,43,42,round(-15,-26,69,'#fffde2','#88dfcc','#2e8994','#215371'),ink,4);badge(0,-9,1.65,0);
  });
  bunny(143,139,.59,'run',1,.25);bunny(526,216,.90,'brake',0,.05,-1);
  at(364,307,1,-.17,()=>{
   tile(-60,-10,121,44,19,ink);oval(0,-7,62,27,'#75abb2',ink,4);oval(0,-8,46,16,ink);
   line(3,-8,49,-78,ink,26);line(2,-9,47,-80,'#c0c7ba',15);
   oval(48,-83,30,30,fabric(53,-95,40),ink,5);oval(52,-98,12,6,milk);
  });
  pen('M423 176L425 161M449 184L461 166M457 200L483 193','#ffdf9e',6);
 }
 function stands(){
  // 边线放在原碰撞坐标。穹顶舷窗和看台退到场地外缘，草皮中间保留明暗大分组。
  tile(0,84,1200,508,0,sun(0,84,0,582,'#17324b','#31616b','#4c988d','#124557'));
  tile(0,84,1200,45,0,sun(16,83,16,119,'#547f99','#f7ca88'));
  oval(211,122,59,52,'#ffd89b');vapour(764,96,.44,milk,'#d5c595');
  for(let i=0;i<180;i++)tile(dice()*1200,108-dice()*13,3+dice()*10,17,1,'#53798990');
  ferry(391,99,.175,-.07);ferry(924,111,.205,-.08);ferry(697,98,.101,.07);
  for(let x=-2;x<=1221;x+=123){
   pen(`M${x} 119l19 -41`,ink,9);pen(`M${x+5} 119l19 -41`,'#92b4b8',2);
  }
  pen('M0 87Q611 74 1199 87',ink,12);line(0,114,1200,114,ink,7);
  const ovalBowl='M22 425L22 221Q22 116 144 116H1056Q1178 116 1178 226V430Q1178 567 1044 567H156Q22 567 22 425Z';
  draw(ovalBowl,sun(156,130,784,545,'#5f9c91','#468d85','#32777b','#24596c'),'#193348',16);
  layer(ovalBowl,()=>{
   for(let i=0;i<14;i++)tile(31+i*86,108,86,480,0,i%2?'#1528450a':'#fcdfa00c');
   for(let j=0;j<2400;j++){
    const x=dice()*1200,y=111+dice()*451;line(x,y,x+dice()*6,y-.8,j%2?'#d0e6b316':'#213f5019',1+dice()*1.1);
   }
   for(let n=0;n<4;n++)draw(`M${102+n*356} 108h211l-244 482h-201Z`,sun(125,115,116,518,'#ffe2a02f','#fbda8911','#e1c79400'));
   for(let side=0;side<2;side++)at(side?1200:0,0,side?-1:1,0,()=>{
    draw('M32 213L187 213Q264 335 187 464H32Z',side?'#bb524124':'#3d839b46');
    pen('M39 198H170Q232 198 232 258V422Q232 482 170 482H39 M232 277Q308 340 232 403','#cdd5b6bd',3);
    oval(160,340,5,5,'#e2deba');
    pen('M49 278Q75 304 71 363 M132 245L149 232 M84 445L109 424','#c3d3b251',3);
    for(let i=0;i<50;i++){
     const x=42+dice()*139,y=230+dice()*221;line(x,y,x+3+dice()*11,y-3,'#c6c3a04d',1+dice()*3);
    }
   },1);
   oval(600,340,99,99,'#19374e13','#b9cdb4bd',3);line(600,115,600,567,'#b9cdb4bd',3);
   at(600,340,1,0,()=>{g.globalAlpha=.22;badge(0,0,3.4,0);pen('M-61 -28L-91 -28 M-62 -11L-81 -11 M61 -28H91 M62 -11H81',milk,6)});
   for(let n=0;n<640;n++){
    const x=dice()*1200,y=(n%2?121:559)+(n%2?1:-1)*dice()*15;
    line(x,y,x+4+dice()*23,y-1,dice()<.6?'#f0d2a635':'#1428413e',1+dice()*2);
   }
  });
  pen(ovalBowl,'#f3d7a7',3);
  for(let j=0;j<2;j++)at(j?1200:0,0,j?-1:1,0,()=>{
   const c=j?'#ed8541':'#76cee0';
   pen('M42 218V166Q42 118 139 118H253 M42 465V505Q42 566 143 566H253',ink,14);
   pen('M42 218V166Q42 118 139 118H253 M42 465V505Q42 566 143 566H253',c,6);
   for(const y of [162,519])for(let n=0;n<3;n++)draw(`M${56+14*n} ${y-6}l8 6l-8 6h5l8 -6l-8 -6Z`,milk);
   // 遮棚下排成小簇的观众，耳朵方向和围巾不同。
   for(let n=0;n<51;n++){
    const x=5+11*n,y=582+dice()*7;if((x>120&&x<220)||(x>340&&x<470))continue;
    const fur=['#fff4d4','#ccab8e','#c9e1d4','#98acb3'][n%4];
    line(x-2,y-2,x-3-dice()*3,y-7-dice()*7,fur,2.5);line(x+2,y-1,x+4,y-11,fur,2.7);oval(x,y,5,5,fur);line(x-4,y+4,x+5,y+4,n%3?c:orange,3);oval(x-2,y-1,.75,1,ink);oval(x+2,y-1,.75,1,ink);
   }
   for(const xx of [138,381]){tile(xx,570,76,24,4,ink);badge(xx+38,581,.81,j);line(xx+7,581,xx+19,581,c,3);line(xx+55,581,xx+67,581,c,3)}
  },1);
 }
 function grain(){
  const image=g.getImageData(0,0,W,H),a=image.data;
  // 两层纸纤维：细颗粒与干刷断口，保留明暗大块；透明区不污染轮廓。
  for(let y=0;y<H;y++){
   let brush=0;for(let x=0;x<W;x++){
    const n=(y*W+x)*4;if(!a[n+3])continue;
    brush=.91*brush+(dice()-.5)*3;const f=brush+(dice()-.5)*12;
    for(let k=0;k<3;k++)a[n+k]+=f;
   }
  }
  g.putImageData(image,0,0);
 }
 // 仅供独立图版的离线烘焙复用角色与画笔；成品不打包绘制器。
 if(typeof scene==='function')scene({g,W,H,ink,blue,milk,rust,orange,aqua,draw,pen,oval,tile,at,line,layer,sun,round,shell,metal,fabric,enamel,lug,badge,head,boot,mitten,bunny,ball,vapour,dice});
 else if(scene==='harbor'){g.scale(W/1600,H/560);expedition()}
 else if(scene==='pitch'){g.scale(W/1200,H/508);g.translate(0,-84);stands()}
 else if(scene==='squad'){
  g.scale(W/1200,H/480);
  for(let row=0;row<2;row++)for(const [col,pose]of ['idle','run','brake','dive'].entries())bunny(123+col*240-(col===3?7:0),144+row*240,.603,pose,row);
  ball(1080,119,1.95,-.07);
 }else{g.scale(W/640,H/340);({ball:goaliePoster,race:trackPoster,zone:junctionPoster})[scene]()}
 grain();return canvas;
}
