// 用同一真实出生局面分岔。每秒 120 次规则步进，12 次输入，可按墙钟原速重放。
import {match,steer} from './engine.mjs';
import {writeFileSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
const round=v=>Math.round(v*100)/100;
async function play(map,seed,attacker,throwIt,counter,live=false){
 const g=match(map,seed),{s,controls:c}=g,r=s.field,defender=1-attacker;
 const picks=[],keys=[],gates=[],throws=[],counters=[],log=[],start=performance.now();
 const points=()=>s.p.map(o=>o.score),bank=()=>r.bank.map(round);
 let last='',fx=0;
 for(let tick=0;tick<5400;tick++){
  if(!(tick%10)){
   if(live)await wait(Math.max(0,start+tick*1000/120-performance.now()));
   for(const i of [seed%2,1-seed%2]){
    const plan=g.zoneDrive(i,2,c[i]);
    if(plan==='switch'&&i===attacker&&throwIt)picks.push([tick,r.idx]);
    if(plan==='switch'&&(i===defender||!throwIt))steer(c[i],s.p[i],g.zoneSpot(r,Math.min(.39,g.zoneETA(r))));
    // 同一回切局面，仅对照守方看见回切后开/不开盾。其它时刻仍走正常决策。
    if(i===defender&&counter==='noBlock'&&r.by===attacker&&s.p[attacker].burst)c[i].block=false;
   }
   keys.push([tick,...c.flatMap(v=>[v.x,v.y,+v.dash,+v.block])]);
  }
  const k=r.idx,lane=r.lane,before=points(),pending=bank();g.update(1/120);
  if(k!==r.idx||r.closed){const after=points();gates.push({tick,k,lane,pending,paid:after.map((a,i)=>a-before[i]),after})}
  if(k===r.idx&&lane!==r.lane&&r.by>=0)throws.push({tick,k,by:r.by,lane:r.lane,pending,before});
  for(const [id,kind,x,y,line,color] of s.fx)if(id>fx){fx=id;if(kind==='bump'&&line.includes('反击')&&color===(defender?'blue':'red'))counters.push({tick,k,line,x,y})}
  const key=[r.idx,r.owner,r.by].join('.');if(last!==key){last=key;log.push([tick,r.idx,r.owner,...bank()])}
 }
 if(live)await wait(Math.max(0,start+45000-performance.now()));
 assert.ok(r.closed);assert.deepEqual(points(),[0,1].map(i=>gates.reduce((a,b)=>a+b.paid[i],0)));
 return {map,seed,attacker,throwIt,counter,picks,duration:live?round(performance.now()-start):null,score:points(),gates,throws,counters,log,keys};
}
function reversal(a){
 const i=a.attacker,j=1-i;
 return a.throws.find(t=>t.by===i&&a.picks.some(([tick,k])=>k===t.k&&tick<=t.tick&&t.tick-tick<30)&&t.before[i]+t.pending[i]<t.before[j]+t.pending[j]&&a.gates[t.k].after[i]>a.gates[t.k].after[j]);
}
const win=(r,i)=>r.score[i]>r.score[1-i];
const live=process.argv.includes('--realtime'),out=[];
// 0–59 的对照与下面展示回合分开。示例专选能把得失看清的局，不作胜率统计。
for(const [map,seed,i,reason] of [[0,3,0,'反超'],[0,55,0,'盾反'],[1,3,0,'反超'],[1,11,0,'盾反'],[2,14,1,'反超'],[2,90,1,'盾反']]){
 const parry=reason==='盾反';
 const [a,b]=await Promise.all([play(map,seed,i,true,false,live),play(map,seed,i,parry,parry?'noBlock':false,live)]);
 const gate=parry?a.throws.find(t=>t.by===i&&a.counters.some(x=>x.k===t.k&&x.tick>t.tick&&x.tick<t.tick+113)):reversal(a);
 assert.ok(gate);assert.ok(win(a,parry?1-i:i)&&win(b,parry?i:1-i));
 const first=a.keys.findIndex((row,k)=>row.some((v,j)=>v!==b.keys[k][j]));
 assert.ok(first>=0);assert.deepEqual(a.keys.slice(0,first),b.keys.slice(0,first));
 if(live)for(const r of [a,b])assert.ok(r.duration>=44950&&r.duration<45600,r.duration);
 console.log(reason,map,seed,'第',gate.k+1,'段',a.score,b.score,'分歧帧',a.keys[first][0],'耗时',a.duration,b.duration);
 out.push({reason,gate,first:a.keys[first][0],a,b});
}
if(live)writeFileSync(new URL('evidence/cutback.json',import.meta.url),JSON.stringify(out)+'\n');
