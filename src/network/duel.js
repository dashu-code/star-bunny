function send(data){if(socket?.readyState!==1||socket.bufferedAmount>=65000)return false;socket.send(data);return true}
function input(cmd=''){if(!paired||!me)return;const c=controls[1];send('I'+JSON.stringify(isRing()?[c.x,c.y,cmd,c.held]:[c.x,c.y,cmd]))}
function snapshot(){if(!online||!authority||!paired)return;sendSnapshot();changed=false}
function connect(){
  if(!online)return;const w=socket=friendRoom||new WebSocket('ws://'+location.host+location.pathname+'sync');
  if(friendRoom)w.onroster=renderMenu;
  w.onopen=()=>{lastPacket=performance.now();retry=0;guestConnect()};
  w.onclose=()=>{if(socket!==w)return;paired=false;s.chat=null;guestAck=false;if(linkState==='房间已满'){resetRoom();return}linkState='连接中断 · 重连中';if(authority&&live())pauseGame();if(!authority)resetRoom();s.ready=[false,false];renderMenu();if(!friendRoom)setTimeout(connect,Math.min(3200,800+retry++*400))};
  w.onmessage=e=>{
    lastPacket=performance.now();const msg=e.data;if(msg==='party'&&me){location.hash='party';return}if(guestMessage(msg))return;
    if(msg==='!'){lag=Math.round(lastPacket-pingAt);return}
    if(msg==='alone'||msg==='paired'||msg==='full'){
      paired=msg==='paired';if(!paired)s.chat=null;guestAck=false;seen=0;linkState=msg==='full'?'房间已满':role==='host'?'等待室友':'等待房主';
      if(!paired&&live()&&authority)pauseGame();if(!authority&&!paired)resetRoom();s.ready=[false,false];
      renderMenu();if(paired&&authority)snapshot();return;
    }
    if(!paired)return;
    if(me&&msg[0]==='S'){
      let n;try{n=JSON.parse(msg.slice(1))}catch{return}
      const firstSync=!guestAck,refresh=firstSync||s.load.need!==n.load.need||s.load.kind!==n.load.kind||s.load.skins.join()!==n.load.skins.join()||s.load.mods.join()!==n.load.mods.join()||s.mode!==n.mode||s.ready.join()!=n.ready.join();if(n.mode!==s.mode&&n.mode==="count")particles=[];
      if(s.mode!==n.mode&&!(s.mode==="count"&&n.mode==="fight"))clearInput();s=n;guestAck=true;if(firstSync)syncGuestLook();
      if(refresh)renderMenu();
      if(s.readyPing){delete s.readyPing;if(!firstSync)readyUI.receive()}
      readMic();readStamps();for(const event of s.fx)if(event[0]>seen){seen=event[0];effect(...event.slice(1))}
    }else if(authority&&msg[0]==='I'){
      let a;try{a=JSON.parse(msg.slice(1))}catch{return}if(!Array.isArray(a)||!Number.isFinite(a[0])||!Number.isFinite(a[1]))return;
      const c=controls[1];c.x=clamp(a[0],-1,1);c.y=clamp(a[1],-1,1);
      if(a[2]==='ready'+s.load.kind+':'+s.load.need)flag(1);if(typeof a[2]==='string'&&/^emote[0-5]$/.test(a[2]))acceptStamp(1,+a[2][5]);if(typeof a[2]==='string'&&/^say[0-3]$/.test(a[2]))acceptLine(1,+a[2][3]);if(typeof a[2]==='string'&&/^skin[0-7]$/.test(a[2]))applyLook(1,+a[2][4]);if(typeof a[2]==='string'&&/^mod[0-2]$/.test(a[2]))applyMod(1,+a[2][3]);if(a[2]==='pause')pauseGame();if(s.mode==='fight'){if(isRing())c.held=a[3]===true;if((isRing()?ringActions:['dash','block','power']).includes(a[2]))c[a[2]]=true}
    }
  };
  friendRoom?.start();
}
if(online)setInterval(()=>{const now=performance.now();if(socket?.readyState===1){if(now-lastPacket>7000)socket.close();else{pingAt=now;send('?');if(authority)snapshot()}}},1500);
