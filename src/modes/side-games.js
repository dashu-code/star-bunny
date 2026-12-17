// Extra rules use the shared simulation clock. Only the authority advances them.
const tileCenter=j=>({x:96+(j%7)*168,y:171+Math.floor(j/7)*166});
const tileAt=p=>clamp(Math.floor((p.x-12)/168),0,6)+7*clamp(Math.floor((p.y-88)/166),0,2);
function initSideGame(m){
 const r=s.field;
 if(m===5)Object.assign(r,{tiles:Array(21).fill(-1),tick:2,hot:10,counts:[0,0]});
 if(m===6)Object.assign(r,{ball:{x:600,y:340,vx:0,vy:0},serve:0,goals:[0,0],owner:-1,hold:0,free:0,shooter:-1,aim:340});
 if(m===7)Object.assign(r,{king:-1,lock:0,held:0,ticks:0});
}
function inkTick(dt,r){
 const [a,b]=s.p.map(p=>p.stun?-1:tileAt(p));
 if(a!==b){if(a>=0)r.tiles[a]=0;if(b>=0)r.tiles[b]=1}
 r.counts=[0,0];for(const owner of r.tiles)if(owner!==-1)r.counts[owner]++;
 r.tick-=dt;if(r.tick>1e-6)return;
 for(let i=0;i<2;i++)if(r.counts[i])scoreObjective(i,r.counts[i]*3+(r.tiles[r.hot]===i?9:0),'领地');
 r.tick+=2;r.hot=(r.hot+1+Math.floor(Math.random()*20))%21;
}
function kickoff(r,i){
 r.goals[i]++;scoreObjective(i,50,'进球');r.serve=1.1;r.owner=r.shooter=-1;r.hold=r.free=0;
 label(`${i+1}P 进球！  ${r.goals.join(' : ')}`,1.1);
 Object.assign(r.ball,{x:600,y:340,vx:0,vy:0});
 s.p.forEach((p,j)=>Object.assign(p,{x:j?936:264,y:340,vx:0,vy:0,stun:0,immune:0,burst:0,guard:0,cd:0,sd:0,wind:0,slow:0,gold:0,zone:null,pulse:null}));
}
const withBall=i=>s.rule===6&&!s.ot&&s.field.owner===i;
function shotAim(i){const c=controls[i];return 340+clamp(c.y,-1,1)*80}
function carryBall(r,i){
 const b=r.ball,p=s.p[i];r.aim=shotAim(i);
 b.x=clamp(p.x+(i?-43:43),45,1155);b.y=p.y;b.vx=b.vy=0;
}
function shoot(r,i,power,word){
 const b=r.ball,goal=i?43:1157,dy=shotAim(i)-b.y,dx=goal-b.x,L=Math.hypot(dx,dy)||1;
 b.vx=power*dx/L;b.vy=power*dy/L;r.owner=-1;r.shooter=i;r.free=.32;r.hold=0;
 event('rush',b,word,team[i]);
}
function ballTick(dt,r){
 if(r.serve>0){r.serve=Math.max(0,r.serve-dt);return}
 const b=r.ball;r.free=Math.max(0,r.free-dt);
 if(r.owner>=0){
  const i=r.owner,p=s.p[i],opp=s.p[1-i];r.hold+=dt;
  if(p.stun){r.owner=-1;r.free=.38;r.shooter=i}
  else{
   carryBall(r,i);
   if(p.shoot){p.shoot=false;shoot(r,i,1200,'射门！');return}
   if(!opp.stun&&!p.guard&&!p.gold&&r.hold>.32&&(dxy(p,opp)<62||dxy(b,opp)<49)){
    r.owner=1-i;r.hold=0;carryBall(r,r.owner);event('pick',opp,'抢断',team[r.owner]);
   }
   return;
  }
 }
 b.x+=dt*b.vx;b.y+=dt*b.vy;b.vx*=Math.exp(-dt*.51);b.vy*=Math.exp(-dt*.51);
 if(b.y<=119||b.y>=561){b.y=clamp(b.y,119,561);b.vy*=-.76}
 if(b.x<=43||b.x>=1157){
  if(Math.abs(b.y-340)<=108){kickoff(r,+(b.x<600));return}
  b.x=clamp(b.x,43,1157);b.vx=(b.x<600?1:-1)*Math.max(165,Math.abs(b.vx)*.76);
 }
 const speed=Math.hypot(b.vx,b.vy),d=s.p.map((p,i)=>p.stun||r.free&&r.shooter===i?Infinity:dxy(p,b));
 const i=d[0]===d[1]?+(Math.random()<.5):+(d[1]<d[0]),p=s.p[i];
 if(d[i]<=(p.guard?79:p.burst?70:speed>530?42:68)){
  if(p.guard||p.burst){shoot(r,i,p.guard?925:1160,p.guard?'解围':'强射');return}
  r.owner=i;r.hold=0;carryBall(r,i);event('pick',p,'',team[i]);return;
 }
 if(speed<100){if(b.x<100||b.x>1100)b.vx=b.x<600?160:-160;if(b.y<169||b.y>511)b.vy=b.y<340?130:-130}
}
function crownTick(dt,r){
 function crown(i){r.king=i;r.lock=1.25;r.held=r.ticks=0;event('pick',s.p[i],'夺冠！','#ffda54')}
 if(r.king<0){
  const [a,b]=s.p.map(p=>p.stun?Infinity:dxy(p,centerPoint));
  if(Math.min(a,b)<48)crown(a===b?+(Math.random()<.5):+(a>b));return;
 }
 r.lock=Math.max(0,r.lock-dt);const i=r.king,king=s.p[i],other=s.p[1-i];
 if(!r.lock&&!king.guard&&!king.gold&&!other.stun&&dxy(king,other)<=62){crown(1-i);return}
 r.held+=dt;if(r.held+1e-6>=(r.ticks+1)*.5){r.ticks++;scoreObjective(i,r.ticks%8?5:30,'守冠')}
}
function tickSideGame(dt){if(s.rule===5)inkTick(dt,s.field);else if(s.rule===6)ballTick(dt,s.field);else crownTick(dt,s.field)}
function sideBot(level,p,other,d){
 const r=s.field;let aim,attack=false,travel=true;
 if(s.rule===5){
  let best=Infinity;
  for(let j=0;j<21;j++){
   const z=tileCenter(j);let cost=dxy(p,z)+rand(0,[142,62,23][level]);
   if(r.tiles[j]===1)cost+=1500;else if(r.tiles[j]===0)cost-=[15,80,122][level];
   if(j===r.hot)cost-=[90,210,275][level];
   if(cost<best){best=cost;aim=z}
  }
  attack=level>0&&d<110;travel=level>0;
 }else if(s.rule===6){
  const b=r.ball;travel=false;
  if(r.owner===1){
   const lane=other.y<340?1:-1;
   aim={x:100,y:clamp(p.y+lane*95,170,510)};
   if(r.hold>[1.3,.85,.55][level]||r.hold>.35&&d<115&&level){controls[1].dash=true;aim={x:p.x,y:p.y+lane*80}}
  }else if(r.owner===0){aim={x:b.x+30,y:b.y};attack=level>0&&d<186}
  else{const t=[.025,.065,.1][level];aim={x:clamp(b.x+b.vx*t,42,1158),y:clamp(b.y+b.vy*t,120,558)}}
 }else if(r.king===1){
  const options=[{x:125,y:150},{x:1070,y:150},{x:125,y:533},{x:1070,y:533},{x:600,y:150},{x:600,y:530}];
  let best=-Infinity;
  for(const z of options){
   const len=dxy(p,z);if(len<85)continue;
   const u=Math.min(.9,200/len),next={x:p.x+(z.x-p.x)*u,y:p.y+(z.y-p.y)*u};
   const weight=dxy(other,next)+dxy(z,other)*.085;
   if(weight>best){best=weight;aim=z}
  }
  travel=d<315;
 }else if(r.king===0){aim={x:other.x+other.vx*level*.065,y:other.y+other.vy*level*.065};attack=!r.lock}
 else aim=centerPoint;
 return {aim,attack,travel};
}
function sideStatus(){
 const r=s.field;
 if(s.rule===5)return `${r.counts[me]} 格 · ${r.tick.toFixed(1)}s`;
 if(s.rule===6)return r.serve?'准备开球':r.owner===me?'带球中 · 空格射门':r.owner>=0?'靠近抢断 · E 解围':`${me?'←':'→'} 攻向${me?'左':'右'}门`;
 if(r.king<0)return '争夺王冠';
 return r.king===me?'守冠 '+r.held.toFixed(1)+'s':r.lock?'保护 '+r.lock.toFixed(1)+'s':'靠近夺冠';
}
function drawSideGame(t){
 const r=s.field;
 g.save();g.beginPath();g.rect(0,84,W,508);g.clip();
 if(s.rule===5){
  r.tiles.forEach((owner,j)=>{
   const {x,y}=tileCenter(j),c=owner<0?'#adc8ff':team[owner],hot=j===r.hot;
   rr(x-80,y-78,160,156,13,owner<0?'#8690b512':c+'36',hot?'#ffe376':c+(owner<0?'35':'af'),hot?4:1.7);
   if(owner>=0){path(`M${x-70} ${y-50}v-18h18M${x+70} ${y+50}v18h-18`,null,c,3);text((owner+1)+'P',x,y+54,13,c)}
   if(hot){glow(x,y,76,'#ffdc4d42');local(x,y,Math.PI/4,1,()=>rr(-19,-19,38,38,6,'#261e23','#ffe76e',2));text('+9',x,y,17,'#ffd752')}
  });
 }else if(s.rule===6){
  rr(43,118,1114,444,12,'#37899e0e','#c3edff58',2);disk(600,340,92,null,'#e0faff59',2);lineTo({x:600,y:118},{x:600,y:562},'#e0faff59');
  for(let i=0;i<2;i++){
   const c=team[i];g.save();if(i){g.translate(W,0);g.scale(-1,1)}
   rr(34,183,144,314,36,c+'0d',c+'60',2);rr(5,232,38,216,6,c+'55',c,3);
   for(let j=0;j<7;j++)path(`M6 ${237+30*j}l36 22`,null,c+'b0',1.4);
   for(const y of [232,448])disk(43,y,8,'#f9ffff',c,3);g.restore();
   plate(i?1085:115,161,i===me?'防守':'进攻',c);
  }
 }else if(r.king<0){glow(600,340,100,'#ffcb4650');disk(600,340,54+4*Math.cos(t*3),null,'#ffe87599',2);plate(600,411,'争夺王冠','#ffd866')}
 else{
  const p=s.p[r.king];disk(p.x,p.y,42,'#ffcd4519','#ffdf72',1.8);
  if(r.lock){g.beginPath();g.arc(p.x,p.y,50,-Math.PI/2,-Math.PI/2+TAU*r.lock/1.25);g.strokeStyle='#ffe273';g.lineWidth=5;g.stroke()}
  guideArrow(1-r.king,p);
 }
 g.restore();
}
function drawSideToken(t){
 if(s.rule===6){
  const b=s.field.ball,owner=s.field.owner;
  if(owner>=0){
   const z={x:owner?43:1157,y:s.field.aim},c=team[owner];
   if(owner===me){lineTo(b,z,c+'bd',true);disk(z.x,z.y,17,'#11182cc9',c,2.4);disk(z.x,z.y,6,c);plate(b.x,b.y>450?b.y-71:b.y+71,'空格射门 · ↑↓ 选角',c,166)}
   disk(b.x,b.y,29,null,c,3);
  }
  local(b.x,b.y,(b.x+b.y)/31,1,()=>{
   glow(0,0,49,'#fff3b69e');disk(0,0,22,'#fff8d8','#101523',3);
   path('M0 -10L10 -3L6 8H-6L-10 -3Z','#101628');for(let j=0;j<5;j++)local(0,0,j*TAU/5,1,()=>path('M0 -10V-16L-6 -20H6L0 -16','#202939','#202939',1.4));
  });
 }else if(s.rule===7){
  const holder=s.field.king,p=holder<0?centerPoint:s.p[holder];
  local(holder<0?p.x:clamp(p.x+39,30,1170),p.y+(holder<0?0: -18)+Math.sin(t*5)*3,0,holder<0?1.24:.75,()=>{
   glow(0,0,44,'#ffb32789');path('M-25 -14L-11 -4L0 -24L11 -4L25 -14L20 13H-20Z','#ffbe33','#231636',3);path('M-19 6H19M-17 12H17',null,'#fff096',4);disk(0,-4,5,'#ff5479','#fff',1.8);glint(19,-16,8,'white');
  });
 }
}
