import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
const raw=readFileSync(new URL('../../src/games/bunny-world/game.mjs',import.meta.url),'utf8');
const world=()=>Function(raw.replace('export default function','function')+';return {blank,obstacles,lineOpen,route,waveSites,onDeck,walkGraphs,canFit,clipFloor,shores,calls,harbours}')();

test('缓存不持有临时路径，涨落潮、挪动与撤销家具后结果等同重新寻路',()=>{
  const m=world(),s=m.blank(),lamp=s.furn[3];
  const ports=[...m.shores,...Object.values(m.calls),...m.harbours,[0,14.3],[7,2],[8,-1.1]];
  const control=world();
  for(let i=0;i<80;i++){
    const start=ports[i%ports.length],goal=ports[(i*7+3)%ports.length];
    [s.x,s.z]=start;s.furn[3]=i%5?lamp:[4.92,-1.33,0];
    assert.ok(m.canFit(s,3,s.furn[3],false));
    const b=m.obstacles(s,i%7<3);
    control.walkGraphs.length=0;
    const first=m.route(s,goal,b),fresh=control.route(s,goal,b);assert.deepEqual(first,fresh);
    let prev=start;
    for(const p of first){assert.ok(m.lineOpen(prev,p,b));prev=p;}
    for(const p of first)p[0]+=1;
    assert.deepEqual(m.route(s,goal,b),fresh);
    assert.ok(m.walkGraphs.length<=3);
  }
});
test('固定浪点过滤只做一次，顺序、波相索引和旧栈桥避让位置不变',()=>{
  const {onDeck,waveSites}=world(),expected=[];
  for(let i=0;i<62;i++){
    const x=i*91%67*.419-13.8,z=6.2+(i*37%71)*.108;
    if(!onDeck(x,z)&&!onDeck(x-.53,z-.39)&&!onDeck(x+.53,z+.35)&&!onDeck(x,z+.47))expected.push([i,x,z]);
  }
  assert.deepEqual(waveSites,expected);assert.ok(expected.length>0);
});
test('潮位切换各复用一份，挪家具时旧边不参与可见性判定',()=>{
  const m=world(),s=m.blank();[s.x,s.z]=m.shores[0];
  const path=high=>m.route(s,m.shores[1],m.obstacles(s,high));
  const low=path(false),a=m.walkGraphs[1],high=path(true),b=m.walkGraphs[2];
  assert.ok(a&&b&&a!==b&&low.length>1&&high.length>1);
  assert.ok(a.edges.includes(1)&&a.edges.includes(-1));
  low[0][0]+=7;
  assert.notDeepEqual(low,path(false));assert.equal(m.walkGraphs[1],a);
  assert.deepEqual(high,path(true));assert.equal(m.walkGraphs[2],b);
  s.furn[3]=[4.92,-1.33,0];path(false);assert.notEqual(m.walkGraphs[1],a);
  path(true);assert.notEqual(m.walkGraphs[2],b);
});
test('栈道切边：平行、贴边、角点、反向和退化线段',()=>{
  const {clipFloor}=world(),box=[1,3,4,6];
  for(const [a,b,expect] of [
    [[0,4],[4,4],[.25,.75]],[[1,4],[1,4],[0,1]],[[1,8],[1,4],[.5,1]],
    [[0,5],[2,3],[.5,.5]],[[0,4],[0,4],null],[[0,6.01],[4,6.01],null]
  ])assert.deepEqual(clipFloor(a,b,box),expect);
});
