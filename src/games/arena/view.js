// All artwork is made from local canvas shapes. Cache the city; animate fighters, trails and lights.
const dockImages=[],ringInk=['#66f6ff','#ff7289'];
function buildDock(index){
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const target=g;g=canvas.getContext('2d');
 const night=index===1,light=night?'#64fddc':'#ff9173';let seed=151+index;
 const dice=()=>((seed=seed*16807%2147483647)/2147483647);
 try{
  g.fillStyle=grad(0,70,0,495,...(night?['#080e2e','#373780','#357597','#82eed9']:['#171038','#55225f','#d05171','#ffa568']));g.fillRect(0,0,W,H);
  glow(600,314,412,night?'#58c9e69a':'#ff6741a8');
  for(let j=0;j<155;j++){const x=dice()*W,y=87+dice()*238;disk(x,y,dice()*1.3,'#fffde98b');if(j%22===0)glint(x,y,5,'#ffeaaa')}
  if(night){
   for(let j=0;j<4;j++)local(j*232-370,-16+j*13,0,1,()=>path('M0 194Q300 358 680 66L664 0H0Z',grad(0,80,0,282,'#a1ffed00','#3fffe231','#58fdda70')));
   disk(600,240,97,'#f0ffff');disk(624,220,93,'#524e9c');disk(600,240,130,null,'#e7fff970',1);
  }else{
   g.save();g.beginPath();g.arc(600,272,122,0,TAU);g.clip();g.fillStyle=grad(0,145,0,392,'#fffaba','#ffbb66','#ff5971');
   g.fillRect(466,140,268,116);for(let y=257,j=0;y<403;y+=15,j++)g.fillRect(466,y,268,14-j*1.18);g.restore();
  }
  for(let j=0;j<12;j++){const y=181+dice()*164,x=dice()*W;path(`M${x} ${y}l-90 1 40 -4 70 -1 30 3 129 1Z`,'#ffc5e327')}
  for(let layer=0;layer<3;layer++){
   const col=(night?['#2e4678','#202856','#101833']:['#833d68','#422558','#21193d'])[layer];
   for(let x=-10;x<W;){const w=19+Math.floor(dice()*(28+layer*22)),y=396+layer*31-dice()*(90+Math.abs(x-600)*.22),sx=x+7;
    g.fillStyle=col;g.fillRect(x,y,w,550-y);g.fillRect(sx,y-9,w*.62,10);
    g.fillStyle='#0d103042';g.fillRect(x+w*.71,y,w*.29,550-y);
    if(dice()<.52){g.fillStyle=col;g.fillRect(sx+5,y-39,2,35);disk(sx+6,y-40,2,light)}
    const led=dice()<.44?'#68eaff':'#ffa7a8';
    for(let dy=y+9;dy<495;dy+=10)for(let dx=x+5;dx<x+w-6;dx+=9)if(dice()<.29){g.fillStyle=led+(layer===2?'87':'54');g.fillRect(dx,dy,5,2.4)}
    if(layer===2&&w>43){g.fillStyle=led+'8b';g.fillRect(x+w-7,y+4,2,85);g.fillRect(x+w-14,y+4,2,51)}
    x+=w+1;
   }
  }
  g.fillStyle=grad(0,290,0,522,'#12133600','#0c102bbd');g.fillRect(0,290,W,232);
  for(let j=0;j<2;j++){
   g.save();if(j){g.translate(W,0);g.scale(-1,1)}const c=ringInk[j];
   path('M0 57H388L366 98H202L65 228V487H0Z','#0c1023');path('M0 242L164 99H198L58 240V492H0Z','#242643');
   path('M7 248L176 97H320 M64 434V228L201 95',null,c+'b0',2);
   for(let i=0;i<7;i++)path(`M${32+i*18} ${179-i*15}l7 4 -12 11 -6 -6Z`,c+'8c');
   path('M60 225Q159 242 337 93 M60 249Q241 275 421 88',null,'#11152b',3);
   rr(68,247,43,148,3,'#090e22',c+'84',2);glow(90,325,73,c+'22');
   for(let n=0;n<4;n++){g.save();g.translate(90,271+31*n);if(j)g.scale(-1,1);text((j?'巅峰对决':'星港格斗')[n],0,0,21,c);g.restore()}
   g.restore();
  }
  for(let i=0;i<=W;i+=80){rr(i,466,6,53,1,'#0b1024');rr(i,466,6,6,0,'#ffb277')}
  rr(0,473,W,5,0,'#0c1025');rr(0,477,W,1,0,light+'99');
  g.fillStyle=grad(0,496,0,582,'#393154','#17152e','#0a1021');g.fillRect(0,496,W,96);
  for(let x=0;x<=W;x+=60)path(`M${x} 496L${x+(x-600)*.47} 580`,null,'#afa9ef38');
  for(let y of [500,509,523,546,574])rr(0,y,W,1,0,'#a6b6ff4c');
  rr(0,518,W,3,1,grad(0,0,W,0,'#50f0fb','#ffd7a5','#ff6f90'));
  for(let j=0;j<2;j++)for(let x=0;x<410;x+=32)path(`M${j?W-x:x} 546l${j?-20:20} 0 -8 11h${j?20:-20}Z`,ringInk[j]+'56');

  for(const [l,h,y] of docks[index].ledges){const base=y+57;
   path(`M${l} ${base}h${h-l}l-19 17h-${h-l-38}Z`,'#13152c','#cfc8ff91',1.2);
   rr(l,base,h-l,3,1,'#9efffe');rr(l+11,base+6,h-l-22,3,1,'#457699');
   for(let j=0;j<5;j++)rr(l+20+j*9,base+6,4,3,1,'#ffe58b');
  }
 }finally{g=target}
 return canvas;
}
function ringFighter(p,i,t,preview=-1){
 const k=preview<0?look(i):preview,[name,c,m,d]=looks[k],edge=ringInk[i],dark='#0b1023',a=p.swing,face=a?a.face:p.face,hit=p.stun>0;
 const run=p.ground&&!a&&!hit&&!p.guard&&Math.abs(p.vx)>30,phase=run?Math.sin(t*20):0,air=!p.ground;
 const action=a?moves[a.kind]:null,z=a?clamp((a.time-action.wind+.058)/.17,0,1):0,slash=a&&a.time>=action.wind-.04&&a.time<action.wind+action.span+.09;
 const swing=a?Math.sin(Math.PI*clamp(a.time/action.base,0,1)):0,lean=hit?-.32:p.burst?.59:p.guard?.12:a?.kind==='heavy'&&z===0?-.21:swing*.29+(run?.18:.03);
 const fallen=p.hp<=0;
 const shadowY=preview>=0?193:p.y<=337&&docks[s.field.arena].ledges.some(([l,h])=>p.x>=l&&p.x<=h)?392:520;
 oval(p.x,shadowY,58,9,'#030619a3');oval(p.x,shadowY,44,4,edge+'70');
 if(p.burst||p.wind)for(let n=0;n<5;n++)rr(p.x-(p.dx>0?1:0)*(110+12*n),p.y-30+n*14,110+n*12,3,1,c+'72');
 if(p.land)oval(p.x,p.y+57,66-p.land*240,7,null,edge,2);
 local(p.x,p.y+(fallen?38:0),fallen?face*-1.44:0,1,()=>{
  g.scale(face,1);g.translate(0,p.guard?8:run?Math.abs(phase)*-5:Math.sin(t*4)*2);
  const limb=(x,y,v,w,b,color)=>{path(`M${x} ${y}L${v} ${w}`,null,dark,b+5);path(`M${x} ${y}L${v} ${w}`,null,color,b);path(`M${x} ${y-3}L${v} ${w-3}`,null,'#dae3ff35',2)};
  // Two articulated boots, with a separate running and airborne stance.
  for(const j of [-1,1]){
   const x=j*(air?26:p.guard?28:34)+phase*j*21,y=(air?(j===1?19:44):p.guard?41:49)-Math.max(0,phase*j)*15;
   limb(j*9,8,x*.48+11,y*.49,16,j<0?'#252641':d);limb(x*.48+11,y*.49,x,y-3,14,j<0?d:m);
   local(x,y,air?.24*j:0,1,()=>{path('M-9 -10H8L19 0V6H-11Z','#131830',dark,3);path('M-10 4H18V7H-10Z',c);path('M-9 -8H6L12 -3H-9Z',m)});
  }
  g.rotate(lean);
  // Three split scarf ribbons follow momentum, not the facing of the camera.
  for(let n=0;n<2;n++){
   const x=-80-12*n-(run?30:0)-(p.burst?55:0),y=-24+Math.sin(t*10+n)*7+n*13;
   path(`M-9 -34Q-43 ${y-14} ${x} ${y}l15 3 -9 7Q-43 ${y-2} -8 -20Z`,n?m:c,dark,1.8);
  }
  const back=p.guard?32:24;
  limb(4,-20,back,-7,14,d);limb(back,-7,back+10,-27,15,m);disk(back+10,-28,10,c,dark,3);
  path('M-20 -24L-6 -36H14L24 -19L13 7L-9 14L-24 0Z','#171b36',dark,4);
  path('M-20 -19L15 -28L22 -14L-9 -2L-20 -5Z',grad(-25,-20,10,2,c,m,d));path('M-9 -13L10 -20L4 -8L-7 -4Z','#f6fcff');
  rr(-17,4,34,9,2,'#070e21',m,2);rr(0,6,8,5,1,c);
  local(2,-48,hit?-.25:-lean*.68,1,()=>{
   const ear=k%4;
   for(let j=0;j<2;j++)local(-10+j*18,-12,-.51+j*.41-(run?.3:0),1,()=>{
    const h=35+ear*4+j*4;path(`M-8 0L-9 -${h-12}L-4 -${h}L5 -${h-5}L9 -3Z`,j?m:d,dark,3);path(`M-3 -6L-5 -${h-12}L1 -${h-7}L4 -8Z`,j?'#edf8ff':c);
   });
   // Visor, cheek panels and the skin-specific crest.
   path('M-29 1L-26 -13L-14 -23L9 -24L25 -13L30 4L15 20L-12 19Z',grad(-19,-22,5,22,c,m,d),dark,3.4);
   path('M-19 -8L-6 -14L26 -10L31 -3L26 11L-3 13L-17 6Z','#080f25','#445273',2);
   path('M-6 -5L9 0L19 -1L28 -5L23 3L14 7L3 5Z',p.spark?'#fff':c);path('M0 -4L11 1L23 -2',null,'#fff',2.5);
   path('M-23 -13L-11 -22L11 -22L0 -17Z','#fff9');
   disk(-21,1,10,dark,m,2);local(-21,1,0,.54,()=>{g.translate(-12,-12);path(powers[k][4],null,c,2.8)});
   path('M-11 12L12 16L22 10L16 18L-4 20Z',c);
   if(k===7||k===2||k===4)path('M-10 -17L1 -37L6 -23L17 -31L13 -17Z',k===7?'#ffde65':c,dark,2);
  });
  path('M-23 -34L0 -27L21 -29L16 -19L-13 -19Z',c,dark,2);
  const handX=p.guard?28:a?-21+z*66:6,handY=p.guard?-37:a?-19-swing*15:0;
  limb(-15,-19,-23+z*23,-2,15,d);limb(-23+z*23,-2,handX,handY,17,m);disk(handX,handY,10,dark,c,3);
  const angle=p.guard?-1.26:a?((a.kind==='cut'?.91:-1.96)+(a.kind==='cut'?-2.28:2.55)*z):.46;
  local(handX,handY,angle,1,()=>{
   path('M-19 0H27',null,dark,9);path('M-14 0H23',null,c,3);path('M12 -12L20 0L12 12',null,'#efeaff',4);
   const len=a?96:75;path(`M19 -5H${len}l16 5 -34 7H19Z`,c,dark,2);path(`M20 -2H${len+5}L27 3Z`,'#fff');
  });
 });
 if(p.guard||p.parry){const col=p.parry||p.guard>.535?'#ffed8b':edge;disk(p.x,p.y-8,71,col+'19',col,3);local(p.x,p.y-8,t*.9,1,()=>path('M-61 -35L0 -70L61 -35V35L0 70L-61 35Z',null,col+'c4',2))}
 if(a)local(p.x,p.y,0,1,()=>{
  g.scale(a.face,1);const superMove=a.kind==='nova',energy=superMove?'#ffdb68':a.kind==='heavy'?'#ff8c55':edge;
  if(a.time<action.wind&&(superMove||a.kind==='heavy')){
   const reach=action.reach;rr(0,48,reach,5,0,energy+'66');rr(0,48,reach*a.time/action.wind,5,0,energy);glow(24,-21,70,energy+'88');glint(24,-21,23,energy);
  }
  if(slash){
   const u=clamp((a.time-action.wind+.04)/(action.span+.13),0,1);g.globalAlpha=.83*Math.sin(Math.PI*u)**.48;
   if(superMove){path('M22 -14L669 -53L717 -7L686 36L19 12Z',grad(22,0,700,0,'#fff','#ffda4c','#ff6230b0'));path('M22 0H690',null,'#fff',12);for(let j=0;j<10;j++)glint(46+j*65,Math.sin(j*8+t*30)*29,13,'#fff')}
   else local(4,-8,(a.kind==='cut'?1:-1)*(.62-u*1.3),action.reach/145,()=>{
    path('M0 -95Q138 -127 149 0Q154 96 23 91Q119 66 108 -11Q107 -61 0 -95Z',energy+'d6');
    path('M29 -99Q161 -99 146 19Q135 68 73 82Q191 5 89 -75Z','#fff');
    path('M16 -102Q183 -105 152 38M129 -30Q157 66 4 70',null,'#fffa',2.4);
   });
  }
 });
 if(p.spark){const x=p.x+12*p.face;glow(x,p.y-17,78,'#fff29e9e');local(x,p.y-17,t*3,1,()=>{glint(0,0,48,'#fff');glint(0,0,34,'#ffdb68')})}
 if(!fallen&&preview<0&&!p.spark){const y=Math.max(106,p.y-132),label=hit?'硬直':!vectorGame&&namedDuel?shortName(names[i]):i===me?'你':online?'室友':'AI';
  const w=Math.max(48,Array.from(label).length*14+14),x=clamp(p.x,w/2+2,W-w/2-2);
  rr(x-w/2,y-11,w,22,5,'#090f23ed',edge,1.3);text(label,x,y,14,edge);path(`M${p.x-5} ${y+15}h10l-5 5Z`,edge)}
}
// 横向加宽时把地面下方的提示移到上方，人物与平台等比放大。
// 画板最高为 2:1，原场地 y=90..536 始终位于血条与技能区之间。
const ringTop=90;
function ringZoom(){return vectorGame?1:clamp(stageAspect,1,1.1)}
function ringFieldY(y){return ringTop+(y-ringTop)/ringZoom()}
function ringHUD(){
 const r=s.field,blink=1+Math.sin(cinema*6),p=s.p[me];
 rr(0,0,W,ringTop,0,'#090d1e');rr(0,581,W,79,0,'#080e1e');
 for(let i=0;i<2;i++){
  const q=s.p[i],c=ringInk[i],al=i?'right':'left',X=x=>i?W-x:x;
  const name=!vectorGame&&namedDuel?shortName(names[i],i===me?6:8)+(i===me&&names[i]!=='你'?' · 你':''):looks[look(i)][0]+'   /   '+(me===i?'你':online?'室友':aiNames[difficulty]+' AI');
  text(name,X(27),22,19,c,al);text(`${q.hp} HP`,X(504),22,19,'#ffffff',i?'left':'right',900);
  g.save();if(i){g.translate(W,0);g.scale(-1,1)}
  for(let k=0;k<s.need;k++)local(210+k*23,22,Math.PI*.25,1,()=>rr(-6,-6,12,12,1,k<s.wins[i]?'#ffde69':'#39354d',k<s.wins[i]?'#fff3a9':'#746f89'));
  g.transform(1,0,-.27,1,15,0);
  rr(23,39,483,23,2,'#363148','#f5fbff62',1);
  const hp=s.ot?1:HP;
  if(q.trail>0)rr(26,42,477*q.trail/hp,17,1,'#fff6bd');
  if(q.hp>0)rr(26,42,477*q.hp/hp,17,1,grad(26,42,503,42,i?'#e03375':'#267acf',c));
  for(let k=1;k<12;k++)rr(26+477*k/12,42,1,17,0,'#0b123b61');
  rr(32,69,320,7,1,'#2d3146');if(q.meter>0)rr(32,69,3.2*q.meter,7,1,q.meter===100?'#ffdc63':c);
  g.restore();text(q.meter===100?'终结就绪':'能量  '+q.meter+'%',X(369),74,13,q.meter===100?'#ffde7f':'#c4d5ff',al);
  if(q.chain>=2&&s.mode==='fight'){
   text(q.chain+' HIT',X(133),153,35,'#110e2a',al,900);text(q.chain+' HIT',X(131),150,35,'#ffed9d',al,900);
  }
 }
 text(`R${s.round}   /   先 ${s.need} 胜`,600,17,14,'#c8cbe3');text(String(Math.ceil(s.t)).padStart(2,'0'),600,52,43,s.t<10?'#ffad65':'#fff');
 const wide=ringZoom()>1.025;
 if(!wide){rr(499,82,202,28,7,'#10152df5','#ffffff4a');text(s.ot?'决胜一击 · 抢占中线':docks[r.arena].name+'    /    星港擂台',600,96,14,s.ot?'#ffde7b':'#d6ddff')}
 const touch=!vectorGame&&touchDuel;
 const hint=touch?(s.mode==='break'?'局间可点选表情':s.ot?'先命中者胜 · 时间到离中线近者胜':p.meter===100?'能量已满 · 点终结技释放':'拖动移动 · 按住连斩 · 点破防对付格挡'):
  s.mode==='break'?'局间可按 1–6 发送表情':s.ot?'先命中者胜 · 时间到离中线近者胜':r.clock<5?'A / D 移动　·　按住 J 或空格三连斩　·　S 下穿平台':p.meter===100?'能量已满 · 对准敌人按 O 释放终结技':'A / D 移动　·　J 长按连斩　·　K 破防　·　L 精准格挡可反击';
 // 二段跳经过提示区时，优先显示角色和头顶昵称。
 if(!wide||!s.p.some(q=>q.y<267&&Math.abs(q.x-W/2)<355)){
  const hintY=wide?ringTop+15:560;
  rr(316,hintY-15,568,29,5,'#0c0f24ee');text(hint,600,hintY,touch?20:16,p.meter===100?'#ffe082':'#edeaff');
 }
 for(let j=0;j<7;j++){
  const [cmd,k,label]=ringPad[j],x=8+j*W/7,w=W/7-14,cd=cmd==='dash'?p.cd:cmd==='block'?p.sd:cmd==='power'?p.qd:0;
  const back=cmd==='power'&&look(me)===5&&p.zone,locked=cmd==='power'&&s.ot,charge=cmd==='nova',c=charge?'#ffcf5a':cmd==='power'?looks[look(me)][1]:ringInk[me];
  const actual=back?'回溯':cmd==='power'?powerOf(me)[0]:label;
  const enabled=(!cd||back)&&!locked&&(!charge||p.meter===100),tint=enabled?c:'#9197b4';
  const status=locked?'禁用':charge?p.meter===100?'爆发！':p.meter+'%':cd&&!back?cd.toFixed(1)+'s':['跳跃','按住','重击','反击','穿身','专属','爆发'][j];
  rr(x,590,w,60,7,enabled?c+(charge?'35':'12'):'#171d32',tint+(charge&&enabled?'ff':'65'),1.4);
  if(touch){
   text(actual,x+w/2,608,24,enabled?'#fff':'#b5b7c8');text(status,x+w/2,635,18,tint);
  }else{
   rr(x+10,602,41,35,5,enabled?tint:'#374057');text(k,x+30,620,20,enabled?'#081324':'#bec8e5');
   text(actual,x+61,609,17,enabled?'#fff':'#b5b7c8','left');text(status,x+62,633,14,tint,'left');
  }
  if(charge&&enabled)glint(x+w-13,600,6+3*blink,'#fff');
 }
 if(r.ko>0||s.mode==='break'||s.mode==='count'){
  const br=s.mode==='break',ko=r.ko>0,idx=br?s.winner:r.winner;
  const banner=br||ko?(!vectorGame&&namedDuel?shortName(names[idx],9):idx===me?'你':online?'室友':'AI')+' 拿下本局':s.ot?'决胜一击':r.clock>.01?'即将继续':'第 '+s.round+' 局　/　'+docks[r.arena].name;
  const c=ko||br?ringInk[idx]:'#fff0ae';
  rr(0,110,W,430,0,'#060b233e');
  path('M424 193L814 193L779 341H389Z','#0b0f23ed',c+'a8',2);
  path('M424 193H575M779 341H625',null,c,5);
  text(banner,600,233,23,c);text(ko?(s.p[1-idx].hp===0?'K.O.':'TIME'):br?s.wins.join(' : '):Math.max(1,Math.ceil(s.count)),600,294,58,'#fff','center',900);
 }
}
function drawRing(dt){
 const r=s.field,t=r.clock;g.lineJoin=g.lineCap='round';
 g.save();g.beginPath();g.rect(0,85,W,499);g.clip();
 const zoom=ringZoom();g.translate(0,ringTop*(1-zoom));g.scale(1,zoom);
 if(flash>0){flash-=dt;if(!stillStamps)g.translate(rand(-3,3),rand(-3,3))}
 g.drawImage(dockImages[r.arena]??=buildDock(r.arena),0,0);
 for(let i=0;i<36;i++){const x=(i*331+t*(12+i%6*7))%1240-20,y=143+(i*167)%337+Math.sin(i+t)*7;glint(x,y,1.2+1.4*Math.sin(t*2+i),'#ffefb688')}
 if(s.ot){rr(0,99,r.margin-36,423,0,'#ff435947');rr(W-r.margin+36,99,r.margin,423,0,'#ff435947');rr(598,104,4,422,1,'#ffe57589')}
 drawPowers(t);
 for(const i of [1-me,me])ringFighter(s.p[i],i,t);
 for(let k=particles.length-1;k>=0;k--){const p=particles[k];p.life-=dt;if(p.life<=0){particles.splice(k,1);continue}
  p.x+=p.vx*dt;p.y+=p.vy*dt;g.save();g.globalAlpha=Math.min(1,p.life*4);
  if(p.txt){g.shadowColor='#0e0a1e';g.shadowBlur=6;text(p.txt,clamp(p.x,78,1122),Math.max(137,p.y-83),23,p.color)}
  else glint(p.x,p.y,p.size*1.35,p.color);g.restore();
 }
 stampWaves();g.restore();ringHUD();
}
