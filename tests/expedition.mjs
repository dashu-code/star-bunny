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
  read('storage/voyage').split('const vDisk=')[0],read('network/state'),read('network/party'),
  read('modes/dock'),read('modes/expedition'),read('modes/rift'),read('modes/rift-contracts'),read('modes/rift-builds'),read('modes/rift-combat')].join('\n');
// 固定随机序列，仅在本测试的私有作用域内替换。任何误写远征槽都会使测试失败。
const create=Function('Math','assert',`'use strict';
 const host=true,online=true,netReady=true,W=1200,H=660,TAU=2*Math.PI,vectorGame=false;
 const setInterval=()=>{},checkpoint=()=>assert.fail('temporary mode wrote a save');
 let dirty=false,bytes=0;
 const ws={readyState:1,bufferedAmount:0,send(msg){bytes=Math.max(bytes,Buffer.byteLength(msg))}};
 ${code}
 return {s,command,step,sync,riftContractTick,get answer(){return riftAnswer},riftFields,riftFamily,riftHunter,riftSets,riftChips,wound,salvage,setPartyGrade,bytes:()=>bytes,commitVoyage,riftBuy,riftFire,riftCharge,riftDash,
   riftPilotTick,riftIntercept,riftMailTick,riftBossTick,hitEnemy,maxHull,beginVoyage,phase,portResult,
   makeRun,encodeRun,decodeRun,descendRift,newRift,showRiftDock,
   setup(n,seed){s.mode=8;s.roster=seats.map(i=>i<n?i+1:0);s.ready=[1,1,1,1];start();s.v.seed=seed;s.fight.run.mirage=!!(seed%2)}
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
// 新武器的攻击方式不能只换名字：背后目标、聚怪、换靶、场效刷新、巢核豁免。
for(const arm of [3,4,5]){
  const g=game(),s=g.s;assert.equal(s.options.length,6);g.depart(arm);
  const [p]=s.p,f=s.fight;
  const foe=(id,dx,k=1)=>({id,x:p.x+dx,y:p.y,k,hp:300});
  const [a,b,c,nest]=f.foes=[foe(1,110),foe(2,177),foe(3,-86),foe(4,159,4)];
  g.riftFire(p,a,f.foes);assert.ok(a.hp<300);assert.equal(c.hp<300,arm===3);
  if(arm===4){assert.ok(b.hp<300&&b.x<p.x+177)}
  if(arm===5){
    g.riftFire(p,b,f.foes);assert.equal(p.tags,1);
    for(let j=0;j<3;j++)g.riftFire(p,b,f.foes);
    assert.equal(p.tags,0);assert.ok(a.hp<294);
  }
  p.dx=1;p.dy=0;
  for(let j=0;j<2;j++){g.riftCharge(p);g.riftDash(p)}
  assert.equal(f.fields.length,1);assert.equal(f.fields[0].kind,['orbit','well','hive'][arm-3]);
  const hp=a.hp+b.hp+c.hp;
  s.bolts=[{x:p.x,y:p.y}];g.riftFields(f,1/90);
  assert.ok(a.hp+b.hp+c.hp<hp);if(arm===3)assert.equal(s.bolts.length,0);
  for(let tick=0;tick<730;tick++)g.riftFields(f,1/90);
  assert.equal(f.fields.length,0);assert.equal(nest.hp,300);
}
console.log('OK  ring, implosion, stacking marks, capped fields, expiry and protected nests');
{
  const g=game(2),s=g.s;g.vote(1,5);g.depart(3);
  const run=s.fight.run,[p,q]=s.p;
  assert.deepEqual([p.arm,q.arm],[3,5]);assert.equal(Object.keys(g.riftChips).length,18);
  const all=Object.values(g.riftSets).flatMap(v=>v[1]);
  assert.deepEqual(all.sort(),Object.keys(g.riftChips).sort());
  for(const chip of all){
    run.chips=[chip];run.reroll=false;run.stamps=3;s.stage=2;g.showRiftDock(run,'fork');
    const offered=s.options.map(a=>a.chip);
    assert.ok(offered.some(k=>g.riftFamily(k)===g.riftFamily(chip)));
    g.riftBuy('anchor');assert.ok(!run.forge);g.riftBuy('roll');
    assert.equal(new Set([...offered,...s.options.map(a=>a.chip),chip]).size,7);
  }
  run.stamps=9;g.riftBuy('missing');g.riftBuy('turbo');g.riftBuy('anchor');
  assert.equal(run.stamps,5);assert.equal(run.forge,'turbo');
  const start=(chips,risk=0)=>{run.chips=chips;g.beginVoyage(1,risk,run);return s.fight};
  let f=start(['shell','mirror','wake','blade']);
  const hp=p.hp;g.wound(p);assert.equal(p.hp,hp);assert.ok(!p.shell);
  p.inv=0;g.wound(p);assert.equal(p.hp,hp-1);
  p.guard=1;p.sd=4.6;g.riftPilotTick(p,1/90,0);assert.ok(q.inv>1);assert.equal(p.sd,2.3);
  p.burst=.15;p.dx=1;g.riftDash(p);assert.ok(f.fields.some(a=>a.kind==='trail'));
  Object.assign(p,{x:f.cells[0].x,y:f.cells[0].y});g.riftPilotTick(p,1/90,1);
  assert.equal(p.sd,0);assert.equal(f.cells[0].t,4);
  f=start(['express','cargo']);q.sd=4;
  p.x=f.mail.from.x+92;p.y=f.mail.from.y;g.riftMailTick(f);assert.equal(f.mail.carrier,0);
  Object.assign(p,f.mail.to);g.riftMailTick(f);assert.equal(run.stamps,8);assert.equal(q.sd,0);
  assert.ok(p.armed&&q.armed&&f.fields.some(a=>a.kind==='post'));
  f=start(['hail','nova','cell','spark','cycle','cross'],2);
  assert.ok(p.armed&&p.over===5);
  const bounty=f.foes.find(e=>e.bounty);assert.ok(bounty);
  const nearby={x:bounty.x,y:bounty.y+70,hp:500,k:1,id:10};f.foes.push(nearby);
  g.riftHunter(bounty,p,0);assert.equal(s.ground.length,3);assert.equal(s.bolts.length,12);
  g.hitEnemy(bounty,10000);g.salvage();g.salvage();assert.equal(run.stamps,10);assert.equal(nearby.ice,1.6);
  const before=nearby.hp;p.over=0;g.riftCharge(p);assert.equal(nearby.hp,before-44);
  p.rounds=5;g.riftFire(p,nearby,[nearby]);assert.ok(s.fx.some(a=>a.msg==='星火'));
  run.forge='anchor';f=start([]);assert.equal(f.fields[0].kind,'turret');
  run.forge='hunter';f=start([]);p.arm=2;
  const damage=d=>{const e={x:p.x+d,y:p.y,k:1,hp:120};g.riftFire(p,e,[e]);return 120-e.hp};
  assert.ok(damage(300)>damage(200)&&damage(200)>damage(100));
}
console.log('OK  all 18 chips, directed offers, six set triggers, exclusive workshop and bounty paid once');
for(const mirage of [false,true]){
  const g=game(2),s=g.s;g.depart(4);const run=s.fight.run;run.mirage=mirage;run.forge='anchor';s.stage=5;
  g.beginVoyage(6,0,run);const f=s.fight,b=s.boss;
  f.phase=2;f.beat=0;g.riftBossTick(f,b,1/90,s.p);
  assert.equal(!!f.ghost,mirage);assert.equal(f.beams.length,2);
  assert.equal(f.beams[0].vertical===f.beams[1].vertical,mirage);
  if(mirage){assert.equal(f.ghost.x+b.x,1200);assert.equal(f.ghost.y+b.y,668)}
  g.phase('play');g.portResult();g.descendRift();assert.equal(run.mirage,!mirage);assert.equal(run.forge,null);
}
console.log('OK  distinct boss volleys, opposite orbit, alternating deep boss and forge reset');
{
  const g=game(2),s=g.s;g.depart(4);const run=s.fight.run;
  s.stage=2;g.beginVoyage(7,0,run);const f=s.fight,[p,q]=s.p;
  assert.equal(new Set(f.gates.map(a=>a.x)).size,6);
  Object.assign(p,f.gates[0]);g.riftContractTick(f,1/90,s.p);assert.equal(f.part,0);
  p.burst=.1;
  for(const gate of f.gates){Object.assign(p,gate);g.riftContractTick(f,1/90,s.p)}
  assert.equal(f.part,6);assert.ok(p.armed);
  g.beginVoyage(8,0,run);const room=s.fight;
  const dwell=seconds=>{for(let i=0;i<90*seconds;i++)g.riftContractTick(room,1/90,s.p)};
  const pad=ok=>room.quiz.nodes.find(n=>(n.value===g.answer)===ok);
  const stand=(p,node)=>{p.x=node.x;p.y=node.y};
  assert.ok(!('answer' in room.quiz));
  q.id=0;stand(q,pad(true));dwell(2);assert.equal(room.part,0,'bot does not solve for humans');
  stand(p,pad(false));dwell(1.3);assert.equal(room.part,0);assert.equal(s.ground.length,1);
  for(let j=0;j<4;j++){
    assert.equal(new Set(room.quiz.nodes.map(n=>n.value)).size,3);
    assert.ok(pad(true));stand(p,pad(true));dwell(room.quiz.wait+1.22);assert.equal(room.part,j+1);
  }
}
for(const kind of [7,8]){
  const g=game(),s=g.s;g.depart(4);s.stage=2;g.beginVoyage(kind,1,s.fight.run);s.p[0].id=0;
  for(let i=0;i<90*90&&s.phase!=='dock';i++)g.step(1/90);
  assert.equal(s.deck,'fork');assert.equal(s.failed,'');
}
console.log('OK  six dash gates, human-only cipher, wrong-answer warning and bot takeover');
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
