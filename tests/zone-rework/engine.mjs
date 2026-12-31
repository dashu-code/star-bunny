import {adapt,root} from './assemble.mjs';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {compileRules,catalog} from '../../tools/modules.mjs';
const read=path=>readFileSync(join(root,'src',path),'utf8').replaceAll('\r\n','\n');
const entry=read('entry/duel.js');
const code=[catalog(),read('characters/powers.js'),adapt('modes/objectives.js',read('modes/objectives.js')),read('modes/side-games.js'),compileRules('duel'),
 entry.slice(entry.indexOf('const empty='),entry.indexOf('\n',entry.indexOf('const fresh='))),adapt('core/duel.js',read('core/duel.js'))].join('\n');
const create=Function('Math',`'use strict';
const W=1200,H=660,$=()=>null,me=0,online=true,team=['red','blue'],pi=Math.PI,TAU=2*pi;
const dxy=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),clamp=(n,x,y)=>Math.min(y,Math.max(x,n)),rand=(a,b)=>a+(b-a)*Math.random();
function mode(next){s.mode=next}
${code}
// 关闭粒子和扬声器，保留原场上事件、角色冷却、陨石、移动、冲撞、技能和记分。
effect=()=>{};
let s=fresh();s.load={mods:[0,0],skins:[0,0],need:3,kind:1};s.need=3;s.order=[1,1,1,1,1];startRound();s.mode='fight';
return {get s(){return s},restore(j){s=JSON.parse(j)},controls,startRound,update,zoneRules,zoneSpot,zoneLock,zoneDrive,zoneAtlas,zoneSegment,zoneETA,station,zoneDepart,zoneSpeed,zoneRadius,clash,move,roundSetup};`);
export function match(map,seed=0){
 const math=Object.create(Math);let x=seed+913;
 math.random=()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296};
 const g=create(math);g.s.field.map=map;return g;
}
export function steer(c,p,t){const dx=t.x-p.x,dy=t.y-p.y,n=Math.max(25,Math.hypot(dx,dy));c.x=dx/n;c.y=dy/n}
