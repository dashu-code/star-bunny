// Each player has their own local history. Only new 2P results go to their room backup.
const track=friendRoom?'friends':vectorGame?'solo':online?'lan':'practice';
const trackName=friendRoom?'双人好友房':vectorGame?'极夜疾驰 · AI 对战':online?'双人联机':'本地陪练';
const bookKey='starBunny.career.'+track+(online?'.'+me:'');
const bookVersion=1;
let book,saveFailed=false,invalidBook=false,sessionDone='',joined='';
function uniqueMatch(){
 const bytes=new Uint8Array(12);crypto.getRandomValues(bytes);return Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
}
function parseBook(raw){
 const obj=JSON.parse(raw);const whole=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 if(!obj||obj.game!=='starBunny'||obj.schema!==bookVersion||obj.track!==track||!Array.isArray(obj.base)||obj.base.length!==2||!obj.base.every(n=>whole(n,1e9))||!Array.isArray(obj.rows))throw Error('wrong book');
 const seen=new Set();
 for(const row of obj.rows){
  if(!Array.isArray(row)||row.length!==8)throw Error('row');
  const [id,time,w,l,need,k,level,skin]=row;
  if(typeof id!=='string'||!/^[a-f0-9]{24}$/.test(id)||seen.has(id)||!whole(time,8640000000000000)||!whole(need,5)||!need||!whole(w,need)||!whole(l,need)||Math.max(w,l)!==need||w===l||!whole(k,circuits.length-1)||!whole(level,2)||!whole(skin,7))throw Error('format');
  seen.add(id);
 }
 return {game:'starBunny',schema:bookVersion,track,base:obj.base,rows:obj.rows};
}
function combine(a,b){
 const ids=new Set(a.rows.map(row=>row[0]));
 return {...a,base:a.base.map((n,i)=>Math.max(n,b.base[i])),rows:a.rows.concat(b.rows.filter(row=>!ids.has(row[0]))).sort((x,y)=>x[1]-y[1])};
}
function totals(){const t=book.base.slice();for(const row of book.rows)t[+(row[2]<row[3])]++;return t}
function persistBook(){
 saveFailed=true;
 try{
  if(invalidBook)return;
  localStorage.setItem(bookKey,JSON.stringify(book));saveFailed=false;
  if(vectorGame)localStorage.setItem('rushRecord',JSON.stringify(totals()));
 }catch{}
}
function loadBook(){
 // Older AI releases saved just the two totals. Never re-add them on later launches.
 book={game:'starBunny',schema:bookVersion,track,base:vectorGame?record.slice():[0,0],rows:[]};
 try{
  const raw=localStorage.getItem(bookKey);
  if(raw!==null){try{book=parseBook(raw)}catch{invalidBook=saveFailed=true}}
  else persistBook();
  joined=sessionStorage.getItem(bookKey+'.playing')||'';
 }catch{saveFailed=true}
}
function syncBook(){
 try{const raw=localStorage.getItem(bookKey);if(raw)book=combine(book,parseBook(raw))}catch{saveFailed=true}
}
function recordMatch(){
 if(!book)return;
 if(live()||s.mode==='pause'){
  if($('career').open)$('career').close();
  if(s.matchId&&joined!==s.matchId){joined=s.matchId;try{sessionStorage.setItem(bookKey+'.playing',joined)}catch{}}
 }
 if(s.mode!=='result'||!s.matchId||s.matchId===sessionDone||s.wins[s.winner]!==s.need||joined!==s.matchId)return;
 sessionDone=s.matchId;syncBook();
 if(book.rows.some(row=>row[0]===s.matchId))return;
 book.rows.push([s.matchId,Date.now(),s.wins[me],s.wins[1-me],s.need,s.kind,vectorGame?difficulty:0,look(me)]);
 persistBook();careerLabel();diskSync();
 if(online&&!friendRoom&&!me)send('R'+JSON.stringify([s.matchId,Date.now(),s.wins[1],s.wins[0],s.need,s.kind,0,look(1)]));
}
function careerLabel(){
 const [w,l]=totals();$('best').textContent=`${w} 胜 ${l} 负`+(saveFailed?' !':'');
 $('bookBtn').title=saveFailed?'战绩未能保存，请先导出备份':'查看历史战绩、导入或导出';
 $('bookBtn').setAttribute('aria-label',`${trackName}历史战绩，${w} 胜 ${l} 负`);
 if(vectorGame)record=[w,l];
}
function showBook(){
 const [w,l]=totals(),n=w+l,old=book.base[0]+book.base[1];careerLabel();
 $('careerType').textContent=trackName+'　/　MATCH LOG';
 $('careerScore').innerHTML=[['胜场',w],['败场',l],['胜率',n?(w*100/n).toFixed(1)+'%':'—'],['总场次',n]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('');
 $('careerCount').textContent='最近 '+Math.min(book.rows.length,30)+' 场 · 只计完整比赛';
 const list=$('careerRows');list.replaceChildren();
 if(!book.rows.length)list.textContent=old?'已保留旧版总战绩。下一场开始记录明细。':'打完第一场比赛后，战绩就会出现在这里。';
 for(const [,tm,x,y,need,k,level,skin] of book.rows.slice(-30).reverse()){
  const row=document.createElement('div'),d=new Date(tm),num=n=>String(n).padStart(2,'0');row.className=x>y?'victory':'loss';
  const when=`${d.getFullYear()}/${num(d.getMonth()+1)}/${num(d.getDate())} ${num(d.getHours())}:${num(d.getMinutes())}`;
  row.innerHTML=`<b>${x>y?'胜':'负'}</b><strong>${x} : ${y}</strong><span>${circuits[k].name}<small>${seriesName(need)}</small></span><span>${looks[skin][0]}<small>${vectorGame?levels[level]+' AI':online?'联机':'陪练'}</small></span><time>${when}</time>`;
  list.append(row);
 }
 $('diskStatus').textContent=diskText;
 $('careerNote').textContent=(saveFailed?'浏览器保存失败，请检查备份。':friendRoom?'换设备前请在大厅「我的」绑定账号并确认已同步。':diskMode?'换电脑前请导出。直接打开旧 HTML 的战绩可从那里导出后在本页导入。':guestMode?'仅本房主的新对局可用恢复码找回。换地址后点「输入旧码」，请勿分享恢复码。':'首次换到自动存档版前，先导出本页记录，在新版中导入。')+(old?` 含旧版 ${book.base[0]} 胜 ${book.base[1]} 负。`:'');
}
function mergeBackup(raw){
 const backup=parseBook(raw);syncBook();const before=totals().reduce((a,b)=>a+b,0);
 book=combine(book,backup);persistBook();diskSync();showBook();return totals().reduce((a,b)=>a+b,0)-before;
}
function initBook(){
 loadBook();careerLabel();initDisk();
 const openBook=()=>{if(active())return;syncBook();$('bookNotice').textContent='';showBook();$('career').showModal()};
 $('bookBtn').onclick=openBook;if(vectorGame)$('endBook').onclick=openBook;
 $('careerClose').onclick=()=>$('career').close();$('career').onclose=()=>document.activeElement?.blur();
 $('outBook').onclick=()=>{
  syncBook();const url=URL.createObjectURL(new Blob([JSON.stringify(book)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download=`兔兔战绩-${trackName}-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  $('bookNotice').textContent='已请求下载，请保管好 JSON 备份。';
 };
 $('inBook').onclick=()=>$('bookFile').click();
 $('bookFile').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{if(f.size>6*1024*1024)throw Error();const added=mergeBackup(await f.text());$('bookNotice').textContent=`合并完成，新增 ${added} 场。`}
  catch{$('bookNotice').textContent='文件无效，请选择同一对战类型的战绩备份。'}
 };
 window.addEventListener('storage',e=>{if(e.key===bookKey){syncBook();careerLabel();if($('career').open)showBook()}});
}
// Browser data is merged with the local launcher's append-only records, never cleared.
const diskMode=!friendRoom&&location.hostname==='127.0.0.1'&&location.pathname.includes('/host/')&&!me;
const guestMode=!friendRoom&&online&&me===1;
let diskQueue=Promise.resolve(),diskText='',guestLog='',guestId='',requestedId='',guestSaved='';
const guestKey='starBunny.recovery.2p';
function diskStatus(text){diskText=text;if($('career').open)$('diskStatus').textContent=text}
function mergeLines(data){
 const other={game:'starBunny',schema:1,track,base:[0,0],rows:[]};
 for(const raw of data.split('\n')){
  if(!raw)continue;
  const row=JSON.parse(raw);
  if(row.length===2)other.base=other.base.map((n,i)=>Math.max(n,row[i]));else other.rows.push(row);
 }
 syncBook();book=combine(book,parseBook(JSON.stringify(other)));persistBook();careerLabel();
 if($('career').open)showBook();
}
function diskSync(restore=false){
 if(!diskMode)return;
 const headers={'X-Bunny-Book':'1'},url='records/'+track;
 diskStatus('正在同步磁盘存档…');
 diskQueue=diskQueue.then(async()=>{
  if(restore){const res=await fetch(url,{headers,cache:'no-store'});if(!res.ok)throw Error();mergeLines(await res.text())}
  const rows=book.rows.slice();if(book.base.some(Boolean))rows.unshift(book.base);
  if(rows.length){
   const body=rows.map(row=>JSON.stringify(row)).join('\n');
   const res=await fetch(url,{method:'POST',headers,body,keepalive:body.length<60000});
   if(!res.ok||await res.text()!=='ok')throw Error();
  }
  diskStatus('已同步到本机磁盘 · 重启或换端口后自动合并');
 }).catch(()=>diskStatus('磁盘同步失败，请确认启动窗口仍开着，或先导出战绩。'));
}
function askGuest(id){
 if(!guestMode||!/^[a-f0-9]{16}$/.test(id)||requestedId||socket?.readyState!==1)return;
 guestLog='';requestedId=id;send('B'+id);diskStatus('正在连接室友存档…');
}
function guestConnect(){
 if(!guestMode)return;requestedId='';
 try{guestId=localStorage.getItem(guestKey)||guestId}catch{}
 if(!/^[a-f0-9]{16}$/.test(guestId))guestId=uniqueMatch().slice(0,16);
 askGuest(guestId);
}
function guestMessage(msg){
 if(!guestMode)return false;
 if(msg[0]==='L'){guestLog+=msg.slice(1);return true}
 if(msg[0]==='V'){guestSaved=msg.slice(1);diskStatus('本场已备份到房主电脑 · 换地址时用恢复码找回');return true}
 if(msg[0]!=='B')return false;
 const id=requestedId;requestedId='';
 if(!id||msg!=='B'+id){diskStatus('房间备份不可用，请先导出战绩。');return true}
  if(id!==guestId&&!guestLog){$('bookNotice').textContent='此房主没有该恢复码的记录，请核对后重试。';askGuest(guestId);return true}
 if(id!==guestId)$('bookNotice').textContent='已合并该恢复码的记录。';
 try{
  if(guestLog)mergeLines(guestLog);guestId=id;$('restoreCode').textContent=id;
  try{localStorage.setItem(guestKey,id)}catch{}
  diskStatus('本房间的新对局会备份到房主电脑，请记下你的恢复码。');
 }catch{diskStatus('存档读取失败，请导出当前记录。')}
 return true;
}
function initDisk(){
 $('guestRestore').hidden=!guestMode;
 $('restoreBtn').onclick=()=>{
  const code=prompt('输入你在同一房主电脑上的 16 位恢复码。只会合并，不会删除现有记录。');if(!code)return;
  const id=code.trim().toLowerCase();if(!/^[a-f0-9]{16}$/.test(id)||socket?.readyState!==1||requestedId){diskStatus('请连接房间后输入有效的 16 位恢复码。');return}
  askGuest(id);
 };
 if(friendRoom)diskStatus('好友房 · 同步状态见大厅「我的」');
 else if(diskMode)diskSync(true);
 else if(!online)diskStatus('浏览器存档 · 推荐使用“'+(vectorGame?'双击AI对战':'双击陪练')+'-自动存档.cmd”启用磁盘备份。');
}
