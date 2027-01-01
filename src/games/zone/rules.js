// 房主账本；轨道长度、路牌和 AI 使用同一几何，客端只读 field。
const zoneRules = {
 setup(r){
  Object.assign(r,{map:Math.floor(Math.random()*3),mirror:Math.random()<.5,idx:0,clock:0,seed:Math.random()<.5?0:1,closed:false});
  zoneDepart(r);
 },
 tick(dt,r){
  if(r.closed||s.ot||!(dt>0))return;
  // 大步跨过倍率线、岔口、闸口时分拆计时；位置取本步中点。每次过闸仅消费一次。
  let left=Math.min(dt,45-r.clock);
  while(left>1e-8){
   const seg=zoneSegment(r),lock=zoneLock(r);
   if(lock>1e-8)zoneThrow(r,seg);
   const due=zoneETA(r),step=Math.min(left,1/60,lock>1e-8?lock:Infinity,due,r.clock<35-1e-8?35-r.clock:Infinity);
   const spot=zoneSpot(r,step/2),a=zonePresent(s.p[0],spot),b=zonePresent(s.p[1],spot);
   const owner=a?(b?-2:0):b?1:-1;
   if(owner!==r.owner){r.owner=owner;r.held=0}
   if(owner>=0){r.held+=step;r.bank[owner]+=step*(r.clock<35-1e-8?10:20)}
   r.clock+=step;r.dist+=step*zoneSpeed;r.cool=Math.max(0,r.cool-step);left-=step;
   if(due<=step+1e-8){zonePay(r,true);r.idx++;zoneDepart(r)}
  }
  if(r.clock>=45-1e-8){zonePay(r,false);r.closed=true;r.clock=45}
 }
};
function zoneDepart(r){
 r.dist=0;r.owner=-1;r.held=0;r.bank=[0,0];r.inside=0;r.cool=0;r.by=-1;r.lane=(r.idx+r.seed)%2;
}
function zonePresent(p,a){return !p.stun&&dxy(p,a)<=zoneRadius}
function zoneThrow(r,seg){
 let mask=0;
 for(let i=0;i<2;i++)if(!s.p[i].stun&&dxy(s.p[i],seg.pad)<=zoneSwitchRadius)mask|=1<<i;
 const fresh=mask&~r.inside;r.inside=mask;
 // 同时抵达与对手站住压闸都不能翻路；冷却中进入必须离开再踩。
 if(!fresh||mask===3||r.cool>1e-8)return;
 // 扳道器中间的电芯每段只有一枚；首次切线重置冲撞与护盾冷却，1.2 秒顺风护航。仍需主动瞄准，仍能被盾反。
 // 不加分、不瞬移、不改冲撞速度。反踩只能改线，不能来回刷冷却。
 const next=mask-1;
 if(r.by===-1){
  const p=s.p[next];p.cd=0;p.sd=0;
  // 用普通受击保护而非金身：可挡单撞和陨石，不挡对撞与盾反。
  p.wind=Math.max(p.wind,1.2);p.immune=Math.max(p.immune,1.2);
  event('rush',p,'冲盾就绪 · 护航',team[next]);
 }
 r.lane^=1;r.cool=.55;r.by=next;
}
function zonePay(r,gate){
 for(let i=0;i<2;i++){
  const base=r.bank[i],bonus=gate&&r.owner===i&&r.held>=.8-1e-8;
  const value=Math.round(base*(bonus?1.4:1)+1e-8);r.bank[i]=0;
  if(!value)continue;
  const p=s.p[i];p.score+=value;p.picks++;
  // 本段中不同的时刻可能有不同倍率，不能用按闸口时刻再乘二的 scoreObjective。
  event('pick',p,(bonus?'稳控 ':gate?'过闸 ':'收官 ')+'+'+value,team[i]);
 }
}
