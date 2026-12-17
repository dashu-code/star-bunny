const canStamp=i=>s.phase!=='lobby'&&(s.phase!=='count'||s.stage>0)&&!s.paused&&pilot(i)&&!isBot(pilot(i))&&(!s.stamps[i]||s.clock-s.stamps[i].at>=1.8);
function command(i,a){
 if(!s.roster[i]||!Array.isArray(a))return;
 const [x,y,cmd,k]=a;
 if(!Number.isFinite(x)||!Number.isFinite(y)||typeof cmd!=='string')return;
 if(s.phase==='dock'&&s.deck==='puzzle'&&cmd==='tile'+s.turn+':'+s.puzzle.rev){puzzleMove(i,k);return}
 if(s.phase==='dock'&&cmd==='vote'+s.turn){voteVoyage(i,k);return}
 if(cmd==='stamp'&&canStamp(i)&&Number.isInteger(k)&&k>=0&&k<6){s.stamps[i]={k,at:s.clock};dirty=true;return}
 if(s.phase==='lobby'){
  if(cmd==='skin'&&Number.isInteger(k)&&k>=0&&k<8&&s.skins[i]!==k){s.skins[i]=k;s.ready[i]=false;dirty=true}
  if(cmd==='ready'&&i&&k===s.rev){s.ready[i]=!s.ready[i];dirty=true}
 }else if(s.phase==='play'&&!s.paused&&pilot(i)&&!isBot(pilot(i))){
  const c=input[i];c.x=clamp(x,-1,1);c.y=clamp(y,-1,1);if(!mellow()&&['q','dash','guard'].includes(cmd))c[cmd]=true;
 }
}
function intent(cmd='',k=0){if(!netReady||me<0)return;const [x,y]=axes(),a=[x,y,cmd,k];if(host)command(0,a);else send('I'+JSON.stringify(a))}
function send(msg){if(ws?.readyState!==1||ws.bufferedAmount>=128000)return false;ws.send(msg);return true}
function sync(){if(online&&host&&netReady&&countPeople()>1)sendSnapshot();dirty=false}
function received(msg){
 if(msg==='!')return;
 if(msg==='full'){full=true;socketStatus=host?'房主页面已打开，请关闭重复窗口。':'四个席位已满或正在等待重连 · 稍后自动重试';return}
 if(msg[0]==='J'){me=Number(msg[1]);register(recovery);return}
 if('LBV'.includes(msg[0])){diskMsg(msg);return}
 if(msg[0]==='M'){
  const ids=msg.slice(1).split(',').map(Number);
  if(host){
   netReady=true;socketStatus='';
   for(const i of seats)if(s.roster[i]!==ids[i]){input[i]=blank();s.ready[i]=false;if(s.phase==='lobby')s.skins[i]=[0,2,3,6][i]}
   if(s.roster.join()!==ids.join()&&s.phase==='lobby')resetReady();
   s.roster=ids;sync();
  }else if(!ids[0]){netReady=false;socketStatus='等待房主连接 · 请保持页面开启';registered=''}
  return;
 }
 if(host&&msg[0]==='I'&&/^[123]$/.test(msg[1])){let a;try{a=JSON.parse(msg.slice(2))}catch{return}command(+msg[1],a)}
 if(!host&&msg[0]==='S'){
  const connected=netReady;
  s=JSON.parse(msg.slice(1));netReady=true;socketStatus='';
  if(s.readyPing){delete s.readyPing;if(connected)readyUI.receive()}
  if(s.phase==='lobby'&&!registered){registered='ok';if(pref>=0&&pref!==s.skins[me])intent('skin',pref)}
  if(s.phase==='end'&&!voyage()&&s.match!==lastRecord){const p=pilot(me);if(p&&!isBot(p))logRows([finishedRow(p)]);lastRecord=s.match}
 }
}
let lastRecord='';
function connect(){
 if(!online)return;
 const w=ws=friendRoom||new WebSocket('ws://'+location.host+location.pathname+'party');
 w.onopen=()=>{full=false;inFlight=false;registered='';seenAt=performance.now();if(!friendRoom)send('J'+ticket)};
 w.onmessage=e=>{if(ws!==w)return;seenAt=performance.now();received(e.data)};
 w.onclose=()=>{if(ws!==w)return;netReady=false;if(!full)socketStatus='连接中断 · 正在自动重连…';if(host&&active()){s.paused=true;input=seats.map(blank)}if(!friendRoom)setTimeout(connect,full?3800:1100)};
 friendRoom?.start();
}
if(online)setInterval(()=>{if(ws?.readyState===1){if(performance.now()-seenAt>7500)ws.close();else{send('?');if(host)sync()}}},1700);
