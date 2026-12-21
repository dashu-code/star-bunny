// 房间矩形是可走的中心点范围。门槛与底图共用几何；按位记录接力、悬赏、工房和暗室。
function riftRect(x,y,u,v,lock=0){return {x,y,u,v,lock}}
const inRiftRect=(p,r)=>p.x>=r.x&&p.x<=r.u&&p.y>=r.y&&p.y<=r.v;
function riftLayout(map){
 const [relay,nest]=map.rooms;
 const band=(room,x,y,u,v,lock)=>room.y<334?riftRect(x,y,u,v,lock):riftRect(x,668-v,u,668-y,lock);
 const above=(...a)=>band(relay,...a),below=(...a)=>band(nest,...a);
 const lab=above(613,137,914,242),bay=above(189,137,536,242),core=below(564,137,910,242);
 const floor=[riftRect(38,279,1009,389),riftRect(982,137,1162,548),bay,core,lab,
  above(220,221,316,300),above(439,221,506,300),below(675,220,790,300),
  above(530,163,622,213,1),above(906,163,988,213,4)];
 // 藏室从悬赏室反向进入。部分图有中央梯或折返通道，改变进出工房的顺序。
 const vault=below(110,137,445,242,2);
 floor.push(vault,below(438,168,570,212,2));
 if(['A2','C1','D2'].includes(map.id))floor.push(above(633,215,692,289));
 if(['B1','C2'].includes(map.id))floor.push(below(144,222,208,289,8));
 if(['B2','D1'].includes(map.id))floor.push(below(895,163,991,215,2));
 return {floor,bay,core,lab,vault};
}
function riftWalkable(p,map,paid){
 return map.layout.floor.some(r=>(!r.lock||paid&r.lock)&&inRiftRect(p,r));
}
// 移动前的临时坐标只在本机使用，不给每帧快照添加临时属性。
const riftOrigins=new WeakMap();
function riftRemember(p){
 let pos=riftOrigins.get(p);
 if(!pos){pos={};riftOrigins.set(p,pos)}
 pos.x=p.x;pos.y=p.y;
}
// 分轴滑墙；把瞬移也拆成短段，不允许从薄墙外跳进锁着的工房。
function riftWalk(p,map){
 const from=riftOrigins.get(p);
 const paid=s.fight.run.atlas.paid[map.id];
 const steps=Math.max(1,Math.ceil(dxy(p,from)/8)),dx=(p.x-from.x)/steps,dy=(p.y-from.y)/steps;
 p.x=from.x;p.y=from.y;
 for(let j=0;j<steps;j++){
  if(riftWalkable({x:p.x+dx,y:p.y},map,paid))p.x+=dx;
  if(riftWalkable({x:p.x,y:p.y+dy},map,paid))p.y+=dy;
 }
}
function riftGuardRoom(f,map){
 // 敌舰不能穿出房间。弹道撞墙消失，留给玩家实际可用的掩体。
 for(const e of f.foes){
  if(e.siege)continue;
  const r=e.lab?map.layout.lab:map.layout.core;
  if(e.warden&&map.id==='D2')e.x=868;
  e.x=clamp(e.x,r.x+16,r.u-16);e.y=clamp(e.y,r.y+12,r.v-12);
 }
 const paid=f.run.atlas.paid[map.id];
 s.bolts=s.bolts.filter(b=>riftWalkable(b,map,paid));
}
function riftLabSpawn(f,k,x,y){
 spawnFoe(k);const e=f.foes.at(-1);
 Object.assign(e,{x,y,lab:true,t:.78});
 return e;
}
function riftSortingWaves(f,map,crew,dt){
 const a=f.run.atlas,room=map.layout.lab,y=(room.y+room.v)/2,grade=partyGrade(s);
 if(a.paid[map.id]&4||f.foes.some(e=>e.lab))return;
 if(!crew.some(p=>inRiftRect(p,room)))return;
 a.seen[map.id]|=4;
 if(f.wave===2){
  riftFinishStudy(f,map);return;
 }
 if((f.rest-=dt)>0)return;
 f.wave++;f.rest=.65;
 const second=f.wave===2;
 const gun=riftLabSpawn(f,1,second?661:864,y+19);
 gun.twin=grade>0;
 if(second||grade===2){
  const blade=riftLabSpawn(f,0,second?862:696,y-24);
  blade.dart=grade===2;
 }
 effect({x:771,y},'截邮队 '+f.wave+' / 2',amber,68);
}
