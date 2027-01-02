// Node 24 原生 CDP；每个端口用空白临时浏览器配置，不接入个人 Edge 或正式存档。
import {spawn} from 'node:child_process';
import {appendFileSync} from 'node:fs';
import {copyFileSync,cpSync,existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {setTimeout as wait} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {root} from './assemble.mjs';
export {assert,wait};
export const output=resolve(process.env.VISUAL_OUT||mkdtempSync(join(tmpdir(),'Bunny-Touch-Shots-')));
mkdirSync(output,{recursive:true});
export const preview=dir=>join(dir,'dist/play/兔兔对战');
const pages=['星际兔兔快递.html','极夜疾驰-AI对战.html','经典单人.html'];
export const file=(dir,i=0,hash='')=>pathToFileURL(join(preview(dir),pages[i])).href+hash;
export async function room(dir){
 const work=mkdtempSync(join(tmpdir(),'Bunny-Touch-Room-'));
 for(const name of [...pages,'room.cs'])copyFileSync(join(preview(dir),name),join(work,name));
 const child=spawn('powershell.exe',['-NoProfile','-NoLogo','-NonInteractive','-Command',
  "$ErrorActionPreference='Stop';Add-Type -TypeDefinition ([IO.File]::ReadAllText('room.cs'));[BunnyRoom]::Run($true)"],
  {cwd:work,windowsHide:true,stdio:['ignore','ignore','inherit']});
 const url=join(work,'test-url.txt');
 for(let i=0;i<180&&child.exitCode===null;i++){
  if(existsSync(url)){
   const host=readFileSync(url,'utf8');
   if(/^http:\/\/127\.0\.0\.1:\d+\/[a-f0-9]+\/host\/$/.test(host))return {host,guest:new URL('../',host).href,close:()=>child.kill()};
  }
  await wait(90);
 }
 child.kill();throw Error('回环房间未启动');
}
// 每条请求有持有事件循环的期限。回复、断连、发送异常和超时走同一清理出口。
export function channel(ws,timeout=15000){
 const pending=new Map();let seq=0,broken;
 function settle(id,error,value){
  const job=pending.get(id);if(!job)return;
  clearTimeout(job.timer);pending.delete(id);if(error)job.no(error);else job.ok(value);
 }
 function fail(event){
  broken??=Error('CDP '+event.type+' '+(event.code??''));
  for(const [id,job] of pending){
   // Browser.close 有时先收到 websocket close，只有随后进程确实正常退出才算成功。
   if(event.type==='close'&&job.method==='Browser.close')settle(id,null,'socket-first');
   else settle(id,broken);
  }
 }
 ws.onclose=ws.onerror=fail;
 const receive=m=>settle(m.id,m.error?Error(m.error.message):null,m.result);
 const cdp=(method,params={})=>new Promise((ok,no)=>{
  if(broken)return no(broken);
  const id=++seq,timer=setTimeout(()=>settle(id,Error('CDP timeout '+method)),timeout);
  pending.set(id,{method,timer,ok,no});
  try{ws.send(JSON.stringify({id,method,params}))}catch(e){settle(id,e)}
 });
 return {cdp,receive};
}
export async function exited(child,ms=8000){
 if(child.exitCode===null&&child.signalCode===null)await new Promise((ok,no)=>{
  const finish=()=>{clearTimeout(timer);ok()};
  const timer=setTimeout(()=>{child.off('exit',finish);no(Error('等待浏览器退出超时'))},ms);
  child.once('exit',finish);
 });
 assert.equal(child.signalCode,null,'浏览器收到退出信号');assert.equal(child.exitCode,0,'浏览器异常退出');
}
export async function browser(w=800,h=358,touch=true){
 const bin=process.env.EDGE_PATH||join(process.env['ProgramFiles(x86)'],'Microsoft/Edge/Application/msedge.exe');
 assert(existsSync(bin),'请设置 EDGE_PATH');
 const profile=mkdtempSync(join(tmpdir(),'Bunny-Mobile-Edge-'));
 const child=spawn(bin,['--headless=new','--no-first-run','--disable-extensions','--disable-sync','--disable-background-networking',
  '--mute-audio','--user-data-dir='+profile,'--remote-debugging-port=0','about:blank'],{windowsHide:true,stdio:'ignore'});
 const portFile=join(profile,'DevToolsActivePort');
 try{
  for(let i=0;i<150&&!existsSync(portFile);i++)await wait(80);
  const port=readFileSync(portFile,'utf8').split('\n')[0].trim();
  const [tab]=(await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).filter(t=>t.type==='page'&&t.url==='about:blank');
  const ws=new WebSocket(tab.webSocketDebuggerUrl),errors=[];
  await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=no});
  const {cdp,receive}=channel(ws);let received,receiveFrame;
  ws.onmessage=({data})=>{
   const m=JSON.parse(data);if(m.method==='Page.screencastFrame'){void cdp('Page.screencastFrameAck',{sessionId:m.params.sessionId}).catch(e=>errors.push(e.message));receiveFrame?.(m.params)}
   if(m.method==='Network.webSocketFrameReceived')received?.(m.params.response.payloadData);
   if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
   receive(m);
  };
  async function run(expression){
   if(errors.length)throw Error(errors.join('\n'));
   const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
   if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;
  }
  async function until(expr,ms=6000){
   const end=Date.now()+ms;
   while(Date.now()<end){if(await run(expr))return;await wait(45)}
   throw Error('超时：'+expr);
  }
  async function goto(url){
   await cdp('Page.navigate',{url:'about:blank'});await until(`location.href==='about:blank'`);
   await cdp('Page.navigate',{url});await cdp('Page.bringToFront');await wait(95);
   await until(`location.href!=='about:blank'&&document.readyState==='complete'`);await wait(100);
  }
  async function size(width,height){await cdp('Emulation.setDeviceMetricsOverride',{width,height,mobile:touch,deviceScaleFactor:1});await wait(175)}
  const el=sel=>`document.querySelector(${JSON.stringify(sel)})`;
  async function point(sel,dx=.5,dy=.5,scroll=true){
   await until(`!!${el(sel)}?.getClientRects().length`);
   if(scroll){await run(`${el(sel)}.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})`);await wait(54)}
   const r=await run(`(()=>{const a=${el(sel)},r=a.getBoundingClientRect(),x=r.x+r.width*${dx},y=r.y+r.height*${dy},b=document.elementFromPoint(x,y);return {x,y,w:r.width,h:r.height,ok:a.contains(b),hit:b?.id||b?.tagName}})()`);
   assert(r.ok,sel+' 遮挡/溢出 '+JSON.stringify(r));return {x:r.x,y:r.y};
  }
  const fingers=(type,...points)=>cdp('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:points});
  async function tap({x,y},hold=38){
   if(touch){await fingers('Start',{x,y});await wait(hold);await fingers('End')}
   else for(const type of ['mousePressed','mouseReleased'])await cdp('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});
   await wait(100);
  }
  async function click(sel,hold){await tap(await point(sel),hold)}
  async function shot(name){
   await wait(90);const r=await cdp('Page.captureScreenshot',{format:'jpeg',quality:91});
   writeFileSync(join(output,name+'.jpg'),Buffer.from(r.data,'base64'));
  }
  async function key(code,down){const key=code.replace('Key','').toLowerCase();await cdp('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code,key,windowsVirtualKeyCode:key.toUpperCase().charCodeAt(0)})}
  async function close(){
   const start=performance.now(),record={w,h,touch};
   try{
    const result=await cdp('Browser.close');record.order=result==='socket-first'?result:'reply-first';
    await exited(child);assert.deepEqual(errors,[]);
   }finally{
    if(child.exitCode===null&&child.signalCode===null)child.kill();
    record.code=child.exitCode;record.signal=child.signalCode;record.ms=Math.round(performance.now()-start);
    if(process.env.BUNNY_CLOSE_LOG==='1')appendFileSync(join(output,'close.jsonl'),JSON.stringify(record)+'\n');
    // 只清理 mkdtemp 本次创建的专用目录，不用工作树或外部输入拼目标。
    if(resolve(profile).startsWith(resolve(tmpdir(),'Bunny-Mobile-Edge-')))try{rmSync(profile,{recursive:true,force:true,maxRetries:2})}catch(e){console.warn('临时配置清理未完成',e.code)}
   }
  }
  await cdp('Page.enable');await cdp('Runtime.enable');await size(w,h);if(touch)await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  async function watch(fn){received=fn;await cdp('Network.enable')}
  return {run,until,cdp,watch,onFrame(fn){receiveFrame=fn},goto,size,point,fingers,tap,click,shot,key,close};
 }catch(e){child.kill();throw e}
}
