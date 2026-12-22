import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,unlinkSync,rmdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {WebSocket} from 'ws';
import {start} from './server.mjs';
import {legacySlots,openCache} from './cache.js';
import {validSlot} from './slots.js';

const look='starBunny.party.look';
const run='starBunny.expedition.1.friends.6';
const encoded=JSON.stringify([0,JSON.stringify([1,6,400,5,1,1,7,123,2,0,0,...Array(16).fill(0)])]);
const sample={login:'unit_test',password:'synthetic-test-only'};
function device(service) {
  let cookie='';
  async function ask(body){
    const origin=service().origin;
    const ws=new WebSocket(origin.replace(/^http/,'ws')+'/relay',body?'bunny.account.v1':'bunny.start.v1',{origin,headers:{Cookie:cookie}});
    const output=once(ws,'message');
    ws.on('upgrade',res=>{
      const value=res.headers['set-cookie']?.[0];
      if(value){
        assert.match(value,/HttpOnly; SameSite=Strict; Max-Age=/);
        cookie=value.split(';')[0];
      }
    });
    if(body)ws.on('open',()=>ws.send(JSON.stringify(body)));
    const [data]=await output;
    const result=JSON.parse(data.toString());
    assert.doesNotMatch(data.toString(),/"(password|salt|recovery|token)":/);
    return result;
  }
  const auth=async q=>ask({...q,nonce:(await ask()).nonce});
  return {ask,auth,me:async()=>(await ask({op:'me'})).player};
}
async function fixture(t){
  let now=1000,server=await start({port:0,now:()=>now});
  t.after(()=>server.close());
  return {device:()=>device(()=>server),advance:ms=>now+=ms};
}

