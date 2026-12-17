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
const ballRules = {
 setup(r){Object.assign(r,{ball:{x:600,y:340,vx:0,vy:0},serve:0,goals:[0,0],owner:-1,hold:0,free:0,shooter:-1,aim:340});},
 tick:ballTick
};
