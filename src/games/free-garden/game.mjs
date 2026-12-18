// 自由创作只留在本次页面内。一次笔划（含拖动）或一次清空均可撤销。
export default function mount({root}) {
  const colors=[['樱粉','#ff83b6'],['月黄','#ffcf65'],['薄荷','#6df4cc'],['丁香','#bc9aff']];
  const petals=(n,r,color)=>Array.from({length:n},(_,i)=>
    `<ellipse cy="-10" rx="${r}" ry="11" transform="rotate(${360*i/n})" fill="${color}" stroke="#fff" stroke-opacity=".52"/>`).join('');
  const flowers=colors.map(([,color],i)=>`<svg viewBox="-30 -26 60 68" aria-hidden="true">
    <ellipse cy="33" rx="26" ry="6" fill="#382462" opacity=".25"/>
    <path d="M0 30Q-5 17 0 0" stroke="#65efc4" stroke-width="4" fill="none"/>
    <path d="M0 31Q-22 32-23 17Q-4 17 0 31M0 31Q0 15 20 14Q20 29 0 31" fill="#54dbae" stroke="#bafadd"/>
    ${petals([5,9,6,7][i],[9,4.7,7,6][i],color)}
    <circle r="8" fill="${i===1?'#f38f51':'#ffd26c'}" stroke="#fff3b3" stroke-width="2"/><circle cx="-2" cy="-2" r="2" fill="white"/>
  </svg>`);
  root.innerHTML=`<style>
    #localRoot.garden{padding:clamp(10px,2vw,19px);background:#1d2546;border:1px solid #414f7d}
    .garden .palette{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:13px}
    .garden button{background:#30395d;border:1px solid #6977a2;color:white;padding:7px 12px;font-size:14px;display:flex;align-items:center;gap:6px;min-height:40px}
    .garden button[aria-pressed=true]{background:var(--ink);border-color:white;color:#172039;font-weight:bold}
    .garden button svg{width:24px;height:28px}.garden .undo{margin-left:auto}
    .garden .meadow{width:100%;position:relative;isolation:isolate;overflow:hidden;aspect-ratio:9/5;min-height:275px;max-height:58vh;background:linear-gradient(#151c50,#524590 48%,#cf8cbf 85%);border-radius:14px;touch-action:none;user-select:none;cursor:crosshair}
    .garden .sky{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
    .garden .meadow:focus-visible,.garden button:focus-visible{outline:3px solid #fff;outline-offset:3px}
    .garden .meadow:focus-visible:after{content:'';position:absolute;top:var(--y,50%);left:var(--x,50%);translate:-50% -50%;border:2px dashed white;box-shadow:0 0 10px #ffe3ad;width:38px;height:38px;border-radius:50%}
    .garden .bloom{position:absolute;width:clamp(38px,7%,68px);transform-origin:center bottom;translate:-50% -38%;pointer-events:none}
    .garden .bloom svg{display:block;rotate:var(--tilt);width:100%}
    .garden p{font-size:14px;color:#c3cce9;margin:12px 3px 0}
    @media(prefers-reduced-motion:no-preference){.garden .bloom{animation:sprout .36s ease-out}@keyframes sprout{from{scale:0}70%{scale:1.14}to{scale:1}}}
    @media(max-width:620px){.garden .palette{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.garden button{padding:6px 1px;justify-content:center;gap:2px}.garden .palette button:not([aria-pressed]){grid-column:span 2;margin:0}.garden button svg{width:19px}.garden .meadow{aspect-ratio:1/1.06}}
  </style>
  <div class="palette" role="group" aria-label="花色与工具">${colors.map(([name,color],i)=>`<button type="button" style="--ink:${color}" aria-pressed="${!i}">${flowers[i]}${name}</button>`).join('')}
    <button type="button" class="undo" disabled>撤销</button><button type="button" disabled>清空</button>
  </div>
  <div class="meadow" tabindex="0" role="application" aria-label="自由花园，方向键移动，空格种花，数字键换色">
    <svg class="sky" viewBox="0 0 900 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><radialGradient id="moonlight"><stop stop-color="#ffe2a0" stop-opacity=".45"/><stop offset="1" stop-color="#ffa1dc" stop-opacity="0"/></radialGradient>
        <linearGradient id="mist" x2="0" y2="1"><stop stop-color="#cfc4ff"/><stop offset="1" stop-color="#666dc6"/></linearGradient>
        <path id="clouds" d="M-40 65Q0 -5 90 31Q137 -36 211 11Q290 -49 361 31Q418 12 465 44Q530 -14 616 20Q672 -40 741 2Q805 -24 835 38Q900 11 950 38V260H-40Z"/>
      </defs>
      ${Array.from({length:92},(_,i)=>`<circle cx="${(i*127)%901}" cy="${(i*i*41)%317}" r="${i%3*.53+.6}" fill="#f0faff" opacity=".7"/>`).join('')}
      <circle cx="578" cy="111" r="147" fill="url(#moonlight)"/>
      <path d="M586 65A48 48 0 1 0 622 130Q551 139 586 65" fill="#ffedb0"/>
      ${[[174,78],[326,111],[631,52],[718,154],[393,61],[462,182],[838,78],[256,205]].map(([x,y])=>`<path transform="translate(${x} ${y})" fill="#fff6ce" d="M0-10 2-2 8 0 2 2 0 10-2 2-8 0-2-2Z"/>`).join('')}
      <use href="#clouds" y="232" fill="url(#mist)" opacity=".53"/>
      <use href="#clouds" transform="translate(900 281) scale(-1 1)" fill="#ffcee9" opacity=".63"/>
      <g transform="translate(357 350) rotate(-9)" fill="#fff7f9" stroke="#d1c2ff" stroke-width="3">
        <ellipse cx="-16" cy="-50" rx="11" ry="33" transform="rotate(-8)"/><ellipse cx="16" cy="-50" rx="11" ry="33" transform="rotate(8)"/>
        <ellipse cx="-21" cy="-55" rx="5" ry="19" fill="#ffbad9" stroke="none"/><ellipse cx="21" cy="-55" rx="5" ry="19" fill="#ffbad9" stroke="none"/>
        <ellipse cy="-5" rx="41" ry="34"/><path d="M-21-9q5 6 10 0M11-9q5 6 10 0M-5-4q5 5 10 0" fill="none" stroke="#3d306a" stroke-linecap="round"/>
        <path d="M-26 0h6M20 0h6" stroke="#ff9ebc" stroke-width="6" stroke-linecap="round"/>
      </g>
      <use href="#clouds" y="334" fill="url(#mist)" stroke="#eae5ff" stroke-width="3"/>
      <use href="#clouds" transform="translate(900 404) scale(-1 1)" fill="url(#mist)"/>
    </svg>
  </div><p>方向键移动 · 空格种花 · 1–4 换色。离开后花园会重置。</p>`;
  root.classList.add('garden');
  const field=root.querySelector('.meadow'),buttons=[...root.querySelectorAll('button')];
  const [undo,clear]=buttons.slice(4),swatches=buttons.slice(0,4);
  const controller=new AbortController(),listen=(node,key,fn)=>node.addEventListener(key,fn,{signal:controller.signal});
  const history=[];
  let plants=[],ink=0,x=50,y=50,pointer=null;
  function choose(i){ink=i;swatches.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))}
  swatches.forEach((b,i)=>listen(b,'click',()=>choose(i)));
  function backup(){history.push(plants.slice());if(history.length>20)history.shift()}
  function refresh(next){
    for(const plant of plants)if(!next.includes(plant))plant.remove();
    plants=next;
    for(const plant of plants)if(!plant.isConnected)field.append(plant);
    undo.disabled=!history.length;clear.disabled=!plants.length;
  }
  listen(undo,'click',()=>{if(history.length)refresh(history.pop())});
  listen(clear,'click',()=>{backup();refresh([])});
  function cursor(a,b){
    x=Math.max(4,Math.min(96,a));y=Math.max(5,Math.min(91,b));
    field.style.setProperty('--x',x+'%');field.style.setProperty('--y',y+'%');
  }
  function plant(){
    const el=document.createElement('span');el.className='bloom';el.innerHTML=flowers[ink];
    el.style.cssText=`left:${x}%;top:${y}%;--tilt:${Math.random()*32-16}deg`;
    if(plants.length>=200)plants.shift().remove();
    plants.push(el);field.append(el);clear.disabled=undo.disabled=false;
  }
  function place(e,first){
    const box=field.getBoundingClientRect();
    const a=e.clientX-box.left,b=e.clientY-box.top;
    if(!first&&Math.hypot(a-x*box.width/100,b-y*box.height/100)<Math.max(26,box.width*.045))return;
    if(a<0||b<0||a>box.width||b>box.height)return;
    cursor(100*a/box.width,100*b/box.height);plant();
  }
  listen(field,'pointerdown',e=>{
    if(pointer!==null||e.button!==0)return;
    field.setPointerCapture(e.pointerId);pointer=e.pointerId;backup();place(e,true);
  });
  listen(field,'pointermove',e=>{if(pointer===e.pointerId)place(e,false)});
  listen(field,'lostpointercapture',e=>{if(pointer===e.pointerId)pointer=null});
  listen(root,'keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    if(/^[1-4]$/.test(e.key))choose(Number(e.key)-1);
    else if(e.target!==field)return;
    else if([' ','Enter'].includes(e.key)){if(!e.repeat){backup();plant()}}
    else if(e.key==='ArrowLeft')cursor(x-5,y);
    else if(e.key==='ArrowRight')cursor(x+5,y);
    else if(e.key==='ArrowUp')cursor(x,y-6);
    else if(e.key==='ArrowDown')cursor(x,y+6);
    else return;
    e.preventDefault();
  });
  return ()=>controller.abort();
}
