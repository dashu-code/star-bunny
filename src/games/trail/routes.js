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
 // 绕行走两格支线，不能借用别的门或已经画出的航线；狭窄处改成原位等一拍。
 function build(level){
  const [a,b,list]=charts[level],used=new Set([...a,...b]);
  const switches=list.map((cell,j)=>{
   const owner=a.includes(cell)?0:1,lane=owner?b:a,k=lane.indexOf(cell),end=lane[k+1],exit=end-cell;
   const turn=[1,10,-1,-10].indexOf(exit),pair=level>=6&&j%3===0&&j+1<list.length?j+1:-1;
   const step=Math.abs(exit)===1?10:1;
   const via=[step,-step].map(d=>[cell+d,end+d]).find(pair=>pair.every(n=>n>=0&&n<=46&&n%10<7&&!used.has(n)));
   if(via)for(const n of via)used.add(n);
   return {cell,owner,turn,pair,end,via:via||[cell]};
  });
  return {a,b,level,switches,lag:[0,1,2,3,4].find(n=>!collision(a,b,n)),initial:((1<<list.length)-1)^(1<<(level%list.length))};
 }
 const maps=charts.map((_,i)=>build(i));
 function spin(m,x,j){
  const k=m.switches[j];if(!k)return x;
  return x^(1<<j)^(k.pair>=0?1<<k.pair:0);
 }
 function tracks(m,mask){
  return [m.a,m.b].map((line,side)=>{
   const out=[];
   for(const cell of line){
    out.push(cell);const j=m.switches.findIndex(q=>q.cell===cell&&q.owner===side);
    if(j>=0&&(mask>>j&1))out.push(...m.switches[j].via);
   }
   return out;
  });
 }
 const gap=(a,b,lag)=>b.length+lag-a.length;
 // 互锁只从较小编号指向较大编号；按编号消元，恰好得到最短旋转序列。
 function plan(m,x,d,target,delay){
  const actions=[];
  for(let j=0;j<m.switches.length;j++)if((x^target)>>j&1){actions.push(j);x=spin(m,x,j)}
  for(let k=d;k!==delay;k=(k+1)%4)actions.push(m.switches.length);
  return actions;
 }
 // 公共状态只取决于题板。按实际轨迹、碰撞和成本枚举同预算的签，不把标准答案放进房间快照。
 const library=new Map();
 function catalogue(m){
  if(library.has(m.level))return library.get(m.level);
  const n=m.switches.length,all=[],groups=new Map();
  for(let mask=0;mask<1<<n;mask++){
   const [a,b]=tracks(m,mask);
   for(let lag=0;lag<4;lag++){
    if(collision(a,b,lag))continue;
    const cost=plan(m,m.initial,0,mask,lag).length;
    const pick={mask,lag,gap:gap(a,b,lag),cost};all.push(pick);
    if(!mask||cost<Math.max(2,n-2)||!m.switches.some((q,j)=>q.via.length===2&&(mask>>j&1)))continue;
    if(!groups.has(cost))groups.set(cost,[]);groups.get(cost).push(pick);
   }
  }
  const [cost,pool]=[...groups].sort((a,b)=>b[1].length-a[1].length||a[0]-b[0])[0];
  const data={all,cost,pool};library.set(m.level,data);return data;
 }
 // 有人持有绝对航标，其他人持有联动相位或两船签收时间差。共同解出后再校验实飞。
 function conforms(p,clue){
  if(clue.kind==='gap')return p.gap===clue.value;
  const bit=p.mask>>clue.j&1;
  return (clue.link<0?bit:bit^(p.mask>>clue.link&1))===clue.value;
 }
 function deal(m,seed,seats){
  const {pool,all,cost}=catalogue(m),n=m.switches.length;
  const target=pool[(Math.floor(seed/4)+m.level*7)%pool.length],clues=[];
  for(let j=0;j<n;j++){
   const link=m.level<4||!j||m.level<8&&j%2===0?-1:j-1;
   clues.push({kind:'gate',j,link,value:(target.mask>>j&1)^(link<0?0:target.mask>>link&1)});
  }
  clues.push({kind:'gap',j:n,value:target.gap});
  // 标准及挑战留出自由岔口：满足其它签的备选航线必须真实存在，且最短解的预算不变。
  if(m.level>=4)for(let j=n-1;j>0;j--){
   // 不能把某个席位唯一的航标变成「自选」。
   if(j<seats&&j+seats>n)continue;
   const rest=clues.filter(c=>c.j!==j),other=all.filter(p=>rest.every(c=>conforms(p,c)));
   if(other.length<2||other.some(p=>!p.mask||p.cost<cost))continue;
   clues[j]={kind:'free',j};break;
  }
  return clues;
 }
 const memo=new Map();
 function hints(r,i){
  // 公共签号决定纸条；这是同屏分工，而不是对客户端保密的通信协议。
  const id=r.seed+':'+r.level+':'+r.crew.length;
  if(!memo.has(id)){if(memo.size>=12)memo.clear();memo.set(id,deal(maps[r.level],r.seed,r.crew.length))}
  return memo.get(id).filter(c=>c.j%r.crew.length===i||r.mark[c.j]===c.j%r.crew.length+1);
 }
 const privateClues=(r,i)=>r.signals.filter(c=>c.j%r.crew.length===i);
 const valid=(p,clues)=>clues.every(c=>c.kind==='free'||conforms(p,c));
 function trial(m,mask,delay,clues,preview=false){
  const [a,b]=tracks(m,mask),jam=collision(a,b,delay);
  if(jam)return {...jam,why:'航道相撞'};
  // 预演只展示飞行、实际到达时间及碰撞，不能当作逐位探测私有航标的判题器。
  if(preview)return null;
  const actual={mask,gap:gap(a,b,delay)};
  if(!valid(actual,clues))return {t:Math.max(a.length,b.length+delay)-1,cell:b.at(-1),why:'航标未对齐'};
  return null;
 }
 function solve(m,mask,lag,clues){
  let best;
  for(const p of catalogue(m).all)if(valid(p,clues)){
   const path=plan(m,mask,lag,p.mask,p.lag);
   if(!best||path.length<best.length)best=path;
  }
  return best;
 }
 function board(r){
  const m=maps[r.level],count=m.switches.length;
  r.mask=m.initial;r.lag=0;r.mark=[];r.log=[];r.sim=null;r.bad=null;r.ready=[];
  r.signals=deal(m,r.seed,r.crew.length);r.steps=catalogue(m).cost+[4,2,0][r.d];r.budget=r.steps;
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
  if(op==='mark'){if(j%r.crew.length!==i)return false;r.mark[j]=r.mark[j]===i+1?0:i+1;return true}
  if(op==='undo'){
   const prev=r.log.pop();if(!prev)return false;
   [r.mask,r.lag]=prev;r.steps++;r.ready=[];r.bad=null;return true;
  }
  if(op==='spin'){
   if(!r.steps)return false;r.log.push([r.mask,r.lag]);r.mask=spin(m,r.mask,j);
   if(j===n)r.lag=(r.lag+1)%4;r.steps--;r.bad=null;r.ready=[];return true;
  }
  if(op==='preview'||op==='go'){
   if(op==='go'){
    if(!r.ready.includes(i))r.ready.push(i);
    if(r.ready.length<r.crew.length)return true;
   }
   const demo=op==='preview';r.sim={demo,t:0,stop:trial(m,r.mask,r.lag,r.signals,demo)};r.bad=null;return true;
  }
  return false;
 }
 function tick(r,dt){
  if(r.done)return;r.time-=dt;r.botTime=Math.max(0,r.botTime-dt);
  for(const p of r.crew)if(p.cool>0)p.cool=Math.max(0,p.cool-dt);
  if(r.time<=0){r.done=-1;return}
  if(!r.sim)return;
  const s=r.sim,m=maps[r.level];s.t+=dt*(s.demo?4.6:3.1);
  if(s.end==null){const [a,b]=tracks(m,r.mask);s.end=(s.stop?.t??Math.max(a.length,b.length+r.lag))+.58}
  if(s.t<s.end)return;
  r.bad=s.stop;r.sim=null;r.ready=[];
  if(s.demo)return;
  if(s.stop){if(!--r.life)r.done=-1;return}
  for(const p of r.crew)p.points+=100+5*r.steps;
  if(++r.success===3){r.done=1;return}
  r.level=r.d*4+(r.level+1)%4;board(r);
 }
 function bot(r,i,human=true){
  if(r.done||r.sim)return;
  // 掉线席公开自己的条件；真人能继续看懂跨席关系。全员电脑则允许代办和撤错。
  if(human)for(const c of privateClues(r,i))r.mark[c.j]=i+1;
  if(r.botTime||r.ready.includes(i)||r.crew[i].cool>0)return;
  r.crew[i].cool=.2;
  const moves=solve(maps[r.level],r.mask,r.lag,r.signals);
  if(!moves.length||human&&r.ready.length)return act(r,i,'go');
  if(moves.length>r.steps){if(!human)act(r,i,'undo');return}
  const first=moves.find(j=>!human||j%r.crew.length===i);if(first===undefined)return;
  r.crew[i].cursor=first;act(r,i,'spin');r.botTime=.84;
 }
 return {start,act,tick,bot,maps,solve,trial,spin,collision,at,tracks,gap,plan,privateClues,hints,catalogue};
})();
