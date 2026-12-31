import {browser,url,out,errors,shutdown} from './browser.mjs';
import {observe,input} from './inputs.mjs';
import {writeFileSync} from 'node:fs';import {setTimeout as wait} from 'node:timers/promises';import assert from 'node:assert/strict';
const runs=[];
async function visit(b,mode){
 await b.click(`[data-mode="${mode}"]`);await b.click('.atlas');
 const map=await b.run(`(()=>{const c=document.querySelector('.ink'),r=c.getBoundingClientRect(),k=Math.min((c.clientWidth-18)/28.5,(c.clientHeight-57)/16.7);return {x:r.x+c.clientWidth/2-7.85*k,y:r.y+49+(c.clientHeight-49-16.7*k)/2+(7.2+.64*9.15)*k}})()`);
 await input(b,true,[map]);await b.arrived();await b.until(`!!document.querySelector('[data-act=pollen]')`);
 for(const [width,height,offset] of [[844,390,0],[844,390,66],[800,358,56],[568,320,48],[844,390,0]]){
  await b.cdp('Emulation.setDeviceMetricsOverride',{width,height,mobile:true,deviceScaleFactor:1});
  await b.run(`document.querySelector('main').style.marginTop='${offset+3}px'`);await wait(460);
  const measure=await b.run(`(()=>{const rect=sel=>document.querySelector(sel).getBoundingClientRect(),r=rect('[data-act=pollen]'),v=rect('.ink');const hits=Array.from(document.querySelectorAll('.bw button')).filter(b=>!b.disabled&&b.getClientRects().length).map(b=>{const p=b.getBoundingClientRect(),x=p.x+p.width/2,y=p.y+p.height/2;return [b.dataset.act||b.innerText,Math.round(x),Math.round(y),b.contains(document.elementFromPoint(x,y))&&p.bottom<=innerHeight&&p.right<=innerWidth&&p.left>=0&&p.top>=0]});return {top:v.top,scene:v.height,bottom:rect('.bw').bottom,cy:r.y+r.height/2,scrollY,bad:hits.filter(x=>!x.at(-1))}})()`);
  runs.push({mode,width,height,offset,...measure});console.log(JSON.stringify(runs.at(-1)));
 }
 await b.click('.road');await b.click('[data-go="0"]');await b.click('.road');
}
try{const b=await browser(url,844,390,true);await observe(b);for(const m of [2,3])await visit(b,m);assert.deepEqual(errors,[]);writeFileSync(new URL('shell-fit.json',out),JSON.stringify(runs,null,2));assert.ok(runs.every(x=>x.bad.length===0&&x.scrollY===0&&x.bottom<=x.height&&x.scene>=138));}finally{await shutdown()}
