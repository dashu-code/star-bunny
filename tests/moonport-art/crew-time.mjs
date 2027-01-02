// 同一配置交错冷/暖次序。只测实际可见图层，不替换时钟、绘图或导航 API。
import {instruments} from './source.mjs';import {assemble} from './assemble.mjs';
import {statSync,writeFileSync} from 'node:fs';import {join} from 'node:path';
const {browser,output,file,assert,preview,wait}=await instruments();
const dirs=[process.argv[3]||await assemble('routes'),process.argv[2]||await assemble()];
const size=dirs.map(dir=>['星际兔兔快递.html','极夜疾驰-AI对战.html','经典单人.html'].map(f=>statSync(join(preview(dir),f)).size));
const loop=ms=>`new Promise(done=>{
 let origin,last;const spans=[];requestAnimationFrame(function frame(t){origin??=t;if(last)spans.push(t-last);last=t;
 if(t-origin<${ms})return requestAnimationFrame(frame);
 spans.sort((a,b)=>a-b);const q=p=>+spans[Math.floor((spans.length-1)*p)].toFixed(1);
 done({n:spans.length,hz:+(spans.length*1000/(last-origin)).toFixed(1),p50:q(.5),p95:q(.95),max:q(1),long:spans.filter(n=>n>50.1).length});})})`;
const b=await browser(844,390),samples=[],motion=[];
const endpoints=['#home','#squad','#party/0','#party/4'];
try{
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`addEventListener('load',async()=>{
  const imgs=Array.from(document.querySelectorAll('#games .portPlate,#modes img'));
  await Promise.all(imgs.map(i=>i.decode()));requestAnimationFrame(()=>window.viewStamp={n:imgs.length,paint:Math.round(performance.now())});
 })`});
 for(const [j,hash] of endpoints.entries()){
  for(const i of [1,0,0,1,0,1,1,0,0,1]){
   await b.goto(file(dirs[i],0,hash));await b.until('!!window.viewStamp');
   const q=await b.run(`({...viewStamp,load:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd)})`);
   assert.equal(q.n,i||process.argv.includes('--same-art')?[5,6,1,1][j]:j?0:5,hash);samples.push({hash,i,...q});
  }
 }
 for(const id of [0,1,2,3,4,5])for(const i of [0,1]){
  await b.goto(file(dirs[i],0,'#party/'+id));if(!id||id>=3)await b.click('#config button:first-child');
  await b.click('#start');await wait(3280);if(id<3)await b.key('KeyA',true);
  const a=await b.run(loop(1660));if(id<3)await b.key('KeyA',false);
  await b.click(id===3?'[data-extra=up]':'#dash');const c=await b.run(loop(1850));
  motion.push({id,i,a,c});console.log('motion',id,i,a.p95,c.p95);
 }
 const summary=endpoints.map(hash=>[hash,...[0,1].map(i=>{
  const runs=samples.filter(v=>v.i===i&&v.hash===hash),median=field=>runs.map(q=>q[field]).sort((a,b)=>a-b)[2];
  return {images:median('n'),load:median('load'),paint:median('paint')};
 })]);console.log({size},summary);writeFileSync(join(output,'crew-time.json'),JSON.stringify({size,summary,samples,motion},null,1)+'\n');
}finally{await b.close()}
