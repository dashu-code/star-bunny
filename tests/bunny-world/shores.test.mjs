import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
const code=readFileSync(new URL('../../src/games/bunny-world/game.mjs',import.meta.url),'utf8');
const {seaPhase,seaLabel,blank,obstacles,openFloor,lineOpen,slide,route,arrange,arrangement,restore,onShoal,shores,studioAt,
 camera,shoreGoal,sceneryRuns,visibleRuns,mesh,shoal,swim,feed,journey,fly,fromSea,toSea}=Function(code.replace('export default function','function')+`;return {
 seaPhase,seaLabel,blank,obstacles,openFloor,lineOpen,slide,route,arrange,arrangement,restore,onShoal,shores,studioAt,
 camera,shoreGoal,sceneryRuns,visibleRuns,mesh,shoal,swim,feed,journey,fly,fromSea,toSea}`)();
const stand=(p,s=blank())=>Object.assign(s,{x:p[0],z:p[1]});
const ferry=[0,10.46],all=[...shores,ferry,[-7,-1.55],[7,-2.82],[0,2],[-8.6,10.71],[6.1,10.71],[-10.35,15.6],[10.34,16.8]];
function trip(start,p,high){
 const s=stand(start),boxes=obstacles(s,high),path=route(s,p,boxes);assert.deepEqual(path.at(-1),p,`${start}→${p} 潮位 ${high}`);
 let n=0,last=start,steps=0;
 for(const goal of path){
  const dx=goal[0]-last[0],dz=goal[1]-last[1];n+=Math.hypot(dx,dz);assert.ok(lineOpen(last,goal,boxes));
  for(let i=0;i<=100;i++){const x=last[0]+i*.01*dx,z=last[1]+i*.01*dz;assert.ok(openFloor(x,z,boxes),`${x},${z}`);if(onShoal({x,z}))steps++;}
  last=goal;
 }
 if(high)assert.equal(steps,0);return {n,steps};
}
test('双侧近道确实缩短距离；高水位步行绕木桥，浅滩不可穿越，原码头仍可抵达',()=>{
 for(const a of all)for(const b of all)for(const high of [false,true])trip(a,b,high);
 for(const p of shores){
   const a=trip(ferry,p,false),b=trip(ferry,p,true);assert.ok(a.steps>20&&b.n>a.n+1.5,JSON.stringify({a,b}));
   const s=stand(ferry),sign=Math.sign(p[0]);assert.ok(Math.abs(slide(s,sign*4,0,obstacles(s,true))[0])<=2.961);
   assert.ok(Math.abs(slide(s,sign*4,0,obstacles(s))[0])>3.5);
   assert.notDeepEqual(shoreGoal([sign*3.5,11.6],true),[sign*3.5,11.6]);
 }
});
test('接近涨潮时已在浅滩的玩家能走完或退回；从岸上不能重新上水，等待一轮可重试',()=>{
 for(const side of [-1,1]){
  const s=stand([side*3.5,11.81]);assert.ok(onShoal(s));assert.deepEqual(restore(structuredClone(s)),s);
  const held=seaPhase(14.1,s);assert.ok(held.grace&&!held.closed&&held.high);assert.match(seaLabel(held),/护航/);
  for(const p of [shores[side<0?0:1],ferry]){
   trip([s.x,s.z],p,held.closed);const landed=stand(p);assert.ok(seaPhase(16,landed).closed);assert.equal(seaPhase(23.9,landed).remaining,1);
   assert.ok(!seaPhase(24.01,landed).closed);assert.ok(!seaPhase(13.99,landed).high);assert.ok(!Object.hasOwn(s,'seconds'));
  }
 }
});
test('三种笔触限长、整笔撤销、伴飞起终点、挂画与旧邮片不互相覆盖',()=>{
 const s=blank(),line=[2,1,0,0,200,115,240,140];assert.ok(!arrange(s,'stroke',line));stand(shores[1],s);s.album=[4,7];s.exhibit=1;
 const original=arrangement(s);assert.equal(studioAt(s),1);assert.ok(!arrange(s,'frame'));assert.ok(!arrange(s,'plant',[1,88,90]));
 for(let i=0;i<12;i++)assert.ok(arrange(s,'stroke',[i%5,i%3,...line.slice(2)]));
 assert.ok(!arrange(s,'stroke',line)&&arrange(s,'frame'));const flight=journey(s.works.lines);
 assert.ok(flight.length>350);assert.equal(fly(flight,0).x,0);assert.equal(fly(flight,flight.length).z,140);
 assert.deepEqual(restore(structuredClone(s)),s);assert.deepEqual(s.album,[4,7]);assert.equal(s.exhibit,1);
 const copy=arrangement(s);assert.ok(arrange(s,'erase'));assert.ok(!s.works.wall);Object.assign(s,copy);assert.equal(s.works.lines.length,12);
 const wall=mesh(s,false,'room');assert.ok(arrange(s,'frame'));assert.notDeepEqual(wall,mesh(s,false,'room'));Object.assign(s,original);assert.deepEqual(s.works,blank().works);
});
test('水下投食有实际追逐、吃食和绕礁；新增、换景、移除保持局部，鱼与局内时钟不上盘',()=>{
 const s=stand(shores[0]),q=shoal();assert.ok(!arrange(s,'stroke',[2,2,0,0]));assert.ok(arrange(s,'plant',[2,201,122]));
 assert.ok(arrange(s,'plant',[1,200,119]));assert.equal(s.works.reef.length,4);assert.deepEqual(s.works.reef.at(-1),[1,200,119]);
 assert.ok(arrange(s,'plant',[-1,200,119]));assert.equal(s.works.reef.length,3);assert.ok(!arrange(s,'plant',[-1,200,119]));
 const old=structuredClone(s);assert.ok(!feed(q,175,49,s.works.reef));for(const [x,z] of [[124,16],[219,99],[20,125]])assert.ok(feed(q,x,z,s.works.reef));
 for(let i=0;i<600;i++){
   swim(q,s.works.reef,i/60,1/60);
   for(const f of q.fish){assert.ok(f.x>=5&&f.x<=235&&f.z>=5&&f.z<=135);assert.ok(Math.hypot(f.x-175,f.z-49)>=14.999);}
 }
 assert.equal(q.ate,3);assert.equal(q.food.length,0);assert.deepEqual(s,old);assert.deepEqual(restore(structuredClone(s)),s);
 for(let i=0;i<30;i++)feed(q,i*17%239,20,s.works.reef);assert.equal(q.food.length,10);
});
test('旧海湾家园无作品字段可恢复，损坏或未来作品不覆写，换视角的落笔坐标一致',()=>{
 const s=blank();delete s.works;assert.deepEqual(restore(s),blank());
 for(const w of [{v:4},{future:1},{reef:[null]},{reef:[[9,0,1]]},{lines:[[1,2,120,-1]]},{lines:[[0,0,200,Infinity]]},{lines:[[0,1,0,1,3]]},{lines:[Array(102).fill(0)]},{lines:Array(13).fill([2,0,0,0])},{wall:true}])assert.equal(restore({...s,works:{...blank().works,...w}}),null);
 for(const [w,h] of [[808,258],[532,188],[532,138],[372,439],[1178,540]])for(const site of [0,1])for(const mode of [2,3])for(const yaw of [0,2.75,4.77]){
  const v=stand(shores[site]);const cam=camera({...v,mode,yaw},w,h,undefined,{focus:site,amount:1});
  for(const pt of [[0,0],[240,0],[0,140],[240,140],[120,70]]){
   const y=site?.22:.25,[x,z]=toSea(site,...pt),[u,d]=cam.project(x,z,y);assert.ok(u>0&&u<w&&d>0&&d<h,`${w}x${h} ${mode} ${u},${d}`);
   assert.deepEqual(fromSea(site,...cam.ground(u,d,y)),pt);
  }
 }
});
test('视锥剔除保守：跨近裁面、转镜、缩放不剔掉任何可见顶点；花溪近景减少三角形',()=>{
 const s=blank();let skipped=0;
 for(const layer of ['land','nook-1','nook0','nook1','room','sand','craft']){
   const buf=mesh(s,false,layer);assert.ok(buf.every(Number.isFinite));if(layer==='nook-1')assert.ok(buf.length/18<23000);
   const blocks=sceneryRuns(buf);
   for(const p of [shores[0],ferry,[-7,-1.55],[7,-2.82]])for(const yaw of [0,.95,2.91,-2.13]){
     const c=camera({...stand(p),mode:3,yaw,zoom:1.39},808,258),runs=visibleRuns(blocks,c,null,[]);
     let j=0;for(let i=0;i<buf.length;i+=6){
       const n=i/6;while(j<runs.length&&n>=runs[j+1])j+=2;
       if(j<runs.length&&n>=runs[j])continue;skipped++;
       const x=buf[i],y=buf[i+1],z=buf[i+2];if(c.dist-((x-c.cx)*c.sn+(z-c.cz)*c.cs)*c.cp-y*c.sp<=0)continue;
       const [u,v]=c.project(x,z,y);assert.ok(u<0||v<0||u>c.w||v>c.h,layer+' 可见顶点被跳过');
     }
   }
 }
 assert.ok(skipped>5000);
});
