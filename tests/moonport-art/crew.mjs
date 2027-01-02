// 固定尺寸，逐个点进实际玩法。只添加一个记录解析阶段是否误画了双人模板的观察器。
import {instruments} from './source.mjs';import {assemble} from './assemble.mjs';
import {writeFileSync,readFileSync} from 'node:fs';import {join} from 'node:path';
const {browser,file,wait,assert,output,preview}=await instruments();
const [,,current,prior,subset='all']=process.argv,play=current||await assemble(),old=prior||await assemble('routes');
const titles=['暮光方舟','轨道拉锯','过载派对','星图漫游','云上温室','流光合奏'];
const imageKeys=['engine','tram','relay','dispatch','market','concert'];
const rows=[],raw=readFileSync(join(preview(play),'星际兔兔快递.html'),'utf8');
for(const k of imageKeys){const data=readFileSync(new URL('../../src/ui/moonport-art/plates/'+k+'.webp',import.meta.url)).toString('base64');assert.equal(raw.split(data).length,2,k)}
const visible=sel=>`!!document.querySelector(${JSON.stringify(sel)})?.getClientRects().length`;
const decode=`[...document.querySelectorAll('img')].every(i=>i.naturalWidth)`;
const observation=`window.flash=0;requestAnimationFrame(function inspect(){
 const stub=document.querySelector('body>main');if(stub&&stub.querySelector('#board')&&getComputedStyle(stub).visibility==='visible')flash++;
 if(document.readyState!=='complete')requestAnimationFrame(inspect);
})`;
async function details(b,w){
 await b.click('#manualBtn');await b.until(visible('#manualBook[open]'));
 for(const [i,title]of titles.entries()){
  await b.click('#manualBook button[data-code="party/'+i+'"]');
  assert.equal(await b.run(`document.querySelector('#manualBook h2').innerText`),title);
  const text=await b.run(`document.querySelector('#manualBook').innerText`);
  if(w!==1366)assert.doesNotMatch(text,/WASD|Space|空格键|45 秒一场/);
  if(i===3&&w===844)await b.shot('sheet-844');
 }
 await b.click('.hbClose');
}
async function checkPlay(b,i,w){
 const go=['#dash','#shield','#ability','[data-extra=up]','[data-extra=down]','[data-extra=harvest]'];
 const keys=[3,3,3,5,4,1][i],buttons=i===4?[...go.slice(0,3),go[5]]:go.slice(0,keys);
 for(const selector of [...buttons,'#pause','#field',w<1000?'#crewFaces':'#faces button:last-child']){
  await b.point(selector,.5,.5,false);
  if(buttons.includes(selector)&&w<1000)assert(await b.run(`document.querySelector('${selector}').getBoundingClientRect().height>=43.9`),selector);
 }
 if(w<1000)assert.doesNotMatch(await b.run(`document.body.innerText`),/WASD|Space|␣|\b[PEQM]\b|方向键|空格/);
 if(i===3){await b.click('[data-extra=down]');await b.click('[data-extra=up]')}
 else if(i===4){await b.click('#ability');await b.click('#dash')}
 else if(i===5){await b.click('#dash',186);await wait(183);await b.click('#field')}
 else{await b.key('KeyA',true);await wait(240);await b.key('KeyA',false);await b.click('#dash')}
 return keys;
}
for(const [w,h]of [[844,390],[390,844],[1366,768],[568,320],[667,375],[812,375],[932,430],[1024,768]]){
 if(subset!=='all'&&!subset.split(',').includes(String(w)))continue;
 const b=await browser(w,h,w<1000),full=[844,1366,390].includes(w);let at;
 try{
  await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:observation});
  for(const [index,dir]of [old,play].entries()){
   if(!index&&(!full||process.argv[5]==='current'))continue;
   const stamp=index?'crew':'orig',shot=async label=>{if(full||w===568)await b.shot(`${stamp}-${label}-${w}`)};
   await b.goto(file(dir,0,'#squad'));await wait(110);await shot('shelf');
   if(index){
    await b.until(decode);assert.deepEqual(await b.run(`Array.from(document.querySelectorAll('.list.squad .mode'),a=>a.dataset.plate)`),imageKeys);
    for(const i of titles.keys())await b.point(`.mode[href="#party/${i}"]`,.5,.5,false);
    if(full)await details(b,w);
    if(w===844){await b.run(`document.querySelectorAll('#games .copy').forEach(a=>a.style.visibility='hidden')`);await shot('plain')}
   }
   for(const i of titles.keys()){
    at={w,i,stamp};await b.goto(file(dir,0,'#party/'+i));await b.until(visible('#start:enabled'));
    if(index){
     await b.until(decode);const name=await b.run(`document.querySelector('#modes [aria-pressed=true] b').firstChild.textContent`);assert.equal(name,titles[i]);
     assert.equal(await b.run(`document.querySelectorAll('#modes img').length`),1);
     await b.point('#start',.5,.5,false);await b.point('#back',.5,.5,false);
     assert.equal(await b.run('flash'),0);rows.push({...at,screen:'ready',flash:0});
     if(w===844&&[0,3].includes(i)){
      await b.click('#chooseMode');await b.until(`document.querySelectorAll('#modes img').length===3&&${decode}`);await shot('list'+i);await b.click('#chooseMode');
     }
    }
    await shot('desk'+i);
    if(!full&&w!==568&&w!==1024)continue;
    await b.click('#start');await b.until(visible('#arena:not([hidden])'));await wait(3500);await shot('field'+i);
    if(index){const keys=await checkPlay(b,i,w);await shot('motion'+i);rows.push({...at,screen:'match',keys})}
    console.log(stamp,w,i);
   }
  }
  if(w===844){
   await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`Object.defineProperty(HTMLImageElement.prototype,'src',{set(v){this.setAttribute('src','data:image/webp;base64,AA==')}})`});
   for(const i of [0,1,4]){await b.goto(file(play,0,'#party/'+i));await b.until(visible('#modes [aria-pressed=true] canvas'));await b.point('#start')}
  }
 }catch(e){console.log('failed',at);await b.shot('fail-'+w);throw e}finally{await b.close()}
 writeFileSync(join(output,'crew-'+w+'.json'),JSON.stringify(rows.filter(r=>r.w===w),null,1)+'\n');
}
if(subset==='all'){
 assert.equal(rows.filter(x=>x.screen==='ready').length,48);assert.equal(rows.filter(x=>x.screen==='match').length,30);
 writeFileSync(join(output,'touch.json'),JSON.stringify(rows,null,1)+'\n');
}
