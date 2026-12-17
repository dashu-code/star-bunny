// 每张海报只绘制一次。复用游戏里的兔兔、装备和星星，不运行对局帧循环。
function poster(canvas,section,game){
 const hero=!game&&section==='expedition';
 const w=hero?500:360,h=hero?540:game?160:255;
 canvas.width=w*2;canvas.height=h*2;
 g=canvas.getContext('2d');g.setTransform(2,0,0,2,0,0);
 g.lineCap=g.lineJoin='round';
 let seed=7123+(game?.skin||0);
 const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 function sky(a,b,c){
  g.fillStyle=grad(0,0,w,h,a,b,c);g.fillRect(0,0,w,h);
  for(let i=0;i<w*h/720;i++){
   const x=rnd()*w,y=rnd()*h;
   if(i%19)disk(x,y,rnd()*1.1+.15,i%3?'#f6efff90':'#dcdfff44');
   else glint(x,y,rnd()*5+2,'#ffffffcd');
  }
 }
 function streaks(color,angle,n){
  for(let i=0;i<n;i++){
   const x=rnd()*w*1.3,y=rnd()*h,r=rnd()*1.5;
   local(x,y,angle,r+.4,()=>path('M-98 0 0 -.65 0 .65Z',grad(-98,0,0,0,color+'00',color+'85')));
  }
 }
 function orbit(x,y,r,tint,shadow){
  local(x,y,-.35,r/60,()=>{
   glow(0,0,109,tint+'55');
   disk(0,0,60,grad(-18,-57,22,39,tint,shadow,'#211a54'),tint+'bb',1.2);
   g.save();g.beginPath();g.arc(0,0,59,0,TAU);g.clip();
   for(let i=-5;i<6;i++)oval(0,i*12-20,82,18,null,i%2?'#f2faff21':'#160e3725',5);
   g.restore();
   for(const [k,l] of [[1,5],[1.13,1.2]])local(0,0,0,k,()=>path('M-60 -7C-201 6 0 46 100 14Q142 -1 60 -7',null,tint+'ce',l));
  });
 }
 function courier(x,y,k,skin,angle=0,face=1){rabbit(0,x,y,k,face,angle,0,false,skin)}
 if(game){
  const c=game.color;
  sky('#0e1832','#2c2a5d','#101831');glow(202,97,204,c+'6a');
  streaks(c,-.42,25);
  for(const r of [63,68,90,111])oval(180,92,r*1.98,r*.43,null,c+'58',1,-.27);
  // 目标物与角色分层，窄屏裁切后仍保留角色。
  orbit(302,30,22,c,'#514591');
  const marker=(x,y,r,angle=0)=>local(x,y,angle,r/12,()=>{
   glow(0,0,26,c+'60');disk(0,0,17,'#10192cba',c+'94',.7);g.translate(-12,-12);
   path(game.icon,null,c,1.6);
  });
  if(game.href==='#party/6'||game.href==='#party/3'){
   const nodes=[[20,113],[75,47],[118,76],[196,59],[249,98],[326,68]];
   g.setLineDash([4,6]);path('M'+nodes.join('L'),null,c,1.8);g.setLineDash([]);
   for(const [x,y] of nodes)star(x,y,10,'gold',.3);
  }else if(game.href==='#party/7'){
   for(const x of [45,275,327]){
    rr(x-22,105,44,70,5,'#282952',c+'72',1.5);rr(x-27,97,54,17,5,'#252d62',c,1.2);
    for(let j=0;j<3;j++)rr(x-16+j*12,125,6,12,3,c+'bd');
    marker(x,86,15);
   }
  }else if(game.href==='#party/8'){
   for(const y of [40,70,113])path('M5 '+y+'l104 -21',null,grad(0,0,109,0,c+'00',c),2.6);
   local(266,75,-.23,1,()=>{
    glow(0,0,53,'#ffca628c');rr(-26,-17,52,34,5,'#ffa94e','#fff0b3',2);
    path('M-24 -15 0 4 24 -15','#fff3b1','#cd6053',2);disk(0,3,6,'#ea5d5d','#ffde81',2);
   });
   glint(294,94,8,'white');
  }else{
   marker(80,87,19,-.18);star(254,67,14,'gold',.24);star(283,105,9,'big',.31);
  }
  glint(113,115,11,'#fff');courier(180,94,.59,game.skin,-.15);
 }else if(hero){
  sky('#0c1940','#3055a4','#442f82');
  glow(353,202,334,'#02cdffae');glow(45,299,264,'#a641ff85');
  streaks('#beeeff',-.53,70);
  orbit(101,139,53,'#ffbe97','#c56097');
  // 蓝色跃迁环，内外两道断续刻度。
  local(282,224,-.64,1,()=>{
   for(const [x,y,a,l] of [[231,144,'55',1],[215,137,'9a',2],[203,128,'38',12],[201,128,'c2',2],[184,116,'53',1]])oval(0,0,x,y,null,'#abfaff'+a,l);
   for(let i=0;i<84;i++){
    const angle=TAU*i/84,dx=Math.cos(angle),dy=Math.sin(angle),len=i%7?4:12;
    path(`M${209*dx} ${132*dy}l${dx*len} ${dy*len}`,null,'#deffffa3',1.4);
   }
  });
  glow(274,237,172,'#95deffac');
  for(const [x,y,r] of [[412,105,20],[148,266,13],[344,380,15],[87,232,8],[218,77,8]]){
   glow(x,y,r*2.5,'#bdffffb2');glint(x,y,r,'white');
  }
  // 远方行星地平线和逆光山脊。
  const edge='M-12 498Q196 315 520 258';
  path(edge,null,'#5deeff2e',32);path(edge,null,'#91ffff50',13);
  path(edge+'V550H-12Z',grad(245,319,302,466,'#b4fcff','#4b8ccc','#241d68','#111631'),'#edffff',4);
  path('M-20 505 86 421 112 426 172 387 191 389 228 355 256 376 322 337 337 346 410 298 446 307 498 255 521 292V548H-20Z','#27316da3');
  path('M-5 410 39 370 47 380 98 342 161 412 277 388 398 335 424 349 477 300 510 303V547H-5Z','#161d49be');
  for(const [x,y,r] of [[43,287,14],[453,206,20],[135,219,7],[411,282,9],[213,103,6],[65,356,25]])local(x,y,x*.12,r/22,()=>{
   path('M-23 4 -19 -14 1 -23 22 -11 19 11 5 21 -10 15Z',grad(-7,-24,10,18,'#b4b5fc','#383374','#191847'),'#b1e5ff66',1.2);
   path('M-19 -14 1 -23 22 -11 0 -9 -16 3Z','#c7e3ff70');
  });
  for(const [offset,width,col] of [[-13,5,'#ffe1aa'],[0,18,'#5bfeff'],[25,5,'#ffffff']]){
   path(`M-20 ${offset+437}L248 ${offset+257}`,null,grad(0,399,208,272,col+'00',col+'c0'),width);
  }
  courier(281,214,1.17,0,.16);
  star(394,157,22,'gold',.26);star(175,180,11,'big',-.22);
 }else if(section==='versus'||section==='duel'){
  sky('#14254c','#5f305f','#55162d');
  path('M0 0H216L124 255H0Z',grad(0,90,166,144,'#132c62','#1c65bd','#58e7ff'));
  glow(238,110,181,'#ff473aef');streaks('#c7e7ff',-.4,47);
  path('M222 -2 171 88 193 86 133 197 179 99 155 103 209 -2Z','#ffe3ac');
  courier(117,113,.61,3,.16);courier(245,112,.61,2,-.13,-1);
  glow(180,112,43,'#ffac50ab');glint(180,112,17,'#fffbd1');
 }else if(section==='squad'||section==='party'){
  sky('#27235d','#7645ba','#491e78');glow(160,103,140,'#dc88ffb3');
  for(let i=0;i<8;i++)oval(185,301,147+i*31,155+i*12,null,'#ebcaff2b',1,-.2);
  streaks('#ffdbff',-.8,32);
  courier(108,114,.44,1,-.24,-1);courier(251,111,.46,5,.25);courier(179,108,.63,4,-.1);
  star(309,61,10,'gold');glint(137,54,9,'white');
 }else if(section==='casual'){
  sky('#0b3748','#167e83','#14807b');glow(187,80,116,'#a9fdae80');
  for(let i=0;i<3;i++)path(`M-15 ${134+i*17}Q78 ${49+i*12} 169 ${129+i*6}T380 ${63+i*18}V263H-15Z`,['#78f0bd33','#1da18f77','#085a6390'][i]);
  for(const [x,y,r,color] of [[81,139,16,'#ffd59b'],[268,113,20,'#ffc4e5'],[304,137,13,'#c2f9d3'],[117,98,10,'#d8fff7']]){
   path(`M${x} ${y}q-8 12 0 45`,null,'#89f4a9',3);
   for(let i=0;i<6;i++)local(x,y,i*pi/3,1,()=>oval(0,-r*.65,r*.5,r*.65,color));
   disk(x,y,r*.5,'#ffc854');
  }
  glint(245,48,10,'#f2ffc4');courier(182,103,.60,6,-.14);
 }else{
  sky('#361d4b','#924159','#ea7038');glow(257,86,170,'#ffc455ce');
  streaks('#ffe196',-.33,47);
  orbit(306,41,36,'#ffd894','#ec7152');
  for(const [x,y,r] of [[108,80,14],[71,122,8],[246,107,24],[282,85,8]])star(x,y,r,'gold',.23);
  courier(176,103,.60,7,-.17);
 }
 g=null;
}
