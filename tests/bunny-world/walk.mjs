// Edge 普通时钟，读取临时页中的角色位置；不写入游戏状态，不替换游戏帧或计时器。
import {browser,home,url,out,errors,shutdown} from './browser.mjs';
import {area,camera,boundaries} from './boundaries.mjs';
import {setTimeout as wait} from 'node:timers/promises';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const proof={clock:'Edge RAF, ordinary time, SwiftShader + CDP input',boundaries:boundaries(),routes:[],brush:[],interrupt:[]};
async function observe({cdp,run}){
  const {result}=await cdp('Runtime.evaluate',{expression:`getEventListeners(document.querySelector('.bw .ink')).pointerdown[0].listener`,includeCommandLineAPI:true});
  const props=obj=>cdp('Runtime.getProperties',{objectId:obj.objectId,ownProperties:true});
  const scopes=(await props(result)).internalProperties.find(p=>p.name==='[[Scopes]]');
  const mount=(await props(scopes.value)).result.find(p=>p.value.description.includes('mount'));
  const s=(await props(mount.value)).result.find(p=>p.name==='s');
  await cdp('Runtime.callFunctionOn',{objectId:s.value.objectId,functionDeclaration:`function(){
    const s=this,canvas=document.querySelector('.ink');
    window.read=()=>structuredClone(s);
    window.sample=()=>{
      const {x,y,width,height}=canvas.getBoundingClientRect();
      return {t:performance.now(),x:s.x,z:s.z,zone:+document.querySelector('[data-go][aria-pressed=true]').dataset.go,
        garden:!document.querySelector('.bw .garden').hidden,house:!document.querySelector('.bw .vase').hidden,rect:[x,y,width,height]};
    };
    window.track=()=>{
      window.framesSeen=[sample()];
      function frame(){framesSeen.push(sample());window.observer=requestAnimationFrame(frame);}
      window.observer=requestAnimationFrame(frame);
    };
    window.endTrack=()=>{cancelAnimationFrame(observer);framesSeen.push(sample());return framesSeen};
  }`});
  assert.ok(await run('typeof read==="function"'));
}
const key=(b,key,up=false)=>b.cdp('Input.dispatchKeyEvent',{type:up?'keyUp':'keyDown',key,code:key===' '?'Space':key.length===1?'Key'+key.toUpperCase():key});
async function press(b,k){await key(b,k);await key(b,k,true);}
async function input(b,mobile,points){
  if(mobile){
    for(const [i,p] of points.entries()){
      await b.cdp('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[p]});await wait(55);
    }
    await b.cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{
    for(const [i,p] of points.entries())await b.cdp('Input.dispatchMouseEvent',{type:i?'mouseMoved':'mousePressed',button:'left',buttons:1,clickCount:1,...p});
    await b.cdp('Input.dispatchMouseEvent',{type:'mouseReleased',...points.at(-1),button:'left',buttons:0,clickCount:1});
  }
  await wait(100);
}
async function scene(b,mobile,points){
  const {s,w,h,left,top}=await b.run(`(()=>{const c=document.querySelector('.ink'),r=c.getBoundingClientRect();return {s:read(),w:c.clientWidth,h:c.clientHeight,left:r.x,top:r.y}})()`);
  const cam=camera(s,w,h),screen=points.map(([a,d,y=.1])=>{
    const [u,v]=cam.project(a,d,y);
    return {x:u+left,y:v+top};
  });
  for(const p of screen)assert.ok(await b.run(`document.elementFromPoint(${p.x},${p.y})?.classList.contains('ink')`),JSON.stringify(p));
  await input(b,mobile,screen);
}
const go=d=>`document.querySelector('[data-go="${d}"]').click()`;
function validate(rows){
  let max=0;
  for(const [i,r] of rows.entries()){
    assert.deepEqual(r.rect,rows[0].rect,'分区面板不改变视口位置、尺寸');
    assert.equal(r.zone,area(r));assert.equal(r.garden,r.zone===-1);assert.equal(r.house,r.zone===1);
    if(i)max=Math.max(max,Math.hypot(r.x-rows[i-1].x,r.z-rows[i-1].z));
  }
  assert.ok(max>0&&max<=.336001,'位移超出单帧限幅 '+max);return +max.toFixed(5);
}
async function route(b,from,to,sequence=false){
  const before=await b.run('read()');assert.equal(before.x,from*7);
  const instant=await b.run(`track();${go(to)};read()`);assert.deepEqual(instant,before,'点击事件内不能改变角色');
  const mode=before.mode;
  if(sequence){
    for(const [i,x] of [-5.6,-.8,4.45].entries()){
      await b.until(`read().x>${x}`);await b.snap(`walk-${mode}d-${i+1}`);
    }
  }
  await b.arrived();const rows=await b.run('endTrack()'),last=rows.at(-1);
  const maxStep=validate(rows);assert.equal(last.x,to*7);assert.equal(last.z,2);
  assert.equal((await b.run('read()')).carry,before.carry);
  const moving=rows.filter((r,i)=>i&&r.x!==rows[i-1].x);
  assert.ok(moving.length>=20);assert.ok(moving.every((r,i)=>i===0||Math.sign(r.x-moving[i-1].x)===Math.sign(to-from)));
  const samples=moving.filter((_,i)=>i%Math.ceil(moving.length/7)===0).map(r=>[Math.round(r.t-rows[0].t),+r.x.toFixed(3)]);
  proof.routes.push({mode,from,to,carry:before.carry,frames:moving.length,maxStep,samples});console.log(mode+'D',from,'→',to,moving.length,'帧，最大步长',maxStep);
}
async function interrupt(b,mode){
  await b.run(`track();${go(-1)}`);await b.until('read().x< -1');
  const same=await b.run(`(()=>{const x=read().x;${go(1)};${go(1)};${go(-1)};${go(1)};return [x,read().x]})()`);
  assert.equal(same[0],same[1]);await b.until(`read().x>${same[0]+.5}`);
  await scene(b,false,[[-2.63,2.54,0]]);await b.until('read().x< -2.38');
  await b.run(go(1));await b.until('read().x>-.95');
  if(mode===3){await b.click('[data-turn="1"]');await b.click('[data-zoom="1"]');}
  const prev=await b.run('read().x');await key(b,'a');await b.until(`read().x<${prev-.43}`);await key(b,'a',true);
  await wait(330);const stopped=await b.run('read()');await wait(130);assert.deepEqual(await b.run('read()'),stopped);
  const rows=await b.run('endTrack()');proof.interrupt.push({mode,frames:rows.length,maxStep:validate(rows),reverse:same,stopped:stopped.x});
  if(mode===3){await b.click('[data-turn="-1"]');await b.click('[data-zoom="-1"]');}
  await b.cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  assert.ok(await b.run(`matchMedia('(prefers-reduced-motion: reduce)').matches`));
  await b.run(`track();${go(1)}`);await b.arrived();validate(await b.run('endTrack()'));
  await b.cdp('Emulation.setEmulatedMedia',{features:[]});await b.click('[data-go="0"]');
}
async function stroke(b,mobile,label){
  const act=mobile?b.tap:b.click;
  await act('[data-color="3"]');const start=await b.run('read()');assert.equal(start.meadow.length,0);
  const line=[[-9.05,-2.57],[-7.98,-2.18],[-7.03,-2.53],[-6.1,-2.1],[-5.02,-2.68]];
  await scene(b,mobile,line);const after=await b.run('read()');
  assert.ok(after.meadow.length>=6,JSON.stringify(after));assert.ok(after.meadow.every(p=>p[2]===3));
  for(const k of ['x','z','yaw','zoom'])assert.equal(after[k],start[k]);
  assert.deepEqual(await b.run(home),after);
  await act('.undo');assert.deepEqual(await b.run('read()'),start,'拖划一次撤销');
  await scene(b,mobile,line);await act('[data-color="1"]');
  const st=await b.run('read()');const [x,z]=st.meadow[0],height=st.mode===3 ? .71 : .57;
  await scene(b,mobile,[[x,z,height]]);const changed=await b.run('read()');assert.equal(changed.meadow[0][2],1);
  assert.equal(changed.meadow.length,st.meadow.length);
  await act('.undo');assert.deepEqual(await b.run('read()'),st);
  await scene(b,mobile,[[-8.93,-.91],[-7.85,-1.26],[-6.76,-.83],[-5.2,-1.13]]);
  await act('[data-color="2"]');await scene(b,mobile,[[-8.69,-1.69]]);
  const garden=await b.run('read()');assert.ok(garden.meadow.some(p=>p[2]===2));
  await b.snap(label);proof.brush.push({label,dragCount:after.meadow.length,flowerCount:garden.meadow.length,oneUndo:true});
  await act('[data-tool="move"]');await scene(b,mobile,[[x,z,height]]);
  assert.equal(await b.run('read().carry'),3);
  // 点左前空地移栽；原处的地面可能被前排花冠遮住。
  await scene(b,mobile,[[-8.25,-.22,.1]]);
  assert.equal(await b.run('read().carry'),-1);
  assert.ok(await b.run('read().meadow.some(([x,z,id])=>Math.hypot(x+8.25,z+.22)<.1&&id===3)'));
  await act('.undo');await act('.undo');assert.deepEqual(await b.run('read()'),garden);
  await act('.take');const carried=await b.run('read()');assert.ok(carried.carry>=0);
  for(const ok of [false,true]){
    b.dialogs.push(ok);await act('.clear');assert.equal(b.dialogs.length,0);
    if(ok){const clear=await b.run('read()');assert.deepEqual(clear.meadow,[]);assert.equal(clear.carry,carried.carry);assert.deepEqual(clear.vase,carried.vase);await act('.undo');}
    assert.deepEqual(await b.run('read()'),carried);
  }
  const first=await b.run('read()');
  await act(`[data-mode="${5-first.mode}"]`);assert.deepEqual(await b.run('read()'),{...first,mode:5-first.mode});
  await act(`[data-mode="${first.mode}"]`);assert.deepEqual(await b.run(home),first);
  await b.cdp('Page.reload');await wait(650);await b.until(`document.querySelector('.save')?.textContent.includes('已恢复')`);await observe(b);
  assert.deepEqual(await b.run('read()'),first);return first;
}
async function keyboard(b){
  await press(b,'g');await press(b,'3');const before=await b.run('read()');
  await key(b,' ');for(let i=0;i<7;i++)await press(b,'ArrowRight');await key(b,' ',true);
  const after=await b.run('read()');assert.ok(after.meadow.length>=3);assert.equal(after.x,before.x);
  await b.click('.undo');assert.deepEqual(await b.run('read()'),before);
  await press(b,'g');await press(b,' ');assert.equal(await b.run('read().meadow.length'),1);
  await press(b,'m');await press(b,' ');assert.equal(await b.run('read().carry'),2);await press(b,' ');
  assert.equal(await b.run('read().carry'),-1);await press(b,'Escape');
  b.dialogs.push(true);await b.click('.clear');assert.equal(await b.run('read().meadow.length'),0);
}
async function desktop(){
  const b=await browser(url,1366,768,false);await observe(b);
  for(const mode of [2,3]){
    await b.click(`[data-mode="${mode}"]`);assert.equal(await b.run('read().mode'),mode);
    await route(b,0,-1);await keyboard(b);
    const carried=await stroke(b,false,`scene-${mode}d`);
    await route(b,-1,1,true);await b.click('.vase');
    assert.deepEqual(await b.run('read().vase'),[...carried.vase,carried.carry]);
    await route(b,1,0);await route(b,0,1);await route(b,1,-1);
    assert.deepEqual(await b.run('read().meadow'),carried.meadow);
    b.dialogs.push(true);await b.click('.clear');await route(b,-1,0);await interrupt(b,mode);
  }
}
async function mobile(){
  const b=await browser(url,390,844,true);await observe(b);
  for(const [width,height,label] of [[390,844,'portrait'],[844,390,'wide']]){
    await b.cdp('Emulation.setDeviceMetricsOverride',{width,height,mobile:true,deviceScaleFactor:1});await wait(350);
    for(const mode of [2,3]){
      await b.tap(`[data-mode="${mode}"]`);await b.tap('[data-go="-1"]');
      assert.equal(await b.run('read().x'),-7);const carried=await stroke(b,true,`touch-${label}-${mode}d`);
      await b.tap('[data-go="1"]');assert.equal(await b.run('read().carry'),carried.carry);
      await b.tap('.vase');assert.ok((await b.run('read().vase')).includes(carried.carry));
      if(mode===3){
        const yaw=await b.run('read().yaw');await input(b,true,[{x:width*.32,y:height*.41},{x:width*.56,y:height*.41}]);
        await wait(300);assert.notEqual(await b.run('read().yaw'),yaw);
        await input(b,true,[{x:width*.56,y:height*.41},{x:width*.32,y:height*.41}]);
      }
      b.dialogs.push(true);await b.tap('.reset');assert.deepEqual(await b.run('read().meadow'),[]);
    }
  }
}
try {
  await desktop();await mobile();
  assert.deepEqual(errors,[]);writeFileSync(new URL('walk.json',out),JSON.stringify(proof,null,2)+'\n');
  console.log('通过：普通时钟步行与中断、场景画笔、跨视角与重进',proof.routes.length,proof.brush.length);
}finally{await shutdown();}
