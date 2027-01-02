import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../../src/games/bunny-world/game.mjs',import.meta.url),'utf8');
const {blank,arrange,arrangement,restore,obstacles,openFloor,route,lineOpen,slide,calls,sockets,beacons,mesh,camera,harbours,shoreStop}=Function(source.replace('export default function','function')+`;return {blank,arrange,arrangement,restore,obstacles,openFloor,route,lineOpen,slide,calls,sockets,beacons,mesh,camera,harbours,shoreStop}`)();
const stands=sockets.map(([x,z])=>[x,z-.74]);
const positions=[...harbours,[0,2],...Object.values(calls),...beacons,...stands,[-9.17,7.99],[9.78,8.82],[0,11.21]];
const at=(s,p)=>{[s.x,s.z]=p;return s};
const travel=(s,p)=>{
  const boxes=obstacles(s),path=route(s,p,boxes);assert.deepEqual(path.at(-1),p,`不可达：${s.x},${s.z} → ${p}`);
  for(const q of path){
    assert.ok(lineOpen([s.x,s.z],q,boxes));
    for(let n=0;n<=140;n++)assert.ok(openFloor(s.x+(q[0]-s.x)*n/140,s.z+(q[1]-s.z)*n/140,boxes),`擦过障碍：${s.x},${s.z} → ${q}`);
    at(s,q);
  }
};
test('所有停靠点两两互通；点按、斜向滑步都不能穿海、穿房或穿过台面',()=>{
  const s=blank(),b=obstacles(s);
  for(const p of positions)for(const q of positions)travel(at(s,p),q);
  assert.equal(lineOpen([-7,5.42],[0,5.42],b),false);
  assert.equal(lineOpen([0,2],[7.94,8.39],b),false);
  assert.ok(!openFloor(-3.42,6.47,b)&&!openFloor(-8.25,7.18,b)&&!openFloor(8.31,7.24,b));
  assert.ok(slide(at(s,[-7,5.62]),10,0,b)[0]<-5.94);
  assert.ok(slide(at(s,[7,2]),0,12,b)[1]>9.6);
  for(const p of positions)assert.deepEqual(restore(structuredClone(at(s,p))),s);
});
test('25 种亲本配色吸引三类访客；两种方向的航星带来不同灯芯，材料不重复领取',()=>{
  const visitors=new Set(),results=new Set();
  for(let a=0;a<5;a++)for(let b=0;b<5;b++)for(const order of [[0,1,2],[2,1,0]]){
    const s=blank();assert.ok(!arrange(s,'bloom'));assert.ok(!arrange(s,'signal',0));
    at(s,calls.nursery);while(s.tide.pair[0]!==a)assert.ok(arrange(s,'pollen',0));
    while(s.tide.pair[1]!==b)assert.ok(arrange(s,'pollen',1));
    assert.ok(arrange(s,'bloom'));assert.ok(!arrange(s,'bloom'));visitors.add(s.tide.visitor);
    for(const i of order){at(s,beacons[i]);assert.ok(arrange(s,'signal',i));assert.ok(!arrange(s,'signal',i));}
    assert.ok(!arrange(s,'receive'));at(s,calls.ferry);assert.ok(arrange(s,'receive'));assert.ok(!arrange(s,'receive'));
    assert.equal(s.tide.wick,order[0]===0?0:1);assert.ok(!arrange(s,'weave'));
    at(s,calls.workshop);const backup=arrangement(s);assert.ok(arrange(s,'weave'));assert.ok(!arrange(s,'weave'));
    results.add(s.tide.lantern);assert.equal(s.carry,-1);assert.equal(s.tide.wick,-1);assert.ok(!arrange(s,'hang',0));
    at(s,stands[1]);assert.ok(!arrange(s,'hang',0));assert.ok(arrange(s,'hang',1));assert.equal(s.tide.lantern,-1);
    const copy=restore(structuredClone(s));assert.deepEqual(copy,s);assert.ok(arrange(copy,'hang',1));
    assert.notDeepEqual(copy.tide,s.tide);assert.deepEqual(backup.tide.hung,[-1,-1,-1]);assert.notEqual(backup.carry,-1);
    assert.equal(backup.tide.lantern,-1);
  }
  assert.equal(visitors.size,3);assert.equal(results.size,10);
});
test('旧花也能制灯；重复连星、跨悬挂点对换与撤销，三处作品互不污染',()=>{
  const s=blank();at(s,harbours[0]);s.shade=4;assert.ok(arrange(s,'grow',3)&&arrange(s,'move',3));
  for(const i of [1,2])assert.ok(arrange(at(s,beacons[i]),'signal',i));
  assert.ok(arrange(s,'relight'));assert.ok(!arrange(s,'relight'));
  for(const i of [2,1,0])assert.ok(arrange(at(s,beacons[i]),'signal',i));
  assert.ok(arrange(at(s,calls.ferry),'receive'));assert.ok(arrange(at(s,calls.workshop),'weave'));
  s.tide.hung[0]=3;assert.ok(arrange(at(s,stands[0]),'hang',0));assert.equal(s.tide.lantern,3);
  const before=arrangement(s);assert.ok(arrange(at(s,stands[2]),'hang',2));assert.deepEqual(s.tide.hung,[9,-1,3]);
  Object.assign(s,before);assert.deepEqual(s.tide.hung,[9,-1,-1]);assert.equal(s.tide.lantern,3);
  assert.ok(arrange(s,'reset'));assert.deepEqual(s.tide,blank().tide);
});
test('原 v1 的坐标、花、家具、相册和明信片不丢；拒绝不完整或未知海湾作品',()=>{
  const s=blank();delete s.tide;s.x=7;s.z=-2.82;s.flowers[3]=2;s.album=[3,4];s.exhibit=1;s.post=[5];s.meadow=[[-5.2,-1.9,3]];
  assert.deepEqual(restore(s),{...s,tide:blank().tide});
  for(const patch of [{pair:[1]},{pair:[6,0]},{visitor:4},{signal:[0,0]},{signal:[0,2,3]},{wick:2},{hung:[-1,-1,10]},{lantern:3.2},{future:true}])
    assert.equal(restore({...s,tide:{...blank().tide,...patch}}),null);
  for(const tide of [null,0,{},[]])assert.equal(restore({...s,tide}),null);
});
test('新区域真实几何、方向与坐标往返，改灯不改固定地形或角色网格',()=>{
  const s=blank(),land=mesh(s,false,'land'),decor=mesh(s,false,'bay'),actor=mesh(s,true);
  s.tide.hung[1]=7;s.tide.signal=[1,2,0];assert.deepEqual(land,mesh(s,false,'land'));assert.deepEqual(actor,mesh(s,true));
  assert.notDeepEqual(decor,mesh(s,false,'bay'));assert.ok(mesh(s,false,'ship').length>500);
  for(const [w,h] of [[1178,468],[808,258],[372,439]])for(const mode of [2,3])for(let yaw=0;yaw<6.28;yaw+=.31)for(const p of positions){
    const cam=camera({...at(s,p),mode,yaw},w,h),[x,y]=cam.project(...p,1.11),[u,v]=cam.ground(...cam.project(...p,.13),.13);
    assert.ok(Math.hypot(u-p[0],v-p[1])<1e-7);assert.ok(x>0&&x<w&&y>0&&y<h);assert.ok(typeof shoreStop(s)==='string');
  }
});
