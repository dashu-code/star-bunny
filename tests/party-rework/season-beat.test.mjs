import {load} from './probe.mjs';import {test} from 'node:test';import assert from 'node:assert/strict';
const g=load('garden','greenhouse','gardenHouse'),m=load('music','ensemble','musicEnsemble');
for(const d of [0,1,2])test('温室轮转、争格、通关、失败 '+d,()=>{
 for(const n of [1,2,3,4])for(const seed of [1,2,3]){
  const r=g.start(n,d,seed),rev=r.serial;assert.ok(g.act(r,0,'place',rev));const water=r.water;assert.ok(!g.act(r,1%n,'place',rev));assert.equal(water,r.water);
  const other=r.crew[1%n];Object.assign(other,{x:1,y:1,rot:0});assert.ok(!g.act(r,1%n,'place'));assert.equal(water,r.water);
  while(!r.done){g.tick(r,.25);g.bot(r,r.turn)}assert.equal(r.done,1,`${n}P/${seed} 订单 ${r.stars}`);
  const f=g.start(n,d,seed);while(!f.done)g.tick(f,.25);assert.equal(f.done,-1);
 }
});
for(const d of [0,1,2])test('节奏校准、交接、长按、延迟 180ms、乱按不通关 '+d,()=>{
 assert.notDeepEqual(...m.patterns[d]);assert.equal(m.calibrate([.08,.1,.092,.78,-.63]),.092);
 for(const n of [1,2,4])for(const action of ['bot','lag','none','hold','spam']){
  const r=m.start(n,d,n+8);let count=0;
  while(!r.done){
   for(let i=0;i<n;i++){
    if(action==='bot')m.bot(r,i);
    if(action==='hold')m.play(r,i,true);
    if(action==='spam'&&count%4===0)m.play(r,i,!r.crew[i].pressed);
    if(action==='lag'){
     const t=r.t-.18,p=r.crew[i],note=r.notes[p.holding];
     if(p.pressed){if(!note||t>=note.at+note.hold)m.play(r,i,false,t)}else if(r.notes.some(o=>o.i===i&&!o.grade&&t>=o.at&&t<o.at+.05))m.play(r,i,true,t);
    }
   }
   m.tick(r,1/90);count++;
  }
  assert.equal(r.done,['bot','lag'].includes(action)?1:-1,action+' '+n+'P');if(r.done===1)assert.equal(r.hits,r.notes.length);
 }
});
test('错过上一拍后仍能准时踩到重叠窗的下一拍，迟到漏判不清第二个长按',()=>{
 const r=m.start(1,2,0);r.notes=[{i:0,at:2,grade:0,hold:0},{i:0,at:2.116,grade:0,hold:.55}];r.t=2.09;
 assert.ok(m.play(r,0,true));assert.equal(r.crew[0].holding,1);m.tick(r,.44);assert.equal(r.notes[0].grade,-1);assert.equal(r.crew[0].holding,1);
 r.t=2.666;assert.ok(m.play(r,0,false));assert.equal(r.notes[1].grade,1);
});

test('无花无单时无副作用；有效采花只补一次水，旧轮次与越权无效',()=>{
 const r=g.start(2,1,0),before=structuredClone(r);assert.equal(r.water,15);
 assert.equal(g.act(r,0,'harvest'),false);assert.deepEqual(r,before);
 assert.ok(g.act(r,0,'place'));const water=r.water;Object.assign(r.crew[1],{x:1,y:1});
 assert.ok(!g.act(r,0,'harvest'));assert.ok(g.act(r,1,'harvest',2));assert.equal(r.water,water+4);assert.equal(r.serial,3);
 assert.equal(r.beds[7],null);assert.ok(r.beds[8]);const after=structuredClone(r);
 assert.ok(!g.act(r,0,'harvest',2));assert.ok(!g.act(r,0,'harvest',3));assert.deepEqual(r,after);
});
test('先交合法订单，即使光标空；AI 缺水也须走到有花的位置，合法结算后空圃仍可继续',()=>{
 const r=g.start(2,1,0);r.beds.splice(0,3,...[0,1,2].map(crop=>({owner:0,crop,born:0,honey:true})));
 r.water=2;assert.ok(g.act(r,0,'harvest'));assert.equal(r.water,5);assert.equal(r.stars,2);assert.equal(r.beds.filter(Boolean).length,0);
 r.beds[35]={crop:2,born:0,honey:false,owner:0};r.water=0;r.auto=1;assert.ok(g.bot(r,1));
 assert.equal(r.water,4);assert.equal(r.beds[35],null);assert.equal(r.serial,3);assert.equal(r.crew[1].x,5);assert.equal(r.crew[1].y,5);
 const x=g.start(2,2,1);x.crew[1].shape=3;x.water=0;x.beds.splice(0,3,...[0,1,2].map(crop=>({owner:0,crop,born:0,honey:true})));
 assert.ok(g.act(x,0,'harvest'));assert.equal(x.irrigated,2);assert.equal(x.water,5);assert.ok(!g.act(x,1,'harvest'));assert.equal(x.water,5);
 x.auto=1;assert.ok(g.bot(x,1));assert.equal(x.serial,3);assert.equal(x.water,0);
});
