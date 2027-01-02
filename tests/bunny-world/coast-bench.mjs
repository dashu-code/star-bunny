// 用 db7c71b 的离线 HTML 做同机对照，不接触原工作树或浏览器配置。无录屏、不替换时钟。
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {browser,url,out,errors,shutdown} from './browser.mjs';
import {observe} from './inputs.mjs';
const previous=process.argv[2];assert.ok(previous,'参数为 db7c71b 构建的星际兔兔快递.html 路径');
const old=pathToFileURL(previous).href+'#game/bunny-world';
const digest=file=>createHash('sha256').update(readFileSync(new URL(file))).digest('hex');
const hash={before:digest(old),after:digest(url)};assert.notEqual(hash.before,hash.after);
const stats={hash,viewport:[844,390],method:'Edge headless SwiftShader, mobile emulation, DPR 1. Active RAF gaps in ms. No film.',runs:[]};
function summarize(gaps){
 gaps.sort((a,b)=>a-b);const pct=p=>+gaps[Math.ceil(gaps.length*p)-1].toFixed(2);
 return {count:gaps.length,p50:pct(.5),p95:pct(.95),over50:gaps.filter(v=>v>50).length};
}
async function run(b,name,mode){
 await b.cdp('Page.navigate',{url:'about:blank'});await b.until('location.href==="about:blank"');
 await b.cdp('Page.navigate',{url:name==='before'?old:url});await b.until(`!!document.querySelector('.bw .ink')`);await observe(b);
 await b.click(`[data-mode="${mode}"]`);await b.click('[data-go="-1"]');await wait(450);
 const gaps=[],times=[];
 for(const side of [1,-1,1,-1]){
   await b.run(`track();document.querySelector('[data-go="${side}"]').click()`);await b.arrived();
   const frames=await b.run('endTrack()'),end=frames.at(-1);
   assert.ok(end.mode===mode&&end.x===7*side&&end.z< -1);let first,last;
   for(let i=1;i<frames.length;i++){
     const a=frames[i-1],v=frames[i];if(v.x===a.x&&v.z===a.z)continue;
     if(first!==undefined)gaps.push(v.t-a.t);else first=v.t;
     last=v.t;
   }
   assert.ok(last-first>2000);times.push(Math.round(last-first));await wait(130);
 }
 const result={name,mode,times,...summarize(gaps)};stats.runs.push(result);console.log(result);
}
try{
 const b=await browser(url,844,390,true);
 for(const [name,mode] of [['before',2],['after',2],['after',3],['before',3]])await run(b,name,mode);
 assert.deepEqual(errors,[]);writeFileSync(new URL('bench.json',out),JSON.stringify(stats,null,2)+'\n');console.log('OK 2D/3D 两版各四段同路往返');
}finally{await shutdown();}
