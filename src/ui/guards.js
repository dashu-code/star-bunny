// Only deliberate manual input goes through the hold timer. Disconnects can still freeze play immediately.
function bindPauseGuard({playing, paused, stop, resume, release, resumeLabel='继续游戏 (P)'}){
 const button=document.getElementById('pause'), holdMs=500, graceMs=1000;
 const label=document.body.classList.contains('touchDuel')?'按住暂停按钮 0.5 秒':'长按 P 或暂停按钮 0.5 秒';
 const chip=document.createElement('div'), message=document.createElement('span'), bar=document.createElement('i');
 chip.setAttribute('role','status');chip.hidden=true;
 chip.style.cssText='position:fixed;z-index:100;pointer-events:none;top:clamp(8px,2vh,22px);left:50%;transform:translateX(-50%);border:1px solid #84ffdb70;background:#10182df5;color:#edfffb;padding:9px 16px 11px;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px #0005;font:600 14px/1.3 system-ui;white-space:nowrap';
 bar.style.cssText='position:absolute;bottom:0;left:0;right:0;height:3px;background:#71ffce;transform-origin:left';
 chip.append(message,bar);document.body.append(chip);
 button.style.touchAction='none';button.style.userSelect='none';button.style.webkitTouchCallout='none';
 let owner=null, holdTimer, tipTimer, progress, suppressClick=false, hiddenAt=null, hideTimer;
 function clearHold(hint=false){
  clearTimeout(holdTimer);clearTimeout(tipTimer);owner=null;progress?.cancel();bar.hidden=true;
  if(hint&&playing()&&!document.hidden){
   message.textContent=label;chip.hidden=false;tipTimer=setTimeout(()=>chip.hidden=true,1100);
  }else chip.hidden=true;
 }
 function syncPause(){
  const title=paused()?resumeLabel:label+'暂停';
  button.title=title;button.setAttribute('aria-label',title);
  if(!playing())clearHold();
 }
 function begin(id){
  if(owner!==null||!playing()||document.hidden||document.querySelector('dialog[open]'))return;
  clearHold();owner=id;message.textContent='按住暂停 · 松开取消';chip.hidden=bar.hidden=false;
  progress=bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:holdMs,fill:'forwards'});
  holdTimer=setTimeout(()=>{
   clearHold();
   if(playing()&&!document.hidden&&!document.querySelector('dialog[open]'))stop();
  },holdMs);
 }
 function keyId(e){return e.code||(/^[pP]$/.test(e.key)?'KeyP':e.key)}
 window.addEventListener('keydown',e=>{
  const id=keyId(e);
  if(id!=='KeyP'&&!(id==='Enter'&&e.target===button))return;
  if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.target.isContentEditable||
     e.target.matches?.('input,textarea,select')||document.querySelector('dialog[open]'))return;
  if(!playing()&&!paused())return;
  e.preventDefault();if(e.repeat||document.hidden)return;
  if(paused())resume();else begin(id);
 });
 window.addEventListener('keyup',e=>{if(owner===keyId(e))clearHold(true)});
 button.addEventListener('blur',()=>{if(owner==='Enter')clearHold()});
 button.addEventListener('contextmenu',e=>e.preventDefault());
 button.addEventListener('pointerdown',e=>{
  if(e.button!==0||owner!==null)return;
  // A completed hold also generates a click on release. Never treat that click as Resume.
  suppressClick=!paused();if(suppressClick){e.preventDefault();begin(e.pointerId)}
 });
 button.addEventListener('pointermove',e=>{
  if(owner!==e.pointerId)return;
  const r=button.getBoundingClientRect(); // Touch may retain implicit capture outside the button.
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)clearHold();
 });
 for(const type of ['pointerleave','pointercancel','lostpointercapture'])button.addEventListener(type,e=>{if(owner===e.pointerId)clearHold()});
 window.addEventListener('pointerup',e=>{if(owner===e.pointerId)clearHold(true)},true);
 button.addEventListener('click',e=>{
  e.preventDefault();button.blur();
  if(suppressClick){suppressClick=false;return}
  if(paused())resume();else if(owner===null)clearHold(true);
 });
 function loseFocus(){clearHold();release()}
 window.addEventListener('blur',loseFocus);
 // Short focus changes (fullscreen, toolbar, switching back quickly) should not interrupt a room.
 document.addEventListener('visibilitychange',()=>{
  clearTimeout(hideTimer);
  if(document.hidden){
   loseFocus();hiddenAt=performance.now();
   hideTimer=setTimeout(()=>{if(document.hidden&&playing()){hiddenAt=null;stop()}},graceMs);
  }else{
   // Background timers may be suspended until the page becomes visible again.
   const elapsed=hiddenAt===null?0:performance.now()-hiddenAt;hiddenAt=null;
   if(elapsed>=graceMs&&playing())stop();
  }
 });
 syncPause();return syncPause;
}
// Commit on release only. Do not capture F, F11, Escape, or a plain keyboard click.
function bindScreenGuard(b,display=null){
 const tip=document.createElement('div');tip.hidden=true;tip.role='status';document.body.append(tip);
 tip.style.cssText='position:fixed;top:12%;left:50%;transform:translateX(-50%);padding:10px 19px;border:1px solid #9efae9;border-radius:12px;color:#eeffff;background:#0a1933;z-index:123;pointer-events:none;font:600 15px system-ui;white-space:nowrap';
 b.style.touchAction='none';b.style.userSelect='none';b.style.webkitTouchCallout='none';
 let down=null,start=0,timer,lock=0,busy=false;
 const full=()=>display?display.active:!!document.fullscreenElement;
 const title=()=>full()?'退出全屏':display?'进入横屏':'进入全屏';
 const reset=()=>{down=null;tip.hidden=true;clearTimeout(timer)};
 function label(){
  reset();b.title='长按 0.6 秒后松开'+title();b.setAttribute('aria-label',b.title);
  if(display)b.dataset.wide=String(full());
  if(!b.children.length)b.textContent=full()?'长按退出':'长按全屏';
 }
 function show(t,ms=1500){tip.hidden=false;tip.textContent=t;clearTimeout(timer);timer=setTimeout(reset,ms)}
 function begin(id){
  if(down!==null||busy||document.hidden||performance.now()<lock)return;
  down=id;start=performance.now();show('按住 0.6 秒 · 移出取消');clearTimeout(timer);
  timer=setTimeout(()=>show('松开'+title()+' · 移出取消',3500),600);
 }
 const inside=e=>{const r=b.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};
 async function end(id){
  if(down!==id)return;
  reset();b.blur();if(performance.now()-start<600){show(b.title);return}
  if(document.hidden||busy)return;busy=true;lock=performance.now()+900;
  try{
   if(display)await display.toggle();
   else if(document.fullscreenElement)await document.exitFullscreen();
   else await document.documentElement.requestFullscreen();
  }catch{show(display?'请横过手机再试':'请用 F11 切换浏览器全屏')}
  finally{busy=false}
 }
 b.oncontextmenu=b.onclick=e=>{e.preventDefault();b.blur()};
 b.onpointerdown=e=>{if(e.button===0&&e.isPrimary){e.preventDefault();begin(e.pointerId)}};
 b.onpointermove=e=>{if(e.pointerId===down&&!inside(e))reset()};
 b.onpointerleave=b.onpointercancel=e=>{if(e.pointerId===down)reset()};
 b.onpointerup=e=>{if(e.pointerId===down){if(inside(e))end(e.pointerId);else reset()}};
 b.onkeydown=e=>{if(e.code==='Enter'){e.preventDefault();e.stopPropagation();if(!e.repeat)begin('enter')}};
 b.onkeyup=e=>{if(e.code==='Enter')end('enter')};b.onblur=()=>{if(down==='enter')reset()};
 window.addEventListener('blur',reset);document.addEventListener('visibilitychange',reset);document.addEventListener('fullscreenchange',label);
 if(display){
  display.onchange=label;
  window.addEventListener('pagehide',()=>{if(display.onchange===label){display.onchange=null;display.close()}});
 }
 label();
}
