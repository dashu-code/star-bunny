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
  const W = 480, H = 720, ROUND_SECONDS = 28;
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
    const rect = stage.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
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
    mascotEl.textContent = mascot;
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
  canvas.addEventListener('pointerup', () => { pointerX = null; previousPointerX = null; });
  canvas.addEventListener('pointercancel', () => { pointerX = null; previousPointerX = null; });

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
    const down = e => { e.preventDefault(); keys.add(key); el.classList.add('active'); if (el.setPointerCapture && e.pointerId !== undefined) el.setPointerCapture(e.pointerId); };
    const up = e => { e.preventDefault(); keys.delete(key); el.classList.remove('active'); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
  }
  bindMoveButton('left', 'arrowleft'); bindMoveButton('right', 'arrowright');

  function spawn(typeOverride) {
    const roll = Math.random();
    const type = typeOverride || (roll < .50 ? 'star' : roll < .77 ? 'rock' : roll < .85 ? 'comet' : roll < .90 ? 'carrot' : roll < .95 ? 'magnet' : roll < .99 ? 'slow' : 'gem');
    const danger = type === 'rock' || type === 'comet';
    const scale = (1 + Math.min(level - 1, 9) * .105) * (danger ? challenge[grade].hazard : 1);
    const radius = { star: 15, gem: 17, rock: 20 + Math.random() * 8, comet: 18, carrot: 17, magnet: 18, slow: 18 }[type];
    let x = 28 + Math.random() * (W - 56), vx = 0;
    if (type === 'comet') { const fromLeft = Math.random() < .5; x = fromLeft ? 22 : W - 22; vx = (fromLeft ? 1 : -1) * (95 + Math.random() * 70) * scale; }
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
  function drawBackground(dt) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#13183c'); g.addColorStop(.55, '#111633'); g.addColorStop(1, '#241746'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = .55; ctx.fillStyle = '#4c4a93'; ctx.beginPath(); ctx.arc(404, 145, 65, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = .55; ctx.strokeStyle = '#b69bff'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(404, 145, 91, 21, -.24, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    for (const s of stars) {
      s.y += s.s * dt; if (s.y > H) { s.y = -3; s.x = Math.random() * W; }
      ctx.globalAlpha = s.a * (.65 + .35 * Math.sin(elapsed * 2 + s.phase)); ctx.fillStyle = '#e6f7ff'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = .14; ctx.strokeStyle = '#9ca9ff'; ctx.lineWidth = 1;
    for (let y = 110; y < H; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  function drawStarShape(radius, color, inner = .46) {
    ctx.fillStyle = color; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? radius * inner : radius; if (!i) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fill();
  }
  function drawItem(o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot);
    if (o.type === 'star') {
      ctx.shadowColor = '#ffe47a'; ctx.shadowBlur = 18; drawStarShape(o.r, '#ffe47a'); ctx.shadowBlur = 0; ctx.fillStyle = '#fff9ce'; ctx.beginPath(); ctx.arc(-o.r * .18, -o.r * .2, 2.4, 0, Math.PI * 2); ctx.fill();
    } else if (o.type === 'gem') {
      ctx.shadowColor = '#7dffed'; ctx.shadowBlur = 20; ctx.fillStyle = '#80fff0'; ctx.strokeStyle = '#e2fffd'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -o.r); ctx.lineTo(o.r * .8, -o.r * .2); ctx.lineTo(o.r * .48, o.r * .75); ctx.lineTo(0, o.r); ctx.lineTo(-o.r * .48, o.r * .75); ctx.lineTo(-o.r * .8, -o.r * .2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.moveTo(0, -o.r); ctx.lineTo(0, o.r); ctx.moveTo(-o.r * .8, -o.r * .2); ctx.lineTo(o.r * .8, -o.r * .2); ctx.stroke();
    } else if (o.type === 'rock') {
      ctx.shadowColor = '#ff6689'; ctx.shadowBlur = 14; ctx.fillStyle = '#9b5878'; ctx.strokeStyle = '#f1a0b5'; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9, r = o.r * (.78 + ((i * 7) % 5) / 20), x = Math.cos(a) * r, y = Math.sin(a) * r; if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = '#623b69'; ctx.beginPath(); ctx.arc(-5, -3, 4, 0, 6.3); ctx.arc(7, 5, 3, 0, 6.3); ctx.fill();
    } else if (o.type === 'comet') {
      ctx.shadowColor = '#ff9c66'; ctx.shadowBlur = 20; ctx.fillStyle = '#ffb15f'; ctx.beginPath(); ctx.ellipse(-9, 8, 11, 25, -.6, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ffef9b'; ctx.beginPath(); ctx.ellipse(-12, 11, 5, 15, -.6, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#e87582'; ctx.beginPath(); ctx.arc(5, -2, 13, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#ffd3a2'; ctx.lineWidth = 2; ctx.stroke();
    } else if (o.type === 'carrot') {
      ctx.shadowColor = '#8affbd'; ctx.shadowBlur = 16; ctx.fillStyle = '#ff995f'; ctx.strokeStyle = '#ffe1a5'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-o.r * .45, -o.r * .65); ctx.lineTo(o.r * .45, -o.r * .65); ctx.lineTo(o.r * .28, o.r * .48); ctx.quadraticCurveTo(0, o.r * 1.25, -o.r * .28, o.r * .48); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#75f0a5'; ctx.beginPath(); ctx.ellipse(-4, -o.r * .8, 4, 9, -.55, 0, 6.3); ctx.ellipse(4, -o.r * .82, 4, 9, .55, 0, 6.3); ctx.fill();
    } else if (o.type === 'magnet') {
      ctx.shadowColor = '#8e9cff'; ctx.shadowBlur = 15; ctx.lineWidth = 7; ctx.strokeStyle = '#b0a6ff'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI); ctx.stroke(); ctx.fillStyle = '#ff829d'; ctx.fillRect(-14, -3, 7, 7); ctx.fillStyle = '#75f3ff'; ctx.fillRect(7, -3, 7, 7); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-10, 12, 2, 0, 6.3); ctx.arc(11, 12, 2, 0, 6.3); ctx.fill();
    } else if (o.type === 'slow') {
      ctx.shadowColor = '#79f3ff'; ctx.shadowBlur = 17; ctx.fillStyle = '#425eb8'; ctx.strokeStyle = '#a5f8ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 0); ctx.lineTo(7, 4); ctx.stroke();
    }
    ctx.restore();
  }
  function drawBunny() {
    const x = player.x, y = player.y + Math.sin(elapsed * 9) * 2;
    ctx.save(); ctx.translate(x, y);
    if (magnet > 0) { ctx.globalAlpha = .17 + .05 * Math.sin(elapsed * 8); ctx.strokeStyle = '#ad9cff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
    if (shield > 0 || dashTime > 0) { ctx.globalAlpha = .38 + .15 * Math.sin(elapsed * 18); ctx.strokeStyle = dashTime > 0 ? '#faff9b' : '#75f3ff'; ctx.lineWidth = 4; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(0, 0, 39, 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0; ctx.globalAlpha = 1; }
    if (invuln > 0 && shield <= 0 && dashTime <= 0 && Math.floor(elapsed * 16) % 2) ctx.globalAlpha = .38;
    ctx.fillStyle = '#ff9bde'; ctx.globalAlpha *= .8; ctx.beginPath(); ctx.ellipse(-10, 27, 5, 10 + Math.random() * 5, 0, 0, 6.3); ctx.ellipse(10, 27, 5, 10 + Math.random() * 5, 0, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#f4f1ff'; ctx.strokeStyle = '#aaa5ed'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(-11, -20, 8, 21, -.22, 0, 6.3); ctx.ellipse(11, -20, 8, 21, .22, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff9bcf'; ctx.beginPath(); ctx.ellipse(-11, -20, 3.5, 13, -.22, 0, 6.3); ctx.ellipse(11, -20, 3.5, 13, .22, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#f8f5ff'; ctx.strokeStyle = '#aaa5ed'; ctx.beginPath(); ctx.ellipse(0, 4, 23, 22, 0, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#302b58'; ctx.beginPath(); ctx.ellipse(-8, 1, 2.2, 3.5, 0, 0, 6.3); ctx.ellipse(8, 1, 2.2, 3.5, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#ff83b9'; ctx.beginPath(); ctx.arc(0, 7, 2.8, 0, 6.3); ctx.fill();
    ctx.strokeStyle = '#a6a0df'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 8, 5, .25, Math.PI - .25); ctx.stroke();
    ctx.fillStyle = '#c2f7ff'; roundedRect(-17, 17, 34, 10, 5); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.fillStyle = '#796fea'; ctx.font = 'bold 8px system-ui'; ctx.textAlign = 'center'; ctx.fillText('SPACE', 0, 24);
    ctx.restore();
  }
  function drawHud() {
    ctx.save();
    ctx.fillStyle = '#090d24aa'; roundedRect(14, 14, 135, 59, 15); ctx.fill(); ctx.strokeStyle = '#ffffff25'; ctx.stroke();
    ctx.fillStyle = '#b9c5ef'; ctx.font = '12px system-ui'; ctx.fillText('星星积分', 27, 36); ctx.fillStyle = '#fff'; ctx.font = 'bold 24px system-ui'; ctx.fillText(String(score), 27, 63);
    ctx.fillStyle = '#090d24aa'; roundedRect(W - 116, 14, 102, 59, 15); ctx.fill(); ctx.strokeStyle = '#ffffff25'; ctx.stroke();
    ctx.fillStyle = '#b9c5ef'; ctx.font = '12px system-ui'; ctx.fillText('兔兔能量', W - 103, 36); ctx.font = '20px system-ui';
    for (let i = 0; i < 3; i++) { ctx.fillStyle = i < lives ? '#ff86c8' : '#ffffff35'; ctx.fillText('♥', W - 103 + i * 25, 61); }
    ctx.fillStyle = '#090d24cc'; roundedRect(158, 15, 164, 58, 15); ctx.fill(); ctx.strokeStyle = '#ffffff25'; ctx.stroke();
    ctx.fillStyle = '#c8c8ff'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center'; ctx.fillText(`第 ${level} 航段`, W / 2, 36);
    ctx.fillStyle = '#ffe995'; ctx.font = '12px system-ui'; ctx.fillText(`订单 ⭐ ${missionCount}/${missionGoal}`, W / 2, 57);
    const barX = 77, barY = 86, barW = 326, barH = 8;
    ctx.fillStyle = '#090d24bb'; roundedRect(barX, barY, barW, 22, 10); ctx.fill();
    ctx.fillStyle = '#e4e8ff'; ctx.font = '11px system-ui'; ctx.textAlign = 'left'; ctx.fillText('订单进度', barX + 10, barY + 15);
    ctx.fillStyle = '#ffffff25'; roundedRect(barX + 81, barY + 7, 158, 8, 4); ctx.fill();
    const p = Math.min(1, missionCount / missionGoal); if (p > 0) { ctx.fillStyle = '#ffe47a'; roundedRect(barX + 81, barY + 7, 158 * p, 8, 4); ctx.fill(); }
    ctx.fillStyle = '#bfefff'; ctx.textAlign = 'right'; ctx.fillText(`${Math.ceil(roundTime)}s`, barX + barW - 9, barY + 15);
    if (combo >= 2) {
      const mult = 1 + Math.floor((combo - 1) / 5);
      ctx.textAlign = 'center'; ctx.font = 'bold 17px system-ui'; ctx.fillStyle = combo >= 10 ? '#ffe47a' : '#ff9ed7'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12; ctx.fillText(`${combo} 连击  ×${mult}`, W / 2, 139); ctx.shadowBlur = 0;
    }
    ctx.textAlign = 'left'; ctx.font = '11px system-ui'; ctx.fillStyle = '#d2d8fa';
    const buffs = []; if (shield > 0) buffs.push(`🛡 ${shield.toFixed(1)}s`); if (magnet > 0) buffs.push(`🧲 ${magnet.toFixed(1)}s`); if (slow > 0) buffs.push(`🕰 ${slow.toFixed(1)}s`);
    if (buffs.length) ctx.fillText(buffs.join('   '), 18, 681);
    ctx.fillStyle = '#090d24bb'; roundedRect(326, 665, 140, 34, 11); ctx.fill(); ctx.strokeStyle = '#ffffff25'; ctx.stroke();
    ctx.fillStyle = '#c1c9ee'; ctx.font = '10px system-ui'; ctx.fillText('冲刺', 336, 686);
    ctx.fillStyle = '#ffffff28'; roundedRect(367, 678, 87, 8, 4); ctx.fill();
    const ready = 1 - Math.min(1, dashCooldown / 3.1); if (ready > 0) { ctx.fillStyle = dashCooldown <= 0 ? '#9ffff0' : '#a89cff'; roundedRect(367, 678, 87 * ready, 8, 4); ctx.fill(); }
    if (dashCooldown <= 0) { ctx.fillStyle = '#aaffeb'; ctx.font = '9px system-ui'; ctx.textAlign = 'right'; ctx.fillText('就绪', 453, 692); }
    ctx.restore();
  }
  function collectStar(o) {
    combo++; comboTimer = 2.8;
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
    lives--; invuln = 1.2; shake = 9; combo = 0; comboTimer = 0;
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
    elapsed += dt; roundTime -= dt;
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
    } else { player.vx = dir * 390; player.x += player.vx * dt; }
    if (dashTime > 0) player.x += lastDir * 850 * dt;
    player.x = Math.max(34, Math.min(W - 34, player.x));
    spawnClock -= dt;
    const interval = Math.max(.40, .82 - (level - 1) * .045);
    if (spawnClock <= 0) { spawn(); spawnClock = interval * (.78 + Math.random() * .44); }
    const worldSpeed = slow > 0 ? .58 : 1;
    for (let i = items.length - 1; i >= 0; i--) {
      const o = items[i]; o.y += o.vy * dt * worldSpeed; o.rot += o.spin * dt; o.x += o.vx * dt * worldSpeed;
      if (o.type === 'comet') { if (o.x < 20 || o.x > W - 20) o.vx *= -1; }
      else o.x += Math.sin(elapsed * 2 + o.phase) * 13 * dt;
      if (magnet > 0 && (o.type === 'star' || o.type === 'gem')) {
        const mdx = player.x - o.x, mdy = player.y - o.y;
        if (Math.hypot(mdx, mdy) < 185) { o.x += mdx * dt * 2.5; o.y += mdy * dt * 2.5; }
      }
      const dx = o.x - player.x, dy = o.y - player.y, dist = Math.hypot(dx, dy), hitRadius = o.r + player.r * .68;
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
    const width = Math.min(420, ctx.measureText(toast.text).width + 40); ctx.fillStyle = '#10142fe8'; roundedRect((W - width) / 2, 326, width, 48, 16); ctx.fill(); ctx.strokeStyle = toast.color + '88'; ctx.stroke(); ctx.fillStyle = toast.color; ctx.fillText(toast.text, W / 2, 357); ctx.restore();
  }
  function render(dt) {
    ctx.save(); if (shake > 0) ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
    drawBackground(dt); for (const o of items) drawItem(o);
    for (const p of particles) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * Math.max(.3, p.life / p.max), 0, 6.3); ctx.fill(); }
    ctx.globalAlpha = 1; drawBunny(); drawHud(); drawToast(); ctx.restore();
  }
  function frame(now) {
    const dt = Math.min((now - last) / 1000 || 0, .04); last = now;
    if (state === 'playing') update(dt);
    render(state === 'playing' ? dt : 0); requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();