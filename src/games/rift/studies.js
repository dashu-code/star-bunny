// 每项挑战独立于实体出口。只保存小型状态，不向客机发送地图或靠客户端随机。
const riftStudies={
 A1:['截邮场','击退两波 · 右侧近路开启','coil'],
 A2:['逆流转运','沿传送带向右冲刺撞穿黄圈','jet'],
 B1:['碎冰狩猎','伏击精英 · 先躲成排落弹','scope'],
 B2:['双炉重启','先右后左保温各 1 秒 · 出圈停表','heat'],
 C1:['极光盲投','任选一台收件机停留 0.8 秒','choice'],
 C2:['折光镜阵','站镜心，白光收束时开盾反射','prism'],
 D1:['潮汐取样','触中心取样，再逆引力冲向右圈','tide'],
 D2:['噬信者','红线将落时离开标线或开盾 · 半血变招','seal']
};
const riftPerks={
 choice:['盲投','任选邮资或暖炉'],
 coil:['速递线圈','冲刺减 Q 2 秒；彗尾系冲刺蓄能'],jet:['涡轮','冲刺冷却 −28% 并短暂清弹'],
 scope:['长镜','距离 ≥145 增伤 32%'],heat:['暖炉','每图开始修复 2 点'],
 prism:['折射盾','开盾蓄能；壁垒系附加震波'],tide:['潮核','进图超频并预置绝招'],
 seal:['终印','+6 邮票，战斗印章'],cache:['邮资','+4 邮票'],med:['急救','全队修复 4 点']
};
const riftStudy=(a,id=a.id)=>a.route==='ember'?emberStudies[id]:a.route==='hold'?holdStudies[id]:riftStudies[id];
const riftKit=a=>Object.keys(a.perks).map(k=>riftPerks[k][0]).join(' · ');
function riftMend(n){for(const p of s.p)if(!p.down)p.hp=Math.min(maxHull(),p.hp+n)}
function riftPrepareStudy(f,map){
 const a=f.run.atlas;
 a.perks??={};
 if(a.perks.heat)riftMend(2);
 if(a.perks.tide)for(const p of s.p)riftCharge(p);
 if(a.route==='ember')emberPrepare(f,map);
 if(a.route==='hold')holdPrepare(f,map);
}
function riftGrant(f,key){
 const a=f.run.atlas;
 if(key==='seal')a.sealed=true;
 if(key==='cache'||key==='seal')f.run.stamps+=key==='seal'?6:4;
 else if(key==='med')riftMend(4);
 else if(a.perks[key])f.run.stamps+=2;
 else a.perks[key]=true;
}
function riftFinishStudy(f,map,key=riftStudy(f.run.atlas)[2]){
 const a=f.run.atlas;
 if(a.paid[map.id]&4)return;
 a.paid[map.id]|=4;
 riftGrant(f,key);
 f.job.award=key;
 effect({x:765,y:map.rooms[0].y},'开闸 · '+riftPerks[key][0],mint,96);
}
const riftStore=id=>['A2','C2','B2'].includes(id);
const riftGoods=(map,seed)=>riftStore(map.id)?['jet','scope','prism'][['A2','C2','B2'].indexOf(map.id)]:seed?'med':'cache';
function riftVault(f,map,crew,dt){
 const a=f.run.atlas,id=a.id,j=f.job,paid=a.paid[id];
 if(!(paid&2)||paid&8)return;
 const vault=map.layout.vault,store=riftStore(id);
 const visitors=crew.filter(p=>inRiftRect(p,vault));
 if(visitors.length)a.seen[id]|=8;
 const key=riftGoods(map,j.seed),price=store?3:0;
 // 只有房主在价签台持续驻留才能扣费。真人同时进房也只结算一次。
 const using=visitors.some(p=>(!store||p.i===0)&&Math.abs(p.x-230)<48);
 if(!using||f.run.stamps<price||store&&a.perks[key]){j.buy=0;return}
 j.buy=(j.buy||0)+dt;
 if(j.buy<(store?1.2:.45))return;
 a.paid[id]|=8;f.run.stamps-=price;riftGrant(f,key);
 effect({x:230,y:map.rooms[1].y},riftPerks[key][1],amber,101);
}
function riftTerrain(p,map,dt){
 const f=s.fight,a=f.run.atlas;
 if(p.down||p.burst||a.paid[map.id]&4||!inRiftRect(p,map.layout.lab))return;
 if(a.route!=='rift')return;
 if(map.id==='A2')p.x-=dt*166;
 if(map.id==='D1')p.x+=(765-p.x)*4*dt;
}
function riftVisit(f,map,crew,dt){
 const a=f.run.atlas,j=f.job,id=a.id;
 riftVault(f,map,crew,dt);
 if(a.paid[id]&4)return;
 const inside=crew.filter(p=>inRiftRect(p,map.layout.lab));
 if(inside.length)a.seen[id]|=4;
 if(a.route==='ember')return emberStudy(f,map,inside,crew,dt);
 if(a.route==='hold')return holdStudy(f,map,inside,crew,dt);
 if(id==='A1')return riftSortingWaves(f,map,crew,dt);
 if(!inside.length){if(id!=='B2')j.charge=0;j.side=null;return}
 const y=map.rooms[0].y<334?184:484;
 const at=x=>inside.find(p=>dxy(p,{x,y})<42);
 j.time+=dt;
 switch(id){
  case 'A2':if(inside.some(p=>p.x>815&&p.burst))riftFinishStudy(f,map);break;
  case 'B1':case 'D2':riftWarden(f,map,inside,y,dt);break;
  case 'B2':{
   if(at(j.n?680:852))j.charge+=dt;
   if(j.charge>=1){j.charge=0;if(++j.n===2)riftFinishStudy(f,map);else warn({x:852,y},74,teamRules().warning)}
   break;
  }
  case 'C1':{
   const side=at(677)?0:at(850)?1:null;
   if(j.side!==side){j.side=side;j.charge=0}
   if(side!==null&&(j.charge+=dt)>=.8)riftFinishStudy(f,map,side===j.seed?'cache':'heat');
   break;
  }
  case 'C2':{
   if(!(j.flash>0))j.flash=teamRules().warning+.5;
   if((j.flash-=dt)<=0){
    const mirror=inside.find(p=>p.guard>0&&Math.abs(p.x-763)<46);
    if(mirror)riftFinishStudy(f,map);
    else for(const p of inside)if(Math.abs(p.x-763)<46)wound(p);
   }
   break;
  }
  case 'D1':{
   if(at(762))j.n=1;
   if(j.n&&inside.some(p=>p.x>=850))riftFinishStudy(f,map);
   break;
  }
 }
}
function riftWarden(f,map,inside,y,dt){
 const j=f.job,boss=map.id==='D2',grade=partyGrade(s);
 if(!j.n){
  const e=riftLabSpawn(f,5,870,y);
  e.max=e.hp=Math.ceil((boss?235:88)*f.scale);e.t=99999;e.warden=true;
  j.n=1;j.cool=.45;
 }
 const e=f.foes.find(e=>e.warden);
 if(!e){riftFinishStudy(f,map);return}
 const p=nearest(e,inside),enraged=boss&&e.hp<=e.max/2;
 if((j.cool-=dt)>0)return;
 j.cool=teamRules().warning+(enraged?.43:1.05);
 if(boss){
  const vertical=++j.n%2===0;
  riftBeam(vertical,vertical?p.x:p.y);
  if(enraged&&grade>0)riftBeam(!vertical,vertical?p.y:p.x);
  if(enraged&&grade===2)warn(p,58,teamRules().warning);
 }else{
  warn(p,52,teamRules().warning);
  if(grade>0)for(const d of [-91,91])warn({x:p.x+d,y:p.y},42,teamRules().warning);
  if(grade===2)barrage(e,Math.atan2(p.y-e.y,p.x-e.x),3,.33,178);
 }
}
