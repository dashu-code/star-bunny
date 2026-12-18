// Node 24+, Windows PowerShell 5.1. Test servers bind loopback and never use real saves.
import '../tools/build.mjs';
import './ready.mjs';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { Script, runInNewContext } from 'node:vm';
import { fileURLToPath } from 'node:url';

const production = process.argv.includes('--production');
if (!production) await import('./modules.mjs');
const root = fileURLToPath(new URL(production ? '../dist/package/兔兔对战/' : '../dist/play/兔兔对战/', import.meta.url));
const roomCode = readFileSync(join(root,'room.cs'),'utf8');
assert.equal(roomCode.includes('#define STARBUNNY_PREVIEW'), !production);
assert.equal(existsSync(join(root,'一键更新.cmd')), production);
const pages = ['星际兔兔快递.html', '极夜疾驰-AI对战.html', '经典单人.html'];
for (const name of pages) {
  const html = readFileSync(join(root, name), 'utf8');
  assert.match(html, /<title>[^<]+星际兔兔<\/title>/);
  // 兼容旧版更新器和本地存档：返回链接仍指向原文件，页面展示用新名称。
  if (name !== pages[0]) assert.ok(html.includes(`href="${pages[0]}#home"`));
  assert.doesNotMatch(html.replaceAll(pages[0], '').replace(/<\/?em>/g, ''), /星际兔兔快递/);
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scripts.length > 0);
  for (const [, code] of scripts) new Script(code, { filename: name });
}
console.log('OK  JavaScript syntax for all three games');

// Run the actual checkpoint queue, then interrupt the second of two rapid saves.
const source = readFileSync(join(root, pages[0]), 'utf8');
const checkpointCode = source.slice(source.indexOf('function makeRun('), source.indexOf('function canEmbark('));
const mirrors = new Map();
const ctx = { crypto, localStorage: { getItem: k => mirrors.get(k), setItem: (k,v) => mirrors.set(k,v) } };
await runInNewContext(`(async()=>{
  const host=true, online=true, friendRoom=null, lastPort=m=>m===6?15:36, s={mode:6};
  let view,dirty,disk='',writes=0; const note=()=>{};
  const fetch=async(_,o)=>{ if(o.body){ if(++writes===2)throw Error('interrupted'); disk=o.body.split(':')[1] }
    return {ok:true,text:()=>o.body?'ok':disk}; };
  ${checkpointCode}
  await readVoyage(6); s.v=makeRun(6); checkpoint(); s.v.bank=9; checkpoint(); await vSlot().queue;
  await readVoyage(6); if(!vSlot().recovered||vSlot().v.bank!==9)throw Error('stale mirror');
})()`,ctx);
console.log('OK  latest queued checkpoint survives interrupted second write');

