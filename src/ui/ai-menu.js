const levelBtns=[...document.querySelectorAll('.pick button')];
function choose(n){
 if(s.mode!=='lobby')return;
 difficulty=n;levelBtns.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===n));b.title=botNotes[i]});
 $('aiNote').textContent=botNotes[n];
 $('cpu').textContent='AI　/　'+levels[n];
 try{localStorage.rushLevel=String(n)}catch{}
}
levelBtns.forEach((b,i)=>b.onclick=()=>{initAudio();choose(i);tone(370+120*i);b.blur()});

function renderMenu(){syncPause();if(live())manualBook.close();
 const inMenu=s.mode==='lobby',end=s.mode==='result',paused=s.mode==='pause';
 $('app').classList.toggle('active',!inMenu);$('stage').hidden=$('cpu').hidden=inMenu;
 $('shade').hidden=!(end||paused);$('shade').classList.toggle('defeat',end&&s.winner===1);
 $('stage').inert=$('guide').inert=$('app').querySelector('header').inert=end||paused;
 recordMatch();micView();renderGarage();$('endBook').hidden=!end;
 if(!end&&!paused)return;
 const [a,b]=s.p, pts=end?s.wins:isRing()?[a.hp,b.hp]:[a.score,b.score];
 $('eyeline').textContent=(end?'MATCH END':'PAUSED')+'　/　'+levels[difficulty]+' AI · '+seriesName(s.need);
 $('endTitle').textContent=end?(s.winner===0?'你赢了':'AI 获胜'):'第 '+s.round+' 局 · 已暂停';
 $('finalScore').innerHTML=`<span>${pts[0]}</span><i>:</i><b>${pts[1]}</b>`;
 $('finalScore').setAttribute('aria-label',`你 ${pts[0]} 比 AI ${pts[1]}`);
 $('totalLabel').textContent=isRing()?'造成伤害':'本场得分';$('hitsLabel').textContent=isRing()?'命中次数':'成功冲撞';
 $('picks').textContent=a.total+(end||s.was==='break'?0:a.score);$('hits').textContent=a.hits;$('peakLabel').textContent=isRing()||s.order.every(k=>!k)?'最高连击':'单局最高分';$('peak').textContent=isRing()||s.order.every(k=>!k)?s.peak:Math.max(a.score,...s.history.map(v=>v[0]));
 $('rounds').replaceChildren();s.history.forEach(([x,y],i)=>{const el=document.createElement('span');el.title=circuits[s.order[i]].name;el.textContent=`${s.kind===4?circuits[s.order[i]].tag:'R'+(i+1)} ${x}:${y}`;el.style.color=team[+(y>x)];$('rounds').append(el)});
 $('next').textContent=end?'再战一场':'继续对战';$('shade').querySelector('.panel').scrollTop=0;
}
function clearInput(){keys.clear();finger=padFinger=null;Object.assign(controls[me],empty())}

function mode(m){
 if(!(s.mode==='count'&&m==='fight')){clearInput();Object.assign(controls[1],empty());aiTick=0}

 s.mode=m;renderMenu();
}
function ready(){
 if(live())return;
 initAudio();tone(360,.22,.045,800);document.activeElement?.blur();
 if(s.mode==='pause'){s.count=1.8;s.next=s.was;mode('count')}
 else{newMatch();particles=[];flash=0;startRound()}
 draw(0);
}
function pauseGame(){if(!live())return;s.was=s.mode==='count'?s.next:s.mode;mode('pause')}
const syncPause=bindPauseGuard({playing:live,paused:()=>s.mode==='pause',stop:pauseGame,resume:ready,release:clearInput});

$('start').onclick=$('continue').onclick=ready;
$('home').onclick=()=>{const load=s.load;s=fresh();s.load=load;mode('lobby')};
$('guide').onclick=$('seeHelp').onclick=()=>{if(live())return note('请先长按 P 暂停，再查看手册');openMatchBook()};
bindHelpKey(()=>$('guide').onclick());
function axes(){const c=controls[me];if(finger){const p=s.p[me],dx=finger.x-p.x,dy=finger.y-p.y,len=Math.max(24,Math.hypot(dx,dy));c.x=dx/len;c.y=dy/len}
else{const key=(a,b)=>+(keys.has(a)||keys.has(b));c.x=key('ArrowRight','KeyD')-key('ArrowLeft','KeyA');c.y=key('ArrowDown','KeyS')-key('ArrowUp','KeyW')}if(isRing())ringAxis(c)}

