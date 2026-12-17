// 不需要浏览器和真实存档。加载与构建相同的目录和路由源文件。
import { catalog, readGames } from '../tools/modules.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8');
const extra=readGames().local;
const routeCode=read('entry/main.js').split('const initialRoute=')[0];
const {mainRoute,gameDirectory,circuits,modeNames}=Function(routeCode+
  catalog()+read('modes/directory.js')+
  'return {mainRoute,gameDirectory,circuits,modeNames}')();

for(const role of ['file','practice','host']){
  const areas=gameDirectory(role);
  assert.equal(mainRoute('',role).screen,'hub');
  assert.deepEqual(areas.map(a=>a.id),['expedition','versus','squad','casual','solo']);
  for(const area of areas)assert.equal(mainRoute('#'+area.id,role).screen,'hub');
  const entries=areas.flatMap(a=>a.items);
  assert.equal(new Set(entries.map(m=>m.href)).size,20+extra.length);
  assert.equal(new Set(entries.map(m=>m.name)).size,20+extra.length);
  for(const [area,ids] of [['expedition',[8,6,7]],['squad',[0,1,2]],['casual',[3,4,5]],['versus',[0,1,2,3,5,6,7,8,4]]]){
    const items=areas.find(a=>a.id===area).items;
    const screen=area==='versus'?'duel':'party';
    assert.equal(items.length,ids.length);
    for(const [i,id] of ids.entries()){
      assert.deepEqual(mainRoute(items[i].href,role),{screen,choice:id});
      assert.equal(items[i].name,screen==='party'?modeNames[id]:id===0?'星星争夺':circuits[id].name);
    }
  }
  for(const g of extra)assert.deepEqual(mainRoute('#game/'+g.id,role),{screen:'local',choice:g.id});
  const expected={file:['极夜疾驰-AI对战.html','经典单人.html'],practice:['solo','经典单人.html#practice'],host:['solo#room','经典单人.html']};
  assert.deepEqual(areas.at(-1).items.filter(m=>m.engine==='solo').map(m=>m.href),expected[role]);
}
console.log('OK  five sections, all distinct choices, mode IDs and three solo entry contexts');
assert.deepEqual(gameDirectory('guest').map(a=>a.href),['#duel','#party']);
assert.equal(mainRoute('','guest').screen,'duel');
for(const role of ['file','practice','host','guest']){
  for(const screen of ['duel','party'])assert.deepEqual(mainRoute('#'+screen,role),{screen,choice:null});
  for(const hash of ['#home','#unknown','#party/-1','#party/8/2','#duel/9','#duel/1x','#party/']){
    assert.deepEqual(mainRoute(hash,role),{screen:'hub',choice:null});
  }
}
console.log('OK  bare invitation, legacy links and invalid mode fallback');
