// 只向 browser.mjs 新建的临时 Edge 配置写合成数据，不读取玩家文件。
import {browser,url,home,errors,shutdown} from './browser.mjs';
import {blank} from './boundaries.mjs';
import {observe,input,press} from './inputs.mjs';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
const slot=`'starBunny.game.v1.bunny-world.home'`;
try{
 const b=await browser(url,844,390,true);
 const load=async(raw,status)=>{
   await b.run(`localStorage.setItem(${slot},${JSON.stringify(raw)});window.previousPage=true`);
   await b.cdp('Page.reload');await b.until(`!window.previousPage&&document.querySelector('.bw .save')?.textContent.includes('${status}')`);
   await observe(b);
 };
 for(const raw of ['{"version":1,','null',JSON.stringify({...blank(),version:2}),JSON.stringify({...blank(),tide:{...blank().tide,signal:[1,1]}})]){
   await load(raw,'本次不覆盖');await b.tap('[data-go="-1"]');await b.tap('[data-color="2"]');
   assert.equal(await b.run('read().shade'),2);assert.equal(await b.run(`localStorage.getItem(${slot})`),raw);
 }
 const old=blank();delete old.tide;old.album=[2,5];old.post=[3];old.exhibit=1;old.flowers[8]=2;old.meadow=[[-6,-1.9,2]];
 old.x=-7;old.z=-1.55;old.furn[2]=[5.32,-2.01,1];old.vase=[1];
 await load(JSON.stringify(old),'已恢复');assert.deepEqual(await b.run('read()'),{...old,tide:blank().tide});
 await b.tap('.atlas');await press(b,'f');await press(b,'g');await wait(150);
 assert.ok(await b.run(`document.querySelector('.atlas').getAttribute('aria-pressed')==='true'&&document.querySelector('.garden').hidden`));
 await input(b,true,[{x:97,y:142}]);assert.ok(await b.run(`document.querySelector('.atlas').getAttribute('aria-pressed')==='true'`));
 await b.run('track()');await input(b,true,[{x:327,y:218}]);await b.arrived();
 const state=await b.run('read()'),frames=await b.run('endTrack()');assert.ok(frames.length>10);
 assert.ok(Math.hypot(state.x+7.85,state.z-8.36)<.01,JSON.stringify(state));
 assert.deepEqual(state,{...old,x:state.x,z:state.z,face:state.face,tide:blank().tide});
 await b.tap('[data-act="bloom"]');assert.equal(await b.run(home+'.carry'),1);
 await b.tap('.undo');assert.deepEqual(await b.run(home),state);
 assert.deepEqual(errors,[]);console.log('OK 4 个异常档不被覆盖，旧 v1 花、家具、位置与邮片保留，横屏岛图触摸行走、撤销通过');
}finally{await shutdown();}
