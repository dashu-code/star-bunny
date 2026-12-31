// 去光、去文字的辨形检查，关闭画笔，不影响原判定。另用浏览器回读实录的首尾与中间时间点。
import{browser,file,output,assert,wait}from'./edge.mjs';import{assemble}from'./assemble.mjs';import{join,resolve}from'node:path';import{pathToFileURL}from'node:url';
const dir=assemble({probe:true}),b=await browser(844,390,true);
try{
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{const p=CanvasRenderingContext2D.prototype,gradient=p.createRadialGradient;
 p.fillText=()=>{};p.strokeText=()=>{};p.createRadialGradient=function(...args){const g=gradient.apply(this,args);const stop=g.addColorStop.bind(g);g.addColorStop=(n,c)=>stop(n,'transparent');return g};Object.defineProperty(p,'shadowBlur',{get(){return 0},set(){}})})()`});
 await b.goto(file(dir,0,'#duel/6'));await b.click('#go');await b.until('window.qa&&qa.s.mode==="fight"&&!!qa.view');await wait(1500);
 await b.run(`document.head.insertAdjacentHTML('beforeend','<style>*{box-shadow:none!important;text-shadow:none!important;filter:none!important}</style>')`);
 await b.shot('no-glow');
 if(process.argv[2])for(const [name,w,min]of [['postal-match',1366,50],['touch-match',844,46]]){
  await b.goto(pathToFileURL(resolve(process.argv[2],name+'.webm')).href);
  await b.until(`document.querySelector('video')?.readyState>=2`);const m=await b.run(`(()=>{const v=document.querySelector('video');v.pause();return [v.videoWidth,v.videoHeight,v.duration]})()`);
  assert.equal(m[0],w);assert.ok(m[2]>=min);console.log(name,m);
  for(const at of [1,Math.floor(m[2]*.44),m[2]-.16]){await b.run(`document.querySelector('video').currentTime=${at}`);await b.until(`!document.querySelector('video').seeking&&document.querySelector('video').readyState>=2`);await b.shot(name+'-'+Math.floor(at))}
 }
}finally{await b.close()}
