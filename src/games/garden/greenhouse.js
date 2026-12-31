// 共享温室：回合锁由房主掌握。各自游标可同时移动，确认时重查轮次、整块、灌溉费。
const gardenHouse=(()=>{
 const shapes=[[[0,0],[1,0]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[2,0]],[[0,0],[1,0],[2,0],[1,1]]];
 const flowers=['星铃','朝露','月葵'],weather=['暖雨','旱风','蜜蜂'];
 function start(n,d,seed){
  const r={seed,d,time:[180,148,126][d],season:0,turn:0,left:4,serial:1,water:11,beds:Array(36).fill(null),
   crew:Array.from({length:n},(_,i)=>({x:1+i%2*2,y:1+(i>>1)*2,rot:0,crop:i%3,shape:(seed+i)%4,points:0,extra:0})),
   count:0,stars:0,target:[5,8,11][d],last:null,orders:[],auto:0,clock:0};
  next(r);return r;
 }
 function next(r){
  const k=r.season;r.left=4;r.sky=(r.seed+k)%3;r.forecast=(r.seed+k+1)%3;
  r.orders=[{kind:0,id:(r.seed+2*k)%3},{kind:1,id:(k+1)%3},{kind:2,id:0}];
  r.water=Math.min(20,r.water+(k?7-r.d:0)+(r.sky===0?4:0));
  if(r.sky===2)for(const o of r.beds)if(o)o.honey=true;
 }
 function land(p){const cells=shapes[p.shape].map(([x,y])=>{
  for(let i=0;i<p.rot;i++)[x,y]=[-y,x];return [x,y];
 });const x0=Math.min(...cells.map(a=>a[0])),y0=Math.min(...cells.map(a=>a[1]));return cells.map(([x,y])=>[p.x+x-x0,p.y+y-y0]);}
 const index=(x,y)=>x<0||y<0||x>=6||y>=6?-1:y*6+x;
 const around=j=>[index(j%6+1,j/6|0),index(j%6-1,j/6|0),index(j%6,(j/6|0)+1),index(j%6,(j/6|0)-1)].filter(k=>k>=0);
 function quote(r,p){
  const list=land(p).map(([x,y])=>index(x,y)),price=list.length+Number(r.sky===1)-Number(r.sky===0);
  const blocked=list.some(i=>i<0||r.beds[i]);return {list,price,blocked,ok:!blocked&&price<=r.water};
 }
 function pollinate(r){
  for(const [j,o] of r.beds.entries())if(o)for(const n of around(j)){
   const b=r.beds[n];if(b&&b.crop!==o.crop)o.honey=b.honey=true;
  }
 }
 function ready(r,order){
  const cells=r.beds.map((o,j)=>o?j:-1).filter(j=>j>=0),kind=order.kind;
  if(kind===0){const same=cells.filter(j=>r.beds[j].crop===order.id);return same.length>=3?same.slice(0,3):[]}
  if(kind===1){
   for(const j of cells)if(r.beds[j].crop===order.id&&r.beds[j].honey){const other=around(j).find(k=>r.beds[k]&&r.beds[k].crop!==order.id);if(other!=null)return [j,other]}
   return [];
  }
  const mixed=[0,1,2].map(k=>cells.find(j=>r.beds[j].crop===k));return mixed.every(Number.isInteger)?mixed:[];
 }
 function deliver(r,order){
  const cells=ready(r,order);if(!cells.length)return false;
  const bonus=+cells.some(j=>r.beds[j].born<r.season&&r.beds[j].honey);
  const score=1+Number(order.kind===2)+bonus;r.stars+=score;
  for(const j of cells){r.crew[r.beds[j].owner].points+=10*score;r.beds[j]=null}
  order.done=true;return true;
 }
 function finishTurn(r){
  r.irrigated=0;r.serial++;r.clock=0;r.auto=0;r.turn=(r.turn+1)%r.crew.length;
  if(!--r.left){
   for(const o of [...r.orders].reverse())if(!o.done)deliver(r,o);
   if(r.stars>=r.target)r.done=1;
   else if(++r.season>=4)r.done=-1;else next(r);
  }
  // 交单后全圃为空且下一位连一块地也种不起：回收上一单的冷凝水，只补当前手的差额。
  // 只在合法换手时检查，空格点击不触发，也不能连续囤水。
  if(!r.done&&!r.beds.some(Boolean)){
   r.irrigated=Math.max(0,quote(r,r.crew[r.turn]).price-r.water);r.water+=r.irrigated;
  }
 }
 function act(r,i,op,serial=r.serial){
  const p=r.crew[i];if(!p||r.done||serial!==r.serial)return false;
  if(['left','right','up','down'].includes(op)){
   p.x=(p.x+6+Number(op==='right')-Number(op==='left'))%6;
   p.y=(p.y+6+Number(op==='down')-Number(op==='up'))%6;return true;
  }
  if(op==='rotate'){p.rot=(p.rot+1)%4;return true}
  if(op==='seed'){p.crop=(p.crop+1)%3;return true}
  if(i!==r.turn)return false;
  if(op==='place'){
   const {list,ok,price}=quote(r,p);if(!ok)return false;
   for(const j of list)r.beds[j]={owner:i,crop:p.crop,born:r.season,honey:r.sky===2};r.water-=price;p.points+=2;pollinate(r);
   p.shape=(p.shape+1+(r.count++%2))%4;p.rot=0;p.crop=(p.crop+1)%3;
  }else if(op==='harvest'){
   const o=[...r.orders].reverse().find(o=>!o.done&&ready(r,o).length);
   if(o){deliver(r,o);r.water=Math.min(20,r.water+3)}
   else {
    const j=index(p.x,p.y);if(!r.beds[j])return false;
    r.beds[j]=null;r.water=Math.min(20,r.water+4);
   }
  }else return false;
  finishTurn(r);return true;
 }
 function tick(r,dt){
  if(r.done)return;r.time-=dt;r.auto+=dt;r.clock+=dt;
  if(r.time<=0){r.done=-1;return}
  if(r.clock>=[23,18,13][r.d])finishTurn(r);
 }
 function bot(r,i){
  if(r.turn!==i||r.auto<.76||r.done)return;
  const p=r.crew[i],need=r.orders.filter(o=>!o.done),available=need.some(o=>ready(r,o).length);
  if(r.water<3&&available)return act(r,i,'harvest');
  let best=-1,chosen;
  for(let j=0;j<36;j++)for(let rot=0;rot<4;rot++)for(let crop=0;crop<3;crop++){
   const q={...p,rot,crop,x:j%6,y:j/6|0},{list,ok}=quote(r,q);if(!ok)continue;
   const different=list.some(k=>around(k).some(m=>r.beds[m]&&r.beds[m].crop!==crop));
   const reward=(!r.beds.some(o=>o?.crop===crop)?12:0)+(different?4:0)+(need[0]?.id===crop?3:0)+(j%6===0?1:0);
   if(reward>best){chosen=q;best=reward}
  }
  if(!chosen){
   if(!available){
    // 接管时光标可能还在空地，优先清未授粉的花。不能凭空取水或每帧重试空格。
    let j=r.beds.findIndex(o=>o&&!o.honey);if(j<0)j=r.beds.findIndex(Boolean);
    if(j<0)return false;
    p.x=j%6;p.y=j/6|0;
   }
   return act(r,i,'harvest');
  }
  Object.assign(p,chosen);return act(r,i,'place');
 }
 return {start,act,tick,bot,land,quote,ready,flowers,weather};
})();
