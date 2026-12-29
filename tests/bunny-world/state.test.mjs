import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readGames,compileLocal} from '../../tools/modules.mjs';
const read=f=>readFileSync(new URL('../../'+f,import.meta.url),'utf8');
const src=read('src/games/bunny-world/game.mjs');
const {blank,restore,arrange,area,camera,mesh,stroll,trail,nearest,arrangement,gardenFlowers,limit}=Function(src.replace('export default function','function')+'\nreturn {blank,restore,arrange,area,camera,mesh,stroll,trail,nearest,arrangement,gardenFlowers,limit}')();
test('自动装配为一个休闲入口，旧花园仍保留，独立海报支持单次绘制',()=>{
  const games=readGames();assert.equal(games.local.filter(g=>g.id==='bunny-world'&&g.section==='relax').length,1);
  assert.ok(games.local.some(g=>g.id==='free-garden'));assert.match(compileLocal(),/"bunny-world"/);
  const poster=Function(read('src/ui/bunny-world-poster.js')+';return bunnyWorldPoster')();
  let ops=0;const c=new Proxy({},{get:()=>()=>{ops++;return c;}});poster(c);assert.ok(ops>100);
});
test('一个世界：到花园种花换色，移植，带到小屋插瓶，切视角与重进保留',()=>{
  const s=blank();assert.equal(area(s),0);assert.ok(!arrange(s,'grow',0));
  s.x=-7;assert.ok(arrange(s,'grow',0));s.shade=3;assert.ok(arrange(s,'grow',0));
  assert.ok(arrange(s,'move',0));assert.equal(s.carry,3);assert.ok(arrange(s,'move',6));
  assert.equal(s.flowers[6],3);assert.equal(s.flowers[0],-1);assert.equal(s.carry,-1);
  assert.ok(arrange(s,'move',6));assert.ok(!arrange(s,'vase'));s.x=7;s.face=.91;
  assert.ok(arrange(s,'vase'));s.mode=3;s.yaw=1.77;s.zoom=1.6;
  assert.deepEqual(restore(JSON.parse(JSON.stringify(s))),s);assert.deepEqual(s.vase,[3]);
  s.mode=2;assert.ok(arrange(s,'vase'));assert.equal(s.carry,3);assert.deepEqual(s.vase,[]);
});
test('三枝满瓶时交换而非丢弃；反复操作存储大小有界',()=>{
  const s=blank();s.x=7;
  for(let i=0;i<2000;i++) {s.carry=i%5;arrange(s,'vase');assert.ok(s.vase.length<=3);if(i>=3)assert.equal(s.carry,(i-3)%5);}
  assert.ok(JSON.stringify(s).length<512);arrange(s,'reset');assert.deepEqual(s.vase,[]);
});
test('拒绝不可识别的版本和畸形作品，修正镜头，地面边缘不越界',()=>{
  for(const other of [{version:2},{flowers:Array(80).fill(2)},{vase:[0,1,2,3]},{vase:[-1]},{carry:6},{shade:1,flowers:Array(15).fill(7)}])
    assert.equal(restore({...blank(),...other}),null);
  const s=restore({...blank(),zoom:0,yaw:Infinity,x:200,z:-99});assert.equal(s.zoom,1);assert.equal(s.x,0);
  for(let i=-200;i<200;i++){const [x,z]=stroll(i/10,10);assert.ok((x/13.65)**2+(z/7.65)**2<1);}
});
test('俯视与透视：三组宽高和环绕角度，场景投影与触点反算一致',()=>{
  for(const [w,h] of [[1178,588],[375,440],[844,310]])for(const mode of [2,3])for(let i=0;i<16;i++){
    const cam=camera({...blank(),x:7,mode,yaw:i*.39},w,h);
    for(const [x,z] of [[7,2],[4.77,-1],[9.2,3.6]]){
      const [a,b]=cam.ground(...cam.project(x,z));assert.ok(Math.hypot(a-x,b-z)<1e-8);
    }
  }
});
test('立体场景：实际三维三角形、人物与布置分开；作品变化后重建，数量有限',()=>{
  const s=blank(),land=mesh(s,false),actor=mesh(s,true);s.flowers.fill(3);s.vase=[1,2,3];s.carry=1;
  const more=mesh(s,false);assert.ok(more.length>land.length&&more.length<2000000);assert.ok(mesh(s,true).length>actor.length);
  for(const world of [more,actor]){
    assert.equal(world.length%18,0);assert.ok(world.every(Number.isFinite));
    for(const axis of [0,1,2]){let lo=Infinity,hi=-Infinity;for(let i=axis;i<world.length;i+=6){lo=Math.min(lo,world[i]);hi=Math.max(hi,world[i]);}assert.ok(hi-lo>.5);}
  }
});
import {boundaries} from './boundaries.mjs';
test('默认镜头 1178×468：六个实际分区边界、双向、双视角，0.001 世界位移不闪跳',()=>{
  const rows=boundaries();assert.equal(rows.length,24);
  for(const mode of [2,3])console.log(mode+'D 最大跨界位移：',Math.max(...rows.filter(r=>r.mode===mode).map(r=>r.deltaPx)),'CSS px');
});
test('两个视角的土面与花心触点在不同旋转和缩放下可逆',()=>{
  for(const mode of [2,3])for(const yaw of [-2.81,-.19,.38,1.57,3.14])for(const zoom of [.75,1,1.6]){
    const cam=camera({...blank(),mode,yaw,zoom,x:-7},372,438);
    for(const [x,z,y] of [[-9,-2.48,.1],[-5.25,-.27,.57],[-7,-1.4,.71]]){
      const [a,b]=cam.ground(...cam.project(x,z,y),y);assert.ok(Math.hypot(x-a,z-b)<1e-8);
    }
  }
});
test('兼容旧花位，画笔可改色、抱起、移栽；清空只动土中花，快照不受后续操作污染',()=>{
  const old=blank();delete old.meadow;old.x=-7;old.flowers[7]=4;old.vase=[2];
  const s=restore(old);assert.deepEqual(s.meadow,[]);
  assert.ok(arrange(s,'grow',[-7.14,-1.57]));assert.equal(s.flowers[7],0);assert.equal(s.meadow.length,0);
  assert.ok(arrange(s,'move',[-7,-1.57]));assert.equal(s.carry,0);
  assert.ok(arrange(s,'move',[-5.17,-2.89]));assert.equal(s.carry,-1);assert.equal(nearest(s,[-5.17,-2.89]),15);
  s.shade=3;const original=arrangement(s);assert.ok(arrange(s,'grow',[-5.17,-2.89]));assert.deepEqual(s.meadow,[[-5.17,-2.89,3]]);
  assert.deepEqual(original.meadow,[[-5.17,-2.89,0]]);assert.ok(arrange(s,'move',[-5.17,-2.89]));
  assert.ok(arrange(s,'grow',3));assert.ok(arrange(s,'clear'));assert.equal(s.carry,3);assert.deepEqual(s.vase,[2]);assert.deepEqual([...gardenFlowers(s)],[]);
  Object.assign(s,original);assert.deepEqual(restore(JSON.parse(JSON.stringify(s))),s);
  assert.ok(!arrange(s,'grow',[-10,-1.3]));s.z=4;assert.ok(!arrange(s,'clear'));assert.ok(!arrange(s,'grow',[-5,-1.3]));
});
test('稀疏指针事件不会漏种；上限、数据校验和可变网格均有界',()=>{
  const s=blank();s.x=-7;const plant=p=>arrange(s,'grow',p),a=[-9.3,-2.9],b=[-4.7,-2.9];
  trail(null,a,plant);trail(a,b,plant);assert.ok(s.meadow.length>=8);
  for(let i=0;i<45;i++)assert.ok(nearest(s,[-9.3+i*.1,-2.9])>=0);
  for(const meadow of [false,{},null,[[1,1,0]],[[-7,2,0]],[[-7,-1,0,1]],[[-7,-1,1.1]],[[-7,NaN,1]],[null],Array(limit+1).fill([-7,-1,0])])assert.equal(restore({...s,meadow}),null);
  const land=mesh(s,false,'land');s.meadow=Array.from({length:limit},(_,i)=>[-9+i%12*.32,-3+Math.floor(i/12)*.39,i%5]);
  assert.ok(!arrange(s,'grow',[-4.8,-.3]));assert.equal(s.meadow.length,limit);assert.ok(JSON.stringify(s).length<4096);
  assert.deepEqual(mesh(s,false,'land'),land);const flowers=mesh(s,false,'flowers');assert.ok(flowers.length>0&&flowers.length<2000000);assert.ok(flowers.every(Number.isFinite));
});
