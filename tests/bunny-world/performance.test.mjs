// 保存的首批复验数据也走相同门槛。不能通过删首趟或缺席的软件/硬件测量来改变判定。
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
for(const platform of ['soft','iris'])for(const version of ['base','new'])test(`三次冷入 × 视口 × 视角：${platform}/${version}`,()=>{
 const samples=JSON.parse(readFileSync(new URL(`evidence/passages/${platform}-${version}.json`,import.meta.url)));
 assert.equal(samples.length,12);
 for(const w of [844,1366])for(const mode of [2,3]){
  const runs=samples.filter(r=>r.w===w&&r.mode===mode);
  assert.deepEqual(runs.map(r=>r.n),[1,2,3]);
  for(const run of runs){
   assert.equal(run.h,w===844?390:768);
   assert.equal(run.blankReady,false);assert.ok(run.firstFrame>0&&run.startup.n>0);
   assert.match(run.device,platform==='soft'?/SwiftShader/:/Intel.*Direct3D11/);
   assert.deepEqual(run.trips.map(t=>t.id),[-1,1,0]);
   for(const t of run.trips){
    assert.ok(Number.isFinite(t.firstMove));
    for(const part of [t.walk,t.enter,t.exit]){
     assert.ok(part.n>0&&part.max>=part.p95&&part.p95>0);
     if(version==='new'&&platform==='iris')assert.ok(part.p95<=50);
    }
    if(version==='new')for(const segment of [t.enter,t.exit]){
     assert.ok(segment.ms>=390&&segment.ms<=730);
     if(platform==='iris')assert.ok(segment.max<=200);
    }
   }
  }
 }
});
