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
  assert.ok(a.trial(m,r.mask,r.lag,r.signals));a.act(r,1,'spin');a.act(r,0,'undo');assert.deepEqual([r.mask,r.lag,r.steps],before);
  const path=a.solve(m,r.mask,r.lag,r.signals);assert.ok(path.length<=r.steps);for(const j of path){r.crew[0].cursor=j;a.act(r,0,'spin')}
  assert.equal(a.trial(m,r.mask,r.lag,r.signals),null);a.act(r,0,'preview');for(let j=0;j<500;j++)a.tick(r,1/90);assert.ok(!r.sim&&!r.success);
  a.act(r,0,'go');assert.ok(!r.sim);a.act(r,1,'go');for(let j=0;j<820;j++)a.tick(r,1/90);assert.equal(r.success,1);
 }
 assert.equal(keys.size,12);
});
for(const d of [0,1,2])test('航线三板通关 / 出错与超时 '+d,()=>{
 for(const n of [1,2,4]){
  const r=a.start(n,d,6);for(let k=0;k<19000&&!r.done;k++){for(let i=0;i<n;i++)a.bot(r,i,false);a.tick(r,1/90)}assert.equal(r.done,1);
  const f=a.start(n,d,5);while(!f.done){if(!f.sim)f.crew.forEach((_,i)=>a.act(f,i,'go'));a.tick(f,1/90)}assert.equal(f.done,-1);assert.equal(f.life,0);
 }
});

const rotate=(r,i,j)=>{r.crew[i].cursor=j;assert.ok(a.act(r,i,'spin'))};
const confirm=r=>{r.crew.forEach((_,i)=>a.act(r,i,'go'));for(let t=0;r.sim&&t<240;t++)a.tick(r,.05);assert.ok(!r.sim)};
function discuss(r){
 const m=a.maps[r.level],hands=r.crew.map((_,i)=>a.privateClues(r,i));
 assert.ok(hands.every(h=>h.some(c=>c.kind!=='free')));
 const clues=hands.flat();assert.equal(new Set(clues.map(o=>o.j)).size,m.switches.length+1);
 const plan=a.solve(m,r.mask,r.lag,clues);assert.ok(plan.length<=r.steps);
 for(const j of plan)rotate(r,j%r.crew.length,j);
 assert.equal(a.trial(m,r.mask,r.lag,clues),null);
 const [x,y]=a.tracks(m,r.mask);
 for(const path of [x,y])assert.ok(path.every((v,i)=>!i||[0,1,10].includes(Math.abs(v-path[i-1]))));
 assert.equal(a.collision(x,y,r.lag),undefined);
 assert.equal(a.gap(x,y,r.lag),clues.find(o=>o.kind==='gap').value);
}
test('维护端反例：432 局共 1296 航段，公开箭头归零 + 固定时差不再通吃，分席合签可解',()=>{
 let old=0,stages=0,wins=0;
 for(const n of [2,3,4])for(const d of [0,1,2])for(let seed=0;seed<48;seed++){
  const r=a.start(n,d,seed);
  for(let k=0;k<3;k++){
   const blind=structuredClone(r),m=a.maps[r.level];
   for(let j=0;j<m.switches.length;j++)if((blind.mask>>j&1)&&blind.steps)rotate(blind,0,j);
   if(d&&blind.steps)rotate(blind,0,m.switches.length);
   confirm(blind);if(blind.success===k+1)old++;
   discuss(r);confirm(r);assert.equal(r.success,k+1);stages++;
  }
  assert.equal(r.done,1);wins++;
 }
 console.log({old,stages,wins});assert.equal(old,0);assert.equal(stages,1296);assert.equal(wins,432);
});
test('挑战档：同一公开开局与预算，4 张图各有两套互斥的合法解集，预演不泄露私签',()=>{
 const visible=({signals,seed,...board})=>board;
 for(let level=8;level<=11;level++)for(const n of [2,3,4]){
  const m=a.maps[level],cases=Array.from({length:12},(_,k)=>a.start(n,2,level-8+4*k));
  const solutions=r=>a.catalogue(m).all.filter(p=>p.cost<=r.steps&&!a.trial(m,p.mask,p.lag,r.signals));
  const first=cases[0],A=solutions(first),other=cases.find(b=>solutions(b).every(p=>!A.includes(p)));
  assert.ok(other);assert.deepEqual(visible(first),visible(other));assert.notDeepEqual(first.signals,other.signals);
  assert.ok(A.length&&solutions(other).length);assert.ok(A.some(p=>!solutions(other).some(q=>p.mask===q.mask&&p.lag===q.lag)));
  for(const r of [first,other])a.act(r,0,'preview');assert.deepEqual(first.sim,other.sim);
  for(const r of [first,other]){a.act(r,1,'mark');discuss(r);confirm(r);assert.equal(r.success,1)}
 }
});
test('动过岔口后连轨迹也改变；碰撞含同格、对穿；中途接管会共享而不会死锁',()=>{
 assert.ok(a.collision([10,11],[11,10],0));assert.ok(a.collision([10,11,12],[1,11],0));
 for(const m of a.maps)for(const [j,q] of m.switches.entries()){
  const normal=a.tracks(m,0)[q.owner],alt=a.tracks(m,1<<j)[q.owner];assert.equal(alt.length-normal.length,q.via.length);assert.notDeepEqual(normal,alt);
 }
 for(const d of [0,1,2])for(const n of [1,2,3,4])for(const seed of [0,1,2,3,11,41]){
  const r=a.start(n,d,seed);for(let k=0;k<3;k++){
   for(let i=1;i<n;i++){
    a.bot(r,i,true);assert.ok(a.privateClues(r,i).every(c=>r.mark[c.j]===i+1));
   }
   const m=a.maps[r.level],known=r.signals.filter(c=>c.j%n===0||r.mark[c.j]);
   assert.equal(known.length,m.switches.length+1);
   const path=a.solve(m,r.mask,r.lag,known);for(const j of path)rotate(r,0,j);
   a.act(r,0,'go');for(let t=0;t<240&&!r.done&&r.success===k;t++){
    for(let i=1;i<n;i++)a.bot(r,i,true);a.tick(r,.05);
   }
   assert.equal(r.success,k+1);
  }
  assert.equal(r.done,1);
 }
});

