// 模拟指尖和真实键鼠事件。读取临时配置的状态用于比较；不给角色写入位置、花色或存档。
import {instruments} from './source.mjs';import {assemble} from './assemble.mjs';import {inputTools} from './coast-tools.mjs';
import {writeFileSync} from 'node:fs';import {join} from 'node:path';
const {browser,film,file,output,assert,wait}=await instruments();
const [,,now,prior,kind='all',filter='844,390,1366']=process.argv;
const fresh=now||await assemble(),old=prior||(['all','old'].includes(kind)?await assemble('league'):null);
const durations=[],shots=[];
const visible=s=>`!!document.querySelector(${JSON.stringify(s)})?.getClientRects().length`;
async function go(dir,w,h,stage){
 const {observe,scene}=await inputTools(dir);const touch=w!==1366,b=await browser(w,h,touch),newer=stage!=='then',record=stage==='film';let position='hall';
 const photo=async name=>{position=name;await b.shot(`${stage}-${w}-${name}`)};
 const see=async()=>b.run('read()'),arrive=async()=>b.until(`!document.querySelector('.bw [data-going]')&&[0,1].includes(readLens().amount)`,21000);
 const hit=async sel=>{position=sel;await b.tap(await b.point(sel,.5,.5,false));};
 const flip=async n=>{
  const s=await see();if(s.mode===n)return;
  await hit(`[data-mode="${n}"]`);await b.until(`read().mode===${n}`,11000);await wait(225);
  assert.deepEqual(await see(),{...s,mode:n});
 };
 const walk=async id=>{await hit(`[data-go="${id}"]`);await arrive();await b.until(`readLens().site===${id}&&readLens().amount===1`);await wait(111)};
 async function check(label,mode){
  const values=await b.run(`(()=>{
   const q=s=>document.querySelector(s),box=s=>q(s).getBoundingClientRect(),p=read();
   const visible=b=>b.getClientRects().length&&!b.disabled;
   const bad=[...document.querySelectorAll('main>header a,.bw button')].filter(visible).filter(b=>{
    const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    return r.left<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5||r.top<0||(${touch}&&(r.height<43.9||r.width<43.9))||!b.contains(document.elementFromPoint(x,y));
   }).map(b=>b.className+':'+b.textContent);
   const note=q('.travelNote'),help=q('.help');
   return {x:p.x,z:p.z,mode:p.mode,carry:p.carry,planted:p.flowers.filter(n=>n>=0).length+p.meadow.length,vase:p.vase,
    note:note?.getClientRects().length?note.getAttribute('aria-label'):null,place:q('.place').textContent,bad,help:help.textContent,
    scene:box('.ink').height,scroll:scrollY,overflow:document.documentElement.scrollWidth-innerWidth};
  })()`);
  if(newer){assert.deepEqual(values.bad,[],JSON.stringify(values));assert.equal(values.scroll,0);assert(values.overflow<=0);assert.equal(values.mode,mode);
   if(touch)assert.doesNotMatch(values.help,/WASD|空格|方向键|滚轮|\b[FG]\b/);
   if(w>550&&label==='table')assert.match(values.note,/1 \/ 3.*晚霞/);
   if(w>550&&label==='street')assert.match(values.note,/花园 0，相册 0，花灯 0/);
  }
  shots.push({stage,w,h,label,...values});await photo(label+mode);
 }
 try{
  await b.goto(file(dir,0,'#home'));await b.until(visible('#games.home .relax'));
  const stop=record?await film(b,join(output,'sunset.webm')):null;
  if(record)await wait(774);await b.click('.home .relax');await b.until(visible('.bw .ink'));await observe(b);await wait(347);
  assert.deepEqual((await see()).vase,[]);await check('street',2);await flip(3);await check('street',3);await flip(2);
  if(w===844&&newer&&!record){
   await b.run(`let sheet=document.createElement('style');sheet.id='hideType';sheet.textContent='.bw .tag,.bw .bar,.bw .dock,main>header,.bw .atlas{visibility:hidden!important}';document.head.append(sheet);true`);
   await photo('noText');await b.run(`document.querySelector('#hideType').remove()`);
  }
  await walk(-1);
  for(const [id,points]of [[0,[[-8.51,-2.55],[-8.07,-2.55],[-7.62,-2.54]]],[1,[[-6.47,-1.91],[-6.02,-1.91],[-5.61,-1.91]]],[4,[[-8.13,-1.27]]]]){
   await hit(`[data-color="${id}"]`);await scene(b,touch,points);if(record)await wait(210);
  }
  await check('garden',2);assert(shots.at(-1).planted>=5);await flip(3);await check('garden',3);
  await hit('.take');assert.equal((await see()).carry,4);await wait(226);await photo('carry');
  await walk(1);assert.equal((await see()).carry,4);await photo('arrival');await hit('.vase');
  assert.deepEqual((await see()).vase,[4]);await check('table',3);await flip(2);await check('table',2);
  if(record){await wait(610);await hit('.vase');assert.equal((await see()).carry,4);await wait(390);await hit('.vase');await wait(400)}
  await walk(0);await hit('[data-act="paper"]');await hit('[data-act="ink"]');await hit('[data-act="stamp"]');
  assert.equal((await see()).letter,4);await check('mail',2);await flip(3);await check('mail',3);
  if(record){await hit('[data-walk="post"]');await arrive();await hit('[data-act="send"]');await wait(401);await hit('[data-walk="mail"]');await arrive();await hit('[data-act="collect"]');await hit('[data-act="show"]');await wait(762);assert.deepEqual((await see()).album,[4])}
  await hit('.road');await arrive();await wait(392);const saved=await see();
  await hit('main>header>a');await b.until(visible('#games.home .relax'));await wait(626);
  if(stop){durations.push(await stop());writeFileSync(join(output,'sunset.json'),JSON.stringify(durations[0],null,1)+'\n')}
  await b.click('.home .relax');await b.until(visible('.bw .ink'));await observe(b);await wait(158);
  const restored=await see();assert.deepEqual(restored,saved);await photo('restore');
  console.log('ok',stage,w,restored.mode,restored.vase,restored.album);
 }catch(e){console.error(w,position,await b.run('document.body.innerText.slice(-250)'));await b.shot('error-'+w);throw e}finally{await b.close()}
}
for(const [w,h]of [[844,390],[390,844],[1366,768],[568,320],[667,375]]){
 if(!filter.split(',').includes(String(w)))continue;
 if(kind==='all'||kind==='old')await go(old,w,h,'then');
 if(kind==='all'||kind==='current')await go(fresh,w,h,'now');
 if(kind==='film'&&w===844)await go(fresh,w,h,'film');
}
assert(shots.length);writeFileSync(join(output,'harbours-'+kind+'.json'),JSON.stringify(shots,null,1)+'\n');
