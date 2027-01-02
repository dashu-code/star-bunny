// 同一配置交错冷/暖次序。只测实际可见图层，不替换时钟、绘图或导航 API。
import {instruments} from './source.mjs';import {assemble} from './assemble.mjs';
import {statSync,writeFileSync} from 'node:fs';import {join} from 'node:path';
const {browser,output,file,assert,preview,wait}=await instruments();
const dirs=[process.argv[3]||await assemble('cards'),process.argv[2]||await assemble()];
const size=dirs.map(dir=>['星际兔兔快递.html','极夜疾驰-AI对战.html','经典单人.html'].map(f=>statSync(join(preview(dir),f)).size));
const loop=ms=>`new Promise(done=>{
 let origin,last;const spans=[];requestAnimationFrame(function frame(t){origin??=t;if(last)spans.push(t-last);last=t;
 if(t-origin<${ms})return requestAnimationFrame(frame);
 spans.sort((a,b)=>a-b);const q=p=>+spans[Math.floor((spans.length-1)*p)].toFixed(1);
 done({n:spans.length,hz:+(spans.length*1000/(last-origin)).toFixed(1),p50:q(.5),p95:q(.95),max:q(1),long:spans.filter(n=>n>50.1).length});})})`;
const b=await browser(844,390),samples=[],motion=[];
const endpoints={solo:[0,'#solo'],versus:[0,'#versus'],classic:[2,''],ai:[1,'']};
try{
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`addEventListener('load',async()=>{
  const imgs=Array.from(document.querySelectorAll('#games .portPlate,.splash img'));
  const parcel=getComputedStyle(document.documentElement).getPropertyValue('--parcel');
  if(parcel&&document.querySelector('#shade .card')){const image=new Image();image.src=parcel.trim().slice(5,-2);imgs.push(image)}
  await Promise.all(imgs.map(i=>i.decode()));requestAnimationFrame(()=>window.viewStamp={n:imgs.length,paint:Math.round(performance.now())});
 })`});
 for(const [key,[index,hash]] of Object.entries(endpoints)){
  for(const i of [0,1,1,0,0,1,1,0,0,1]){
   await b.goto(file(dirs[i],index,hash));await b.until('!!window.viewStamp');
   const q=await b.run(`({...viewStamp,load:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd)})`);
   if(i)assert.equal(q.n,key==='solo'?3:key==='versus'?9:1,key);samples.push({key,i,...q});
  }
 }
 for(const [key,page,hash] of [['race',0,'#duel/3'],['classic',2,''],['ai',1,'']]){
  for(const i of [0,1,1,0]){
   await b.goto(file(dirs[i],page,hash));await b.click(page?'#start':'#go');
   await wait(page===2?450:3350);await b.key('KeyD',true);
   const a=await b.run(loop(1420));await b.key('KeyD',false);await b.key('KeyA',true);
   const c=await b.run(loop(1620));await b.key('KeyA',false);motion.push({key,i,a,c});console.log('motion',key,i,a.p95,c.p95);
  }
 }
 const summary=Object.keys(endpoints).map(key=>[key,...[0,1].map(i=>{
  const runs=samples.filter(v=>v.i===i&&v.key===key),median=field=>runs.map(q=>q[field]).sort((a,b)=>a-b)[2];
  return {images:median('n'),load:median('load'),paint:median('paint')};
 })]);console.log({size},summary);writeFileSync(join(output,'speed.json'),JSON.stringify({size,summary,samples,motion},null,1)+'\n');
}finally{await b.close()}
