// Run the same compiler and browser fragments as the package. Only a disposable copy is mutated.
import './module-store.mjs';
import './hub.mjs';
import './difficulty.mjs';
import './expedition.mjs';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { catalog, compileLocal, compileRules, readGames, source } from '../tools/modules.mjs';
import { compileContent } from '../tools/content.mjs';
import { inventory, scaffold } from '../tools/games.mjs';

const read = f => readFileSync(join(source,f),'utf8');
const makeDuel = Function('app',`'use strict';
 const $=id=>id==='app'?app:null, s={round:1,p:[{x:120,y:180},{x:920,y:415}],t:45}, W=1200,H=660,TAU=Math.PI*2;
 const dxy=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const keys=new Set(), finger=null, initAudio=()=>{}, calls=[], skill=action=>calls.push(action);
 const C={getBoundingClientRect:()=>({left:44,top:0,width:712,height:358}),setPointerCapture(){}};
 let stageAspect=1;
 ${catalog()}${read('modes/objectives.js')}${compileRules('duel')}
 return {s,duelRules,roundSetup,objectiveTick,ringKey,ringAxis,ringPad,keys,calls,
   ringZoom,ringFieldY,ringTouch,resize(aspect){stageAspect=aspect}};`);
const duel=makeDuel(null);
for(const i of [1,2,3,5,6,7]) {
  duel.s.order=[i];duel.roundSetup();duel.objectiveTick(1/120);
  assert.ok(Object.keys(duel.s.field).length);
}
assert.equal(typeof duel.duelRules[0].pick,'function');
duel.s.order=[8];duel.roundSetup();assert.ok(duel.s.p.every(p=>p.hp===120));
assert.equal(typeof duel.duelRules[8].tick,'function');
const order = duel.duelRules[4].schedule(5);
assert.equal(order.length,9);
assert.deepEqual(order.slice(0,7).sort(),[0,1,2,3,5,6,7]);
assert.notEqual(order[6],order[7]);
console.log('OK  duel rules, objective ticks and shuffle bag');

assert.equal(duel.ringPad.map(row=>row[1]).join(''),'WJKLUIO');
const keysFor={leap:['KeyW','ArrowUp'],slash:['KeyJ','Space'],heavy:['KeyK'],block:['KeyL','KeyE'],
  dash:['KeyU','ShiftLeft','ShiftRight'],power:['KeyI','KeyQ'],nova:['KeyO','KeyR']};
duel.s.rule=8;duel.s.mode='fight';
for(const [action,codes] of Object.entries(keysFor)) for(const code of codes) {
  duel.calls.length=0;let prevented=0;
  assert.equal(duel.ringKey({code,repeat:false,preventDefault:()=>prevented++}),true,code);
  assert.deepEqual(duel.calls,[action],code);assert.equal(prevented,1,code);
}
duel.keys.clear();duel.calls.length=0;let prevented=0;
assert.equal(duel.ringKey({code:'KeyJ',repeat:true,preventDefault:()=>prevented++}),true);
assert.deepEqual(duel.calls,[]);assert.equal(duel.keys.size,0);assert.equal(prevented,1);
duel.s.rule=7;prevented=0;
assert.equal(duel.ringKey({code:'KeyW',repeat:false,preventDefault:()=>prevented++}),false);
assert.equal(prevented,0);assert.deepEqual(duel.calls,[]);
duel.s.rule=8;duel.s.mode='count';duel.keys.clear();prevented=0;
assert.equal(duel.ringKey({code:'KeyJ',repeat:false,preventDefault:()=>prevented++}),true);
assert.deepEqual(duel.calls,[]);assert.equal(prevented,1);
const c={};duel.ringAxis(c);assert.equal(c.held,true);
duel.ringKey({code:'Space',repeat:false,preventDefault:()=>{}});
duel.keys.delete('KeyJ');duel.ringAxis(c);assert.equal(c.held,true);
duel.keys.delete('Space');duel.ringAxis(c);assert.equal(c.held,false);
console.log('OK  duel 8 key bindings, repeat guard, countdown hold and axis release');

