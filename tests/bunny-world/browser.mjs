// 在独立临时 Edge 配置中打开本地构建，软件 WebGL 与触控仿真。仅测试自己的临时家园。
import {spawn} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';

const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const out=process.argv.includes('--evidence')?new URL('./evidence/',import.meta.url):pathToFileURL(mkdtempSync(join(tmpdir(),'planet-images-'))+'/');
mkdirSync(out,{recursive:true});console.log('截图目录：',out.href);
const close=[],errors=[];
async function browser(url,width,height,mobile,cold=false) {
  const profile=mkdtempSync(join(tmpdir(),'bunny-world-'));
  const child=spawn(edge,['--headless=new','--disable-background-networking','--no-first-run','--disable-sync',...(process.argv.includes('--native')?[]:process.argv.includes('--cpu')?['--disable-gpu','--enable-unsafe-swiftshader']:['--use-angle=swiftshader','--enable-unsafe-swiftshader']),'--disable-extensions',
    '--no-default-browser-check',`--user-data-dir=${profile}`,'--remote-debugging-port=0',cold?'about:blank':url],{windowsHide:true,stdio:'ignore'});
  let cdp;close.push(()=>cdp?cdp('Browser.close'):child.kill());
  const file=join(profile,'DevToolsActivePort');
  for(let i=0;i<120&&!existsSync(file);i++) await wait(100);
  const port=readFileSync(file,'utf8').split('\n')[0].trim();let tab;
  for(let i=0;i<50&&!tab;i++) {
    const list=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    tab=list.find(o=>o.type==='page'&&(cold?o.url==='about:blank':o.url.startsWith('file:')));await wait(100);
  }
  const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((ok,fail)=>{ws.onopen=ok;ws.onerror=fail;});
  const dialogs=[];let id=0,frame;const calls=new Map();ws.onmessage=e=>{
    const msg=JSON.parse(e.data);
    if(msg.method==='Page.screencastFrame'){
      void cdp('Page.screencastFrameAck',{sessionId:msg.params.sessionId});frame?.(msg.params);
    }
    if(msg.method==='Page.javascriptDialogOpening'){
      const accept=dialogs.shift();if(msg.params.type!=='confirm'||accept===undefined)errors.push('意外弹窗');
      void cdp('Page.handleJavaScriptDialog',{accept:accept===true});
    }
    if(msg.method==='Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description);
    if(msg.id){const p=calls.get(msg.id);calls.delete(msg.id);if(msg.error)p.reject(Error(msg.error.message));else p.resolve(msg.result);}
  };
  cdp=(method,params={})=>new Promise((resolve,reject)=>{calls.set(++id,{resolve,reject});ws.send(JSON.stringify({method,params,id}));});
  const run=async expression=>{
    const r=await cdp('Runtime.evaluate',{expression,returnByValue:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result?.value;
  };
  const until=async exp=>{
    for(let i=0;i<600;i++){if(await run(exp))return;await wait(65);}
    throw Error('界面未到达目标：'+exp+' / '+await run('document.body.innerText.slice(0,300)'));
  };
  const arrived=async()=>until('!document.querySelector(".bw [data-going]")');
  async function reveal(selector,touch){
    if(!['.clear','.undo','.reset'].includes(selector))return;
    if(await run(`!!document.querySelector('.more')?.getClientRects().length&&!document.querySelector('${selector}').getClientRects().length`))await (touch?tap:click)('.more');
  }
  const click=async selector=>{
    await reveal(selector,false);
    const el=`document.querySelector(${JSON.stringify(selector)})`;await until(`!!${el}`);
    await run(`${el}.click()`);if(selector.includes("data-go"))await arrived();await wait(180);
  };
  const snap=async name=>{
    await run('scrollTo(0,0)');

    await wait(100);
    assert.ok(await run('document.documentElement.scrollWidth<=innerWidth'));
    const r=await cdp('Page.captureScreenshot',{format:'jpeg',quality:87});
    writeFileSync(new URL(name+'.jpg',out),Buffer.from(r.data,'base64'));console.log(name);
  };
  await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Emulation.setDeviceMetricsOverride',{width,height,mobile,deviceScaleFactor:1});
  if(mobile) await cdp('Emulation.setTouchEmulationEnabled',{enabled:true});
  if(cold){
    // 可选诊断：等空白页完成尺寸调整，不可预载游戏、素材、着色器或输入。
    if(process.argv.includes('--blank-ready'))await cdp('Runtime.evaluate',{expression:'new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(1))))',awaitPromise:true});
    await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`window.coldFrames=[0];requestAnimationFrame(function first(){coldFrames.push(performance.now());if(coldFrames.length<120)requestAnimationFrame(first)})`});
    await cdp('Page.navigate',{url});
  }
  await until('!!document.querySelector(".bw .ink")');
  const tap=async(selector,other=selector)=>{
    await reveal(selector,true);
    const point=async sel=>run(`(()=>{const el=document.querySelector('${sel}');el.scrollIntoView({block:'center'});const b=el.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()`);
    const a=await point(selector),b=await point(other);
    for(const [type,touchPoints] of [['touchStart',[a]],['touchMove',[b]],['touchEnd',[]]]){
      await cdp('Input.dispatchTouchEvent',{type,touchPoints});await wait(80);
    }
    if(selector.includes('data-go'))await arrived();
  };
  return {run,click,until,snap,cdp,tap,arrived,dialogs,onFrame(fn){frame=fn;}};
}
const url=pathToFileURL(join(process.cwd(),'dist/play/兔兔对战/星际兔兔快递.html')).href+'#game/bunny-world';
const home=`JSON.parse(localStorage.getItem('starBunny.game.v1.bunny-world.home'))`;
export {browser,home,url,out,errors};
export async function shutdown(){for(const fn of close.splice(0))fn();await wait(500);}
