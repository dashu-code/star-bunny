// 不注入游戏对象或修改进度。实点三档难度、十一款题、九个战场；视觉对照用同一套依赖和显示尺寸。
import {instruments} from './source.mjs';import {assemble} from './assemble.mjs';
import {writeFileSync} from 'node:fs';import {join} from 'node:path';
const {browser,file,wait,assert,output}=await instruments();
const [_,__,dir,part='all',old]=process.argv,play=dir||await assemble();
const exists=sel=>`!!document.querySelector(${JSON.stringify(sel)})?.getClientRects().length`;
const dump=(key,data)=>writeFileSync(join(output,key+'.json'),JSON.stringify(data,null,1)+'\n');
async function measure(b,selector){
 return b.run(`Array.from(document.querySelectorAll(${JSON.stringify(selector)}),a=>{const r=a.getBoundingClientRect(),visible=r.bottom<=innerHeight+1&&r.top>=-1&&r.left>=-1&&r.right<=innerWidth+1;return {w:Math.round(r.width),h:Math.round(r.height),visible,hit:a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),overX:Math.max(0,a.scrollWidth-a.clientWidth)}})`);
}
async function compare(){
 const prev=old||await assemble('cards'),report=[];
 for(const [w,h] of [[844,390],[1366,768],[390,844],[568,320],[667,375],[812,375],[932,430],[1024,768]]){
  const b=await browser(w,h,w<1000),full=[844,1366,390].includes(w),stats={w,h};
  try{
   for(const [i,root] of [prev,play].entries()){
    if(!i&&!full)continue;
    const shot=async key=>{if(full||w===568)await b.shot(`${i?'next':'prior'}-${key}-${w}`)};
    for(const [key,page,hash] of [['solo',0,'#solo'],['versus',0,'#versus'],['prepare',0,'#duel/3'],['practice',1,''],['parcel',2,'']]){
     await b.goto(file(root,page,hash));await wait(185);
     if(i){
      const list=key==='solo'||key==='versus';
      if(list){
       const n=key==='solo'?3:9;
       await b.until(`document.querySelectorAll('#games [data-plate] img').length===${n}&&[...document.querySelectorAll('#games img')].every(x=>x.complete&&x.naturalWidth)`);
       const rows=await measure(b,'#games .mode');assert.equal(rows.length,n);
       stats[key]={n,visible:rows.filter(v=>v.visible).length,overflow:Math.max(...rows.map(v=>v.overX))};
       assert(rows.every(v=>v.w>90&&v.h>=55&&(!v.visible||v.hit)),key+' '+w+' '+JSON.stringify(rows));
       if(w===844||w===1366)assert.equal(stats[key].visible,n);if(w===568&&key==='solo')assert.equal(stats.solo.visible,3);
       if(key==='versus'&&w<1000)assert.doesNotMatch(await b.run(`document.querySelector('#games').innerText`),/空格|Space/);
      }else{
       for(const sel of key==='prepare'?['#go','#skinLaunch','#modeLaunch','#hubBack']:key==='practice'?['#start','#modeLaunch','#partyPractice']:['#start','#gradeBar button','#hubBack'])await b.point(sel,.5,.5,false);
      }
     }
     await shot(key);
     if(i&&key==='versus'&&w===844){
      await b.run(`document.querySelectorAll('#games .copy').forEach(x=>x.style.visibility='hidden')`);await shot('shapes');
     }
     if(key==='prepare'&&full){await b.click('#go');await wait(3700);await b.key('KeyD',true);await wait(357);await shot('gates');await b.key('KeyD',false)}
     if(key==='parcel'&&(full||w===568)){
      await b.click('#start');await wait(2140);await shot('sky');
      if(i)assert.equal(await b.run(exists('.orderRack')),w!==390);
     }
    }
   }
   report.push(stats);console.log(stats);
  }catch(e){await b.shot('routes-fail-'+w);throw e}finally{await b.close()}
 }
 dump('shelves',report);
}
async function boards(){
 const report=[];
 for(const [w,h] of [[844,390],[568,320],[390,844],[1366,768]]){
  const b=await browser(w,h,w<1000);let id;
  try{
   await b.goto(file(play,0,'#arcade'));await b.until(exists('#arcDaily'));
   const list=['wires','lights','code','twins','trail','relays','tower','flash','cargo','quota','mines'];
   for(const level of w===844?[1,2,3]:[3]){
    await b.click(`#arcade .arcTools button:nth-child(${level})`);
    for(const [j,name] of list.entries()){
     id=name;await b.click(`.arcLibrary button:nth-child(${j+2})`);
     await b.until(exists(`#arcBoard[data-work="${name}"]`));
     const [box]=await measure(b,'#arcBoard');assert(box.overX<3,JSON.stringify({name,w,box}));
     const first='#arcBoard button:not([disabled])';await b.point(first);await b.click('#arcHint');
     assert.match(await b.run(`document.querySelector('#arcMsg').textContent`),/白框|补全/);
     if(w===844&&level===2||w===568&&level===3)await b.shot('unit-'+w+'-'+name);
     const target='#arcBoard .suggested:not([disabled])';await b.click(await b.run(exists(target))?target:first);
     const [end]=await measure(b,'#arcBoard');assert(end.overX<=3);
     report.push({w,level,name,...box,after:await b.run(`document.querySelector('#arcMoves').textContent`)});
     await b.click('#arcNext');await b.until(exists(`#arcBoard[data-work="${name}"]`));await b.click('#arcBack');
    }
    await b.click('#arcDaily');await b.until(exists('#arcBoard[data-work]'));await b.click('#arcBack');console.log(w,level,'11 + 每日');
   }
  }catch(e){console.log(id,w);await b.shot('board-fail-'+w);throw e}finally{await b.close()}
 }
 dump('units',report);
}
async function arenas(){
 const report=[],b=await browser(844,390);
 try{
  for(const ai of [false,true])for(const k of [0,1,2,3,5,6,7,8,4]){
   await b.goto(file(play,ai?1:0,ai?'':'#duel/'+k));
   if(ai){await b.click('#modeLaunch');await b.click(`[data-kind="${k}"]`);await b.click('#loadDone')}
   const name=await b.run(`document.querySelector('#modeName').textContent`);
   await b.click(ai?'#start':'#go');await b.until(exists('[data-bp="stick"]'));await wait(3440);
   await b.key('KeyD',true);await wait(500);await b.key('KeyD',false);await b.shot((ai?'hull':'suit')+'-'+k);
   await b.key('KeyA',true);await wait(98);await b.key('KeyA',false);await b.key('KeyP',true);await wait(635);await b.key('KeyP',false);
   await b.click(ai?'#home':'#alt');await b.point(ai?'#partyPractice':'#hubBack');
   report.push({ai,k,name});console.log(ai,k,name);
  }
  dump('arenas',report);
 }catch(e){await b.shot('game-fail');throw e}finally{await b.close()}
}
for(const [name,test] of Object.entries({compare,boards,arenas}))if(part==='all'||part===name)await test();
