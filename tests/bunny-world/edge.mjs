// 在独立临时 Edge 配置中打开本地构建，软件 WebGL 与触控仿真。仅测试自己的临时家园。
import {spawn} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';

const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const out=new URL('./evidence/',import.meta.url);mkdirSync(out,{recursive:true});
const close=[],errors=[];
async function browser(url,width,height,mobile) {
  const profile=mkdtempSync(join(tmpdir(),'bunny-world-'));
  const child=spawn(edge,['--headless=new','--disable-background-networking','--no-first-run','--disable-sync','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-extensions',
    '--no-default-browser-check',`--user-data-dir=${profile}`,'--remote-debugging-port=0',url],{windowsHide:true,stdio:'ignore'});
  let cdp;close.push(()=>cdp?cdp('Browser.close'):child.kill());
  const file=join(profile,'DevToolsActivePort');
  for(let i=0;i<120&&!existsSync(file);i++) await wait(100);
  const port=readFileSync(file,'utf8').split('\n')[0].trim();let tab;
  for(let i=0;i<50&&!tab;i++) {
    const list=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    tab=list.find(o=>o.type==='page'&&o.url.startsWith('file:'));await wait(100);
  }
  const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((ok,fail)=>{ws.onopen=ok;ws.onerror=fail;});
  let id=0;const calls=new Map();ws.onmessage=e=>{
    const msg=JSON.parse(e.data);
    if(msg.method==='Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description);
    if(msg.id){calls.get(msg.id)(msg.result||msg.error);calls.delete(msg.id);}
  };
  cdp=(method,params={})=>new Promise(ok=>{calls.set(++id,ok);ws.send(JSON.stringify({method,params,id}));});
  const run=async expression=>{
    const r=await cdp('Runtime.evaluate',{expression,returnByValue:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result?.value;
  };
  const until=async exp=>{
    for(let i=0;i<80;i++){if(await run(exp))return;await wait(65);}
    throw Error('界面未到达目标：'+exp+' / '+await run('document.body.innerText.slice(0,300)'));
  };
  const click=async selector=>{
    const el=`document.querySelector(${JSON.stringify(selector)})`;await until(`!!${el}`);
    await run(`${el}.click()`);await wait(180);
  };
  const snap=async name=>{
    await run('scrollTo(0,0)');

    await wait(100);
    assert.ok(await run('document.documentElement.scrollWidth<=innerWidth'));
    const r=await cdp('Page.captureScreenshot',{format:'jpeg',quality:87});
    writeFileSync(new URL(name+'.jpg',out),Buffer.from(r.data,'base64'));console.log(name);
  };
  await cdp('Runtime.enable');await cdp('Emulation.setDeviceMetricsOverride',{width,height,mobile,deviceScaleFactor:1});
  if(mobile) await cdp('Emulation.setTouchEmulationEnabled',{enabled:true});
  await until('!!document.querySelector(".bw .ink")');
  const tap=async(selector,other=selector)=>{
    const point=async sel=>run(`(()=>{const el=document.querySelector('${sel}');el.scrollIntoView({block:'center'});const b=el.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()`);
    const a=await point(selector),b=await point(other);
    for(const [type,touchPoints] of [['touchStart',[a]],['touchMove',[b]],['touchEnd',[]]]){
      await cdp('Input.dispatchTouchEvent',{type,touchPoints});await wait(80);
    }
  };
  return {run,click,until,snap,cdp,tap};
}
const url=pathToFileURL(join(process.cwd(),'dist/play/兔兔对战/星际兔兔快递.html')).href+'#game/bunny-world';
const home=`JSON.parse(localStorage.getItem('starBunny.game.v1.bunny-world.home'))`;
try {
  const b=await browser(url,1430,930,false);
  await b.snap('01-plaza');await b.click('[data-go="-1"]');
  for(const [i,col] of [[1,2],[2,3],[5,0],[6,1],[7,2],[8,0],[9,3],[11,4],[12,0],[13,1]]) {
    await b.run(`document.querySelector('[data-color="${col}"]').click();document.querySelector('[data-bed="${i}"]').click()`);
  }
  await b.snap('02-beds');await b.click('.take');assert.equal(await b.run(home+'.carry'),1);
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
  await mobile.tap('[data-go="-1"]');await mobile.tap('[data-bed="5"]','[data-bed="9"]');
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
} finally {for(const fn of close)fn();await wait(500);}
