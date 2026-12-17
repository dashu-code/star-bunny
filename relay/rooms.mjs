// 房间只保存座位和临时身份。对局由房主模拟，中继不保存快照、密码原文或战绩。
import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { WebSocket } from 'ws';

const send = (ws, text) => {
  if (ws?.readyState !== WebSocket.OPEN) return;
  if (ws.bufferedAmount > 256 * 1024) return ws.terminate();
  ws.send(text);
};
const reply = (ws, data) => send(ws, '@' + JSON.stringify(data));
function end(ws, reason) {
  if (!ws) return;
  reply(ws, {type:'end', reason});
  ws.close(1000);
}
function parse(text) {
  try { return JSON.parse(text.slice(1)); } catch { return null; }
}

// 旧版游戏会把部分结果拼进富文本。只允许普通数据，包含转义序列的字符串也要检查。
function snapshot(text) {
  const state = parse(text);
  if (!state || !Array.isArray(state.ready)) return false;
  const stack = [state];
  while (stack.length) {
    const item = stack.pop();
    if (typeof item === 'string' && /[<>"'`&]/.test(item)) return false;
    if (item && typeof item === 'object') {
      for (const value of Object.values(item)) stack.push(value);
    }
  }
  return true;
}
function intent(text) {
  if (text.length > 256) return false;
  const a = parse(text);
  return Array.isArray(a) && (a.length===3 || a.length===4) &&
    Number.isFinite(a[0]) && Number.isFinite(a[1]) && typeof a[2]==='string' &&
    /^[a-z0-9:]{0,40}$/i.test(a[2]) &&
    (a.length===3 || typeof a[3]==='boolean' || Number.isSafeInteger(a[3]));
}

export function manageRooms(wss, {grace=30000, maxRooms=16, now=Date.now}={}) {
  const rooms = new Map(), key = randomBytes(32);
  const digest = (code, password) => createHmac('sha256', key).update(code+password).digest();
  const active = p => !!p?.playing;
  function publish(room) {
    const roster = room.players.map(p => p && ({id:p.id, name:p.name, online:active(p)}));
    const status = room.mode==='party'
      ? 'M'+room.players.map(p => active(p) ? p.id : 0).join(',')
      : room.players.every(active) ? 'paired' : 'alone';
    for (const p of room.players) if (active(p)) {
      reply(p.ws, {type:'roster', players:roster});
      // 不重复发送 paired：双人模式会在配对变化时重置准备。
      if (p.status!==status) { p.status=status; send(p.ws,status); }
    }
  }
  function dissolve(room, reason) {
    rooms.delete(room.code);
    for (const p of room.players) if (p) end(p.ws, reason);
    room.players.fill(null);
  }
  function remove(room, seat, reason) {
    const p = room.players[seat];
    room.players[seat] = null;
    end(p.ws, reason);
    publish(room);
  }
  function sweep() {
    const time = now();
    for (const ws of wss.clients) if (time >= ws.deadline) ws.terminate();
    for (const room of rooms.values()) {
      if (time >= room.players[0].expires) { dissolve(room,'expired'); continue; }
      room.players.forEach((p,i) => { if (p && time >= p.expires) remove(room,i,'expired'); });
    }
  }
  const timer = setInterval(sweep,1000);
  timer.unref();
  wss.on('close',()=>clearInterval(timer));
  let credits = 40, refill = now();
  wss.on('connection', ws => {
    let room, player, seat, count=0, start=now();
    ws.deadline=start+12000;
    ws.on('error',()=>ws.terminate());
    ws.on('close',()=>{
      if (!player || room.players[seat]!==player || player.ws!==ws) return;
      player.ws=null;
      player.playing=false;
      player.expires=now()+grace;
      publish(room);
    });
    function enter(req) {
      sweep();
      if (!req) return end(ws,'invalid');
      if (req.type==='resume') {
        room=rooms.get(req.code);
        if (!room) return end(ws,'expired');
        seat=room.players.findIndex(p=>p && p.token===req.token);
        if (seat<0) return end(ws,'expired');
        player=room.players[seat];
        if (player.ws) {
          // 原连接尚未感知掉线，替换它；旧 close 事件不得移走新连接。
          end(player.ws,'replaced');
          player.playing=false;
          publish(room);
        }
      } else {
        const time=now();
        credits=Math.min(40, credits+(time-refill)/500); refill=time;
        if (credits<1) return end(ws,'busy');
        credits--;
        const {mode, password='', code} = req;
        const name=typeof req.name==='string' ? req.name.trim() : '';
        if (!name || name.length>16 || /[\p{Cc}\p{Cf}<>]/u.test(name) ||
            typeof password!=='string' || password.length>48) return end(ws,'invalid');
        if (req.type==='create' && ['party','duel'].includes(mode)) {
          if (rooms.size>=maxRooms) return end(ws,'busy');
          let number;
          do { number=String(randomInt(100000,1000000)); } while (rooms.has(number));
          room={mode,code:number,lock:password ? digest(number,password) : null,
                next:1, players:Array(mode==='party'?4:2).fill(null)};
          rooms.set(number,room);
          seat=0;
        } else if (req.type==='join') {
          room=rooms.get(code);
          if (!room) return end(ws,'missing');
          if (room.lock && !timingSafeEqual(room.lock,digest(code,password))) return end(ws,'password');
          if (!active(room.players[0])) return end(ws,'waiting');
          seat=room.players.indexOf(null);
          if (seat<0) return end(ws,'full');
        } else return end(ws,'invalid');
        player=room.players[seat]={id:room.next++,name,token:randomBytes(24).toString('hex')};
      }
      Object.assign(player,{ws,expires:Infinity,status:null,playing:false});
      reply(ws,{type:'welcome',mode:room.mode,code:room.code,locked:!!room.lock,seat,token:player.token});
    }
    ws.on('message',(data,binary)=>{
      if (ws.readyState!==WebSocket.OPEN) return;
      const time=now();
      if (time-start>=1000) { start=time; count=0; }
      if (binary || ++count>120) return end(ws,'invalid');
      const text=data.toString();
      if (!player) return enter(data.length<=1024 && text[0]==='@' && parse(text));
      if (player.ws!==ws || room.players[seat]!==player) return;
      if (text[0]==='@') {
        const req=data.length<=256 && parse(text);
        if (req?.type==='leave') return seat===0 ? dissolve(room,'closed') : remove(room,seat,'left');
        if (req?.type==='play' && !player.playing) {
          player.playing=true;
          if (room.mode==='party') send(ws,'J'+seat);
          publish(room);
        } else if (req?.type==='kick' && seat===0) {
          const target=room.players.findIndex(p=>p && p.id===req.id);
          if (target>0) remove(room,target,'kicked');
        }
        return;
      }
      if (!player.playing) return;
      ws.deadline=time+15000;
      if (text==='?') return send(ws,'!');
      if (seat===0 && text[0]==='S' && snapshot(text)) {
        for (const p of room.players) if (p!==player && active(p)) send(p.ws,text);
      } else if (seat>0 && text[0]==='I' && active(room.players[0]) && intent(text)) {
        send(room.players[0].ws, room.mode==='party' ? 'I'+seat+text.slice(1) : text);
      }
    });
  });
  return {sweep};
}
