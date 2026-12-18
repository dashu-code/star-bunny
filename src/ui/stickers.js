// Six original vector reactions. Mini buttons and full stickers use the same drawings.
const reactions=[
 {word:'就这？',color:'#ffda39',fur:'#ffcf34',shine:'#fff18c',art:`
 <path d="M12 46L51 47 57 49 64 46 105 43Q103 64 91 67H74Q65 68 59 53H54Q49 68 40 68H26Q16 67 12 46Z" fill="#151325"/>
 <path d="M20 50h14L23 63zM68 50h15L71 62z" fill="#fff" stroke="none"/><path d="M38 51l-8 10M88 50l-8 10" stroke="#8be6ff" stroke-width="3"/>
 <path d="M35 78Q54 85 76 70Q70 96 45 85Z" fill="white" stroke-width="3.5"/><path d="M71 70l8 3" stroke-width="3.5"/>
 <path d="M91 24l3 12 12 3-12 3-3 12-3-12-12-3 12-3Z" stroke="#fff" fill="#fff" stroke-width="2"/>`},
 {word:'笑死！',color:'#5deeff',fur:'#ffdd43',shine:'#fff7b1',art:`
 <path d="M23 56Q29 42 43 54M67 53Q80 41 89 53" stroke-width="7" fill="none"/>
 <path d="M31 64Q56 72 82 61C78 102 39 106 31 64Z" fill="#46152f"/><path d="M44 86Q52 75 69 83Q59 96 44 86" fill="#ff5775" stroke="none"/>
 <path d="M34 66Q55 72 79 64L76 72Q59 79 38 73Z" fill="white" stroke-width="2.6"/>
 <path d="M26 58Q-3 58 5 76Q19 84 26 58ZM87 56Q114 53 108 71Q96 79 87 56Z" fill="#27bdff" stroke-width="3.5"/><path d="M10 70l4-4M102 64l-4-3" stroke="#eafcff" stroke-width="4"/>`},
 {word:'来战！',color:'#ff644a',fur:'#ff6a42',shine:'#ffba56',art:`
 <path d="M19 42L48 57Q47 71 31 67Q21 63 19 42ZM91 42L64 57Q66 70 80 66Q89 61 91 42Z" fill="#fff" stroke-width="4"/>
 <path d="M14 39l35 16M97 38L63 55" stroke-width="7"/><path d="M39 54v4m34-4v4" stroke-width="7"/>
 <path d="M32 86Q39 63 68 71Q78 74 82 87Q63 81 32 86Z" fill="white" stroke-width="4"/><path d="M44 77l4 6m16-11 4 9" stroke-width="2.6"/>
 <path d="M86 13Q87 25 75 25M92 13Q91 24 104 23M76 31Q88 30 87 42M104 29Q91 29 93 41" fill="none" stroke="#fff" stroke-width="6"/>`},
 {word:'破防了',color:'#5fbcff',fur:'#dce9ff',shine:'#fff',art:`
 <path d="M20 46Q34 54 43 41M68 41Q77 53 90 46" fill="none" stroke-width="5"/>
 <path d="M25 59L25 97Q33 104 43 99L42 59ZM70 59L70 99Q77 105 86 96V60Z" fill="#42cbff" stroke="#147ad5" stroke-width="3"/>
 <path d="M32 65v21M77 66v25" stroke="white" stroke-width="4"/><path d="M20 59Q32 53 44 59M67 59Q80 53 92 59" stroke-width="6" fill="none"/>
 <path d="M42 86C43 63 68 60 70 86Q53 80 42 86Z" fill="#44182e" stroke-width="3"/><path d="M49 80Q56 74 64 80" stroke="#ff6985" stroke-width="4"/>
 <path d="M41 22l16 10-4 7 9 9" stroke-width="3.5" fill="none"/>`},
 {word:'???',color:'#c798ff',fur:'#c8a5ff',shine:'#f6d9ff',art:`
 <path d="M16 37l15-5M75 41l16 4" stroke-width="5"/>
 <circle cx="33" cy="57" r="17" fill="#fff"/><circle cx="80" cy="58" r="12" fill="#fff"/>
 <path d="M39 57v1M84 56v1" stroke-width="8"/><ellipse cx="56" cy="80" rx="7" ry="9" fill="#411f4d" stroke-width="3"/>
 <path d="M80 14c0-17 27-15 22 0-2 6-10 5-10 12M92 35v.5" stroke="white" stroke-width="7" fill="none"/>`},
 {word:'666！',color:'#ff81b9',fur:'#ff93ae',shine:'#ffdbbb',art:`
 <path d="M31 31l5 14 16 1-12 10 4 14-13-8-13 8 4-14-11-10 15-1ZM81 31l5 14 16 1-12 10 4 14-13-8-13 8 4-14-11-10 15-1Z" fill="#ffef59" stroke-width="3.5"/>
 <path d="M43 70Q55 74 70 69Q58 101 43 70Z" fill="#9c2c58" stroke-width="3.5"/>
 <path d="M51 79Q56 77 62 79Q57 87 51 79" fill="#ff8eb6" stroke="none"/>
 <path d="M20 16v13M14 22h13M95 71v11m-5-6h10" stroke="#fff" stroke-width="4"/>`}
];
function faceArt(k){
 const r=reactions[k];
 const shape='M25 35C-2 5 23 -6 44 26Q54 23 66 26C84 -6 111 4 88 36C110 47 112 88 78 97Q55 106 30 97C0 90 0 53 25 35Z';
 return `<svg class="reactionArt" aria-hidden="true" viewBox="0 0 112 110" xmlns="http://www.w3.org/2000/svg"><g stroke="#161223" stroke-width="4.8" stroke-linejoin="round" stroke-linecap="round" fill="none">
 <path d="${shape}" fill="${r.fur}" stroke="#fff" stroke-width="11"/>
 <path d="${shape}"/><path d="M21 31Q9 8 28 16L38 28M74 27Q89 6 93 16L86 30" fill="#ff8190" stroke="none"/>
 <path d="M16 71Q21 22 72 33Q37 31 24 70" fill="${r.shine}" stroke="none"/>
 <path d="M14 70Q45 103 99 72Q83 113 30 94Q13 87 14 70Z" stroke="none" fill="#800d3626"/>
 <path d="M20 73l7 1m57 0 7-1" stroke="#e2325588" stroke-width="7"/>${r.art}</g></svg>`;
}
function showBurst(slot,p,k,word=reactions[k].word){
 const speaker=friendRoom?names[p]:p===me?'你':online?'室友':'AI';
 slot.setAttribute('aria-label',speaker+'：'+word);
 slot.innerHTML='<div class="stampPop">'+burstArt(p,k,word)+'</div>';
 if(friendRoom)slot.querySelector('[data-speaker]').textContent=shortName(speaker,4);
}
function burstArt(p,k,word=reactions[k].word){
 const r=reactions[k],speaker=p===me?'你':online?'室友':'AI',seat=online?`  /  ${p+1}P`:'';
 const stars='<path fill="#fff" d="M19 18l2 7 8 3-8 2-2 8-3-8-7-2 7-3ZM290 65l3 9 9 3-9 3-3 9-3-9-9-3 9-3ZM117 9l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/>';
 return `<svg aria-hidden="true" class="blastBg" viewBox="0 0 326 126" preserveAspectRatio="none">
 <path d="M6 61L39 49 17 12 78 32 93 5 118 38 222 13 208 31 308 17 284 44 322 38 295 69 318 86 263 88 293 117 215 100 178 119 142 99 85 123 79 102 14 115 32 87Z" stroke="#110f1b" stroke-width="5" fill="${r.color}"/>
 <path fill="#ffffffa6" d="M26 24L124 64 39 35ZM126 93L286 108 251 96ZM151 51L297 23 273 37ZM60 84L23 108 88 88ZM197 86L304 49 269 75Z"/>
 <path d="M89 52L303 29 267 54 306 49 280 83 297 94 121 111 99 89Z" fill="#151120"/>
 ${stars}</svg>
 <div class="bigFace ${k===4?'questionFace':''}">${faceArt(k)}</div>
 <svg aria-hidden="true" class="blastCopy" viewBox="0 0 326 126" preserveAspectRatio="none">
 <g transform="translate(${p?115:205} 74) rotate(${p?4:-5}) skewX(-10)" font-family="Microsoft YaHei UI,Microsoft YaHei,Arial,sans-serif" font-weight="1000" text-anchor="middle" stroke-linejoin="round">
 <text y="22" fill="${r.color}" stroke="#121020" stroke-width="9" font-size="49" textLength="154" lengthAdjust="spacingAndGlyphs">${word}</text>
 <text y="17" fill="#fff" stroke="#fff" stroke-width=".65" font-size="49" textLength="154" lengthAdjust="spacingAndGlyphs">${word}</text>
 </g>
 <g transform="translate(${p?93:134} 10)"><path d="M9 0H96L87 25H0Z" fill="${team[p]}" stroke="#120f1b" stroke-width="3"/><text data-speaker x="48" y="19" text-anchor="middle" font-size="18" fill="#15111e" font-weight="950">${speaker}${seat}</text></g></svg>`;
}
// Match channel: the room owner accepts only a whitelisted sticker and publishes
// its ID once. Snapshot replays neither retrigger the sound nor reset the timer.
const stickerGap=3000,stickerLife=2180,stickerTray=$('stickerTray');
const sentStampAt=[-Infinity,-Infinity],seenStamp=[0,0],stampTimers=[0,0],pulses=[null,null];
let stickerId=0,stampReply=0,stampUnlock=0,stampPending=false,stampRound=0;
const between=()=>s.mode==='break'||(s.mode==='count'&&s.round>1&&!s.ot&&s.t===45&&s.next==='fight');
const stampOn=()=>(s.mode==='fight'||between())&&(!online||paired);
let lastStampPhase='';
const validStamp=k=>Number.isInteger(k)&&k>=0&&k<reactions.length;
const chips=reactions.map((r,k)=>{
 const b=document.createElement('button');b.type='button';b.className='stickerKey';
 b.title=`${k+1} · ${r.word}`;b.setAttribute('aria-label',`发送表情 ${r.word}，按 ${k+1}`);
 b.style.setProperty('--inkpop',r.color);b.innerHTML=`<span>${k+1}</span>`+faceArt(k);
 b.onclick=()=>{sendStamp(k);b.blur()};$('stampKeys').append(b);return b;
});
function hideStamp(p){
 clearTimeout(stampTimers[p]);const slot=$('stamp'+p);slot.hidden=true;slot.removeAttribute('aria-label');slot.replaceChildren();pulses[p]=null;
}
function syncQuiet(){
 const btn=$('stampMute');btn.setAttribute('aria-pressed',String(quiet));
 btn.title=(quiet?'恢复对方表情和喊话':'屏蔽对方表情和喊话')+' (M)';btn.setAttribute('aria-label',btn.title);
 if(quiet){clearTimeout(stampReply);hideStamp(1-me)}
}
$('stampMute').onclick=()=>{$('hush').click();$('stampMute').blur();note(quiet?'已屏蔽对方的表情和喊话':'已恢复对方的表情和喊话')};
function setStampLock(k=-1,ms=0){
 clearTimeout(stampUnlock);if(between()&&ms)ms=1600;stampPending=ms>0;
 stickerTray.classList.toggle('cooling',stampPending);
 chips.forEach((b,n)=>{b.disabled=stampPending||!stampOn();b.classList.toggle('picked',stampPending&&n===k)});
 if(stampPending)stampUnlock=setTimeout(()=>setStampLock(),ms);
}
function stampView(){
 stickerTray.hidden=!live();stickerTray.classList.toggle('sleep',!stampOn());
 const intermission=between();document.body.classList.toggle('interval',intermission);
 const phase=intermission?'break'+(s.round+(s.mode==='break'?1:0)):s.mode+s.round;
 if(!stampOn()||phase!==lastStampPhase){
  clearTimeout(stampReply);hideStamp(0);hideStamp(1);if(!me)s.stamps=null;
  if(intermission||stampRound!==s.round||s.mode==='lobby'||s.mode==='result'||lastStampPhase.startsWith('break')){
   sentStampAt.fill(-Infinity);setStampLock();
  }
  if(s.mode==='lobby'||s.mode==='result'||!stampOn())seenStamp.fill(0);
 }
 lastStampPhase=phase;stampRound=s.round;
 for(const b of chips)b.disabled=!stampOn()||stampPending;
 syncQuiet();
}
function showStamp(p,k){
 const slot=$('stamp'+p);hideStamp(p);slot.hidden=false;
 slot.style.setProperty('--popColor',reactions[k].color);
 showBurst(slot,p,k);
 const pilot=s.p[p];pulses[p]={time:performance.now(),x:pilot.x,y:pilot.y,color:reactions[k].color};
 stampTimers[p]=setTimeout(()=>hideStamp(p),stickerLife);
 const pitch=[395,740,259,462,545,885][k];tone(pitch,.18,.042,pitch*([1.9,1.5,2.5,.45,.67,1.65][k]));
}
function readStamps(){
 if(!stampOn()||!s.stamps)return;
 for(let p=0;p<2;p++){
  const stamp=s.stamps[p];if(!stamp||!validStamp(stamp.k)||!Number.isSafeInteger(stamp.n)||seenStamp[p]>=stamp.n)continue;
  seenStamp[p]=stamp.n;
  if(p!==me&&quiet)continue;
  if(p===me)setStampLock(stamp.k,stickerGap);
  showStamp(p,stamp.k);
 }
}
function acceptStamp(p,k){
 if(me!==0||!stampOn()||!validStamp(k)||(p!==0&&p!==1))return false;
 const now=performance.now();if(now-sentStampAt[p]<(between()?1600:stickerGap))return false;
 sentStampAt[p]=now;s.stamps??=[null,null];s.stamps[p]={k,n:++stickerId};
 readStamps();if(channel)channel.sync();return true;
}
function sendStamp(k){
 if(!stampOn()||stampPending||!validStamp(k)||document.querySelector('dialog[open]'))return;
 initAudio();
 if(me===1){channel.submit('emote'+k);setStampLock(k,stickerGap);return}
 if(!acceptStamp(0,k)||online||quiet)return;
 const game=s,phase=lastStampPhase,reply=[2,4,0,1,4,5][k];
 clearTimeout(stampReply);
 stampReply=setTimeout(()=>{
  if(stampOn()&&s===game&&phase===lastStampPhase&&!quiet)acceptStamp(1,reply);
 },800);
}
window.addEventListener('keydown',e=>{
 if(!stampOn()||e.repeat||e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]'))return;
 if(e.code==='KeyM'){e.preventDefault();$('stampMute').click();return}
 if(/^[1-6]$/.test(e.key)){e.preventDefault();sendStamp(Number(e.key)-1)}
});
const stillStamps=matchMedia('(prefers-reduced-motion: reduce)').matches;
function stampWaves(){
 if(stillStamps)return;
 for(let i=0;i<2;i++){
  const q=pulses[i];if(!q)continue;
  const u=(performance.now()-q.time)/620;if(u>=1){pulses[i]=null;continue}
  g.save();g.beginPath();g.rect(0,84,W,507);g.clip();g.globalAlpha=(1-u)*.9;
  const r=35+82*(1-(1-u)**3);disk(q.x,q.y,r,null,q.color,4*(1-u)+1);
  for(let n=0;n<12;n++){
   const a=TAU*n/12+.18,R=r+(n%2?4:20);
   local(q.x+Math.cos(a)*R,q.y+Math.sin(a)*R,a,1,()=>path('M-5 -2L12 0 -5 2Z',n%3?q.color:'#fff'));
  }
  g.restore();
 }
}
// Local art only: automatic result stickers are not chat messages. The two peers
// derive each reaction from the same winner and preset, never from viewer order.
function finishSticker(p,k,word=reactions[k].word){
 if(!openMic||s.mode!=='result'||(quiet&&p!==me))return;
 const slot=$('finish'+p);
 slot.style.setProperty('--flashColor',reactions[k].color);
 showBurst(slot,p,k,word);
}
function clearFinish(p){const el=$('finish'+p);el.replaceChildren();el.removeAttribute('aria-label')}
function showOutcome(p){
 const win=s.winner===p,kind=finishType();
 if(win)finishSticker(p,0,kind==='sweep'?'零封！':kind==='gold'?'绝杀！':'拿下！');
 else finishSticker(p,3,kind==='sweep'?'破防了':'差一点');
}
function podiumView(){
 $('podium').hidden=!openMic;
 for(let p=0;p<2;p++){clearFinish(p);if(openMic)showOutcome(p)}
}
function quipArt(p,k,answer=false){
 if(k===3)return [5,'GG！'];
 if(answer)return [[2,'再来！'],[2,'来战！'],[1,'笑死！']][k];
 if(p===s.winner)return [[0,'就这？'],[1,'笑死！'],[0,'让你！']][k];
 return [[4,'不服！'],[2,'来战！'],[3,'破防了']][k];
}
