// Vector staging art is drawn once. Only live couriers, objectives and effects animate.
// 当前房间可有人观战或接替旧座，战斗中的名字要与开局时的玩家 ID 一致。
function partyName(i,fallback=(i+1)+'P'){
 if(!friendRoom)return fallback;
 const p=s.phase==='lobby'?null:pilot(i);
 const id=p?p.id:s.roster[i];
 if(id){
  const name=friendRoom.nickname?.(i,id);
  if(name)return p&&isBot(p)&&s.phase!=='end'?name+' · AI':name;
  if(p&&s.phase==='end')return '已离开';
  if(!p)return i?'队友':'房主';
 }
 return p||inLine(i)?'AI '+(i+1):'等待加入';
}
function partyTag(i,limit=6){return shortName(partyName(i),limit)}
function line(x,y,X,Y,c,w=2){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function label(str,x,y,c='#fff',bg='#0a142aff',size=16){const w=(str.length+1.45)*size;rr(x-w/2,y-size*.91,w,size*1.82,7,bg,c+'44');text(str,x,y,size,c)}
function ring(o,r,c,t){disk(o.x,o.y,r,c+'11',c+'98',2);g.save();g.setLineDash([15,12]);g.lineDashOffset=-t*21;disk(o.x,o.y,r-6,null,c+'84',2);g.restore()}
function gem(x,y,t,scale=1){local(x,y,t,scale,()=>{glow(0,0,49,'#ffc34280');path('M0 -22L18 -4 7 18 -7 18 -18 -4Z',grad(0,-22,0,20,'#fffbcb','#ffbe43','#ff711e'),'#fff6c6',2);path('M0 -19L5 -4 0 13 -6 -4Z','#ffffef');path('M-15 -4H15M0 -18L-6 -4L-4 11',null,'#fff9',2)})}
function sentinel(x,y,t,k=1){local(x,y,0,k,()=>{
 glow(0,0,133,'#ff4b7d85');
 for(let j=0;j<6;j++)local(0,0,t*.68+j*pi/3,1,()=>{path('M-28 -54L0 -81 28 -54 14 -41H-14Z',grad(0,-82,0,-44,'#ff91a6','#761952','#1e1631'),'#ff729a',2);path('M-8 -59L0 -72 8 -59Z','#fff1e3')});
 disk(0,0,51,grad(-24,-47,10,52,'#5f3569','#241835','#100f1f'),pink,3);disk(0,0,39,null,'#d694fc77',2);
 path('M-46 -17L-17 -7 0 1 30 -13 46 -17 30 16H-30Z','#161120','#965380',3);
 path('M-37 -10L-7 5 -24 10ZM37 -10L7 5 24 10Z','#fff1b7',pink,2);glow(0,8,27,'#ff3b75cb');
 path('M-14 24H14L0 34Z',pink);
 })}
function ship(x,y,t,k=1,c=mint){local(x,y,0,k,()=>{
 glow(0,0,82,c+'64');for(const y of [-21,21]){rr(-36,y-8,72,16,5,'#1b304d',c,2);rr(-32,y-3,64,6,3,c)}
 local(0,0,pi/4,1,()=>rr(-26,-26,52,52,10,grad(-22,0,22,22,'#e1edff','#515b8a','#223366'),c,2));disk(0,0,23,'#102339',c,3);gem(0,0,Math.sin(t)*.2,.73);
 })}
function core(x,y,t,k=1){local(x,y,.14*Math.sin(t*6),k,()=>{
 glow(0,0,65,'#ff405fad');disk(0,0,29,grad(-20,-22,12,22,'#ffbd7c','#ff4a58','#83163d'),'#ffe0ae',3);
 path('M3 -23L-16 1H-4L-8 22 17 -6H5L12 -23Z','#fffcbe');disk(0,0,35+3*Math.sin(t*9),null,'#ffb383',2);
 })}
function paint(canvas,fn){const old=g;try{g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);g.lineCap=g.lineJoin='round';fn()}finally{g=old}}
function cover(el,k){paint(el,()=>{
 const c=accents[k];g.scale(2,2);rr(0,0,376,136,0,grad(0,0,376,116,'#10182b',c+'28'));glow(233,64,166,c+'46');
 for(let j=0;j<35;j++){const x=j*61%423,y=j*j*113%147;line(x,y,x+28*(j%4),y-9*(j%4),c+'30',1+j%2);if(j%6===0)glint(x,y,6,c)}
 for(let j=0;j<3;j++)oval(277,62,104+j*45,68+j*14,null,c+'28',1.5,-.41);
 if(k>=3)mellowCover(k);else if(k===0){sentinel(281,63,.42,.79);line(119,101,220,74,mint,4);rabbit(0,96,94,.41,1,.21,1,true,6);rabbit(0,156,54,.29,1,.15,1,true,4);gem(213,32,-.2,.55)}
 if(k===1){for(let y of [45,91])line(0,y,376,y,'#bce6ff44',3);ship(205,70,2,1.24,cyan);rabbit(0,108,81,.51,1,.34,1,true,3);rabbit(0,306,72,.51,-1,-.34,1,true,2)}
 if(k===2){core(208,66,1,1.42);rabbit(0,124,85,.51,1,.18,1,true,7);rabbit(0,301,74,.48,1,.34,1,true,5);for(let j=0;j<5;j++)glint(112+j*39,18+j*19%81,8,'#fff1be')}
})}
function drawMap(){
 const c=accents[s.mode];
 rr(0,0,W,H,0,'#080f20');rr(0,83,1200,502,18,grad(0,83,0,585,'#0c1730','#121e38','#0b162e'));
 glow(187,335,390,c+'1c');glow(1022,334,399,(s.mode===0?violet:pink)+'1d');
 for(let x=0;x<=1200;x+=50)line(x,84,x,585,'#b5d5ff0d',1);
 for(let y=84;y<586;y+=50)line(0,y,W,y,'#b5d5ff0d',1);
 for(let j=0;j<78;j++)disk(j*149%1197,98+((j+19)*357%467),j%3?.78:1.9,'#daeeff49');
 for(let r of [143,154,286])disk(600,334,r,null,'#b9deff10',1.5);
 rr(6,86,1188,496,21,null,grad(0,0,1200,0,c+'80','#687d9a60',pink+'7a'),2);
}
const maps=[];
function mapArt(){if(!maps[s.mode]){const m=maps[s.mode]=document.createElement('canvas');m.width=W;m.height=H;paint(m,drawMap)}g.drawImage(maps[s.mode],0,0)}
function meter(x,y,w,h,percent,c){rr(x,y,w,h,h*.5,'#b7c4ff29');if(percent>0)rr(x,y,w*clamp(percent,0,1),h,h*.5,c)}
function track(fn,c){g.save();g.beginPath();for(let i=0;i<=100;i++){const a=fn(i/100);g.lineTo(a.x,a.y)}g.strokeStyle='#060e1d';g.lineWidth=26;g.stroke();g.strokeStyle=c+'4a';g.lineWidth=20;g.stroke();g.setLineDash([12,18]);g.lineWidth=3;g.strokeStyle=c;g.stroke();g.restore()}
function objectives(t){
 if(s.mode===0){
  if(s.stage===1){track(route,mint);label('终点',1075,297,mint)}
  if(s.ark){ring(s.ark,s.stage?126:86,mint,t);ship(s.ark.x,s.ark.y,t,1);label(s.stage?'护送 '+Math.floor(s.progress*100)+'%':'交付 '+s.done+'/'+s.goal,s.ark.x,s.ark.y+53,mint)}
  if(s.boss){const b=s.boss;ring(b,337,'#8da2fc',t);sentinel(b.x,b.y,t,.82);if(b.hit)disk(b.x,b.y,42,'#fffffe52');meter(b.x-53,b.y-75,106,7,b.hp/b.max,pink);
   for(const p of s.p)if(p.beam){line(p.x,p.y,b.x,b.y,inks[p.i]+'59',10);line(p.x,p.y,b.x,b.y,'#f3feff',3)}
  }
  for(const o of s.ground){disk(o.x,o.y,o.r,'#ff477630','#ff577f',2);disk(o.x,o.y,o.r*(1-clamp(o.t/1.2,0,1)),'#ff425747',pink,1.5);text('!',o.x,o.y,34,'#ffbbbc')}
  for(const b of s.bolts){glow(b.x,b.y,25,'#ff687fb3');disk(b.x,b.y,9,'#ff426e','#ffd3b8',3)}
 }else if(s.mode===1){
  const o=s.cart,c=s.push>0?cyan:s.push<0?pink:amber;
  for(let j=0;j<2;j++){
   const x=j?1096:104,col=j?cyan:pink;
   rr(x-35,201,70,266,20,col+'15',col+'ad',2);for(let y=220;y<470;y+=32)line(x-17,y,x+17,y,col+'99',3);
   label(j?'蓝队终点':'红队终点',x,171,col);
  }
  track(v=>({x:104+v*992,y:334-92*Math.sin((v*2-1)*pi)}),'#b2caed');
  line(600,112,600,551,'#e0efff6b',2);ring(o,126,c,t);ship(o.x,o.y,t,1.05,c);
  label(s.push?(s.push>0?'推进 → ':'← 推进 ')+Math.abs(s.push):'僵持',o.x,o.y+55,c);
  if(s.boost)label((s.boostSide?'蓝队':'红队')+'加力 '+Math.ceil(s.boost)+'s',600,114,s.boostSide?cyan:pink);
 }else{
  const a=pilot(s.hot);ring(a,54,pink,t);glow(a.x,a.y,98,'#ff604c66');
  text('0'+(s.stage+1)+' / 06',600,322,85,'#ddecff12');text('过 载 派 对',600,390,26,'#ddecff2b');
 }
 for(const a of s.drops)gem(a.x,a.y+Math.sin(t*4+a.x)*4,Math.sin(t*3)*.22,.9);
}
function courierArt(p,t){
 const {i,x,y}=p,c=side(i),self=i===me&&!isBot(p),hot=i===s.hot;
 if(p.zone){ring(p.zone,p.skin===1?158:32,violet,t);if(p.skin===5)label('Q',p.zone.x,p.zone.y,violet)}
 if(p.down){ring(p,86,amber,t);disk(x,y,28,'#11223dcb',amber,2);text('+',x,y,36,amber);meter(x-35,y+36,70,6,p.revive/1.2,mint);label(partyTag(i,5)+' · '+Math.ceil(p.down)+'s',clamp(x,99,W-99),y-45,amber);return}
 if(p.burst||p.wind){line(x,y,x-p.dx*129,y-p.dy*129,c+'44',32);line(x,y,x-p.dx*111,y-p.dy*111,c+'88',7)}
 glow(x,y,59,c+'79');oval(x,y+22,28,8,'#0b112395',c,2);
 if(safe(p)||p.slow)disk(x,y,43,(p.gold?amber:p.slow?violet:cyan)+'2d',p.gold?amber:p.slow?violet:cyan,3);
 if(self){disk(x,y,33,null,'#ffffffad',1.9);path(`M${x-7} ${y+38}l7 -7 7 7Z`,'#fff')}
 g.save();if(p.inv)g.globalAlpha=.75+Math.sin(t*30)*.2;rabbit(i,x,y,.297,p.face,p.stun?Math.sin(t*37)*.55:p.burst?p.face*.48:0,t,true,p.skin);g.restore();
 if(p.carry)gem(x+29,y-19,.2,.73);
 if(hot){core(x+(x>1125?-35:35),y-19,t,.61);if(s.lock)disk(x,y,48,null,amber,3)}
 const top=y>159?y-52:y+57;
 label(partyTag(i)+(self?' 你':!friendRoom&&isBot(p)?' AI':''),clamp(x,friendRoom?72:47,W-(friendRoom?72:47)),top,self?'#081329':c,self?c:'#0a132a',14);
}
function scoreHud(){
 const mid=s.mode===0?`${s.stage+1}/3  ${mission[s.stage]}`:s.mode===1?'轨道拉锯':`过载  ${s.stage+1}/6`;
 text(mid,600,24,18,'#bed1e7');text(s.ot?'加时 '+Math.max(0,Math.ceil(12-s.overtime)):s.time<10?s.time.toFixed(1):Math.ceil(s.time)+' s',600,55,29,s.time<5?pink:'#fff');
 const order=s.mode===1?s.p.slice().sort((a,b)=>blue(b.i)-blue(a.i)):s.p;
 if(!s.mode&&order.length===1)text(s.hard?'挑战 · 无备用舱':'单人 · 备用舱 × '+s.spares,912,42,22,amber);
 for(const [j,p] of order.entries()){
  const x=(order.length===2?[252,722]:[15,252,722,959])[j],c=side(p.i),id=p.i;
  rr(x,9,226,65,11,c+'10',id===me?c:c+'47',id===me?2:1);
  rabbit(id,x+30,45,.21,1,-.09,0,true,p.skin);
  text(friendRoom?partyTag(id,s.mode===1?8:5):`${id+1}P · `+(isBot(p)?'AI':id===me?'你':looks[p.skin][0]),x+58,30,18,c,'left');
  if(!s.mode){for(let k=0;k<4;k++)rr(x+58+k*37,48,32,9,3,k<p.hp?c:'#d1ddff2a');if(p.down)text('倒地',x+210,30,16,pink,'right')}
  else{text(s.mode===1?`${blue(id)?'蓝 →':'红 ←'}  推车 ${p.score}s`:id===s.hot?'持核 · 快传！':'过载 '+p.burn+' 次',x+58,55,15,id===s.hot?pink:'#bdc9e8','left');if(s.mode===2)text(p.score,x+209,32,25,amber,'right')}
 }
 const p=pilot(me),mine=p&&!isBot(p);
 const task=!s.mode?['拾取晶体 → 送回中央','留在绿圈内护送方舟','进入大圈自动射击 · 靠近队友增伤'][s.stage]:s.mode===1?(blue(me)?'蓝队 → 往右推车':'红队 ← 往左推车'):me===s.hot?'你持核！碰到别人转移':'躲开 '+partyTag(s.hot,10)+' · 捡晶体加分';
 text(mine?(p.down?'等待队友救援':task):'观战中 · 下一场加入',24,622,20,mine&&me===s.hot?pink:'#eef5ff','left');
 if(!s.mode&&s.boss){meter(410,620,139,8,s.boss.hp/s.boss.max,pink);text('守卫 '+Math.ceil(100*s.boss.hp/s.boss.max)+'%',480,605,14,pink)}
 if(!s.mode&&!s.boss)text('红圈预警 · 注意闪避',454,622,16,amber);
 if(s.mode===1){text('蓝 '+Math.max(0,Math.round((s.cart.x-600)/4.96))+'%   :   '+Math.max(0,Math.round((600-s.cart.x)/4.96))+'% 红',446,622,17,amber)}
 if(mine){const labels=[['Space 冲刺',p.cd],['E 护盾',p.sd],['Q '+(p.skin===5&&p.zone?'立即返回':powers[p.skin][0]),p.skin===5&&p.zone?0:p.qd]];
  labels.forEach(([name,cd],j)=>{const x=589+j*200,c=cd?'#a3afcd':mint;rr(x,600,185,45,9,c+'12',c+'58');text(name,x+14,622,16,c,'left');text(cd?cd.toFixed(1):'可用',x+171,622,15,c,'right')})}
}
function roundOverlay(){
 const count=s.phase==='count',rest=s.phase==='rest';if(!count&&!rest&&!s.paused)return;
 let title=count?(!s.mode?`第 ${s.stage+1} 关 · `+mission[s.stage]:s.mode===1?'轨道拉锯 · 2 对 2':`第 ${s.stage+1} 轮 · ${partyTag(s.hot,9)} 持核`):!s.mode?mission[s.stage]+' · 完成':`${partyTag(s.hot,7)} 过载 · 其余人 +3 分`;
 let sub=!s.mode?['碰到晶体自动拾取，送回中央绿圈','至少一人在绿圈内，护送方舟穿越封锁','进入大圈自动开火，靠近队友伤害提高'][s.stage]:s.mode===1?'站进车圈 · 蓝队向右，红队向左':'带核碰人转移 · 躲过爆炸 +3，捡晶体 +1';
 if(rest)sub=!s.mode?'下一关 · '+mission[s.stage+1]+'　/　全队回满生命':'下一轮即将开始 · 按 1–6 发送表情';
 if(rift()){title=`第 ${s.stage+1} 站 · ${s.boss?riftBossName(s.fight.run):riftTaskName(s.fight.kind)}`;sub=riftTasks[s.fight.kind]}else if(voyage()){const f=s.fight;title=`第 ${s.stage+1} 站 · ${f.kind===6?world()[1]:assignments[f.kind][0]}`;sub=assignments[f.kind][2]+(hold()?" · 守住中央反应堆":" · 靠近自动射击")}if(mellow()){title=modeNames[s.mode]+' · 45 秒';sub=gentle[s.mode-3].hint}if(s.paused){title='比赛暂停';sub=host?'按 P 继续，或点击上方返回大厅':'等房主继续比赛'}
 rr(0,82,1200,504,0,'#060b1e66');rr(308,233,584,204,22,'#0a142afa',mint+'75',2);
 text(title,600,277,29,mint);text(s.paused?'II':Math.ceil(s.wait),600,338,54,amber);text(sub,600,401,21,'#eef6ff');
}
function draw(t){
 if(!active())return;g.lineJoin=g.lineCap='round';if(voyage()){drawVoyage(t);return}mapArt();if(mellow()){drawMellow(t);return}g.save();g.beginPath();g.rect(0,83,W,502);g.clip();objectives(t);
 for(const p of s.p)if(p.i!==me)courierArt(p,t);const a=pilot(me);if(a)courierArt(a,t);
 for(const o of s.fx){g.globalAlpha=clamp(o.life*3,0,1);if(o.r)disk(o.x,o.y,o.r*(1-o.life),null,o.color,3);if(o.msg)label(o.msg,clamp(o.x,65,1135),clamp(o.y-64+o.life*42,113,545),o.color)}
 g.restore();scoreHud();roundOverlay();
}
