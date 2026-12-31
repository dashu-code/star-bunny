import {load} from './probe.mjs';import {test} from 'node:test';import assert from 'node:assert/strict';
const a=load('ark','rescue','arkRescue');
for(const level of [0,1,2])for(const n of [1,2,3,4])test(`抢修 ${n} 人/档 ${level} 掉线接管、封门绕路及挂机失败`,()=>{
 for(const mask of [0,1,11,127]){
  const r=a.start(n,level,mask);r.sealed=mask;
  for(let i=0;!r.done&&i<150*90;i++){r.crew.forEach((_,j)=>a.bot(r,j,1/90));a.tick(r,1/90)}
  assert.ok(r.done===1,'没能逃出 '+JSON.stringify(r));assert.ok(!r.leak&&r.engine===2&&r.fuse&&r.charge>=100);
 }
 const f=a.start(n,level,0);while(!f.done)a.tick(f,1/90);assert.equal(f.done,-1);
});
test('舱压传播、断电停泵、传件只持有一份、火势封舱',()=>{
 const r=a.start(2,1,9),other=structuredClone(r);r.sealed=17;
 for(let j=0;j<800;j++){a.tick(r,1/90);a.tick(other,1/90)}
 assert.ok(other.pressure[1]<r.pressure[1]&&r.pressure[0]<other.pressure[0]);
 r.crew[0].part=1;assert.ok(a.act(r,0,'q'));assert.equal(r.crew[1].part,1);assert.equal(r.crew[0].part,0);assert.ok(!a.act(r,0,'q'));
 r.power=2;r.cool=18;const before=r.fire[5];a.tick(r,.1);assert.ok(r.fire[5]>before);r.power=1;a.tick(r,.1);assert.ok(r.fire[5]<before);
 const left=a.start(1,1,0),right=structuredClone(left);left.sealed=1<<3;left.fire[5]=right.fire[5]=66;
 for(let j=0;j<450;j++){a.tick(left,1/90);a.tick(right,1/90)}assert.equal(left.fire[4],0);assert.ok(right.fire[4]>0);
});
