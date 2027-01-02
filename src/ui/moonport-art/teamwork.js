// 实景只保留当前场地的一张离屏底板。时钟、航路、舱压与目标位置全部来自实际对局。
const harbourStage=(()=>{
 const ink='#0b1c29',brass='#dfa55b',pearl='#ffe7b0',steel='#547480',sea='#68cabb';
 const dark='#152c3a',copper='#ac6041';
 let board,key;
 function ground(which){
  if(!board){board=document.createElement('canvas');board.width=W;board.height=H}
  if(key!==which){paint(board,()=>{
   rr(0,0,W,H,0,ink);g.save();
   if(which===1||which===2){g.beginPath();g.rect(0,83,W,502);g.clip()}
   [hull,ravine,kiln,chart,nursery,theatre][which]();g.restore();
  });key=which}
  g.drawImage(board,0,0);
 }
 function pin(x,y,r=4){disk(x,y,r,ink);disk(x-.7,y-1,r*.64,'#aabeb3')}
 function tube(d,w,c,light='#f9e8b53b'){
  path(d,null,ink,w+6);path(d,null,c,w);g.save();g.translate(0,-w*.17);path(d,null,light,Math.max(1,w*.21));g.restore();
 }
 function envelope(x,y,k,c){local(x,y,0,k,()=>{rr(-16,-10,32,21,3,c,ink,2.6);path('M-15 -9L0 2 15 -9',null,ink,2.4)})}
 function stars(x,y,w,h,n){for(let j=0;j<n;j++)disk(x+(j*631)%w,y+(j*j*13+j*31)%h,j%5===0?1.9:.85,j%4?'#dbebef66':'#fee39b90')}
 function haze(x,y,k,c){local(x,y,0,k,()=>path('M-110 0Q-106 -23 -62 -18Q-36 -67 12 -33Q46 -46 60 -13Q101 -9 111 0Z',c))}
 function stone(x,y,k,i){local(x,y,0,k,()=>{
  path('M-47 58L-27 -30L-9 -47L25 -33L54 59Z',i?'#704644':'#915548');path('M-47 58L-27 -30L-9 -47L-16 60Z','#523e45');
  path('M-19 -29L27 -17M-21 -9L31 2',null,'#c47157',5);
 })}
 const railY=x=>334-92*Math.sin((x-600)/496*pi),slope=x=>Math.atan(-92*pi/496*Math.cos((x-600)/496*pi));
 function ravine(){
  rr(0,83,W,502,0,grad(0,83,0,590,'#526d7b','#cb905f','#62404a','#283343'));
  disk(809,158,57,'#ffde91');haze(772,159,.72,'#ffc9837d');haze(292,130,.87,'#ffd18b66');
  for(let i=0;i<21;i++)stone(i*67,179+Math.cos(i*4)*33,.7+i%5*.19,i%3===1);
  for(const x of [101,462,946,1167]){
   path(`M${x-20} 209l16 -104h8l16 104ZM${x-30} 124h60M${x-17} 175l27 -27h-20l27 27`,null,'#303243',5);
  }
  for(const y of [112,126])path(`M-36 98Q47 125 101 ${y} Q267 ${y+60} 462 ${y} Q825 ${y+56} 946 ${y} Q1040 ${y+45} 1167 ${y}L1240 90`,null,'#323442',2);
  for(let k=0;k<17;k++)stone(k*86,558+Math.cos(k*3.24)*21,1.11+(k%3)*.29,k%3===1);
  for(let x=128;x<1130;x+=105){const y=railY(x);tube(`M${x-17} ${y}V610M${x+17} ${y}V610`,12,'#563f40');line(x-16,y+77,x+86,y+148,ink,9)}
  // 实际活动区域不局限在铁轨：栈桥保留整块可走面，只有车轮沿双轨行进。
  rr(14,154,1172,388,43,grad(0,140,0,549,'#304351ed','#293947e6','#202f3ee8'),ink,7);
  for(const y of [158,536]){line(53,y,1155,y,'#927861',4);for(let x=48;x<1184;x+=46){pin(x,y,3);line(x,y-8,x+15,y-8,'#bd8d53',4)}}
  for(let i=0;i<9;i++){
   const x=53+i*132;rr(x,179,113,335,16,'#172c3a1c','#889dab20',2);
   for(let j=0;j<6;j++)line(x+23,492-j*8,x+84,492-j*8,'#0e21304d',3);
   for(let j=0;j<19;j++){const u=x+(j*39+i*101)%109,v=198+(i*43+j*109)%292;line(u,v,u-11,v+3,'#fff9de14',2)}
  }
  const rail=new Path2D();for(let i=0;i<=248;i++)rail.lineTo(104+4*i,railY(104+4*i));
  path(rail,null,'#0915229e',74);path(rail,null,'#6a5048',65);path(rail,null,'#242c36',58);
  for(let x=104;x<=1096;x+=24)local(x,railY(x),slope(x),1,()=>{
   rr(-6,-30,12,60,3,'#845840',ink,2);line(-3,-26,-3,26,'#ad7953',2);pin(0,25,2.7);pin(0,-25,2.7);
  });
  for(const k of [-1,1]){
   const r=new Path2D();for(let i=0;i<=248;i++){const x=104+4*i,a=slope(x);r.lineTo(x-k*17*Math.sin(a),railY(x)+k*17*Math.cos(a))}
   path(r,null,ink,10);path(r,null,'#7e8c8b',6);path(r,null,'#bdb9a4',2);
  }
  for(const sign of [-1,1])local(600+496*sign,334,0,1,()=>{
   const c=sign>0?cyan:pink;
   rr(-36,-120,72,240,20,'#152b37e5',ink,5);rr(-28,-111,56,222,16,null,c,3);
   for(let y=-87;y<96;y+=36)local(0,y,0,sign,()=>path('M-11 -11L7 0 -11 11',null,c,5));
   for(const y of [-126,126]){rr(-30,y-6,60,12,5,brass,ink,3);pin(0,y)}
  });
  for(let y=162;y<527;y+=17)line(600,y,600,y+7,'#f0ead36b',2);
 }
 function trolley(o,c){
  const {x,y}=o;oval(x,y+23,59,13,'#081521b0');
  local(x,y,slope(x),1,()=>{
   for(const u of [-30,30])for(const v of [-19,19])local(u,v,x/13,1,()=>{disk(0,0,13,'#6a8791',ink,4);line(0,-10,0,10,ink,3);pin(0,0,6)});
   rr(-45,-20,90,39,9,'#294458',ink,5);rr(-29,-26,58,46,6,grad(0,-28,0,20,pearl,brass,copper),ink,4);
   for(const u of [-21,21]){line(u,-23,u,16,'#974836',5);pin(u,12,3)}envelope(0,-4,.93,'#fff1c9');
   for(const sign of [-1,1])local(sign*36,0,0,sign,()=>path('M-3 -7L5 0 -3 7Z',!s.push?c:Math.sign(s.push)===sign?c:'#37505d'));
  });
 }
 function position(o){
  if(!s.p.some(p=>dxy(p,o)<54))return;
  for(let n=0;n<4;n++)local(o.x,o.y,n*pi/2,1,()=>{
   if(s.p.some(p=>Math.hypot(p.x-o.x-57*Math.cos(n*pi/2),p.y-o.y-57*Math.sin(n*pi/2))<38))return;
   path('M65 -8L51 0 65 8Z',pearl,ink,2);
  });
 }
 function kiln(){
  rr(0,77,W,520,0,grad(0,78,39,550,'#321d33','#bf5944','#e38d4f','#422537'));
  for(let n=0;n<10;n++){
   const x=140*n-51,y=136+(n*53%69);
   rr(x,y,109,336,14,'#4e3040',ink,5);tube(`M${x+16} ${y+34}V${y-45}H${x+105}V64`,12,'#76473d');
   for(let j=0;j<5;j++)rr(x+12+j*18,y+12,11,152,6,grad(0,y,0,y+148,'#924036','#ffaf55','#cc5445'),ink,3);
  }
  for(let i=0;i<96;i++)line(i*139%1200,90+i*97%495,i*139%1200+4,82+i*97%495,'#ffd28166',1+i%3);
  for(const sign of [-1,1])for(let i=0;i<5;i++){
   const y=189+i*76;rr(588+sign*573,y,24,69,6,'#855240',ink,4);pin(600+sign*573,y+11);
  }
  rr(28,118,1144,442,112,'#752e36',ink,8);rr(39,126,1122,425,108,grad(0,122,0,577,'#66414c','#3a3548','#433547'),brass,5);
  rr(51,139,1098,400,99,'#232638',ink,5);
  for(let i=0;i<18;i++){
   const a=i*TAU/18;local(600,337,0,1,()=>{g.scale(2.68,1);g.rotate(a);path('M-27 -166L0 -173 27 -166 18 -110 -18 -110Z',i%2?'#323242':'#3b3743','#172536',2);disk(0,-161,3,'#736056')});
  }
  for(let i=0;i<3;i++)oval(600,337,332-i*28,129-i*12,i===2?'#222738':null,i===1?'#8d5540':'#121b29',i===1?3:6);
  for(const x of [88,1112])for(let j=0;j<9;j++)rr(x-7,238+j*24,14,16,5,j%3?'#cd6645':'#ffb859',ink,2);
  path('M620 213L519 342H581L556 455L676 302H614Z','#4c3640','#653845',4);
 }
 function pressure(t){
  const late=s.time<3,remaining=clamp(s.time/(11-s.stage*.65),0,1);
  const segments=Math.ceil(remaining*24);
  for(let i=0;i<24;i++){
   const a=i*TAU/24-pi/2;
   local(600+318*Math.cos(a),337+123*Math.sin(a),Math.atan2(123*Math.cos(a),-318*Math.sin(a)),1,()=>{
    rr(-9,-2,18,5,2,i>=segments?'#0e1726':late?'#fc755d':'#d79455');
   });
  }
  if(late)rr(39,126,1122,425,108,null,`rgba(255,104,65,${.53+.21*Math.sin(t*6)})`,6);
 }
 function carry(p,t){
  const d=p.x>1112?-1:1,x=p.x+d*37,y=p.y-16+Math.sin(t*5)*2;
  line(p.x+d*14,p.y+8,x,y,ink,13);line(p.x+d*14,p.y+8,x,y,'#e4dec4',8);
  core(x,y,t,.59);
  if(s.lock){
   const arc=new Path2D();arc.arc(x,y,25,-pi/2,-pi/2+TAU*clamp(s.lock/1.35,0,1));path(arc,null,amber,4);
   rr(x-8,y+16,16,11,3,amber,ink,2);path(`M${x-5} ${y+16}q0 -13 10 0`,null,amber,3);
  }
 }
 function shield(p,c){
  if(!safe(p))return;
  const d=p.face||1;local(p.x+d*16,p.y+14,0,.68,()=>{
   path('M-14 -12L0 -18 14 -12Q15 5 0 16Q-15 5 -14 -12Z',p.gold?brass:c,ink,3);path('M0 -12V8L-10 -6Z',pearl);
  });
 }
 // 包围盒避开邮车、持核者和已写入的席标；只移动文字，脚点保持在判定坐标。
 const occupied=[];
 function tags(){
  occupied.length=0;
  if(s.mode===1){occupied.push([s.cart.x,s.cart.y,46,32],[104,171,46,15],[1096,171,46,15]);if(s.boost)occupied.push([600,114,82,16])}
  for(const p of s.p){occupied.push([p.x,p.y-6,27,32]);if(s.hot===p.i)occupied.push([p.x+(p.x>1112?-37:37),p.y-16,23,28])}
 }
 function tag(str,x,y,color,bg,size=15){
  const half=(str.length+1.45)*size*.5;
  let best=Infinity,u,v;
  for(const dy of [0,-34,34,-68,68,-103,103])for(const dx of [0,-77,77,-145,145]){
   const X=clamp(x+dx,half+6,W-6-half),Y=clamp(y+dy,100,567);
   let rank=Math.abs(X-x)+Math.abs(Y-y);
   for(const a of occupied)if(Math.abs(X-a[0])<half+a[2]&&Math.abs(Y-a[1])<15+a[3])rank+=500;
   if(rank<best){best=rank;u=X;v=Y}
  }
  if(Math.abs(u-x)>34||Math.abs(v-y)>21)line(x,y,u,v,color+'86',1.6);
  occupied.push([u,v,half,15]);label(str,u,v,color,bg,size);
 }
 function hull(){
  rr(0,0,W,H,0,grad(0,90,W,480,'#0a2336','#131727','#0c2430'));stars(0,87,1200,491,102);
  for(const sign of [-1,1]){
   const x=600+550*sign;tube(`M${x} 136V536`,21,'#35515f');
   for(const y of [142,251,410,514]){rr(x-17,y-10,34,19,4,'#845139',ink,4);pin(x,y)}
   for(const y of [197,460]){rr(x-27,y-39,56,78,9,dark,ink,4);for(let j=0;j<6;j++)rr(x-19,y-30+j*11,37,6,2,'#a26446')}
  }
  for(let j=0;j<6;j++)local(...arkRescue.pos(j),0,1,()=>{
   const tone=['#2d5668','#535055','#5a4140','#61503f','#25535a','#384e63'][j];
   rr(-175,-113,350,226,19,grad(0,-110,0,121,'#789398','#293e51',ink),ink,5);
   rr(-165,-104,330,208,16,grad(0,-90,0,110,tone,'#192d3a'),ink,4);
   for(const v of [-1,1])for(const u of [-1,1]){
    pin(u*152,v*91,4);line(u*144,v*94,u*132,v*94,'#eabe74',3);
   }
   for(let k=0;k<9;k++){const x=-150+34*k;rr(x,-51,31,93,5,'#1a303649','#c5ece317',1.5);line(x+8,35,x+20,35,'#a3bcb32b',3)}
   rr(-142,-92,288,33,7,'#0c2432e8','#476572',2);
   local(-87,6,0,1,()=>{
    if(j===0){
     disk(0,0,57,'#3d7083',ink,6);for(let i=0;i<10;i++)local(0,0,i*pi/5,1,()=>pin(0,-51,3));
     tube('M27 39H102L125 16H185',7,'#5b7881');
    }else if(j===1){
     for(let i=0;i<3;i++)tube(`M42 ${-19+17*i}H95L128 ${-49+23*i}H213`,8,['#a15c3e','#2e7479','#80704a'][i]);
     rr(-58,-41,118,87,8,brass,ink,3);for(const x of [-51,51])pin(x,39,3);
    }else if(j===2){
     tube('M0 -27H102L128 -47H209M0 25H109L129 39H201',15,'#9d593b');
     for(let i=0;i<4;i++)rr(64+13*i,-32,8,65,3,'#bc8251',ink,3);
    }else if(j===3){
     for(const y of [-12,15]){tube(`M47 ${y}H220`,20,'#745141');for(let k=0;k<10;k++)pin(75+k*15,y,6)}
     for(const x of [135,164,193]){rr(x-11,-45,23,17,3,'#896144',ink,2);envelope(x,-37,.5,brass)}
    }else if(j===4){
     tube('M-59 -27H4V27H115Q142 27 142 0V-29H220',23,'#346675');
     for(const x of [72,89,106])rr(x,9,9,35,3,'#668992',ink,2);
     disk(143,-24,23,dark,brass,4);line(144,-24,152,-33,brass,4);
    }else{
     for(let i=0;i<3;i++)tube(`M-44 ${-28+24*i}H221`,10,'#406477');
     for(let i=0;i<8;i++)rr(61+i*17,-45,14,77,6,'#203844','#4b6570',2);
    }
   });
  });
 }
 function repair(j,lit,t,r){
  if(!lit)rr(-163,-54,326,101,10,'#0612218f');
  const c=lit?sea:'#687889';
  if(j===1){for(let i=0;i<2;i++)rr(43+36*i,-32,26,10,4,r.power&(i+1)?sea:'#77434a',ink,2)}
  if(j===2&&lit&&r.load)for(let k=0;k<3;k++)rr(-12+(k*35+t*65)%113,-29,18,7,3,brass);
  if(j===4&&lit)for(let k=0;k<4;k++)disk(-82+(k*32+t*39)%117,33+Math.sin(k+t)*3,3,c);
  if(j===5)for(let k=0;k<8;k++)rr(-23+k*17,32,11,4,2,k*13<r.cool?sea:'#0d2131');
 }
 function chart(){
  rr(0,0,W,H,0,grad(4,90,190,604,'#213647','#102632','#171d30'));stars(0,89,924,484,173);
  g.save();g.beginPath();g.rect(0,87,920,490);g.clip();
  local(131,507,-.4,1,()=>{
   oval(0,0,244,45,null,'#6b5155',20);disk(0,0,136,grad(-101,-107,64,122,'#ad6551','#453043','#212540'));
   path('M-119 -50Q-46 -16 116 -66Q65 -35 18 -27T-128 -36Z','#bd815c69');
   path('M-229 3Q-196 102 231 13',null,'#8f6553',15);path('M-221 18Q-161 110 222 32',null,'#ab835f',3);
  });
  disk(765,152,55,grad(724,80,775,203,'#66818a','#283e51','#102531'));disk(817,176,16,'#976c53');
  for(let i=0;i<13;i++)stone(219+i*51,567-(i%5)*7,.21+(i%3)*.15,true);
  for(let i=0;i<6;i++)path(`M${-92+i*4} 346Q340 ${-108+i*23} 841 ${197-i*14}`,null,'#a0d4d50f',2);
  rr(0,0,W,H,0,'#13234145');g.restore();
  rr(0,0,W,86,0,ink);tube('M23 84H907',5,'#537681');
  for(const x of [29,309,609,898])pin(x,84);
 }
 function junction(x,y,c,selected){
  disk(x,y+5,36,'#0b1323c7');disk(x,y,35,'#273948',ink,5);
  for(let i=0;i<4;i++)local(x,y,i*pi/2+.12,1,()=>rr(-5,-38,10,10,3,selected?pearl:c,ink,1.5));
 }
 function ferry(i,c,flying,t){
  oval(-5,4,32,16,'#06101ba5');
  if(flying)path(`M-15 -8L${-39+Math.sin(t*16)*6} 0L-15 8Z`,pearl);
  path(i?'M-19 -29L24 0 -19 29 -9 0Z':'M-27 -16L-8 -25 11 -10 11 10 -8 25 -27 16Z',c,ink,3);
  path('M-22 -11Q8 -20 33 0Q9 18 -22 12Z',grad(0,-14,0,15,pearl,'#d1e2d3','#6c8a90'),ink,3);
  rr(-26,-10,9,21,3,c,ink,2);oval(9,-2,9,7,dark,ink,2);oval(8,-4,5,2,sea);
  if(i)line(-11,-9,-11,9,copper,4);else envelope(-10,0,.48,sea);
 }
 function nursery(){
  rr(0,0,W,H,0,grad(0,42,20,611,'#4d948e','#acc7a2','#e7bf75','#447f65'));
  for(let i=0;i<9;i++)haze(i*193,188+(i%3)*88,1.45,'#ffefbf90');
  for(let i=0;i<6;i++)tube(`M${i*249-18} 618Q${i*249-94} 104 628 -104`,11,'#456a63');
  for(const y of [187,369,501])tube(`M0 ${y}H1200`,10,'#5a7760');
  for(let i=0;i<90;i++){
   const x=(i%3)*608+Math.sin(i*1.8)*51,y=562-i*4;
   oval(x,y,18,47,i%2?'#3e7356':'#488f61','#214e49',2,.73*Math.cos(i));
  }
  for(let j=0;j<17;j++)rr(j*75-9,35,75,72,18,j%2?'#d7764b':'#fadd9d',ink,4);
  tube('M3 573H1198',33,'#874636');
  rr(52,85,560,501,22,'#5b3c32',ink,5);rr(55,79,554,497,20,grad(0,73,0,585,'#daad6b','#8d4a31','#ae7149'),ink,4);
  rr(66,88,534,482,14,'#563837',ink,4);
  for(const sign of [-1,1])for(const d of [-1,1])pin(333+sign*266,328+d*240,5);
  for(let j=0;j<36;j++){
   const [x,y]=gardenTile(j%6,j/6|0);
   rr(x-40,y-32,80,72,9,'#3c2830','#392729',2);rr(x-40,y-35,80,70,9,grad(x,y-43,x,y+36,'#865038','#985f43','#754332'),'#c88956',2);
   for(let k=0;k<9;k++){
    const u=x-27+(j*41+k*23)%59,v=y-24+((k*17+j*49)%47);
    oval(u,v,4,2,'#56333385');line(u-2,v-2,u+1,v-3,'#f2b16b4d',1);
   }
   for(const r of [-1,1])line(x+r*36,y-19,x+r*36,y+19,'#492c3066',2);
  }
 }
 function weather(sky,t){
  local(1074,444,0,1,()=>{
   if(sky===2){
    g.translate(Math.sin(t*2)*11,Math.sin(t*3)*5);
    for(const sign of [-1,1])oval(sign*8,-10,6,9+Math.sin(t*31)*3,'#e6ffffca',ink,2,sign*.53);
    oval(0,0,17,10,brass,ink,2);for(const x of [-8,1])line(x,-7,x,7,ink,4);disk(10,-1,2.4,ink);
   }else if(!sky){
    haze(0,-8,.30,'#c4e6df');for(let j=0;j<5;j++){
     const x=-23+j*11,h=(j*17+t*27)%19;line(x,-5+h,x-3,h,sea,3);
    }
   }else{
    disk(11,-2,12,brass,ink,2);path('M-30 -5H-9Q1 -6 -5 -13M-25 4H3Q15 5 10 12',null,pearl,3);
   }
  });
 }
 function theatre(){
  rr(0,0,W,H,0,grad(0,80,0,562,'#282744','#673a48','#b35843','#2d2339'));
  for(let y=0;y<5;y++)path(`M-66 ${298+y*18}Q406 ${561+y*18} 1233 ${129+y*21}`,null,'#f0c88245',3);
  for(let j=0;j<8;j++)local(109+j*143,89,(j-3.5)*.09,1,()=>{
   path('M-19 0L-88 423H92L17 0Z',grad(0,0,0,465,j%2?'#ffd69c85':'#6dd3c98b','#ffc18100'));
   rr(-26,-29,52,52,11,steel,ink,4);oval(0,22,25,10,pearl,ink,4);
  });
  for(const u of [110,1090])for(const y of [223,387]){
   rr(u-42,y-76,84,157,9,'#302737',ink,4);
   for(const [h,k] of [[-39,24],[25,36]]){disk(u,y+h,k,'#442f3c',ink,4);disk(u,y+h,k*.73,dark,'#a56a48',2);disk(u,y+h,k*.35,'#825047',ink,3)}
  }
  for(let i=0;i<48;i++){
   const x=i*26,y=535+Math.cos(i*1.26)*16;oval(x-6,y-16,5,18,ink,null,1,-.3);oval(x+5,y-15,5,17,ink,null,1,.25);disk(x,y,19,ink);
  }
  tube('M0 581H1200',21,'#985339');
 }
 function drum(x,hit,p,c,pulse){
  local(x,hit,0,1,()=>{
   rr(-52,-9,104,34,9,'#6a3b38',ink,4);
   for(let i=0;i<5;i++)line(-48+i*19,7,-39+i*19,23,'#bc885f',5);
   oval(0,1,54,20,dark,ink,4);oval(0,0,50,16,p.pressed?pearl:'#304350',c,3);
   // 横线是判定中心，按下不会让拍面跟着槌子位移。
   line(-51,0,51,0,'#f7e7b7a6',2);
   if(p.pressed)oval(0,0,58+pulse*4,23,null,c,2);
  });
 }
 function mallet(x,y,p,c,t){
  const k=p.pressed?1:p.word&&p.word!=='漏'?clamp(1-(t-p.at)*6,0,1):0;
  local(x-31,y-8,-1.67+.93*k,1,()=>{line(0,0,40,-7,ink,9);line(0,0,40,-7,brass,5);disk(40,-7,7,c,ink,2)});
 }
 // 主客两端都有上一幅画的采样，不以房主的未同步输入推算姿态。
 const feet=[];
 function pose(p,t,i=p.i){
  const q=feet[i]??={x:p.x,y:p.y,until:t,dir:1};
  if(Math.hypot(p.x-q.x,p.y-q.y)>.8){q.until=t+.105;if(Math.abs(p.x-q.x)>.5)q.dir=Math.sign(p.x-q.x)}
  q.x=p.x;q.y=p.y;
  const leaning=s.mode===1&&dxy(p,s.cart)<126&&!p.stun;
  return {step:q.until>t?Math.sin(t*19+i)*17:0,dir:q.dir,push:leaning||p.flash>0?16:0};
 }
 return {pose,position,ground,trolley,pressure,carry,shield,tags,tag,repair,junction,ferry,weather,drum,mallet};
})();
