// 文件大小与解码/进入。移动、转场另用 #25 的原硬件和软件计时工具，不与录片同时运行。
import {instruments} from './source.mjs';import {assemble} from './assemble.mjs';
import {statSync,writeFileSync} from 'node:fs';import {join} from 'node:path';
const {browser,output,file,assert,preview}=await instruments();
const dirs=[process.argv[3]||await assemble('league'),process.argv[2]||await assemble()];
const sizes=dirs.map(dir=>statSync(join(preview(dir),'星际兔兔快递.html')).size),runs=[],summary=[];
const b=await browser(844,390);
try{
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`addEventListener('load',async()=>{
  const images=Array.from(document.querySelectorAll('#games .portPlate'));
  await Promise.all(images.map(v=>v.decode()));requestAnimationFrame(()=>requestAnimationFrame(()=>{
   const q=s=>document.querySelector(s);window.sampleTime={images:images.length,at:Math.round(performance.now()),
   load:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd),view:!!q('.bw .ink'),
   dimensions:q('.bw .ink')?[q('.bw .ink').width,q('.bw .ink').height]:null};
  }));
 })`});
 for(const hash of ['#home','#game/bunny-world']){
  for(const i of [0,1,1,0,1,0,0,1,1,0]){
   await b.goto(file(dirs[i],0,hash));await b.until('!!window.sampleTime');const r=await b.run('sampleTime');
   assert.equal(r.images,hash==='#home'?5:0);assert.equal(r.view,hash!=='#home');if(r.view)assert.deepEqual(r.dimensions,[808,258]);
   runs.push({hash,i,...r});
  }
  summary.push([hash,...[0,1].map(i=>{
   const row=runs.filter(x=>x.hash===hash&&x.i===i);const median=k=>row.map(x=>x[k]).sort((a,b)=>a-b)[2];
   return {load:median('load'),at:median('at')};
  })]);
 }
}finally{await b.close()}
console.log(sizes,summary);writeFileSync(join(output,'sail-time.json'),JSON.stringify({sizes,summary,runs},null,1)+'\n');
