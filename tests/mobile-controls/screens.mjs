// 真好友房外壳和 /play/hub#practice。仅在本机回环上预选擂台，测试长按和旋转后的真实点击。
import {assert,browser,wait,friends} from './edge.mjs';
import {save,sizes} from './check.mjs';
const wrap=`document.querySelector('#game')`,doc=wrap+'.contentDocument';
const node=sel=>`${doc}?.querySelector(${JSON.stringify(sel)})`;
async function point(b,sel,rx=.5){
 await b.until(`!!${node(sel)}?.getClientRects().length`);
 const q=await b.run(`(()=>{
  const f=${wrap},r=f.getBoundingClientRect(),d=f.contentDocument,a=${node(sel)};
  a.scrollIntoView({block:'nearest',behavior:'instant'});
  const t=a.getBoundingClientRect(),x=t.x+t.width*${rx},y=t.y+t.height/2,rotate=getComputedStyle(f).transform!=='none';
  return {x:rotate?r.right-y:r.left+x,y:rotate?r.top+x:r.top+y,hit:a.contains(d.elementFromPoint(x,y))};
 })()`);
 assert(q.hit,'命中失败 '+sel);return {x:q.x,y:q.y};
}
async function geometry(b,after){
 const data=await b.run(`(()=>{
  const f=${wrap},d=f.contentDocument;
  const field=d.querySelector('#field').getBoundingClientRect(),w=f.contentWindow.innerWidth,h=f.contentWindow.innerHeight;
  const boxes=[...d.querySelectorAll('#bunnyPad button')].filter(a=>a.getClientRects().length).map(a=>{
   const t=a.getBoundingClientRect();return [a.dataset.bp||a.id||a.className,t.left,t.top,t.width,t.height,a.contains(d.elementFromPoint(t.left+t.width/2,t.top+t.height/2))];
  });
  return {viewport:[w,h],wide:(window.friendHub||window.friendRoom).duelDisplay.active,fullscreen:!!document.fullscreenElement,
    rotated:getComputedStyle(f).transform!=='none',field:[field.width,field.height],boxes};
 })()`);
 if(after){
  assert.equal(data.boxes.length,12);
  const [width,height]=data.viewport;
  for(const [i,[id,x,y,w,h,hit]] of data.boxes.entries()){
   assert(hit&&x>=0&&y>=0&&x+w<=width+.1&&y+h<=height+.1&&w>=44&&h>=44,'热区 '+JSON.stringify([id,x,y,w,h,hit]));
   for(const [other,l,t,a,c] of data.boxes.slice(i+1))assert(x+w<=l||l+a<=x||y+h<=t||t+c<=y,'重叠 '+id+' '+other);
  }
  if(width===800&&height===358)assert.deepEqual(data.field,[712,358]);
 }else assert.equal(data.boxes.length,0);
 return data;
}
export async function screens(dir,after){
 const web=await friends(dir),b=await browser(),tag=after?'after':'before',report={};
 try{
  for(const [w,h] of sizes){
   const key=tag+'-'+w;await b.size(w,h);await b.goto(web.origin);
   await b.until(`!!window.friendHub&&!!${node('#games')}`);
   await b.run(`localStorage.setItem('rush2.practice.rule','8');${wrap}.contentWindow.location.hash='practice'`);
   await b.until(`${node('#modeName')}?.textContent==='星港擂台'`);await wait(200);
   await b.shot(key+'-ready');
   const lobby=await b.run(`['width','height'].map(k=>${node('#board')}.getBoundingClientRect()[k])`);
   if(w===800&&after)assert.deepEqual(lobby,[800,358]);
   await b.tap(await point(b,'#go'));await b.until(`${node('#menu')}?.hidden`);
   if(after)await b.until(`${node('[data-bp=leap]')}?.dataset.status===''`,8000);else await wait(3500);
   await b.shot(key+'-play');const normal=await geometry(b,after);
   if(after){
    await b.tap(await point(b,'#pause'));assert(await b.run(`${node('#menu')}.hidden`));
    await b.tap(await point(b,'#full'));assert(!await b.run('window.friendHub.duelDisplay.active'));
   }
   await b.tap(await point(b,'#full'),720);await b.until('window.friendHub.duelDisplay.active');await wait(220);
   const wide=await geometry(b,after);assert(wide.fullscreen,'未进入浏览器全屏');
   if(w===390){assert(wide.rotated);assert.deepEqual(wide.viewport,[844,390])}
   if(after){
    const m={...await point(b,'[data-bp=stick]',.9),id:1},a={...await point(b,'[data-bp=slash]'),id:2};
    await b.fingers('Start',m);await b.fingers('Start',m,a);await wait(160);
    await b.until(`${doc}.querySelectorAll('.bp-down').length===2`);await b.shot(key+'-wide');
    await b.fingers('End');await b.until(`!${node('.bp-down')}`);
   }else await b.shot(key+'-wide');
   await wait(700);await b.tap(await point(b,'#full'),700);await b.until('!window.friendHub.duelDisplay.active');
   report[w]={lobby,normal,wide};save(tag,report);
   console.log('OK 好友房陪练',key,lobby,normal.field,wide.field,'全屏',wide.fullscreen,'旋转',wide.rotated);
  }
 }catch(e){await b.shot('failed-'+tag).catch(()=>{});throw e}
 finally{await b.close();await web.close()}
}
// 真好友房双端，保留外层房间栏。只记录 iframe 尺寸和按钮，不截外层房号、昵称和地址。
export async function pair(dir){
 const web=await friends(dir),host=await browser(568,320),guest=await browser(800,358),report={};
 let moving=false,stopped=false,cut=false;
 try{
  await host.watch(msg=>{
   if(!msg.startsWith('I['))return;
   const [x,,cmd,held]=JSON.parse(msg.slice(1));
   if(x<-.8&&held&&cmd==='slash')moving=true;
   if(moving&&!x&&!held)stopped=true;
  });
  await guest.watch(msg=>{if(msg.startsWith('S{')&&JSON.parse(msg.slice(1)).p[1]?.swing?.kind==='cut')cut=true});
  await host.goto(web.origin);await host.until('!!window.friendHub');
  await host.run(`window.friendHub.enter(false,{href:'#duel/8',name:'星港擂台'});document.querySelector('#nickname').value='蓝兔'`);
  await host.click('#enter');await host.until(`!!window.friendRoom&&!!${node('#go')}`);
  await guest.goto(await host.run('location.href'));
  await guest.run(`document.querySelector('#nickname').value='红兔'`);await guest.click('#enter');
  for(const b of [guest,host]){
   await b.until(`!!window.friendRoom&&${node('#modeName')}?.textContent==='星港擂台'&&${node('#go')}?.disabled===false`);
   await b.tap(await point(b,'#go'));
  }
  for(const b of [host,guest]){
   await b.until(`${node('[data-bp=leap]')}?.dataset.status===''`,8500);
   const data=await geometry(b,true);assert(!data.wide);report[b===host?'host':'guest']=data;
  }
  const m={...await point(guest,'[data-bp=stick]',.05),id:1},a={...await point(guest,'[data-bp=slash]'),id:2};
  await guest.fingers('Start',m);await guest.fingers('Start',m,a);
  for(let i=0;i<60&&!cut;i++)await wait(45);
  assert(moving&&cut,'好友房连斩未到对端');await guest.fingers('End');
  for(let i=0;i<50&&!stopped;i++)await wait(40);
  assert(stopped,'好友房松手未归零');
  await guest.cdp('Page.bringToFront');await guest.tap(await point(guest,'#full'),700);
  await guest.until('!!document.fullscreenElement');await wait(200);
  report.full=await geometry(guest,true);assert(report.full.wide);assert.deepEqual(report.full.field,[712,358]);
  await wait(810);await guest.tap(await point(guest,'#full'),700);await guest.until('!window.friendRoom.duelDisplay.active');
  await guest.fingers('Start',m);await guest.fingers('Start',m,a);
  await guest.run('window.friendRoom.close()');await guest.until(`!${node('.bp-down')}&&${node('#menu')}?.hidden===false`);
  await guest.fingers('End');await host.until(`${node('#menu')}?.hidden===false`);
  save('friends',report);console.log('OK 好友房双端含外栏、对端连斩、松手、全屏进退及断线清键');
 }finally{await Promise.all([host.close(),guest.close()]);await web.close()}
}
