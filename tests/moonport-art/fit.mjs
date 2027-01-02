// 只在测试装配树加只读入口。操作和转屏走 CDP；四人同点为独立瞬时渲染夹具，结束恢复。
import {assemble} from './assemble.mjs';import {instruments} from './source.mjs';
import {writeFileSync} from 'node:fs';import {join} from 'node:path';
const {browser,file,output,assert,wait}=await instruments();
const [,,tip,modes='0,1,2,3,4,5',screens='390,568,844']=process.argv,root=tip||await assemble('new',{probe:true});
const report=[],failures=[];const visible=s=>`!!document.querySelector('${s}')?.getClientRects().length`;
function inspect(at){
 const {s,draw,arkRescue}=window.__crewLens,c=document.querySelector('#field'),g=c.getContext('2d');
 const rect=c.getBoundingClientRect(),sx=rect.width/c.width,sy=rect.height/c.height;
 const bad=[],lines=[],drawText=g.fillText;
 g.fillText=function(word,x,y,...args){
  const a=g.getTransform(),k=Number(/([0-9.]+)px/.exec(g.font)[1]),pt=a.transformPoint(new DOMPoint(x,y));
  const size=k*Math.hypot(a.c*sx,a.d*sy),w=g.measureText(word).width*Math.hypot(a.a*sx,a.b*sy),height=size;
  const left=sx*pt.x-(g.textAlign==='center'?w/2:g.textAlign==='right'?w:0),top=sy*pt.y-height/2;
  const round=n=>Math.round(n*100)/100;
  const item=[String(word),round(size),round(left),round(top),round(w),k,round(a.c),round(a.d)];lines.push(item);
  if(size<12||left<-.5||left+w>rect.width+.5||top<-1||top+height>rect.height+1)bad.push(item);
  return drawText.call(this,word,x,y,...args);
 };
 const people=s.p,crew=s.refit?.r.crew;
 let image;
 try{
  if(at!=null){
   const [x,y]=arkRescue.pos(at);
   s.p=Array.from({length:4},(_,i)=>({...people[0],skin:i,i}));
   s.refit.r.crew=s.p.map(({i})=>({...crew[0],x,y:y+64,part:i%2}));
  }
  draw(performance.now()/1000);
  if(at!=null)image=c.toDataURL('image/jpeg',.944).split(',')[1];
 }finally{g.fillText=drawText;s.p=people;if(crew)s.refit.r.crew=crew}
 // 相交的同一行文字即使字号都够也不能验过。过滤用于压暗描边的同字复描。
 for(const [i,a] of lines.entries())for(const b of lines.slice(0,i)){
  if(a[0]===b[0]&&a[2]===b[2]&&a[3]===b[3])continue;
  if(Math.abs(a[3]+a[1]/2-b[3]-b[1]/2)<Math.min(a[1],b[1])*.65&&Math.min(a[2]+a[4],b[2]+b[4])>Math.max(a[2],b[2])+.1)bad.push(['同排重叠',a,b]);
 }
 const controls=Array.from(document.querySelectorAll('header button,#controls button')).filter(e=>e.getClientRects().length).map(el=>{
  const {x,y,width:w,height:h}=el.getBoundingClientRect(),ok=el.contains(document.elementFromPoint(x+w/2,y+h/2));
  const main=el.closest('#actions,#crewKeys')||el.id==='crewFaces';
  if(!ok||x<-.1||x+w>innerWidth+.1||y<-.1||y+h>innerHeight+.1||main&&(w<43.9||h<43.9))bad.push([el.id,x,y,w,h,ok]);
  return [el.id||el.textContent.trim(),w,h];
 });
 if(Math.abs(sx-sy)>.0002||rect.left<0||rect.top<0||rect.bottom>innerHeight||rect.right>innerWidth||scrollY)bad.push('场地');
 if(at!=null){
  const seats=lines.filter(v=>/^[1234](你|P)$/.test(v[0]));if(seats.length!==4)bad.push(['四席',seats]);
  const jobs=lines.filter(v=>/^(装件|升压|注水|冷却|等待供电|已接通|库存|配电|零件架|引擎|水泵|舷窗|气密|补裂)/.test(v[0])||v[0].endsWith('%'));
  if(jobs.length<14)bad.push('铭牌缺失');
  for(const a of seats)for(const b of [...jobs,...seats])if(a!==b&&Math.min(a[2]+a[4],b[2]+b[4])-Math.max(a[2],b[2])>.1&&Math.min(a[3]+a[1],b[3]+b[1])-Math.max(a[3],b[3])>.1)bad.push([a[0],b[0]]);
 }
 return {image,lines,controls,bad,min:Math.min(...lines.map(v=>v[1])),view:[rect.x,rect.y,rect.width,rect.height]};
}
const b=await browser(390,844,true);
const measure=async(i,w,h,spot)=>{
 const res=await b.run(`(${inspect})(${spot??''})`),{image,...values}=res;
 if(image)writeFileSync(join(output,`crowd-${w}-${spot}.jpg`),Buffer.from(image,'base64'));
 const item={i,w,h,spot,...values};report.push(item);writeFileSync(join(output,'fit.json'),JSON.stringify(report,null,1)+'\n');
 if(!res.lines.length||res.bad.length)failures.push([i,w,spot,res.bad]);console.log(i,w,spot,res.min,res.view,JSON.stringify(res.bad));
};
try{
 const Q='window.__crewLens',s=Q+'.s';
 for(const i of modes.split(',').map(Number)){
  await b.size(390,844);await b.goto(file(root,0,'#party/'+i));await b.until(`!!${Q}&&`+visible('#start:enabled'));
  await b.click('#start');await b.until(s+'.phase==="play"',11500);
  for(const [w,h] of [[390,844],[568,320],[844,390]]){
   if(!screens.split(',').includes(String(w)))continue;
   await b.size(w,h);await wait(120);await b.shot(`deck-${i}-${w}`);await measure(i,w,h);
   if(i===0)for(const site of [0,1,2,3,4,5])await measure(i,w,h,site);
   if(i===3){
    const state=s+'.refit.r',n=await b.run(`${Q}.trailRoutes.maps[${state}.level].switches.length`);
    await b.tap(await b.point('#field',1055/1200,498/660,false));await b.until(`${state}.crew[0].cursor===${n}`);
    const aim=await b.run(`${Q}.trailRoutes.maps[${state}.level].switches[0].cell`);
    await b.tap(await b.point('#field',(121+aim%10*121)/1200,(143+Math.floor(aim/10)*94)/660,false));await b.until(`${state}.crew[0].cursor===0`);
   }else if(i===0||i===1||i===2){
    const p=i?s+'.p[0]':s+'.refit.r.crew[0]',x=await b.run(p+'.x');
    await b.tap(await b.point('#field',x>600?.25:.75,.49,false),340);
    assert(Math.abs(await b.run(p+'.x')-x)>3,'旋转后移动 '+i+' '+w);
   }else if(i===4)await b.click('#ability');else await b.click('#dash',110);
   if(i!==2)assert.equal(await b.run(s+'.phase'),'play');
   if(i===1){await b.click('#crewFaces');await b.shot('faces-'+w);
    const faces=await b.run(`Array.from(document.querySelectorAll('#faces button,#hush,#crewFaces')).map(e=>{const r=e.getBoundingClientRect();return [e.id,r.x,r.y,r.width,r.height,e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))]})`);
    assert(faces.length>=8&&faces.every(([,x,y,a,z,ok])=>ok&&a>=44&&z>=44&&x>=0&&y>=0&&x+a<=w+.2&&y+z<=h+.2),JSON.stringify(faces));
    await b.until(visible('#faces button:nth-child(3):enabled'));await b.click('#faces button:nth-child(3)');await b.until('!'+visible('#faces button'));await b.until(visible('#emotes b'))}
  }
 }
} catch(e){await b.shot('fit-error');throw e}finally{await b.close()}
assert.deepEqual(failures,[]);console.log('OK',report.length);
