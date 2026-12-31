// 抢修甲板：两层、六舱。门开着可通行，也会把失压和火势传入相邻舱。
// 行走和操作均由房主固定步算，快照里只有小量挂在本局的状态。
const arkRescue=(()=>{
 const ports=[[0,1],[1,2],[3,4],[4,5],[0,3],[1,4],[2,5]];
 const names=['舷窗','配电','引擎','零件架','水泵','冷却井'];
 const room=(x,y)=>Math.max(0,Math.min(2,Math.floor((x-75)/350)))+(y>=334?3:0);
 const pos=j=>[250+j%3*350,j<3?221:447];
 const door=j=>{const [a,b]=ports[j],p=pos(a),q=pos(b);return [(p[0]+q[0])/2,(p[1]+q[1])/2]};
 const limit=n=>Math.max(0,Math.min(n,100));
 function start(n,d,seed){
  return {d,air:100,gridLock:0,pressure:[86,100,100,100,100,100],fire:[0,0,0,0,0,17+d*5],
   time:[136,112,98][d],max:[136,112,98][d],leak:1,cool:0,fuse:0,power:d===0?3:1,
   engine:0,charge:0,clock:0,alarm:0,sealed:0,stock:3,load:0,orders:[],
   crew:Array.from({length:n},(_,i)=>({x:565+68*(i%2),y:200+218*(i>>1),tool:0,part:0,lock:0,points:0,flash:0})),
   next:seed%2?3:1,wave:0};
 }
 function nearestDoor(p){let best=-1,r=85;for(let j=0;j<ports.length;j++){
  const [x,y]=door(j),d=Math.hypot(x-p.x,y-p.y);if(d<r){r=d;best=j}
 }return best}
 function move(r,p,dx,dy,dt){
  const v=dt*(p.part?202:266)/Math.max(1,Math.hypot(dx,dy));
  for(const axis of [0,1]){
   const x=Math.max(96,Math.min(1104,p.x+(!axis?dx*v:0))),y=Math.max(128,Math.min(540,p.y+(axis?dy*v:0)));
   const from=room(p.x,p.y),to=room(x,y);
   if(from!==to){const j=ports.findIndex(pair=>pair.includes(from)&&pair.includes(to));if(j<0||(r.sealed>>j&1))continue;
    const [u,w]=door(j);if(Math.hypot(u-x,w-y)>61)continue;
   }p.x=x;p.y=y;
  }
 }
 function act(r,i,op){
  const p=r.crew[i];if(!p||p.lock>0||r.done)return false;
  const a=room(p.x,p.y),j=nearestDoor(p);let success=false;
  if(op==='guard'){
   if(j<0)return false;
   // 每舱至少保留一条可重新打开的通路，永远能在门的两侧解锁。
   r.sealed^=1<<j;success=true;
  }else if(op==='q'){
   const mate=r.crew.find(q=>q!==p&&!q.part&&room(q.x,q.y)===a&&Math.hypot(q.x-p.x,q.y-p.y)<145);
   if(mate&&p.part){mate.part=1;p.part=0;mate.flash=.6;success=true}
   else if(r.fire[a]>0&&r.cool>=5){r.fire[a]=Math.max(0,r.fire[a]-55);r.cool-=5;success=true}
  }else if(op==='dash'){
   const [u,v]=pos(a);if(Math.hypot(p.x-u,p.y-v)>115)return false;
   if(a===3&&!p.part&&r.stock){p.part=1;r.stock--;success=true}
   else if(a===1&&r.d>0&&!r.gridLock){r.power=r.power===1?2:1;r.gridLock=.48;success=true}
   else if(a===4&&(r.power&1)&&r.cool<36&&r.fire[4]<80){r.cool=Math.min(36,r.cool+12);success=true}
   else if(a===0&&p.part&&r.leak){r.leak=0;p.part=0;success=true}
   else if(a===5&&r.cool>=5&&(!r.fuse||r.fire[5]>0)){r.fire[5]=Math.max(0,r.fire[5]-65);r.cool-=5;r.fuse=1;success=true}
   else if(a===2){
    if(p.part&&r.engine<2){r.engine++;p.part=0;success=true}
    else if(!r.load&&r.engine===2&&r.fuse&&(r.power&2)&&r.fire[2]<45&&(!r.leak||(r.sealed&17)===17)){r.load=1;success=true}
   }
  }
  if(success){if(op!=='guard'&&!(op==='dash'&&a===1&&!r.load))p.points+=5;p.lock=.38;p.flash=.38;p.deny=0}return success;
 }
 function tick(r,dt){
  if(r.done)return;r.time-=dt;r.clock+=dt;r.gridLock=Math.max(0,r.gridLock-dt);
  for(const p of r.crew){p.lock=Math.max(0,p.lock-dt);p.flash=Math.max(0,p.flash-dt)}
  const d=r.d,pressure=r.pressure.slice(),fire=r.fire.slice();
  if(r.leak)pressure[0]-=dt*(6+d*2);
  for(const [j,[a,b]] of ports.entries())if(!(r.sealed>>j&1)){
   const delta=(r.pressure[a]-r.pressure[b])*dt*.59;pressure[a]-=delta;pressure[b]+=delta;
   if(r.fire[a]>48&&r.pressure[b]>30)fire[b]+=dt*(.76+.38*d);
   if(r.fire[b]>48&&r.pressure[a]>30)fire[a]+=dt*(.76+.38*d);
  }
  for(let j=0;j<6;j++){
   if(fire[j]>0)fire[j]+=dt*(pressure[j]<17?-6:.7+.3*d);
   if(!r.leak)pressure[j]+=dt*2.3;
   r.fire[j]=limit(fire[j]);r.pressure[j]=limit(pressure[j]-dt*fire[j]*.009);
  }
  r.air=limit(r.air-dt*(.006*r.fire.reduce((a,b)=>a+b,0)+r.crew.reduce((a,p)=>a+(r.pressure[room(p.x,p.y)]<25?1.7:0),0)));
  if(r.d&&r.clock>33+25*r.wave&&r.wave<d){r.fire[r.next]=Math.max(32,r.fire[r.next]);r.next=4;r.wave++}
  const pumping=(r.power&1)&&r.fire[4]<50&&r.pressure[4]>21;
  if(pumping&&r.cool>0&&r.fire[5]>0){const v=Math.min(r.cool,dt);r.fire[5]=Math.max(0,r.fire[5]-v*4);r.cool-=v;if(!r.fire[5])r.fuse=1}
  // 压力爬升到黄区会跳闸；挑战档还会烧断冷却保险。恢复顺序由队员决定。
  if(r.load&&d&&!r.alarm&&r.charge>=45){
   r.alarm=1;r.power=1;r.gridLock=0;
   if(d===2){r.fire[5]=Math.max(r.fire[5],48);r.fuse=0}
  }
  if(r.load&&r.fuse&&(r.power&2)&&r.fire[2]<45&&r.fire[5]<36&&r.pressure[2]>16){
   const crew=r.crew.filter(p=>[1,2].includes(room(p.x,p.y))).length;
   r.charge+=dt*(9+3*crew);
  }
  if(!r.air||r.time<=0)r.done=-1;else if(r.charge>=100)r.done=1;
 }
 function goal(r,p){
  if(r.load){if(!r.fuse||r.fire[5]>=36)return !(r.power&1)?1:r.cool<5?4:5;return !(r.power&2)?1:2}
  if(p.part)return r.leak?0:2;
  if(r.leak&&(!r.sealed||r.engine===2)&&r.stock&&!r.crew.some(a=>a.part))return 3;
  if(!r.fuse)return !(r.power&1)?1:r.cool<5?4:5;
  if(r.engine<2)return r.stock?3:2;
  return !(r.power&2)?1:2;
 }
 function bot(r,i,dt){
  const p=r.crew[i],to=goal(r,p),a=room(p.x,p.y);
  // 沿开门的最短舱路转向。若全断，在隔断口主动解锁，不会永远顶墙。
  let step=to;
  if(a!==to){const q=[to],via={};for(const j of q){for(let k=0;k<ports.length;k++)if(!(r.sealed>>k&1)&&ports[k].includes(j)){
    const next=ports[k].find(n=>n!==j);if(!q.includes(next)){q.push(next);via[next]=j}
   }}step=via[a]??(a%3===to%3?a+(a<3?3:-3):a+Math.sign(to%3-a%3));}
  let [x,y]=pos(step);
  if(step!==a){const k=ports.findIndex(pair=>pair.includes(step)&&pair.includes(a));const [u,v]=door(k);
   if(Math.abs(x-u)<1&&Math.abs(p.x-u)>36||Math.abs(y-v)<1&&Math.abs(p.y-v)>36||r.sealed>>k&1){x=u;y=v}
   if(r.sealed>>k&1&&nearestDoor(p)===k)act(r,i,'guard');
  }
  const dx=x-p.x,dy=y-p.y;if(Math.hypot(dx,dy)>22)move(r,p,dx,dy,dt);else if(a===to&&(!r.load||to!==2))act(r,i,'dash');
 }
 return {start,tick,act,move,room,ports,names,pos,door,goal,bot,nearestDoor};
})();
