// 离屏视图夹具：喂入边界快照，不当作实战证据。校验场上对象只读、遮挡顺序及容错。
import assert from'node:assert/strict';import{readFileSync}from'node:fs';import{join}from'node:path';import{root}from'./assemble.mjs';
const code=readFileSync(join(root,'src/ui/art-direction/football.js'),'utf8');
const noop=()=>{},clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
function check(quiet,ai){
 const calls=[],images=[],nets=[],tags=[];
 class Mesh{constructor(){this.edges=[]}moveTo(...p){this.edges.push(p)}lineTo(...p){this.edges.push(p)}quadraticCurveTo(...p){this.edges.push(p)}}
 class Bitmap{constructor(){images.push(this);this.naturalWidth=0}}
 const s={rule:1,ot:false,round:1,t:45,matchId:3,field:{ball:{x:600,y:138,vx:-400,vy:-260},goals:[0,0],serve:0}};
 const ctx={s,clamp,matchMedia:()=>({matches:quiet}),Path2D:Mesh,Image:Bitmap,postArt:{pitch:'field',squad:'atlas'},W:1200,team:['a','b'],vectorGame:ai,me:0,namedDuel:false,looks:[['测试','#bdf','#648']],look:()=>0,headgear:noop,
  g:{save:noop,restore:noop,scale:noop,translate:noop,rotate:noop,drawImage:(o,...args)=>{assert.ok(args.every(Number.isFinite));calls.push([o.src,...args])}},
  path:p=>{if(p instanceof Mesh)nets.push(p)},local:(x,y,t,z,fn)=>fn(),rr:noop,text:(...args)=>tags.push(args),oval:noop,disk:noop};
 const f=Function(...Object.keys(ctx),`'use strict';${code}\nreturn {ground:postGround,actor:postPlayer,ball:postBall,hide:postHideEcho,v:()=>postGame}`)(...Object.values(ctx));
 assert.equal(f.ground(0),false);assert.equal(images.length,0);
 s.rule=6;assert.equal(f.ground(0),false);assert.equal(images.length,2);images[0].complete=true;images[0].naturalWidth=1200;
 assert.equal(f.ground(.01),false);images[1].complete=true;assert.equal(f.ground(.02),false);images[1].naturalWidth=1200;
 const p={x:400,y:276,vx:0,vy:0,face:1};
 function draw(t){const before=JSON.stringify([p,s]);calls.length=0;assert.ok(f.ground(t));assert.equal(f.actor(p,0,t),!ai);assert.ok(f.ball(s.field.ball));assert.equal(JSON.stringify([p,s]),before);assert.deepEqual(calls.at(-1).slice(0,5),['atlas',960,0,240,240]);assert.equal(calls.filter(([key,x])=>key==='atlas'&&x===960).length,1,'只画场上唯一实球');
 assert.equal(calls.filter(([key,x])=>key==='atlas'&&x!==960).length,ai?0:1,'独立 AI 交回原机体');return f.v()}
 assert.equal(draw(.03).actors[0].pose,0);s.field.ball.vy=180;p.vx=252;assert.equal(draw(.06).wall.y,119);assert.equal(f.v().actors[0].pose,1);
 p.vx=0;assert.equal(draw(.1).actors[0].pose,2);p.burst=.12;assert.equal(draw(.16).actors[0].pose,3);
 Object.assign(s.field.ball,{x:1149,y:385,vx:760,vy:250});draw(.22);s.field.goals[0]=1;s.field.serve=1;Object.assign(s.field.ball,{x:600,y:340,vx:0,vy:0});
 const hit=draw(.24).net;assert.equal(hit.side,1);assert.ok(hit.y>385&&hit.y<391);draw(.31);assert.equal(f.v().net,hit);
 assert.equal(nets.at(-1)===nets.at(-2),quiet);draw(1.26);assert.equal(nets.at(-1),nets.at(-2));assert.equal(images.length,2);
 for(const t of ['进球 +50','进球 +100','射门！','强射'])assert.ok(f.hide(t));
 for(const t of ['抢断','技能','解围','进球奖励'])assert.equal(f.hide(t),false);
 for(const i of [1,0]){
  const at=2+i*1.5;s.field.serve=0;Object.assign(s.field.ball,{x:i?51:1149,y:302,vx:i?-800:800,vy:50});draw(at);
  s.field.goals[i]++;s.field.serve=1;Object.assign(s.field.ball,{x:600,y:340,vx:0,vy:0});
  for(let j=0;j<66;j++)assert.equal(draw(at+.02+j/60).net.side,1-i);
 }
 s.round++;assert.equal(draw(4).net,null);s.ot=true;assert.equal(f.hide('进球 +50'),false);assert.equal(f.ground(5),false);assert.equal(f.actor(p,0,5),false);assert.equal(f.ball(s.field.ball),false);
 assert.ok(tags.every(([t])=>t.startsWith('▲')));console.log('OK 资源延迟/失败、四姿势、反弹、网兜回弹、画球顺序、快照只读、换局与加时，减少动态',quiet,'原机体',ai);
}
for(const ai of [false,true])for(const quiet of [false,true])check(quiet,ai);
