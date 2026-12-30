function axes(){const c=controls[me];if(finger){const p=s.p[me],dx=finger.x-p.x,dy=finger.y-p.y,len=Math.max(24,Math.hypot(dx,dy));c.x=dx/len;c.y=dy/len}
else{const key=(a,b)=>+(keys.has(a)||keys.has(b));c.x=key('ArrowRight','KeyD')-key('ArrowLeft','KeyA');c.y=key('ArrowDown','KeyS')-key('ArrowUp','KeyW')}if(isRing())ringAxis(c)}
function skill(k){if(s.mode!=='fight')return;axes();if(me)input(k);else controls[0][k]=true}
const moveKeys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'];
window.addEventListener('keydown',e=>{if($('info').open||$('garage').open||$('career').open||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.code;


  if(!live()){if(k==='Enter'&&!e.repeat&&document.activeElement===document.body){e.preventDefault();$('go').click()}return}
  if(ringKey(e))return;
  if(moveKeys.includes(k)||['Space','ShiftLeft','ShiftRight','KeyE','KeyQ'].includes(k)){e.preventDefault();if(e.repeat)return;initAudio();if(moveKeys.includes(k)){keys.add(k);axes();input()}else skill(k==='KeyQ'?'power':k==='KeyE'?'block':'dash')}
});
window.addEventListener('keyup',e=>{keys.delete(e.code);if(moveKeys.includes(e.code)||isRing()&&ringSlashKeys.includes(e.code)){axes();input()}});

function point(e){
 const r=C.getBoundingClientRect(),y=(e.clientY-r.top)*H/r.height;
 // 只还原场内拖动；底部招式仍按屏幕七等分命中。
 finger={x:(e.clientX-r.left)*W/r.width,y:isRing()?ringFieldY(y):y,id:e.pointerId};
}
C.onpointerdown=e=>{if(isRing()?ringTouch(e):hitPowerBar(e))return;if(live()){point(e);C.setPointerCapture(e.pointerId)}};C.onpointermove=e=>{if(finger?.id===e.pointerId)point(e)};C.onlostpointercapture=C.onpointercancel=e=>{if(isRing())return ringRelease(e);finger=null;axes();input()};
$('cast').onpointerdown=()=>skill('power');$('rush').onpointerdown=()=>skill('dash');$('block').onpointerdown=()=>skill('block');
