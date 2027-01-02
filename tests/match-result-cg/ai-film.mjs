// 与双端录像共用原速合成时钟。仅把比赛缩成一局并指定终局，无快进、不跳过镜头。
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
import {assemble} from './assemble.mjs';
import {browser,file,wait,assert,output} from './edge.mjs';
import {film} from './film.mjs';
const b=await browser(844,390,true),Q='__flightQA',report=[];
try{
 await b.goto(file(assemble(true),1));await b.until('!!window.__flightQA');
 const rows=await b.run(Q+'.record()');
 await b.run(Q+'.state().load.need=1');await b.click('#start');
 const stop=await film(b,join(output,'ai-series.webm'));
 for(const [i,outcome] of ['won','lost'].entries()){
  await b.until(Q+'.state().mode==="fight"',12500);await wait(560);
  const result=await b.run(`(()=>{${Q}.finish(${i});return document.querySelector('.flight-stage')?.dataset.outcome})()`);
  assert.equal(result,outcome);
  await b.until('!!document.querySelector(".flight-sea")&&!document.querySelector(".flight-guard")');
  assert.equal(await b.run(Q+'.record()'),rows+i+1);await wait(750);
  await b.click('.flight-more');await b.until('document.querySelector(".flight-details").open');
  await wait(460);await b.click('.flight-details #lines button');
  await b.until('!!document.querySelector(".flight-details #lines button.sent")');await wait(690);
  await b.click('.flight-close');await b.until('!document.querySelector(".flight-details").open');await wait(440);
  await b.click(i?'#home':'#continue');const next=i?'lobby':'count';
  await b.until(`${Q}.state().mode==='${next}'`);
  assert.equal(await b.run('document.querySelectorAll(".flight-stage,.flight-details,.flight-guard,.flight-fold,.flight-bit").length'),0);
  report.push({outcome,next});
 }
 await wait(610);const recording=await stop();console.log(report,recording.frames,recording.duration);
 writeFileSync(join(output,'ai-series.json'),JSON.stringify({report,recording})+'\n');
}finally{await b.close()}
