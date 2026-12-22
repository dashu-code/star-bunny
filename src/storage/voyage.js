function makeRun(mode){return {mode,seed:crypto.getRandomValues(new Uint32Array(1))[0]>>>1,done:0,loot:0,bank:mode===7?4:0,kills:0,seconds:0,lost:0,reroll:0,mods:Array(12).fill(0),guns:[0,0,0],path:0}}
function encodeRun(v,rev){return JSON.stringify([1,v.mode,rev,v.seed,v.done,v.loot,v.bank,v.kills,v.seconds,v.lost,v.reroll+(v.hack?2:0),...v.mods,...v.guns,v.path])}
function decodeRun(text,m){
 const a=JSON.parse(text);if(!Array.isArray(a)||a.length!==27||a.some(x=>!Number.isSafeInteger(x)||x<0||x>=1e15))throw Error('format');
 const [version,mode,rev,seed,done,loot,bank,kills,seconds,lost,reroll]=a,mods=a.slice(11,23),guns=a.slice(23,26),path=a[26],last=lastPort(m);
 if(version!==1||m!==mode||!rev||seed>2147483647||done>last||loot>1||loot&&(!done||done===last)||path>=2**done||reroll>3||guns.some(x=>x>5)||mods.some(x=>x>4)||mods.reduce((a,b)=>a+b,0)!==done-loot-+(done===last))throw Error('invalid');
 return {rev,v:{mode,seed,done,loot,bank,kills,seconds,lost,reroll:reroll%2,hack:reroll>1,mods,guns,path}};
}
const vDisk=!friendRoom&&host&&(online||practiceDisk),vSlots={},vKey=m=>'starBunny.expedition.1.'+(friendRoom?'friends.':vDisk?'disk.':'file.')+m;
const vSlot=()=>vSlots[s.mode];
function vStatus(a,msg){a.msg=msg;view='';dirty=true}
async function vIO(m,body){
 const opt={headers:{'X-Bunny-Book':'1'},cache:'no-store'};
 if(body)Object.assign(opt,{method:'POST',body,keepalive:true});
 const r=await fetch('records/voyage'+m,opt);if(!r.ok)throw Error('disk');return await r.text();
}
async function readVoyage(m){
 const a=vSlots[m]={rev:0,disk:0,loading:true,msg:'读取进度…',queue:Promise.resolve()};
 try{
  let copy='';try{copy=localStorage.getItem(vKey(m))||''}catch{}
  const disk=vDisk?await vIO(m):'';
  if(disk){Object.assign(a,decodeRun(disk,m));a.disk=a.rev}
  // A browser-only checkpoint is used offline. A newer mirror from an interrupted write
  // is safe to resume only when it was based on the current disk revision.
  if(copy){try{const [parent,text]=JSON.parse(copy),local=decodeRun(text,m);if(local.rev>a.rev&&(!vDisk||parent===a.disk)){Object.assign(a,local);a.recovered=vDisk}}catch{if(!disk)throw Error('copy')}}
  vStatus(a,a.recovered?'已找回浏览器备份':vDisk?'本机存档':friendRoom?'房主存档 · 同步见「我的」':'仅存当前浏览器');
 }catch{a.block=true;vStatus(a,'读取失败 · 请重启存档窗口')}
 finally{a.loading=false}
}
function checkpoint(){
 if(!host)return;
 const m=s.mode,a=vSlots[m];if(!a||a.block||a.loading)return;
 const rev=a.rev=Math.max(Date.now(),a.rev+1),data=encodeRun(s.v,rev);a.v=decodeRun(data,m).v;
 // Keep the newest queued data tied to the last acknowledged disk revision.
 a.latest=data;
 const mirror=()=>{try{localStorage.setItem(vKey(m),JSON.stringify([a.disk,a.latest]));return true}catch{return false}};
 const mirrored=mirror();
 if(!vDisk){vStatus(a,mirrored?'已保存到此浏览器':'保存失败 · 不要关闭页面');return}
 vStatus(a,'保存中…');
 a.queue=a.queue.then(async()=>{
  if(a.block)return;
  const ans=await vIO(m,a.disk+':'+data);
  if(ans==='conflict'){a.block=true;vStatus(a,'另一个窗口已存档 · 本窗口停写');note(a.msg);return}
  if(ans!=='ok')throw Error('write');a.disk=rev;
  mirror();if(a.rev===rev)vStatus(a,'已保存到本机')
 }).catch(()=>{if(a.rev===rev){vStatus(a,mirrored?'磁盘失败 · 仅浏览器备份':'保存失败 · 不要关闭页面');note(a.msg)}});
}
