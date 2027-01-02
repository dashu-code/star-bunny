// 一页一个播放器。私有标签页记忆不写入跨设备履历；动画故障只关闭动画。
function mountBunnyResult(page,actor,cooperative=()=>false){
  let store;
  try{store=window.sessionStorage}catch{}
  const first=bunnyResultHistory(store);
  let current=null,joined='',lastTerminal='';
  function stop(){current?.release()}
  function play(shot,instant){
    const layer=document.createElement('div'),guard=document.createElement('dialog'),canvas=document.createElement('canvas');
    const hint=document.createElement('button'),scope=new AbortController();
    const on=(target,type,fn)=>target.addEventListener(type,fn,{signal:scope.signal,capture:true,passive:false});
    let raf=0,timeout=0,started=0,scene,ro,finished=false;
    const valid=()=>current?.release===release;
    const detach=()=>{
      scope.abort();clearTimeout(timeout);cancelAnimationFrame(raf);
      if(guard.open)guard.close();guard.remove();layer.classList.remove('bunny-result-flight');
    };
    function release(){
      if(!valid())return;
      current=null;ro?.disconnect();window.removeEventListener('resize',resize);window.removeEventListener('scroll',resize,true);detach();scene?.release();layer.remove();
    }
    function end(){
      if(!valid()||finished)return;
      try{finished=true;render(1);detach()}catch{release()}
    }
    current={release,id:shot.id};
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration=wonDuration(shot.won);
    function wonDuration(won){return won?1990:2130}
    layer.className=instant||still?'flight-stage':'flight-stage bunny-result-flight';layer.style.opacity='1';layer.dataset.outcome=shot.won?'won':'lost';layer.dataset.skin=String(shot.skin);
    guard.className='flight-guard';guard.setAttribute('aria-label',shot.won?'整场获胜':'整场落败');
    guard.style.cssText='position:fixed;inset:0;margin:0;border:0;padding:0;max-width:none;max-height:none;width:100%;height:100%;overflow:hidden;background:transparent;pointer-events:auto;color:white;touch-action:none;user-select:none;box-sizing:border-box;opacity:1;transform:none;animation:none';
    canvas.style.cssText='display:block;position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;border-radius:0;pointer-events:none';
    hint.type='button';hint.textContent='跳过  ›';hint.autofocus=true;
    hint.style.cssText='position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));min-width:86px;min-height:44px;background:#101731bd;color:#fff;border:1px solid #c0d9f777;border-radius:24px;box-shadow:none;padding:5px 16px;font:600 14px system-ui;cursor:pointer;z-index:1';
    const ctx=canvas.getContext('2d');if(!ctx){release();return}
    shot.handoff=1-430/duration;
    if(shot.rival!=null){
      // 固定一帧对手的真实皮肤，保留本席全套逐帧动作。缓冲只与这张结算页同寿命。
      const badge=shot.badge=document.createElement('canvas');badge.width=576;badge.height=624;
      const ink=badge.getContext('2d',{willReadFrequently:true});ink.setTransform(2,0,0,2,288,352);ink.lineJoin=ink.lineCap='round';
      actor(ink,shot.rival,4,true,0);
    }
    layer.append(canvas);scene=bunnyLanding(page,shot,canvas,layer);
    function size(){
      const w=innerWidth,h=innerHeight,k=Math.min(2,devicePixelRatio||1,1920/Math.max(w,h));
      const pw=Math.max(1,Math.round(w*k)),ph=Math.max(1,Math.round(h*k));
      if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph}
    }
    function resize(){
      if(!valid())return;
      try{size();scene.invalidate();if(finished)render(1);else if(started)render(Math.min(1,(performance.now()-started)/duration))}catch{release()}
    }
    function render(t){
      const seam=Math.max(0,Math.min(1,(t-shot.handoff)/(1-shot.handoff)));
      if(t>0)shot.landing=scene.measure();
      if(seam>0){
        scene.transfer();scene.reveal(seam);
        hint.style.opacity=String(Math.max(0,1-4*seam));
      }
      drawBunnyFlight(ctx,shot,t,actor);
    }
    size();window.addEventListener('resize',resize);window.addEventListener('scroll',resize,true);
    ro=new ResizeObserver(resize);ro.observe(scene.arena);
    canvas.dataset.skin=String(shot.skin);canvas.dataset.seat=String(shot.seat);canvas.dataset.outcome=layer.dataset.outcome;
    // 减少动态直接显示同一终帧，不让一个透明模态框遮住已经可见的操作。
    if(instant||still){end();queueMicrotask(resize);return}
    guard.append(hint);document.body.append(guard);guard.showModal();
    on(window,'pagehide',end);on(document,'visibilitychange',()=>{if(document.hidden)end()});
    const block=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()};
    // 按下和松开均由本层接住；不在 pointerdown 时移除，避免底下「再战」吃到合成 click。
    let held='',pending=false;
    on(window,'keydown',e=>{block(e);if(!e.repeat&&!held)held=e.code||e.key});
    // 先前按住的方向键要让游戏收到释放，不然再战会一直走。阻止按键的默认点击即可。
    on(window,'keyup',e=>{if(held&&(e.code||e.key)===held){e.preventDefault();end()}});
    on(guard,'cancel',e=>{block(e);end()});
    on(window,'pointerdown',e=>{block(e);pending=true;try{guard.setPointerCapture(e.pointerId)}catch{}});
    on(window,'pointerup',e=>{block(e);if(pending){pending=false;setTimeout(end,65)}});
    on(window,'pointercancel',e=>{block(e);pending=false});
    on(window,'click',e=>{block(e);end()});
    function animate(now){
      if(!valid()||finished)return;
      try{
        if(!started){started=now;scene.schedule(started,duration)}
        const t=Math.min(1,(now-started)/duration);
        if(t===1){if(!held&&!pending)end();else render(1);return}
        render(t);
        raf=requestAnimationFrame(animate);
      }catch{release()}
    }
    timeout=setTimeout(end,duration+300);animate(performance.now());
  }
  return function updateResult(s,seat,connected,colors,duelJoined){
    try{
      const party=page==='party',id=party?bunnyPartyTrip(s):s.matchId;
      const member=party?s.p?.find(a=>a.i===seat):null;
      const passenger=party?bunnyPassenger(s,seat,id):id;
      if(party&&connected){
        if(!passenger||s.phase==='lobby')joined='';
        else if(['count','play','rest'].includes(s.phase))joined=passenger;
      }
      const terminal=party?(s.phase==='end'||s.phase==='dock'&&['final','receipt'].includes(s.deck)):s.mode==='result';
      if(!terminal||!passenger||!party&&seat!==0&&seat!==1){lastTerminal='';stop();return}
      if(!connected)return;
      if(lastTerminal===passenger+':'+seat)return;
      const participated=passenger===(party?joined:duelJoined);
      // 重连到本席只补静态终帧；旁观者没有席位，绝不能以其视角推断胜负。
      const registered=party?!!passenger:seat===0||seat===1;
      const shot=bunnyResult(s,seat,page,connected,registered,party&&cooperative(s));
      if(!shot)return;
      lastTerminal=passenger+':'+seat;stop();const instant=!participated||!first(shot.id)||document.hidden;
      shot.ship=page==='ai';shot.skin=party?member.skin:s.load.skins[seat];shot.colors=colors[shot.skin].slice(1,4);
      if(page==='duel'||page==='ai'){shot.rival=s.load.skins[1-seat];shot.rivalColor=colors[shot.rival][1]}
      play(shot,instant);
    }catch{stop()}
  };
}
