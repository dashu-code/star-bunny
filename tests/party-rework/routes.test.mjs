import {load} from './probe.mjs';import {test} from 'node:test';import assert from 'node:assert/strict';
const a=load('trail','routes','trailRoutes');
test('12 张无跳格的单行网、定时门与互锁均存在解；不以旋转镜像凑图',()=>{
 const keys=new Set();for(const [k,m] of a.maps.entries()){
  const signatures=[];
  for(const l of [m.a,m.b]){
   const dir=l.slice(1).map((v,j)=>v-l[j]);assert.ok(dir.every(x=>[1,-1,10,-10].includes(x)));assert.equal(l.length,new Set(l).size);
   signatures.push(dir.slice(1).map((x,i)=>Math.abs(x)!==Math.abs(dir[i])?1:0).join(''));
  }
  keys.add(signatures.sort().join(':'));assert.ok(Number.isInteger(m.lag),k);assert.equal(a.collision(m.a,m.b,m.lag),undefined);
  for(const sw of m.switches)assert.ok(sw.turn>=0,`无效航道 ${k} ${sw.cell}`);
  const r=a.start(2,Math.floor(k/4),k%4);assert.equal(r.level,k);const before=[r.mask,r.lag,r.steps];
  assert.ok(a.trial(m,r.mask,r.lag));a.act(r,1,'spin');a.act(r,0,'undo');assert.deepEqual([r.mask,r.lag,r.steps],before);
  const path=a.solve(m,r.mask,r.lag);assert.ok(path.length<=r.steps);for(const j of path){r.crew[0].cursor=j;a.act(r,0,'spin')}
  assert.equal(a.trial(m,r.mask,r.lag),null);a.act(r,0,'preview');for(let j=0;j<500;j++)a.tick(r,1/90);assert.ok(!r.sim&&!r.success);
  a.act(r,0,'go');assert.ok(!r.sim);a.act(r,1,'go');for(let j=0;j<600;j++)a.tick(r,1/90);assert.equal(r.success,1);
 }
 assert.equal(keys.size,12);
});
for(const d of [0,1,2])test('航线三板通关 / 出错与超时 '+d,()=>{
 for(const n of [1,2,4]){
  const r=a.start(n,d,6);for(let k=0;k<19000&&!r.done;k++){for(let i=0;i<n;i++)a.bot(r,i,false);a.tick(r,1/90)}assert.equal(r.done,1);
  const f=a.start(n,d,5);while(!f.done){if(!f.sim)f.crew.forEach((_,i)=>a.act(f,i,'go'));a.tick(f,1/90)}assert.equal(f.done,-1);assert.equal(f.life,0);
 }
});
