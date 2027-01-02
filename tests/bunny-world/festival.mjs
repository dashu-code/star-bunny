// 只读音乐播放头和 Web Audio 状态；所有乐谱由键盘、触摸、鼠标在原 HTML 填写。
import {readFileSync,writeFileSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {browser,url,out,errors,home,shutdown} from './browser.mjs';
import {observe,input,press} from './inputs.mjs';
import {film} from './film.mjs';
const file=readFileSync('src/games/bunny-world/game.mjs','utf8');
const panelRect=Function(file.replace('export default function','function')+';return panelRect')();
const runs=[];
async function music(b){
 const {result}=await b.cdp('Runtime.evaluate',{expression:`getEventListeners(document.querySelector('.bw .ink')).pointerdown[0].listener`,includeCommandLineAPI:true});
 const props=e=>b.cdp('Runtime.getProperties',{objectId:e.objectId,ownProperties:true});
 const scopes=(await props(result)).internalProperties.find(p=>p.name==='[[Scopes]]');
 const mount=(await props(scopes.value)).result.find(p=>p.value.description.includes('mount'));
 const band=(await props(mount.value)).result.find(p=>p.name==='band');
 await b.cdp('Runtime.callFunctionOn',{objectId:band.value.objectId,functionDeclaration:`function(){window.stageAudio=()=>this.audio;window.music=()=>({beat:this.beat,frames:structuredClone(this.display),cursor:this.cursor.slice(),active:!!this.run,amp:this.amp?.gain.value??null,audio:this.audio?.state??null,muted:this.muted,edit:this.edit,loop:this.loop,now:this.now})}`});
}
async function walk(w,h,mode){
 const touch=w!==1366,b=await browser(url,w,h,touch),log=[],tag=`stage-${w}-${mode}-`;
 const read=()=>b.run('read()');await observe(b);await music(b);
 async function tap(sel){
   const p=await b.run(`(()=>{const e=document.querySelector('${sel}');if(!e||e.disabled)return;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return e.contains(document.elementFromPoint(x,y))?{x,y}:null})()`);
   assert.ok(p,sel+' 不可用 '+await b.run('document.body.innerText.slice(-300)'));await input(b,touch,[p]);await b.arrived();
 }
 const act=a=>tap(`[data-act=${a}]`);
 async function note(beat,part){
   const {rect:[x,y,width,height]}=await b.run('sample()');
   const grid=async()=>panelRect(width,height,await b.run('music().cursor'));
   let {left,col,top,row,rows,cols,first,high}=await grid();
   for(let page=0;page<3&&(beat<first||part<high||beat>=first+cols||part>=high+rows);page++){await act('bank');({first,high}=await grid());}
   assert.ok(beat>=first&&beat<first+cols&&part>=high&&part<high+rows);
   const u=x+left+(beat-first+.5)*col,v=y+top+(part-high+.5)*row;
   assert.ok(await b.run(`!!document.elementFromPoint(${u},${v})?.classList.contains('ink')`),'音格被挡 '+[u,v]);
   await input(b,touch,[{x:u,y:v}]);
 }
 async function check(name){
   const layout=await b.run(`(()=>{const bad=[...document.querySelectorAll('.bw button')].filter(b=>!b.disabled&&b.getClientRects().length).filter(b=>{const r=b.getBoundingClientRect();return r.bottom>innerHeight+.1||r.left<0||r.right>innerWidth||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}).map(b=>b.textContent);return {bad,scrollY,bottom:document.querySelector('.bw').getBoundingClientRect().bottom}})()`);
   const {x,z,works}=await read(),status=await b.run('music()');console.log(tag+name,x,z,status.audio,status.beat,layout);
   log.push({name,x,z,status,set:works.set,layout});await b.snap(tag+name);
   assert.ok(!layout.bad.length&&!layout.scrollY&&layout.bottom<=h+1,JSON.stringify(layout));
 }
 if(mode===3)await tap('[data-mode="3"]');assert.equal(await b.run('music().audio'),null);
 // Edge 切换触屏尺寸后可能还保留一帧启动时的桌面合成缓冲；界面稳定后再开录。
 await b.until(`innerWidth===${w}&&innerHeight===${h}`);await wait(460);await b.cdp('Page.captureScreenshot',{format:'jpeg',quality:65});
 const clip=process.argv.includes('--film')?await film(b,new URL(tag+'trip.webm',out)):null;let video;
 try{
  await tap('.atlas');await check('map');await act('journeyMusic');await check('piano');
  if(touch)await act('desk');else await press(b,'f');
  for(const [x,y] of [[0,2],[2,0],[5,1],[7,2]])await note(x,y);
  await act('voice');await note(1,3);await note(6,0);await act('voice');await note(0,3);await note(4,2);await act('tempo');
  const song=(await read()).works.set;assert.deepEqual(song.notes,[2052,128,1,0,1024,2,16,4]);assert.equal(song.tempo,3);
  assert.equal(await b.run('music().audio'),null);await check('score');
  if(touch)await act('listen');else await press(b,'f');await b.until('music().active&&music().beat>=0');await check('playing');
  assert.equal(await b.run('music().audio'),'running');await act('mute');await b.until('music().muted&&music().amp===0');const off=await b.run('music().amp');
  await act('mute');await b.until('!music().muted&&music().amp>.7');const on=await b.run('music().amp');
  await act('listen');assert.equal(await b.run('music().audio'),null);await act('packSet');
  await tap('.atlas');await act('journeySky');await act('desk');
  for(const [x,y] of [[0,0],[1,2],[3,3],[5,1],[7,0]]){await act('spark');await note(x,y);}
  const score=(await read()).works.set;assert.deepEqual(score.bursts,[3,14,0,20,0,6,0,2]);assert.deepEqual(score.notes,song.notes);
  await check('fire');await act('listen');await b.until('music().active&&music().frames.some(f=>f.id===20)');await wait(200);await check('launch');
  assert.equal(await b.run('music().audio'),'running');await tap(`[data-mode="${5-mode}"]`);assert.deepEqual((await read()).works.set,score);
  await tap('[data-go="-1"]');await b.until('music().frames.length>0');await check('garden');
  await tap('.silence');assert.ok(await b.run('!music().active&&!music().audio&&!music().frames.length'));
  await tap('.atlas');await act('journeySky');await act('desk');await act('mute');await act('loop');await act('listen');await b.until('music().active&&music().beat>=0');
  assert.equal(await b.run('music().audio'),null);await b.until('!music().active&&!music().frames.length');await check('single');
  await act('desk');b.dialogs.push(true);await act('silentBar');assert.ok(!(await read()).works.set.bursts.some(Boolean));await b.click('.undo');assert.deepEqual((await read()).works.set,score);
  if(clip)video=await clip();await wait(350);const final=await read();assert.deepEqual(await b.run(home),final);
  await b.cdp('Page.reload');await b.until(`document.querySelector('.bw .save')?.textContent.includes('已恢复')`);await observe(b);await music(b);assert.deepEqual(await read(),final);assert.equal(await b.run('music().audio'),null);
  // 隔离配置：先模拟页面隐藏，验证实际的旧音频上下文关闭；再用真实的返回键离开页面。
  await act('desk');await act('listen');await b.until(`music().active&&music().audio==='running'`);
  await b.run(`window.beforeHide=stageAudio();Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden`);
  await b.until(`beforeHide.state==='closed'&&!music().active&&!music().audio`);
  await act('desk');await act('listen');await b.until(`music().active&&music().audio==='running'`);
  await b.run(`addEventListener('pagehide',()=>sessionStorage.setItem('fixtureExit',JSON.stringify(music())),{once:true})`);
  await input(b,touch,[await b.run(`(()=>{const r=document.querySelector('main header a').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`)]);
  await b.until(`location.hash==='#relax'&&!document.querySelector('.bw')&&!!sessionStorage.getItem('fixtureExit')`);
  const exit=await b.run(`JSON.parse(sessionStorage.getItem('fixtureExit'))`);assert.equal(exit.active,false);assert.equal(exit.audio,null);
  runs.push({w,h,mode,touch,log,video,off,on,hiddenAudio:'closed',exit});
 }catch(e){if(clip&&!video)await clip().catch(()=>{});await b.snap(tag+'error');throw e;}
 await shutdown();
}
try{
 for(const [w,h] of [[844,390],[568,320],[390,844],[667,375],[1366,768]])for(const mode of [2,3]){
  if(process.argv.includes('--one')&&!process.argv.includes(w+'-'+mode))continue;
  await walk(w,h,mode);
 }
 assert.deepEqual(errors,[]);writeFileSync(new URL('festival.json',out),JSON.stringify(runs,null,2)+'\n');console.log('OK 现场演出',runs.length);
}finally{await shutdown();}
