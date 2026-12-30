// 只连接临时回环服务，时钟可手动推进，不访问用户的浏览器存档。
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { runInNewContext, Script } from 'node:vm';
import { WebSocket } from 'ws';
import { start } from './server.mjs';

async function setup(t, options={}) {
  let clock=0;
  const server=await start({port:0,now:()=>clock,grace:300,...options});
  t.after(()=>server.close());
  const origin=server.origin;
  async function login(request, error) {
    const ws=new WebSocket(origin.replace('http:','ws:')+'/relay',{origin});
    const queue=[];
    ws.on('message', data=>{
      const text=data.toString();
      queue.push(text[0]==='@' ? JSON.parse(text.slice(1)) : text);
    });
    const next=async()=>{
      if (!queue.length) await once(ws,'message',{signal:AbortSignal.timeout(3500)});
      return queue.shift();
    };
    const expect=async value=>assert.deepEqual(await next(),value);
    const command=data=>ws.send('@'+JSON.stringify(data));
    const roster=async()=>{
      const data=await next();
      assert.equal(data.type,'roster');
      for (const p of data.players) if (p) assert.deepEqual(Object.keys(p).sort(),['id','name','online']);
      return data.players;
    };
    await once(ws,'open',{signal:AbortSignal.timeout(3500)});
    command({...request,protocol:2});
    if (error) return expect({type:'end',reason:error});
    const welcome=await next();
    assert.equal(welcome.type,'welcome');
    assert.match(welcome.code,/^[1-9]\d{5}$/);
    assert.equal(typeof welcome.token,'string');
    assert.ok(!('password' in welcome));
    let initial=await roster();
    if (welcome.game!=='home') {
      command({type:'play',revision:welcome.revision});
      if (welcome.game.startsWith('party/')) await expect('J'+welcome.seat);
    }
    return {...welcome,command,expect,send:text=>ws.send(text),drop:()=>ws.terminate(),
      limited:async()=>{
        const [code,reason]=await once(ws,'close',{signal:AbortSignal.timeout(3500)});
        assert.equal(code,1013); assert.equal(reason.toString(),'rate-limit');
        assert.deepEqual(queue,[],'限流不能向网页发送 end 或其他未预期消息');
      },
      roster:async()=>{if(!initial)return roster();const list=initial;initial=null;return list},
      resume:error=>login({type:'resume',code:welcome.code,token:welcome.token},error),
      join:(name,password,error)=>login({type:'join',code:welcome.code,name,password},error)};
  }
  return {origin,create:(game,password,error)=>login({type:'create',name:'队长',game,password},error),
    advance:ms=>{clock+=ms;server.sweep()}};
}

