// 对提交的完整批次做独立核对。不会把这份快照测试当成重新运行浏览器。
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>JSON.parse(readFileSync(new URL('evidence/first-garden/'+name+'.json',import.meta.url)));
function matrix(rows,modes,repeat=3){
 const keys=[];
 for(const w of [844,1366])for(const mode of modes)for(let n=1;n<=repeat;n++)keys.push([w,w===844?390:768,mode,n].join('/'));
 assert.deepEqual(rows.map(r=>[r.w,r.h,r.mode,r.n??1].join('/')).sort(),keys.sort());
}
function passage(t,native){
 assert(Number.isFinite(t.firstMove)&&t.firstMove>=0);
 for(const phase of [t.walk,t.enter,t.exit]){
  assert(phase.n>0&&phase.max>=phase.p95&&phase.p95>0);
  if(native)assert(phase.p95<=50);
 }
 for(const side of [t.enter,t.exit]){
  assert(side.ms>=390&&side.ms<=730);if(native)assert(side.max<=200);
 }
}
for(const renderer of ['iris','soft']){
 const native=renderer==='iris';
 test(renderer+' 原 passages 四档×三次新进程×三站，逐段而非总平均',()=>{
  const rows=read(renderer+'-b');matrix(rows,[2,3]);
  for(const run of rows){
   assert.equal(run.blankReady,false);assert.match(run.device,native?/Iris.*D3D11/:/SwiftShader/);
   assert.deepEqual(run.trips.map(t=>t.id),[-1,1,0]);
   for(const t of run.trips)passage(t,native);
  }
 });
 test(renderer+' 新旧对照：原尺寸、花园第一次只建一张，回街后直接复用',()=>{
  const old=read('door-'+renderer+'-before'),now=read('door-'+renderer+'-b');
  matrix(old,[2]);matrix(now,[2]);
  for(const row of now){
   const prior=old.find(x=>x.w===row.w&&x.n===row.n);
   assert.equal(prior.device,row.device);assert.deepEqual(prior.trips[0].builds.map(x=>x.site),[0,-1]);
   assert.deepEqual(row.trips.map(t=>t.pass),['cold','return']);
   assert.deepEqual(row.trips.map(t=>t.builds.map(x=>x.site)),[[-1],[]]);
   const [first,again]=row.trips,plate=first.builds[0];
   assert.equal(plate.scale,prior.trips[0].builds[1].scale);
   assert(plate.at>=first.click&&plate.at<first.blend.at&&first.backOnStreet<=again.click);
   for(const t of row.trips){
    assert(t.blend.calls>0&&t.blend.at<t.leave&&t.leave<t.backOnStreet);
    passage(t,native);
   }
  }
 });
}
test('初次推镜中途退至街道、重新进园，2D / 3D 均可操作',()=>{
 const turns=read('turn');matrix(turns,[2,3],1);
 for(const t of turns)assert(t.before>0&&t.before<=t.peak&&t.peak<1&&t.after===0&&t.reenter===1);
});
