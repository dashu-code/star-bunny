import {launch,assert,wait,before,screens,home} from './edge.mjs';
import fs from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
// 仅把组件插入真实构建的临时拷贝；不改源菜单，不向正式入口注入代码。
const entry='星际兔兔快递.html',html=fs.readFileSync(join(home,entry),'utf8');
const load=f=>fs.readFileSync(f,'utf8');
const anchor='el.onclick=()=>round(i);list.append(el);\n    });';
const inject=(doc,target,text)=>{assert.equal(doc.split(target).length,2,target);return doc.replace(target,()=>text)};
let preview=join(home,entry);
if(!before){
 const css=load('src/ui/styles/arcade-art.css');
 const code=load('src/ui/arcade-art.js');
 const styled=inject(html,'</head>','<style>'+css+'</style></head>');
 const component=inject(styled,'const radioGames = [',code+'\nconst radioGames = [');
 const result=inject(component,anchor,anchor+'\n    decorateArcadeLibrary(list,radioGames);');
 preview=process.env.ARCADE_PREVIEW?resolve(process.env.ARCADE_PREVIEW):join(fs.mkdtempSync(join(tmpdir(),'post-studio-')),'arcade.html');
 fs.writeFileSync(preview,result);
}
for(const [w,h] of screens){
 const b=await launch(preview,w,h,w<1000);
 try{
  await b.run('location.hash="#arcade"');await b.until('!!document.querySelector("#arcade[open] #arcDaily")');
  await b.shot('arcade-'+w);
  if(before)continue;
  const count=await b.run('document.querySelectorAll(".arcLibrary button").length');
  const check=async()=>{
   assert.ok(await b.run(`(()=>{const a=document.querySelector('#arcade'),buttons=[...a.querySelectorAll('.arcLibrary button')];return buttons.every(b=>b.onclick&&b.querySelectorAll('.postScene').length===1&&b.clientHeight>=44&&b.scrollWidth<=b.clientWidth+1)&&a.scrollWidth<=a.clientWidth+1})()`));
   assert.equal(await b.run(`getComputedStyle(document.querySelector(".postScene")).stroke`),"none");
   const names=await b.run(`[...document.querySelectorAll('.postScene')].map(el=>el.dataset.scene)`);
   assert.equal(names[0],'daily');assert.equal(new Set(names).size,count);assert.ok(!names.includes('fallback'));
  };
  await check();await b.click('.arcTools button:last-of-type');await check();
  await b.run('document.querySelector(".arcLibrary button:nth-child(2)").focus()');
  assert.ok(await b.run('document.activeElement.matches(".arcLibrary button")'));
  for(let i=2;i<=count;i++){
   const target='.arcLibrary button:nth-child('+i+')';const name=await b.run(`document.querySelector('${target} span').firstChild.textContent`);
   await b.click(target);await b.until('!!document.querySelector("#arcBoard")');assert.equal(await b.run('document.querySelector("#arcTitle").textContent'),name);
   await b.click('#arcBack');await check();
  }
  await b.click('#arcDaily');await b.until('document.querySelector(".arcTop").textContent.includes("每日三连")');
  const first=await b.run('document.querySelector("#arcBoard").innerHTML');
  await b.click('#arcBack');await b.click('#arcDaily');assert.equal(await b.run('document.querySelector("#arcBoard").innerHTML'),first);
  await b.click('#arcClose');await b.until('location.hash==="#solo"');await b.click('#openArcade');await check();
  await b.run('document.querySelector("#arcade").scrollTop=9999');await b.shot('arcade-bottom-'+w);
  console.log(w,'OK',count,'张封面，切档、进题、返回、同日首题、重开');
 }finally{await b.close()}
}
// 直接使用同一份插画函数验证重排、重复调用、后续新题封面。
if(!before){
 const b=await launch(preview,980,720);
 try{
  const res=await b.run(`(()=>{${load('src/ui/arcade-art.js')}
   const list=document.createElement('div');list.innerHTML='<button>1</button><button id="arcDaily">D</button><button>2</button>';
   const btn=list.firstChild;let clicks=0;btn.onclick=()=>clicks++;
   for(let i=0;i<2;i++)decorateArcadeLibrary(list,[{id:'08-cargo'},{id:'new-game'}]);btn.click();
   return [btn===list.firstChild,clicks,...Array.from(list.querySelectorAll('svg'),el=>el.dataset.scene)]})()`);
  assert.deepEqual(res,[true,1,'08-cargo','daily','fallback']);
 }finally{await b.close()}
}
