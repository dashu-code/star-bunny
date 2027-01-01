// 真实菜单与赛事状态机。fixture 只缩至一局并调用 finish，不改表现时钟、样式和输入路由。
import {assemble} from './assemble.mjs';import {browser,file,wait,assert,output} from './edge.mjs';
import {writeFileSync} from 'node:fs';import {join} from 'node:path';
const root=assemble(true),report=[];
for(const [ai,w,h,touch,won] of [[0,844,390,true,true],[0,1366,768,false,false],[1,1366,768,false,true],[0,390,844,true,false],[1,844,390,true,false]]){
 const b=await browser(w,h,touch),name='seam-'+(ai?'ai-':'duel-')+w,Q='__flightQA',go=ai?'#continue':'#go';
 try{
  await b.goto(file(root,ai,ai?'':'#duel/8'));await b.until('!!window.__flightQA');
  await b.run(Q+'.state().load.need=1');await b.click(ai?'#start':'#go');await b.until(Q+'.state().mode==="fight"',12500);
  await b.run(`window.seamFrames=[];window.watchEnd=performance.now();${Q}.finish(${won?0:1});window.firstFlight=document.querySelector('.bunny-result-flight canvas');requestAnimationFrame(function track(){
   const el=s=>document.querySelector(s),a=el('.bunny-result-flight'),scene=el('.flight-sea'),point=el('${ai?'#finalScore':'#vs'}'),keys=el('${ai?'#continue':'#actions'}');
   const now=performance.now()-watchEnd;
   const go=el('${go}'),b=go.getBoundingClientRect(),target=document.elementFromPoint(b.left+b.width*.5,b.top+b.height*.5);
   seamFrames.push([Math.round(now),!!a,!!scene,+getComputedStyle(point).opacity,+getComputedStyle(keys).opacity,firstFlight?.isConnected&&firstFlight===(scene||a?.querySelector('canvas')),!!target&&go.contains(target)&&!go.disabled]);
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
  report.push(data);console.log(name,data.settle,data.unlock);
  await b.click(go);await b.until(Q+'.state().mode==="count"');assert.equal(await b.run('document.querySelectorAll(".flight-sea,.bunny-result-flight").length'),0);
  writeFileSync(join(output,'landing.json'),JSON.stringify(report)+'\n');
 }finally{await b.close()}
}
