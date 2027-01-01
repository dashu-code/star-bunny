import {match,steer} from './engine.mjs';import assert from 'node:assert/strict';import {writeFileSync} from 'node:fs';
const kinds=['追站','蹲闸','扳道'],dt=1/120;
function play(map,seed,kind,i){
 const g=match(map,seed),s=g.s,r=s.field,c=g.controls,enemy=1-i,o=s.p[enemy],decisions={},changes=[0,0];let last=r.lane;
 for(let tick=0;tick<=5400&&s.mode==='fight'&&!s.ot;tick++){
  if(tick%10===0){
   const plan=g.zoneDrive(i,2,c[i]);decisions[plan]=(decisions[plan]||0)+1;
   const a=g.zoneSegment(r);
   // 双方均可在对手贴近时冲撞；三个单招固定目的地，无预测、无扳道后追击逻辑。
   const goal=kind===0?g.zoneSpot(r):kind===1?a.gate:a.pad;
   const d=Math.hypot(o.x-s.p[i].x,o.y-s.p[i].y);
   const bump=d<173&&!o.cd&&!o.guard&&!o.stun&&!o.burst;
   steer(c[enemy],o,bump?s.p[i]:goal);c[enemy].dash=bump;
  }
  g.update(dt);
  if(r.lane!==last&&r.by>=0)changes[r.by]++;last=r.lane;
 }
 assert.ok(r.closed);const a=s.p[i].score,b=o.score;assert.equal(s.ot,a===b);
 return {map,seed,kind,i,mirror:r.mirror,a,b,changes,decisions,gates:r.idx};
}
const trials=process.argv.includes('--quick')?2:20,rows=[];
for(let map=0;map<3;map++)for(let kind=0;kind<3;kind++){
 const rr=[];for(let seed=0;seed<trials;seed++)for(let i=0;i<2;i++)rr.push(play(map,seed,kind,i));rows.push(...rr);
 const w=rr.filter(r=>r.a>r.b).length,t=rr.filter(r=>r.a===r.b).length;
 const mean=ls=>ls.reduce((s,r)=>s+r.a-r.b,0)/ls.length;
 const sides=[0,1].map(i=>mean(rr.filter(row=>row.i===i)));
 console.log(map,kinds[kind],w,t,rr.length-w-t,'差',mean(rr).toFixed(2),'两边差',sides.map(x=>x.toFixed(2)),'双零',rr.filter(q=>!q.a&&!q.b).length,'自零',rr.filter(q=>!q.a).length,'敌零',rr.filter(q=>!q.b).length,'改道',rr.reduce((n,q)=>n+q.changes[q.i],0));
 if(!process.argv.includes('--tune')){assert.ok(w>=rr.length*.7);assert.ok(t<=rr.length*.15);assert.ok(sides.every(x=>x>0))}
}
if(process.env.ZONE_DATA)writeFileSync(process.env.ZONE_DATA,JSON.stringify(rows)+'\n');
