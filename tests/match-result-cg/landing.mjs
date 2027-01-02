// 真实菜单与赛事状态机。fixture 只缩至一局并调用 finish，不改表现时钟、样式和输入路由。
import {assemble} from './assemble.mjs';import {browser,file,wait,assert,output} from './edge.mjs';
import {writeFileSync} from 'node:fs';import {join} from 'node:path';
import {check,measure} from './seam-check.mjs';
const root=assemble(true),report=[],failures=[];
for(const [ai,w,h,touch,won] of [[0,844,390,true,true],[0,1366,768,false,false],[1,1366,768,false,true],[0,390,844,true,false],[1,844,390,true,false]]){
 const b=await browser(w,h,touch),name='seam-'+(ai?'ai-':'duel-')+w,Q='__flightQA',go=ai?'#continue':'#go';
 try{
  await b.goto(file(root,ai,ai?'':'#duel/8'));await b.until('!!window.__flightQA');
  await b.run(Q+'.state().load.need=1');await b.click(ai?'#start':'#go');await b.until(Q+'.state().mode==="fight"',12500);
  await b.run(`window.seamFrames=[];window.longFrames=[];
   if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')){
    new PerformanceObserver(l=>{for(const e of l.getEntries())longFrames.push([e.startTime-watchEnd,e.duration,e.renderStart-e.startTime,e.styleAndLayoutStart-e.startTime,e.scripts.map(v=>[v.invokerType,v.duration,v.forcedStyleAndLayoutDuration])])}).observe({type:'long-animation-frame'});
   }
   window.watchEnd=performance.now();${Q}.finish(${won?0:1});window.firstFlight=document.querySelector('.bunny-result-flight canvas');window.parentFlight=firstFlight.parentNode;requestAnimationFrame(function track(){
   const el=s=>document.querySelector(s),a=el('.bunny-result-flight'),scene=el('.flight-sea'),point=el('${ai?'#finalScore':'#vs'}'),keys=el('${ai?'#continue':'#actions'}');
   const now=performance.now()-watchEnd;
   const go=el('${go}'),b=go.getBoundingClientRect(),target=document.elementFromPoint(b.left+b.width*.5,b.top+b.height*.5);
   seamFrames.push([Math.round(now),!!a,!!scene,+getComputedStyle(point).opacity,+getComputedStyle(keys).opacity,firstFlight?.isConnected&&firstFlight===(scene||a?.querySelector('canvas')),!!target&&go.contains(target)&&!go.disabled,firstFlight?.parentNode===parentFlight]);
   if(a||now<2400)requestAnimationFrame(track)
  })`);
  await b.until('!!document.querySelector(".bunny-result-flight")');await b.until('!document.querySelector(".bunny-result-flight")');await wait(310);
  await b.shot(name);const frames=await b.run('seamFrames');assert.ok(frames.at(-1)[2]);
  const first=frames.findIndex(v=>v[2]),end=frames.findIndex(v=>!v[1]);assert.ok(end>first&&first>0);
  for(const [i,r] of frames.entries()){
   assert.ok(r[1]||r[2]);assert.ok(r[5]);if(r[1])assert.equal(r[6],false);if(i>=first)assert.ok(r[2]);
   if(r[4]>0)assert.equal(r[3],1);
   if(i>0&&r[2])assert.ok(r[3]>=frames[i-1][3]);
  }
  await b.point(go,.5,.5,false);const unlocked=frames.find(f=>f[6]);assert.ok(unlocked);
  const data={name,won,frames,settle:frames[first][0],unlock:unlocked[0],maxGap:Math.max(...frames.slice(first,end+1).map((r,i)=>r[0]-frames[first+i-1][0]))};
  Object.assign(data,measure(frames));
  data.longFrames=await b.run('longFrames');report.push(data);const {frames:raw,longFrames,...summary}=data;console.log(summary);
  writeFileSync(join(output,'landing.json'),JSON.stringify(report)+'\n');
  try{assert(frames.every(r=>r[7]),'交接不得移动 canvas');check(frames)}catch(e){failures.push(name+': '+e.message)}
  const rect=await b.run(`(()=>{
    const rect=s=>{const el=document.querySelector(s);if(!el?.getClientRects().length)return null;
     const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height,el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))]};
    return Object.fromEntries(['${go}','${ai?'#home':'#alt'}','.flight-more','#mic','#podium','${ai?'#finalScore':'#vs'}'].map(s=>[s,rect(s)]));
  })()`);
  data.rect=rect;console.log(rect);
  for(const s of [go,ai?'#home':'#alt','.flight-more']){
   const r=rect[s];if(s==='.flight-more'&&!r&&!ai)continue;
   if(!r||r[0]<0||r[1]<0||r[0]+r[2]>w+.1||r[1]+r[3]>h+.1||r[3]<44||!r[4])failures.push(name+' '+s+' '+JSON.stringify(r));
  }
  if(rect['#mic']||rect['#podium'])failures.push(name+' 详情未收起');
  if(rect['.flight-more']){
   await b.click('.flight-more');await b.until(`document.querySelector('.flight-details').open`);await b.shot(name+'-detail');
   const metrics=await b.run(`(()=>{const el=document.querySelector('.flight-details');return [el.scrollWidth,el.clientWidth,el.scrollHeight,el.clientHeight]})()`);
   data.details=metrics;if(metrics[0]>metrics[1]+1)failures.push(name+' 横向滚动 '+metrics);
   if(await b.run(`!!document.querySelector('.flight-details #lines button')`)){
    await b.click('.flight-details #lines button');await b.until(`!!document.querySelector('.flight-details #lines button.sent')`);
   }
   await b.click('.flight-close');await b.until(`!document.querySelector('.flight-details').open`);
  }
  await b.click(go);await b.until(Q+'.state().mode==="count"');assert.equal(await b.run('document.querySelectorAll(".flight-sea,.bunny-result-flight").length'),0);
  writeFileSync(join(output,'landing.json'),JSON.stringify(report)+'\n');
 }finally{await b.close()}
}

assert.deepEqual(failures,[]);
