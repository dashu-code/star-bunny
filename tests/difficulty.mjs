// 直接运行游戏使用的配置、说明索引与模拟函数，不接触浏览器或用户存档。
import { catalog,compileRules,readGames } from '../tools/modules.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
function section(name,from,to){
  const text=read(name),i=text.indexOf(from),j=text.indexOf(to,i+from.length);
  assert.ok(i>=0&&j>i,'missing section in '+name);return text.slice(i,j);
}
const extra=readGames().local;
const config=catalog()+read('storage/module')+read('modes/challenge');
const handbook=[config,read('modes/directory'),
  section('ui/handbook','function guideEntries(','function showHandbook(')].join('\n');
const library=Function('localStorage',`'use strict';${handbook}
  return {teamPreference,readGrade,writeGrade,partyGrade,setPartyGrade,gradeNote,guideEntries}`);
const pref=new Map(),rules=library({getItem:k=>pref.get(k),setItem:(k,v)=>pref.set(k,v)});
const {readGrade,writeGrade,partyGrade,setPartyGrade,gradeNote,guideEntries}=rules;
pref.set('starBunny.level.party.8','0');assert.equal(rules.teamPreference(8),0);
pref.set('starBunny.level.duel','2');
assert.equal(readGrade('ball','starBunny.level.duel'),2);
writeGrade('ball',0);
assert.equal(readGrade('ball','starBunny.level.duel'),0);
assert.equal(readGrade('ink','starBunny.level.duel'),2);
writeGrade('ark',0);writeGrade('rift',2);
assert.equal(readGrade('ark'),0);assert.equal(readGrade('rift'),2);
pref.set('starBunny.level.duel','-1');assert.equal(readGrade('duel'),1);
const blocked=library({getItem(){throw Error()},setItem(){throw Error()}});
blocked.writeGrade('duel',0);assert.equal(blocked.readGrade('duel'),1);
assert.equal(partyGrade({hard:false}),1);assert.equal(partyGrade({hard:true}),2);
const state={};
for(const grade of [0,2,0,1]){
  setPartyGrade(state,grade);assert.equal(partyGrade(JSON.parse(JSON.stringify(state))),grade);
  assert.equal(state.hard,grade===2);assert.equal(Object.hasOwn(state,'assist'),grade===0);
}
console.log('OK  isolated preferences, invalid/unavailable storage and old boolean room states');

for(const role of ['file','practice','host','guest']){
  const rows=guideEntries({scope:'hub',role});
  assert.equal(rows.length,21+extra.length);assert.equal(new Set(rows.map(r=>r.code)).size,21+extra.length);
  assert.equal(rows.find(r=>r.code==='arcade').group,'单人单机');
  assert.equal(rows.find(r=>r.code==='game/free-garden').group,'休闲');
  for(const k of [3,4,5]){
    const r=rows.find(r=>r.code==='party/'+k);
    assert.equal(r.group,'多人对抗');assert.match(r.search,/合作冲分/);assert.doesNotMatch(r.search,/不计胜负/);
  }
  for(const r of rows){
    if(r.key==='local'){assert.ok(r.name&&r.goal&&r.tip&&r.controls.length);continue}
    assert.ok(r.name&&r.goal&&r.tip&&r.controls.length&&r.more.length);
    assert.ok(!r.search.includes('undefined'));
    for(const n of [0,1,2])assert.doesNotMatch(gradeNote(r.key,n,4),/undefined|NaN/);
  }
  assert.deepEqual(rows.filter(r=>r.key!=='local'&&r.search.includes('足球')).map(r=>r.code),['duel/6']);
  assert.ok(rows.some(r=>r.code==='party/8'&&r.search.includes('投递')));
}
const team=guideEntries({scope:'party'}),duels=guideEntries({scope:'versus',vector:true});
assert.equal(team.length,9);assert.equal(duels.length,9);
assert.equal(guideEntries({scope:'classic'}).length,1);
assert.match(duels.find(r=>r.code==='duel/8').search,/重击破防/);
assert.equal(team.find(r=>r.code==='party/5').controls.length,1);
const mobile=guideEntries({scope:'versus',friends:true,touch:true});
const arena=mobile.find(r=>r.code==='duel/8');
assert.match(arena.search,/拖动画面/);assert.match(arena.search,/按住连续攻击/);
assert.doesNotMatch(arena.search,/WASD|按住 J|按 O|备用按键/);
assert.match(duels.find(r=>r.code==='duel/8').search,/按住 j/);
console.log('OK  all searchable entries, all roles, scoped instructions and mode-specific controls');

