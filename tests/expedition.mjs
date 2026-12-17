// 无浏览器、无磁盘存档。使用真实房主步进、客户端指令、快照序列化和战斗结算。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { compileContent } from '../tools/content.mjs';

const root=fileURLToPath(new URL('../src/',import.meta.url));
const read=name=>readFileSync(root+name+'.js','utf8');
const entry=read('entry/party');
const code=[entry.slice(entry.indexOf(' const rand='),entry.indexOf(' let g=')),
  read('ui/canvas'),read('characters/party'),read('modes/challenge'),read('modes/party-names'),read('core/squad'),compileContent(root),read('levels/routes'),
  read('storage/voyage').split('const vDisk=')[0],read('network/party'),
  read('modes/dock'),read('modes/expedition'),read('modes/rift'),read('modes/rift-combat')].join('\n');
// 固定随机序列，仅在本测试的私有作用域内替换。任何误写远征槽都会使测试失败。
const create=Function('Math','assert',`'use strict';
 const host=true,online=true,netReady=true,W=1200,H=660,TAU=2*Math.PI,vectorGame=false;
 const setInterval=()=>{},checkpoint=()=>assert.fail('temporary mode wrote a save');
 let dirty=false,bytes=0;
 const ws={readyState:1,bufferedAmount:0,send(msg){bytes=Math.max(bytes,Buffer.byteLength(msg))}};
 ${code}
 return {s,command,step,sync,setPartyGrade,bytes:()=>bytes,commitVoyage,riftBuy,riftFire,riftCharge,riftDash,
   riftPilotTick,riftIntercept,riftMailTick,riftBossTick,hitEnemy,maxHull,beginVoyage,phase,portResult,
   makeRun,encodeRun,decodeRun,descendRift,newRift,showRiftDock,
   setup(n,seed){s.mode=8;s.roster=seats.map(i=>i<n?i+1:0);s.ready=[1,1,1,1];start();s.v.seed=seed}
 }`);
