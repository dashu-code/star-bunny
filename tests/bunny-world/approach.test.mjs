import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../../src/games/bunny-world/game.mjs',import.meta.url),'utf8');
const {approach,blank,harbours,obstacles,route,doorway,lensAt,stepLens}=Function(src.replace('export default function','function')+';return {approach,blank,harbours,obstacles,route,doorway,lensAt,stepLens}')();
test('从大道出生点真实寻路，斜穿邮局一侧只预备目标门，不动输入路线',()=>{
 for(const [index,goal] of harbours.entries())for(const hz of [24,30,60,90,120]){
  const s=blank(),p=route(s,goal,obstacles(s)),before=structuredClone(p),sites=new Set();
  for(const [x,z] of p){
   const start={...s},dx=x-s.x,dz=z-s.z,n=Math.ceil(Math.hypot(dx,dz)*hz/5.6);
   for(let i=1;i<=n;i++){
    s.x=start.x+dx*i/n;s.z=start.z+dz*i/n;
    if(doorway(s)!==null)break;
    const site=approach(s,dz,p.at(-1));if(site!==null)sites.add(site);
   }
  }
  assert.deepEqual([...sites],[index-1]);assert.deepEqual(p,before);
 }
});
test('回头、停步和沿街目的地不误建；手走依然可以在入门中立刻折返',()=>{
 const s={...blank(),x:-7,z:.82};const lens=lensAt(s);
 assert.equal(approach(s,0,null),null);assert.equal(approach(s,1,null),null);
 assert.equal(approach(s,-1,[0,2]),null);assert.equal(approach(s,-1,harbours[1]),null);
 assert.equal(approach(s,-1,null),-1);assert.equal(approach({...s,x:0},-1,null),0);
 s.z=.26;stepLens(lens,s,.1);const before=lens.amount;
 s.z=.69;stepLens(lens,s,.04);assert(lens.amount<before&&lens.amount>0);
 stepLens(lens,s,.15);assert.deepEqual(lens,lensAt(s));
});
