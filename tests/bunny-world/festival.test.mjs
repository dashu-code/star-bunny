import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
const code=readFileSync(new URL('../../src/games/bunny-world/game.mjs',import.meta.url),'utf8');
const {blank,blankSet,stageAt,scoreStep,arrange,arrangement,restore,obstacles,openFloor,lineOpen,route,musicStops,panelRect,nextBank,mesh,bpm}=Function(code.replace('export default function','function')+';return {blank,blankSet,stageAt,scoreStep,arrange,arrangement,restore,obstacles,openFloor,lineOpen,route,musicStops,panelRect,nextBank,mesh,bpm}')();
const pos=(s,[x,z])=>Object.assign(s,{x,z});
test('同一世界两台设备：各地可在涨退潮往返，远程不能编辑，乐器与烟花架有碰撞',()=>{
 const s=blank();assert.ok(!arrange(s,'pad',[0,0,0]));assert.ok(!arrange(s,'tempo'));
 for(const high of [true,false])for(const p of [[0,2],[-7,-1.55],[7,-2.82],[0,10.46],[7.4,13.04],[-7.4,13.04],...musicStops])for(const desk of musicStops){
  const boxes=obstacles(s,high);for(const [a,b] of [[p,desk],[desk,p]]){
   const path=route(pos(s,a),b,boxes);assert.deepEqual(path.at(-1),b);let last=a;
   for(const goal of path){assert.ok(lineOpen(last,goal,boxes));last=goal;}
  }
  assert.ok(!openFloor(desk[0],15.37,boxes));assert.ok(stageAt(pos(s,desk))===+(desk[0]>0));
 }
});
test('三种音色各 32 个音格独立；20 种形色逐拍切换、撤销，清轨互不干扰',()=>{
 const s=pos(blank(),musicStops[0]);for(let i=0;i<8;i++)for(let j=0;j<4;j++)for(let k=0;k<3;k++)assert.ok(arrange(s,'pad',[i,j,k]));
 assert.deepEqual(s.works.set.notes,Array(8).fill(4095));assert.ok(!arrange(s,'pad',[2,1,3]));
 for(const p of [[8,0,0],[-1,0,0],[0,4,0],[0,3.1,1],[0,0,-1],null,{}])assert.ok(!arrange(s,'pad',p));
 const start=arrangement(s);pos(s,musicStops[1]);
 for(let i=0;i<8;i++)for(let j=0;j<4;j++)for(let k=0;k<5;k++){
  assert.ok(arrange(s,'pad',[i,j,k]));assert.equal(s.works.set.bursts[i],1+j*5+k);
 }
 assert.deepEqual(s.works.set.bursts,Array(8).fill(20));assert.deepEqual(restore(structuredClone(s)),s);
 assert.ok(arrange(s,'silentBar'));assert.deepEqual(s.works,start.works);assert.ok(!arrange(s,'silentBar'));
 assert.ok(arrange(s,'pad',[1,1,3]));assert.ok(arrange(s,'pad',[1,1,3]));assert.deepEqual(s.works,start.works);
 pos(s,musicStops[0]);assert.ok(arrange(s,'silentBar'));assert.deepEqual(s.works.set,blankSet());
 Object.assign(s,start);assert.deepEqual(s.works.set.notes,Array(8).fill(4095));assert.ok(arrange(s,'reset'));assert.deepEqual(s.works,blank().works);
});
test('有界作品与旧家园兼容，拒绝未来乐谱、非法时序和越界位掩码',()=>{
 const s=blank();assert.ok(!s.works.set);assert.deepEqual(restore(s),s);
 for(const p of [{tempo:'1'},{tempo:-1},{tempo:5},{extra:1},{notes:[1,2]},{notes:Array(8).fill(4096)},{bursts:Array(8).fill(21)},{bursts:Array(8).fill(1.2)}]){
  assert.equal(restore({...s,works:{...s.works,set:{...blankSet(),...p}}}),null);
 }
 for(const set of [null,0,[]])assert.equal(restore({...s,works:{...s.works,set}}),null);
});
test('五档共用一个时基；静音仍触发同拍，单次恰好八步，循环不漂移，睡眠恢复不补爆音',()=>{
 for(let tempo=0;tempo<bpm.length;tempo++)for(const loop of [false,true]){
  const state={loop,sky:true,n:0,next:.15,queue:[]},score={tempo,notes:[0,1,2,3,4,5,6,7],bursts:[1,2,3,4,5,6,7,8]},notes=[],events=[];
  let active=true;for(let frame=0;active&&frame<2400;frame++){
   const now=frame/90;
   active=scoreStep(state,now,score,(i,at)=>notes.push({i,at}),p=>{assert.ok(now-p.at<1/90+.001);events.push(p);});
  }
  assert.equal(active,loop);if(!loop)assert.equal(events.length,8);else assert.ok(events.length>28);
  events.forEach(({i,id,at},n)=>{assert.equal(i,n%8);assert.equal(id,i+1);assert.deepEqual(notes[n],{i,at});assert.ok(Math.abs(at-(.15+n*60/bpm[tempo]))<1e-6);});
  let calls=0;scoreStep(state,812,score,()=>{calls++;},()=>{});assert.ok(calls<=1);
 }
});
test('横屏、竖持、合版最小高度都能触到每个台面格，缩窄时用分组不缩小成小点',()=>{
 for(const [w,h] of [[808,258],[532,188],[532,140],[372,439],[1130,456]])for(let i=0;i<8;i++)for(let j=0;j<4;j++){
  const {left,top,first,high,col,row}=panelRect(w,h,[i,j]),x=left+(i-first)*col,y=top+(j-high)*row;
  assert.ok(col>=44&&row>=42&&x>=0&&y>=51&&x+col<=w&&y+row<=h);
 }
});

test('极矮窄屏翻页不跳过任一象限，循环转单轮不掐掉当前小节',()=>{
 for(const [w,h] of [[350,153],[532,188],[390,450],[816,258]]){
  let cursor=[0,0];const seen=new Set();
  do{
   assert.ok(seen.size<32);const {cols,rows,first,high}=panelRect(w,h,cursor);
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)seen.add((i+first)*4+j+high);
   cursor=nextBank(w,h,cursor);
  }while(cursor[0]||cursor[1]);assert.equal(seen.size,32);
 }
 const run={n:11,next:.1,queue:[],loop:false,until:16},ids=[];
 for(let frame=0;frame<500;frame++)scoreStep(run,frame/80,blankSet(),()=>{},p=>ids.push(p.i));
 assert.deepEqual(ids,[3,4,5,6,7]);
});
