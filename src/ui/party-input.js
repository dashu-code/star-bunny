function showLog(){
 const rows=[...cache.values()].sort((a,b)=>b[1]-a[1]);$('saveInfo').textContent=saveInfo;$('code').textContent=recovery;$('recovery').hidden=host||!!friendRoom;
 $('summary').textContent=modeNames.slice(0,6).map((name,i)=>{const a=rows.filter(r=>r[2]===i),w=a.filter(r=>r[3]===1).length,d=a.filter(r=>r[3]===2).length;return i>=3?`${name} ${a.length}场 · 最佳 ${bestFor(i)} 分`:`${name} ${w}胜 ${a.length-w-d}负${d?' '+d+'平':''}`}).join('　');
 const list=$('history');list.replaceChildren();if(!rows.length)list.textContent='完成一场小队短局后记录战绩，与双人对抗分开。';
 for(const row of rows.slice(0,30)){const [,at,m,won,val,skin,n]=row,el=document.createElement('div');el.textContent=`${new Date(at).toLocaleString()}　${modeNames[m]} · ${n}人　${looks[skin][0]}　${m>=3?'合作冲分':won===2?'平':won?'胜':'负'}　${val}${m===1?'秒':'分'}`;list.append(el)}
}
function axes(){
 if(finger&&pilot(me)){
  const a=pilot(me),dx=finger.x-a.x,dy=s.mode===5?0:finger.y-a.y,d=Math.max(Math.hypot(dx,dy),24);return [dx/d,dy/d]
 }
 const held=(x,y)=>+(keys.has(x)||keys.has(y));return [held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),held('KeyS','ArrowDown')-held('KeyW','ArrowUp')];
}
function pause(){if(!host||!active())return;s.paused=!s.paused;input=seats.map(blank);keys.clear();finger=null;dirty=true;syncPause();if(online)sync()}
const syncPause=bindPauseGuard({playing:()=>host&&active()&&!s.paused,paused:()=>host&&active()&&s.paused,stop:pause,resume:pause,release:()=>{keys.clear();finger=null;if(active())intent()}});
// 大厅已选好具体玩法，准备页默认只展示当前项目。房主可原地切换，不重连。
function modePicker(open){
 $('lobby').classList.toggle('single',!open);
 $('families').hidden=!open;
 view='';
 $('chooseMode').hidden=!host||!!friendRoom;
 $('chooseMode').setAttribute('aria-expanded',String(open));
 $('chooseMode').textContent=open?'收起选择':'切换玩法';
}
// 开局后断线由 AI 接管，星级目标仍按实际出发人数计算。
const teamSize=()=>s.phase==='lobby'?seats.filter(inLine).length:s.p.length;
const teamContext=()=>[s.mode,partyGrade(s),teamSize()].join(':');
function openTeamBook(){
 if(active()&&!s.paused)return note(host?'请先长按 P 暂停，再查看手册':'请房主先暂停，再查看手册');
 showHandbook({friends:!!friendRoom,scope:'party',selected:'party/'+s.mode,grade:partyGrade(s),count:teamSize(),context:teamContext()});
}
function bind(){
 modePicker(host&&!friendRoom&&initialRoute.choice===null);
 $('chooseMode').onclick=()=>modePicker($('families').hidden);
 $('abandon').onclick=()=>{if(confirm(rift()?'结束这趟速递并返回大厅？本局不存档。':'返回大厅？短局不计战绩，远征保留至本站出发前。'))goLobby()};
 bindScreenGuard($('full'));
 $('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'已静音':'音效';initAudio();tone(740)};
 $('hush').onclick=()=>{quiet=!quiet;$('hush').textContent=quiet?'已屏蔽':'屏蔽 M'};
 $('back').onclick=()=>{location.hash='home'};
 $('help').onclick=openTeamBook;bindHelpKey(openTeamBook);$('logBtn').onclick=()=>{showLog();$('book').showModal()};
 document.querySelectorAll('dialog').forEach(d=>d.querySelector('button').onclick=()=>d.close());
 $('restore').onclick=()=>{const id=prompt('输入同一房主电脑下的派对恢复码，记录只合并不清除。')?.trim().toLowerCase();if(!id)return;if(!/^[a-f0-9]{16}$/.test(id)||!netReady){$('saveInfo').textContent='请连接房主，并输入正确的 16 位恢复码。';return}register(id)};
 if(host&&online&&links)for(const url of links.split('|'))$('addresses').add(new Option(url+'#party',url+'#party'));
 $('copy').onclick=invite;
 [...$('families').children].forEach((b,i)=>b.onclick=()=>{option('mode',lastChoice[i]);b.blur()});
 modeNames.forEach((name,i)=>{const b=button('',()=>{option('mode',i);modePicker(false);$('chooseMode').focus({preventScroll:true})});b.style.setProperty('--c',accents[i]);b.innerHTML=`<canvas width="752" height="272"></canvas><b>${name}<em>${tips[i][0]}</em></b><span>${tips[i][1]}</span>`;if(i<6)cover(b.firstChild,i);$('modes').append(b)});
 looks.forEach(([name,c],i)=>{const b=button('',()=>{pref=i;try{localStorage.setItem('starBunny.party.look',i)}catch{}intent('skin',i)});b.style.setProperty('--c',c);b.innerHTML=`<canvas width="150" height="120"></canvas>${name}`;b.title=powers[i][0];thumb(b.firstChild,i);$('skins').append(b)});
 $('start').onclick=()=>{initAudio();if(!netReady)return;if(host)start();else intent('ready',s.rev);$('start').blur()};
 for(const [id,cmd] of [['dash','dash'],['shield','guard'],['ability','q']])$(id).onclick=()=>intent(cmd);
 reactions.forEach((r,k)=>{const b=button('',()=>intent('stamp',k));b.innerHTML=(k+1)+faceArt(k);b.title=r.word;$('faces').append(b)});
 for(const i of seats)$('emotes').append(document.createElement('div'));
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;
  const k=e.code;if(k==='KeyM'&&!e.repeat)$('hush').click();
  if(k==='Enter'&&s.phase==='lobby'&&document.activeElement===document.body&&!e.repeat)$('start').click();
  if(/^Digit[1-6]$/.test(k)&&!e.repeat)intent('stamp',+k[5]-1);
  if(!active()||!['Space','ShiftLeft','ShiftRight','KeyQ','KeyE','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))return;
  e.preventDefault();if(e.repeat||mellow()&&/^(Space|Shift|Key[QE])/.test(k))return;keys.add(k);initAudio();intent(({KeyQ:'q',KeyE:'guard',Space:'dash',ShiftLeft:'dash',ShiftRight:'dash'})[k]||'');
 });
 addEventListener('keyup',e=>{if(keys.delete(e.code))intent()});

 const point=e=>{const box=C.getBoundingClientRect();finger={x:(e.clientX-box.left)*W/box.width,y:(e.clientY-box.top)*H/box.height,id:e.pointerId}};
 C.onpointerdown=e=>{C.setPointerCapture(e.pointerId);point(e);intent()};C.onpointermove=e=>{if(finger?.id===e.pointerId)point(e)};C.onlostpointercapture=C.onpointercancel=()=>{finger=null;intent()};
}
