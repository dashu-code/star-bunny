const key='starBunny.party.'+(friendRoom?'friends.':'')+(!online?'practice':host?'host':'guest');
let cache=new Map(),logBuffer='',saveInfo=friendRoom?'好友房 · 战绩仅保存在当前浏览器':online?'正在连接房间存档…':'本地练习 · 战绩仅保存在当前浏览器',registered='',inFlight=false;
function validRow(r){return Array.isArray(r)&&r.length===7&&/^[a-f0-9]{24}$/.test(r[0])&&r.slice(1).every(n=>Number.isSafeInteger(n)&&n>=0)&&r[1]<1e15&&r[2]<6&&r[3]<=(r[2]===1?2:1)&&r[4]<1e6&&r[5]<8&&r[6]>0&&r[6]<=4}
function readCache(){try{for(const row of JSON.parse(localStorage.getItem(key)||'[]'))if(validRow(row))cache.set(row[0],row)}catch{}}
function logRows(rows){readCache();for(const row of rows)if(validRow(row))cache.set(row[0],row);try{localStorage.setItem(key,JSON.stringify([...cache.values()]))}catch{saveInfo='浏览器未能写入战绩'}if($('book').open)showLog();if(s.phase==='lobby')view=''}
readCache();
// The practice launcher serves local disk saves even when there is no LAN relay.
const practiceDisk=role==='practice'&&location.hostname==='127.0.0.1';
let localQueue=Promise.resolve();
function practiceSync(row){
 if(!practiceDisk)return;
 localQueue=localQueue.then(async()=>{
  const opt={headers:{'X-Bunny-Book':'1'},cache:'no-store'};
  if(row)Object.assign(opt,{method:'POST',body:JSON.stringify(row),keepalive:true});
  const response=await fetch('records/party',opt);if(!response.ok)throw Error();
  const txt=await response.text();if(!row&&txt)logRows(txt.split('\n').map(r=>JSON.parse(r)));
  saveInfo='本地练习 · 已同步到本机磁盘';
 }).catch(()=>saveInfo='磁盘同步失败，请保持自动存档窗口开启。').finally(()=>{if($('book').open)showLog();if(s.phase==='lobby')view=''});
}
practiceSync();
function finishedRow(p){return [s.match,s.endedAt,s.mode,s.draw?2:+s.winners.includes(p.i),p.score,p.skin,s.p.length]}
function saveResults(){
 s.endedAt=Date.now();if(online&&!friendRoom)saveInfo='正在同步本场成绩…';
 for(const p of s.p)if(p.id){
  const row=finishedRow(p);if(p.i===me){logRows([row]);practiceSync(row)}
  if(online&&!friendRoom)send('R'+p.i+p.id+':'+JSON.stringify(row));
 }
}
function register(id){if(friendRoom||inFlight||ws?.readyState!==1)return;inFlight=true;logBuffer='';send('B'+(host?'':id))}
function diskMsg(msg){
 if(msg[0]==='L'){logBuffer+=msg.slice(1);return}
 if(msg[0]==='V'){saveInfo=host?'本场已同步到本机磁盘':'本场已备份到房主电脑'}
 if(msg[0]==='B'){
  inFlight=false;
  if(msg==='B-'){saveInfo='本次恢复次数已用完，请刷新页面后重试。'}else if(msg==='B?'){saveInfo='此房主没有该码的记录，请核对后重试。'}
  else if(msg==='B!'){saveInfo='磁盘同步失败，请保留浏览器存档。'}
  else{
   if(!host){recovery=msg.slice(1);try{localStorage.setItem('starBunny.party.code',recovery)}catch{}}
   saveInfo=host?'小队战绩独立存档 · 已连接本机磁盘':'新战绩按恢复码备份至房主电脑，换地址后可输入旧码找回。请自行保存此码。';
   try{if(logBuffer)logRows(logBuffer.split('\n').filter(Boolean).map(r=>JSON.parse(r)))}catch{saveInfo='未能读取备份'}
  }
 }
 if($('book').open)showLog();
}
