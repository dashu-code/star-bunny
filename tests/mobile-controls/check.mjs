import {assert,wait,output} from './edge.mjs';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
export const pad=id=>`[data-bp="${id}"]`;
export const visible=`[...document.querySelectorAll('[data-bp]')].filter(b=>b.getClientRects().length).map(b=>b.dataset.bp).sort()`;
export const pressed=`[...document.querySelectorAll('.bp-down')].map(b=>b.dataset.bp).sort()`;
export const ready=`document.querySelector('[data-bp=dash]')?.dataset.status===''`;
export const sizes=[[568,320],[800,358],[844,390],[390,844]];
export const center=async(b,id,n=1,x=.5,y=.5)=>({...await b.point(pad(id),x,y,false),id:n});
export const save=(tag,data)=>writeFileSync(join(output,tag+'.json'),JSON.stringify(data,null,1)+'\n');
export async function check(b,selectors,viewport=true){
 const items=await b.run(`[...document.querySelectorAll(${JSON.stringify(selectors)})].filter(a=>a.getClientRects().length&&getComputedStyle(a).visibility!=='hidden').map(a=>{
  const r=a.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  return {id:a.dataset.bp||a.id||a.className||a.textContent.slice(0,6),x:r.left,y:r.top,w:r.width,h:r.height,hit:a.contains(document.elementFromPoint(x,y)),inside:r.left>=-.01&&r.top>=-.01&&r.bottom<=innerHeight+.01&&r.right<=innerWidth+.01}
 })`);
 assert(items.length,'没有可见控件 '+selectors);
 for(const [i,a] of items.entries()){
  assert(a.w>=44&&a.h>=44&&(!viewport||a.inside&&a.hit),'热区 '+JSON.stringify(a));
  for(const b of items.slice(i+1)){
   assert(a.x+a.w<=b.x+.01||b.x+b.w<=a.x+.01||a.y+a.h<=b.y+.01||b.y+b.h<=a.y+.01,'相交 '+JSON.stringify([a,b]));
  }
 }
 return items.map(({id,w,h})=>[id,+w.toFixed(2),+h.toFixed(2)]);
}
export async function frame(b,expected){
 const field=await b.run(`(()=>{const r=document.getElementById('field').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()`);
 if(expected)assert.deepEqual(field,expected);
 return {field,buttons:await check(b,'#bunnyPad button')};
}
export async function two(b,move,act){
 await b.fingers('Start',move);await b.fingers('Start',move,act);await wait(55);
 assert.deepEqual(await b.run(pressed),['slash','stick']);
 await b.fingers('End',move);await wait(50);assert.deepEqual(await b.run(pressed),['slash']);
 await b.fingers('Start',act,move);await wait(50);assert.deepEqual(await b.run(pressed),['slash','stick']);
 await b.fingers('End',act);await wait(50);assert.deepEqual(await b.run(pressed),['stick']);
 await b.fingers('End');await wait(50);assert.deepEqual(await b.run(pressed),[]);
}