const work = mkdtempSync(join(tmpdir(), 'StarBunny-game-'));
const servers = [], sockets = [];
async function startServer() {
  const url = join(work, 'test-url.txt');
  if (existsSync(url)) unlinkSync(url);
  const command = `$ErrorActionPreference='Stop'
    Add-Type -TypeDefinition ([IO.File]::ReadAllText('room.cs'))
    $profileName = [BunnyRoom].GetField('saveProfile','NonPublic,Static').GetRawConstantValue()
    $basePort = [BunnyRoom].GetField('roomPort','NonPublic,Static').GetRawConstantValue()
    if ($profileName -cne '${production?'StarBunny':'StarBunny-Preview'}' -or $basePort -ne ${production?8731:18731}) { throw 'Wrong save or port profile' }
    [BunnyRoom]::Run($true)`;
  const child = spawn('powershell.exe',['-NoLogo','-NoProfile','-NonInteractive','-Command',command],{cwd:work,windowsHide:true,stdio:['ignore','ignore','inherit']});
  servers.push(child);
  for (let i=0; i<300; i++) {
    if (child.exitCode !== null) throw Error(`room exited with ${child.exitCode}`);
    if (existsSync(url)) {
      const address = readFileSync(url,'utf8');
      if (/^http:\/\/127\.0\.0\.1:\d+\/[a-f0-9]+\/host\/$/.test(address)) return new URL(address);
    }
    await sleep(100);
  }
  throw Error('room start timeout');
}
async function record(base, slot, body) {
  const url = new URL('records/'+slot,base);
  const headers = { Origin: url.origin, 'X-Bunny-Book': '1' };
  const res = await fetch(url, {method:body?'POST':'GET',headers,body,signal:AbortSignal.timeout(5000)});
  if (!res.ok) throw Error('save status: '+res.status);
  return res.text();
}
function channel(base, route) {
  const url = new URL(route,base); url.protocol='ws:';
  const ws = new WebSocket(url, { headers: { Origin: base.origin } });
  sockets.push(ws);
  const events=[];
  ws.onmessage = e => events.push(e.data);
  ws.onerror = () => events.push('socket failed');
  const expect = async msg => {
    for(let i=0;i<250&&!events.length;i++) await sleep(20);
    assert.equal(events.shift(),msg);
  };
  return {ws,expect};
}
try {
  for (const name of [...pages,'room.cs']) copyFileSync(join(root,name),join(work,name));
  const a = await startServer(), b = await startServer();
  const guest = new URL('../',a);
  for (const [url,needle] of [[a,"role='host'"],[guest,"role='guest'"],[new URL('practice',a),"role='practice'"],[new URL('solo',a),'极夜疾驰'],[new URL(pages[2],a),'<title>经典单人 · 星际兔兔</title>']]) {
    const res = await fetch(url);
    assert.ok(res.ok && (await res.text()).includes(needle),String(url));
  }
  console.log('OK  two room processes and five served entry points');
  const row = JSON.stringify(['0123456789abcdef01234567',Date.now(),2,1,2,8,2,7]);
  await Promise.all([a,b].map(host=>record(host,'solo',row)));
  assert.equal(await record(b,'solo'),row);
  const party = JSON.stringify(['0123456789abcdef01234568',Date.now(),1,2,4,3,4]);
  assert.equal(await record(a,'party',party),'ok');
  assert.equal(await record(b,'party'),party);
  const run = (rev,mode=6)=>JSON.stringify([1,mode,rev,55,...Array(23).fill(0)]);
  assert.equal(await record(a,'voyage6','0:'+run(1)),'ok');
  const writes = await Promise.all([a,b].map((host,i)=>record(host,'voyage6','1:'+run(2+i))));
  assert.deepEqual(writes.slice().sort(),['conflict','ok']);
  assert.equal(await record(a,'voyage6'),run(2+writes.indexOf('ok')));
  assert.equal(await record(a,'voyage7','0:'+run(4,7)),'ok');
  const save = join(work,'test-saves','voyage-ember.dat');
  writeFileSync(save,'interrupted');
  assert.equal(await record(b,'voyage6'),run(1));
  assert.equal(await record(b,'voyage6','1:'+run(5)),'ok');
  assert.equal(await record(a,'voyage7'),run(4,7));
  console.log('OK  deduplication, party ledger, concurrent save conflict, fallback and slot isolation');
  const p1 = channel(a,'sync'); await p1.expect('alone');
  const p2 = channel(guest,'sync'); await p2.expect('paired'); await p1.expect('paired');
  p2.ws.send('I{}'); await p1.expect('I{}'); p1.ws.send('S{}'); await p2.expect('S{}');
  p1.ws.close(); p2.ws.close();
  const captain=channel(a,'party');
  await once(captain.ws,'open',{signal:AbortSignal.timeout(5000)});
  captain.ws.send('J'+'a'.repeat(24)); await captain.expect('J0'); await captain.expect('M1,0,0,0');
  const teammate=channel(guest,'party');
  await once(teammate.ws,'open',{signal:AbortSignal.timeout(5000)});
  teammate.ws.send('J'+'b'.repeat(24)); await teammate.expect('J1'); await captain.expect('M1,2,0,0'); await teammate.expect('M1,2,0,0');
  teammate.ws.send('I{}'); await captain.expect('I1{}'); captain.ws.send('S{}'); await teammate.expect('S{}');
  console.log('OK  classic and party WebSocket pairing and two-way relay');
} finally {
  for(const ws of sockets) ws.close();
  await Promise.all(servers.map(async child=>{
    if(child.exitCode===null && child.signalCode===null){ const done=once(child,'exit'); child.kill(); await done; }
  }));
  if(work.startsWith(join(tmpdir(),'StarBunny-game-'))) rmSync(work,{recursive:true,force:true,maxRetries:3});
}
