// 只连接临时回环服务，时钟可手动推进，不访问用户的浏览器存档。
import assert from 'node:assert/strict';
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
    command(request);
    if (error) return expect({type:'end',reason:error});
    const welcome=await next();
    assert.equal(welcome.type,'welcome');
    assert.match(welcome.code,/^[1-9]\d{5}$/);
    assert.equal(typeof welcome.token,'string');
    assert.ok(!('password' in welcome));
    command({type:'play'});
    if (welcome.mode==='party') await expect('J'+welcome.seat);
    return {...welcome,command,roster,expect,send:text=>ws.send(text),drop:()=>ws.terminate(),
      resume:error=>login({type:'resume',code:welcome.code,token:welcome.token},error),
      join:(name,password,error)=>login({type:'join',code:welcome.code,name,password},error)};
  }
  return {origin,create:(mode,password,error)=>login({type:'create',name:'队长',mode,password},error),
    advance:ms=>{clock+=ms;server.sweep()}};
}

test('大厅和两种身份的游戏页面可加载，不提供本机存档接口',async t=>{
  const {origin}=await setup(t);
  const get=path=>fetch(origin+path);
  const lobby=await (await get('/')).text();
  assert.ok(lobby.includes('<title>好友联机 · 星际兔兔</title>'));
  for(const name of ['双人对抗','多人对抗','深空远征'])assert.ok(lobby.includes(name));
  assert.doesNotMatch(lobby,/星际兔兔快递/);
  assert.doesNotMatch(lobby,/\bid="join"/, '避免浏览器跳转 #join 时把焦点从房号框移走');
  new Script(await (await get('/room.js')).text());
  for (const role of ['guest','host']) {
    const response=await get('/play/'+role);
    assert.match(response.headers.get('content-security-policy'),/script-src 'sha256-/);
    const game=await response.text();
    assert.ok(game.includes(`role='${role}'`) && !game.includes('__ROOM_'));
    new Script(game.match(/<script>([\s\S]*?)<\/script>/)[1]);
  }
  assert.equal((await get('/records/party')).status,404);
});

test('四人派对：密码、满房、席位、催促、移除与新成员代际',async t=>{
  const {create}=await setup(t);
  const h=await create('party','临时测试');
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
  const a=await create('duel'), b=await create('duel');
  assert.notEqual(a.code,b.code);
  const a2=await a.join('薄荷'), b2=await b.join('蜜桃');
  for (const p of [a,b]) { await p.roster(); await p.expect('alone'); }
  for (const p of [a,a2,b,b2]) { await p.roster(); await p.expect('paired'); }
  await a.join('候补','','full');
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

test('断线保留、双方原位重连、超时换代及房主超时回收',async t=>{
  const {create,advance}=await setup(t,{maxRooms:1});
  const h=await create('party');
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
  await create('duel','','busy');
  advance(301); await g3.expect({type:'end',reason:'expired'});
  await h2.resume('expired');
  await create('duel');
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

function lobbyPage(localStorage, suffix='') {
  const nodes=new Map(), sockets=[], timers=new Set(), on={keydown:[],hashchange:[]};
  let clipboard='', url='';
  const doc={activeElement:null,addEventListener:(type,cb)=>{if(on[type]) on[type].push(cb)}};
  const element=id=>{
    if (!nodes.has(id)) nodes.set(id,{value:'',tagName:['code','nickname','password'].includes(id)?'INPUT':'DIV',isContentEditable:false,
      setAttribute(){},removeAttribute(){},replaceChildren(){},append(){},classList:{toggle(){}},
      focus(){doc.activeElement=this},select(){}});
    return nodes.get(id);
  };
  doc.getElementById=element;
  class Socket {
    constructor(address){ this.address=address.href; this.sent=[]; sockets.push(this); }
    open(){ this.readyState=1; this.onopen(); }
    send(text){ this.sent.push(text[0]==='@'?JSON.parse(text.slice(1)):text); }
    receive(data){ this.onmessage({data:'@'+JSON.stringify(data)}); }
    close(){ this.readyState=3; this.onclose(); }
  }
  const window={addEventListener:(type,cb)=>{if(on[type]) on[type].push(cb)}};
  runInNewContext(readFileSync(new URL('room.js',import.meta.url),'utf8'),{
    window,localStorage,WebSocket:Socket,location:new URL('https://friends.example/'+suffix),URL,performance,
    document:doc,history:{replaceState:(_,__,v)=>{url=v}},
    navigator:{clipboard:{writeText:text=>{clipboard=text}}},
    setTimeout:(fn,ms)=>{const entry={fn,ms};timers.add(entry);return entry},clearTimeout:id=>timers.delete(id)
  });
  const keydown=(key,init={})=>{
    const target=init.target || doc.activeElement || {tagName:'BODY',isContentEditable:false};
    const event={ctrlKey:false,metaKey:false,altKey:false,shiftKey:false,isComposing:false,preventDefault(){},...init,key,target};
    for (const cb of on.keydown) cb(event);
  };
  return {element,window,document:doc,sockets,timers,keydown,get clipboard(){return clipboard},get url(){return url}};
}

test('网页：远征只预选小队入口，不增加房型或改变受邀者的入口',()=>{
  for (const [option,mode,route] of [['duel','duel','#duel'],['party','party','#party'],['expedition','party','#party/8']]) {
    for (const seat of [0,1]) {
      const {element,sockets}=lobbyPage({getItem:()=>null,setItem(){}},'friends/test/');
      element(option).onclick();
      if(seat){element('joinTab').onclick();element('code').value='123456'}
      element('nickname').value='测试'; element('entry').onsubmit({preventDefault(){}});
      const ws=sockets[0]; ws.open();
      assert.equal(ws.sent[0].mode,seat?undefined:mode);
      element('duel').onclick(); // 等待建房时不能改变提交的选择
      ws.receive({type:'welcome',seat,mode,code:'123456',token:'temporary'});
      const page=seat?'guest#'+mode:'host'+route;
      assert.equal(element('game').src,'/friends/test/play/'+page);
    }
  }
});

test('网页：建房与邀请加入共用上次成功的昵称，改名、失败、重连及禁用存储',()=>{
  const saved=new Map();
  const storage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};
  const welcome={type:'welcome',seat:0,mode:'party',code:'123456',token:'temporary'};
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
  const welcome={type:'welcome',seat:0,mode:'party',code:'123456',locked:true,token:'temporary'};
  first.receive(welcome);
  const game=window.friendRoom;
  let opened=0, closed=0;
  game.onopen=()=>opened++; game.onclose=()=>closed++; game.start();
  assert.equal(element('game').src,'/play/host#party');
  assert.equal(page.url,'/#123456');
  await element('copy').onclick();
  assert.equal(page.clipboard,'https://friends.example/#123456');
  assert.equal(element('password').value,'');
  first.close(); assert.equal(closed,1);
  const retry=[...timers].filter(t=>t.ms===1000);
  assert.equal(retry.length,1); retry[0].fn();
  const second=sockets[1]; second.open();
  assert.notEqual(game.readyState,1);
  assert.deepEqual(second.sent,[{type:'resume',code:'123456',token:'temporary'}]);
  second.receive(welcome);
  assert.deepEqual(writes,['队长']);
  assert.equal(game,window.friendRoom); assert.equal(game.readyState,1);
  assert.equal(opened,2); assert.deepEqual(second.sent.slice(1),[{type:'play'},'?']);
  second.receive({type:'end',reason:'closed'});
  assert.equal(window.friendRoom,null); assert.equal(element('session').hidden,true);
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
  ws.receive({type:'welcome',seat:1,mode:'duel',code:'654321',token:'temporary'});
  assert.equal(element('game').src,'/friends/test/play/guest#duel');
  assert.equal(page.url,'/friends/test/#654321');
  await element('copy').onclick();
  assert.equal(page.clipboard,'https://friends.example/friends/test/#654321');
  ws.receive({type:'end',reason:'closed'});
  assert.equal(page.url,'/friends/test/#join');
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
  assert.equal(element('modes').hidden,true);
  assert.equal(document.activeElement,element('code'));
  assert.equal(element('joinLink').href,'https://friends.example/friends/test/#join');
  assert.equal(sockets.length,0);
  element('code').value='123456';
  element('entry').onsubmit({preventDefault(){}});
  const ws=sockets[0]; ws.open();
  assert.equal(ws.address,'wss://friends.example/friends/test/relay');
  assert.deepEqual(ws.sent[0],{type:'join',code:'123456',name:'薄荷',password:''});
});

test('网页：根地址默认建房，J/j 与 join 按钮进入加入模式并同步 #join，输入或对局中不触发',()=>{
  const page=lobbyPage({getItem:()=>null,setItem(){}});
  const {element,document,keydown}=page;
  const click=id=>{element(id).focus();element(id).onclick()};
  const joinMode=()=>{
    assert.equal(element('modes').hidden,true);
    assert.equal(element('number').hidden,false);
    assert.equal(element('code').disabled,false);
    assert.equal(page.url,'/#join');
  };
  assert.equal(element('modes').hidden,false);
  assert.equal(element('number').hidden,true);
  assert.equal(element('code').disabled,true);
  keydown('J'); joinMode();
  click('create');
  assert.equal(element('modes').hidden,false);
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
  assert.equal(element('modes').hidden,false);
  assert.equal(element('number').hidden,true);
  assert.equal(element('code').disabled,true);
  assert.equal(page.url,'/');
  element('nickname').value='队长'; element('password').value='临时测试';
  element('entry').onsubmit({preventDefault(){}});
  const ws=page.sockets[0]; ws.open();
  ws.receive({type:'welcome',seat:0,mode:'party',code:'123456',locked:true,token:'temporary'});
  assert.equal(element('session').hidden,false);
  document.activeElement=null; keydown('j');
  assert.equal(page.url,'/#123456');
  assert.equal(element('lobby').hidden,true);
  assert.equal(element('modes').hidden,false);
  assert.equal(element('code').disabled,true);
});