function game(n=1,seed=451){
  const math=Object.create(Math);let rnd=seed;
  math.random=()=>((rnd=(Math.imul(rnd,1664525)+1013904223)>>>0)/4294967296);
  const g=create(math,assert);g.setup(n,seed);
  g.vote=(i,k,turn=g.s.turn)=>g.command(i,[0,0,'vote'+turn,k]);
  g.depart=k=>{g.vote(0,k);g.commitVoyage();assert.equal(g.s.phase,'count')};
  return g;
}
for(const level of [0,1,2]){
  const g=game(),s=g.s,hp=[10,8,7][level],factor=[.8,1,1.2][level];
  g.setPartyGrade(s,level);g.depart(0);
  assert.equal(s.p[0].hp,hp);assert.equal(s.fight.scale,factor);
  s.stage=5;g.beginVoyage(6,0,s.fight.run);
  assert.equal(s.boss.max,Math.round(1420*factor));
  // 同一个长篇进度切换难度，不应把临时参数写回存档。
  for(const mode of [6,7]){
    s.mode=mode;s.stage=0;s.v=g.makeRun(mode);
    const save=g.encodeRun(s.v,1);g.setPartyGrade(s,1);g.beginVoyage(0,0);
    const baseline=s.fight.scale;
    g.setPartyGrade(s,level);g.beginVoyage(0,0);
    assert.equal(s.p[0].hp,hp);assert.equal(s.fight.scale,baseline*factor);
    assert.equal(g.encodeRun(s.v,1),save);assert.equal(JSON.parse(save).length,27);
  }
}
console.log('OK  three grades: launch HP, rift boss, both campaign scales and unchanged saves');
{
  const g=game(4),s=g.s;
  g.vote(1,1);g.vote(2,2);g.vote(3,9);g.commitVoyage();assert.equal(s.phase,'dock');
  g.depart(0);assert.deepEqual(s.p.map(p=>p.arm),[0,1,2,0]);
  g.phase('play');const [p,q]=s.p,f=s.fight;
  Object.assign(p,f.mail.from);g.riftMailTick(f);assert.equal(f.mail.carrier,0);
  p.down=4;g.riftMailTick(f);assert.equal(f.mail.carrier,-1);
  Object.assign(q,f.mail.from);g.riftMailTick(f);Object.assign(q,f.mail.to);g.riftMailTick(f);g.riftMailTick(f);
  assert.equal(f.run.stamps,2);assert.equal(f.run.parcels,1);assert.ok(q.armed);
  p.hp=0;g.portResult();g.portResult();assert.equal(f.run.stamps,3);assert.equal(p.hp,1);
  g.riftBuy('repair');g.riftBuy('repair');assert.equal(p.hp,4);assert.equal(f.run.stamps,0);
  const old=s.turn,before=s.options;f.run.stamps=4;g.vote(1,0);g.riftBuy('roll');g.riftBuy('roll');
  assert.equal(f.run.stamps,2);g.vote(1,2,old);assert.equal(s.votes.length,0);
  assert.deepEqual(s.options.map(o=>o.kind),before.map(o=>o.kind));
  assert.equal(new Set([...before,...s.options].map(o=>o.chip)).size,6);
  g.depart(2);assert.equal(p.hp,s.fight.run.chips.includes('hull')?8:4);
  g.phase('play');s.paused=true;const snapshot=JSON.stringify(s);g.step(1/90);assert.equal(JSON.stringify(s),snapshot);
  s.paused=false;for(const a of s.p)a.down=5;g.step(1/90);
  assert.equal(s.deck,'receipt');assert.equal(s.failed,'全队倒下');g.descendRift();assert.equal(s.deck,'receipt');
  g.newRift();assert.equal(s.stage,0);assert.deepEqual(s.fight.run.chips,[]);
}
console.log('OK  independent loadouts, downed courier, shop, stale votes, pause, defeat and restart');
for(let arm=0;arm<3;arm++){
  const g=game();g.depart(arm);const {fight:f,p:[p]}=g.s;
  const foe=(dx,dy)=>({x:p.x+dx,y:p.y+dy,k:1,hp:200});
  const [a,b,c]=f.foes=[foe(86,0),foe(205,0),foe(90,110)];
  g.riftFire(p,a,f.foes);assert.ok(a.hp<200&&b.hp<200);assert.equal(c.hp<200,arm===0);
  if(arm===1)assert.ok(a.hp<b.hp);
  p.guard=1;assert.ok(g.riftIntercept(p,[p]));assert.ok(p.over&&p.armed);
  p.guard=0;p.dx=1;p.dy=0;p.over=0;const hp=a.hp;g.riftDash(p);g.riftPilotTick(p,1/90,0);
  assert.ok(!p.armed&&a.hp<hp);
  Object.assign(p,{x:f.cells[0].x,y:f.cells[0].y,burst:.1});g.riftPilotTick(p,1/90,0);
  assert.ok(f.cells[0].t>0&&p.armed);
}
{
  const g=game(),s=g.s;g.depart(0);s.stage=5;g.beginVoyage(6,0,s.fight.run);
  const f=s.fight,p=s.p[0],boss=s.boss;
  for(let i=0;i<2;i++){
    g.hitEnemy(boss,9999);g.riftBossTick(f,boss,1/90,s.p);assert.ok(f.lock);
    const hp=boss.hp;g.hitEnemy(boss,9999);assert.equal(boss.hp,hp);
    Object.assign(p,f.mail.from);g.riftMailTick(f);Object.assign(p,f.mail.to);g.riftMailTick(f);
    assert.ok(!f.lock&&!f.mail);
  }
  assert.equal(f.run.parcels,2);
}
console.log('OK  weapon geometry, charged dashes, capacitors and two boss delivery locks');
{
  const g=game(2),s=g.s;g.depart(1);
  const run=s.fight.run;run.lap=1;s.stage=5;g.beginVoyage(6,0,run);
  const f=s.fight, [p,q]=s.p;
  f.phase=1;g.hitEnemy(s.boss,9999);g.riftBossTick(f,s.boss,1/90,s.p);
  const time=s.time;Object.assign(p,f.mail.from);g.riftMailTick(f);Object.assign(p,f.mail.to);g.riftMailTick(f);
  assert.ok(f.lock);assert.equal(s.time,time);
  Object.assign(q,f.mail.to);g.riftMailTick(f);assert.ok(!f.lock);assert.equal(s.time,time+6);
  f.phase=1;g.riftBossTick(f,s.boss,1/90,s.p);q.down=5;
  Object.assign(p,f.mail.from);g.riftMailTick(f);Object.assign(p,f.mail.to);g.riftMailTick(f);
  assert.ok(!f.lock);assert.equal(s.time,time+12);
  g.phase('play');s.time=.005;g.step(1/90);assert.equal(s.failed,'派送超时');
}
console.log('OK  deep-run double signature, emergency solo delivery, timer and timeout');
let peak=0;
for(const n of [1,2,3,4]){
  const g=game(n),s=g.s;
  // 投票时是真人席位，战斗时交回游戏已有的掉线 AI，不改伤害、生命或结束条件。
  for(let j=0;j<6;j++){
    for(const p of s.p){p.id=p.i+1;g.vote(p.i,p.i%3)}
    if(j&&s.fight.run.stamps>=3)g.riftBuy('repair');
    g.depart(0);for(const p of s.p)p.id=0;
    for(let t=0;t<90*150&&s.phase!=='dock';t++){
      g.step(1/90);if(t%3===0)g.sync();
    }
    assert.equal(s.phase,'dock',`${n}P stuck in room ${j}`);assert.equal(s.failed,'');
    assert.equal(s.deck,j===5?'receipt':'fork');
  }
  const run=s.fight.run,kept=run.chips.slice(-2);assert.equal(run.chips.length,5);assert.ok(run.parcels>=2);
  g.descendRift();assert.deepEqual(run.chips,kept);assert.equal(run.lap,1);assert.equal(s.spares,0);
  assert.equal(s.deck,'armory');s.p[0].id=1;g.depart(2);assert.equal(s.p[0].hp,g.maxHull());
  assert.ok(s.fight.intensity>1);peak=Math.max(peak,g.bytes());
}
assert.ok(peak>0&&peak<32768);console.log('OK  1–4 seats, 6 rooms, deep run, sampled peak snapshot:',peak,'bytes');
for(const mode of [6,7]){
  const g=game(),s=g.s;s.mode=mode;s.v=g.makeRun(mode);const text=g.encodeRun(s.v,1);
  for(const kind of [0,1,2,3,4,6]){
    g.beginVoyage(kind,0);g.phase('play');for(let t=0;t<450;t++)g.step(1/90);
    assert.equal(s.fight.run,undefined);assert.equal(g.encodeRun(s.v,1),text);
  }
  assert.equal(JSON.parse(text).length,27);assert.equal(g.encodeRun(g.decodeRun(text,mode).v,1),text);
}
console.log('OK  existing campaigns still simulate without rift rules and retain 27-number saves');
