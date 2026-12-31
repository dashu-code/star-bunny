// 无探针候选，交替打开新旧离线大厅；页面载入、原件解码完成后的首次 RAF 分记，不把载入当可玩。
import{assemble}from'./assemble.mjs';import{browser,file,preview,assert,wait,output}from'./edge.mjs';import{statSync,writeFileSync}from'node:fs';import{join}from'node:path';
const dirs=[assemble({old:true}),assemble()],sizes=dirs.map(d=>['星际兔兔快递.html','极夜疾驰-AI对战.html'].map(page=>statSync(join(preview(d),page)).size));
const runs=[],match=[];const b=await browser(844,390,true);
try{
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`addEventListener('load',()=>Promise.all(Array.from(document.querySelectorAll('img.portPlate'),img=>img.decode())).then(()=>requestAnimationFrame(()=>window.artReady=performance.now())))`});
 for(const i of [0,1,1,0,0,1,1,0,0,1]){
  await b.goto(file(dirs[i],0,'#home'));await b.until('!!window.artReady');
  const v=await b.run(`(()=>{const nav=performance.getEntriesByType('navigation')[0];return {dom:Math.round(nav.domContentLoadedEventEnd),load:Math.round(nav.loadEventEnd),art:Math.round(window.artReady),count:document.querySelectorAll('#games [data-plate]').length}})()`);
  assert.equal(v.count,i);runs.push({i,...v});
 }
 for(const i of [0,1,1,0]){
  await b.goto(file(dirs[i],0,'#duel/6'));await b.click('#go');await wait(3650);
  const el=await b.point('#field',.84,.51,false);await b.fingers('Start',el);
  const result=await b.run(`new Promise(done=>{let first,prev;const dt=[];requestAnimationFrame(function run(t){first??=t;if(prev)dt.push(t-prev);prev=t;if(t-first<3400)return requestAnimationFrame(run);dt.sort((a,b)=>a-b);const q=f=>+dt[Math.floor((dt.length-1)*f)].toFixed(1);done({count:dt.length,hz:+(1000*dt.length/(t-first)).toFixed(1),median:q(.5),p95:q(.95),max:q(1),over50:dt.filter(v=>v>50.1).length})})})`);
  await b.fingers('End');match.push({i,...result});
 }
 console.log({sizes,runs,match});writeFileSync(join(output,'timing.json'),JSON.stringify({sizes,runs,match},null,2)+'\n');
}finally{await b.close()}