const create=Function(`'use strict';const host=true,W=1200,H=660,TAU=2*Math.PI;let dirty=false;
 ${section('entry/party',' const rand=',' let g=')}
 ${config}\n${read('core/squad')}\n${read('modes/casual')}
 function embark(){} function voyageTick(){} ${compileRules('party')}
 return {s,setPartyGrade,start,beginStage,reward,medal,move,get input(){return input}}`);
function room(mode,grade,count){
  const g=create();g.s.mode=mode;g.setPartyGrade(g.s,grade);
  g.s.roster=g.s.roster.map((_,i)=>i<count?i+1:0);g.s.ready=[1,1,1,1];g.start();
  assert.equal(g.s.phase,'count');return g;
}
for(const n of [0,1,2]){
  const g=room(0,n,1);
  assert.equal(g.s.spares,[3,2,0][n]);assert.equal(room(0,n,2).s.spares,0);
  for(const stage of [0,1,2]){
    g.s.stage=stage;g.beginStage();assert.equal(g.s.time,[35,38,47][stage]+[6,0,-6][n]);
  }
  assert.equal(g.s.boss.max,[58,68,77][n]);
  for(const mode of [1,2]){
    const {s,input,move}=room(mode,n,1);s.hot=-1;
    for(const p of s.p){
      p.x=200;input[p.i].x=1;move(p,1);
      assert.equal(p.x-200,p.id?285:[188,233,268][n]);
    }
  }
  for(const mode of [3,4,5])for(const count of [1,2,4]){
    const {s,reward,medal}=room(mode,n,count);
    const goal=[[160,210,240],[90,120,140],[100,140,160]][mode-3][n]*count;
    assert.equal(s.goal,goal);assert.equal(s.time,45);
    assert.deepEqual([goal-1,goal,1.5*goal,2*goal].map(score=>medal(score,s.goal)),[0,1,2,3]);
    reward(s.p[0],false);assert.equal(s.p[0].score,10);
    assert.ok(gradeNote(mode,n,count).includes([goal,1.5*goal,2*goal].join(' / ')));
  }
}
console.log('OK  ark timers, spare lives, boss HP, bot-only speed changes and team-only medal thresholds');

// 固定随机数，对比实际移动和思考间隔，而非只检查配置表。
const duel=Function('difficulty','online',`'use strict';${config}
 const rand=()=>.15,withBall=()=>false,clamp=x=>x,dxy=()=>300;
 const s={p:[{x:200,y:250},{x:600,y:250}],items:[],rule:0},controls=[{},{}];let aiTick=0;
 ${section('core/duel','function bot(dt)','function knock(')}
 bot(.01);
 const speeds=s.p.map((p,i)=>{move(p,s.p[1-i],{x:1,y:0},i,.01);return p.vx});
 return {speeds,aiTick}`);
const spawn=Function('grade','Math',`'use strict';${config}
 const W=480,level=1,items=[];
 ${section('games/classic/rules','function spawn(','function burst(')}
 for(const type of ['rock','comet','star','gem'])spawn(type);return items.map(o=>o.vy)`);
for(const n of [0,1,2]){
  const bot=duel(n,false);assert.deepEqual(bot.speeds,[302,[201,252,292][n]]);
  assert.equal(bot.aiTick,.15*[1.9,1,.6][n]);assert.deepEqual(duel(n,true).speeds,[302,302]);
  const rate=[.8,1,1.2][n],math=Object.create(Math);math.random=()=>0;
  assert.deepEqual(spawn(n,math),[205*rate,255*rate,160,160]);
  assert.ok(gradeNote('classic',n).includes([6,8,10][n]+' 颗星'));
}
console.log('OK  practice reaction, equal PvP movement and classic hazard-only scaling');
