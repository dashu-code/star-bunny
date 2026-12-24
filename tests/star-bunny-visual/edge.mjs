// 从仓库根目录运行；仅访问构建/临时副本，不复用个人浏览器资料。
import {spawn} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const edge=process.env.EDGE_PATH||join(process.env['ProgramFiles(x86)']||'','Microsoft','Edge','Application','msedge.exe');
const before=!!process.env.VISUAL_BASE;
const home=resolve(process.env.VISUAL_BASE||'dist/play/兔兔对战');
const evidence=resolve(process.env.VISUAL_OUT||'tests/star-bunny-visual/evidence');
mkdirSync(evidence,{recursive:true});
const prefix=before?'before-':'after-';
async function launch(file,width,height,touch=false){
  const tmp=mkdtempSync(join(tmpdir(),'bunny-render-'));
  const url=pathToFileURL(resolve(home,file)).href;
  const child=spawn(edge,['--headless=new','--disable-background-networking','--disable-sync','--no-first-run',
    '--disable-extensions','--mute-audio','--user-data-dir='+tmp,'--remote-debugging-port=0',url],{windowsHide:true,stdio:'ignore'});
  const portFile=join(tmp,'DevToolsActivePort');
  try{
    for(let i=0;i<100&&!existsSync(portFile);i++)await wait(100);
    const port=readFileSync(portFile,'utf8').split('\n')[0].trim();
    let tab;
    for(let i=0;i<60&&!tab;i++){
      tab=(await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(t=>t.type==='page'&&t.url.startsWith('file:'));
      if(!tab)await wait(80);
    }
    const ws=new WebSocket(tab.webSocketDebuggerUrl),pending=new Map(),errors=[];
    await new Promise((ok,fail)=>{ws.onopen=ok;ws.onerror=fail});
    let seq=0;
    ws.onmessage=({data})=>{
      const m=JSON.parse(data);
      if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description);
      if(!m.id)return;
      const {ok,fail}=pending.get(m.id);pending.delete(m.id);m.error?fail(Error(m.error.message)):ok(m.result);
    };
    function cdp(method,params={}){return new Promise((ok,fail)=>{pending.set(++seq,{ok,fail});ws.send(JSON.stringify({id:seq,method,params}))})}
    async function run(expression){
      const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
      if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;
    }
    async function until(expr){for(let i=0;i<120;i++){if(await run(expr))return;await wait(65)}throw Error(expr+' / '+await run('document.body.innerText.slice(0,160)'))}
    const el=sel=>`document.querySelector(${JSON.stringify(sel)})`;
    async function touchEvent(type,points){await cdp('Input.dispatchTouchEvent',{type,touchPoints:points})}
    async function click(sel){
      await until(`!!${el(sel)}?.getClientRects().length`);
      const point=await run(`(()=>{const a=${el(sel)};a.scrollIntoView({block:'nearest'});const r=a.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return a.contains(document.elementFromPoint(x,y))?{x,y}:null})()`);
      assert.ok(point,'遮挡或溢出 '+sel);
      if(touch){await touchEvent('touchStart',[point]);await wait(40);await touchEvent('touchEnd',[])}
      else for(const type of ['mousePressed','mouseReleased'])await cdp('Input.dispatchMouseEvent',{type,...point,button:'left',clickCount:1});
      await wait(180);
    }
    async function shot(name){
      await wait(100);const r=await cdp('Page.captureScreenshot',{format:'jpeg',quality:85});
      writeFileSync(join(evidence,prefix+name+'.jpg'),Buffer.from(r.data,'base64'));
    }
    async function size(w,h){await cdp('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:touch,deviceScaleFactor:1});await wait(210)}
    async function key(code,down){const key=code.replace('Key','').toLowerCase();await cdp('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code,key,windowsVirtualKeyCode:key.toUpperCase().charCodeAt(0)})}
    await cdp('Runtime.enable');await size(width,height);if(touch)await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
    await until(`document.readyState==='complete'`);
    async function close(){await cdp('Browser.close');assert.deepEqual(errors,[])}
    return {run,until,cdp,shot,click,close,size,touchEvent,key};
  }catch(e){child.kill();throw e}
}
const screens=[[1366,768],[390,844],[844,390]];
export {before,home,launch,assert,wait,screens};