test('大厅和两种身份的游戏页面可加载，不提供本机存档接口',async t=>{
  const {origin}=await setup(t);
  const get=path=>fetch(origin+path);
  const lobby=await (await get('/')).text();
  assert.ok(lobby.includes('<title>好友联机 · 星际兔兔</title>'));
  for(const name of ['双人对抗','多人对抗','深空远征'])assert.ok(lobby.includes(name));
  assert.doesNotMatch(lobby,/星际兔兔快递|id="modes"|id="party"|id="duel"/);
  function verifyPage(html,response){
    const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
    new Script(script);
    assert.ok(html.indexOf('html:not(.mounted) body{visibility:hidden}')<html.indexOf('<body'));
    assert.match(html,/html:not\(\.mounted\) body\{visibility:hidden\}/);
    assert.ok(script.trimEnd().endsWith(`document.documentElement.classList.add('mounted');`));
    const hash=createHash('sha256').update(script.replaceAll('\r\n','\n')).digest('base64');
    assert.ok(response.headers.get('content-security-policy').includes(`script-src 'sha256-${hash}'`));
  }
  for(const id of ['hub','ai','classic']){
    const response=await get('/play/'+id);
    assert.equal(response.status,200);
    assert.match(response.headers.get('content-security-policy'),/script-src 'sha256-/);
    const html=await response.text();
    if(id==='hub')assert.match(html,/id="openRoom"/);
    else assert.match(html,/href="hub#solo"/);
    verifyPage(html,response);
  }
  assert.equal((await get('/play/room.cs')).status,404);
  assert.doesNotMatch(lobby,/\bid="join"/, '避免浏览器跳转 #join 时把焦点从房号框移走');
  new Script(await (await get('/room.js')).text());
  for (const role of ['guest','host']) {
    const response=await get('/play/'+role);
    assert.match(response.headers.get('content-security-policy'),/script-src 'sha256-/);
    const game=await response.text();
    assert.ok(game.includes(`role='${role}'`) && !game.includes('__ROOM_'));
    verifyPage(game,response);
  }
  assert.equal((await get('/records/party')).status,404);
});

test('四人派对：密码、满房、席位、催促、移除与新成员代际',async t=>{
  const {create}=await setup(t);
  const h=await create('party/0','临时测试');
  assert.equal(h.seat,0); assert.equal(h.locked,true);
  await h.roster(); await h.expect('M1,0,0,0');
  await h.join('队友','不匹配','password');
  const team=[h];
  for (let i=1;i<4;i++) {
    const guest=await h.join('领航员'+i,'临时测试');
    assert.equal(guest.seat,i);
    team.push(guest);
    for (const p of team) {
      const list=await p.roster();
      assert.equal(list[i].name,'领航员'+i);
      await p.expect('M'+[1,2,3,4].map((n,j)=>j<=i?n:0).join(','));
    }
  }
  await h.join('候补','临时测试','full');
  const ping='S{"ready":[false,true,false,false],"readyPing":true}';
  h.send(ping);
  for (const p of team.slice(1)) await p.expect(ping);
  team[2].command({type:'kick',id:2}); // 普通队员的管理请求不会改变席位
  team[2].send('I[0,0,"ready",4]');
  await h.expect('I2[0,0,"ready",4]');
  h.command({type:'kick',id:2});
  await team[1].expect({type:'end',reason:'kicked'});
  await team[1].resume('expired');
  await h.roster(); await h.expect('M1,0,3,4');
  const replacement=await h.join('候补','临时测试');
  assert.equal(replacement.seat,1);
  await h.roster(); await h.expect('M1,5,3,4');
  h.command({type:'kick',id:2}); // 延迟到达的旧操作不可移除新成员
  replacement.send('I[0,0,"skin",2]');
  await h.expect('I1[0,0,"skin",2]');
});

test('双人：跨房隔离、仅转发快照与意图、心跳、离开与解散',async t=>{
  const {create}=await setup(t);
  const a=await create('duel/0'), b=await create('duel/0');
  assert.notEqual(a.code,b.code);
  const a2=await a.join('薄荷'), b2=await b.join('蜜桃');
  for (const p of [a,b]) { await p.roster(); await p.expect('alone'); }
  for (const p of [a,a2,b,b2]) { await p.roster(); await p.expect('paired'); }
  await a.join('候补','','duelFull');
  a2.send('Btest'); a2.send('S{"ready":[]}'); a2.send('I[0,1,"ready0:2"]');
  await a.expect('I[0,1,"ready0:2"]');
  a.send('Rtest'); a.send('I[0,0,"pause"]'); a.send('S{"ready":[true,true]}');
  await a2.expect('S{"ready":[true,true]}');
  for (const p of [b,b2]) { p.send('?'); await p.expect('!'); }
  b2.command({type:'leave'}); await b2.expect({type:'end',reason:'left'});
  await b.roster(); await b.expect('alone');
  a.command({type:'leave'});
  await a2.expect({type:'end',reason:'closed'});
  await a.join('队友','','missing');
});

test('短时拥堵：房主积压 129 帧、队员积压 129 条操作都能继续，控制与心跳正常',async t=>{
  const {create,advance}=await setup(t);
  const h=await create('duel/8'); await h.roster(); await h.expect('alone');
  const g=await h.join('队员');
  for (const p of [h,g]) { await p.roster(); await p.expect('paired'); }
  advance(4000);
  for (const [from,to,frame] of [[h,g,'S{"ready":[],"mode":"fight"}'],[g,h,'I[0,1,"dash"]']]) {
    for (let i=0;i<129;i++) from.send(frame);
    from.send('?'); await from.expect('!');
    for (let i=0;i<129;i++) await to.expect(frame);
  }
  h.command({type:'select',game:'party/0',revision:1});
  for (const p of [h,g]) await p.expect({type:'change',game:'party/0',revision:2});
});

test('持续超限：容量 240，每 250 毫秒只补 30，重连不重置，原房主可继续',async t=>{
  const {create,advance}=await setup(t,{grace:30000});
  const h=await create('duel/8'); await h.roster(); await h.expect('alone');
  const fill=async(p,n)=>{
    for (let i=1;i<n;i++) p.send('S{"ready":[]}');
    p.send('?'); await p.expect('!');
  };
  advance(4000); await fill(h,240);
  advance(250); await fill(h,30);
  const limit=h.limited(); h.send('S{"ready":[]}'); await limit;
  advance(1000);
  const back=await h.resume(); await back.roster(); await back.expect('alone');
  assert.equal(back.code,h.code); assert.equal(back.seat,0); assert.equal(back.game,h.game);
  await fill(back,119); // 1 秒补 120，play 已用 1，不能通过换连接拿到 240。
  const again=back.limited(); back.send('S{"ready":[]}'); await again;
});

test('多人队员拥堵：仅断开该连接，保留代际，原位重连后操作正常转发',async t=>{
  const {create,advance}=await setup(t,{grace:30000});
  const h=await create('party/0'); await h.roster(); await h.expect('M1,0,0,0');
  const g=await h.join('队员');
  for (const p of [h,g]) { await p.roster(); await p.expect('M1,2,0,0'); }
  advance(4000);
  const limit=g.limited();
  for (let i=0;i<241;i++) g.send('I[0,1,""]');
  await limit;
  for (let i=0;i<240;i++) await h.expect('I1[0,1,""]');
  assert.equal((await h.roster())[1].online,false); await h.expect('M1,0,0,0');
  advance(1000);
  const back=await g.resume(); assert.equal(back.seat,1);
  for (const p of [h,back]) { assert.equal((await p.roster())[1].id,2); await p.expect('M1,2,0,0'); }
  back.send('I[0,0,"dash"]'); await h.expect('I1[0,0,"dash"]');
});

test('大厅控制消息没有突发加额，二进制仍然拒绝',async t=>{
  const {create}=await setup(t);
  const h=await create('home'); await h.roster();
  for (let i=0;i<120;i++) h.send('?');
  for (let i=0;i<120;i++) await h.expect('!');
  const limit=h.limited(); h.send('?'); await limit;
  const other=await create('home'); other.send(Buffer.from('?'));
  await other.expect({type:'end',reason:'invalid'});
});

test('断线保留、双方原位重连、超时换代及房主超时回收',async t=>{
  const {create,advance}=await setup(t,{maxRooms:1});
  const h=await create('party/0');
  await h.roster(); await h.expect('M1,0,0,0');
  const g=await h.join('队友');
  for (const p of [h,g]) { await p.roster(); await p.expect('M1,2,0,0'); }
  g.drop();
  assert.equal((await h.roster())[1].online,false); await h.expect('M1,0,0,0');
  advance(299);
  const g2=await g.resume();
  for (const p of [h,g2]) { await p.roster(); await p.expect('M1,2,0,0'); }
  h.drop(); await g2.roster(); await g2.expect('M0,2,0,0');
  await h.join('候补','','waiting');
  const h2=await h.resume();
  for (const p of [h2,g2]) { await p.roster(); await p.expect('M1,2,0,0'); }
  g2.drop(); await h2.roster(); await h2.expect('M1,0,0,0');
  advance(301); assert.equal((await h2.roster())[1],null);
  await g2.resume('expired');
  const g3=await h2.join('新队友');
  for (const p of [h2,g3]) { await p.roster(); await p.expect('M1,3,0,0'); }
  h2.drop(); await g3.roster(); await g3.expect('M0,3,0,0');
  await create('duel/0','','busy');
  advance(301); await g3.expect({type:'end',reason:'expired'});
  await h2.resume('expired');
  await create('duel/0');
});

test('好友房战绩、远征均使用独立浏览器键，不请求本机备份或恢复码',async()=>{
  const read=name=>readFileSync(new URL('../src/storage/'+name+'.js',import.meta.url),'utf8');
  const saves=new Map();
  const ctx={crypto,friendRoom:{},host:true,online:true,me:0,role:'host',view:'',dirty:false,
    location:{hostname:'127.0.0.1'},ws:{readyState:1},s:{mode:6},lastPort:()=>15,
    localStorage:{getItem:k=>saves.get(k),setItem:(k,v)=>saves.set(k,v)},$:()=>({open:false}),
    send:()=>assert.fail('unexpected send'),fetch:()=>assert.fail('unexpected fetch')};
  await runInNewContext(`(async()=>{
    ${read('party')}
    ${read('voyage')}
    register(''); await readVoyage(6); s.v=makeRun(6); checkpoint(); await vSlot().queue;
    if(vSlot().block || vDisk) throw Error('unexpected disk mode');
    s.mode=0; s.match='a'.repeat(24); s.p=[{id:1,i:0,score:1,skin:0}]; s.winners=[0]; saveResults();
  })()`,ctx);
  assert.deepEqual([...saves.keys()],['starBunny.expedition.1.friends.6','starBunny.party.friends.host']);
  for(const me of [0,1]) {
    const track=runInNewContext(`${read('career')}\ninitDisk();guestConnect();[diskMode,guestMode,bookKey].join('/')`,{...ctx,me,vectorGame:false});
    assert.equal(track,`false/false/starBunny.career.friends.${me}`);
  }
});

test('测试中心：批次可复核，公告与三个预填入口不带私人信息',async t=>{
  const {origin}=await setup(t);
  const response=await fetch(origin+'/');
  const html=await response.text();
  const build=html.match(/data-build="([a-f0-9]{12})"/)?.[1];
  assert.ok(build);
  assert.match(html,/data-version="\d+\.\d+\.\d+"/);
  assert.match(html,/<p id="testNews">[^<]{1,160}<\/p>/);
  assert.match(html,/href="https:\/\/github.com\/dashu-code\/star-bunny\/issues\/19"/);
  assert.equal(response.headers.get('referrer-policy'),'no-referrer');
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.match(response.headers.get('content-security-policy'),/connect-src 'self' ws:/);
  assert.doesNotMatch((await fetch(origin+'/play/hub')).headers.get('content-security-policy'),/connect-src/);
  assert.equal(await (await fetch(origin+'/?other=1')).text(),html);
  const {feedbackLink}=lobbyPage({getItem:()=>null},'private/?info=hidden#987654');
  for(const [kind,title] of [['testBug','问题'],['testIdea','想法'],['testBalance','平衡']]){
    const url=new URL(feedbackLink(kind,'v2.6.0 · abcdef12'));
    assert.equal(url.origin+url.pathname,'https://github.com/dashu-code/star-bunny/issues/new');
    assert.equal(url.searchParams.get('title'),'['+title+'] ');
    assert.match(url.searchParams.get('body'),/v2\.6\.0 · abcdef12/);
    assert.doesNotMatch(decodeURIComponent(url.href),/private|example|hidden|987654/);
    assert.match(html,new RegExp(`id="${kind}" target="_blank" rel="noopener noreferrer"`));
  }
});

test('测试中心：只检查原入口子路径，忽略同版、无效响应和网关错误，只展示纯文本',async()=>{
  let body='',ok=true;
  const fetch=async(url,options)=>{
    assert.equal(url.href,'https://friends.example/friends/test/');
    assert.equal(options.credentials,'omit');assert.equal(options.redirect,'error');assert.equal(options.cache,'no-store');
    return {ok,text:async()=>body};
  };
  const {nextBuild,document}=lobbyPage({getItem:()=>null},'friends/test/?private=1#join',fetch);
  document.documentElement={dataset:{build:'001122334455'}};
  const page=(id,text)=>`<html lang="zh-CN" data-build="${id}"><p id="testNews">${text}</p></html>`;
  for(body of ['',page('001122334455','原版'),page('invalid','错误')])assert.equal(await nextBuild(),undefined);
  body=page('aabbccddeeff','下一轮任务');ok=false;assert.equal(await nextBuild(),undefined);
  ok=true;assert.deepEqual({...await nextBuild()},{build:'aabbccddeeff',news:'下一轮任务'});
  body=page('aabbccddeeff','<b>不解析标签</b>');assert.doesNotMatch((await nextBuild()).news,/不解析标签|<b>/);
});

function lobbyPage(localStorage, suffix='', fetch, clock) {
  const nodes=new Map(), sockets=[], timers=new Set(), on={keydown:[],hashchange:[],fullscreenchange:[]};
  let clipboard='', url='';
  const doc={activeElement:null,addEventListener:(type,cb)=>{if(on[type]) on[type].push(cb)}};
  const element=id=>{
    if (!nodes.has(id)) nodes.set(id,{value:'',tagName:['code','nickname','password'].includes(id)?'INPUT':'DIV',isContentEditable:false,
      cloneNode(){return {...this}},replaceWith(next){nodes.set(id,next)},
      setAttribute(){},removeAttribute(){},replaceChildren(){},append(){},classList:{values:new Set(),add(k){this.values.add(k)},remove(k){this.values.delete(k)},contains(k){return this.values.has(k)},toggle(k,yes){if(yes)this.add(k);else this.remove(k)}},
      focus(){doc.activeElement=this},select(){}});
    return nodes.get(id);
  };
  doc.getElementById=element;
  doc.createElement=()=>({classList:{toggle(){}},append(){}});
  class Socket {
    constructor(address){ this.address=address.href; this.sent=[]; sockets.push(this); }
    open(){ this.readyState=1; this.onopen(); }
    send(text){ this.sent.push(text[0]==='@'?JSON.parse(text.slice(1)):text); }
    receive(data){ this.onmessage({data:'@'+JSON.stringify(data)}); }
    close(event){ this.readyState=3; this.onclose(event); }
  }
  const window={addEventListener:(type,cb)=>{if(on[type]) on[type].push(cb)}};
  const screen={orientation:{}};
  const checks=runInNewContext(readFileSync(new URL('room.js',import.meta.url),'utf8')+'\n;({feedbackLink,nextBuild})',{
    fetch,AbortSignal,
    screen,window,localStorage,WebSocket:Socket,location:new URL('https://friends.example/'+suffix),URL,performance,
    document:doc,history:{replaceState:(_,__,v)=>{url=v}},
    navigator:{clipboard:{writeText:text=>{clipboard=text}}},
    ...(clock ? {Date:{now:()=>clock.now}} : {}),
    setInterval(){},clearInterval(){},setTimeout:(fn,ms)=>{const entry={fn,ms};timers.add(entry);return entry},clearTimeout:id=>timers.delete(id)
  });
  const keydown=(key,init={})=>{
    const target=init.target || doc.activeElement || {tagName:'BODY',isContentEditable:false};
    const event={ctrlKey:false,metaKey:false,altKey:false,shiftKey:false,isComposing:false,preventDefault(){},...init,key,target};
    for (const cb of on.keydown) cb(event);
  };
  return {...checks,element,window,screen,fullscreenchange:()=>on.fullscreenchange.forEach(cb=>cb()),document:doc,sockets,timers,keydown,get clipboard(){return clipboard},get url(){return url}};
}

function enterWebRoom(page, welcome={type:'welcome',seat:0,game:'party/0',revision:1,code:'123456',token:'temporary'}) {
  const {element,sockets}=page;
  element('nickname').value='队长';
  element('entry').onsubmit({preventDefault(){}});
  const ws=sockets.at(-1);
  ws.open();
  ws.receive(welcome);
  return ws;
}

test('网页：先选或先进房都使用同一入口；同一房号切换时旧页面不再收发',()=>{
  for(const game of ['home','duel/8','party/4','party/8']){
    const {element,sockets,window}=lobbyPage({getItem:()=>null,setItem(){}},'friends/test/');
    assert.equal(element('game').src,'/friends/test/play/hub#home');
    assert.equal(sockets.length,0);
    window.friendHub.enter(false,game==='home'?null:{name:'测试',href:'#'+game});
    element('nickname').value='测试';element('entry').onsubmit({preventDefault(){}});
    const ws=sockets[0];ws.open();
    assert.deepEqual(ws.sent[0],{protocol:2,type:'create',game,name:'测试',password:''});
    ws.receive({type:'welcome',seat:0,game,revision:1,code:'123456',token:'temporary'});
    assert.equal(element('game').src,'/friends/test/play/'+(game==='home'?'hub':'host')+'#'+game);
    const old=window.friendRoom;
    if(old){old.onopen=()=>{};old.start();old.switchable(true);element('pick').onclick()}
    else window.friendHub.enter(false,{href:'#party/6'});
    assert.deepEqual(ws.sent.at(-1),{type:'select',game:old?'home':'party/6',revision:1});
    ws.receive({type:'change',game:old?'home':'party/6',revision:2});
    const count=ws.sent.length;
    if(old){old.send('S{}');old.close();old.start();assert.equal(old.readyState,3)}
    assert.equal(ws.sent.length,count);assert.equal(sockets.length,1);assert.equal(ws.readyState,1);
    assert.equal(element('game').src,'/friends/test/play/'+(old?'hub#home':'host#party/6'));
  }
});

test('双人横屏：全屏或方向锁不可用时可原位退出，系统退出和换游戏释放方向锁',async()=>{
  const page=lobbyPage({getItem:()=>null},'friends/test/');
  const ws=enterWebRoom(page,{type:'welcome',seat:0,game:'duel/8',revision:1,code:'123456',token:'temporary'});
  const {element,document,screen,window}=page, session=element('session'), frame=element('game');
  const display=window.friendRoom.duelDisplay;
  const events=[];
  display.onchange=()=>events.push(display.active);
  await display.toggle(); // 无 requestFullscreen 的浏览器
  assert.equal(display.active,true);
  await display.toggle();
  assert.deepEqual(events,[true,false]);
  assert.equal(element('game'),frame);
  session.requestFullscreen=async()=>{document.fullscreenElement=session;page.fullscreenchange()};
  document.exitFullscreen=async()=>{document.fullscreenElement=null;page.fullscreenchange()};
  const locks=[];
  screen.orientation.lock=async mode=>{locks.push(mode);throw Error('unsupported')};
  screen.orientation.unlock=()=>locks.push('unlock');
  await display.toggle();assert.equal(display.active,true);
  await document.exitFullscreen();assert.equal(display.active,false);
  assert.equal(element('game'),frame);assert.equal(page.sockets.length,1);
  assert.deepEqual(locks,['landscape','unlock']);
  await display.toggle();
  ws.receive({type:'change',game:'home',revision:2});
  assert.equal(display.active,false);assert.equal(document.fullscreenElement,null);
  assert.notEqual(element('game'),frame);assert.ok(!session.classList.contains('duelRoom'));
  assert.deepEqual(locks,['landscape','unlock','landscape','unlock']);
});

test('昵称跟随本局身份：第四席可进双人，断线保留，同席换人不冒领旧成绩',()=>{
  const {element,sockets,window}=lobbyPage({getItem:()=>null,setItem(){}});
  window.friendHub.enter(false);
  element('nickname').value='飞鱼';element('entry').onsubmit({preventDefault(){}});
  const ws=sockets[0];ws.open();
  ws.receive({type:'welcome',seat:0,game:'home',revision:1,code:'123456',token:'temporary'});
  const players=[{id:1,name:'飞鱼',online:true},null,null,{id:9,name:'兔&星🌟',online:true}];
  ws.receive({type:'roster',players});assert.equal(window.friendHub.nickname,'飞鱼');
  ws.receive({type:'change',revision:2,game:'duel/8'});
  const duel=window.friendRoom;
  assert.equal(duel.nickname(0),'飞鱼');assert.equal(duel.nickname(1),'兔&星🌟');
  let updated=0;duel.onroster=()=>updated++;
  players[3].online=false;ws.receive({type:'roster',players});
  assert.equal(duel.nickname(1),'兔&星🌟');assert.equal(updated,1);
  ws.receive({type:'change',revision:3,game:'party/2'});
  const party=window.friendRoom,rev=party.rosterVersion;
  assert.equal(duel.nickname(0),'');assert.equal(party.nickname(1),'');assert.equal(party.nickname(3,9),'兔&星🌟');
  players[3]={id:12,name:'新队友',online:true};ws.receive({type:'roster',players});
  assert.ok(party.rosterVersion>rev);assert.equal(party.nickname(3,9),'');assert.equal(party.nickname(3,12),'新队友');
  ws.receive({type:'end',reason:'closed'});assert.equal(party.nickname(3),'');
});

test('网页：建房与邀请加入共用上次成功的昵称，改名、失败、重连及禁用存储',()=>{
  const saved=new Map();
  const storage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};
  const welcome={type:'welcome',seat:0,game:'party/0',revision:1,code:'123456',token:'temporary'};
  function submit(page,name) {
    page.element('nickname').value=name;
    page.element('password').value='临时测试';
    page.element('entry').onsubmit({preventDefault(){}});
    const ws=page.sockets.at(-1); ws.open(); return ws;
  }
  const host=lobbyPage(storage);
  assert.equal(host.element('nickname').value,'');
  const first=submit(host,'  薄荷  ');
  assert.equal(saved.size,0);
  first.receive(welcome);
  assert.deepEqual([...saved.values()],['薄荷']);
  const invite=lobbyPage(storage,'#123456');
  assert.equal(invite.element('nickname').value,'薄荷');
  assert.equal(invite.element('password').value,'');
  submit(invite,'红茶').receive({type:'end',reason:'password'});
  assert.equal(lobbyPage(storage).element('nickname').value,'薄荷');
  const second=submit(invite,'红茶');
  assert.equal(second.sent[0].type,'join');
  second.receive({...welcome,seat:1});
  assert.equal(lobbyPage(storage).element('nickname').value,'红茶');
  assert.deepEqual([...saved.values()],['红茶']);
  const denied=()=>{throw Error('disabled')};
  const manual=lobbyPage({getItem:denied,setItem:denied});
  submit(manual,'临时昵称').receive(welcome);
  assert.equal(manual.element('session').hidden,false);
});

test('网页：HTTPS 使用 WSS、链接仅含房号、掉线后不重载对局且只重连一次',async()=>{
  const writes=[];
  const page=lobbyPage({getItem:()=>null,setItem:(_,v)=>writes.push(v)});
  const {window,element,sockets,timers}=page;
  element('nickname').value='队长'; element('password').value='临时测试';
  element('entry').onsubmit({preventDefault(){}});
  const first=sockets[0]; assert.equal(first.address,'wss://friends.example/relay');
  first.open(); assert.equal(first.sent[0].type,'create');
  const welcome={type:'welcome',seat:0,game:'party/0',revision:1,code:'123456',locked:true,token:'temporary'};
  first.receive(welcome);
  const game=window.friendRoom;
  let opened=0, closed=0;
  game.onopen=()=>opened++; game.onclose=()=>closed++; game.start();
  assert.equal(element('game').src,'/play/host#party/0');
  assert.equal(page.url,'/#123456');
  await element('copy').onclick();
  assert.equal(page.clipboard,'https://friends.example/#123456');
  assert.equal(element('password').value,'');
  first.close(); assert.equal(closed,1);
  const retry=[...timers].filter(t=>t.ms===1000);
  assert.equal(retry.length,1); retry[0].fn();
  const second=sockets[1]; second.open();
  assert.notEqual(game.readyState,1);
  assert.deepEqual(second.sent,[{protocol:2,type:'resume',code:'123456',token:'temporary'}]);
  second.receive(welcome);
  assert.deepEqual(writes,['队长']);
  assert.equal(game,window.friendRoom); assert.equal(game.readyState,1);
  assert.equal(opened,2); assert.deepEqual(second.sent.slice(1),[{type:'play',revision:1},'?']);
  second.receive({type:'end',reason:'closed'});
  assert.equal(window.friendRoom,null); assert.equal(element('roomBar').hidden,true);
  assert.equal(element('game').src,'/play/hub#home');assert.equal(element('notice').textContent,'房间已解散。');
});

test('网页：进房后限流断开显示拥堵提示，原位恢复并保留 30 秒席位且不改写原因',()=>{
  const clock={now:1_000_000};
  const page=lobbyPage({getItem:()=>null,setItem(){}},'',undefined,clock);
  const {element,sockets,timers,window}=page;
  const welcome={type:'welcome',seat:0,game:'party/0',revision:1,code:'123456',token:'temporary'};
  const first=enterWebRoom(page,welcome);
  const game=window.friendRoom;
  let opened=0, closed=0;
  game.onopen=()=>opened++;
  game.onclose=()=>closed++;
  game.start();
  const frame=element('game'), src=frame.src;
  first.close({code:1013,reason:'rate-limit：远端不需要展示的原始原因'});
  assert.equal(element('latency').textContent,'网络拥堵 · 正在重连…');
  assert.doesNotMatch(element('latency').textContent,/远端|rate-limit/);
  assert.equal(closed,1);
  const retry=[...timers].filter(t=>t.ms===1000);
  assert.equal(retry.length,1);
  timers.delete(retry[0]);
  clock.now+=1000;
  retry[0].fn();
  assert.equal(sockets.length,2);
  const second=sockets[1]; second.open();
  assert.deepEqual(second.sent,[{protocol:2,type:'resume',code:'123456',token:'temporary'}]);
  assert.equal(window.friendRoom,game);
  assert.equal(game.readyState,3);
  second.receive(welcome);
  assert.equal(element('latency').textContent,'同步中…');
  assert.equal(window.friendRoom,game);
  assert.equal(element('game'),frame);
  assert.equal(element('game').src,src);
  assert.equal(opened,2);
  assert.deepEqual(second.sent.slice(1),[{type:'play',revision:1},'?']);
  second.onmessage({data:'!'});
  assert.match(element('latency').textContent,/^\d+ ms$/);
  // 下一次限流断开仍沿用 30 秒保留；到期后不建立新连接，走原有过期提示。
  second.close({code:1013,reason:'rate-limit'});
  assert.equal(element('latency').textContent,'网络拥堵 · 正在重连…');
  const retry2=[...timers].filter(t=>t.ms===1000);
  assert.equal(retry2.length,1);
  timers.delete(retry2[0]);
  clock.now+=30001;
  retry2[0].fn();
  assert.equal(sockets.length,2);
  assert.equal(window.friendRoom,null);
  assert.equal(element('notice').textContent,'房间或原席位已失效，请重新建房或加入。');
});

test('网页：无事件参数的普通断线仍按原提示重连，明确终止原因绝不重连',()=>{
  const page=lobbyPage({getItem:()=>null,setItem(){}});
  const {element,timers,window}=page;
  const welcome={type:'welcome',seat:0,game:'party/0',revision:1,code:'123456',token:'temporary'};
  const first=enterWebRoom(page,welcome);
  const game=window.friendRoom;
  let closed=0;
  game.onclose=()=>closed++;
  first.close();
  assert.equal(element('latency').textContent,'掉线 · 正在重连…');
  assert.equal(closed,1);
  assert.equal([...timers].filter(t=>t.ms===1000).length,1);
  assert.equal(page.sockets.length,1);

  for (const [reason,text] of [
    ['left','你已退出房间。'],
    ['closed','房间已解散。'],
    ['kicked','房主已将你移出房间。'],
    ['replaced','连接已被替换。'],
    ['expired','房间或原席位已失效，请重新建房或加入。']
  ]) {
    const p=lobbyPage({getItem:()=>null,setItem(){}});
    const ws=enterWebRoom(p);
    const count=p.sockets.length;
    ws.receive({type:'end',reason});
    assert.equal(p.element('notice').textContent,text);
    assert.equal(p.window.friendRoom,null);
    assert.equal(p.element('roomBar').hidden,true);
    assert.equal([...p.timers].filter(t=>t.ms===1000).length,0);
    ws.close();
    assert.equal(p.sockets.length,count);
    assert.equal([...p.timers].filter(t=>t.ms===1000).length,0);
  }
});

test('网页：登录失败保留校验提示，进房后收到 invalid 不提示检查昵称密码',()=>{
  const login=lobbyPage({getItem:()=>null,setItem(){}},'#123456');
  login.element('nickname').value='队员';
  login.element('entry').onsubmit({preventDefault(){}});
  const rejected=login.sockets[0]; rejected.open();
  rejected.receive({type:'end',reason:'invalid'});
  assert.equal(login.element('message').textContent,'请检查昵称、房号和密码，再试一次。');
  assert.equal([...login.timers].filter(t=>t.ms===1000).length,0);

  const page=lobbyPage({getItem:()=>null,setItem(){}});
  const ws=enterWebRoom(page);
  ws.receive({type:'end',reason:'invalid'});
  assert.equal(page.element('notice').textContent,'对局数据异常，连接已结束。请重新建房或加入。');
  assert.doesNotMatch(page.element('notice').textContent,/昵称|密码/);
  assert.equal(page.window.friendRoom,null);
  assert.equal([...page.timers].filter(t=>t.ms===1000).length,0);
});

test('独立子路径：邀请保留入口，不夹带查询参数、密码或重连凭据',async()=>{
  const page=lobbyPage({getItem:()=>null,setItem(){}},'friends/test/?ignored=1#654321');
  const {element,sockets}=page;
  assert.equal(element('code').value,'654321');
  assert.equal(element('joinLink').href,'https://friends.example/friends/test/#join');
  element('nickname').value='队员';
  element('entry').onsubmit({preventDefault(){}});
  const ws=sockets[0];ws.open();
  assert.equal(ws.address,'wss://friends.example/friends/test/relay');
  assert.equal(ws.sent[0].type,'join');
  ws.receive({type:'welcome',seat:1,game:'duel/0',revision:1,code:'654321',token:'temporary'});
  assert.equal(element('game').src,'/friends/test/play/guest#duel/0');
  assert.equal(page.url,'/friends/test/#654321');
  await element('copy').onclick();
  assert.equal(page.clipboard,'https://friends.example/friends/test/#654321');
  ws.receive({type:'end',reason:'closed'});
  assert.equal(page.url,'/friends/test/');
  assert.equal(element('game').src,'/friends/test/play/hub#home');
  assert.equal(element('code').value,'');
});

test('网页：私有子路径 #join 直接进入加入模式，手填房号提交仍走子路径',()=>{
  const storage={getItem:k=>k==='starBunny.friends.nickname'?'薄荷':null,setItem(){}};
  const page=lobbyPage(storage,'friends/test/?ignored=1#join');
  const {element,document,sockets}=page;
  assert.equal(element('nickname').value,'薄荷');
  assert.equal(element('code').value,'');
  assert.equal(element('number').hidden,false);
  assert.equal(element('code').disabled,false);
  assert.equal(element('selection').hidden,true);
  assert.equal(document.activeElement,element('code'));
  assert.equal(element('joinLink').href,'https://friends.example/friends/test/#join');
  assert.equal(sockets.length,0);
  element('code').value='123456';
  element('entry').onsubmit({preventDefault(){}});
  const ws=sockets[0]; ws.open();
  assert.equal(ws.address,'wss://friends.example/friends/test/relay');
  assert.deepEqual(ws.sent[0],{protocol:2,type:'join',code:'123456',name:'薄荷',password:''});
});

test('网页：根地址显示游戏大厅，J/j 与 join 按钮进入加入模式并同步 #join，输入或对局中不触发',()=>{
  const page=lobbyPage({getItem:()=>null,setItem(){}});
  const {element,document,keydown}=page;
  const click=id=>{element(id).focus();element(id).onclick()};
  const joinMode=()=>{
    assert.equal(element('selection').hidden,true);
    assert.equal(element('number').hidden,false);
    assert.equal(element('code').disabled,false);
    assert.equal(page.url,'/#join');
  };
  assert.equal(element('game').src,'/play/hub#home');
  assert.equal(element('lobby').hidden,true);
  assert.equal(element('number').hidden,true);
  assert.equal(element('code').disabled,true);
  keydown('J'); joinMode();
  click('create');
  assert.equal(element('selection').hidden,false);
  assert.equal(element('number').hidden,true);
  assert.equal(element('code').disabled,true);
  assert.equal(page.url,'/');
  keydown('j'); joinMode();
  click('create');
  click('joinTab'); joinMode();
  click('create');
  assert.equal(page.url,'/');
  element('nickname').focus(); keydown('j');
  document.activeElement={tagName:'DIV',isContentEditable:true}; keydown('j');
  document.activeElement=null;
  for (const init of [{ctrlKey:true},{metaKey:true},{altKey:true},{shiftKey:true},{repeat:true},{isComposing:true},{keyCode:229}]) keydown('j',init);
  assert.equal(element('selection').hidden,false);
  assert.equal(element('number').hidden,true);
  assert.equal(element('code').disabled,true);
  assert.equal(page.url,'/');
  element('nickname').value='队长'; element('password').value='临时测试';
  element('entry').onsubmit({preventDefault(){}});
  const ws=page.sockets[0]; ws.open();
  ws.receive({type:'welcome',seat:0,game:'party/0',revision:1,code:'123456',locked:true,token:'temporary'});
  assert.equal(element('session').hidden,false);
  document.activeElement=null; keydown('j');
  assert.equal(page.url,'/#123456');
  assert.equal(element('lobby').hidden,true);
  assert.equal(element('selection').hidden,false);
  assert.equal(element('code').disabled,true);
});

test('同号换游戏：大厅保活、房主权限、旧轮次隔离、稀疏席位与重连跟随',async t=>{
  const {create,advance}=await setup(t);
  await create('game/free-garden','','invalid');
  await create('party/99','','invalid');
  const h=await create('home','p');await h.roster();
  const a=await h.join('队员一','p');await h.roster();await a.roster();
  const b=await h.join('队员二','p');
  for(const p of [h,a,b]){
    assert.equal((await p.roster())[2].online,true);
    p.send('?');await p.expect('!');
  }
  advance(13000);
  a.command({type:'select',game:'party/3',revision:1});a.send('?');await a.expect('!');
  h.command({type:'select',game:'party/09',revision:1});
  h.command({type:'select',game:'duel/8',revision:1});
  await h.expect({type:'notice',reason:'tooMany'});
  a.drop();await h.roster();await b.roster();
  h.command({type:'select',game:'duel/8',revision:1});
  await h.expect({type:'notice',reason:'tooMany'});
  advance(301);await h.roster();await b.roster();
  const change=async(game,revision,team)=>{
    h.command({type:'select',game,revision:revision-1});
    for(const p of team)await p.expect({type:'change',game,revision});
  };
  await change('duel/8',2,[h,b]);
  await h.join('候补','p','duelFull');
  h.command({type:'play',revision:2});b.command({type:'play',revision:2});
  for(const p of [h,b])await p.expect('paired');
  b.send('I[0,0,"ready8:1"]');await h.expect('I[0,0,"ready8:1"]');
  await change('home',3,[h,b]);
  h.command({type:'select',game:'party/5',revision:2});
  await change('party/8',4,[h,b]);
  h.command({type:'play',revision:4});await h.expect('J0');
  b.command({type:'play',revision:2});b.send('I[0,0,"ready8:1"]');b.send('?');await b.expect('!');
  h.send('?');await h.expect('!');
  b.command({type:'play',revision:4});await b.expect('J2');
  for(const p of [h,b])await p.expect('M1,0,3,0');
  b.drop();await h.roster();await h.expect('M1,0,0,0');
  await change('party/4',5,[h]);
  h.command({type:'play',revision:5});await h.expect('J0');await h.expect('M1,0,0,0');
  const re=await b.resume();assert.equal(re.seat,2);assert.equal(re.code,h.code);
  assert.equal(re.game,'party/4');assert.equal(re.revision,5);
  for(const p of [h,re]){await p.roster();await p.expect('M1,0,3,0')}
  re.send('I[0,0,"ready",4]');await h.expect('I2[0,0,"ready",4]');
  await h.join('替补','错','password');
  assert.equal((await h.join('替补','p')).seat,1);
});