test('只认本席航标，别的席位不能隐藏已共享的纸条；客端不含未共享的条目',()=>{
 for(let seed=0;seed<48;seed++)for(const n of [2,3,4]){
  const r=a.start(n,1,seed);
  for(let i=0;i<n;i++)assert.deepEqual(a.hints(r,i),a.privateClues(r,i));
  assert.ok(a.act(r,1,'mark'));r.crew[0].cursor=1;
  assert.equal(a.act(r,0,'mark'),false);assert.equal(r.mark[1],2);
  assert.deepEqual(a.hints(r,0).filter(o=>o.j%n===1),[r.signals[1]]);
  assert.ok(a.act(r,1,'mark'));assert.deepEqual(a.hints(r,0),a.privateClues(r,0));
 }
});
test('挑战档不是只看 1P 就能过：本人纸条不变，队友条件不同，合法解互斥',()=>{
 for(let n=2;n<=4;n++){
  let pairs=0;
  for(let level=8;level<=11;level++){
   const m=a.maps[level],catalogue=a.catalogue(m),groups=new Map();
   for(let k=0;k<catalogue.pool.length;k++){
    const r=a.start(n,2,level-8+4*k),hand=JSON.stringify(a.hints(r,0));
    const legal=catalogue.all.filter(p=>p.cost<=r.steps&&!a.trial(m,p.mask,p.lag,r.signals));
    assert.ok(legal.length);
    if(groups.has(hand)&&legal.every(p=>!groups.get(hand).includes(p))){pairs++;break}
    groups.set(hand,legal);
   }
  }
  console.log('席数、同手异解题板数',n,pairs);assert.ok(pairs>0);
 }
});
