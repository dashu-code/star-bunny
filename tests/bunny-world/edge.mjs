import {browser,home,url,errors,shutdown} from './browser.mjs';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
try {
  const b=await browser(url,1366,768,false);
  await b.snap('01-plaza');await b.click('[data-go="-1"]');await b.click('.grid');
  for(const [i,col] of [[1,2],[2,3],[5,0],[6,1],[7,2],[8,0],[9,3],[11,4],[12,0],[13,1]]) {
    await b.run(`document.querySelector('[data-color="${col}"]').click();document.querySelector('[data-bed="${i}"]').click()`);
  }
  await b.click('.grid');await b.snap('02-beds');await b.click('.take');assert.equal(await b.run(home+'.carry'),1);
  await b.snap('03-bouquet');await b.click('[data-go="1"]');await b.click('.vase');
  assert.deepEqual(await b.run(home+'.vase'),[1]);await b.snap('04-home-2d');
  await b.click('[data-mode="3"]');await wait(850);await b.snap('05-home-3d');
  console.log(await b.run('document.querySelector(".help").textContent'),errors);
  assert.equal(await b.run(home+'.mode'),3);
  await b.click('[data-turn="1"]');await b.click('[data-zoom="1"]');await wait(320);
  const before=await b.run(home);await b.cdp('Page.navigate',{url:'about:blank'});await wait(250);await b.cdp('Page.navigate',{url});await wait(700);await b.until('document.querySelector(".save")?.textContent.includes("已恢复")');
  assert.deepEqual(await b.run(home),before);await b.snap('06-return');
  await b.click('[data-go="0"]');await b.snap('07-plaza-3d');
  await b.cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowLeft',code:'ArrowLeft'});
  await wait(620);await b.cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowLeft',code:'ArrowLeft'});await wait(400);
  assert.ok(await b.run(home+'.x<-.2'));
  await b.click('[data-go="-1"]');await b.click('[data-color="4"]');await b.click('[data-bed="4"]');
  assert.equal(await b.run(home+'.flowers[4]'),4);await b.click('.undo');assert.equal(await b.run(home+'.flowers[4]'),-1);
  await b.click('[data-mode="2"]');await b.click('[data-mode="3"]');assert.deepEqual(await b.run(home+'.vase'),[1]);
  await b.run(`document.querySelector('.space').getContext('webgl').getExtension('WEBGL_lose_context').loseContext()`);
  await b.until('document.querySelector(".space").hidden');await b.click('[data-color="1"]');
  assert.equal(await b.run(home+'.mode'),2);assert.deepEqual(await b.run(home+'.vase'),[1]);
  await b.run(`Storage.prototype.setItem=()=>{throw Error('仅测试写入失败')}`);await b.click('[data-color="3"]');
  assert.ok(await b.run('document.querySelector(".save").textContent.includes("保存失败")'));
  const mobile=await browser(url,390,844,true);
  await mobile.tap('[data-go="-1"]');await mobile.tap('.grid');await mobile.tap('[data-bed="5"]','[data-bed="9"]');
  assert.deepEqual(await mobile.run(home+'.flowers.slice(5,10)'),[0,0,0,0,0]);await mobile.snap('08-touch');
  await mobile.tap('.take');await mobile.tap('[data-go="1"]');await mobile.tap('.vase');
  assert.deepEqual(await mobile.run(home+'.vase'),[0]);await mobile.tap('[data-mode="3"]');await wait(500);
  await mobile.snap('09-touch-3d');await mobile.cdp('Emulation.setDeviceMetricsOverride',{width:844,height:390,mobile:true,deviceScaleFactor:1});
  await wait(300);await mobile.snap('10-wide');assert.deepEqual(errors,[]);
  const old=await mobile.run(home+'.yaw');
  for(const [type,touchPoints] of [['touchStart',[{x:310,y:190}]],['touchMove',[{x:427,y:190}]],['touchEnd',[]]]){
    await mobile.cdp('Input.dispatchTouchEvent',{type,touchPoints});await wait(90);
  }
  await wait(330);assert.notEqual(await mobile.run(home+'.yaw'),old);
  assert.deepEqual(await mobile.run(home+'.vase'),[0]);assert.deepEqual(errors,[]);
  console.log('OK：桌面和触控双版、原地操作、重进、掉上下文、写入失败');
} finally {await shutdown();}
