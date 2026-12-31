import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const [read,history]=Function(readFileSync(new URL('../../src/ui/match-result-cg/outcome.js',import.meta.url),'utf8')+'; return [bunnyResult,bunnyResultHistory]')();
const base={mode:'result',matchId:'dogstar',wins:[2,1],need:2,winner:0};
const squad={v:{seed:0},fight:{run:{lap:0}},phase:'end',match:'moon',mode:0,roster:[1,9,0],p:[{i:0,id:1},{i:1,id:9},{i:2,id:0}],winners:[0,1,2]};
for(const page of ['ai','duel'])for(const [a,b,n] of [[1,0,1],[2,0,2],[2,1,2],[4,3,4]])test(page+' '+a+':'+b,()=>{
 for(const who of [0,1]){
  const s=Object.freeze({...base,winner:who,wins:who?[b,a]:[a,b],need:n});
  for(const me of [0,1])assert.equal(read(s,me,page,true,true).won,me===who);
  for(const state of ['lobby','fight','pause','count','break'])assert.equal(read({...s,mode:state},0,page,true,true),null);
 }
});
test('非本人、掉线、未参战、平局、比分不一致不播',()=>{
 for(const patch of [{wins:[1,0]},{wins:[1,1]},{wins:[2,2]},{winner:-1},{draw:true},{matchId:''},{need:0},{wins:[2,null]}])assert.equal(read({...base,...patch},0,'duel',true,true),null);
 for(const [me,net,played] of [[-1,true,true],[0,false,true],[0,true,false]])assert.equal(read(base,me,'duel',net,played),null);
});
test('多人本人、对抗、合作、旁观和旧休闲',()=>{
 const check=(mode,extra={},me=1)=>read({...squad,mode,...extra},me,'party',true,true)?.won;
 for(const mode of [0,1,2]){assert.equal(check(mode),true);assert.equal(check(mode,{draw:true}),undefined);assert.equal(check(mode,{},2),undefined);assert.equal(check(mode,{roster:[1,4]}),undefined)}
 assert.equal(check(0,{winners:[]}),false);assert.equal(check(1,{winners:[0,2]}),false);assert.equal(check(2,{winners:[]}),undefined);
 for(const mode of [3,4,5]){assert.equal(check(mode),undefined);for(const won of [false,true])assert.equal(read({...squad,mode,winners:won?[0,1,2]:[]},1,'party',true,true,true).won,won);assert.equal(read({...squad,mode,winners:[1]},1,'party',true,true,true),null)}
});
test('换站、开箱、过房、层间和可重试的失败都不触发',()=>{
 const at=(mode,deck,failed='')=>read({...squad,mode,phase:'dock',deck,failed},1,'party',true,true)?.won;
 for(const mode of [6,7,8])for(const d of ['map','fork','loot','puzzle','launch','shop','travel'])assert.equal(at(mode,d,'重试'),undefined);
 assert.equal(at(8,'receipt'),true);assert.equal(at(8,'receipt','全员倒下'),false);assert.equal(at(7,'final'),true);
});
test('重复快照、同页重连、刷新、下一场；存储出错独立降级',()=>{
 const mem=new Map(),store={setItem:(k,v)=>mem.set(k,v),getItem:k=>mem.get(k)};
 for(const target of [store,{setItem(){throw Error()},getItem(){throw Error()}}]){
  const first=history(target);assert.ok(first('ai:1'));assert.ok(!first('ai:1'));assert.ok(first('ai:2'));assert.ok(!first('ai:1'));
 }
 assert.ok(!history(store)('ai:1'));assert.ok(history(store)('ai:3'));
});

test('同房每趟只播一次，新航程及深潜独立；重连、换房间和开箱不能制造新结果',()=>{
 const s={...squad,mode:8,phase:'dock',deck:'receipt',failed:'全队倒下'};
 const trip=patch=>read({...s,...patch},0,'party',true,true)?.id;
 const first=history();const id=trip({});assert.ok(first(id));
 assert.equal(trip({stage:5,turn:98,failed:''}),id);assert.ok(!first(trip({})));
 assert.ok(first(trip({v:{seed:55}})));assert.ok(first(trip({fight:{run:{lap:1}}})));
 for(const patch of [{v:undefined},{v:{seed:'0'}},{fight:{}},{fight:{run:{lap:-1}}},{failed:null},{roster:[0,9,0]}])assert.equal(trip(patch),undefined);
 for(const deck of ['loot','fork','armory','chest','map','port'])assert.equal(trip({deck}),undefined);
});
test('同房换趟、换席、原席换人均不能沿用上一人的参战资格',()=>{
 const observer=Function(readFileSync(new URL('../../src/ui/match-result-cg/outcome.js',import.meta.url),'utf8')+'; return (s,i)=>bunnyPassenger(s,i,bunnyPartyTrip(s))')();
 const s={...squad,mode:8};const a=observer(s,0);assert.ok(a);
 assert.equal(observer(s,2),'');assert.notEqual(observer(s,1),a);
 assert.notEqual(observer({...s,v:{seed:55}},0),a);assert.notEqual(observer({...s,p:[{i:0,id:3}],roster:[3]},0),a);
 assert.equal(observer({...s,stage:2,turn:333},0),a);
});
