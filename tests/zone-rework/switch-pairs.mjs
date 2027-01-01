// 同一局面双方都运行同档驾驶。试验席只在返回 switch 时拒绝扳道，其余包括冲撞、盾与冷却不变。
import {match,steer} from './engine.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const [from='0',count='60',path]=process.argv.slice(2);
function trial(map,seed,disabled){
 const g=match(map,seed),s=g.s,r=s.field,c=g.controls,order=[seed%2,1-seed%2],calls=[0,0],flips=[0,0];
 for(let t=0;t<=5400&&s.mode==='fight'&&!s.ot;t++){
  if(t%10===0)for(const i of order){
   const plan=g.zoneDrive(i,2,c[i]);
   if(plan==='switch'){
    calls[i]++;
    if(i===disabled)steer(c[i],s.p[i],g.zoneSpot(r,Math.min(.39,g.zoneETA(r))));
   }
  }
  const before=r.lane,k=r.idx;g.update(1/120);
  if(k===r.idx&&r.lane!==before&&r.by>=0)flips[r.by]++;
 }
 assert.equal(r.clock,45);const reject=s.p[disabled].score,full=s.p[1-disabled].score;
 return {map,seed,disabled,full,reject,calls,flips};
}
assert.ok(Number.isSafeInteger(+from)&&+from>=0&&Number.isSafeInteger(+count)&&+count>0);
const rows=[];
for(let map=0;map<3;map++){
 const group=[];
 for(let seed=+from;seed<+from+(+count);seed++)for(let i=0;i<2;i++)group.push(trial(map,seed,i));
 rows.push(...group);
 const regular=group.filter(r=>r.calls[1-r.disabled]).length;
 const win=group.filter(v=>v.reject>v.full).length,tie=group.filter(v=>v.reject===v.full).length;
 const avg=group.reduce((a,b)=>a+b.reject-b.full,0)/group.length;
 const flip=[0,1].map(k=>group.reduce((a,b)=>a+b.flips[b.disabled^k],0));
 console.log('map',map,'拒绝方 胜 平 负',win,tie,group.length-win-tie,'平均差',+avg.toFixed(2),'实际扳手 拒/全',flip,'完整方主动决策局数',regular);
 if(+count>=60){
  // 既不能靠取消主动决策来打平，也不能以单一站桩明显压倒对手。两批都逐图检查。
  assert.ok(regular>=group.length*.75&&flip[1]>flip[0]);
  assert.ok(win/(group.length-tie)<.6&&avg<4);
 }
}
if(path)writeFileSync(path,JSON.stringify(rows)+'\n');
