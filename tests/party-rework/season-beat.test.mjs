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
