// 与计时批次分离。首次入园中途按住后退，原地再进；只操作浏览器实际按键和按钮。
import {browser,errors,shutdown,url} from './browser.mjs';
import {observe,key,input} from './inputs.mjs';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const path=process.argv[2],records=[];
for(const w of [844,1366])for(const mode of [2,3]){
 const mobile=w===844,h=mobile?390:768;
 try{
  const b=await browser(url,w,h,mobile,true);await observe(b);
  if(mode===3)await b.click('[data-mode="3"]');
  const go=async()=>{
   const p=await b.run(`(()=>{const e=document.querySelector('[data-go="-1"]'),r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return e.contains(document.elementFromPoint(x,y))?{x,y}:null})()`);
   assert(p);await input(b,mobile,[p]);
  };
  await b.run('track()');await go();
  await b.until('readLens().amount>.055');
  const before=await b.run('sample()');assert(before.lens.amount<.8&&before.lens.site===-1);
  await key(b,'s');try{await b.until('read().z>.79')}finally{await key(b,'s',true)}
  await b.until('!readLens().amount');const after=await b.run('sample()'),frames=await b.run('endTrack()');
  const peak=Math.max(...frames.map(r=>r.lens.amount));
  assert(peak>0&&peak<1);assert(!after.garden&&after.mode===mode&&after.z>.68);
  await go();await b.until('readLens().amount===1');
  const entry=await b.run('sample()');assert(entry.garden&&entry.mode===mode);
  assert.deepEqual(errors,[]);records.push({w,h,mode,before:before.lens.amount,peak,after:after.lens.amount,reenter:entry.lens.amount,viewport:entry.rect.slice(2)});
  if(path){
   const shot=await b.cdp('Page.captureScreenshot',{format:'jpeg',quality:92});
   writeFileSync(join(path,`gate-${w}-${mode}.jpg`),Buffer.from(shot.data,'base64'));
  }
 }finally{await shutdown()}
}
console.log(records);if(path)writeFileSync(join(path,'turn.json'),JSON.stringify(records,null,1)+'\n');
