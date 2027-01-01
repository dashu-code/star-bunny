import assert from 'node:assert/strict';import {match,steer} from './engine.mjs';
const dt=1/120,eq=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} / ${b}`);
for(let map=0;map<3;map++){
 const g=match(map),s=g.s,r=s.field;r.mirror=false;const [p,q]=s.p;
 for(const [idx,a] of g.zoneAtlas[map].entries()){
  r.idx=idx;const [short,long]=a.lanes;assert.ok(long.total-short.total>45,`捷径长度差 ${map} ${idx} ${long.total-short.total}`);
  for(const lane of [0,1]){
   r.lane=lane;r.dist=0;let min=1e5;const duration=g.zoneETA(r);
   for(let t=0;t<duration;t+=dt){const z=g.zoneSpot(r,t);if(t<g.zoneLock(r))min=Math.min(min,Math.hypot(z.x-a.pad.x,z.y-a.pad.y));assert.ok(z.x>=100&&z.x<=1100&&z.y>=144&&z.y<=546)}
   assert.ok(min>g.zoneRadius+46,`不能在站上同时扳道 ${map} ${idx} ${min}`);
   const end=g.zoneSpot(r,duration);eq(end.x,a.gate.x);eq(end.y,a.gate.y);
  }
 }
 r.idx=0;g.zoneDepart(r);const saved=JSON.stringify(s),pad=g.zoneSegment(r).pad,orig=r.lane;
 Object.assign(p,pad);Object.assign(q,pad);g.zoneRules.tick(dt,r);assert.equal(r.lane,orig);
 p.x=40;g.zoneRules.tick(dt,r);assert.equal(r.lane,orig);Object.assign(p,pad);q.x=40;
 g.zoneRules.tick(dt,r);assert.equal(r.lane,1-orig);const z=g.zoneSpot(r);
 p.x=40;Object.assign(q,pad);g.zoneRules.tick(.56,r);assert.equal(r.lane,1-orig);q.x=40;g.zoneRules.tick(dt,r);
 Object.assign(q,pad);g.zoneRules.tick(dt,r);assert.equal(r.lane,orig);assert.ok(g.zoneSpot(r).x!==z.x||g.zoneSpot(r).y!==z.y);
 g.restore(saved);const h=g.s.field;Object.assign(g.s.p[0],pad,{stun:.23});g.zoneRules.tick(.22,h);assert.equal(h.lane,orig);
 for(const one of g.s.p)Object.assign(one,g.zoneSpot(h),{stun:0});g.zoneRules.tick(.1,h);assert.equal(h.owner,-2);assert.deepEqual(h.bank,[0,0]);
 g.s.p[1].stun=1;g.s.p[0].stun=0;g.zoneRules.tick(.1,h);eq(h.bank[0],1);
 const copy=JSON.stringify(g.s);g.zoneRules.tick(17.34,h);const count=h.idx,dist=h.dist;g.restore(copy);for(let n=0;n<1734;n++)g.zoneRules.tick(.01,g.s.field);eq(g.s.field.dist,dist);assert.equal(g.s.field.idx,count);
 console.log('OK',map,'路长、扳道互锁、反踩、共占、眩晕、低帧跨闸',count);
}
{
 const g=match(0),{s}=g,r=s.field;r.mirror=false;const [p,q]=s.p;
 s.need=2;r.clock=34.8;r.dist=0;Object.assign(p,g.zoneSpot(r));g.zoneRules.tick(.4,r);eq(r.bank[0],6);
 r.clock=44.9;s.t=.1;r.bank=[10,5];r.dist=0;g.update(.18);assert.equal(s.mode,'break');assert.equal(p.score,12);assert.equal(q.score,5);
 g.zoneRules.tick(1,r);assert.equal(p.score,12);assert.equal(q.score,5);assert.equal(r.clock,45);
 g.update(4);assert.equal(s.round,2);assert.equal(s.t,45);assert.equal(s.p[0].score,0);assert.equal(s.p[0].total,12);assert.equal(s.field.clock,0);
 s.mode='fight';s.field.clock=44.99;s.t=.01;g.update(.02);assert.ok(s.ot&&s.items.length===1&&s.items[0].type==='gold');
 g.update(2.1);Object.assign(s.p[0],{x:600,y:348});g.update(dt);assert.equal(s.mode,'result');assert.equal(s.p[0].score,1);assert.equal(s.p[1].score,0);
 s.order=[0,0,1];s.round=2;g.startRound();assert.equal(s.rule,0);assert.equal(s.field.bank,undefined);s.round=3;g.startRound();assert.deepEqual(s.field.bank,[0,0]);
 console.log('OK 倍率、末段、二次 tick、系列、金星加时、随机轮换');
}
// 同帧位点：过闸前抢冲 vs 留盾反弹，之后双方均沿原站移动；全部输入走 update。
function parry(action,delay){
 const g=match(0),s=g.s,r=s.field;r.mirror=false;r.lane=0;r.dist=(g.zoneETA(r)-.49)*g.zoneSpeed;
 r.bank=[16,9];r.owner=0;r.held=.69;const [p,q]=s.p,z=g.zoneSpot(r);Object.assign(p,z,{cd:1});q.x=z.x-155;q.y=z.y;
 for(let tick=0;r.idx===0&&tick<90;tick++){
  const a=g.zoneSpot(r,.14);steer(g.controls[0],p,a);steer(g.controls[1],q,a);
  if(tick===action)g.controls[0].block=true;
  if(tick===delay){steer(g.controls[1],q,p);g.controls[1].dash=true}
  g.update(dt);
 }
 assert.equal(r.idx,1);return [p.score,q.score,p.hits,q.hits];
}
const bare=parry(-1,0),guarded=parry(3,0);assert.ok(guarded[0]>bare[0]);console.log('闸前硬吃 vs 留盾',bare,guarded);
// 45 秒末段，同一轨道起点，离站抢快线或留在原轨。扳道后不能把已过闸的本人积累再送给对方。
function lever(contest){
 const g=match(0),{s}=g,r=s.field;r.mirror=false;r.lane=1;r.clock=41.5;s.t=3.5;s.p[0].score=15;s.p[1].score=13;
 const [p,q]=s.p;Object.assign(p,{x:627,y:260});Object.assign(q,{x:565,y:340});
 let flipped=false,locked=false;
 for(let n=0;n<425&&s.mode==='fight';n++){
  const spot=g.zoneSpot(r,.25),pad=g.zoneSegment(r).pad;
  steer(g.controls[0],p,!locked&&contest&&!flipped?pad:spot);steer(g.controls[1],q,spot);
  g.update(dt);if(r.by===0)flipped=true;locked||=g.zoneLock(r)<0;
 }
 return {flipped,a:p.score,b:q.score,gates:r.idx};
}
const fast=lever(true),hold=lever(false);assert.ok(fast.flipped&&!hold.flipped&&fast.gates>hold.gates&&fast.a<fast.b&&hold.a>hold.b);console.log('抢快线 vs 留站',fast,hold);
// 首扳只刷新本人；蓄能、速度、在途站位、双人反击规则走原引擎。
for(const map of [0,1,2])for(const first of [0,1]){
 const g=match(map,11),{s}=g,r=s.field,p=s.p[first],q=s.p[1-first],pad=g.zoneSegment(r).pad;
 Object.assign(p,pad,{cd:2.1,sd:3.4});Object.assign(q,{x:43,y:511,cd:1.7,sd:2.1});
 g.zoneRules.tick(dt,r);assert.deepEqual([p.cd,p.sd,p.wind,p.immune],[0,0,1.2,1.2]);
 assert.deepEqual([q.cd,q.sd,q.wind,q.immune],[1.7,2.1,0,0]);assert.deepEqual(r.bank,[0,0]);
 p.x=44;g.zoneRules.tick(.56,r);Object.assign(q,pad);g.zoneRules.tick(dt,r);
 assert.equal(r.by,1-first);assert.deepEqual([q.cd,q.sd,q.wind,q.immune],[1.7,2.1,0,0]);
 Object.assign(p,{x:560,y:335,burst:.17});Object.assign(q,{x:611,y:335,guard:.96});g.clash();
 assert.ok(p.stun>0&&!p.burst&&q.cd===0&&!q.stun);assert.equal(p.score+q.score,0);
}
console.log('OK 三图双向首扳充能、反踩不刷新、仍可完美盾反');
