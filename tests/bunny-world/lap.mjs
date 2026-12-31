import {browser,url,out,home,errors,shutdown} from './browser.mjs';import {observe,input}from './inputs.mjs';import assert from 'node:assert/strict';import {setTimeout as wait} from 'node:timers/promises';import {writeFileSync} from 'node:fs';
const records=[];
async function lap(w,h,m){const b=await browser(url,w,h,w<1200);await observe(b);
 async function tap(sel){const p=await b.run(`(()=>{const e=document.querySelector('${sel}');if(!e||e.disabled)return;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return e.contains(document.elementFromPoint(x,y))?{x,y}:null})()`);assert.ok(p,sel+' 不可用 '+await b.run('document.body.innerText.slice(-260)'));await input(b,w<1200,[p]);await b.arrived();await wait(280)}
 if(m===3)await tap('[data-mode="3"]');assert.equal(await b.run('read().mode'),m);await wait(400);
 await b.run(`window.meter=[];window.active=true;requestAnimationFrame(function count(t){meter.push(t);if(active)requestAnimationFrame(count)})`);
 let [x,z]=await b.run('[read().x,read().z]');const route=[];
 for(const target of [-1,'visitWest','visitEast',1,'journeyMusic','journeySky',0]){
  if(typeof target==='string'){if(target==='journeyMusic')await tap('.road');await tap('.atlas');await tap('[data-act='+target+']')}else await tap('[data-go="'+target+'"]');
  const state=await b.run(`(()=>{const {x,z,mode}=read();return {x,z,mode,y:scrollY,end:document.querySelector('.bw').getBoundingClientRect().bottom,actions:[...document.querySelectorAll('.bw [data-act]')].filter(b=>b.getClientRects().length).map(b=>b.dataset.act)}})()`);
  const d=Math.hypot(x-state.x,z-state.z);console.log(w,m,target,state.x,state.z,d);assert.ok(d>0.2);assert.equal(state.mode,m);assert.equal(state.y,0);assert.ok(state.end<=h+1);
  if(typeof target==='string')assert.ok(state.actions.includes(target.startsWith('visit')?'study':'desk'));x=state.x;z=state.z;route.push({target,...state});
 }
 const stamps=await b.run('active=false;meter'),gaps=stamps.slice(1).map((t,i)=>t-stamps[i]).sort((a,b)=>a-b),fps=1000*gaps.length/(stamps.at(-1)-stamps[0]);
 const stats={w,h,m,frames:gaps.length,fps:+fps.toFixed(1),p95:+gaps[Math.floor(gaps.length*.95)].toFixed(1),peak:+gaps.at(-1).toFixed(1)};console.log('OK',JSON.stringify(stats));records.push({stats,route});writeFileSync(new URL('lap.json',out),JSON.stringify(records));await wait(360);const end=await b.run('read()');assert.deepEqual(await b.run(home),end);
}
for(const [w,h]of [[844,390],[1366,768],[390,844]])for(const m of [2,3]){try{await lap(w,h,m);assert.deepEqual(errors,[])}finally{await shutdown()}}
