import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../../src/games/bunny-world/game.mjs',import.meta.url),'utf8');
const {camera,blank,lensAt,stepLens,mesh,harbours,restore}=Function(src.replace('export default function','function')+';return {camera,blank,lensAt,stepLens,mesh,harbours,restore}')();
for(const [j,[x,z]] of harbours.entries())test(['花园','月港','小屋'][j]+'：试探、反退、重复进出、镜头与存档分离',()=>{
 const s={...blank(),x},lens=lensAt(s),step=(z,n)=>{s.z=z;while(n--)stepLens(lens,s,1/60)};
 const gate=[.32,.28,-.5][j];step(gate+.04,40);assert.equal(lens.amount,0);
 step(gate-.01,9);const first=lens.amount;assert.ok(first>0&&first<.5);
 step(gate+.04,3);assert.ok(lens.amount>first);step(.61,6);const reverse=lens.amount;assert.ok(reverse>0&&reverse<first);
 step(.56,12);assert.equal(lens.amount,0);assert.equal(lens.site,null);
 step(z,27);assert.ok(lens.amount<1);step(z,1);assert.deepEqual(lens,lensAt(s));assert.equal(lens.site,j-1);
 assert.deepEqual(restore(s),s);assert.ok(!Object.hasOwn(s,'lens'));
 for(const mode of [2,3])for(const [w,h] of [[808,258],[532,188],[1130,456],[372,428]])for(const zoom of [.75,1,1.6])for(let yaw=0;yaw<6.28;yaw+=.31){
  const q={...s,mode,zoom,yaw};let last;
  for(let n=0;n<=25;n++){
   const cam=camera(q,w,h,{...lens,amount:n/25}),pt=cam.project(x,z,1.11);
   assert.ok(pt[0]>0&&pt[0]<w&&pt[1]>0&&pt[1]<h);
   for(const [a,b,y] of [[x,z,.1],[x+.7,z-.36,.53],[x-1.11,z+.54,0]]){
    const [u,v]=cam.ground(...cam.project(a,b,y),y);assert.ok(Math.hypot(a-u,b-v)<1e-7);
   }
   if(last)assert.ok(Math.hypot(pt[0]-last[0],pt[1]-last[1])<.08*h);last=pt;
  }
 }
 const vertices=mesh(s,false,'nook'+(j-1));assert.ok(vertices.length>5000&&vertices.length<1e6);assert.ok(vertices.every(Number.isFinite));
 step(2,31);assert.equal(lens.amount,0);s.z=z;stepLens(lens,s,.01,true);assert.equal(lens.amount,1);
});
