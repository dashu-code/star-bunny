// 双人六幅现场图。球门、竞速及移动据点不再绘制，直接取样板图版。
export function versus(key,{g,W,H,ink,blue,milk,rust,orange,aqua,draw,pen,oval,tile,at,line,layer,sun,round,shell,metal,fabric,enamel,lug,badge,head,boot,mitten,bunny,ball,vapour,dice}){
 g.scale(W/640,H/340);
 const brass='#e4ab64';
 function backdrop(...tones){tile(0,0,640,340,0,sun(0,0,161,355,...tones))}
 function glint(x,y,k){at(x,y,k,.12,()=>draw('M0 -38L9 -6L37 0L9 6L0 37L-8 6L-39 0L-8 -8Z',milk,'#ffc863',3))}
 function cart(x,y,k,s=0){at(x,y,k,0,()=>{
  tile(-51,-38,102,97,31,shell(22,-21,99),ink,5);
  pen('M-40 -13Q-4 34 44 29',ink,22);pen('M-40 -13Q-4 34 44 29',orange,12);
  oval(-30,-1,17,17,s?orange:aqua,ink,3);badge(-30,-1,.65,s);
 })}
 function prize(x,y,k,a=0){at(x,y,k,a,()=>{
  const p='M0 -57L18 -20L59 -13L29 15L35 54L0 36L-35 54L-27 14L-59 -13L-18 -20Z';
  draw(p,fabric(-14,-20,90),ink,6);at(0,-6,.94,0,()=>{
   draw(p,sun(-7,-71,4,59,'#fffee0','#ffdd56','#d98416'),milk,5);
   draw('M0 -54V1L-54 -12L-16 -18Z M-30 49L0 0V33Z M27 12L0 0L30 49Z','#fff7b7');
   draw('M24 12L0 0L54 -12Z M-28 12L0 0L-32 50Z','#e9941b');
  });
 })}
 function gem(x,y,k){at(x,y,k,.18,()=>{
  draw('M-65 -10L-37 -62L25 -74L68 -28L28 61L-6 79Z',sun(-46,-65,54,54,'#fee6ec','#ffa1b3','#c44462','#6a3057'),ink,5);
  draw('M-62 -10L-31 -54L20 -70L-9 -20L-6 74Z','#ffe1dc');
  pen('M-61 -10L-10 -20L60 -27M22 -72L-10 -20L-33 -57M-10 -19L-5 74',milk,6);
 })}
 function crown(x,y,k,a){at(x,y,k,a,()=>{
  oval(0,3,62,25,'#873b43',ink,4);
  const p='M-72 -42L-31 -9L-1 -65L27 -9L75 -51L54 43Q0 67 -54 43Z';
  draw(p,sun(-59,-45,56,37,'#d66a31','#fff4a3','#ffad38','#b45a20'),ink,5);
  pen('M-53 21Q-1 47 55 20M-48 37Q-2 56 49 36','#84422e',5);pen('M-49 26Q-1 50 48 27',milk,5);
  for(const [x,y]of [[-72,-42],[0,-65],[75,-51]])oval(x,y,9,9,'#ffc150',ink,3);
  draw('M1 -28L18 -2L0 21L-17 -2Z','#bd3256','#8d3e1f',4);pen('M-8 -3L1 -15',milk,4);
 })}
 function stars(){
  backdrop('#182e4f','#306379','#cea37d','#422d42');
  for(let i=0;i<48;i++){const x=dice()*645,y=dice()*336;line(x,y,x-41,y+20,'#ffdda553',2)}
  // 倾斜的天文台穹顶与开合镜片，星链引导视线穿过镜口。
  for(let n=0;n<5;n++)at(331,174,1,-.48+n*.12,()=>{oval(0,2,363-n*18,228-n*14,null,n%2?'#a47d5d':'#173346',n%2?7:21)});
  at(130,281,.88,-.55,()=>{
   tile(-212,-60,291,132,9,metal(-22,-69,203),ink,6);tile(23,-82,36,162,9,brass,ink,5);oval(57,-1,39,82,'#7ccdc2',ink,7);
   for(let i=0;i<3;i++)tile(-127+i*49,-64,14,143,3,'#618a9a',ink,3);
  });
  pen('M72 74Q134 47 265 119T527 260','#163748',15);pen('M72 74Q134 47 265 119T527 260','#ffdb86',5);
  for(const [x,y,k]of [[82,77,.29],[138,71,.37],[198,95,.44],[272,133,.58]])prize(x,y,k,-.16);
  at(456,177,.99,.16,()=>{g.scale(-1,1);bunny(0,0,1,'dive',1,-.25)});
  prize(301,205,.99,.12);glint(228,188,.6);glint(341,154,.39);
  pen('M193 283Q119 244 177 163','#aadfd9',5);bunny(141,258,.47,'push',0,-.72);
 }
 function core(){
  backdrop('#7ab2b1','#ffe1a4','#b5593e','#4a343b');
  vapour(296,79,.6,milk,'#ffbd84');
  for(const j of [-1,1])at(j>0?0:640,0,j,0,()=>{
   draw('M-20 -10H164L197 96L241 131L253 310H-20Z',metal(39,58,257),ink,6);
   for(let n=0;n<6;n++)line(32+n*29,13,70+n*29,96,brass,6);
  },1);
  draw('M0 232L256 174H390L640 243V386H-22Z',metal(239,213,344),ink,5);
  for(let r=0;r<12;r++)line(324,173,-525+r*159,362,'#153743',7);
  for(let n=0;n<4;n++)at(319,101+n*31,.32+n*.11,0,()=>{pen('M-84 116V-64Q3 -152 84 -64V117',ink,31);pen('M-84 116V-64Q3 -152 84 -64V117','#ffbf6d',11)});
  bunny(488,219,.62,'dive',1,.12,-1);
  oval(207,309,155,18,'#0e263b9f');bunny(200,211,.855,'push',0,-.23);
  gem(310,176,.76);mitten(290,207,1.08,-.64,aqua);glint(298,110,.44);
  for(let i=0;i<4;i++)draw(`M${411+i*33} 264l19 13 -19 13h-13l19 -13 -19 -13Z`,brass);
 }
 function inkWorks(){
  backdrop('#c58359','#f3d7a1','#1c5463');
  for(let j=0;j<5;j++)for(let i=0;i<7;i++)at((i-1)*113+58*j,60+j*79,1,-.29,()=>{
   const c=j<2&&i>=2?'#f5764d':i+j<=3?'#36a5ac':'#e8cd93';
   tile(-55,-42,108,93,9,'#3f3940',ink,5);tile(-55,-50,108,88,9,c,ink,5);line(-42,-42,39,-42,'#fff6cb85',4);
  });
  bunny(444,148,.62,'ride',1,.2,-1);
  at(190,178,.79,-.21,()=>{
   tile(-108,12,91,119,24,metal(-60,22,129),ink,6);cart(9,56,1.34);
   at(0,-34,1.23,.27,()=>head(0,.03,'ride'));
   pen('M81 58L214 96L198 161',ink,20);pen('M81 58L214 96L198 161',milk,10);
   pen('M-28 69Q6 129 95 62',ink,48);pen('M-15 42Q16 118 95 62',shell(-9,26,122),37);mitten(93,60,1.3,-.32,aqua);
  });
  draw('M0 268Q51 227 98 263T162 237L335 206L392 301L169 358H0Z',sun(9,227,99,364,'#58d3ca','#1c8197','#19526d'),ink,4);
  at(338,242,.85,-.42,()=>{
   tile(-35,-85,77,194,29,ink);tile(-38,-91,72,187,17,sun(-38,-62,28,-63,'#205969','#87e4cf','#33b9ae','#1f5e75'),ink,4);
   for(const y of [-92,91]){oval(0,y,36,17,'#195368',ink,4);oval(0,y,18,10,'#b4d6b7',ink,3)}
  });
  at(402,205,.72,.6,()=>{tile(-26,-60,54,138,18,fabric(-7,-51,104),ink,4);oval(0,-52,26,12,brass,ink,4);line(0,-52,-37,-64,ink,13)});
  pen('M438 141Q411 132 406 151',ink,25);pen('M438 141Q411 132 406 151',milk,18);mitten(406,151,.76,2.11,orange);
  for(let i=0;i<8;i++)oval(231+dice()*101,230+dice()*88,4+dice()*7,5,'#cef4d9');
 }
 function royal(){
  backdrop('#792e47','#d36b57','#fdce7c','#815051');
  for(const s of [-1,1])at(s>0?0:640,0,s,0,()=>{
   for(let n=0;n<3;n++){
    const x=39+73*n;tile(x-19,21,44,301,8,sun(x-22,33,x+25,32,'#b47355','#ffdd98','#885244'),ink,4);
    tile(x-28,42,63,20,3,brass,ink,3);tile(x-32,251,66,29,4,brass,ink,3);
   }
   draw('M-20 -6H337Q239 99 93 81L49 183H-10Z',sun(17,1,122,133,'#56253e','#b4424b','#5f233e'),ink,6);
   pen('M64 132Q113 78 148 78Q205 83 298 25','#ffbb5c',7);
  },1);
  draw('M19 264L616 249L685 390H-24Z',metal(91,195,491),ink,5);draw('M229 251H380L573 362H62Z','#ba5142',brass,5);
  oval(214,285,122,17,'#14243888');bunny(192,212,.72,'dive',0,-.27);
  oval(421,290,132,18,'#14243899');bunny(405,207,.89,'run',1,.2);
  crown(426,76,.87,.28);glint(360,59,.56);glint(489,81,.34);
  for(let i=0;i<7;i++)line(37+dice()*79,177+i*15,169,178+i*15,'#ffefbd96',4);
 }
 function arena(){
  backdrop('#1d455e','#717d89','#ffa66d','#963946');
  oval(318,136,116,116,round(312,91,157,'#fff8c3','#ffcb7e','#f08849'));
  for(let i=0;i<32;i++){const h=dice()*131+27,x=22*i;tile(x,290-h,27,h,2,i%2?'#4d4259':'#675467');for(let n=0;n<4;n++)tile(x+5,304-h+15*n,10,6,1,brass)}
  pen('M-6 233H651M-10 172H668','#282944',9);
  tile(-14,266,690,119,0,metal(301,232,293),ink,8);line(0,277,640,277,brass,4);
  for(const i of [0,1])at(i?478:166,186,.77,i?-.07:.08,()=>{
   if(i)g.scale(-1,1);const hue=i?orange:aqua;
   oval(-4,118,121,16,'#12223899');
   for(const s of [1,-1]){line(s*16,40,s*87,96,ink,51);line(s*16,40,s*87,96,'#849aa5',41);boot(s*86,95,1.26,-.02,hue)}
   cart(0,2,1.19,i);draw('M-42 -7Q-136 -79 -188 -15L-144 -18L-179 19Q-125 -17 -54 24Z',fabric(-164,-36,141),ink,4);
   at(14,-59,1.08,.12,()=>head(i,.12,'dive'));
   // 钝头练习刀。手握刀柄，刀口在双方之间交接。
   pen('M-8 14Q29 70 87 14',ink,53);pen('M-8 14Q29 70 87 14',shell(11,24,99),39);
   draw('M99 -8L224 -136L250 -141L239 -98L125 17Z',shell(214,-96,156),ink,5);
   line(85,-27,149,28,ink,21);line(85,-27,149,28,hue,14);line(58,58,118,0,ink,25);line(58,59,117,-1,'#da8e51',12);mitten(85,21,1.26,-.52,hue);
  });
  glint(321,133,.85);for(const a of [0,.71,2.1,2.8])at(321,133,1,a,()=>pen('M0 -34L3 -75M-14 -26L-18 -43',milk,4));
 }
 function wheel(){
  backdrop('#274560','#376179','#d38a59');
  for(let i=0;i<26;i++)line(i*32,0,i*33-170,340,'#162e4780',6);
  at(287,163,1,-.12,()=>{
   oval(0,8,166,165,ink,ink,15);oval(0,0,164,164,'#68462e',ink,6);oval(0,0,153,153,'#ffe6a1',ink,4);
   for(let i=0;i<7;i++)at(0,0,1,Math.PI*2*i/7,()=>{
    draw('M0 0L-61 -127Q0 -154 61 -127Z',i%2?'#bf5739':'#26616e',ink,4);lug(0,-148,7);
    if(i===0)ball(0,-93,.66,0);if(i===1)crown(0,-96,.41,.32);if(i===2)gem(0,-97,.4);if(i===3)prize(0,-99,.52,0);
    if(i===4)pen('M-24 -83L-1 -109L23 -83M-19 -67L0 -86L18 -67',milk,8);
    if(i===5){tile(-23,-115,46,45,7,orange,ink,4);tile(-14,-106,28,27,3,milk)}
    if(i===6){pen('M-22 -76L0 -97L18 -72M0 -96V-119',milk,8);oval(0,-95,9,9,brass,ink,3)}
   });
   oval(0,0,46,46,fabric(0,-16,54),ink,5);draw('M-14 -32L0 -77L16 -30Z',milk,ink,4);lug(0,0,19);
  });
  bunny(506,223,.75,'push',1,.4,-1);mitten(431,214,1.09,3.01,orange);
  for(const [x,y,k]of [[86,51,.45],[134,97,.54],[80,207,.93],[197,41,.39]])glint(x,y,k);
 }
 ({stars,core,ink:inkWorks,crown:royal,arena,shuffle:wheel})[key]();
}
