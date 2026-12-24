(() => {
  if(/\/host\/[^/]+$/.test(location.pathname))document.getElementById('hubBack').href=location.hash==='#practice'?'practice#home':'./#home';
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const stage = canvas.parentElement;
  const shade = document.getElementById('shade');
  const startBtn = document.getElementById('start');
  const titleEl = document.getElementById('title');
  const descEl = document.getElementById('desc');
  const mascotEl = document.getElementById('mascot');
  const bestEl = document.getElementById('best');
  const pauseBtn = document.getElementById('pause');
  const soundBtn = document.getElementById('sound');
  const H = 720, ROUND_SECONDS = 28, margin = 34;
  let W = 480, travel = 1, sprite = 1, scenery, catchTime = 0, hitTime = 0, tilt = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let dpr = 1, state = 'ready', last = 0;
  let elapsed = 0, score = 0, lives = 3, best = 0;
  let level = 1, roundTime = ROUND_SECONDS, missionGoal = 8, missionCount = 0, clearedRounds = 0;
  let shield = 0, magnet = 0, slow = 0, dashTime = 0, dashCooldown = 0, invuln = 0;
  let combo = 0, comboTimer = 0, nearMisses = 0;
  let player = { x: W / 2, y: H - 100, r: 25, vx: 0 };
  let items = [], particles = [], stars = [], keys = new Set();
  let pointerX = null, previousPointerX = null, lastDir = 1, spawnClock = 0, shake = 0;
  let toast = { text: '', time: 0, max: 1, color: '#fff' };
  let audioCtx = null, soundOn = true;
  let grade = readGrade('classic');
  const recordKey = () => grade === 1 ? 'starBunnyBest' : 'starBunnyBest.' + grade;
  const bar = document.getElementById('gradeBar');
  const displayGrade = gradeControl(bar, gradeNames, n => {
    if (state !== 'ready' && state !== 'over') return;
    grade = n; writeGrade('classic', n); loadGrade();
  });
  function loadGrade() {
    best = 0;
    try { best = Number(localStorage.getItem(recordKey()) || 0); } catch (_) {}
    bestEl.textContent = best;
    missionGoal = challenge[grade].order;
    displayGrade('难度', grade, gradeNote('classic', grade));
  }
  loadGrade();
  const help = document.getElementById('manualBtn');
  help.onclick = () => { if (state !== 'playing') showHandbook({scope:'classic',selected:'classic',grade}); };
  bindHelpKey(help.onclick);
  try {
    soundOn = localStorage.getItem('starBunnySound') !== 'off';
  } catch (_) {}
  updateSoundButton();

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const old = W, oldTravel = travel;
    W = H * rect.width / rect.height;
    // 矮横屏仍用同一个接星世界；等比放大角色和物件，碰撞半径同步。
    sprite = Math.min(1.56, Math.max(1, 424 / rect.height));
    // 固定掉落高度。只把可移动轨道变宽，角色、判定半径和道具仍是正圆。
    travel = (W - 2 * margin) / (480 - 2 * margin);
    const remap = x => margin + (x - margin) * travel / oldTravel;
    player.x = remap(player.x); player.vx *= travel / oldTravel;
    for (const o of items) {
      o.x = Math.max(o.r, Math.min(W-o.r, remap(o.x)));
      o.vx *= travel / oldTravel;
    }
    for (const p of particles) p.x = remap(p.x);
    for (const s of stars) s.x *= W / old;
    pointerX = previousPointerX = null;
    dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4800000/(rect.width*rect.height)));
    canvas.width = Math.round(rect.width*dpr); canvas.height = Math.round(rect.height*dpr);
    const scale = canvas.height / H;
    ctx.setTransform(scale,0,0,scale,0,0); scenery = null;
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  for (let i = 0; i < 95; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.7 + .35, s: Math.random() * 19 + 7, a: Math.random() * .65 + .2, phase: Math.random() * 7 });

  function playTone(freq = 520, duration = .09, wave = 'sine', volume = .035) {
    if (!soundOn) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!audioCtx) audioCtx = new Audio();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(volume, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + duration);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + duration);
    } catch (_) {}
  }
  function updateSoundButton() {
    soundBtn.textContent = soundOn ? '🔊' : '🔇';
    soundBtn.title = soundOn ? '关闭音效' : '开启音效';
    soundBtn.setAttribute('aria-label', soundBtn.title);
  }
  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    try { localStorage.setItem('starBunnySound', soundOn ? 'on' : 'off'); } catch (_) {}
    updateSoundButton();
    if (soundOn) playTone(660, .08);
  });

  function showToast(text, color = '#fff', duration = 1.2) {
    toast = { text, color, time: duration, max: duration };
  }
  function showOverlay(title, description, mascot, buttonText, tinyText) {
    bar.hidden = state === 'paused';
    help.disabled = false; shade.inert = false;
    titleEl.textContent = title;
    descEl.textContent = description;
    mascotEl.textContent = state === 'paused' ? 'MOONPORT　/　PAUSE' : 'MOONPORT　/　LOG';
    startBtn.textContent = buttonText;
    const tiny = document.querySelector('.tiny');
    if (tinyText) tiny.innerHTML = tinyText;
    shade.classList.remove('hidden');
  }
  function reset() {
    score = 0; lives = 3; elapsed = 0; level = 1; roundTime = ROUND_SECONDS; missionGoal = challenge[grade].order; missionCount = 0; clearedRounds = 0;
    shield = 0; magnet = 0; slow = 0; dashTime = 0; dashCooldown = 0; invuln = 0;
    combo = 0; comboTimer = 0; nearMisses = 0; spawnClock = .35; shake = 0;
    items = []; particles = []; toast.time = 0; keys.clear(); pointerX = null; previousPointerX = null; lastDir = 1;
    catchTime = hitTime = tilt = 0;
    player.x = W / 2; player.vx = 0; state = 'playing'; pauseBtn.disabled = false;
    shade.classList.add('hidden'); last = performance.now(); playTone(620, .12);
  }
  function endGame() {
    state = 'over'; syncPause(); pauseBtn.disabled = true; keys.clear(); pointerX = null;
    const isBest = score > best;
    if (isBest) {
      best = score; bestEl.textContent = best;
      try { localStorage.setItem(recordKey(), String(best)); } catch (_) {}
    }
    playTone(isBest ? 880 : 220, .28, isBest ? 'triangle' : 'sawtooth', .045);
    const minutes = Math.floor(elapsed / 60), seconds = Math.floor(elapsed % 60).toString().padStart(2, '0');
    showOverlay(isBest ? '新纪录！太厉害啦！' : '本次航行结束', `${gradeNames[grade]} · 得分 ${score} · 坚持 ${minutes}:${seconds} · 完成 ${clearedRounds} 段订单${isBest ? '。兔兔刷新了自己的纪录！' : '。再来一局，把连击和订单都冲高吧！'}`, isBest ? '🐰✨' : '🐰💫', '再玩一次', '电脑：← → 移动，Shift / 空格冲刺，长按 P 或暂停按钮 0.5 秒暂停<br>手机：滑动或按左右键，点 ⚡ 冲刺');
  }
  function startOrResume() {
    if (manualBook.open || state === 'playing') return;
    shade.inert = true; help.disabled = true;
    if (state === 'paused') {
      state = 'playing'; syncPause(); shade.classList.add('hidden'); pauseBtn.textContent = 'Ⅱ'; last = performance.now(); return;
    }
    reset();
  }
  startBtn.addEventListener('click', startOrResume);
  function togglePause() {
    if (state === 'playing') {
      state = 'paused'; syncPause(); keys.clear(); pointerX = null; pauseBtn.textContent = '▶';
      showOverlay('暂停一下', `当前得分 ${score} · 第 ${level} 航段 · 连击 ${combo}`, '🐰☕', '继续游戏', '点按钮继续，或按 P 回到航行');
    } else if (state === 'paused') startOrResume();
  }
  // Only deliberate manual input goes through the hold timer. Disconnects can still freeze play immediately.
