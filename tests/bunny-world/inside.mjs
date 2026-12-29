// 真实 Edge 普通时钟。状态只读；使用地点按钮准备出发点，实测段只发键鼠或触控事件。
import {browser,url,out,errors,shutdown} from './browser.mjs';
import {camera,blank,inGarden,square,inside,nearby,reveal,obstacles,openFloor} from './boundaries.mjs';
import {observe,key,scene} from './inputs.mjs';
import {setTimeout as wait} from 'node:timers/promises';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const proof={clock:'Edge ordinary RAF / SwiftShader / CDP input, desktop and touch emulation',
  columns:['ms','x','z','cameraX','cameraZ','scale','roofAlpha','doorU','doorV'],routes:[],door:[]};
const xy=n=>+n.toFixed(4);
const places=['花园','广场','小屋'];
const goals=[-1.61,-2.55,-2.77],depth=[-3.49,-3.04,-3.43];
const visit=(b,sel)=>b.run(`document.querySelector('${sel}').click()`);
async function plod(b,selector){await visit(b,selector);await b.arrived();}
async function ground(b,touch,x,z){
  await scene(b,touch,[[x,z,0]]);await b.arrived();
  const end=await b.run('read()');assert.ok(Math.hypot(end.x-x,end.z-z)<.045,JSON.stringify({x,z,end}));
}
function inspect(rows,site,device,enter){
  const orig=rows[0],last=rows.at(-1),boxes=obstacles(blank());let step=0,frames=0;
  const samples=[];
  for(const [i,r] of rows.entries()){
    assert.deepEqual(r.rect,orig.rect,'不因移动临时挪动画布');
    assert.ok(openFloor(r.x,r.z,boxes));assert.ok(Math.abs(r.x-site*7)<.05);assert.equal(r.mode,orig.mode);
    assert.equal(r.garden,inGarden(r));assert.equal(r.house,nearby(r,'vase'));
    const c=camera({...blank(),...r},Math.round(r.rect[2]),Math.round(r.rect[3]));
    const [u,v]=c.project(7,.02),[a,d]=c.project(r.x,r.z,1.08);
    assert.ok(a>0&&a<c.w&&d>0&&d<c.h,'主角始终在视口内');
    if(i){
      const dz=r.z-rows[i-1].z,ds=Math.hypot(r.x-rows[i-1].x,dz);
      if(ds<1e-7)continue;
      assert.ok((enter?-dz:dz)>0,'未自行反向');step=Math.max(step,ds);frames++;
      if(site===1)assert.ok(enter?reveal(r)>=reveal(rows[i-1]):reveal(r)<=reveal(rows[i-1]));
    }
    samples.push([Math.round(r.t-orig.t),r.x,r.z,c.cx,c.cz,c.scale,1-reveal(r),u,v].map(xy));
  }
  assert.ok(frames>=9&&step<=.33601,JSON.stringify({step,frames}));
  if(enter){
    assert.ok(orig.z>=1.9&&last.z<=goals[site+1]+.05);
    assert.ok([inGarden,square,inside][site+1](last));
    if(site!==-1)assert.ok(nearby(last,site===1?'vase':'counter'));
    if(device==='键盘')assert.ok(Math.abs(last.z-depth[site+1])<.062);
  }else assert.ok(last.z>=1.96&&!last.house&&!last.garden);
  if(site===1){
    assert.ok(samples.filter(a=>a[6]>0&&a[6]<1).length>=4);
    assert.equal(1-reveal(last),enter?0:1);assert.equal(1-reveal(orig),enter?1:0);
  }
  proof.routes.push({device,site:places[site+1],mode:orig.mode,from:enter?'大道':'内部',frames,maxStep:xy(step),samples});
  console.log(proof.routes.length,device,orig.mode+'D',places[site+1],enter?'进':'出',frames,xy(orig.z),'→',xy(last.z));
}
async function run(b,device,site,enter){
  const x=site*7,touch=device.startsWith('触控');await b.run('track()');
  if(device==='键盘'){
    const k=enter?'w':'s';await key(b,k);
    try{await b.until(enter?`read().z<${depth[site+1]+.059}`:'read().z>=2');}finally{await key(b,k,true);}
  }else if(enter)await ground(b,touch,x,goals[site+1]);
  else{
    // 默认透视下从柜台看不到大道远端，先点门内的地面再点路面，不用导航代替点地。
    if(site!==-1)await ground(b,touch,x,-.94);
    if(await b.run('read().mode===3'))await ground(b,touch,x,.29);
    await ground(b,touch,x,2);
  }
  await wait(85);const rows=await b.run('endTrack()');inspect(rows,site,device,enter);
}
async function doors(b){
  await plod(b,'[data-go="1"]');await plod(b,'.road');
  for(const [j,z] of [2,1.22,.54,-.19,-1.42,-2.82,-1.44,-.19,.54,1.22,2].entries()){
    if(j)await ground(b,false,7,z);
    const s=await b.run('read()');
    if(j===2||j===3||j===7||j===8){
      await b.click(`[data-mode="${5-s.mode}"]`);
      assert.deepEqual(await b.run('read()'),{...s,mode:5-s.mode});
    }
    const shot='door-'+String(j).padStart(2,'0');await b.snap(shot);
    proof.door.push({shot,x:xy(s.x),z:xy(s.z),mode:await b.run('read().mode'),alpha:xy(1-reveal(s)),swapped:s.mode!==await b.run('read().mode')});
  }
  // 正对屏风持续顶墙，不能进屋；回门廊后再次改点、停步、反向。
  await ground(b,false,5.69,1.71);await key(b,'w');await b.until('read().z<.66');await wait(330);await key(b,'w',true);
  const wall=await b.run('read()');assert.ok(wall.z>=.6&&wall.z<.66);assert.ok(!inside(wall));
  await visit(b,'[data-go="1"]');await b.until('read().z<.45');await visit(b,'.road');
  const stop=await b.run('read()');await wait(280);assert.deepEqual(await b.run('read()'),stop);
  await ground(b,false,7,1.64);proof.wall=[xy(wall.x),xy(wall.z)];proof.stop=[xy(stop.x),xy(stop.z)];
}
try{
  const desktop=await browser(url,1366,768,false);await observe(desktop);
  for(const [w,h,devices] of [[1366,768,['键盘','鼠标']],[390,844,['触控竖屏']],[844,390,['触控横屏']]]){
    const b=w===1366?desktop:await browser(url,w,h,true);if(b!==desktop)await observe(b);
    for(const mode of [2,3]){
      await b.click(`[data-mode="${mode}"]`);assert.equal(await b.run('read().mode'),mode);
      for(const site of [-1,0,1]){
        await plod(b,`[data-go="${site}"]`);await plod(b,'.road');
        for(const dev of devices){
          if(dev==='鼠标')await plod(b,'.road');
          for(const enter of [true,false])await run(b,dev,site,enter);
        }
      }
    }
    if(b===desktop)await doors(b);
  }
  assert.deepEqual(errors,[]);assert.equal(proof.routes.length,48);
  writeFileSync(new URL('inside.json',out),JSON.stringify(proof,null,1).replace(/\[\n +(-?\d[^\[\]]+?)\n +\]/g,a=>a.replace(/\s/g,''))+'\n');
  console.log('通过：48 条连续进出，遮挡恢复，门槛换视角，碰墙、停步及折返。');
}finally{await shutdown();}
