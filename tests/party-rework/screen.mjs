import {assemble} from './assemble.mjs';import {browser,file,assert,wait,output} from './edge.mjs';import {writeFileSync} from 'node:fs';import {join} from 'node:path';
const dir=assemble(true),sizes=process.argv.includes('--all')?[[844,390],[568,320],[1366,768]]:[[844,390]],report=[];
console.log(output,dir);
for(const [w,h] of sizes){const b=await browser(w,h,w!==1366);try{
 for(const id of [0,3,4,5,1,2]){
  await b.goto(file(dir,0,'#party/'+id));await b.until('!!window.crewQA&&!!document.querySelector("#start:enabled")');
  assert.equal(await b.run('crewQA.s.mode'),id);await b.click('#gradeBar button:nth-child(2)');if(w===844)await b.shot('lobby-'+id);
  if(![1,2].includes(id)){
   if(w===568)await b.shot('lobby-small-'+id);
   const point=await b.point('#start',.5,.5,false);assert.ok(point.y<=h-20,'横屏开局键不可见');
  }
  await b.click('#start');await b.until('crewQA.s.phase==="play"',10000);await wait(400);
  const rect=await b.run(`['field','dash','ability','shield','crewKeys','controls'].map(id=>{let r=document.getElementById(id).getBoundingClientRect();return [id,...[r.x,r.y,r.width,r.height].map(Math.round)]})`);
  const snap=await b.run('JSON.stringify(crewQA.s).length');console.log(id,w,snap,JSON.stringify(rect));await b.shot('start-'+id+'-'+w);
  report.push({w,id,rect,snap});
  if([1,2].includes(id)){assert.ok(await b.run('!crewQA.s.refit'));continue}
  if(!process.argv.includes('--loose'))for(const [name,x,y,width,height] of rect){if(!width)continue;assert.ok(x>=-1&&y>=-1&&x+width<=w+1&&y+height<=h+1,JSON.stringify({name,x,y,width,height}))}
  assert.ok(await b.run(`!scrollY&&[...document.querySelectorAll('header button,#controls button')].filter(x=>x.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))})`),'存在挡住的按键 '+id+'/'+w);
  assert.equal(await b.run('crewQA.s.refit.mode'),id);await b.click('#dash');await b.key('KeyD',true);await wait(260);await b.key('KeyD',false);
  await b.run('crewQA.pause()');await b.until('crewQA.s.paused');await b.run('crewQA.pause()');
  await b.run('crewQA.s.refit.r.done=-1');await b.until(`crewQA.s.phase==='end'`);assert.equal(await b.run('crewQA.rows.length'),1);
  await b.run('crewQA.refresh();crewQA.refresh();crewQA.refit.record()');assert.equal(await b.run('crewQA.rows.length'),1);
  await b.shot('end-'+id+'-'+w);await b.click('#results .cta');await b.until('crewQA.s.phase==="lobby"&&!crewQA.s.refit');
 }
}catch(e){const r=await b.cdp('Page.captureScreenshot',{format:'jpeg',quality:86});writeFileSync(join(output,'error.jpg'),Buffer.from(r.data,'base64'));throw e}finally{await b.close()}}
writeFileSync(join(output,'screens.json'),JSON.stringify(report,null,2));console.log('OK screens',report.length);
