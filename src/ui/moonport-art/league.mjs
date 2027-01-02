// 只用于离线制版。六张小队邮票按实际重做内容取景，不沿用旧玩法封面。
export function league(key,{g,W,H,ink,blue,milk,rust,orange,aqua,draw,pen,oval,tile,at,line,layer,sun,round,shell,metal,fabric,enamel,lug,badge,head,boot,mitten,bunny,ball,vapour,dice}){
 g.scale(W/640,H/340);
 const gold='#efb25d',copper='#ad5741',red='#d54146';
 const paper=(...stops)=>tile(-12,-12,664,364,0,sun(160,-21,202,355,...stops));
 const mark=(x,y,k)=>at(x,y,k,.23,()=>draw('M-42 0L-8 -7L2 -40L8 -8L38 0L7 6L-1 42L-9 8Z','#fff9cf','#efaf45',3));
 function rim(x,y,r,shade=gold,n=9){
  oval(x,y,r,r,metal(x-26,y-14,r*1.29),ink,4);oval(x,y,r*.83,r*.83,shade,ink,4);
  for(let j=0;j<n;j++)at(x,y,1,Math.PI*2*j/n,()=>lug(0,-r*.91,r*.044));
 }
 function lamp(x,y,k,color){at(x,y,k,0,()=>{
  tile(-11,-40,22,80,7,ink);tile(-7,-35,14,69,4,color);tile(-6,-35,6,61,3,'#fff7ca9c');
 })}
 function engine(){
  paper('#102f40','#446a73','#b47c54');
  // 一席将带棱插头推入引擎，另一席从舷窗处合闸。
  for(let i=0;i<4;i++){
   const y=52+i*39;pen(`M-22 ${y}H218L304 ${y+120}H672`,ink,33);pen(`M-22 ${y}H218L304 ${y+120}H672`,'#3f7580',24);
   line(27,y-7,207,y-7,'#a8cbc0',4);
  }
  rim(474,100,98,'#1a3445');oval(474,100,76,76,sun(492,12,424,202,'#f6b277','#c56343','#592e36'));
  for(let i=0;i<4;i++)lamp(598,37+i*44,.44,i===3?'#cd7354':'#79dfbf');
  bunny(518,146,.60,'push',1,-.17,-1);
  pen('M579 202L626 238H318L339 158',ink,64);pen('M579 202L626 238H318L339 158','#507786',48);
  at(417,138,.86,.53,()=>{tile(-9,0,18,82,6,gold,ink,4);tile(-29,-9,58,31,7,'#d95932',ink,4);mitten(26,3,.91,3.08,orange)});
  tile(311,183,235,181,9,metal(319,186,238),ink,6);tile(347,206,116,117,19,ink,'#d79a55',6);
  for(let n=0;n<4;n++)tile(328,208+n*28,19,19,4,n<2?'#75edc6':'#1a4251',ink,3);
  for(let n=0;n<4;n++)line(493,216+27*n,519,219+27*n,ink,14);
  bunny(159,219,.94,'push',0,.08);
  at(318,238,.88,.02,()=>{
   for(let i=-1;i<2;i++)tile(37,32*i-8,69,17,3,gold,ink,4);
   tile(-63,-56,140,111,12,sun(0,-52,5,56,'#fff2bd','#ffd26b','#d55b2d'),ink,5);
   for(let i=0;i<4;i++)tile(-38+i*23,-56,9,112,2,copper,ink,3);
   tile(-86,-49,44,102,8,metal(-81,-22,89),ink,6);
  });
  pen('M143 238Q199 299 260 252',ink,49);pen('M143 238Q199 299 260 252',shell(190,241,88),39);mitten(263,250,1.2,-.22,aqua);
  mark(396,191,.6);mark(421,217,.23);
  pen('M652 71Q472 251 659 347',ink,57);pen('M652 71Q472 251 659 347',fabric(523,221,151),43);
 }
 function tram(){
  paper('#417e96','#ffe1a1','#bd7857','#413a40');oval(319,71,59,59,'#ffefba');
  for(let layer=0;layer<2;layer++)for(let j=0;j<12;j++){
   const x=j*61-30,y=dice()*100+78+layer*65;
   draw(`M${x} ${y}l35 -19 43 12 25 167H${x-22}Z`,layer?'#865144':'#c48460');draw(`M${x} ${y}l35 -19 -29 116H${x-17}Z`,layer?'#673f3e':'#ae6452');
  }
  for(let i=0;i<3;i++)pen(`M-38 ${45+i*11}Q298 ${113+i*16} 683 ${32+i*15}`,'#184052',3);
  for(let i=0;i<9;i++)tile(27+i*79,304,36,59,3,'#7c4d39',ink,4);
  for(const y of [254,283,312]){line(0,y,640,y,ink,15);line(0,y-4,640,y-4,'#b8af86',5)}
  bunny(70,159,.52,'push',0,.39);bunny(567,155,.51,'push',1,.42,-1);
  for(const [x,dir,color]of [[140,1,aqua],[502,-1,orange]]){
   oval(x,304,116,12,'#122734c2');bunny(x,220,.79,'push',dir<0?1:0,dir*.31,dir);
   at(x,214,.88,0,()=>{g.scale(dir,1);pen('M-12 32L126 16',ink,40);pen('M-12 32L126 16',shell(8,21,124),30);mitten(126,16,1,0,color)});
  }
  at(320,190,.8,0,()=>{
   for(const x of [-56,56])rim(x,112,35,'#b1774d',6);
   tile(-105,-17,210,109,19,metal(-67,-17,196),ink,5);tile(-98,-52,196,95,14,sun(-85,-55,3,52,'#fff1b0','#ffbe61','#ac5834'),ink,5);
   tile(-72,-99,143,47,11,'#ecb45e',ink,4);tile(-86,-112,175,24,7,'#96603f',ink,4);line(-65,-79,61,-79,'#f4d798',7);
   for(const x of [-84,84])tile(x-9,-59,19,121,3,'#497687',ink,4);
   rim(0,-4,39,'#d57c39',6);badge(0,-4,1.5,0);
   for(const s of [-1,1])at(s*32,67,s,0,()=>draw('M22 0L0 -14L0 14Z',s>0?aqua:orange,ink,3),1);
  });
  mitten(237,226,.98,.03,aqua);mitten(403,226,.98,3.1,orange);
  mark(378,111,.55);pen('M20 310H201M435 310H627','#f1c37f',5);
 }
 function relay(){
  paper('#472742','#e96e42','#ffc469','#713e40');
  for(let n=0;n<6;n++){
   const x=n*143-42,y=n%2?164:121;tile(x,y,106,197,14,'#64343e',ink,5);
   for(let i=0;i<4;i++)lamp(x+19+i*21,y+65,.85,'#e8793f');
  }
  for(let i=0;i<32;i++){const x=dice()*660,y=dice()*253;line(x,y,x+6,y-27,'#ffeeae88',dice()*4)}
  oval(333,310,299,67,'#2f3341',ink,7);oval(333,314,262,58,null,'#fc984e',11);
  bunny(81,75,.31,'run',0,.13);
  bunny(137,215,.76,'dive',1,.01);
  bunny(506,218,.82,'push',0,.31,-1);oval(545,305,58,7,'#0e213983');
  at(322,174,.92,-.31,()=>{
   oval(0,0,92,92,'#ff7a3f55','#ffdc84',4);rim(0,0,70,'#b7283b',8);
   for(let j=0;j<3;j++)at(0,0,1,j*2.094,()=>{tile(-23,-77,46,31,7,metal(-7,-69,44),ink,4);lamp(0,-60,.25,'#ffe594')});
   oval(0,0,50,50,round(-10,-12,66,'#fff5c9','#ffce68','#fd483a','#982c40'),ink,5);
   draw('M10 -39L-21 4H-2L-10 37L23 -8H5Z',milk,ink,4);
  });
  pen('M396 174Q438 242 519 235',ink,42);pen('M396 174Q438 242 519 235',shell(436,194,161),30);mitten(397,174,1.14,3.42,aqua);
  mitten(250,222,.9,.04,orange);mark(388,151,.47);mark(256,173,.53);
  for(const [x,y]of [[182,46],[449,319],[62,264]])at(x,y,.63,.21,()=>draw('M-24 -5L-7 -25L17 -16L28 0L0 28Z',gold,milk,4));
 }

 // 手柄和花盘有独立握点：远臂藏在身后，前臂单独与物件相连。
 function operator(x,y,k,a,c){at(x,y,k,a,()=>{
  const side=+(c===orange);
  tile(30,-33,69,88,16,metal(23,-31,84),ink,4);
  tile(61,-29,17,75,5,orange,ink,3);tile(57,3,25,23,6,gold,ink,3);
  pen('M0 7Q-57 44 -94 27',ink,38);pen('M0 7Q-57 44 -94 27','#8fadb1',29);mitten(-97,27,.92,3.2,c);
  oval(3,23,62,55,shell(4,-15,108),ink,5);
  draw('M-16 -8Q67 -42 137 -25L113 -10L144 10Q92 -2 33 25Z',fabric(104,-19,66),ink,4);
  oval(0,0,60,30,orange,ink,4);at(-18,-54,1,0,()=>{g.scale(-1,1);head(side,.13,'ride')});
 })}
 function dispatch(){
  paper('#11233c','#254669','#315977','#19253e');
  for(let n=0;n<65;n++)oval(dice()*640,dice()*310,1+dice()*2,2,'#ffefae');
  oval(92,84,122,122,sun(12,-14,164,126,'#ffdd9c','#cc715d','#783554'));
  pen('M-46 225L226 -37','#ffce91b1',14);pen('M-19 212L238 -38','#fce5a0ab',3);
  for(let side=0;side<2;side++){
   const color=side?gold:aqua;
   const route=side?'M-40 123H153Q181 123 193 152L230 234Q249 261 286 261H610':'M-25 281H57Q83 281 93 260L169 188H281Q319 188 319 153V85Q319 57 354 57H667';
   pen(route,ink,27);pen(route,color,13);pen(route,'#fff1be',3);
  }
  for(const [x,y,tint]of [[40,123,gold],[209,187,'#d7afe4'],[318,109,aqua],[351,260,gold],[64,279,aqua]]){
   oval(x,y,19,19,ink,tint,6);oval(x,y,6,6,tint);
  }
  function skiff(x,y,k,angle,c){at(x,y,k,angle,()=>{
   draw('M-81 -13L-32 -55L45 -14L76 0L-22 49L-67 16Z',c,ink,6);
   draw('M-88 -25Q-13 -55 82 -1Q30 36 -74 24Z',shell(-10,-9,71),ink,5);
   draw('M-77 5H51L80 -2Q10 32 -71 26Z',c,ink,3);
   pen('M-84 -14L-131 -13M-82 1L-154 1M-82 14H-129',milk,6);
   at(-14,-32,.39,-.07,()=>head(c===gold,0,'ride'));oval(-8,-18,44,27,'#87e4d945',ink,3);
   tile(-91,-27,22,54,5,c,ink,4);
  })}
  skiff(112,121,.98,.13,gold);skiff(277,185,.85,-.23,aqua);
  operator(505,193,.94,.07,aqua);
  pen('M533 200Q455 282 393 218',ink,46);pen('M533 200Q455 282 393 218',shell(431,182,151),36);
  oval(533,199,17,16,aqua,ink,3);badge(533,199,.58,0);
  draw('M295 275L451 253L639 257V367H248Z',metal(359,283,161),ink,6);
  at(385,264,.94,-.19,()=>{
   oval(0,28,72,27,ink,gold,3);oval(0,19,61,20,'#284b64',ink,4);
   pen('M0 26L-24 -49',ink,25);pen('M0 26L-24 -49','#b5cbca',13);
   oval(-24,-49,31,31,fabric(-32,-66,45),ink,4);mitten(0,-47,1.34,2.74,aqua);
  });
  for(let i=0;i<4;i++)tile(466+i*37,270+i*3,32,26,7,i%2?'#ffa451':'#57d0bd',ink,4);
  mark(308,48,.57);
 }
 function blossom(x,y,k,id){at(x,y,k,.08,()=>{
  const tone=['#ea7778','#67c4da','#f6b63c'][id];
  draw('M-4 42Q-45 51 -66 17Q-26 9 -3 37Q19 6 58 13Q49 54 -4 42Z','#48845f',ink,4);
  for(let i=0;i<[5,4,9][id];i++)at(0,0,1,i*6.283/[5,4,9][id],()=>{
   if(id===1)draw('M0 1Q-42 -22 0 -63Q43 -25 0 1Z',tone,ink,4);
   else oval(0,-27,id===2?12:21,27,tone,ink,4);
   pen('M-6 -23L-2 -42','#fff5c9aa',4);
  });
  oval(0,0,16,16,'#7d3c36',ink,3);oval(-3,-4,10,8,'#ffce55');
 })}
 function market(){
  paper('#2a7081','#b6d9ba','#ffe2a3','#9d7655');
  for(let i=0;i<5;i++){
   const x=i*213-86;pen(`M${x} 177Q${x+4} -50 352 -118`,ink,18);pen(`M${x} 174Q${x+9} -39 345 -118`,'#7f9c80',8);
  }
  line(0,86,653,73,'#436552',16);line(0,81,625,71,'#bdc68a',6);
  for(let j=0;j<10;j++){
   const x=72*j;tile(x-38,-12,72,54,21,j%2?'#e57251':'#ffe5aa',ink,4);
   for(let i=0;i<2;i++)oval(j*80+dice()*32,160+dice()*22,49,62,i?'#458458':'#88a453');
  }
  operator(480,151,.73,.05,orange);bunny(124,182,.91,'ride',0,.19);
  pen('M501 160Q455 202 378 185',ink,35);pen('M501 160Q455 202 378 185',shell(441,141,122),27);
  oval(501,160,13,13,orange,ink,3);badge(501,160,.50,1);
  draw('M23 220L421 170L709 269L732 399H-22Z','#754537',ink,6);
  for(let i=0;i<6;i++)for(let j=0;j<3;j++)at(i*104+23+j*53,239+j*66-i*8,1,-.09,()=>{
   tile(-40,-26,94,62,6,'#482e31',ink,4);tile(-44,-32,96,58,7,'#976544','#d49b65',4);
   for(let n=0;n<7;n++)oval(dice()*72-31,dice()*37-22,4,2,'#724534');
  });
  for(const [x,y,k,id]of [[43,245,.62,0],[141,241,.77,2],[190,307,.81,0],[285,298,.89,1],[362,278,.76,2],[498,280,.83,0],[576,269,.86,1]])blossom(x,y,k,id);
  at(305,188,1.04,-.18,()=>{
   tile(-86,-25,161,62,7,'#94452d',ink,5);tile(-81,-34,151,57,6,'#c47748',ink,5);
   blossom(-41,-21,.67,1);blossom(29,-25,.67,0);mitten(72,9,.93,-2.3,orange);mitten(-88,-7,1.06,.31,aqua);
  });
  at(311,75,.8,-.27,()=>{
   oval(-11,-13,16,23,'#ffffd8ca',ink,3,-.63);oval(16,-18,15,24,'#ffffd8ca',ink,3);
   oval(0,0,32,18,gold,ink,4);line(-12,-15,-12,13,ink,7);line(4,-16,4,13,ink,7);oval(23,-3,4,5,ink);
  });mark(365,111,.37);
 }
 function concert(){
  paper('#332846','#814250','#bd563b','#293e56');
  for(let i=0;i<7;i++)at(21+i*105,-26,.91,.3-i*.1,()=>{
   draw('M-19 36L-84 338H97L21 36Z',sun(0,0,0,308,i%2?'#ffe2aa96':'#8fdecd75','#ffdb9a04'));
   tile(-26,-15,51,74,9,metal(-16,10,55),ink,5);oval(0,46,26,13,'#ffe59a',ink,5);
  });
  for(let j=0;j<5;j++)pen(`M-20 ${143+j*17}C214 ${209+j*12} 322 ${-27+j*19} 646 ${119+j*16}`,'#ffdfa98e',3);
  for(let i=0;i<3;i++){
   const x=124+202*i,c=[aqua,gold,'#ff9b81'][i];
   tile(x-74,278,150,98,16,'#193f53',ink,6);oval(x,278,75,39,metal(x-24,258,69),ink,5);
   oval(x,278,63,34,c,ink,4);oval(x,278,52,23,'#ffeac5',ink,4);
  }
  bunny(81,213,.68,'ride',0,-.03);bunny(559,211,.68,'ride',1,.13,-1);
  for(const [x,y,dir,c]of [[141,232,1,aqua],[502,226,-1,orange]])at(x,y,dir,0,()=>{
   line(-9,-9,54,49,ink,14);line(-9,-9,54,49,'#dfaa68',8);oval(58,53,16,16,c,ink,4);mitten(0,0,1.13,.21,c);
  },1);
  tile(273,102,104,123,39,'#ef9f4644',gold,4);tile(301,91,49,129,23,gold,ink,4);
  for(const [x,y,c]of [[205,79,aqua],[418,109,'#ee7967'],[315,63,gold]])at(x,y,1,0,()=>{tile(-40,-14,80,28,14,c,ink,5);line(-22,-6,9,-6,milk,5)});
  pen('M189 268Q238 238 287 192M367 192Q410 220 454 261',milk,5);
  draw('M324 157L389 202L324 247L260 202Z',fabric(299,173,98),ink,7);
  draw('M324 159L324 204L264 203Z M324 243L324 204L385 203Z','#ffecac');
  pen('M324 176L364 203L324 229L284 203Z',milk,5);mark(278,180,.52);mark(366,210,.31);
  for(let i=0;i<30;i++)oval(6+23*i,342+dice()*14,17,25,ink);
 }
 ({engine,tram,relay,dispatch,market,concert})[key]();
}
