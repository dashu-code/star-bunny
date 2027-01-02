// 复现三版同机位和横屏触摸。无游戏探针；不清读个人浏览器或游戏数据。
import {instruments} from './source.mjs';import {assemble} from './assemble.mjs';
import {writeFileSync} from 'node:fs';import {join} from 'node:path';
const {assert,browser,output,file,wait}=await instruments();
const dirs={new:process.argv[2]||await assemble(),prev:await assemble('prev'),old:await assemble('old')};
const stats=[],metrics=`[...document.querySelectorAll('.home .cover')].map(a=>{
 const name=a.dataset.plate,img=a.querySelector('img'),title=a.querySelector('strong').getBoundingClientRect(),tag=a.querySelector('.players').getBoundingClientRect();
 const box=a.getBoundingClientRect(),hit=a.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2));
 const {x,y,width:w,height:h,bottom,right}=box;
 return {name,x,y,w,h,bottom,right,hit,titleFits:title.left>=x&&title.right<=right&&title.bottom<=bottom&&tag.bottom<=bottom&&tag.right<=right&&(title.right<=tag.left||title.top>=tag.bottom),src:img&&[img.naturalWidth,img.naturalHeight],old:getComputedStyle(a.querySelector('canvas')).visibility};
})`;
const hook=`window.hold=[];window.measured=[];const check=()=>{
 const all=document.querySelectorAll('.home .cover');if(!all.length)return;
 const list=Array.from(all,a=>[a.dataset.plate, a.clientWidth, a.clientHeight, getComputedStyle(a.querySelector('canvas')).visibility]);
 if(hold.length<64)hold.push(JSON.stringify(list));
};new MutationObserver(check).observe(document,{childList:true,subtree:true});requestAnimationFrame(function watch(){check();if(hold.length<64)requestAnimationFrame(watch)})`;
const home=`document.querySelectorAll('.home [data-plate] img').length===5&&[...document.querySelectorAll('.home img')].every(i=>i.naturalWidth)`;
async function crops(b){
 const images=await b.run(`(async()=>{
 const src=[...document.querySelectorAll('.home img')];await Promise.all(src.map(i=>i.decode()));
 function frame(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#0c2232';g.fillRect(0,0,w,h);return g}
 const full=frame(1552,1048),crop=frame(1008,680),thumb=frame(588,432);
 const rects=[[272,104],[177,137],[119,112],[72,171]];
 src.slice(1).forEach((img,i)=>{
  const r=i>>1,s=i%2;
  full.drawImage(img,784*s,532*r);crop.drawImage(img,...rects[i],496,332,s*512,r*348,496,332);
  thumb.drawImage(img,16+i*141,315,136,91);
 });
 thumb.drawImage(src[0],0,0,src[0].naturalWidth,src[0].naturalHeight,12,14,564,197);
 thumb.drawImage(src[0],600,90,840,260,156,221,280,87);
 return [full,crop,thumb].map(g=>g.canvas.toDataURL('image/jpeg',.955).split(',')[1]);
})()`);
 images.forEach((v,i)=>writeFileSync(join(output,['plates','detail','thumb'][i]+'.jpg'),Buffer.from(v,'base64')));
}
console.log(output);
for(const [w,h] of [[1366,768],[844,390],[390,844],[568,320],[667,375],[812,375],[932,430],[1024,768],[1180,820]]){
 const b=await browser(w,h,w<=1000);
 try{
  await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:hook});
  if([1366,844,390].includes(w))for(const prev of ['old','prev']){
   await b.goto(file(dirs[prev],0,'#home'));await b.until(`!!document.querySelector('.home .cover')`);await wait(240);await b.shot(prev+'-'+w);
  }
  await b.goto(file(dirs.new,0,'#home'));await b.until(home);await wait(300);const q=await b.run(metrics);
  await b.shot(`home-${w}`);
  const first=await b.run(`Array.from(new Set(hold))`),view={w,h,q,first};stats.push(view);
  console.log(w,q.map(a=>[Math.round(a.w),Math.round(a.h),a.hit&&a.titleFits]),first.length);
  assert.deepEqual(q.map(a=>a.name),['harbor','solo','versus','squad','relax']);
  assert(q.every(a=>a.old==='hidden'&&a.hit&&a.titleFits&&a.bottom<=h+1&&a.right<=w+1&&a.y>=0&&a.x>=0),JSON.stringify(q));
  assert(q.slice(1).every(a=>a.src.join(':')==='768:516'));
  assert(first.length===1&&JSON.parse(first[0]).every(([n,x,y,v])=>n&&x&&y&&v==='hidden'),JSON.stringify(first));
  if(w===1366)await crops(b);
  if([1366,844,390].includes(w)){
   await b.run(`{const sheet=document.createElement('style');sheet.id='muted';sheet.textContent='.cover :is(.label,i,.players){visibility:hidden!important}.cover{box-shadow:none!important;filter:none!important}';document.head.append(sheet);true}`);
   await b.shot('plain-'+w);await b.run(`document.querySelector('#muted').remove()`);
  }
  for(const area of ['solo','squad','versus','expedition']){
   await b.click('.home .'+area);await b.until(`!!document.querySelector('.list.${area}')`);
   if(area==='versus'&&w<=1000)assert(!await b.run(`document.querySelector('.mode[href="#duel/6"]').textContent.includes('空格')`));
   if([1366,844,390].includes(w))await b.shot(area+'-'+w);
   await b.click('#sections a');await b.until(home);
  }
  // 故障注入只在新的空白配置中发生；模拟文件损坏，应能画旧图并仍可进菜单。
  if(w===844){
   await b.run(`Object.defineProperty(HTMLImageElement.prototype,'src',{set(v){this.setAttribute('src','data:image/webp;base64,AA==')}});true`);
   await b.click('.home .solo');await b.click('#sections a');await b.until(`document.querySelectorAll('.home a canvas[width]').length===5&&!document.querySelector('.home [data-plate]')`);
   await b.click('.home .squad');await b.until(`!!document.querySelector('.list.squad')`);
  }
 }catch(e){await b.shot('failure-'+w).catch(()=>{});throw e}finally{await b.close()}
}
writeFileSync(join(output,'layout.json'),JSON.stringify(stats,null,1)+'\n');
