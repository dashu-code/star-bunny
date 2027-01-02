// 三幅单人实景和一组独立的接星可动图。全部角度、点位为手绘本地坐标。
export function single(key,{g,W,H,ink,blue,milk,rust,orange,aqua,draw,pen,oval,tile,at,line,layer,sun,round,shell,metal,fabric,enamel,lug,badge,head,boot,mitten,bunny,vapour,dice}){
 const sea='#22516b',brass='#edad59';
 function star(x,y,k,a){at(x,y,k,a,()=>{
  const path='M0 -48L14 -17L47 -13L23 11L29 41L0 27L-29 41L-23 11L-47 -13L-14 -17Z';
  draw(path,sun(-3,-47,22,43,'#fffbd2','#ffdb54','#ec8222'),'#823f2d',5);
  draw('M0 -44V-1L-43 -11L-12 -14ZM24 36L0 0L20 12Z','#fff5ad');
  draw('M-25 36L0 0V25ZM43 -11L0 0L11 -14Z','#eb9633');
  draw(path,null,'#fff5bd',3);pen('M-26 -8L-9 -12L-3 -26',milk,3);
 })}
 function rock(x,y,k,a){at(x,y,k,a,()=>{
  const path='M-43 -14L-20 -40L13 -43L41 -21L44 8L25 36L-10 45L-39 22Z';
  draw(path,round(-18,-37,78,'#ff9c65','#a7544c','#5c3145','#321e36'),'#ffc286',4);
  for(const [u,v,r]of [[-17,-14,14],[8,16,15],[22,-18,8],[-22,18,6]]){
   oval(u,v+3,r,r*.85,'#ff855d');oval(u,v,r,r*.86,'#432434');oval(u-2,v+2,r*.74,r*.6,'#733842');
  }
  pen('M-42 7L-33 10L-28 3L-15 10 M-8 -39L0 -23L-2 -8L8 -5 M37 19L29 10L27 1','#ffc37b',3);
 })}
 function flame(x,y,k,a){at(x,y,k,a,()=>{
  draw('M-35 11Q-54 -50 -16 -92L-17 -56Q5 -87 -3 -149Q48 -86 23 -51L41 -65Q52 -5 15 26Z',sun(0,-151,0,22,'#ff956613','#ffc34f','#fb7038','#ae3846'));
  draw('M-25 -4Q-32 -42 -7 -58L-6 -39Q9 -61 8 -94Q39 -31 12 8Z','#fff1a9');
 })}
 function bluff(w,h,field){
  tile(0,0,w,h,0,sun(0,0,0,h,'#142844','#245575','#528192','#efb778','#9f5c54'));
  const x=w*.69,y=h*.36;oval(x,y,w*.275,w*.275,round(x+45,y+31,w*.24,'#aac4b1','#759ba5','#6d9da4','#ffd6a2'));
  layer(`M${x-w*.275} ${y}a${w*.275} ${w*.275} 0 1 0 ${w*.55} 0a${w*.275} ${w*.275} 0 1 0 ${-w*.55} 0`,()=>{
   for(let i=0;i<20;i++)line(x-w*.34,y-w*.14+14*i,x+w*.24,y-w*.38+14*i,i%3?'#255d7b22':'#faf0b737',3+dice()*8);
  });
  for(let i=0;i<88;i++)oval(dice()*w,dice()*h*.55,.6+dice(),.7,'#fff3d7b0');
  for(let i=0;i<12;i++)vapour(dice()*w,h*(.47+.34*dice()),.17+dice()*.54,'#ffe7ba','#f4b781');
  // 深谷和岩柱退在落物身后；缆车有挂架，脱开投递路径。
  for(let i=0;i<3;i++){
   const c=['#786071','#344867','#1d3852'][i];let path='M0 '+h;
   for(let j=0;j<12;j++){
    const u=w*j/10,v=h*(.59+.09*i+dice()*.145)+Math.sin(j/3)*h*.07;
    path+=`L${u-4} ${v+7}l12 -13h${w*.048}l9 6`;
   }draw(path+`V${h}Z`,c);
  }
  pen(`M-20 ${h*.59}Q${w*.5} ${h*.93} ${w+50} ${h*.54}`,'#3a4353',3);
  for(const t of [.144,.75]){
   const X=-20+(w+40)*t+30*t*t,Y=h*(.59+.68*t-.73*t*t);oval(X,Y,5,5,ink);line(X,Y,X,Y+25,ink,4);tile(X-20,Y+18,40,38,8,rust,ink,3);tile(X-19,Y+21,38,16,3,'#f6b164',ink,2);line(X,Y+22,X,Y+38,ink,4);
  }
  if(field){
   for(const s of [1,-1])at(s===1?0:w,h,1,0,()=>{
    g.scale(s,1);draw('M0 0V-274L26 -252L22 -171L45 -151L55 -105L138 -42L154 1Z',metal(9,-220,212),ink,4);
    pen('M10 -210L24 -155L36 -150L50 -75',sea,6);
    for(let j=0;j<7;j++)line(6,-122+j*8,18,-122+j*8,'#ffc076',2);
   });
   tile(0,0,w,h,0,sun(0,0,0,h,'#12263e4d','#0e2d4bbf','#0e3048ab','#14334461'));
   tile(0,h-62,w,65,0,metal(w*.25,h-70,w*.92),ink,4);
   line(0,h-59,w,h-59,'#e2be8d',3);for(let i=0;i<16;i++)line(i*32,h-55,i*32-7,h-45,'#bc794c',6);
  }
 }
 function catchStar(){
  bluff(640,360,false);
  at(149,92,.74,-.65,()=>{flame(0,0,1,0);rock(0,0,1,-.1)});
  at(572,224,.58,-.56,()=>{flame(0,0,1,0);rock(0,0,1,.37)});
  for(let i=0;i<11;i++){const x=dice()*400;line(x,1,x+63,100+dice()*164,'#ffe09665',1+dice()*4)}
  star(101,233,.48,-.27);star(556,66,.52,.23);
  // 飞跃接住星星，兜口在掌心前，后脚推进器朝向反方向。
  const w=262,h=212;
  at(w,h,.915,-.117,()=>{
   for(const [x,y]of [[-115,34],[-88,96]]){draw(`M${x} ${y-13}l-125 25 58 2 -31 11 105 -8Z`,'#ffad61');line(x-63,y+18,x+4,y,milk,6)}
   bunny(0,0,1,'dive',0,-.08);
  });
  line(386,211,443,116,ink,15);line(386,211,443,116,'#ff9c48',8);
  const net='M392 90Q376 175 457 186Q490 176 524 111Z';
  draw(net,'#32788bb0',ink,4);layer(net,()=>{for(let i=0;i<10;i++){
    line(302+i*20,80,389+i*20,197,'#ffe5a8',2);line(397+i*20,82,309+i*20,201,'#ffe5a8',2);
  }});
  at(458,102,1,.18,()=>{oval(0,0,72,20,'#195969',ink,13);oval(0,0,72,20,null,'#ffae57',7)});
  star(461,67,1.04,-.1);mitten(395,195,1.14,-.74,aqua);
  pen('M408 18L424 32M512 63L535 57M435 19L438 30',milk,4);
 }
 function train(){
  // 舷窗外的陪练靶机，舷窗内是飞行员和双手操纵杆，机械耳与兔耳不共用剪影。
  tile(0,0,640,360,0,sun(32,32,433,369,'#132838','#395e77','#53909e','#f8b86a'));
  oval(459,148,186,186,round(535,144,204,'#112a4e','#397d8d','#f6c28b'));
  oval(460,149,171,171,null,'#ffdfaa8a',2);
  vapour(165,200,.72,milk,'#c69574');vapour(571,234,.65,milk,'#d8985e');
  for(let i=0;i<23;i++){const x=351+dice()*285,y=dice()*293;line(x,y,x+33,y-11,'#fff6d4aa',2)}
  pen('M59 307Q171 -80 453 -55M431 -26Q650 -17 650 309',ink,53);pen('M62 307Q174 -80 453 -55M431 -26Q650 -17 650 309','#688792',14);
  for(let i=0;i<6;i++){const r=72+i*10;pen(`M${r} 294 Q203 -50 ${454+i*14} -50`,'#18395177',2)}
  at(467,135,.81,-.24,()=>{
   draw('M122 -12L248 -42L207 -7L280 2L99 17Z','#ff9857');line(111,2,206,-7,milk,7);
   draw('M36 -23L124 -124L163 -122L129 8L216 93L151 100L56 48Z',metal(101,-114,185),ink,6);
   pen('M123 -97L157 -96M166 68L183 69',orange,13);
   tile(89,-23,68,61,10,ink,'#0e2334',4);tile(139,-22,14,60,5,'#ffd481',ink,4);
   draw('M-113 -3Q-79 -96 30 -65L121 -26L102 39L-10 85Q-94 66 -113 -3Z',shell(-37,-57,138),ink,6);
   draw('M-109 -19Q-35 -48 42 -20L20 32L-84 45Z',metal(-56,-43,74),ink,4);
   for(const x of [-77,-23]){oval(x,3,15,21,'#ff733d',ink,4);oval(x-1,0,6,13,'#ffefad')}
   draw('M9 32L59 6L135 112L93 112L27 76Z',shell(14,9,125),ink,5);line(66,88,114,83,rust,12);
   pen('M66 -32L75 -13M82 -27L91 -8',ink,6);lug(-78,-39,6);
  });
  draw('M-4 197L232 190L504 246L676 204V389H-5Z',metal(81,155,392),ink,7);
  at(509,281,.94,-.1,()=>{
   tile(-79,-28,239,97,12,'#102635','#406673',6);for(let i=0;i<9;i++)tile(-68+i*20,9,12,28,4,i%3?'#507e88':'#ef9f57');
   for(let i=0;i<7;i++)tile(-62+i*22,-17,16,14,2,i<4?'#88e2c4':'#fd8351');
  });
  at(186,217,.985,0,()=>{
   tile(-133,-29,118,209,28,'#8d4736',ink,6);tile(-126,-21,53,195,24,fabric(-132,-19,140),ink,5);
   draw('M-79 61Q2 0 63 36L107 164H-93Z',shell(11,64,128),ink,6);line(-71,67,57,149,orange,18);
   at(9,-41,1.36,-.05,()=>head(0,-.17,'ride'));
   line(135,140,176,5,ink,27);line(136,140,175,9,'#71949c',13);
   tile(152,-24,51,61,12,'#2f5065',ink,4);tile(166,-32,24,21,6,orange,ink,4);
   pen('M-9 69Q66 147 153 25',ink,57);pen('M-9 69Q66 147 153 25',shell(93,26,111),46);mitten(157,18,1.56,-.69,aqua);
   oval(-22,67,28,28,aqua,ink,4);badge(-22,67,1.15,0);
  });
 }
 function table(){
  // 仓箱推演：厚木棋台、斜切木箱与嵌在地面的目标。玩家手指只推箱，不碰箱后隔墙。
  tile(0,0,640,360,0,sun(36,0,162,342,'#30506a','#6d5042','#be7950','#8b4f38'));
  for(let i=0;i<14;i++){const x=i*54-71;tile(x,8+dice()*26,49,143,7,['#624037','#415864','#a76146'][i%3],ink,4);line(x+7,45,x+35,45,brass,4);line(x+7,91,x+35,91,brass,3)}
  line(-1,129,649,129,'#3e2a2a',33);line(-4,124,649,124,brass,5);
  at(478,161,.9,.155,()=>{
   g.scale(-1,1);tile(-99,-16,92,140,21,metal(-113,-41,105),ink,5);tile(-88,-19,65,33,7,orange,ink,4);
   oval(0,53,89,68,shell(19,20,119),ink,4);line(-55,36,51,103,orange,18);
   at(0,-22,1.04,-.1,()=>head(1,.36,'ride'));
  });
  at(265,245,.853,-.08,()=>{
   g.transform(1,0,.32,.74,0,0);
   tile(-239,-125,433,310,27,'#612d2a',ink,5);tile(-239,-144,433,302,29,sun(-205,-139,67,151,'#e3a66a','#f2d390','#975942'),ink,6);
   for(let j=0;j<4;j++)for(let i=0;i<5;i++)tile(-212+i*76,-122+j*66,74,64,6,(j+i)%2?'#bc8654':'#f9d293','#694733',2);
   for(let j=0;j<4;j++)lug(j%2?180:-222,j<2?-128:143,5);
   for(const [x,y]of [[-161,-94],[123,98],[118,-76],[-161,108]]){
    tile(x-32,y-21,64,56,6,ink);tile(x-32,y-44,64,59,6,metal(x-24,y-44,83),ink,4);line(x-23,y-36,x+23,y-36,'#a6cebd',3);lug(x,y-12,7);
   }
   oval(-167,35,32,30,'#297775',ink,4);oval(-167,35,23,21,null,milk,4);
  });
  at(252,234,.86,-.12,()=>{
   draw('M-50 -34L-24 -60H48L65 -34V32L39 57H-50Z','#bd5028',ink,5);
   draw('M-50 -34H39V57H-50Z',fabric(-24,-19,92),ink,5);draw('M-50 -34L-24 -60H57L39 -34Z','#ffce81',ink,4);
   pen('M-39 -24L28 44M-39 45L26 -23',rust,17);pen('M-39 -24L28 44M-39 45L26 -23','#ffc373',10);
   for(const x of [-38,27])for(const y of [-21,44])lug(x,y,4);
  });
  pen('M443 214Q386 268 315 236',ink,45);pen('M443 214Q386 268 315 236',shell(361,215,145),36);mitten(317,234,1.36,-2.91,orange);oval(443,214,20,20,orange,ink,3);badge(443,214,.8,1);
  pen('M524 213Q554 294 473 292',ink,43);pen('M524 213Q554 294 473 292',shell(496,245,116),35);mitten(475,286,1.28,-2.8,orange);oval(523,211,20,20,orange,ink,3);badge(523,211,.8,1);
  draw('M153 264L177 240L181 249L201 246L204 261L183 264L183 274Z','#237778',ink,3);
 }
 function sprite(){
  for(let i=0;i<3;i++)at(96+192*i,117,.78,0,()=>{
   oval(0,35,66,41,metal(-18,10,107),ink,5);oval(0,39,57,32,fabric(0,4,103),ink,4);
   at(-1,-4,.84,i===2?-.08:.06,()=>head(0,i===1?.18:0,i===2?'brace':i?'dive':'push'));
   pen('M-46 49Q-10 64 45 51',ink,14);pen('M-46 49Q-10 64 45 51','#ffe19d',7);
   for(const s of [-1,1])mitten(s*53,i===1?29:44,.8,s>0?-.51:3.46,aqua);
  });
  for(let i=0;i<7;i++)at(64+i*128,264,1,0,()=>{
   if(!i)star(0,0,1.12,0);
   if(i===1)rock(0,0,1.1,.2);
   if(i===2){flame(0,3,.53,0);rock(0,10,.88,.42)}
   if(i===3){draw('M-32 -22Q-1 -35 31 -19L14 32Q-2 67 -14 33Z',fabric(-20,-28,78),milk,4);pen('M-26 -4L-7 1M19 11L9 14',rust,6);draw('M-8 -21L-27 -44L-9 -47L3 -30L18 -55L33 -43L11 -19Z','#7bd480',milk,3)}
   if(i===4){pen('M-28 -28V5C-28 51 29 51 29 5V-28',milk,29);pen('M-28 -28V5C-28 51 29 51 29 5V-28','#d55b4b',20);for(let j of [-1,1])tile(j*28-13,-42,26,23,4,shell(j*28,-46,44),ink,3)}
   if(i===5){tile(-10,-49,20,19,3,brass,milk,3);oval(0,1,41,41,'#599ca2',milk,4);oval(0,1,32,32,'#122e4d',ink,4);pen('M-10 -25L0 0L21 7',milk,7);oval(0,0,6,6,brass)}
   if(i===6){draw('M0 -52L43 -8L18 33L0 51L-41 3Z',round(-15,-21,71,'#f0ffe1','#6ef7d8','#2fb7b9','#215772'),milk,4);pen('M0 -45L-11 -3L0 46L16 -8L0 -45M-38 1L39 -8',milk,3)}
  });
 }
 if(key==='catcher'){g.scale(W/896,H/328);sprite();return}
 if(key==='valley'){g.scale(W/480,H/720);bluff(480,720,true);return}
 g.scale(W/640,H/360);({classic:catchStar,ai:train,puzzle:table})[key]();
}
