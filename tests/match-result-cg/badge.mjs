// 在独立测试页拦截交接时实际使用的离屏图。只检测透明边距，不把像素读回加到游戏路径。
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
import {assemble} from './assemble.mjs';
import {browser,file,assert,output} from './edge.mjs';
function inspect(skin){
 const proto=CanvasRenderingContext2D.prototype,original=proto.drawImage;
 let badge;
 try{
  proto.drawImage=function(src,...args){
   if(this.canvas.classList.contains('flight-sea')&&src instanceof HTMLCanvasElement)badge=src;
   return original.call(this,src,...args);
  };
  const state=window.__flightQA.state();state.load.skins[1]=skin;
  window.__flightQA.finish(skin%2);
 }finally{proto.drawImage=original}
 if(!badge)throw Error('未捕获对手原画');
 const {width:w,height:h}=badge,data=badge.getContext('2d').getImageData(0,0,w,h).data;
 let l=w,r=0,t=h,b=0,count=0;
 for(let i=3;i<data.length;i+=4){
  if(!data[i])continue;
  const n=i>>2,x=n%w,y=Math.floor(n/w);count++;
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
 }
 return {skin,margin:[l,t,w-1-r,h-1-b],count,guard:!!document.querySelector('.flight-guard')};
}
const root=assemble(true),rows=[];
for(const ai of [0,1]){
 const b=await browser(844,390,true);
 try{
  await b.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await b.goto(file(root,ai,ai?'':'#duel/8'));await b.until('!!window.__flightQA');
  await b.run('__flightQA.state().load.need=1');
  for(let i=0;i<8;i++){
   await b.click(ai?i?'#continue':'#start':'#go');await b.until('__flightQA.state().mode==="count"');
   const r=await b.run(`(${inspect})(${i})`);console.log(ai,r);rows.push({ai,...r});
   assert(!r.guard&&r.count>2000&&r.margin.every(x=>x>1));await b.point(ai?'#continue':'#go',.5,.5,false);
  }
 }finally{await b.close()}
}
writeFileSync(join(output,'badge.json'),JSON.stringify(rows)+'\n');