function skill(k){if(s.mode==='fight'){axes();controls[0][k]=true}}
const moveKeys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'];
window.addEventListener('keydown',e=>{
 if(manualBook.open||$('garage').open||$('career').open||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.code;


 if(!live()){
   if(k==='Enter'&&!e.repeat&&document.activeElement===document.body){e.preventDefault();ready()}
   return;
 }
 if(ringKey(e))return;
  if(moveKeys.includes(k)||['Space','ShiftLeft','ShiftRight','KeyE','KeyQ'].includes(k)){
  e.preventDefault();if(moveKeys.includes(k)){keys.add(k);axes()}else if(!e.repeat)skill(k==='KeyQ'?'power':k==='KeyE'?'block':'dash');
 }
});
window.addEventListener('keyup',e=>{keys.delete(e.code);if(moveKeys.includes(e.code)||isRing()&&['KeyJ','Space'].includes(e.code))axes()});

function point(e){const r=C.getBoundingClientRect();finger={x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height,id:e.pointerId}}
C.onpointerdown=e=>{if(isRing()?ringTouch(e):hitPowerBar(e))return;if(live()){point(e);C.setPointerCapture(e.pointerId)}};C.onpointermove=e=>{if(finger?.id===e.pointerId)point(e)};C.onlostpointercapture=C.onpointercancel=e=>{if(isRing())return ringRelease(e);finger=null;axes();input()};
$('cast').onpointerdown=()=>skill('power');$('rush').onpointerdown=()=>skill('dash');$('block').onpointerdown=()=>skill('block');

function effect(kind,x,y,txt,color){
  let count=kind==='bump'?16:kind==='win'?40:kind==='pick'?7:10;
  for(let j=0;j<count;j++){const a=rand(0,TAU),v=rand(45,kind==='win'?410:235);particles.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a),life:rand(.27,.61),size:rand(2,6),color})}
  if(txt)particles.push({x,y:y-34,txt,life:.84,vx:0,vy:-44,color});
  if(kind==='bump'){flash=.17;tone(300,.18,.07,80)}else if(kind==='rush')tone(145,.15,.035,635);else if(kind==='win')tone(524,.46,.08,1048);else if(kind==='shield')tone(910,.22,.03,480);else tone(txt==='+10'?710:920,.1,.027,1230);
}
function event(kind,p,txt,color){const fx=[++seq,kind,Math.round(p.x),Math.round(p.y),txt,color];s.fx.push(fx);if(s.fx.length>7)s.fx.shift();effect(...fx.slice(1))}
function label(text,sec=1.35){s.label=text;s.ttl=sec}
function add(type,x,y,vx=0,vy=0){s.items.push({type,x,y,vx,vy,age:0,id:++seq})}
function startRound(){
  s.p=s.p.map((old,i)=>Object.assign(makePlayer(i),{hits:old.hits,picks:old.picks,total:old.total}));particles=[];s.items=[];s.fx=[];s.t=45;s.ot=false;s.count=3;s.next='fight';s.star=.95;s.rock=2.7;s.bonus=6;s.magnet=8;s.ttl=0;aiTick=0;
  roundSetup();if(s.rule){mode('count');return}for(let x of [358,492])for(let y of [221,475]){add('star',x,y);add('star',W-x,y)}add('big',600,348);mode('count')
}
function place(type){let x,y;for(let k=0;k<30;k++){x=rand(70,1130);y=rand(144,548);if(s.p.every(p=>dxy({x,y},p)>123)&&s.items.every(o=>dxy({x,y},o)>74))break}add(type,x,y)}
function rock(){const left=Math.random()<.5,v=rand(182,244)+Math.min(s.round,3)*18+(s.t<=10?75:0);add('rock',left?-35:1235,rand(125,560),left?v:-v,rand(-85,85))}
