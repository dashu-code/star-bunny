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
// 每席位持续 120 条/秒，可暂存两秒额度。约 4 秒积压的 30 Hz 快照不会被当成退房。
// 额度留在席位上，换游戏或重连都不重置。按毫秒累计，避免小数舍入吃掉边界帧。
const rate=120, capacity=2*rate*1000;
function takeFrame(player, time) {
  if (time>player.refillAt) {
    player.credit=Math.min(capacity,player.credit+(time-player.refillAt)*rate);
    player.refillAt=time;
  }
  if (player.credit<1000) return false;
  player.credit-=1000;
  return true;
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

export function manageRooms(wss, {choices, grace=30000, maxRooms=16, now=Date.now}={}) {
  const rooms = new Map(), key = randomBytes(32);
  const digest = (code, password) => createHmac('sha256', key).update(code+password).digest();
  const online = p => p?.ws?.readyState===WebSocket.OPEN;
  const active = p => online(p) && p.playing;
  const scene = room => ({game:room.game,revision:room.revision});
  function publish(room, notify=true) {
    const roster = room.players.map(p => p && ({id:p.id, name:p.name, online:online(p)}));
    const status = room.game.startsWith('party/')
      ? 'M'+room.players.map(p => active(p) ? p.id : 0).join(',')
      : room.players.filter(active).length===2 ? 'paired' : 'alone';
    for (const p of room.players) if (online(p)) {
      if (notify) reply(p.ws, {type:'roster', players:roster});
      if (!active(p) || p.status===status) continue;
      // 初次装载时不要让先到的房主误以为是单人局，抢先开始。
      if (!p.status && p===room.players[0] && room.players.some(q=>online(q)&&!active(q))) continue;
      p.status=status; send(p.ws,status);
    }
  }
  function change(room, game) {
    if ((game!=='home' && !choices.has(game)) || game===room.game) return;
    // 掉线保留也算占位。双人引擎只认主客，不移动原先的 3P/4P 席位。
    if (game.startsWith('duel/') && room.players.filter(Boolean).length>2) {
      return reply(room.players[0].ws,{type:'notice',reason:'tooMany'});
    }
    room.game=game; room.revision++;
    for (const p of room.players) if (p) {
      p.playing=false; p.status=null;
      reply(p.ws,{type:'change',...scene(room)});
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
    let room, player, seat, controls=0, start=now();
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
      if (req.protocol!==2) return end(ws,'refresh');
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
        const {game='home', password='', code} = req;
        const name=typeof req.name==='string' ? req.name.trim() : '';
        if (!name || name.length>16 || /[\p{Cc}\p{Cf}<>]/u.test(name) ||
            typeof password!=='string' || password.length>48) return end(ws,'invalid');
        if (req.type==='create' && (game==='home' || choices.has(game))) {
          if (rooms.size>=maxRooms) return end(ws,'busy');
          let number;
          do { number=String(randomInt(100000,1000000)); } while (rooms.has(number));
          room={game,revision:1,code:number,lock:password ? digest(number,password) : null,
                next:1, players:Array(4).fill(null)};
          rooms.set(number,room);
          seat=0;
        } else if (req.type==='join') {
          room=rooms.get(code);
          if (!room) return end(ws,'missing');
          if (room.lock && !timingSafeEqual(room.lock,digest(code,password))) return end(ws,'password');
          if (!online(room.players[0])) return end(ws,'waiting');
          if (room.game.startsWith('duel/') && room.players.filter(Boolean).length>=2) return end(ws,'duelFull');
          seat=room.players.indexOf(null);
          if (seat<0) return end(ws,'full');
        } else return end(ws,'invalid');
        player=room.players[seat]={id:room.next++,name,token:randomBytes(24).toString('hex'),
          credit:capacity,refillAt:time};
      }
      Object.assign(player,{ws,expires:Infinity,status:null,playing:false});
      reply(ws,{type:'welcome',...scene(room),code:room.code,locked:!!room.lock,seat,token:player.token});
      publish(room);
    }
    ws.on('message',(data,binary)=>{
      if (ws.readyState!==WebSocket.OPEN) return;
      const time=now();
      if (binary) return end(ws,'invalid');
      const text=data.toString();
      if (!player) return enter(data.length<=1024 && text[0]==='@' && parse(text));
      if (player.ws!==ws || room.players[seat]!==player) return;
      // 只给对局内对应方向的快照/操作额外突发空间，控制消息仍有单秒上限。
      const realtime=player.playing && text[0]===(seat===0?'S':'I');
      if (time-start>=1000) { start=time; controls=0; }
      if ((!realtime && ++controls>rate) || !takeFrame(player,time)) {
        // @end 会让网页销毁房间凭据和房主模拟；仅关闭连接，走原位重连。
        return ws.close(1013,'rate-limit');
      }
      if (text[0]==='@') {
        const req=data.length<=256 && parse(text);
        if (req?.type==='leave') return seat===0 ? dissolve(room,'closed') : remove(room,seat,'left');
        if (req?.type==='select' && seat===0 && req.revision===room.revision) return change(room,req.game);
        if (req?.type==='play' && req.revision===room.revision && room.game!=='home' && !player.playing) {
          player.playing=true;
          if (room.game.startsWith('party/')) send(ws,'J'+seat);
          publish(room,false);
        } else if (req?.type==='kick' && seat===0) {
          const target=room.players.findIndex(p=>p && p.id===req.id);
          if (target>0) remove(room,target,'kicked');
        }
        return;
      }
      if (text==='?') { ws.deadline=time+15000; return send(ws,'!'); }
      if (!player.playing) return;
      ws.deadline=time+15000;
      if (seat===0 && text[0]==='S' && snapshot(text)) {
        for (const p of room.players) if (p!==player && active(p)) send(p.ws,text);
      } else if (seat>0 && text[0]==='I' && active(room.players[0]) && intent(text)) {
        send(room.players[0].ws, room.game.startsWith('party/') ? 'I'+seat+text.slice(1) : text);
      }
    });
  });
  return {sweep};
}
