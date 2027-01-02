// 从原大厅经实际链接进入比赛；不写比赛、计分或角色状态。新旧复用机位与控件。
import{assemble}from'./assemble.mjs';import{browser,assert,file,output,room,wait,preview}from'./edge.mjs';
import{statSync,writeFileSync,readFileSync}from'node:fs';import{join}from'node:path';
const dims=[[1366,768],[844,390],[390,844]],compact=[[568,320],[667,375]],report={};
const ready=`[...document.querySelectorAll('img.portPlate')].every(i=>i.naturalWidth>0&&i.parentNode.dataset.plate)`;
const nav=`(()=>{const nav=performance.getEntriesByType('navigation')[0];return {dom:Math.round(nav.domContentLoadedEventEnd),load:Math.round(nav.loadEventEnd),fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0)||null}})()`;
const geometry=`(()=>{const links=[...document.querySelectorAll('#games>a')];return {links:links.map(a=>a.getAttribute('href')),images:links.flatMap(a=>a.dataset.plate?[a.dataset.plate]:[]),overflow:document.documentElement.scrollWidth-innerWidth,clipped:links.filter(a=>{const txt=a.querySelector('strong'),r=txt.getBoundingClientRect(),b=a.getBoundingClientRect();return r.x<b.x-1||r.right>b.right+1||r.bottom>b.bottom+1||a.scrollWidth>a.clientWidth+1||a.scrollHeight>a.clientHeight+1}).map(a=>a.getAttribute('href'))}})()`;
const time=`new Promise(ok=>{let t0,last;const dt=[];function frame(t){t0??=t;if(last)dt.push(t-last);last=t;if(t-t0<2200)return requestAnimationFrame(frame);dt.sort((a,b)=>a-b);const q=f=>+dt[Math.floor((dt.length-1)*f)].toFixed(1);ok({n:dt.length,hz:+(dt.length*1000/(t-t0)).toFixed(1),median:q(.5),p95:q(.95),max:q(1),over50:dt.filter(v=>v>50.1).length})}requestAnimationFrame(frame)})`;
const seen={};
async function gallery(dir,old,out){
 for(const [w,h]of [...dims,...compact]){
  const name=old?'before':'after',b=await browser(w,h,w<1000);
  try{
   await b.goto(file(dir,0,'#home'));const row=out[w]={homeLoad:await b.run(nav)};
   for(const [kind,n] of [['home',1],['versus',3]]){
    if(kind==='versus')await b.click('.home a.versus');await b.until(`!!document.querySelector('#games.${kind} a')&&${ready}`);await wait(150);
    const geom=await b.run(geometry);row[kind]=geom;const key=w+kind;
    if(old)seen[key]=geom.links;else{
     assert.deepEqual(geom.links,seen[key]);assert.equal(geom.images.length,n);assert.equal(geom.overflow,0,key);assert.deepEqual(geom.clipped,[],key);
    }
    if(w>=844||w===390||!old)await b.shot(`${name}-${w}-${kind}`);
    if(kind==='versus'&&!old&&w===1366){
     await b.run(`(()=>{const style=document.createElement('style');style.textContent='.list.versus .copy{visibility:hidden} #games>*{box-shadow:none!important;filter:none!important}';document.head.append(style)})()`);
     await b.shot('without-labels');
    }
   }
   if(!old&&w===844){for(const [a,h]of [[390,844],[844,390]]){await b.size(a,h);await b.point('a[href="#duel/6"]');assert.deepEqual((await b.run(geometry)).links,seen[w+'versus'])}}
   console.log(name,w,row.homeLoad,row.versus.images);
  }finally{await b.close()}
 }
}
async function pitch(dir,old,out){
 const server=await room(dir),clients=[],both=op=>Promise.all(clients.map(op)),see=exp=>both(b=>b.until(exp,15000));
 try{
  const a=await browser(1366,768,false);clients.push(a);const b=await browser(844,390,true);clients.push(b);
  await a.goto(server.host+'#duel/6');await b.goto(server.guest+'#duel');await see(`!!window.qa&&qa.paired&&qa.s.load.kind===6&&!document.querySelector('#go').disabled`);
  await b.click('#go');await a.until('qa.s.ready[1]');await a.click('#go');await see(`qa.s.mode==='fight'&&qa.s.rule===6`+(!old?'&&!!qa.view':''));
  for(const [w,h]of dims){
   const c=w===1366?a:b;if(w===390)await c.size(w,h);
   await wait(180);const xy=await c.run(`qa.s.p.map(p=>[p.x,p.y]).concat([[qa.s.field.ball.x,qa.s.field.ball.y]])`);
   assert.deepEqual(xy,[[264,348],[936,348],[600,340]]);
   await c.shot(`${old?'before':'after'}-${w}-pitch`);out[w].spawn=xy;out[w].frames=await c.run(time);console.log('pitch',w,out[w].frames);
  }
  if(!old){await b.size(844,390);for(const k of ['#rush','#block','#cast','#field'])await b.point(k,.5,.5,false)}
 }catch(e){await both((c,i)=>c.shot('error-'+i).catch(()=>{}));throw e}finally{server.close();await both(c=>c.close())}
}
for(const old of [true,false]){
 const dir=assemble({old,probe:true}),out=report[old?'before':'after']={};
 for(const page of ['星际兔兔快递.html','极夜疾驰-AI对战.html']){
  const target=join(preview(dir),page),html=readFileSync(target,'utf8');out[page]=statSync(target).size;
  assert.equal((html.match(/data:image\/webp;base64,/g)||[]).length,old?0:page.startsWith('星')?6:2);
 }
 await gallery(dir,old,out);if(!process.argv.includes('--gallery'))await pitch(dir,old,out);
}
writeFileSync(join(output,'views.json'),JSON.stringify(report,null,2)+'\n');console.log('OK',output);
