// 同一配置交错冷/暖次序。只测实际可见图层，不替换时钟、绘图或导航 API。
import {instruments} from './source.mjs';import {assemble} from './assemble.mjs';
import {statSync,writeFileSync} from 'node:fs';import {join} from 'node:path';
const {browser,output,file,assert,preview,wait}=await instruments();
const dirs=[await assemble('matched'),process.argv[2]||await assemble()];
const size=dirs.map(dir=>['星际兔兔快递.html','极夜疾驰-AI对战.html','经典单人.html'].map(f=>statSync(join(preview(dir),f)).size));
const loop=ms=>`new Promise(done=>{
 let origin,last;const spans=[];requestAnimationFrame(function frame(t){origin??=t;if(last)spans.push(t-last);last=t;
 if(t-origin<${ms})return requestAnimationFrame(frame);
 spans.sort((a,b)=>a-b);const q=p=>+spans[Math.floor((spans.length-1)*p)].toFixed(1);
 done({n:spans.length,hz:+(spans.length*1000/(last-origin)).toFixed(1),p50:q(.5),p95:q(.95),max:q(1),long:spans.filter(n=>n>50.1).length});})})`;
const b=await browser(844,390),runs=[],movement=[];
try{
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`addEventListener('load',async()=>{
  const list=Array.from(document.querySelectorAll('#games.home .portPlate'));if(!list.length)return;
  await Promise.all(list.map(i=>i.decode()));requestAnimationFrame(()=>{window.homeStamp={n:list.length,paint:Math.round(performance.now())}});
 })`});
 for(const i of [0,1,1,0,0,1,1,0,0,1]){
  await b.goto(file(dirs[i],0,'#home'));await b.until('!!window.homeStamp');
  const view=await b.run(`(()=>{const n=performance.getEntriesByType('navigation')[0];return {...homeStamp,load:Math.round(n.loadEventEnd),dom:Math.round(n.domContentLoadedEventEnd),backing:Array.from(document.querySelectorAll('.cover canvas')).reduce((n,c)=>n+c.width*c.height,0)}})()`);
  assert.equal(view.n,i?5:1);const frames=await b.run(loop(610));runs.push({i,...view,frames});
  console.log(i,view,frames.p95);
 }
 for(const i of [0,1,1,0]){
  await b.goto(file(dirs[i],0,'#duel/6'));await b.click('#go');await b.until(`!!document.querySelector('[data-bp="stick"]')?.getClientRects().length`);await wait(3620);
  const pos=await b.point('[data-bp="stick"]',.83,.6,false);await b.fingers('Start',pos);const frames=await b.run(loop(3200));await b.fingers('End');movement.push({i,frames});
 }
 const median=(i,name)=>runs.filter(v=>v.i===i).map(v=>v[name]).sort((a,b)=>a-b)[2];
 const summary=[0,1].map(i=>({load:median(i,'load'),decoded:median(i,'paint'),canvasPixels:median(i,'backing')}));
 console.log({size,summary},movement);writeFileSync(join(output,'timing.json'),JSON.stringify({size,summary,runs,movement},null,1)+'\n');
}finally{await b.close()}