// 只放大擂台内部，拖动还原到同一场地；底部七格按画板而非整个屏幕命中。
const solo=makeDuel({});solo.resize(1.1);assert.equal(solo.ringZoom(),1);
for(const [aspect,zoom] of [[1,1],[.75,1],[1.06,1.06],[1.2,1.1]]){
  duel.resize(aspect);
  assert.equal(duel.ringZoom(),zoom);
  for(const y of [90,335,463,536]){
    const screenY=90+(y-90)*zoom;
    assert.ok(screenY<581 && Math.abs(duel.ringFieldY(screenY)-y)<1e-8);
  }
}
duel.resize(712*660/(358*1200));duel.s.mode='fight';duel.calls.length=0;
const tap=(cell,y)=>duel.ringTouch({clientX:44+(cell+.5)*712/7,clientY:y*358/660,pointerId:7});
assert.equal(tap(0,580),false);
for(let i=0;i<7;i++)assert.equal(tap(i,620),true);
assert.deepEqual(duel.calls,['leap','slash','heavy','block','dash','power','nova']);
console.log('OK  arena field scale, touch coordinates and seven fixed skill pads');

const work=mkdtempSync(join(tmpdir(),'StarBunny-modules-'));
try {
  for (const directory of ['games','minigames']) cpSync(join(source,directory),join(work,directory),{recursive:true});
  const rows=inventory(work);
  assert.equal(new Set(rows.map(g=>g.id)).size,rows.length);
  assert.throws(()=>scaffold('local','../bad','非法',work));
  assert.throws(()=>scaffold('local','ball','不能覆盖',work));
  const id='test-local-'+Date.now();
  scaffold('local',id,'测试反应 '+id,work);
  assert.throws(()=>scaffold('local',id,'不能覆盖',work));
  const path=scaffold('puzzle','test-pulse-'+Date.now(),'脉冲 '+id,work);
  const puzzleId=path.split('/').at(-2);
  const games=readGames(work);
  const api=Function(catalog(games)+compileLocal(work,games)+read('modes/directory.js')+
    read('entry/main.js').split('const initialRoute=')[0]+'return {gameDirectory,mainRoute,localGames}')();
  assert.equal(typeof api.localGames[id],'function');
  const item=api.gameDirectory('file').find(a=>a.id==='solo').items.find(g=>g.id===id);
  assert.equal(item.href,'#game/'+id);
  assert.deepEqual(api.mainRoute(item.href,'file'),{screen:'local',choice:id});
  assert.equal(api.mainRoute(item.href,'guest').screen,'hub');
  assert.equal(api.mainRoute('#game/not-registered','file').screen,'hub');
  const manifest=join(work,'games',id,'game.json');
  const custom=JSON.parse(readFileSync(manifest,'utf8'));
  writeFileSync(manifest,JSON.stringify({...custom,section:'relax'}));
  const updated=Function(catalog(readGames(work))+read('modes/directory.js')+'return gameDirectory("file")')();
  assert.deepEqual(updated.filter(a=>a.items.some(g=>g.id===id)).map(a=>a.id),['relax']);
  for(const section of ['casual','squad','versus','expedition','bad']){
    writeFileSync(manifest,JSON.stringify({...custom,section}));assert.throws(()=>readGames(work),/分区与引擎/);
  }
  writeFileSync(manifest,JSON.stringify(custom));
  const last=Function(compileContent(work)+'return radioGames.at(-1)')();
  assert.equal(last.id,puzzleId);
  assert.equal(last.name,'脉冲 '+id);
  const file=join(work,'games','ball','game.json');
  const original=JSON.parse(readFileSync(file,'utf8'));
  for(const change of [{version:2},{id:'arena'},{slot:7},{order:0},{section:'solo'},{engine:'local'},
     {name:games.duel[1].name},{color:'bad'},{hint:''},{typo:true}]) {
    writeFileSync(file,JSON.stringify({...original,...change}));assert.throws(()=>readGames(work),/ball|重复/);
  }
  writeFileSync(file,JSON.stringify(original));
  writeFileSync(join(work,'games',id,'game.mjs'),'export default 1;');
  assert.throws(()=>compileLocal(work),/mount/);
  renameSync(join(work,'minigames','00-wires'),join(work,'minigames','00-other'));
  assert.throws(()=>compileContent(work),/00-wires/);
  renameSync(join(work,'games','arena'),join(work,'arena'));
  assert.throws(()=>readGames(work),/arena/);
} finally {
  if (work.startsWith(join(tmpdir(),'StarBunny-modules-'))) rmSync(work,{recursive:true,force:true,maxRetries:3});
}
console.log('OK  scaffold → auto-registration, guest isolation, invalid manifests and locked slots');
