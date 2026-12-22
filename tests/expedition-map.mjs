// 在隔离作用域中驱动实际房主步进、客端指令和 S 快照，不读取玩家存档。
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {catalog,compileRules} from '../tools/modules.mjs';
import {compileContent} from '../tools/content.mjs';
const root=fileURLToPath(new URL('../src/',import.meta.url));
const read=name=>readFileSync(root+name+'.js','utf8');
const entry=read('entry/party');
const code=[entry.slice(entry.indexOf(' const rand='),entry.indexOf(' let g=')),
 read('ui/canvas'),read('characters/party'),read('modes/challenge'),catalog(),read('core/squad'),read('modes/casual'),compileContent(root),read('levels/routes'),
 read('storage/voyage').split('const vDisk=')[0],read('network/state'),read('network/party'),read('modes/dock'),read('modes/expedition'),compileRules('party')].join('\n');
const make=Function('host','Math','assert',`'use strict';
 const online=true,W=1200,H=660,TAU=2*Math.PI,vectorGame=false,me=host?0:1;
 const setInterval=()=>{},checkpoint=()=>assert.fail('试航写入存档');
 let dirty=false,netReady=true,packet='',socketStatus='',registered='ok';
 const ws={readyState:1,bufferedAmount:0,send(m){packet=m}};
 ${code}
 return {riftRemember,riftPilotTick,riftRoomTick,riftPortMap,riftPortOpen,riftHarborFree,riftHarborSight,riftIntercept,riftPortRooms,riftPortDoors,riftPortGates,get s(){return s},command,step,received,commitVoyage,portResult,riftExploreStart,riftBuy,descendRift,
  gate:()=>riftHere(s.fight.run),snapshot(){sendSnapshot();return packet},
  init(n,grade,seed){s.mode=8;s.roster=seats.map(i=>i<n?i+1:0);s.ready=seats.map(()=>true);setPartyGrade(s,grade);start();s.v.seed=seed;}
 };`);