test('游客、改名及云档可在 SQLite 重启后恢复，过期或退出后不能再写入',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'bunny-account-'));
  const options={database:join(dir,'synthetic.sqlite'),port:0};
  let srv=await start(options);
  t.after(async()=>{await srv.close();unlinkSync(options.database);rmdirSync(dir);});
  const a=device(()=>srv);
  assert.equal(await a.me(),null);
  const {uid}=await a.auth({op:'guest',name:'薄荷'});
  assert.match(uid,/^[0-9A-F]{16}$/);
  assert.equal((await a.ask({op:'rename',uid,name:'薄荷二号'})).name,'薄荷二号');
  const slots={[look]:'3',[run]:encoded};
  const saved=await a.ask({op:'save',uid,rev:0,slots});assert.equal(saved.rev,1);
  await srv.close();srv=await start(options);
  assert.deepEqual(await a.me(),{uid,name:'薄荷二号',login:null,slots,...saved});
  await a.ask({op:'logout',uid});assert.equal(await a.me(),null);
  assert.equal((await a.ask({op:'save',uid,rev:1,slots:{}})).error,'session');
});
test('绑定保留 UID，双设备并发不能覆盖，恢复码用后轮换且旧设备退出',async t=>{
  const {device,advance}=await fixture(t),a=device(),b=device(),c=device();
  const {uid}=await a.auth({op:'guest',name:'星河'});
  const bound=await a.ask({op:'bind',uid,...sample});assert.match(bound.code,/^[0-9A-F]{32}$/);
  assert.equal((await b.auth({op:'login',...sample})).uid,uid);
  assert.equal((await b.me()).uid,uid);
  const first=await a.ask({op:'save',uid,rev:0,slots:{[look]:'2'}});
  assert.equal(first.rev,1);
  const second=await b.ask({op:'save',uid,rev:0,slots:{[look]:'7'}});
  assert.deepEqual(second.conflict.slots,{[look]:'2'});
  assert.deepEqual((await a.me()).slots,second.conflict.slots);
  const reset={op:'recover',login:sample.login,code:bound.code,password:'next-test-password'};
  const result=await c.auth(reset);
  assert.equal(result.uid,uid);assert.notEqual(result.code,bound.code);
  assert.equal(await a.me(),null);assert.equal(await b.me(),null);
  assert.equal((await b.auth(reset)).error,'credentials');
  assert.equal((await a.auth({op:'login',...sample})).error,'credentials');
  assert.equal((await a.auth({op:'login',login:sample.login,password:reset.password})).uid,uid);
  advance(91*86400000);assert.equal(await a.me(),null);
});
test('同名不同 UID、白名单、无效数据、禁用 Cookie 与限流',async t=>{
  const {device}=await fixture(t),a=device(),b=device();
  const create={op:'guest',name:'同名'};
  assert.equal((await a.ask(create)).error,'session');
  assert.equal((await a.auth({...create,name:'<>'})).error,'name');
  const {uid}=await a.auth(create),other=await b.auth(create);
  assert.notEqual(uid,other.uid);
  assert.equal((await b.ask({op:'rename',uid,name:'切换'})).error,'session');
  for(const slots of [{'starBunny.party.code':'1234'},{[look]:'8'},{[run]:'null'},[],null]){
    assert.equal((await a.ask({op:'save',uid,rev:0,slots})).error,'format');
  }
  assert.equal((await a.me()).rev,0);
  for(let i=0;i<8;i++)await a.ask({op:'bind',uid,...sample});
  assert.equal((await a.ask({op:'bind',uid,...sample})).error,'busy');
});
test('公网拒绝临时内存库，账户协议与游戏静态路由分离',async t=>{
  await assert.rejects(start({publicOrigin:'https://example.invalid',database:':memory:'}),/持久/);
  const service=await start({port:0});t.after(()=>service.close());
  for(const path of ['accounts.mjs','accounts.sqlite','players','account'])assert.equal((await fetch(service.origin+'/'+path)).status,404);
  for(const path of ['account.js','profile.js','cache.js','slots.js'])assert.equal((await fetch(service.origin+'/'+path)).status,200);
  for(const path of ['hub','guest','host','ai','classic']){
    const html=await (await fetch(service.origin+'/play/'+path)).text();
    assert.match(html,/window.parent.playerStorage/);assert.doesNotMatch(html,/bunny\.account\.v1/);
  }
});
function memory(){
  const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
}
const initial={uid:'UNIT',rev:0,updated:0,slots:{}};
test('只取允许的旧存档，原件保留，远征格式、偏好和战绩严格验证',()=>{
  const disk=memory();disk.setItem(look,'3');disk.setItem(run,encoded);
  disk.setItem('starBunny.party.code','private');disk.setItem('starBunny.friends.nickname','匿名');disk.setItem('starBunnyBest','-1');
  const legacy=legacySlots(disk);assert.deepEqual(legacy,{slots:{[look]:'3',[run]:encoded},skipped:1});
  const a=openCache(disk,initial,null,()=>{});a.import(legacy.slots);a.setItem(look,'6');
  assert.equal(disk.getItem(look),'3');assert.equal(a.getItem(look),'6');
  assert.equal(validSlot(run,encoded.replace('[1,6,400','[1,7,400')),false);
  assert.equal(validSlot('rush2.room1.kit','3'),false);
  assert.equal(validSlot('starBunny.party.friends.guest','[[1,2,3,4,5,6,7]]'),false);
  assert.equal(validSlot('starBunny.career.friends.0',JSON.stringify({game:'starBunny',schema:1,track:'friends',base:[0,0],rows:[['a'.repeat(24),10,2,1,2,8,0,1]]})),true);
});
test('云端失败保留本机待同步；刷新后重试、两种冲突决定及旧标签页隔离',async()=>{
  const disk=memory();let writes=0;
  const a=openCache(disk,initial,async()=>{throw Error('断网');},()=>{});
  a.setItem(look,'2');await a.sync();assert.equal(a.error,'断网');assert.equal(a.state.dirty,true);
  const b=openCache(disk,initial,async q=>{writes++;return {rev:q.rev+1};},()=>{});
  await b.sync();assert.equal(writes,1);assert.equal(b.state.rev,1);assert.equal(b.state.dirty,false);
  assert.throws(()=>a.setItem(look,'6'),/另一个标签页/);
  await a.sync();assert.match(a.error,/另一个标签页/);
  const remote={...initial,rev:2,slots:{[look]:'7'}};
  const c=openCache(disk,remote,async q=>{assert.equal(q.rev,2);writes++;return {rev:3};},()=>{});
  assert.ok(c.conflict);await c.sync();assert.equal(writes,1);c.resolve(true);await c.sync();assert.equal(writes,2);assert.equal(c.getItem(look),'2');
  const d=openCache(disk,{...remote,rev:4},null,()=>{});d.resolve(false);assert.equal(d.getItem(look),'7');assert.equal(d.state.rev,4);
  assert.equal(JSON.parse(disk.getItem(d.key+'.backup')).slots[look],'2');
  const e=openCache(disk,{...initial,uid:'SECOND'},null,()=>{});assert.equal(e.getItem(look),null);
});
test('上传中再次保存按新版本排队，收到未确认版本不自动再次覆盖',async()=>{
  const writes=[];let cache;
  cache=openCache(memory(),initial,async q=>{
    writes.push([q.rev,q.slots[look]]);
    if(!q.rev)cache.setItem(look,'5');
    return {rev:q.rev+1};
  },()=>{});
  cache.setItem(look,'2');await cache.sync();assert.deepEqual(writes,[[0,'2'],[1,'5']]);assert.equal(cache.state.dirty,false);
  const other=openCache(memory(),initial,async()=>({conflict:{...initial,rev:1,slots:{[look]:'7'}}}),()=>{});
  other.setItem(look,'3');await other.sync();assert.equal(other.getItem(look),'3');assert.equal(other.conflict.slots[look],'7');
});
