import {assemble} from './assemble.mjs';
import {browser,file,wait,assert,output} from './edge.mjs';
const root=assemble(true),Q='window.__flightQA',layer=`document.querySelector('.bunny-result-flight')`;
console.log('输出',output);
async function check(ai,w,h,touch){
 const b=await browser(w,h,touch),name=ai?'ai':'duel';
 try{
  await b.goto(file(root,+ai,ai?'':'#duel/8'));await b.until(`!!${Q}`);
  const start=ai?'#start':'#go',rematch=ai?'#continue':'#go';
  async function round(i,final){
   await b.until(`${Q}.state().mode==='fight'`,10500);
   if(final&&!touch){await b.key('KeyD',true);assert.equal(await b.run(`${Q}.key('KeyD')`),true)}
   await b.run(`${Q}.finish(${i})`);
   if(final&&!touch){await b.key('KeyD',false);assert.equal(await b.run(`${Q}.key('KeyD')`),false)}
   assert.equal(await b.run(`${Q}.state().mode`),final?'result':'break');
   assert.equal(await b.run(`!!${layer}`),final);
  }
  const rows=await b.run(`${Q}.record()`);
  await b.run(`${Q}.state().load.need=2`);await b.click(start);
  await round(0,false);await round(1,false);await round(ai?1:0,true);
  assert.equal(await b.run(`${Q}.record()`),rows+1);
  // 先确认弹层进入，再实按跳过。CDP 抓取桌面 JPEG 偶尔比整个演出还慢，不能等截图传回才按键。
  await b.until(`Number(${layer}?.style.opacity)===1`);await wait(780);
  const capture=b.shot(name+'-series');await wait(130);
  assert.equal(await b.run(`${layer}?.dataset.outcome`),ai?'lost':'won');
  const act=await b.point(rematch,.5,.5,false).catch(()=>null);assert.equal(act,null);
  if(touch)await b.tap({x:w*.5,y:h*.7});else{await b.key('Space',true);await b.key('Space',false)}
  await capture;await b.until(`!${layer}`);await wait(220);await b.run(`for(let i=0;i<6;i++)${Q}.refresh()`);
  assert.equal(await b.run(`${Q}.state().mode`),'result');assert.equal(await b.run(`${Q}.record()`),rows+1);
  assert.equal(await b.run(`!!${layer}`),false);await b.shot(name+'-results');
  await b.run(`${Q}.state().load.need=1`);await b.click(rematch);await round(ai?0:1,true);
  await wait(1270);await b.shot(name+'-rematch');await b.until(`!${layer}`);assert.equal(await b.run(`${Q}.record()`),rows+2);
  console.log(name,'2:1、局间、跳过、重绘、防穿透、再战、自然结束与履历通过');
 }catch(e){await b.shot(name+'-error').catch(()=>{});console.log(await b.run(`JSON.stringify([${Q}?.state().mode,${Q}?.state().wins,document.body.innerText.slice(-145)])`).catch(()=>''));throw e}
 finally{await b.close()}
}
async function team(){
 const b=await browser(844,390,true);try{
  await b.goto(file(root,0,'#party/0'));await b.until(`!!${Q}`);await b.click('#start');await b.until(`${Q}.state().phase==='play'`,9500);
  await b.run(`${Q}.end([0],'成功');${Q}.refresh()`);await b.until(`!!${layer}`);assert.equal(await b.run(`${layer}.dataset.outcome`),'won');
  await wait(1200);await b.shot('coop');await b.until(`!${layer}`);assert.ok(await b.run(`!document.querySelector('#results').hidden`));console.log('真实小队结算保留');
  for(const [mode,winners,draw,expected] of [[0,[],false,'lost'],[1,[2,3],false,'lost'],[1,[],true,''],[2,[0],false,'won'],[3,[],false,'']]){
   await b.run(`${Q}.goLobby();${Q}.state().mode=${mode};${Q}.start();${Q}.refresh()`);
   await b.until(`${Q}.state().phase==='play'`,9500);
   await b.run(`${Q}.state().draw=${draw};${Q}.end(${JSON.stringify(winners)},'测试');${Q}.refresh()`);
   assert.equal(await b.run(`${layer}?.dataset.outcome||''`),expected,`多人模式 ${mode}`);
   if(expected){await b.tap({x:400,y:202});await b.until(`!${layer}`)}
   assert.ok(await b.run(`!document.querySelector('#results').hidden`));
  }
  console.log('合作失败、轨道落败/平局、过载获胜和无胜负休闲 OK');
 }finally{await b.close()}
}
for(const [name,test] of Object.entries({duel:()=>check(false,844,390,true),ai:()=>check(true,1366,768,false),team}))if(!process.argv[2]||process.argv.includes(name))try{await test()}catch(e){console.error(name,e);process.exitCode=1}
