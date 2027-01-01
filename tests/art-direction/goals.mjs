// 定位夹具。真实引擎、开球与计分；只给一脚射门的起点，不靠图集遮住第二颗球。
import {assemble} from './assemble.mjs';
import {browser,wait,assert,file,output} from './edge.mjs';
import {join} from 'node:path';import {writeFileSync} from 'node:fs';
const root=assemble({probe:true}),rows=[];
for(const [ai,w,h,quiet] of [[0,844,390,false],[0,844,390,true],[1,1366,768,false],[1,1366,768,true]]){
 const b=await browser(w,h,w===844);
 try{
  if(quiet)await b.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await b.goto(file(root,ai,ai?'':'#duel/6'));
  if(ai){await b.click('#modeLaunch');await b.click('#circuitList button[data-kind="6"]');await b.click('#loadDone')}
  await b.click(ai?'#start':'#go');await b.until('qa.s.mode==="fight"&&qa.s.rule===6&&!!qa.view');
  for(const scorer of [0,1]){
   await b.until('!qa.s.field.serve');
   const run=await b.run(`new Promise((resolve,reject)=>{
    const s=qa.s,r=s.field,side=${scorer},field=document.querySelector('#field'),g=field.getContext('2d');
    const original=g.fillText,paint=g.drawImage,calls=[];let count=0,overlay=0,echoes=0;
    const margin=r.goals[side],at=performance.now();
    Object.assign(r,{owner:-1,free:.18,shooter:side});Object.assign(r.ball,{x:side?119:1081,y:side?405:282,vx:side?-805:805,vy:0});
    // 旁观公开画布调用，原方法参数与返回值保持不变。
    g.drawImage=function(...a){if(a.length===9&&a[1]===960&&a[2]===0&&a[3]===240)count++;return paint.apply(this,a)};
    g.fillText=function(...a){if(/进球|射门！/.test(a[0])){if(a[2]>155)echoes++;else overlay++}return original.apply(this,a)};
    const c=document.createElement('canvas');c.width=1200;c.height=6*450;const ctx=c.getContext('2d');
    let last=0,row=0,hit;function end(){delete g.drawImage;delete g.fillText}
    function tick(t){
     if(t-at>3500){end();reject(Error('未进球'));return}
     if(r.goals[side]>margin)hit??=t;
     if(count)calls.push([Math.round(t-at),count,overlay,echoes,Math.round(r.ball.x),Math.round(r.ball.y)]);
     if((!row||hit!=null&&row<6&&t-hit>=[0,0,83,213,413,706][row])&&count){
      ctx.drawImage(field,0,84,1200,430,0,row*450,1200,430);ctx.fillStyle='#102637';ctx.fillRect(0,row*450+430,1200,20);ctx.fillStyle='#fff4cc';ctx.font='14px system-ui';ctx.fillText((hit==null?'接近':Math.round(t-hit)+' ms')+' · '+r.goals.join(' : '),18,row*450+445);row++;
     }
     count=overlay=echoes=0;if(row<6)return requestAnimationFrame(tick);
     end();resolve({calls,goals:r.goals.slice(),serve:r.serve,net:qa.view.net.side,src:c.toDataURL('image/jpeg',.91).split(',')[1]});
    }requestAnimationFrame(tick);
   })`);
   const {src,...record}=run,key=(ai?'ai':'touch')+'-'+(scorer?'left':'right')+(quiet?'-quiet':'');
   const busy=record.calls.filter(v=>v[2]);assert.ok(busy.length>2);assert.equal(record.net,1-scorer);assert.ok(record.serve>0);
   assert.ok(record.calls.every(v=>v[1]===1&&v[2]<=1&&v[3]===0),'逐绘制帧一球、不压名牌');
   assert.ok(busy.every(v=>v[4]===600&&v[5]===340),'进球已回中场');
   rows.push({key,...record});writeFileSync(join(output,key+'.jpg'),Buffer.from(src,'base64'));
   console.log(key,record.goals,record.calls.length,record.serve);await wait(30);
  }
 }finally{await b.close()}
}
writeFileSync(join(output,'goals.json'),JSON.stringify(rows)+'\n');
