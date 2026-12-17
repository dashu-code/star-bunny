import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { compileContent, compileStation } from '../tools/content.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const src = join(root,'src');
const read = file => readFileSync(join(src,file),'utf8');
function runtime(folder) {
  // Exercise the same inlined code as the player, including host-only rewards and revision checks.
  return runInNewContext(`(() => {
    const s = {phase:'dock', roster:[1,2], turn:0};
    let dirty=false, saves=0;
    const host=true, online=false, netReady=true, pilot=i=>s.roster[i], isBot=()=>false;
    function atDock(){ s.deck='map' }
    function checkpoint(){ saves++ }
    ${compileContent(folder)}
    ${read('levels/routes.js')}
    ${read('network/party.js')}
    ${read('minigames/radio.js')}
    return {s, games:radioGames, routes, lastPort, chapterSize, stageAt, showRadio, puzzleMove, command,
      get saves(){return saves}, get answer(){return radioKey},
      open(mode,stage,seed){Object.assign(s,{mode,stage,deck:'map',puzzle:null,v:{mode,seed,bank:0}}); showRadio()}
    };
  })()`);
}
const game = runtime(src);
for (const plugin of game.games) {
  assert.ok(plugin.name);
  for (const method of ['setup','move','hint','instructions','render']) assert.equal(typeof plugin[method], 'function', `${plugin.name}.${method}`);
  for (const n of [3,4,5]) {
    const p = {a:Array(n*n).fill(0),n,moves:0,hint:-1};
    const secret = plugin.setup(p, () => 0);
    assert.equal(plugin.instructions(n).length,2);
    const before = JSON.stringify(p);
    assert.equal(plugin.move(p,99999,secret),undefined);
    assert.equal(JSON.stringify(p),before);
    let controls=0;
    plugin.render(p,{grid:{classList:{add(){}}},amber:'#ffd470',action:()=>controls++,tiles:draw=>{
      p.a.forEach((v,i)=>{ assert.equal(typeof draw(v,i).svg,'string'); controls++; });
    }});
    assert.ok(controls>0); assert.equal(JSON.stringify(p),before);
  }
}
for (const mode of [6,7]) {
  assert.equal(game.lastPort(mode),mode===6?15:36);
  for (let station=0; station<game.lastPort(mode); station++) {
    for (const seed of [0,1,6861,2147483647]) {
      const v = {mode,seed}, picks = [...game.routes(v,station)];
      assert.deepEqual([...game.routes(v,station)],picks);
      if ((station+1)%game.chapterSize(mode)===0) assert.deepEqual(picks,[6]);
      else {
        assert.equal(picks.length,2); assert.notEqual(picks[0],picks[1]);
        assert.ok(picks.every(k => k>=0 && k<(mode===6?5:6)));
      }
      game.open(mode,station,seed);
      const {puzzle} = game.s;
      assert.ok(game.games[puzzle.type]);
      const initial = JSON.stringify(puzzle);
      game.open(mode,station,seed);
      assert.equal(JSON.stringify(game.s.puzzle),initial);
    }
  }
}
console.log('OK  51 stations × 4 seeds, fixed save lengths, deterministic puzzles and routes');

// Test the three original puzzles independently of any designer changes to the rotation.
for (let type=0;type<3;type++) {
  for (const station of [0,7,14]) {
    const variant = game.stageAt({mode:6,seed:100},station);
    variant.puzzle=type;
    game.open(6,station,100);
    const p = game.s.puzzle;
    const before = game.saves, stale = `tile${game.s.turn}:0`;
    game.puzzleMove(1,-1); assert.equal(p.rev,0,'only host may hint');
    game.puzzleMove(0,99999); assert.equal(p.rev,0,'invalid move');
    game.puzzleMove(0,-1); assert.equal(p.rev,1);
    game.command(1,[0,0,stale,0]); assert.equal(p.rev,1,'ignore stale move');
    for(let i=0;game.s.puzzle && i<100;i++) {
      game.puzzleMove(0,-1);
      if(type===2 && p.known<p.n) continue;
      game.command(1,[0,0,`tile${game.s.turn}:${p.rev}`,type===2 ? 7 : p.hint]);
    }
    assert.equal(game.s.puzzle,null,`solve game ${type}, size ${p.n}`);
    game.showRadio(); game.puzzleMove(0,0);
    assert.equal(game.s.deck,'map'); assert.equal(game.s.v.bank,2);
    assert.equal(game.saves,before+1); assert.equal(game.answer,undefined);
  }
}
console.log('OK  3 puzzle types × 3 board sizes, host hints, guest moves, stale inputs, single reward');

const options = {mode:6,boss:false,puzzles:['00-wires'],location:'test'};
const level = {normal:'hunt',elite:['beacon']};
for (const bad of [{normal:'boss'}, {...level,elite:['siege']}, {...level,elite:['hunt']}, {...level,hpScale:0},
  {...level,puzzle:'missing'}, {...level,typo:true}, [], {...level,elite:[]}]) {
  assert.throws(()=>compileStation(bad,options),/test:/);
}
function copyDir(from,to) {
  mkdirSync(to,{recursive:true});
  for(const entry of readdirSync(from,{withFileTypes:true})) {
    const copy = entry.isDirectory() ? copyDir : copyFileSync;
    copy(join(from,entry.name),join(to,entry.name));
  }
}
const work = mkdtempSync(join(tmpdir(),'StarBunny-content-'));
try {
  copyDir(join(src,'levels'),join(work,'levels'));
  copyDir(join(src,'minigames'),join(work,'minigames'));
  const id = String(game.games.length).padStart(2,'0') + '-example';
  copyDir(join(root,'examples/03-pulse'),join(work,'minigames',id));
  const chapter = join(work,'levels','ember','01.json');
  const stages = JSON.parse(readFileSync(chapter,'utf8'));
  stages[0]=[{...level,puzzle:id},{...level,normal:'escort',hpScale:1.5,puzzle:id}];
  writeFileSync(chapter,JSON.stringify(stages));
  const extra = runtime(work);
  assert.equal(extra.games.length,game.games.length+1);
  const kinds = new Set();
  for(let seed=0;seed<16;seed++) {
    extra.open(6,0,seed);
    assert.equal(extra.games[extra.s.puzzle.type].name,'追踪脉冲');
    kinds.add(extra.routes(extra.s.v,0)[0]);
    for(let i=0;i<3;i++) extra.puzzleMove(1,extra.s.puzzle.a.indexOf(1));
    assert.equal(extra.s.v.bank,2);
  }
  assert.deepEqual([...kinds].sort(),[0,2]);
  writeFileSync(chapter,JSON.stringify(stages.slice(1)));
  assert.throws(()=>compileContent(work),/每章/);
} finally { rmSync(work,{recursive:true,force:true}); }
console.log('OK  invalid configurations rejected; new plug-in and variants registered in an isolated copy');
