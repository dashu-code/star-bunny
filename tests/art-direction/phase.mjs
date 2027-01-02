// 原延迟不保证尾焰姿态。连续读一局同款，不合成、筛换或改写任何像素。
import {assemble} from './assemble.mjs';
import {browser,file,output,assert} from './edge.mjs';
import {watchCountdown} from './countdown.mjs';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
const dir=assemble(),b=await browser(1366,768,false);
try{
 await b.goto(file(dir,1));await b.click('#modeLaunch');await b.click('#circuitList button[data-kind="6"]');
 for(const [who,k] of [['mineTab',0],['botTab',7]]){
  await b.click('#'+who);await b.click(`#paintList button:nth-child(${k+1})`);
 }
 await b.click('#loadDone');await b.run(`(${watchCountdown})(true)`);await b.click('#start');
 const log=await b.run(`new Promise((ok,no)=>{
  const g=document.querySelector('#field').getContext('2d'),rows=[],initial=[];
  function next(){
   const info=countdownSample.last;
   if(info?.count===1)return ok(rows);
   if(info?.pitch===1&&info.jets.length===8&&info.index!==rows.at(-1)?.frame){
    const record={frame:info.index,count:info.count,r:info.jets[0][1],delta:[]};
    for(const [i,x] of [264,936].entries()){
     const a=g.getImageData(x-23,318,46,51).data,b=initial[i]??=a,changed=[];
     for(let j=0;j<a.length;j+=4){
      const d=Math.abs(a[j]-b[j])+Math.abs(a[j+1]-b[j+1])+Math.abs(a[j+2]-b[j+2]);
      if(d>36)changed.push([j/4%46,Math.floor(j/184),d]);
     }
     record.delta.push(changed);
    }
    rows.push(record);
   }
   requestAnimationFrame(next);
  }next();
 })`);
 writeFileSync(join(output,'phase.json'),JSON.stringify(log)+'\n');
 assert(log.length>8);console.log(log.length,log.filter(r=>r.delta.some(i=>i.length)).length,log.find(r=>r.delta.some(i=>i.length)));
}finally{await b.close()}
