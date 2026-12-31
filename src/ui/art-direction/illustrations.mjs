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
 function parcel(x,y,k,a=0,dark=false){at(x,y,k,a,()=>{
  enamel('M-44 -26L21 -29L42 -17V31L-25 35L-44 24Z',sun(2,-27,1,33,'#fcd693','#cc8557'));
  draw('M-44 -26L-24 -14L-25 35L-44 24Z','#a86140');draw('M-44 -26L21 -29L42 -17L-24 -14Z','#ffe6a7');
  pen('M-25 31V-14L38 -17 M-42 -23L-25 -14','#8c5438',1.4);
  draw('M-22 -27H-9L15 -16V32H3V-15Z',dark?blue:rust);draw('M-12 -27L11 -15V31H7V-14L-17 -27',dark?aqua:'#f3763e');
  tile(20,-5,15,18,1,'#fff2c6');for(let n=0;n<4;n++)line(22,-2+n*3,31-dice()*4,-2+n*3,blue,1.2);
  draw('M-18 14L-10 5L-3 14H-7V23H-14V14Z','#704c42');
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
   ear(-25,-46,pose==='dive'?-.88:pose==='ride'?-.95:-.4,color);ear(28,-50,pose==='dive'?-.36:pose==='ride'?-.58:.135,color);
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
   if(pose==='dive'||pose==='ride')pen('M-13 -11L3 -6 M53 -11L42 -7',ink,3);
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
 function ferry(x,y,k,angle=0){at(x,y,k,angle,()=>{
  // 驳船，敞开的后舱、两组涡扇、下沉式驾驶室和外挑的泊位梯。
  const lid='M-275 57L-246 -49Q-221 -101 -107 -118L39 -131Q111 -134 164 -89L267 -15Q315 28 282 63Q247 98 111 105L-117 118Z';
  enamel('M-213 -59L-277 -179L-218 -188L-95 -73Z',sun(-262,-172,-163,-57,'#ffe9bc','#b3c5c2','#48647a'),5);
  draw('M-273 -173L-221 -181L-200 -162L-258 -147Z',rust);pen('M-226 -144L-160 -84',milk,3);
  enamel('M-7 -112L-16 -170L9 -170L37 -128Z',blue);line(48,-124,68,-186,ink,4);oval(69,-187,5,5,orange);
  for(const xx of [-108,156])at(xx,80,1,0,()=>{
   tile(-11,0,23,54,6,'#527081',ink,4);tile(-19,24,39,16,3,orange,ink,2);tile(-41,44,82,14,5,ink);line(-28,47,26,47,'#7997a0',3);
  });
  enamel(lid,sun(-30,-115,-6,106,'#fff6d7','#eed6b2','#abb9b6','#546e82','#253c51'),5);
  layer(lid,()=>{
   draw('M-294 -8L-90 -17L-6 30L166 19L308 11L310 53L47 67L-114 32L-276 52Z',sun(4,-8,12,67,'#bf5134','#f89247','#933d2b'));
   pen('M-56 31L52 53L290 38',milk,3);
   pen('M-69 -112L-40 -27L-52 94 M69 -129L87 -75L77 71 M250 -22L227 30L245 82','#556777',2);
   for(let i=0;i<7;i++){const xx=-161+32*i,yy=-48-i*2.5;tile(xx,yy,23,29,9,ink,'#dfd3b7',3);tile(xx+4,yy+3,15,18,7,i%3?'#ffce72':'#92bfcd');tile(xx+5,yy+4,7,4,2,milk)}
   for(let i=0;i<20;i++)lug(-93+i*17,73-i*.6,1.8);
   for(let i=0;i<5;i++)line(-22+i*9,-90,-17+i*9,-72,'#546571',4);
   draw('M78 -101L153 -117L262 -37L134 -27Z',ink);pen('M96 -97L146 -99L232 -45L138 -39Z','#ffd997',4);
   draw('M96 -92L146 -96L225 -47L141 -39Z',sun(105,-92,200,-31,'#fff7cd','#80bbce','#386285','#254157'));
   pen('M133 -101L163 -34 M160 -93L196 -29',ink,7);
   line(172,-21,231,-27,milk,4);badge(110,40,1.3,0);
   pen('M252 6L275 2 M257 11L285 10','#283e50',3);
   for(let i=0;i<70;i++){const x=dice()*530-243,y=dice()*183-98;line(x,y,x+4+dice()*10,y-1,'#473a341c',1+dice()*2)}
  });
  pen('M-231 -62Q-197 -113 -63 -120L20 -128','#fffbd5',7);
  // 后舱内明暗与甲板之间的卸货坡道。
  enamel('M-279 60L-274 -32L-239 -70L-171 -57L-146 78L-186 102Z','#3a5162',5);
  draw('M-259 54L-253 -24L-233 -47L-186 -41L-169 71L-193 84Z',sun(-237,-30,-209,74,'#14283a','#5e463d','#ed9057'),ink,4);
  line(-242,-32,-200,-26,'#fff091',6);parcel(-213,43,.63,.05,true);
  enamel('M-258 54L-192 82L-310 197L-416 176Z',sun(-258,63,-336,186,'#4e5260','#829a9d','#435e73'),4);
  for(let i=0;i<9;i++){const t=i/9;line(-249-144*t,65+112*t,-207-114*t,82+104*t,'#284052',4)}
  pen('M-257 59L-407 175 M-195 83L-309 192','#fcab58',6);
  enamel('M-89 -4L8 -16L-13 69L-117 102L-183 84Z',sun(-82,-3,-55,80,'#b3c5bb','#6f8a94','#233f56'),3);
  at(-54,39,1,-.08,()=>{
   tile(-45,-38,177,92,40,metal(84,-14,114),ink,4);
   tile(-14,-35,128,66,31,sun(0,-36,0,35,milk,'#d4cfb8','#638094'));line(66,-27,68,37,orange,16);line(79,-26,80,34,ink,5);
   oval(-25,6,43,47,'#a3b1ad',ink,4);oval(-32,6,34,39,'#243b50','#efe9cf',3);
   for(let i=0;i<12;i++)at(-32,6,1,Math.PI*i/6,()=>draw('M0 -30L9 -29L0 -12Z','#6b8b9e'));
   oval(-32,6,16,17,ink,orange,4);oval(-34,3,7,8,'#ffda7e');
  });
  oval(257,26,12,8,'#ffefb0',ink,3);oval(274,26,5,6,'#fff4cc');
 })}
 function sky(){
  tile(0,0,1600,560,0,sun(30,0,80,398,'#174867','#49879a','#acc8c3','#f6d6a3','#f5af70'));
  oval(698,153,378,378,round(698,153,378,'#fdf6ccce','#ffe4aa50','#fff9b600'));
  oval(520,156,141,141,sun(436,74,638,256,'#487b96','#adc6c4','#f5e4b2'),'#ffdfaa',3);
  layer('M379 156A141 141 0 1 0 661 156A141 141 0 1 0 379 156',()=>{
   for(let i=0;i<50;i++){const x=389+231*dice(),y=45+dice()*186,r=4+dice()*31;oval(x,y,r,r*.73,'#30627b1d','#c5e1d41c',2)}
  });
  pen('M262 286Q463 264 763 21','#ffedb5a8',4);pen('M248 304Q519 247 783 17','#fce2a88a',1.8);
  for(let i=0;i<78;i++){const x=150+dice()*1420,y=174*dice();line(x,y,x+dice()*2,y-1,'#ffedc6b5',1+dice()*2)}
  for(const [x,y,s] of [[374,216,.72],[858,185,.65],[606,277,1.07],[1050,142,.61],[1559,283,1.36],[978,301,1.22]])vapour(x,y,s,'#fff2bf','#d7d4ba');
  for(let j=0;j<2;j++)for(let x=-10;x<1600;x+=11+dice()*37){
   const y=297+dice()*66+j*45;tile(x,y,27+dice()*28,420-y,1,j?'#56798a':'#98a4a1');line(x+4,y,x+4,y-dice()*43,'#5c7b8999',2);
   for(let k=0;k<4;k++)tile(x+4+k*7,y+7,4,4,1,k%2?'#ffdfa0':'#afcad0');
  }
  at(866,124,.235,-.12,()=>ferry(0,0,1));
  pen('M754 128L333 164 M772 132L537 158','#fff9dd94',2);
 }
 function dock(){
  const ground=sun(760,343,730,547,'#4e6b77','#b0b7a6','#758895','#445873');tile(0,340,1600,230,0,ground);
  for(let i=-8;i<9;i++){const x=i*121;line(938+x,350,938+3*x,560,'#20394d7d',2)}
  for(let i=0;i<6;i++){const y=355+7*i*i;line(0,y,1600,y,'#364a5b',3);line(0,y+3,1600,y+3,'#ffebc862',1)}
  draw('M400 560L1217 350H1244L503 560Z','#f1b367ad');draw('M954 560L1452 353H1483L1066 560Z','#f9b35cce');
  for(let x=500;x<1600;x+=49)draw(`M${x} 537h25l-19 12h-25Z`,'#eec67791');
  for(let i=0;i<450;i++){const x=dice()*1600,y=343+dice()*242;line(x,y,x+3+dice()*32,y-1,'#e3e2c431',.5+dice()*2)}
  // 泊位/塔吊：吊钩与钢索指向货舱。
  for(const x of [359,1466])at(x,0,1,0,()=>{
   for(let i=0;i<6;i++)pen(`M-31 ${i*57}l65 56h-62l65 -57`,'#465f70',8);
   for(const dx of [-30,30]){line(dx,0,dx,367,ink,19);line(dx-5,0,dx-5,367,'#648495',7)}
   tile(-56,283,112,75,4,blue,ink,4);tile(-55,297,109,10,0,orange);
  });
  pen('M355 20L1003 31L1073 8 M361 31L960 62L1089 47',ink,9);
  for(let i=0;i<11;i++)pen(`M${380+i*55} ${21+i*1.2}l32 29l26 -26`,blue,5);
  for(const xx of [1001,1019])line(xx,38,xx,115,ink,2.8);
  tile(985,21,52,26,4,orange,ink,4);tile(997,108,26,20,4,'#87442f',ink,3);pen('M1010 128Q997 157 1024 144',ink,6);
  line(980,187,1010,146,ink,2.5);line(1040,188,1010,146,ink,2.5);parcel(1010,195,.91,-.08,true);
  oval(1298,389,343,32,'#1b364ba1');ferry(1280,241,1.03);
  bunny(1107,395,.34,'idle',1,0,-1);parcel(1061,405,.82,.02,true);
  for(const x of [400,485,1659,1492])parcel(x,394,1.29,0,x===400);
  // 领件兔倾身推动有邮徽的手车，皮革手套在扶手上。
  oval(805,495,303,27,'#152a45a8');oval(839,491,173,16,'#172f417d');
  for(const x of [818,955]){oval(x,467,30,29,ink);oval(x,465,21,20,'#486376','#192838',3);oval(x,464,12,12,'#e0cea6',ink,3);lug(x,462,5)}
  pen('M771 371H795L810 446H992',ink,19);pen('M771 370H795L810 443H992','#ffc273',10);
  tile(823,413,148,40,5,'#916743',ink,3);
  parcel(849,378,1.76,-.07);parcel(933,394,1.15,.025,true);parcel(885,306,1.21,-.12,true);parcel(948,334,.79,.03);
  tile(802,415,179,35,6,metal(881,405,127),ink,4);badge(911,433,.94,0);line(814,422,968,422,'#ffe2ab',2);tile(821,432,45,6,1,orange);
  bunny(683,378,1.02,'push',0,.035);
  // 前景遮幅；为既有标题预留一片沉静的暗面。
  draw('M0 0H489L350 57L278 395L459 560H0Z',sun(0,40,389,260,'#0c2135','#183d55','#0d263c'));
  pen('M476 0L336 51L264 406L445 560','#597784',14);pen('M457 0L327 51L256 409L431 560',ink,6);
  for(let j=0;j<7;j++){const x=310-j*6,y=82+j*31;line(x,y,x-3,y+15,j===1||j===2?'#ffbd6c':'#334f62',8)}
  for(const [x,y]of [[1490,491],[1592,420],[1621,504],[470,554],[160,527]])parcel(x,y,2.14,.02,true);
  pen('M1193 575Q1342 481 1543 558 M1263 551Q1313 532 1377 540','#1a3246',18);
  tile(0,0,1600,560,0,sun(120,0,616,15,'#0c253af0','#1025379f','#18314b00'));
  for(let j=0;j<19;j++){const x=400+dice()*986,y=dice()*540;line(x,y,x+8,y-3,'#fff0b69e',2)}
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
 if(scene==='harbor'){g.scale(W/1600,H/560);sky();dock()}
 else if(scene==='pitch'){g.scale(W/1200,H/508);g.translate(0,-84);stands()}
 else if(scene==='squad'){
  g.scale(W/1200,H/480);
  for(let row=0;row<2;row++)for(const [col,pose]of ['idle','run','brake','dive'].entries())bunny(123+col*240-(col===3?7:0),144+row*240,.603,pose,row);
  ball(1080,119,1.95,-.07);
 }else{g.scale(W/640,H/340);({ball:goaliePoster,race:trackPoster,zone:junctionPoster})[scene]()}
 grain();return canvas;
}
