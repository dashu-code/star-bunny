// 固定步逻辑。射线只用于表现，命中在开火的那一帧由房主判定。
function riftCharge(p){
 if(p.over<=0){
  effect(p,'超频',cyan,86);
  if(s.fight.links.arc)for(const cell of s.fight.cells){
   const e=nearest(cell,aliveEnemies().filter(a=>a.k!==4));
   if(e){hitEnemy(e,22);ray(cell,e,cyan,6)}
  }
 }
 p.over=riftHas('cell')?5:3;p.armed=true;
 if(riftHas('cell'))p.shot=0;
}
// 超频状态会结束，但绝招可保留到下一次冲刺。不需要新增按键或网络指令。
function riftDash(p){
 if(s.fight.run.atlas?.perks.coil){
  // 速递线圈：冲刺缩短专属技能冷却；彗尾芯片再送一次绝招蓄能。
  p.qd=Math.max(0,p.qd-2);
  if(riftCount(s.fight.run,'comet'))riftCharge(p);
 }
 p.wake=riftHas('wake');
 if(s.fight.links.comet){
  const a=riftField(p,'trail',2,p.i);
  a.dx=p.dx;a.dy=p.dy;
 }
 if(p.armed){
  p.armed=false;
  if(p.arm===0){
   for(const e of aliveEnemies())if(dxy(e,p)<(e.k===4?176:344)){hitEnemy(e,28);ray(p,e,cyan,5)}
   effect(p,'电网',cyan,230);
  }else if(p.arm===1)p.slam=true;
  else if(p.arm===3){riftField(p,'orbit',2.5,p.i);effect(p,'月轮',mint,155)}
  else if(p.arm===4){
   const at={x:clamp(p.x+p.dx*293,55,1145),y:clamp(p.y+p.dy*293,123,540)};
   riftField(at,'well',3,p.i);effect(at,'引力井',pink,212);
  }else if(p.arm===5){riftField(p,'hive',8,p.i);effect(p,'哨炮',amber,84)}
  else{
   const {dx,dy}=p;
   for(const e of aliveEnemies()){
    const x=e.x-p.x,y=e.y-p.y;
    if(e.k===4&&dxy(e,p)>176)continue;
    if(x*dx+y*dy>=0&&Math.abs(x*dy-y*dx)<74)hitEnemy(e,72);
   }
   ray(p,{x:p.x+dx*1320,y:p.y+dy*1320},violet,18);effect(p,'裂光',violet,74);
  }
 }
 if(s.fight.run.atlas?.perks?.jet){p.cd*=.72;riftField(p,'orbit',.7,p.i)}
 if(riftHas('surge'))riftCharge(p);
}
function riftFire(p,target,list){
 const map=s.fight.run.atlas&&riftHere(s.fight.run);
 if(map){
  list=list.filter(e=>s.fight.harbor?riftHarborSight(p,e):inRiftRect(p,e.lab?map.layout.lab:map.layout.core));
  if(!list.includes(target)){
   target=nearest(p,list.filter(e=>e.k!==4||dxy(e,p)<=176));
   if(!target||dxy(p,target)>riftArms[p.arm].range)return;
  }
 }
 const gun=riftArms[p.arm],over=p.over>0;
 const [x,y]=towards(p,target),c=over?mint:gun.color;
 const echo=riftHas('echo')&&(p.rounds+1)%3===0;
 const f=s.fight,distance=dxy(p,target);
 const focus=f.run.forge!=='hunter'?1:distance>240?1.4:distance<120?.8:1;
 const mail=riftHas('cargo')&&f.mail?.carrier===p.i;
 const perks=f.run.atlas?.perks;
 const focusShot=perks?.scope&&distance>=145?1.32:1;
 const power=gun.damage*focusShot*(over?1.32:1)*(echo?1.7:1)*focus*(mail?1.5:1);
 p.rounds++;p.shot=gun.delay/(over?1.5:1)/(riftHas('cycle')?1.25:1);
 p.aim=Math.atan2(y,x);
 if(over&&riftHas('leech')&&++p.charged%6===0&&p.hp<maxHull()){
  p.hp++;effect(p,'回流 +1',mint,32);
 }
 const hit=(enemy,mult=1)=>{
  hitEnemy(enemy,power*mult*(enemy.frost?1.35:1));
  if(riftHas('frost'))enemy.frost=1.25;
  if(riftHas('hail')&&p.rounds%4===0){
   if(enemy.k===6)hitEnemy(enemy,12);else if(enemy.k!==4)enemy.ice=1;
  }
 };
 // 巢核只能由圈内玩家锁定，不能从场外利用穿透跳过任务。
 const others=list.filter(e=>e!==target&&e.k!==4);
 if(p.arm===0){
  let a=p,b=target;
  for(let i=0;i<3;i++){
   hit(b,1-.22*i);ray(a,b,c,over?4:2.6);a=b;
   if(i===2)break;
   b=nearest(a,others);if(!b||dxy(a,b)>250)break;
   others.splice(others.indexOf(b),1);
  }
 }else if(p.arm===1){
  const half=over?.79:.58;
  for(const e of list){
   if(e.k===4&&e!==target)continue;
   const d=dxy(e,p);
   if(d<=gun.range&&(e===target||(e.x-p.x)*x+(e.y-p.y)*y>d*Math.cos(half)))
    hit(e,1+clamp((245-d)/130,0,1));
  }
  for(let j=-2;j<=2;j++){
   const angle=p.aim+j*half/2,len=gun.range-Math.abs(j)*22;
   ray(p,{x:p.x+len*Math.cos(angle),y:p.y+len*Math.sin(angle)},c,j===0?4:2);
  }
 }else if(p.arm===3){
  hit(target);
  for(const e of others)if(dxy(p,e)<gun.range)hit(e);
  effect(p,'',c,gun.range);
 }else if(p.arm===4){
  hit(target);ray(p,target,c,5);
  const radius=over?168:124;
  for(const e of others)if(dxy(target,e)<radius){
   hit(e,.78);e.x+=(target.x-e.x)*.32;e.y+=(target.y-e.y)*.32;
  }
  effect(target,'',c,radius);
 }else if(p.arm===5){
  // 不共享计数，换目标时重新积累；首领锁盾后重新标记。
  const id=target.id??-1;
  p.tags=p.tag===id?p.tags+1:1;p.tag=id;
  const burst=p.tags===4;
  hit(target,burst?3:1);ray(p,target,c,burst?7:2.5);
  if(burst){
   p.tags=0;
   for(const e of others)if(dxy(target,e)<145)hit(e,1.8);
   effect(target,'蜂爆',amber,145);
  }
 }else{
  hit(target);
  for(const e of others){
   const dx=e.x-p.x,dy=e.y-p.y,dist=dx*x+dy*y;
   if(dist>=0&&dist<=gun.range&&Math.abs(dx*y-dy*x)<(over?56:31))hit(e);
  }
  ray(p,{x:p.x+gun.range*x,y:p.y+gun.range*y},c,over?11:6);
 }
 if(riftHas('cross')){
  const b=nearest(target,list.filter(a=>a!==target&&a.hp>0&&a.k!==4));
  if(b&&dxy(b,target)<300){hit(b,.65);ray(target,b,violet,2)}
 }
 if(f.links.salvo&&p.rounds%6===0){
  riftPulse(target,155,gun.damage*1.7);effect(target,'星火',amber,155);
 }
 if(echo)effect(target,'回声',amber,38);
}
function riftPilotTick(p,dt,guard){
 if(s.fight.run.atlas){
  const map=riftHere(s.fight.run);
  if(s.fight.harbor)riftHarborWalk(p);
  else {riftTerrain(p,map,dt);riftWalk(p,map)}
 }
 p.over=Math.max(0,p.over-dt);
 if(p.down)return;
 if(p.wake&&!p.burst){p.wake=false;quake(p,133,16);effect(p,'尾焰',amber,133)}
 if(!guard&&p.guard&&s.fight.run.atlas?.perks?.prism){
  riftCharge(p);if(riftCount(s.fight.run,'guard'))quake(p,180,18);
 }
 if(!guard&&p.guard&&s.fight.links.guard){
  p.sd*=.5;
  for(const q of s.p)if(q!==p&&!q.down&&dxy(q,p)<200)q.inv=Math.max(q.inv,1.15);
  effect(p,'壁垒',mint,200);
 }
 if(p.slam&&!p.burst){
  p.slam=false;quake(p,174,52);effect(p,'震爆','#ffb266',174);
  s.bolts=s.bolts.filter(b=>dxy(p,b)>174);
 }
 if(!guard&&p.guard&&riftHas('mirror')){
  s.bolts=s.bolts.filter(b=>dxy(b,p)>168);quake(p,168,23);effect(p,'',mint,168);riftCharge(p);
 }
 if(p.burst)for(const o of s.fight.cells)if(o.t<=0&&dxy(p,o)<57){
  const turbo=s.fight.run.forge==='turbo';
  if(turbo)p.sd=0;
  o.t=turbo?4:8;riftCharge(p);quake(o,157,22);effect(o,'放电',cyan,157);
 }
}
function riftIntercept(b,alive){
 if(s.fight.harbor&&!riftHarborFree(b,5))return true;
 for(const p of alive)if(!p.down&&(p.burst||p.guard>.79)&&dxy(b,p)<47){
  riftCharge(p);effect(b,'',mint,31);return true;
 }
 return s.fight.cells.some(o=>o.t<=0&&dxy(b,o)<37);
}
// 飞镖机先锁定旧坐标，亮线蓄力后直冲；玩家可以横向躲开或开盾接招。
function riftDart(e,p,dt){
 if(!e.lunge){
  if(dxy(e,p)>440)return false;
  const [dx,dy]=towards(e,p);e.lunge={dx,dy,t:.8};
 }
 const a=e.lunge;a.t-=dt;
 if(a.t<0){
  e.x=clamp(e.x+a.dx*dt*835,42,1158);e.y=clamp(e.y+a.dy*dt*835,115,552);
  for(const q of s.p)if(!q.down&&dxy(e,q)<34)wound(q);
 }else if(dxy(e,p)<32)wound(p);
 if(a.t<=-.52){e.dart=false;e.lunge=null}
 return true;
}
function riftReinforce(f,j,pack){
 const count=s.p.length;
 f.spawn=(pack?14/waveSize():(f.kind===6?5:1.52)/(1+.26*(count-1)))/f.intensity;
 // 两侧交错进入；后段会有成对的拦截机和重型巡逻舰。
 const e=f.foes.at(-1);
 e.y=146+randPort(s.v.seed,1000+s.stage*600+e.id)%374;
 if(e.k===0&&(j%2===0||f.run.lap)){e.dart=true;e.hp=e.max=Math.ceil(e.max*1.45)}
 if(e.k===1&&(s.stage>0||f.run.lap)){e.twin=true;e.t=.68}
 if(f.kind!==6&&f.foes.length<16){
  if((f.risk===2||f.run.lap)&&j%6===2)spawnFoe(5);
  else if((j+1)%(s.stage>2?3:5)===0)spawnFoe(1);
 }
}
function riftHunter(e,p,angle){
 e.volley=!e.volley;
 if(e.volley){
  barrage(e,angle,12,TAU/12,156);
  for(const d of [-95,0,95])warn({x:p.x+d,y:p.y},57);
 }else{
  barrage(e,angle,5,.24,247);
  for(const d of [-95,0,95])warn({x:p.x,y:p.y+d},57);
 }
}
// 深潜最后一道锁需要队友一起签收。只剩一个人能行动时允许紧急单签。
function riftDual(f){
 return f.lock&&f.phase===2&&f.run.lap>0&&s.p.filter(p=>!p.down).length>1;
}
function riftMailTick(f){
 const m=f.mail;if(!m)return;
 let p=pilot(m.carrier);
 if(p?.down){m.from={x:p.x,y:p.y};m.carrier=-1;return}
 if(!p){
  p=nearest(m.from,s.p.filter(a=>!a.down));if(!p||dxy(m.from,p)>(riftHas('cargo')?114:48))return;
  m.carrier=p.i;effect(p,'送往绿环',amber,69);
 }
 if(dxy(p,m.to)>69)return;
 if(riftDual(f)&&!s.p.some(q=>q!==p&&!q.down&&dxy(q,m.to)<=69))return;
 if(f.run.lap)s.time+=6;
 riftOnPost(f);
 f.mail=null;f.run.parcels++;if(!f.links.post)riftCharge(p);
 if(riftHas('relay'))for(const q of s.p)if(!q.down){q.hp=Math.min(maxHull(),q.hp+3);q.qd=0}
 if(f.lock){
  f.lock=false;f.beat=1.9;f.beams=[];s.bolts=[];s.ground=[];
  effect(p,f.run.lap?'破盾 +6 秒':'签收 · 护盾破解',mint,152);
 }else{
  f.run.stamps+=2;
  effect(p,(riftHas('express')?'+3':'+2')+' 邮票'+(f.run.lap?' +6 秒':''),amber,91);
 }
}
function riftBeam(vertical,at){
 const lead=s.fight.run.atlas?teamRules().warning:1.16;
 s.fight.beams.push({vertical,at,t:lead});
}
const inRiftBeam=(p,b)=>Math.abs((b.vertical?p.x:p.y)-b.at)<35;
// 折光领航员与镜像绕场分进。只有实心舰能被击中，虚影也会发射弹幕。
function riftMirrorVolley(f,b,p,stage,t){
 const ghost=f.ghost,aim=o=>Math.atan2(p.y-o.y,p.x-o.x);
 if(f.lock){
  const source=f.flip?ghost:b;
  barrage(source,aim(source),7,.32,163);return;
 }
 for(const o of [b,ghost])barrage(o,aim(o),3+stage*2,.24,o===b?205:157);
 if(stage===1){riftBeam(f.flip,f.flip?p.x:p.y);warn(p,75)}
 if(stage===2){
  // 平行封路，不瞄准玩家中心，玩家可以选择停在两束之间。
  const at=f.flip?p.x:p.y;
  riftBeam(f.flip,at-90);riftBeam(f.flip,at+90);
  barrage(ghost,t,9,TAU/9,133);
 }
}
function riftBossTick(f,b,dt,alive){
 const t=s.elapsed;
 b.frost=Math.max(0,(b.frost||0)-dt);b.hit=Math.max(0,b.hit-dt);b.x=600+283*Math.cos(t*.39);b.y=334+132*Math.sin(t*.72);
 if(f.run.mirage){
  b.x=600+353*Math.cos(t*.53);b.y=334+155*Math.sin(t*.53);
  f.ghost??={};f.ghost.x=1200-b.x;f.ghost.y=668-b.y;
 }
 if(!f.lock&&f.phase<2&&b.hp<=b.max*(2-f.phase)/3){
  b.hp=b.max*(2-f.phase)/3;f.phase++;f.lock=true;f.beat=1.5;
  s.bolts=[];s.ground=[];f.beams=[];riftParcel(f);
  for(const q of s.p)q.tags=0;
  effect(b,'拒收！重新投递',amber,133);return;
 }
 if((f.beat-=dt)>0)return;
 const stage=f.phase,p=alive[f.serial++%alive.length],a=Math.atan2(p.y-b.y,p.x-b.x);
 f.beat=(f.lock?2.2:1.95-.28*stage)/Math.min(1.6,f.intensity);
 if(!f.lock&&f.run.lap)for(const o of alive)if(o!==p||stage>0)warn(o,69);
 if(f.run.mirage){f.flip=!f.flip;riftMirrorVolley(f,b,p,stage,t);return}
 if(f.lock){barrage(b,-t,10,TAU/10,148);return}
 if(stage===0){barrage(b,a,7,.21,176);warn(p,77)}
 if(stage===1){barrage(b,t,14,TAU/14,174);riftBeam(true,p.x)}
 if(stage===2){
  barrage(b,a,6,.23,219);barrage(b,-t,12,TAU/12,149);
  riftBeam(false,p.y);riftBeam(true,p.x);
 }
}
function riftRoomTick(f,dt,alive){
 for(const cell of f.cells)cell.t=Math.max(0,cell.t-dt);
 if(f.fields.length)riftFields(f,dt);
 riftMailTick(f);
 if(f.gates||f.quiz)riftContractTick(f,dt,alive);
 if(f.harbor)return riftHarborAttacks(f,dt,alive);
 if(s.boss)riftBossTick(f,s.boss,dt,alive);
 else if(f.run.atlas&&(f.sweep-=dt)<=0){
  f.sweep=5.8;const target=alive.find(riftOnDeck);
  if(target){
   riftBeam(false,target.y);
   if(partyGrade(s)===2&&s.elapsed>6)riftBeam(true,target.x);
  }
 }else if((f.risk||f.run.lap)&&(f.sweep-=dt)<=0){
  f.sweep=f.risk===2?4.4:6.5;
  const p=alive[f.serial%alive.length],vertical=f.serial%2===0;
  riftBeam(vertical,vertical?p.x:p.y);
 }
 for(const beam of f.beams){
  const before=beam.t;beam.t-=dt;
  if(before>0&&beam.t<=0)for(const p of alive)if(inRiftBeam(p,beam))wound(p);
 }
 if(f.beams.length&&f.beams[0].t<-.22)f.beams=f.beams.filter(b=>b.t>=-.22);
}
