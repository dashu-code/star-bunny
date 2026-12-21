// A1 晨邮栈桥。每个节点独享战场；只有节点 ID、已探/已完成集合和眼前战况随小队快照发送。
const riftPortRooms={
 dock:{name:'接驳坪',xy:[0,2],doors:{N:'raid',E:'guard'},cover:[[306,251],[886,438]],color:'#68eaff'},
 guard:{name:'巡邮哨站',xy:[1,2],doors:{W:'dock',E:'chief'},cover:[[477,242],[664,442],[753,242]],color:'#ff9879'},
 raid:{name:'截邮场',xy:[0,1],doors:{S:'dock',N:'vault',E:'shop'},cover:[[403,344],[797,344],[403,214],[797,214]],color:'#ff7695'},
 vault:{name:'失物舱',xy:[0,0],doors:{S:'raid'},cover:[[374,385],[831,385],[291,385],[914,385]],color:'#ffd479'},
 shop:{name:'夜班补给所',xy:[1,1],doors:{W:'raid',E:'relay'},cover:[[346,246],[856,246]],color:'#70ffcb'},
 relay:{name:'换轨室',xy:[2,1],doors:{W:'shop',S:'chief'},cover:[[473,240],[727,445]],color:'#74cfff'},
 chief:{name:'稽查长坞',xy:[2,2],doors:{W:'guard',N:'relay',S:'lift'},cover:[[392,237],[810,446]],color:'#f68eff'},
 lift:{name:'发射月台',xy:[2,3],doors:{N:'chief'},cover:[[272,247],[272,443],[355,247],[355,443]],color:'#9daaff'}
};
const riftPortDoors={N:{x:600,y:160,dx:0,dy:-1},E:{x:1102,y:342,dx:1,dy:0},S:{x:600,y:528,dx:0,dy:1},W:{x:98,y:342,dx:-1,dy:0}};
const riftPortChest={x:600,y:310,r:55},riftPortCounter={x:600,y:342,r:75};
const riftPortTouch=(p,door)=>dxy(p,door)<=51;
const riftPortFight=id=>['raid','guard','chief'].includes(id);
const riftPortOpen=(h,to)=>!riftPortFight(h.id)||h.done.includes(h.id)||to===h.from;
function riftPortMap(h){
 const known=new Set(h.seen);
 for(const id of h.seen)for(const to of Object.values(riftPortRooms[id].doors))known.add(to);
 return known;
}
// 撤离时未清的敌人保留血量、波次；离场的弹道与锁定不跨房。非当前敌人仅存在房主内存。
const riftPortReserve=new WeakMap();
function riftHarborEnter(f,id){
 if(!f.harbor){
  f.harbor={seen:[],done:[]};riftPortReserve.set(f,new Map());f.mail=null;f.cells=[];
 }
 const h=f.harbor,from=h.id,held=riftPortReserve.get(f);
 if(from&&f.foes.length)held.set(from,{wave:h.wave,foes:f.foes,cells:f.cells});
 Object.assign(h,{id,from,charge:0,relay:0,onFirst:false,wave:0,fade:.32,unseal:0,safe:[]});
 if(!h.seen.includes(id))h.seen.push(id);
 const room=riftPortRooms[id],entry=Object.keys(room.doors).find(d=>room.doors[d]===from);
 const door=riftPortDoors[entry];
 for(const [i,p] of s.p.entries()){
  const shift=[0,-48,48,0][i],offset=i===3?154:107;
  p.x=door?door.x-door.dx*offset+door.dy*shift:560+(i%2)*80;
  p.y=door?door.y-door.dy*offset+door.dx*shift:342+Math.floor(i/2)*57;
  p.burst=0;p.slam=p.wake=false;p.zone=null;p.tags=0;p.tag=null;p.think=0;
 }
 s.fx=[];s.bolts=[];s.ground=[];s.drops=[];f.rays=[];f.fields=[];f.foes=[];
 f.cells=riftPortFight(id)&&!h.done.includes(id)?[{x:294,y:455,t:0},{x:908,y:227,t:0}]:[];
 if(held.has(id)){
  const saved=held.get(id);held.delete(id);h.wave=saved.wave;f.foes=saved.foes;f.cells=saved.cells;
  for(const e of f.foes){e.aiming=null;e.cool=.55}
 }else if(riftPortFight(id)&&!h.done.includes(id))riftPortSpawn(f);
 // 从另一扇门折返拿线圈时，仅还没有打出过首轮的稽查长会被干扰。
 const chief=f.foes.find(e=>e.captain);
 if(chief&&!chief.shots&&!chief.jam&&f.run.atlas.perks.coil){
  chief.jam=true;chief.ice=2.2;
  effect(chief,'线圈干扰 · 首轮失效',cyan,127);
 }
 dirty=true;
}
function riftPortSpawn(f){
 const h=f.harbor,grade=partyGrade(s);h.wave++;
 function add(k,x,y,delay,health){
  spawnFoe(k);const e=f.foes.at(-1);
  Object.assign(e,{x,y,t:99999,cool:delay,shots:0,hp:Math.ceil(health*f.scale),max:Math.ceil(health*f.scale)});
  return e;
 }
 if(h.id==='chief'){
  const chief=add(5,733,337,.42,167);chief.captain=true;
 }else if(h.id==='guard'){
  add(1,650,328,.48,34);add(1,852,300,1.23,32);
 }else{
  const second=h.wave===2;
  add(1,second?832:539,second?402:226,.39,second?35:29);
  if(second||grade===2)add(1,second?269:700,second?352:245,.94,24);
  effect(hub,'拦截队 '+h.wave+' / 2',amber,78);
 }
}
function riftHarborFree(p,r){
 return p.x>=87&&p.x<=1113&&p.y>=157&&p.y<=527&&
  riftPortRooms[s.fight.harbor.id].cover.every(([x,y])=>Math.abs(x-p.x)>40+r||Math.abs(y-p.y)>27+r);
}
function riftHarborWalk(p){
 const from=riftOrigins.get(p),n=Math.max(1,Math.ceil(dxy(p,from)/8));
 const dx=(p.x-from.x)/n,dy=(p.y-from.y)/n;
 p.x=from.x;p.y=from.y;
 for(let i=0;i<n;i++){
  if(riftHarborFree({x:p.x+dx,y:p.y},17))p.x+=dx;
  if(riftHarborFree({x:p.x,y:p.y+dy},17))p.y+=dy;
 }
}
// 线段裁剪判定。货柜阻断双方普通直射；电网、震波等范围技仍能隔箱命中。
function riftPortClearance(p,e){
 let stop=1;
 for(const [x,y] of riftPortRooms[s.fight.harbor.id].cover){
  let lo=0,hi=1;
  for(const [v,d,r] of [[x-p.x,e.x-p.x,40],[y-p.y,e.y-p.y,27]]){
   if(!d){if(Math.abs(v)>r)hi=-1;continue}
   const a=(v-r)/d,b=(v+r)/d;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
  }
  if(lo<=hi)stop=Math.min(stop,lo);
 }
 return stop;
}
const riftHarborSight=(p,e)=>riftPortClearance(p,e)===1;
// 通用追击只向玩家直走。被货柜遮住时，沿侧翼多走半秒，避免在拐角来回抖动。
function riftPortFlank(e,p,dt){
 if(!e.flank&&!riftHarborSight(e,p)){
  const horizontal=Math.abs(e.x-p.x)>Math.abs(e.y-p.y);
  const sign=(horizontal?e.y<342:e.x<600)?1:-1;
  e.flank={x:horizontal?0:sign,y:horizontal?sign:0,t:.62};
 }
 if(!e.flank)return;
 const o=e.flank,step=dt*(e.ice?21:138);
 e.x+=o.x*step;e.y+=o.y*step;
 if((o.t-=dt)<=0)e.flank=null;
}
function riftHarborAttacks(f,dt,alive){
 const grade=partyGrade(s);
 for(const e of f.foes){
  if(e.hp<=0)continue;
  const target=nearest(e,alive);
  riftPortFlank(e,target,dt);
  if(!e.aiming){
   if((e.cool-=dt)>0)continue;
   const p=target,n=grade===0?1:e.captain?5:3;
   e.aiming={x:p.x,y:p.y,t:teamRules().warning,n};
  }
  const aim=e.aiming;
  // 狂暴时的环弹也有明确蓄力提示，不在发射帧突然改变弹型。
  if(e.captain&&e.hp<e.max*.5&&grade>0&&aim.t>.4)aim.ring=true;
  if((aim.t-=dt)>0)continue;
  e.aiming=null;e.shots++;
  const angry=e.captain&&e.hp<e.max*.5;
  e.cool=e.captain?(angry?.49:.93):1.46;
  if(e.jam){e.jam=false;effect(e,'断电！',cyan,114);continue}
  barrage(e,Math.atan2(aim.y-e.y,aim.x-e.x),aim.n,.23,e.captain?239:203);
  if(aim.ring)barrage(e,e.shots*.47,9,TAU/9,147);
  if(grade===2){
   // 扇射锁旧位置，延迟落雷则追踪开火时的新位置，不能一直缩在货柜后面。
   const p=target;warn(p,58,.9);
   if(aim.ring)warn({x:clamp(p.x+(p.x<600?105:-105),90,1110),y:p.y},50,1.18);
  }
 }
}
function riftPortComplete(f,word){
 const h=f.harbor;h.done.push(h.id);h.unseal=1;h.charge=h.relay=0;
 effect(hub,word,mint,98);
 // 在解锁瞬间踩在门上必须先离开再进，不能靠清房直接切换。
 h.safe=Object.keys(riftPortRooms[h.id].doors).filter(d=>s.p.some(p=>riftOnDeck(p)&&riftPortTouch(p,riftPortDoors[d])));
}
function riftPortLoot(f,crew,dt){
 const h=f.harbor,run=f.run;
 if(h.done.includes(h.id))return;
 if(riftPortFight(h.id)){
  if(f.foes.length)return;
  if(h.id==='raid'&&h.wave<2){riftPortSpawn(f);return}
  s.ground=[];s.bolts=[];f.cells=[];
  const prize=h.id==='guard'?1:3;run.stamps+=prize;
  riftPortComplete(f,'开闸 · +'+prize+' 邮票');
  s.drops.push({x:595,y:342,heal:true});return;
 }
 if(h.id==='relay'){
  h.relay=Math.max(0,h.relay-dt);
  const at=x=>crew.some(p=>dxy(p,{x,y:342})<54);
  const first=at(365);
  if(!h.relay&&first&&!h.onFirst){h.relay=2.1;effect({x:365,y:342},'接通',cyan,52)}
  h.onFirst=first;
  if(h.relay&&at(835)){riftMend(2);run.stamps++;riftPortComplete(f,'修复 +2 · 邮票 +1')}
 }else if(h.id==='vault'||h.id==='shop'){
  const shop=h.id==='shop',price=shop?3:0;
  const site=shop?riftPortCounter:riftPortChest;
  const using=crew.some(p=>(!shop||p.i===0)&&dxy(p,site)<site.r);
  h.charge=using&&run.stamps>=price?h.charge+dt:0;
  if(h.charge<(shop?1.2:.45))return;
  run.stamps-=price;riftGrant(f,shop?'prism':'coil');riftPortComplete(f,shop?'折射盾 · E 蓄能':'速递线圈 · 解除首轮齐射');
 }
}
function riftHarborTick(f,dt){
 const h=f.harbor,room=riftPortRooms[h.id];
 h.fade=Math.max(0,h.fade-dt);h.unseal=Math.max(0,h.unseal-dt);
 for(const e of f.foes){
  e.x=clamp(e.x,100,1100);e.y=clamp(e.y,171,513);
  for(const [x,y] of room.cover){
   const u=e.x-x,v=e.y-y;
   if(Math.abs(u)<58&&Math.abs(v)<45){
    if(58-Math.abs(u)<45-Math.abs(v))e.x=x+(u<0?-58:58);else e.y=y+(v<0?-45:45);
   }
  }
 }
 const crew=s.p.filter(riftOnDeck);if(!crew.length){h.charge=0;return}
 riftPortLoot(f,crew,dt);
 h.safe=h.safe.filter(d=>crew.some(p=>riftPortTouch(p,riftPortDoors[d])));
 for(const [d,to] of Object.entries(room.doors)){
  if(!riftPortOpen(h,to)||h.safe.includes(d)||!crew.every(p=>riftPortTouch(p,riftPortDoors[d])))continue;
  riftHarborEnter(f,to);return;
 }
 if(h.id==='lift'){
  const gate=riftPortGates.find(g=>crew.every(p=>riftAtGate(p,g)));
  if(gate)riftCross(f.run,gate);
 }
}