function launch(n=1,level=1,arm=0,seed=37){
 const math=Object.create(Math);let x=seed;
 math.random=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
 const g=make(true,math,assert),s=g.s;
 g.init(n,level,seed);g.riftExploreStart();assert.equal(s.deck,'armory');
 g.choose=k=>g.command(0,[0,0,'vote'+s.turn,k]);
 g.choose(arm);g.riftExploreStart();assert.equal(s.phase,'play');
 g.advance=(ticks=1)=>{for(let i=0;i<ticks;i++)g.step(1/90)};
 g.walk=(axis,v)=>{
  const room=s.fight.harbor?.id;
  for(let i=0;i<1400;i++){
   if(s.phase!=='play'||room!==s.fight.harbor?.id){g.stop();return}
   const dif=s.p.map(p=>v-p[axis]);
   for(const [j,d] of dif.entries()){
    const input=Math.abs(d)<2?0:Math.sign(d);
    const guard=s.p.length>1&&s.fight.beams.some(b=>b.t>0&&b.t<.25);
    g.command(j,[axis==='x'?input:0,axis==='y'?input:0,guard?'guard':'']);
   }
   if(dif.every(d=>Math.abs(d)<2))return;
   g.advance();
  }
  assert.fail(`行走卡住 ${g.gate().id} ${room} ${s.p.map(o=>[o.x,o.y])} ${axis} ${v}`);
 };
 g.stop=()=>s.p.forEach(p=>g.command(p.i,[0,0,'']));
 g.next=()=>{assert.equal(s.deck,'fork');g.choose(0);g.commitVoyage();assert.equal(s.phase,'play')};
 return g;
}
let transitions=0,peak=0;
function sample(g){peak=Math.max(peak,Buffer.byteLength(g.snapshot()));assert.ok(peak<32768)}
function door(g,d,to){
 const h=g.s.fight.harbor,from=h.id,gate=g.riftPortDoors[d];
 assert.equal(g.riftPortRooms[from].doors[d],to);
 assert.ok(g.riftPortOpen(h,to));
 if(gate.dx){g.walk('y',gate.y);g.walk('x',gate.x)}
 else {g.walk('x',gate.x);g.walk('y',gate.y)}
 assert.equal(h.id,to,`${from}→${to}`);assert.equal(g.s.phase,'play');
 for(const p of g.s.p)assert.ok(g.riftHarborFree(p,17),'出生点不能卡进货柜');
 assert.equal(g.s.stage,0);sample(g);
}
function fight(g,x=564){
 const s=g.s,h=s.fight.harbor,id=h.id;
 g.walk('y',342);g.walk('x',x);
 for(let i=0;i<1600&&!h.done.includes(id)&&s.phase==='play';i++){
  if(i%90===0)sample(g);
  if(i%440===115)for(const p of s.p)g.command(p.i,[0,0,'guard']);
  g.advance();
 }
 assert.ok(h.done.includes(id),`${id} ${s.p[0].arm} 清场失败 ${s.failed} ${JSON.stringify(s.fight.foes)}`);
 const balance=s.fight.run.stamps;
 g.advance(100);assert.equal(s.phase,'play');assert.equal(h.id,id);assert.equal(s.stage,0);
 assert.equal(s.fight.run.stamps,balance);assert.equal(s.fight.foes.length,0);
}
function short(g){
 const h=g.s.fight.harbor;
 assert.deepEqual([...g.riftPortMap(h)].sort(),['dock','guard','raid']);
 door(g,'E','guard');assert.ok(!g.riftPortOpen(h,'chief'));fight(g);
 door(g,'E','chief');assert.ok(!g.s.fight.foes[0].jam);fight(g);
 assert.deepEqual(h.seen,['dock','guard','chief']);assert.equal(g.s.fight.run.stamps,4);
 door(g,'S','lift');
}
function detour(g){
 const f=g.s.fight,h=f.harbor,run=f.run;
 door(g,'N','raid');fight(g,600);assert.equal(h.wave,2);
 assert.equal(run.stamps,3);door(g,'N','vault');g.advance(60);
 assert.ok(!run.atlas.perks.coil,'四人出生也不应自动开箱');g.walk('y',342);g.advance(60);
 assert.equal(run.atlas.perks.coil,true);assert.equal(run.stamps,3);
 door(g,'S','raid');assert.equal(f.foes.length,0);
 door(g,'N','vault');g.walk('y',342);g.advance(90);assert.equal(run.stamps,3);
 door(g,'S','raid');g.walk('y',426);g.walk('x',970);door(g,'E','shop');
 g.walk('y',342);g.walk('x',600);g.advance(120);
 assert.equal(run.atlas.perks.prism,true);assert.equal(run.stamps,0);
 door(g,'E','relay');g.walk('y',342);g.walk('x',365);g.advance(215);
 assert.equal(h.relay,0,'停在起点不可无限续时');g.walk('x',835);assert.equal(run.stamps,0);
 g.walk('x',365);g.walk('x',835);assert.equal(run.stamps,1);
 door(g,'W','shop');g.walk('x',600);g.advance(120);assert.equal(run.stamps,1);
 door(g,'E','relay');g.walk('y',342);g.walk('x',365);g.walk('x',835);assert.equal(run.stamps,1);
 door(g,'S','chief');const boss=f.foes[0];assert.equal(boss.jam,true);
 g.walk('y',342);g.command(0,[0,0,'guard']);g.advance();assert.ok(g.s.p[0].armed);
 for(let i=0;i<189&&boss.jam;i++)g.advance();
 assert.equal(boss.jam,false);assert.equal(boss.shots,1);assert.equal(g.s.bolts.length,0);assert.equal(g.s.ground.length,0);
 fight(g,600);assert.equal(run.stamps,4);door(g,'S','lift');
 assert.deepEqual(h.seen,['dock','raid','vault','shop','relay','chief','lift']);
}
function cross(g,id){
 const s=g.s,gate=g.riftPortGates.find(o=>o.to===id);
 g.walk('y',gate.y);g.walk('x',gate.x);assert.equal(s.phase,'dock');
 assert.equal(s.stage,1);assert.deepEqual(s.fight.run.atlas.path,['A1',id]);transitions++;
}
for(const level of [0,1,2])for(const n of [1,2,3,4])for(let choice=0;choice<4;choice++){
 const g=launch(n,level,0,choice+24),s=g.s,run=s.fight.run;
 const route=['A1',choice&1?'B1':'A2','B2','C1',choice&2?'D1':'C2','D2'];
 assert.equal(s.p[0].hp,[10,8,7][level]);short(g);cross(g,route[1]);g.next();
 for(let i=1;i<route.length;i++){
  const id=route[i];assert.equal(g.gate().id,id);assert.equal(s.stage,i);
  assert.deepEqual(run.atlas.path,route.slice(0,i+1));
  assert.equal(s.fight.scale,[.8,1,1.2][level]*(1+.95*(n-1)));
  const to=route[i+1]||'END',gate=g.gate().gates.find(o=>o.to===to);
  g.walk('x',1004);g.walk('y',gate.y);
  assert.equal(s.phase,'play');assert.equal(run.atlas.seen[id],0);
  assert.equal(run.atlas.paid[id],0);assert.equal(s.stage,i);sample(g);
  g.walk('x',1100);g.advance(5);assert.equal(s.phase,'dock');transitions++;
  if(to==='END'){
   assert.equal(s.deck,'receipt');assert.equal(s.failed,'');assert.equal(run.chips.length,5);
   g.descendRift();assert.equal(s.deck,'armory');assert.ok(!run.atlas);
  }else{
   assert.equal(s.stage,i+1);assert.equal(run.atlas.id,to);g.next();
  }
 }
}
console.log('OK 方向输入短线 → 后续四分路 × 三档 × 1–4 人，实走传送次数',transitions);
for(const grade of [0,1,2])for(const n of [1,2,3,4]){
 const g=launch(n,grade);detour(g);cross(g,'B1');g.next();const p=g.s.p[0];
 assert.ok(g.s.fight.run.atlas.perks.coil);g.command(0,[1,0,'q']);g.advance();const cd=p.qd;
 g.command(0,[1,0,'dash']);g.advance();assert.ok(cd-p.qd>=2);
}
console.log('OK 12 趟绕路：两波、回访、线圈、折射盾、接力超时、稽查长首轮失效、跨图减冷却');
for(let arm=0;arm<6;arm++)for(let grade=0;grade<3;grade++)short(launch(1,grade,arm));
console.log('OK 六枪 × 三档哨站和稽查长清房，样本峰值',peak);
// 以下是边界夹具，不作为上面的路线实走证据。使用实际 S 包比较同进程客端。
function mirror(g,guest){
 sample(g);guest.received(g.snapshot());
 const s=g.s,copy=guest.s;
 for(const key of ['stage','phase','hard','assist'])assert.equal(copy[key],s[key]);
 const expected=JSON.parse(JSON.stringify(s.fight,(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v));
 for(const key of ['run','harbor','foes','cells'])assert.deepEqual(copy.fight[key],expected[key]);
 for(const a of s.p)for(const k of ['x','y','hp'])assert.ok(Math.abs(copy.p[a.i][k]-a[k])<.001);
}
// 直接驱动原判定函数以测严格距离边界，避免每帧 ~10 像素的冲刺步幅跳过临界点。
for(const harbor of [true,false])for(const turbo of [false,true]){
 const g=harbor?launch(1,1,3):make(true,Math,assert),s=g.s;
 if(harbor)door(g,'E','guard');
 else {
  g.init(1,1,37);g.command(0,[0,0,'vote'+s.turn,3]);g.commitVoyage();
  for(let i=0;i<450&&s.phase==='count';i++)g.step(1/90);
 }
 const f=s.fight,p=s.p[0],[cell,other]=f.cells,period=turbo?4:8;
 assert.equal(!!f.harbor,harbor);assert.equal(s.phase,'play');
 if(harbor)assert.deepEqual(f.cells,[{x:294,y:455,t:0},{x:908,y:227,t:0}]);
 if(turbo)f.run.forge='turbo';
 const shot=dx=>g.riftIntercept({x:cell.x+dx,y:cell.y},[]);
 const touch=(dx,burst)=>{
  Object.assign(p,{x:cell.x+dx,y:cell.y,burst,sd:3});g.riftRemember(p);g.riftPilotTick(p,1/90,0);
 };
 const flashes=()=>s.fx.filter(o=>o.msg==='放电').length;
 assert.ok(shot(36)&&!shot(37));touch(0,0);touch(57,.1);assert.equal(cell.t,0);
 if(harbor)Object.assign(f.foes[0],{x:cell.x+120,y:cell.y});
 const hp=f.foes[0]?.hp;
 touch(56,.1);assert.equal(cell.t,period);assert.equal(other.t,0);assert.equal(flashes(),1);
 assert.equal(p.over,3);assert.ok(p.armed);assert.equal(p.sd,turbo?0:3);assert.ok(!shot(0));
 if(harbor){assert.equal(f.foes[0].hp,hp-22);mirror(g,make(false,Math,assert))}
 for(let i=0;i<period*90-1;i++)g.riftRoomTick(f,1/90,[p]);
 assert.ok(cell.t>0&&cell.t<.012);touch(0,.1);assert.equal(flashes(),1);assert.ok(!shot(0));
 g.riftRoomTick(f,2/90,[p]);assert.equal(cell.t,0);assert.ok(shot(36));
 touch(0,.1);assert.equal(flashes(),2);assert.equal(cell.t,period);
}
console.log('OK 港区及经典电容：37/57 边界、阻弹、放电伤害、4/8 秒冷却、恢复复触与客端快照');
for(const grade of [0,1,2]){
 const g=launch(1,grade,3),s=g.s,f=s.fight,p=s.p[0];
 door(g,'E','guard');const e=f.foes[0];
 while(!e.aiming&&s.elapsed<4)g.advance();
 assert.ok(Math.abs(e.aiming.t-([1.4,1.15,.9][grade]-1/90))<.0001);
 assert.equal(e.aiming.n,grade?3:1);const aim=e.aiming,oldY=p.y;
 g.walk('y',454);assert.equal(aim.y,oldY);
 for(let i=0;i<150&&e.aiming;i++)g.advance();assert.equal(e.shots,1);
 assert.equal(s.bolts.length,grade?3:1);assert.equal(s.ground.length,+(grade===2));
 if(grade===2)assert.equal(s.ground[0].y,p.y);
 // 单独进入后续图，再验证旧激光，不把它错当成 A1 的攻击。
 const b=launch(1,grade);short(b);cross(b,'A2');b.next();b.advance(113);
 const hp=b.s.p[0].hp;assert.ok(Math.abs(b.s.fight.beams[0].t-([1.4,1.15,.9][grade]-1/90))<.0001);
 b.walk('x',270);b.walk('y',490);b.advance(120);assert.equal(b.s.p[0].hp,hp);
}
console.log('OK 单发 / 扇射 / 追击落雷，锁定旧位置与新落点，后续图预警避让');
{
 const g=launch(),s=g.s,p=s.p[0];g.walk('y',251);g.walk('x',396);
 g.command(0,[-1,0,'dash']);g.advance(28);g.stop();assert.ok(p.x>363);
 assert.ok(!g.riftHarborSight(p,{x:172,y:251}));assert.ok(g.riftHarborSight(p,{x:503,y:251}));
 assert.ok(g.riftIntercept({x:306,y:251},[p]));assert.ok(!g.riftIntercept({x:678,y:251},[p]));
}
{
 const g=launch(),s=g.s,h=s.fight.harbor;door(g,'E','guard');
 const foe=s.fight.foes[0];g.advance(42);assert.ok(foe.hp>0&&foe.hp<foe.max);
 door(g,'W','dock');const health=foe.hp;assert.equal(s.bolts.length,0);
 door(g,'E','guard');assert.equal(s.fight.foes[0].hp,health);assert.equal(h.wave,1);
 assert.equal(s.fight.run.stamps,0);assert.ok(!s.fight.foes[0].aiming);
 // 在锁门上清场仍不穿门；连按确认、等待、错误投票都不能代签。
 Object.assign(s.p[0],{x:1102,y:342});for(const e of s.fight.foes)e.hp=0;
 g.advance(170);g.commitVoyage();g.choose(0);g.advance();assert.equal(h.id,'guard');
 assert.ok(h.safe.includes('E'));g.walk('x',990);door(g,'E','chief');
 door(g,'W','guard');assert.equal(s.fight.foes.length,0);assert.equal(s.fight.run.stamps,1);
 assert.equal(s.drops.length,0);
}
console.log('OK 冲刺撞箱、双方直射拦截、带伤撤退和重入、开闸重踩、回访不重刷');
{
 const g=launch(2,2),s=g.s,h=s.fight.harbor,[p,q]=s.p,guest=make(false,Math,assert);
 Object.assign(p,{x:600,y:160});Object.assign(q,{x:1102,y:342});g.advance(40);
 assert.equal(h.id,'dock');mirror(g,guest);
 Object.assign(p,{x:530,y:342});g.received('M1,0,0,0');g.advance();assert.equal(h.id,'dock');mirror(g,guest);
 g.received('M1,2,0,0');g.advance();mirror(g,guest);
 door(g,'E','guard');g.advance(57);mirror(g,guest);fight(g);door(g,'E','chief');fight(g);door(g,'S','lift');
 Object.assign(p,{x:922,y:239});Object.assign(q,{x:922,y:445});g.advance(20);
 assert.equal(s.stage,0);mirror(g,guest);
 g.received('M1,0,0,0');p.down=5;p.hp=0;g.advance();assert.equal(s.stage,0);assert.equal(s.phase,'play');
 g.received('M1,2,0,0');mirror(g,guest);s.paused=true;g.advance(90);assert.equal(s.stage,0);
 s.paused=false;g.advance(2);assert.equal(s.stage,1);assert.equal(s.fight.run.atlas.id,'B1');mirror(g,guest);
 g.next();assert.ok(p.down>4);assert.equal(p.hp,0);mirror(g,guest);
 q.down=3;q.hp=0;g.advance();assert.equal(s.failed,'全队倒下');assert.equal(s.deck,'receipt');
}
{
 const g=launch(4,1),guest=make(false,Math,assert),s=g.s;detour(g);
 g.received('M1,0,3,4');g.advance(12);g.received('M1,2,3,4');mirror(g,guest);
 cross(g,'B1');const old=s.turn;g.choose(0);g.riftBuy('roll');g.command(0,[0,0,'vote'+old,1]);
 g.commitVoyage();assert.equal(s.phase,'dock');g.next();mirror(g,guest);
 assert.equal(s.fight.run.stamps,2);assert.ok(s.fight.run.atlas.perks.coil);
 const gate=g.gate().gates[0];for(const p of s.p)Object.assign(p,{x:gate.x,y:gate.y});
 g.advance(5);assert.equal(s.stage,2);assert.equal(s.deck,'fork');mirror(g,guest);
}
console.log('OK 分站、掉线 AI 不代签、同门只过一次、原席重连、倒地带离、暂停、团灭与过期投票');
{
 const g=launch(2),s=g.s,[p,q]=s.p,f=s.fight;door(g,'N','raid');fight(g,600);
 g.walk('y',426);g.walk('x',970);door(g,'E','shop');
 Object.assign(q,{x:600,y:342});g.advance(180);assert.equal(f.run.stamps,3);
 Object.assign(p,{x:600,y:342});g.advance(83);p.x=475;g.advance();assert.equal(f.harbor.charge,0);
 p.x=600;g.advance(127);assert.equal(f.run.stamps,0);assert.ok(f.run.atlas.perks.prism);
 // 有足够余额时再走一次，不得再扣款或把重复装备折现。
 f.run.stamps=5;door(g,'E','relay');door(g,'W','shop');g.walk('x',600);g.advance(130);
 assert.equal(f.run.stamps,5);
}
console.log('OK 购买限房主、离台取消、双人只扣一次、再入不重扣');
function walkTo(g,id){
 if(g.gate().id==='A1'){short(g);cross(g,id==='B1'?'B1':'A2');g.next()}
 while(g.gate().id!==id){
  const gates=g.gate().gates,gate=gates.find(o=>o.to===id)||gates[0];
  assert.notEqual(gate.to,'END');g.walk('x',1002);g.walk('y',gate.y);g.walk('x',1100);g.next();
 }
}
function openLab(g){
 const map=g.gate(),[one,two]=map.pads;
 g.walk('x',one.x);g.walk('y',one.y);g.walk('x',two.x);
 assert.ok(g.s.fight.run.atlas.paid[map.id]&1,map.id+' 接力');
 g.walk('y',one.y<334?184:484);g.walk('x',633);
}
for(const id of ['A2','B1','B2','C1','C2','D1','D2']){
 const g=launch(1,0),s=g.s;
 walkTo(g,id);openLab(g);const f=s.fight,j=f.job;
 if(id==='B1'||id==='D2'){
  g.walk('x',735);g.advance(130);
  assert.ok(id==='B1'?s.ground.length||j.cool>0:f.beams.length||j.cool>0);
  g.advance(1370);
 }else if(id==='A2'||id==='D1'){
  g.walk('x',718);g.command(0,[1,0,'dash']);g.advance();g.command(0,[0,0,'']);g.advance(29);
 }else if(id==='C2'){
  g.walk('x',763);for(let i=0;j.flash>.7&&i<180;i++)g.advance();g.command(0,[0,0,'guard']);g.advance(75);
 }else if(id==='B2'){
  g.walk('x',852);g.advance(98);g.walk('x',680);g.advance(98);
 }else {g.walk('x',677);g.advance(83)}
 const a=f.run.atlas;
 assert.ok(a.paid[id]&4,id+' 工房 '+JSON.stringify(j));
 assert.equal(a.id,id);assert.equal(s.phase,'play');
 const prize=f.run.stamps;g.advance(20);assert.equal(f.run.stamps,prize);
 g.walk('x',1000);assert.equal(s.phase,'play');
}
console.log('OK A2–D2 七张图：实际按键进工房，冲刺/守炉/精英/盲投/反射/潮汐/首领及近路');
{
 const g=launch(),s=g.s;walkTo(g,'C1');g.walk('x',690);g.walk('y',235);
 assert.ok(s.fight.foes.some(e=>e.twin));g.advance(810);
 assert.equal(s.fight.run.atlas.paid.C1,2);assert.equal(s.stage,3);
}
{
 const g=launch(2,0),guest=make(false,Math,assert);
 walkTo(g,'A2');g.walk('x',723);g.walk('y',182);g.advance(510);
 const f=g.s.fight,r=f.run;
 assert.equal(r.atlas.paid.A2,2);assert.equal(r.stamps,7);
 g.walk('x',230);g.advance(120);assert.equal(r.stamps,4);assert.equal(r.atlas.paid.A2,10);
 assert.ok(r.atlas.perks.jet);g.walk('x',414);g.walk('x',230);g.advance(150);assert.equal(r.stamps,4);
 g.received('M1,0,0,0');g.advance();g.received('M1,2,0,0');guest.received(g.snapshot());
 assert.deepEqual(guest.s.fight.run.atlas,r.atlas);assert.equal(guest.s.fight.run.stamps,4);
 assert.equal(guest.s.fight.job.seed,f.job.seed);
}
console.log('OK 暗室：两人同时站台只扣一次，掉线重连装备、事件、邮件与进度相同');
// 路线收益差异：同样冲刺输入下测涡轮；在同一张图、同一枪、同一距离下测长镜。
{
 const g=launch(1,0),s=g.s;walkTo(g,'A2');openLab(g);g.walk('x',718);
 g.command(0,[1,0,'dash']);g.advance();g.command(0,[0,0,'']);g.advance(21);
 assert.ok(s.fight.run.atlas.perks.jet);g.walk('x',1004);g.walk('y',206);g.walk('x',1100);g.next();
 g.command(0,[1,0,'dash']);g.advance();assert.ok(s.p[0].cd<=1.73);assert.ok(s.fight.fields.some(o=>o.kind==='orbit'));
}
function shotFromBranch(id){
 const g=launch(1,0,0,47);walkTo(g,id);
 if(id==='B1'){
  openLab(g);g.walk('x',742);g.advance(650);assert.ok(g.s.fight.run.atlas.perks.scope);
 }
 g.walk('x',1004);g.walk('y',g.gate().gates[0].y);g.walk('x',1100);g.next();
 walkTo(g,'C2');const f=g.s.fight;
 assert.equal(f.run.atlas.id,'C2');g.walk('x',784);
 const e=f.foes.find(o=>o.k===4);
 g.command(0,[0,1,'']);for(let i=0;i<50&&e.hp===e.max;i++)g.advance();
 assert.ok(e.hp<e.max);return e.max-e.hp;
}
const regular=shotFromBranch('A2'),scoped=shotFromBranch('B1');
assert.ok(Math.abs(regular*1.32-scoped)<1e-6);
console.log('OK 分路对照：涡轮冲刺释放清弹场；C2 同枪远射首击',regular,'→',scoped);
console.log('OK 抽样快照峰值',peak,'字节');
