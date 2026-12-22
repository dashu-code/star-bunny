import { DatabaseSync } from 'node:sqlite';
import { randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { WebSocketServer } from 'ws';
import { maxSave, validSlots } from './slots.js';

const derive=promisify(scrypt);
const random=n=>randomBytes(n).toString('hex');
const digest=s=>createHash('sha256').update(s).digest('hex');
const lifetime=90*86400;
const fail=error=>({error});
const validName=s=>typeof s==='string'&&s.trim()&&s.length<=16&&!/[\p{Cc}\p{Cf}<>]/u.test(s);
const validPassword=s=>typeof s==='string'&&s.length>=10&&s.length<=128&&s.trim().length>=10;
const hashPassword=(s,salt)=>derive(s,salt,32,{N:32768,r:8,p:3,maxmem:64*1024*1024});
export const accountProtocols=['bunny.start.v1','bunny.account.v1'];

// 独立短连接，每次只允许一个动作。不接触房间座位、重连凭据或对局消息。
export function accounts(path,secure,now=Date.now) {
  const db=new DatabaseSync(path);
  db.exec(`PRAGMA foreign_keys=ON;
    PRAGMA busy_timeout=1500;
    CREATE TABLE IF NOT EXISTS players(
      uid TEXT PRIMARY KEY, name TEXT NOT NULL, login TEXT UNIQUE, salt TEXT, password BLOB, recovery TEXT,
      rev INTEGER NOT NULL DEFAULT 0, slots TEXT NOT NULL DEFAULT '{}', updated INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS sessions(
      token TEXT PRIMARY KEY, uid TEXT NOT NULL REFERENCES players(uid), expires INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS sessions_uid ON sessions(uid);`);
  const run=(sql,...args)=>db.prepare(sql).run(...args);
  const get=(sql,...args)=>db.prepare(sql).get(...args);
  const owner=token=>get('SELECT uid FROM sessions WHERE token=? AND expires>?',token,now())?.uid;
  const info=uid=>{
    const p=get('SELECT uid,name,login,rev,slots,updated FROM players WHERE uid=?',uid);
    return {...p,slots:JSON.parse(p.slots)};
  };
  function transaction(fn) {
    db.exec('BEGIN IMMEDIATE');
    try {const result=fn();db.exec('COMMIT');return result;}
    catch(e){db.exec('ROLLBACK');throw e;}
  }
  function signIn(token,uid) {
    run('DELETE FROM sessions WHERE expires<=?',now());
    run('INSERT INTO sessions VALUES(?,?,?)',token,uid,now()+lifetime*1000);
    return {uid};
  }
  // 入口在反代后，不信任客户端自报的 IP；全局上限 + 单账号窗口 + 慢哈希并发上限。
  let running=0, requests=0, starts=0, attempts=new Map(), reset=now()+60000;
  const tickets=new Map();
  function allow(key) {
    if(now()>=reset){requests=starts=0;attempts.clear();reset=now()+60000;}
    if(!key)return ++requests<=600;
    if(++starts>40)return false;
    if(key==='guest')return true;
    attempts.set(key,(attempts.get(key)||0)+1);
    return attempts.get(key)<=8;
  }
  async function command(token,q) {
    if(!q||typeof q!=='object'||!allow())return fail('busy');
    const uid=owner(token), op=q.op;
    if(op==='me')return {player:uid?info(uid):null};
    if(['guest','login','recover'].includes(op)) {
      const ticket=tickets.get(token);
      if(uid||!ticket||ticket.until<=now()||q.nonce!==ticket.nonce)return fail('session');
      tickets.delete(token);
      if(op==='guest') {
        if(!validName(q.name))return fail('name');
        if(!allow('guest'))return fail('busy');
        return transaction(()=>{
          const id=random(8).toUpperCase();
          run('INSERT INTO players(uid,name) VALUES(?,?)',id,q.name.trim());
          return signIn(token,id);
        });
      }
    } else {
      if(!uid||q.uid!==uid)return fail('session');
      if(op==='logout'){run('DELETE FROM sessions WHERE token=?',token);return {ok:true};}
      if(op==='rename') {
        if(!validName(q.name))return fail('name');
        run('UPDATE players SET name=? WHERE uid=?',q.name.trim(),uid);return {name:q.name.trim()};
      }
      if(op==='save') {
        if(!Number.isSafeInteger(q.rev)||q.rev<0||!validSlots(q.slots))return fail('format');
        const json=JSON.stringify(q.slots);
        if(Buffer.byteLength(json)>maxSave)return fail('size');
        const time=now();
        const ok=run('UPDATE players SET slots=?,rev=rev+1,updated=? WHERE uid=? AND rev=?',json,time,uid,q.rev);
        return ok.changes?{rev:q.rev+1,updated:time}:{conflict:info(uid)};
      }
      if(op!=='bind')return fail('invalid');
    }
    if(typeof q.login!=='string'||!/^[a-z0-9_]{4,24}$/i.test(q.login)||!validPassword(q.password))return fail('fields');
    const login=q.login.toLowerCase();
    if(!allow('login:'+login)||running>=2)return fail('busy');
    running++;
    try {
      const p=get('SELECT uid,salt,password,recovery FROM players WHERE login=?',login);
      const salt=op==='login'&&p?p.salt:random(16);
      const hash=await hashPassword(q.password,salt);
      if(op==='login') {
        if(!p||!timingSafeEqual(hash,p.password)||!get('SELECT uid FROM players WHERE uid=? AND salt=?',p.uid,salt))return fail('credentials');
        return transaction(()=>signIn(token,p.uid));
      }
      const code=random(16).toUpperCase();
      if(op==='recover') {
        if(!p||typeof q.code!=='string'||!/^[a-f0-9]{32}$/i.test(q.code))return fail('credentials');
        return transaction(()=>{
          const changed=run('UPDATE players SET salt=?,password=?,recovery=? WHERE uid=? AND recovery=?',salt,hash,digest(code),p.uid,digest(q.code.toUpperCase()));
          if(!changed.changes)return fail('credentials');
          run('DELETE FROM sessions WHERE uid=?',p.uid);
          return {...signIn(token,p.uid),code};
        });
      }
      if(owner(token)!==uid)return fail('session');
      return transaction(()=>{
        const changed=run('UPDATE OR IGNORE players SET login=?,salt=?,password=?,recovery=? WHERE uid=? AND login IS NULL',login,salt,hash,digest(code),uid);
        if(!changed.changes)return fail('taken');
        run('DELETE FROM sessions WHERE uid=? AND token<>?',uid,token);
        return {login,code};
      });
    } finally {running--;}
  }
  const wss=new WebSocketServer({noServer:true,maxPayload:maxSave+4096,perMessageDeflate:false});
  const cookie=secure?'__Secure-bunnyPlayer':'bunnyPreview';
  // 登录前由服务端发全新 HttpOnly Cookie。第二次握手必须带回它和短效随机数，
  // 既不接受客户端指定的会话，也不会在禁用 Cookie 时创建无法认领的游客。
  wss.on('headers',(headers,req)=>{
    const value=req.headers.cookie?.split(/;\s*/).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1);
    req.accountToken=digest(value||'');
    if(req.headers['sec-websocket-protocol']!==accountProtocols[0])return;
    for(const [key,t] of tickets)if(t.until<=now())tickets.delete(key);
    if(owner(req.accountToken)||tickets.size>=80||!allow())return;
    const fresh=random(32);
    req.accountToken=digest(fresh);
    req.nonce=random(16);
    tickets.set(req.accountToken,{nonce:req.nonce,until:now()+60000});
    // 省略 Path 使用浏览器看到的私有挂载路径，而不是代理转发后的路径。
    headers.push(`Set-Cookie: ${cookie}=${fresh}; HttpOnly; SameSite=Strict; Max-Age=${lifetime}${secure?'; Secure':''}`);
  });
  wss.on('connection',(ws,req)=>{
    const timer=setTimeout(()=>ws.terminate(),12000);
    ws.on('error',()=>ws.terminate());ws.on('close',()=>clearTimeout(timer));
    const reply=data=>{if(ws.readyState===1){ws.send(JSON.stringify(data));ws.close();}};
    if(ws.protocol===accountProtocols[0])return reply(req.nonce?{nonce:req.nonce}:fail('session'));
    ws.once('message',async(data,binary)=>{
      try {reply(binary?fail('invalid'):await command(req.accountToken,JSON.parse(data.toString())));}
      catch {reply(fail('unavailable'));}
    });
  });
  wss.on('close',()=>db.close());
  return wss;
}
