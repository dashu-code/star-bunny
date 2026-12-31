// 一位运算员读一部分航标，所有人编辑同一张图。每格用 y*10+x 表示；不允许跳格或反向穿门。
const trailRoutes=(()=>{
 const charts=[
  [[10,11,12,13,14,15,16],[43,33,23,13,3],[11,14,33]],
  [[40,30,20,21,22,23,13,3],[6,5,4,14,24,23,22,32,42],[30,21,14,32]],
  [[0,1,11,21,22,23,24,25,26],[45,35,34,33,23,13,12,2],[1,21,24,35,13]],
  [[20,21,11,12,13,14,24,34,44],[40,41,42,32,22,12,2,3,4,5],[21,14,34,32,3]],
  [[2,12,22,32,33,34,35,36],[10,11,12,13,14,24,34,44,45],[22,33,11,14,44]],
  [[46,36,26,25,15,14,13,12,11,10],[3,13,23,24,25,35,45,44,43,42],[26,15,11,23,35,43]],
  [[0,10,20,21,22,23,33,43,44,45],[42,32,22,12,13,14,15,25,35,36],[20,21,33,44,12,25]],
  [[30,31,32,22,12,2,3,4,14,15,16],[40,41,42,43,33,23,13,3,2,1],[31,12,14,42,23,13]],
  [[6,16,26,36,35,34,24,23,22,21,20],[40,41,31,21,11,12,13,14,24,34,44],[26,35,22,41,11,14]],
  [[10,11,12,13,23,33,34,35,25,15,5],[44,43,42,32,22,12,2,3,4,14,15,16],[11,23,35,43,32,4]],
  [[0,1,2,12,22,32,33,34,35,25,15,5,6],[20,21,22,23,13,14,15,16,26,36,46],[1,32,34,25,21,13,36]],
  [[4,14,24,34,33,32,31,21,11,12,13,3],[0,1,2,12,22,32,42,43,44,45,46],[14,34,31,11,13,22,44]]
 ];
 // 针对相交航道穷举两船起航相位，排除同格或换位相撞。交叉口沿各自颜色出站。
 const at=(path,t)=>t<0||t>=path.length?-1:path[t];
 function collision(a,b,delay){
  for(let t=0;t<a.length;t++){
   const j=t-delay;if(j<0||j>=b.length)continue;
   if(a[t]===b[j]||a[t]===b[j-1]&&a[t-1]===b[j])return {t,cell:a[t]};
  }
 }
 function build(level){
  const [a,b,list]=charts[level],good=[0,1,2,3,4].filter(n=>!collision(a,b,n));
  const lag=good[0],switches=list.map((cell,j)=>{
   const owner=a.includes(cell)?0:1,lane=owner?b:a,k=lane.indexOf(cell),exit=lane[k+1]-cell;
   const turn=[1,10,-1,-10].indexOf(exit);
   return {cell,owner,turn,pair:level>=6&&j%3===0&&j+1<list.length?j+1:-1};
  });
  return {a,b,lag,switches};
 }
 const maps=charts.map((_,i)=>build(i));
 function spin(m,x,j){
  const k=m.switches[j];if(!k)return x;
  return x^(1<<j)^(k.pair>=0?1<<k.pair:0);
 }
 function trial(m,mask,delay){
  const jam=collision(m.a,m.b,delay),bad=[];
  if(jam)bad.push({...jam,why:'相撞'});
  for(const [j,q] of m.switches.entries())if(mask>>j&1){
   const t=(q.owner?m.b:m.a).indexOf(q.cell)+(q.owner?delay:0);
   bad.push({t,cell:q.cell,why:'岔口逆行'});
  }
  if(delay!==m.lag)bad.push({t:Math.max(m.a.length,m.b.length+delay)-1,cell:m.b.at(-1),why:'错过落闸'});
  return bad.sort((x,y)=>x.t-y.t)[0]||null;
 }
 function solve(m,mask,delay){
  const queue=[[mask,delay,[]]],seen=new Set();
  for(const [x,d,actions] of queue){
   if(!trial(m,x,d))return actions;
   for(let j=0;j<=m.switches.length;j++){
    const y=spin(m,x,j),z=d^(j===m.switches.length?1:0),id=y*8+z;
    if(seen.has(id))continue;seen.add(id);queue.push([y,z,[...actions,j]]);
   }
  }
 }
 function board(r){
  const level=r.level,m=maps[level],count=m.switches.length;
  // 交错初始化；题号决定时序差异，种子决定部分空置的岔道。
  r.mask=(1<<count)-1;r.mask^=1<<((r.seed+level)%count);
  r.lag=m.lag^(level>=4?1:0);r.mark=[];r.log=[];r.sim=null;r.bad=null;r.ready=[];
  const best=solve(m,r.mask,r.lag);r.steps=best.length+[4,2,0][r.d];r.budget=r.steps;
  for(const [i,p] of r.crew.entries()){p.cursor=i%count;p.cool=0}
 }
 function start(n,d,seed){
  const level=d*4+seed%4,r={d,seed,level,stage:0,time:[150,156,184][d],life:[4,3,2][d],success:0,
   crew:Array.from({length:n},()=>({cursor:0,cool:0,points:0})),botTime:0};board(r);return r;
 }
 function act(r,i,op){
  const p=r.crew[i],m=maps[r.level],n=m.switches.length,j=p?.cursor;
  if(!p||r.done||r.sim&&!r.sim.demo)return false;
  if(r.sim){r.sim=null;return true}
  if(op==='left'||op==='right'){p.cursor=(j+(op==='left'?n:1))%(n+1);return true}
  if(op==='mark'){r.mark[j]=(r.mark[j]===i+1?0:i+1);return true}
  if(op==='undo'){
   const prev=r.log.pop();if(!prev)return false;
   [r.mask,r.lag]=prev;r.steps++;r.ready=[];r.bad=null;return true;
  }
  if(op==='spin'){
   if(!r.steps)return false;r.log.push([r.mask,r.lag]);r.mask=spin(m,r.mask,j);
   if(j===n)r.lag^=1;r.steps--;r.bad=null;r.ready=[];return true;
  }
  if(op==='preview'||op==='go'){
   if(op==='go'){
    if(!r.ready.includes(i))r.ready.push(i);
    if(r.ready.length<r.crew.length)return true;
   }
   r.sim={demo:op==='preview',t:0,stop:trial(m,r.mask,r.lag)};r.bad=null;return true;
  }
  return false;
 }
 function tick(r,dt){
  if(r.done)return;r.time-=dt;r.botTime=Math.max(0,r.botTime-dt);
  if(r.time<=0){r.done=-1;return}
  if(!r.sim)return;
  const s=r.sim,m=maps[r.level];s.t+=dt*(s.demo?4.6:3.1);
  if(s.t<(s.stop?.t??Math.max(m.a.length,m.b.length+r.lag))+.58)return;
  r.bad=s.stop;r.sim=null;r.ready=[];
  if(s.demo)return;
  if(s.stop){if(!--r.life)r.done=-1;return}
  for(const p of r.crew)p.points+=100+5*r.steps;
  if(++r.success===3){r.done=1;return}
  r.level=r.d*4+(r.level+1)%4;board(r);
 }
 function bot(r,i,human=true){
  if(r.done||r.sim)return;
  // 有真人时只处理自己负责的航标；若同伴已申请执行，电脑及时跟票。
  if(r.ready.length&&human)return act(r,i,'go');
  if(r.botTime)return;
  const moves=solve(maps[r.level],r.mask,r.lag);if(!moves.length)return act(r,i,'go');
  const first=moves.find(j=>!human||j%r.crew.length===i);if(first===undefined)return;
  if(moves.length>r.steps){if(!human)act(r,i,'undo');return}
  r.crew[i].cursor=first;act(r,i,'spin');r.botTime=.84;
 }
 return {start,act,tick,bot,maps,solve,trial,spin,collision,at};
})();