function bindPauseGuard({playing, paused, stop, resume, release, resumeLabel='继续游戏 (P)'}){
 const button=document.getElementById('pause'), holdMs=500, graceMs=1000;
 const label='长按 P 或暂停按钮 0.5 秒';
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
  const syncPause=bindPauseGuard({playing:()=>state==='playing',paused:()=>state==='paused',stop:togglePause,resume:startOrResume,release:()=>{keys.clear();pointerX=previousPointerX=null}});
  pauseBtn.disabled = true;

  function setPointer(e) {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width * W;
    if (previousPointerX !== null && Math.abs(x - previousPointerX) > 1) lastDir = Math.sign(x - previousPointerX);
    previousPointerX = x;
    pointerX = x;
  }
  canvas.addEventListener('pointerdown', e => {
    if (state === 'playing') { setPointer(e); canvas.setPointerCapture(e.pointerId); }
  });
  canvas.addEventListener('pointermove', e => { if (state === 'playing' && e.buttons) setPointer(e); });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    canvas.addEventListener(type, () => { pointerX = previousPointerX = null; });
  }

  function tryDash() {
    if (state !== 'playing' || dashCooldown > 0) return;
    const dir = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
    if (dir) lastDir = dir;
    if (pointerX !== null && Math.abs(pointerX - player.x) > 4) lastDir = Math.sign(pointerX - player.x);
    dashTime = .34; dashCooldown = 3.1; invuln = Math.max(invuln, .42);
    burst(player.x, player.y, '#81f5ff', 12); playTone(380, .17, 'triangle', .05);
  }
  function onKeyDown(e) {
    if (manualBook.open || (state !== 'playing' && e.target.closest?.('button,a'))) return;
    const key = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', ' ', 'shift'].includes(key)) e.preventDefault();
    if (e.defaultPrevented && (key === 'p' || key === 'enter')) return;
    if ((key === ' ' || key === 'shift') && !e.repeat) {
      if (state === 'playing') tryDash();
      else if (state === 'ready' || state === 'over') startOrResume();
      return;
    }
    keys.add(key);
  }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));

  document.getElementById('dash').addEventListener('click', tryDash);
  function bindMoveButton(id, key) {
    const el = document.getElementById(id);
    const down = e => { if(state!=='playing')return; e.preventDefault(); keys.add(key); el.classList.add('active'); if (el.setPointerCapture && e.pointerId !== undefined) el.setPointerCapture(e.pointerId); };
    const up = e => { e.preventDefault(); keys.delete(key); el.classList.remove('active'); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
  }
  function releaseMovement() {
    pointerX = previousPointerX = null; keys.clear();
    for (const el of document.querySelectorAll('.move.active')) el.classList.remove('active');
  }
  window.addEventListener('blur', releaseMovement);
  window.addEventListener('resize', releaseMovement);
  bindMoveButton('left', 'arrowleft'); bindMoveButton('right', 'arrowright');

  function spawn(typeOverride) {
    const roll = Math.random();
    const type = typeOverride || (roll < .50 ? 'star' : roll < .77 ? 'rock' : roll < .85 ? 'comet' : roll < .90 ? 'carrot' : roll < .95 ? 'magnet' : roll < .99 ? 'slow' : 'gem');
    const danger = type === 'rock' || type === 'comet';
    const scale = (1 + Math.min(level - 1, 9) * .105) * (danger ? challenge[grade].hazard : 1);
    const radius = { star: 15, gem: 17, rock: 20 + Math.random() * 8, comet: 18, carrot: 17, magnet: 18, slow: 18 }[type];
    let x = 34 + Math.random() * (W - 68), vx = 0;
    if (type === 'comet') { const fromLeft = Math.random() < .5; x = fromLeft ? 22 : W - 22; vx = (fromLeft ? 1 : -1) * (95 + Math.random() * 70) * scale * (W - 68) / 412; }
    const base = type === 'rock' ? 205 : type === 'comet' ? 255 : 160;
    items.push({ type, x, y: -35, r: radius, vy: (base + Math.random() * 65) * scale, vx, rot: Math.random() * 6.28, spin: (Math.random() - .5) * 2.5, phase: Math.random() * 6, nearScored: false });
  }
  function burst(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, s = Math.random() * 145 + 35;
      particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: .45 + Math.random() * .45, max: .9, r: 2 + Math.random() * 3, color });
    }
  }
  function roundedRect(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  // 远景只在视口变化时重绘。遮住地平线以下的星点，避免误认成可拾取目标。
  function harbor() {
    scenery = document.createElement('canvas');
    scenery.width = canvas.width; scenery.height = canvas.height;
    const a = scenery.getContext('2d'), scale = canvas.height / H;
    a.scale(scale, scale);
    const fill = (x,y,w,h,c) => { a.fillStyle=c; a.fillRect(x,y,w,h); };
    const shape = (path,c) => { a.fillStyle=c; a.fill(new Path2D(path)); };
    const sky = a.createLinearGradient(0,0,0,H);
    for (const [i,c] of [[0,'#0b1833'],[.43,'#243859'],[.72,'#725c77'],[.84,'#324664'],[1,'#0a1328']]) sky.addColorStop(i,c);
    fill(0,0,W,H,sky);
    a.save();a.translate(W*.77,214);a.rotate(-.27);
    const r=Math.min(103,W*.136);
    a.strokeStyle='#bba3ad66';a.lineWidth=10;
    const rim=(from,to)=>{a.beginPath();a.ellipse(0,0,r*1.63,r*.24,0,from,to);a.stroke()};
    rim(Math.PI,Math.PI*2);
    const moon=a.createRadialGradient(-r*.36,-r*.55,0,0,0,r);
    moon.addColorStop(0,'#a8a6bd');moon.addColorStop(.75,'#68668b');moon.addColorStop(1,'#39395a');
    a.beginPath();a.arc(0,0,r,0,Math.PI*2);a.fillStyle=moon;a.fill();
    a.save();a.clip();
    for (const [h,n,c] of [[-.55,.04,'#ded2cd50'],[-.39,.16,'#ffd9cb27'],[.14,.22,'#32345133'],[.43,.08,'#ffe5ba1f']])fill(-r,r*h,2*r,r*n,c);
    a.restore();a.strokeStyle='#bdaabd96';rim(0,Math.PI);a.restore();
    // 天际航路、分层港区、楼面和背光侧墙。
    a.strokeStyle='#c7e1ed30';a.lineWidth=1.5;
    a.beginPath();a.moveTo(-12,180);a.quadraticCurveTo(W*.52,465,W+30,336);a.stroke();
    for(let j=0;j<3;j++){
      const base=520+j*46, pitch=25+j*18;
      for(let i=-1;i<W/pitch+1;i++){
        const x=i*pitch+j*7,w=pitch-3,h=24+Math.floor((1+Math.sin(i*23.167+j*27+Math.cos(i*3.3)*1.83))*(56-j*9));
        const c=['#505475','#364769','#20314e'][j];
        fill(x,base-h,w,h+20,c);fill(x+w*.74,base-h,w*.26,h+20,'#10183161');
        fill(x,base-h-2,w,2,'#c6b3b34d');
        if(i%4===1){
          fill(x+5,base-h-9,w*.5,8,c);fill(x+8,base-h-29,2,26,c);fill(x+7,base-h-30,4,3,'#cdac9c');
        }
        if(j===2&&i%4===2){
          fill(x+3,base-h+5,w*.63,11,'#517082');
          for (let k=0;k<3;k++)fill(x+6+k*12,base-h+7,8,7,'#1c2c46');
        }
        for(let n=8;n<h-4;n+=11)if((i+n)%3)fill(x+5,base-h+n,w*.42,2,n%4?'#91bcce46':'#eec0a17d');
      }
    }
    // 带层次的轨道接驳站，站标只在宽屏出现，不和落物使用同一配色。
    if(W>760){
      a.save();a.translate(W*.27,458);
      fill(-19,-110,36,191,'#243954');fill(-15,-95,5,127,'#5a7488');
      fill(-3,-164,3,73,'#324360');fill(-5,-153,7,18,'#73859b');
      shape('M-68 -97H68L31 -56H-31Z','#293857');
      shape('M-68 -97L-43 -118H43L68 -97Z','#71869c');
      fill(-60,-97,120,16,'#455675');
      for(let i=-5;i<5;i++)fill(i*11,-94,8,7,i%3?'#8dafbb':'#6d8c9f');
      fill(-24,0,47,60,'#172c49');fill(-37,11,75,30,'#455e77');
      a.font='bold 18px monospace';a.fillStyle='#b1c2c7';a.fillText('MP–01',-26,32);a.restore();
    }
    for(const side of [-1,1]){
      a.save();a.translate(side<0?W:0,0);a.scale(side,1);
      shape('M0 395 L24 374 V526 H53 V548 H120 L155 585 V670 H0Z','#15253d');
      shape('M0 392 L138 335 L172 343 L23 406Z','#597088');
      shape('M23 406 L172 343 V354 L23 418Z','#22334e');
      fill(126,364,1,63,'#8595a9');fill(129,364,1,63,'#8595a9');
      fill(107,425,42,32,'#2a3854');fill(107,425,42,4,'#b48e74');fill(124,429,5,28,'#94766b');fill(141,429,8,28,'#192742');
      a.restore();
    }
    fill(0,603,W,117,'#162943');fill(0,602,W,3,'#7997ab');
    for(let x=-96;x<W+100;x+=96){
      a.save();a.translate(x,605);shape('M3 0 H95 L106 48 H-9Z','#253955');
      fill(8,2,34,3,'#81b2c8');fill(5,40,62,3,'#131f34');a.restore();
    }
    fill(0,654,W,68,'#101c32');fill(0,655,W,2,'#476582');
    for(let x=5;x<W;x+=153){fill(x,661,120,4,'#233a58');fill(x,661,18,3,'#dab48f')}
    fill(0,697,W,23,'#0b162b');
  }
  function drawBackground(dt) {
    if(!scenery)harbor();
    ctx.drawImage(scenery,0,0,W,H);
    ctx.fillStyle='#dbeafa';
    for(const s of stars){
      if(!reduced.matches)s.y+=s.s*dt*.33;
      if(s.y>452)s.y-=452;
      ctx.globalAlpha=s.a*.64;ctx.fillRect(s.x,s.y,s.r,s.r);
    }
    ctx.globalAlpha=1;
  }

  function drawStarShape(radius, color, inner = .46) {
    ctx.fillStyle = color; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? radius * inner : radius; if (!i) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fill();
  }
  function drawItem(o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(sprite,sprite); ctx.rotate(o.type==='comet'?Math.atan2(o.vy,o.vx)-2.42:o.rot);
    if (o.type === 'star') {
      ctx.translate(0,3); drawStarShape(o.r+2,'#613948',.55);
      ctx.translate(0,-3);drawStarShape(o.r+1,'#ffcf5c',.53);
      for(let i=0;i<5;i++){
        ctx.fillStyle=i<2?'#fff4b9':'#ffea95';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-o.r);ctx.lineTo(-o.r*.31,-o.r*.42);ctx.fill();ctx.rotate(Math.PI*.4);
      }
    } else if (o.type === 'gem') {
      ctx.shadowColor = '#7dffed'; ctx.shadowBlur = 3; ctx.fillStyle = '#80fff0'; ctx.strokeStyle = '#e2fffd'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -o.r); ctx.lineTo(o.r * .8, -o.r * .2); ctx.lineTo(o.r * .48, o.r * .75); ctx.lineTo(0, o.r); ctx.lineTo(-o.r * .48, o.r * .75); ctx.lineTo(-o.r * .8, -o.r * .2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.moveTo(0, -o.r); ctx.lineTo(0, o.r); ctx.moveTo(-o.r * .8, -o.r * .2); ctx.lineTo(o.r * .8, -o.r * .2); ctx.stroke();
    } else if (o.type === 'rock') {
      ctx.shadowColor = '#ff6689'; ctx.shadowBlur = 3; ctx.fillStyle = '#9b5878'; ctx.strokeStyle = '#f1a0b5'; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9, r = o.r * (.78 + ((i * 7) % 5) / 20), x = Math.cos(a) * r, y = Math.sin(a) * r; if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = '#623b69'; ctx.beginPath(); ctx.arc(-5, -3, 4, 0, 6.3); ctx.arc(7, 5, 3, 0, 6.3); ctx.fill();
    } else if (o.type === 'comet') {
      ctx.shadowColor = '#ff9c66'; ctx.shadowBlur = 3; ctx.fillStyle = '#ffb15f'; ctx.beginPath(); ctx.ellipse(-9, 8, 11, 25, -.6, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ffef9b'; ctx.beginPath(); ctx.ellipse(-12, 11, 5, 15, -.6, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#e87582'; ctx.beginPath(); ctx.arc(5, -2, 13, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#ffd3a2'; ctx.lineWidth = 2; ctx.stroke();
    } else if (o.type === 'carrot') {
      ctx.shadowColor = '#8affbd'; ctx.shadowBlur = 3; ctx.fillStyle = '#ff995f'; ctx.strokeStyle = '#ffe1a5'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-o.r * .45, -o.r * .65); ctx.lineTo(o.r * .45, -o.r * .65); ctx.lineTo(o.r * .28, o.r * .48); ctx.quadraticCurveTo(0, o.r * 1.25, -o.r * .28, o.r * .48); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#75f0a5'; ctx.beginPath(); ctx.ellipse(-4, -o.r * .8, 4, 9, -.55, 0, 6.3); ctx.ellipse(4, -o.r * .82, 4, 9, .55, 0, 6.3); ctx.fill();
    } else if (o.type === 'magnet') {
      ctx.shadowColor = '#8e9cff'; ctx.shadowBlur = 3; ctx.lineWidth = 7; ctx.strokeStyle = '#b0a6ff'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI); ctx.stroke(); ctx.fillStyle = '#ff829d'; ctx.fillRect(-14, -3, 7, 7); ctx.fillStyle = '#75f3ff'; ctx.fillRect(7, -3, 7, 7); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-10, 12, 2, 0, 6.3); ctx.arc(11, 12, 2, 0, 6.3); ctx.fill();
    } else if (o.type === 'slow') {
      ctx.shadowColor = '#79f3ff'; ctx.shadowBlur = 3; ctx.fillStyle = '#425eb8'; ctx.strokeStyle = '#a5f8ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 0); ctx.lineTo(7, 4); ctx.stroke();
    }
    ctx.restore();
  }
  function drawBunny() {
    const x = player.x, y = player.y + (reduced.matches?0:Math.sin(elapsed*6)*1.7);
    const dash = dashTime > 0, hurt = hitTime > 0, caught = catchTime > 0;
    ctx.save();ctx.translate(x,y);ctx.scale(sprite,sprite);
    function oval(x,y,w,h,c,angle=0) {
      ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();
    }
    function box(x,y,w,h,r,c){roundedRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill()}
    oval(0,27,33,6,'#060f238c');
    if(magnet>0||shield>0||dash){
      ctx.lineWidth=2;ctx.strokeStyle=magnet>0?'#c8bfffad':'#8fe9ec';
      ctx.beginPath();ctx.arc(0,0,magnet>0?92:37,0,Math.PI*2);ctx.stroke();
    }
    if(dash&&!reduced.matches){
      ctx.save();ctx.scale(-lastDir,1);ctx.fillStyle='#8cd4dc66';
      ctx.fill(new Path2D('M10 6L155 10L10 15ZM5 18 L104 21 L8 23Z'));ctx.restore();
    }
    ctx.rotate(reduced.matches?0:tilt*.19+(hurt?hitTime*-.6:0));
    if(invuln>0&&!dash&&!hurt)ctx.globalAlpha=.76;
    for(const i of [-1,1]){
      const angle=.22*i+(dash?lastDir*.48:tilt*.23);
      oval(i*11,-23,8,22,'#1c2545',angle);oval(i*11,-24,6,19,'#e5ecff',angle);oval(i*11,-24,3,13,'#ed99aa',angle);
      oval(i*21,11,9,7,'#172741');oval(i*21,10,7,5,'#8bbdd6');
    }
    oval(0,-1,25,22,'#17263e');oval(0,-2,23,20,'#b6d1ec');oval(-2,-5,21,16,'#f9faff');
    box(-18,-13,36,23,11,'#253352');box(-14,-11,24,3,1.5,'#4a637f');
    for(const i of [-1,1])oval(i*8+tilt*3,-2,hurt?4:2.4,hurt?1.4:3.6,hurt?'#ffa293':'#cffbf3',hurt?-i*.5:0);
    oval(0,2,2,1.4,'#f1a7ba');
    box(-25,12,50,13,6,'#16243a');box(-23,12,46,8,4,hurt?'#e47a75':caught?'#f7cc62':'#55c3be');
    box(-9,10,18,12,2,'#e0eef2');ctx.lineWidth=1.5;ctx.strokeStyle='#407092';ctx.stroke(new Path2D('M-8 12L0 17L8 12'));
    if(caught){ctx.translate(0,-55-(.32-catchTime)*36);drawStarShape(10,'#ffdf86')}
    ctx.restore();
  }

  function drawHud() {
    if(state!=='playing')return;
    ctx.save();
    const scale=Math.min(W/430,Math.max(1,680/canvas.clientHeight));
    ctx.scale(scale,scale);
    const w=W/scale,h=H/scale;
    const panel=(x,y,width,height,c='#0a152bd9')=>{ctx.fillStyle=c;roundedRect(x,y,width,height,10);ctx.fill()};
    function label(str,x,y,size,color,align='left'){
      ctx.textAlign=align;ctx.fillStyle=color;ctx.font='bold '+size+'px system-ui';ctx.fillText(str,x,y);
    }
    panel(12,12,97,48);label('积分',23,30,12,'#afcce3');label(score,23,52,19,'#ffffff');
    panel(w-105,12,93,48);label('生命',w-94,30,12,'#afcce3');
    for(let i=0;i<3;i++)label('♥',w-94+i*24,51,18,i<lives?'#f89caa':'#445777');
    const x=w/2-96;
    panel(x,12,192,48);label('航段 '+level,x+12,34,14,'#c6dcea');label('★ '+missionCount+'/'+missionGoal,x+71,34,14,'#ffda87');
    label(Math.ceil(roundTime)+'s',x+181,34,15,roundTime<6?'#ffae92':'#f1f6ff','right');
    panel(x+12,44,168,5,'#354765');if(missionCount)panel(x+12,44,168*Math.min(1,missionCount/missionGoal),5,'#f3cd77');
    if(combo>=2)label(combo+' 连击  ×'+(1+Math.floor((combo-1)/5)),w/2,83,16,'#ffdd90','center');
    const buffs=[];for(const [name,n] of [['护盾',shield],['磁力',magnet],['减速',slow]])if(n>0)buffs.push(name+' '+n.toFixed(1));
    if(buffs.length)label(buffs.join('  ·  '),14,h-13,13,'#d1e2fa');
    label(dashCooldown>0?'冲刺 '+dashCooldown.toFixed(1)+'s':'冲刺就绪',w-15,h-13,13,dashCooldown?'#c7cfe2':'#99e4da','right');
    ctx.restore();
  }

  function collectStar(o) {
    catchTime=.32; combo++; comboTimer = 2.8;
    const mult = 1 + Math.floor((combo - 1) / 5);
    const gain = (o.type === 'gem' ? 35 : 10) * mult;
    score += gain; missionCount = Math.min(missionGoal, missionCount + 1);
    burst(o.x, o.y, o.type === 'gem' ? '#7dffed' : '#ffe47a', o.type === 'gem' ? 18 : 10);
    playTone(o.type === 'gem' ? 980 : 620 + Math.min(combo, 12) * 22, .07, 'sine', .025);
    if (combo % 5 === 0) {
      const bonus = 20 * mult; score += bonus;
      showToast(`${combo} 连击！额外 +${bonus}`, '#ffe47a', 1.25); playTone(820, .12, 'triangle', .04);
    }
  }
  function onHit(o) {
    if (shield > 0 || dashTime > 0 || invuln > 0) {
      burst(o.x, o.y, shield > 0 ? '#80f3ff' : '#faff9b', 12); playTone(300, .06, 'triangle', .018); return;
    }
    lives--; hitTime=.28; invuln = 1.2; shake = reduced.matches ? 0 : 4; combo = 0; comboTimer = 0;
    burst(player.x, player.y, '#ff729e', 20); showToast('哎呀！小心陨石', '#ff9bb4', .8); playTone(180, .22, 'sawtooth', .045);
    if (lives <= 0) endGame();
  }
  function completeRound() {
    if (missionCount >= missionGoal) {
      clearedRounds++;
      const bonus = 120 + level * 30; score += bonus; shield = Math.max(shield, 2.5);
      if (clearedRounds % 3 === 0 && lives < 3) { lives++; showToast(`订单完美！+${bonus} · 恢复 1 ❤️`, '#aaffcf', 2); }
      else showToast(`订单完成！奖励 +${bonus}`, '#ffe47a', 1.8);
      playTone(740, .2, 'triangle', .045);
    } else {
      showToast(`订单超时 ${missionCount}/${missionGoal}，继续加油！`, '#c9caff', 1.7);
    }
    level++; missionGoal = challenge[grade].order + Math.min(level - 1, 8) * 2; missionCount = 0; roundTime = ROUND_SECONDS;
  }
  function update(dt) {
    elapsed += dt; roundTime -= dt; catchTime=Math.max(0,catchTime-dt); hitTime=Math.max(0,hitTime-dt);
    shield = Math.max(0, shield - dt); magnet = Math.max(0, magnet - dt); slow = Math.max(0, slow - dt);
    dashTime = Math.max(0, dashTime - dt); dashCooldown = Math.max(0, dashCooldown - dt); invuln = Math.max(0, invuln - dt);
    comboTimer = Math.max(0, comboTimer - dt); if (comboTimer === 0) combo = 0;
    toast.time = Math.max(0, toast.time - dt); shake = Math.max(0, shake - dt * 30);
    let dir = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
    if (dir) lastDir = dir;
    if (pointerX !== null) {
      const dx = pointerX - player.x;
      if (Math.abs(dx) > 3) lastDir = Math.sign(dx);
      player.x += dx * Math.min(1, dt * 12); player.vx = 0;
    } else { player.vx = dir * 390 * travel; player.x += player.vx * dt; }
    tilt += ((pointerX!==null?Math.max(-1,Math.min(1,(pointerX-player.x)/50)):dir)-tilt)*Math.min(1,dt*13);
    if (dashTime > 0) player.x += lastDir * 850 * travel * dt;
    player.x = Math.max(margin*sprite, Math.min(W - margin*sprite, player.x));
    spawnClock -= dt;
    const interval = Math.max(.40, .82 - (level - 1) * .045);
    if (spawnClock <= 0) { spawn(); spawnClock = interval * (.78 + Math.random() * .44); }
    const worldSpeed = slow > 0 ? .58 : 1;
    for (let i = items.length - 1; i >= 0; i--) {
      const o = items[i]; o.y += o.vy * dt * worldSpeed; o.rot += o.spin * dt; o.x += o.vx * dt * worldSpeed;
      if (o.type === 'comet') { if (o.x < 20 && o.vx<0 || o.x > W - 20 && o.vx>0) o.vx *= -1; }
      else o.x = Math.max(o.r*sprite,Math.min(W-o.r*sprite,o.x + Math.sin(elapsed * 2 + o.phase) * 13 * dt));
      if (magnet > 0 && (o.type === 'star' || o.type === 'gem')) {
        const mdx = player.x - o.x, mdy = player.y - o.y;
        if (Math.hypot(mdx, mdy) < 185) { o.x += mdx * dt * 2.5; o.y += mdy * dt * 2.5; }
      }
      const dx = o.x - player.x, dy = o.y - player.y, dist = Math.hypot(dx, dy), hitRadius = (o.r + player.r * .68) * sprite;
      const hazard = o.type === 'rock' || o.type === 'comet';
      if (hazard && !o.nearScored && Math.abs(dy) < Math.max(14, o.vy * dt * worldSpeed) && dist > hitRadius + 2 && dist < hitRadius + 19) {
        o.nearScored = true; nearMisses++; score += 5; burst(player.x + (dx > 0 ? 22 : -22), player.y, '#a5f7ff', 5); playTone(1050, .045, 'sine', .012);
      }
      if (dist < hitRadius) {
        if (hazard) onHit(o);
        else if (o.type === 'star' || o.type === 'gem') collectStar(o);
        else if (o.type === 'carrot') { shield = 5; score += 10; burst(o.x, o.y, '#8bffc1', 17); showToast('胡萝卜护盾！', '#aaffcf', .9); playTone(760, .12, 'triangle'); }
        else if (o.type === 'magnet') { magnet = 6; score += 10; burst(o.x, o.y, '#b6a4ff', 17); showToast('星星磁力启动！', '#d0c7ff', .9); playTone(680, .12, 'sine'); }
        else if (o.type === 'slow') { slow = 5; score += 10; burst(o.x, o.y, '#8cf4ff', 17); showToast('时空减速！', '#a8f7ff', .9); playTone(500, .2, 'sine'); }
        items.splice(i, 1);
        if (state !== 'playing') return;
        continue;
      }
      if (o.y > H + 45 || o.x < -60 || o.x > W + 60) items.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .98; p.vy = p.vy * .98 + 20 * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    if (roundTime <= 0) completeRound();
  }
  function drawToast() {
    if (toast.time <= 0) return;
    const alpha = Math.min(1, toast.time * 2, (toast.max - toast.time) * 6 + .2);
    ctx.save(); ctx.globalAlpha = Math.max(0, alpha); ctx.font = 'bold 17px system-ui'; ctx.textAlign = 'center';
    const width = Math.min(W-20,420,ctx.measureText(toast.text).width+40); ctx.fillStyle = '#10142fe8'; roundedRect((W - width) / 2, 326, width, 48, 16); ctx.fill(); ctx.strokeStyle = toast.color + '88'; ctx.stroke(); ctx.fillStyle = toast.color; ctx.fillText(toast.text, W / 2, 357); ctx.restore();
  }
  function render(dt) {
    ctx.save(); if (shake > 0 && state==='playing') ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
    drawBackground(dt); for (const o of items) drawItem(o);
    for (const p of particles) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * Math.max(.3, p.life / p.max), 0, 6.3); ctx.fill(); }
    ctx.globalAlpha = 1; drawBunny(); drawHud(); drawToast(); ctx.restore();
  }
  function frame(now) {
    const dt = Math.min((now - last) / 1000 || 0, .04); last = now;
    // 横屏冲刺跨距大，拆成小步以免越过碰撞点。
    const steps = Math.ceil(dt*Math.max(60,travel*65));
    for (let i=0;i<steps && state==='playing';i++) update(dt/steps);
    render(state === 'playing' ? dt : 0); requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();