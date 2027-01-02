// 独立浏览器配置，旁观实际挂载的镜头与原路网。测试不修改坐标、作品或镜头。
import {browser,url,out,errors,home,shutdown} from './browser.mjs';
import {observe,key,scene,input} from './inputs.mjs';import {camera,openFloor,obstacles,blank} from './boundaries.mjs';
import {film} from './film.mjs';import assert from 'node:assert/strict';import {writeFileSync} from 'node:fs';import {setTimeout as wait} from 'node:timers/promises';
const results=[],record=process.argv.includes('--film'),width=Number(process.argv.find(s=>s.startsWith('--width='))?.slice(8))||844,height=width===568?320:width===1366?768:390,touch=width!==1366;
const tag=`enter-${width}`,street='readLens().amount===0',indoors='readLens().amount===1';
async function walk(b,mode){
 const click=async sel=>{
  const pt=await b.run(`(()=>{const el=document.querySelector('${sel}');if(!el||el.disabled)return null;const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return {x,y,ok:!scrollY&&r.height>=30&&el.contains(document.elementFromPoint(x,y))}})()`);
  assert.ok(pt?.ok,sel+' '+JSON.stringify(pt)+' '+await b.run('document.body.innerText.slice(-210)'));
  await input(b,touch,[{x:pt.x,y:pt.y}]);
 };
 const snap=k=>b.snap(tag+'-'+mode+'-'+k),action=k=>click(`[data-act="${k}"]`),change=n=>click(`[data-mode="${n}"]`);
 const go=async selector=>{await click(selector);await b.arrived()};
 const size=async(w,h)=>{await b.cdp('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:touch,deviceScaleFactor:1});await wait(260)};
 await observe(b);assert.equal(await b.run('typeof readLens'),'function');if(mode===3)await change(mode);
 const report={width,height,mode,trips:[]};
 try{
  for(const site of [-1,0,1]){
   const streetX=site*7;await go(`[data-go="${site}"]`);await b.until(indoors);await go('.road');await b.until(street);
   const point=['garden','square','cabin'][site+1];await snap(point+'-street');
   const end=record?await film(b,new URL(`${tag}-${mode}-${point}.webm`,out)):null;
   await b.run('track()');await wait(340);await click(`[data-go="${site}"]`);await b.until('readLens().amount>.04');await snap(point+'-door');
   await b.arrived();await b.until(indoors);await wait(210);await snap(point+'-in');
   assert.equal(await b.run('readLens().site'),site);
   if(site===-1){
    await click('[data-color="3"]');await scene(b,touch,[[-8.29,-1.36,.1],[-7.93,-1.69,.1],[-7.45,-1.89,.1]]);
    assert.ok(await b.run('read().meadow.length+read().flowers.filter(x=>x>=0).length>=2'));
   }else if(!site){await action('stamp');assert.ok(await b.run('read().letter>=0'))}
   else{await scene(b,touch,[[5.27,-3.24,.53]]);await b.arrived();await action('sit');assert.equal(await b.run('read().rest'),0);await wait(390);await action('rise')}
   await snap(point+'-act');await wait(310);await go('.road');await b.until(street);await wait(300);await snap(point+'-out');
   const rows=await b.run('endTrack()'),video=end?await end():null,boxes=obstacles(blank());
   const rise=rows.findIndex(v=>v.lens.amount>0),steady=rows.findIndex(v=>v.lens.amount===1),fall=rows.findIndex((v,i)=>i>steady&&v.lens.amount<1),stop=rows.findIndex((v,i)=>i>fall&&v.lens.amount===0);
   assert.ok(rise>0&&rise<steady&&steady<fall&&stop>fall);
   let step=0;const ms=(a,b)=>Math.round(rows[b].t-rows[a-1].t);
   for(const [i,row] of rows.entries()){
    assert.ok(openFloor(row.x,row.z,boxes));assert.equal(row.mode,mode);
    const cam=camera({...blank(),...row},Math.round(row.rect[2]),Math.round(row.rect[3]),row.lens),[x,y]=cam.project(row.x,row.z,1.11);
    assert.ok(x>0&&x<cam.w&&y>0&&y<cam.h);if(i)step=Math.max(step,Math.hypot(row.x-rows[i-1].x,row.z-rows[i-1].z));
   }
   assert.ok(step<.337);const leave=rows.at(-1);assert.ok(Math.abs(leave.x-streetX)<.001&&Math.abs(leave.z-2)<.001);
   const trip={point,enter:ms(rise,steady),exit:ms(fall,stop),step,video};report.trips.push(trip);console.log(mode,trip);
   assert.ok(trip.enter>=390&&trip.enter<=730&&trip.exit>=390&&trip.exit<=730,'检查实际转场时长 '+JSON.stringify(trip));
  }
  await click('[data-go="1"]');await b.until('readLens().amount>.04');
  assert.ok(await b.run('readLens().amount<1'));
  // 行走中大道键表示停步，不是回头；用真实反向输入中断导航。
  await key(b,'s');try{await b.until('read().z>.74')}finally{await key(b,'s',true)}await b.until(street);
  // 在尚未推完时按住地面，等镜头结束再松手，落点必须与按下帧相同。
  await click('[data-go="1"]');await b.until('readLens().amount>0&&readLens().amount<1');
  const pt=await b.run(`(()=>{const el=document.querySelector('.ink'),r=el.getBoundingClientRect();el.addEventListener('pointerdown',e=>{
    window.aimed=[read(),readLens(),el.clientWidth,el.clientHeight,e.clientX-r.left,e.clientY-r.top];
  },{capture:true,once:true});return {x:r.left+r.width*.5,y:r.top+r.height*.65}})()`);
  const fire=down=>touch?b.cdp('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',touchPoints:down?[pt]:[]}):b.cdp('Input.dispatchMouseEvent',{type:down?'mousePressed':'mouseReleased',button:'left',clickCount:1,...pt});
  await fire(true);const [s,lens,w,h,u,v]=await b.run('aimed');const dest=camera(s,w,h,lens).ground(u,v);
  await b.until(indoors);await fire(false);await wait(120);await b.arrived();
  const landed=await b.run('read()');assert.ok(Math.hypot(landed.x-dest[0],landed.z-dest[1])<.05,'松手落点漂移');
  await go('[data-go="1"]');await b.until(indoors);const carry=await b.run('read()');
  await change(5-mode);assert.deepEqual(await b.run('read()'),{...carry,mode:5-mode});await change(mode);
  if(touch){await size(390,844);assert.deepEqual(await b.run('read()'),carry);await size(width,height)}
  assert.equal(await b.run('readLens().amount'),1);await wait(430);assert.deepEqual(await b.run(home),carry);
  await b.cdp('Page.reload');await b.until(`document.querySelector('.save')?.textContent.includes('已恢复')`);await observe(b);assert.deepEqual(await b.run('read()'),carry);assert.equal(await b.run('readLens().amount'),1);
  await key(b,'s');try{await b.until('read().z>1.17')}finally{await key(b,'s',true)}await b.until(street);
  results.push(report);
 }catch(e){await snap('error');console.log(await b.run('[read(),readLens(),document.body.innerText.slice(-160)]'));throw e}
}
try{for(const mode of [2,3]){
 if(process.argv.includes('--one')&&!process.argv.includes(String(mode)))continue;
 const b=await browser(url,width,height,touch);await walk(b,mode);await b.cdp('Page.navigate',{url:'about:blank'});
}assert.deepEqual(errors,[]);writeFileSync(new URL(tag+'.json',out),JSON.stringify(results,null,2)+'\n');console.log('OK',results.length*3,'进出、转向、转屏、切换、恢复')}
finally{await shutdown()}
