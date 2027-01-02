// 空配置、无探针，从真实链接进入。只发送按键、指尖或鼠标；确认框只接受本轮临时游戏的退出。
import {instruments} from './source.mjs';import {assemble} from './assemble.mjs';
import {writeFileSync} from 'node:fs';import {join} from 'node:path';
const {assert,browser,output,film,room,file,wait}=await instruments(),[_,__,dir,part='both']=process.argv;
const play=dir||await assemble(),home=`document.querySelectorAll('.home [data-plate] img').length===5&&[...document.querySelectorAll('.home img')].every(i=>i.naturalWidth)`;
const visible=sel=>`!!document.querySelector(${JSON.stringify(sel)})?.getClientRects().length`;
const log=(name,data)=>{console.log(name,data);writeFileSync(join(output,name+'.json'),JSON.stringify(data,null,1)+'\n')};
async function excursion(){
 const a=await browser(844,390);let page='home';
 const click=async sel=>{page=sel;await a.click(sel)},show=async name=>{await wait(440);await a.shot(name);console.log(name)};
 try{
  await a.goto(file(play,0,'#home'));await a.until(home);const stop=await film(a,join(output,'roundtrip.webm'));
  await wait(820);await click('.home .solo');await show('solo-index');await click('#openArcade');await show('library');
  await click('.arcLibrary button:nth-child(2)');await show('wires');await click('#arcBoard button');
  assert.match(await a.run(`document.querySelector('#arcMoves').textContent`),/1/);await click('#arcHint');await wait(590);await click('#arcBack');await click('#arcClose');
  await a.until(`location.hash==='#solo'`);await click('#sections a');await a.until(home);await wait(720);
  await click('.home .squad');await show('squad-index');await click('a.mode[href="#party/0"]');await a.until(visible('#start:enabled'));await show('ark-lobby');
  await click('#start');await a.until(visible('#arena:not([hidden])'));await wait(3680);await a.key('KeyA',true);await wait(755);await a.key('KeyA',false);await click('#dash');await show('ark-deck');
  await a.click('#pause',720);await a.until(visible('#abandon'));await wait(260);
  const anchor=await a.point('#abandon');const action=a.tap(anchor);
  await wait(240);await a.cdp('Page.handleJavaScriptDialog',{accept:true});await action;
  await a.until(visible('#back'));await click('#back');await a.until(home);await wait(660);
  await click('.home .relax');await a.until(visible('[data-go]'),14000);await show('street');
  await click('[data-go="-1"]');await a.until(`document.querySelector('.road').textContent==='大道'`,15000);await wait(850);await show('garden');
  await click('[data-mode="3"]');await show('garden-3d');await click('.road');await a.until(`document.querySelector('.road').textContent==='大道'`,15000);await wait(900);
  await click('main>header>a');await a.until(home);await show('return-local');log('local-tour',await stop());
 }catch(e){console.log(page,await a.run('document.body.innerText.slice(-312)').catch(()=>''));await a.shot('local-fail').catch(()=>{});throw e}finally{await a.close()}
}
async function match(){
 const link=await room(play),team=[],both=fn=>Promise.all(team.map(fn)),grab=name=>both((c,i)=>c.shot(name+'-'+i));
 try{
  const a=await browser(844,390);team.push(a);const b=await browser(1366,768,false);team.push(b);
  await a.goto(link.host+'#home');await a.until(home);const stop=await film(a,join(output,'home-match.webm'));
  await wait(760);await a.click('.home .versus');await wait(580);await a.click('a[href="#duel/6"]');await a.until(visible('#modeLaunch'));
  await a.click('#modeLaunch');await wait(550);await a.click('#seriesList button:first-child');await wait(340);await a.click('#loadDone');
  await b.goto(link.guest+'#duel');await b.until(visible('#go:enabled'));await wait(780);await b.click('#go');await a.until(visible('#go:enabled'));await wait(260);await a.click('#go');
  const stick='[data-bp="stick"]',shot='[data-bp="dash"]';await a.until(visible(stick),12000);await wait(3350);
  const start=Date.now(),center=await a.point(stick,.5,.5,false),aim=await a.point(stick,.89,.5,false);let hands=0,first=false;
  await a.fingers('Start',{...center,id:0});
  for(let i=0;Date.now()-start<59000;i++){
   if(await a.run(visible('.bunny-result-flight')))break;
   if(!await a.run(visible(stick))){await wait(100);continue}
   const pt={...aim,id:0,y:aim.y+Math.sin(i/9)*9};await a.fingers('Move',pt);
   if(i%8===0){
    const fire={...await a.point(shot,.5,.5,false),id:1};await a.fingers('Start',pt,fire);await wait(54);await a.fingers('End',fire);hands++;
    await b.key('KeyA',true);await b.key('Space',true);await b.key('Space',false);
   }else if(i%8===4)await b.key('KeyA',false);
   if(!first&&i>=8){await grab('pitch');first=true;console.log('球场双席')}
   await wait(123);
  }
  await a.fingers('End');await b.key('KeyA',false);const results=await both(c=>c.run(`document.querySelector('.bunny-result-flight')?.dataset.outcome`));
  assert(hands&&first);assert.deepEqual([...results].sort(),['lost','won']);await both(c=>c.until(`!document.querySelector('.bunny-result-flight')&&${visible('#hubBack')}`,5500));
  await wait(380);await grab('board');await b.click('#hubBack');await b.until(visible('#games.guest'));await a.click('#hubBack');await a.until(home);await wait(930);
  log('match-tour',{results,hands,...await stop()});
 }catch(e){await both((c,i)=>c.shot('room-fail-'+i).catch(()=>{}));throw e}finally{link.close();await both(c=>c.close())}
}
console.log(play,output);if(part!=='match')await excursion();if(part!=='local')await match();
