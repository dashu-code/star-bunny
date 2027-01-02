import test from 'node:test';import assert from 'node:assert/strict';import {check,measure} from './seam-check.mjs';
const row=(t,a,b,lock=true,flight=true)=>[t,lock,flight,a,b,true,!lock];
const start=[row(1785,0,0,true,false),row(1805,0,0),row(1850,0,0)],end=row(2225,1,1,false);
test('拦截维护端 1905 → 2225 的真实跳变及仅一帧的胜局',()=>{
 for(const x of [.027,.051]){
  const rows=[...start,row(1905,x,0),end];assert.equal(measure(rows).maxGap,320);assert.throws(()=>check(rows),/交接断帧/);
 }
});
test('有 RAF 但按钮或比分没有足够可见中间帧也失败',()=>{
 const rows=[...start,row(1905,.14,0),row(1950,.48,0),row(2000,.85,0),row(2050,1,0),row(2090,1,.1),row(2140,1,.54),row(2180,1,.83),end];
 assert.equal(check(rows).elapsed,420);
 for(const key of [3,4]){
  const bad=structuredClone(rows);for(const r of bad)if(r[key]!==1)r[key]=0;
  assert.throws(()=>check(bad),/中间帧不足/);
 }
});
