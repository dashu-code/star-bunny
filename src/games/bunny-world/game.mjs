// 两套画面共用一份家园和世界坐标；不读角色、战绩或其他游戏的存储槽。
const palette=['#ff769e','#ffc54e','#a78bff','#4ef2df','#ff8857'];
const names=['樱桃','蜜金','丁香','薄荷','晚霞'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi;
const blank=()=>({version:1,x:0,z:2,face:0,mode:2,yaw:-.19,zoom:1,shade:0,flowers:Array(15).fill(-1),meadow:[],carry:-1,vase:[]});
const colorId=n=>Number.isInteger(n)&&n>=0&&n<palette.length;
function stroll(x,z){
  x=clamp(x,-10.8,10.8);
  return [x,clamp(z,.6,Math.min(5.1,5.75-.019*x*x))];
}
function restore(d) {
  if(!d||d.version!==1||!Array.isArray(d.flowers)||d.flowers.length!==15||!d.flowers.every(n=>n===-1||colorId(n))||
    !Array.isArray(d.vase)||d.vase.length>3||!d.vase.every(colorId)||!(d.carry===-1||colorId(d.carry)))return null;
  const s=blank();
  for(const [k,a,b] of [['x',-10.8,10.8],['z',.6,5.1],['face',-Math.PI,Math.PI],['yaw',-7,7],['zoom',.75,1.6]])if(finite(d[k],a,b))s[k]=d[k];
  [s.x,s.z]=stroll(s.x,s.z);if(d.mode===3)s.mode=3;if(colorId(d.shade))s.shade=d.shade;
  // 旧 v1 只有十五处固定花位；自由坐标是可选的增量，不改原来的色号和槽名。
  if(d.meadow!==undefined){
    if(!Array.isArray(d.meadow)||d.meadow.length>limit)return null;
    for(const p of d.meadow){
      if(!Array.isArray(p)||p.length!==3||!inSoil(p)||!colorId(p[2]))return null;
      s.meadow.push(p.slice());
    }
  }
  s.flowers=d.flowers.slice();s.carry=d.carry;s.vase=d.vase.slice();return s;
}
function area(s) {return s.z>3.7?0:Math.abs(s.x+7)<2.9?-1:Math.abs(s.x-7)<2.9?1:0;}
const limit=96, soil=[-9.32,-4.68,-3.04,-.1];
const inSoil=([x,z])=>finite(x,soil[0],soil[1])&&finite(z,soil[2],soil[3]);
const point=(x,z)=>[+clamp(x,soil[0],soil[1]).toFixed(2),+clamp(z,soil[2],soil[3]).toFixed(2)];
function* gardenFlowers(s){
  for(const [i,id] of s.flowers.entries())if(colorId(id))yield [...beds[i],id,i];
  for(const [i,p] of s.meadow.entries())yield [...p,beds.length+i];
}
function nearest(s,[x,z]){
  let at=-1,r=.46;
  for(const [a,b,,i] of gardenFlowers(s)){
    const d=Math.hypot(x-a,z-b);if(d<r){at=i;r=d;}
  }
  return at;
}
// 一笔内即使浏览器只发出两个指针事件，也沿世界坐标补齐中间花朵。
function trail(a,b,plant){
  if(!a){plant(b);return;}
  const dx=b[0]-a[0],dz=b[1]-a[1],n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.16));
  for(let i=1;i<=n;i++)plant(point(a[0]+dx*i/n,a[1]+dz*i/n));
}
function arrangement(s){return {flowers:s.flowers.slice(),meadow:s.meadow.slice(),carry:s.carry,vase:s.vase.slice()};}
function arrange(s,op,i) {
  if(op==='reset') {s.flowers.fill(-1);s.meadow=[];s.carry=-1;s.vase=[];return true;}
  if(op==='vase' && area(s)===1) {
    if(s.carry===-1) {if(!s.vase.length)return false;s.carry=s.vase.pop();}
    else {s.vase.push(s.carry);s.carry=s.vase.length>3?s.vase.shift():-1;}
    return true;
  }
  if(area(s)!==-1)return false;
  if(op==='clear'){s.flowers.fill(-1);s.meadow=[];return true;}
  if(op!=='move'&&op!=='grow')return false;
  // 场景、键盘和排种按钮都在同一片地上拾取/交换，花朵不会叠在一起。
  const fixed=Number.isInteger(i)&&i>=0&&i<beds.length;
  const p=fixed?beds[i]:i;
  if(!Array.isArray(p)||!inSoil(p))return false;
  const at=nearest(s,p),j=at-beds.length;
  const old=at<0?-1:j<0?s.flowers[at]:s.meadow[j][2];
  const id=op==='grow'?s.shade:s.carry;
  if(old===id)return false;
  if(at<0&&!fixed){
    if(s.meadow.length>=limit)return false;
    s.meadow.push([...point(...p),id]);
  }else if(j<0)s.flowers[at<0?i:at]=id;
  else if(id===-1)s.meadow.splice(j,1);
  else s.meadow[j]=[s.meadow[j][0],s.meadow[j][1],id];
  if(op==='move')s.carry=old;
  return true;
}
const beds=Array.from({length:15},(_,i)=>[-7+(i%5-2)*.86,-2.45+Math.floor(i/5)*.88]);
const trees=[[-11,-3,1],[-9.8,-5,.8],[-4.25,-4.2,1.1],[-3.5,-5.4,.67],[3.8,-4.5,1],[10.6,-3.7,1.1],[11,-1,.63],[-11.4,3,.76],[11.6,4,.9]];
const lamps=[[-3,0],[3,0],[-9.8,1.3],[9.9,1.3],[-4,4.6],[4,4.6]];
const tau=Math.PI*2;
function camera(s,w,h) {
  // 镜头不读交互分区。靠近花园时沿小径连续取景，给手指和画笔留出空间。
  const t=clamp(1-Math.abs(s.x+7)/6,0,1),near=t*t*(3-2*t);
  const cx=s.x-(s.x+7)*near*.64,cz=s.z-1.25-near*(.85+.56*(s.z-2));
  const pitch=.66, sp=Math.sin(pitch), cp=Math.cos(pitch), sn=Math.sin(s.yaw),cs=Math.cos(s.yaw);
  const scale=Math.min(h/10.9,w/Math.min(22,Math.max(9,w/h*11)))*(1+.48*near);
  const focus=h*1.17,dist=focus/(scale*s.zoom),mid=h*.55;
  const project=(x,z,y=0)=>{
    const a=x-cx,b=z-cz;
    if(s.mode===2)return [w/2+a*scale,mid+(b*.64-y)*scale];
    const d=a*sn+b*cs,k=focus/(dist-d*cp-y*sp);
    return [w/2+(a*cs-b*sn)*k,mid+(d*sp-y*cp)*k];
  };
  function ground(u,v,y=0) {
    if(s.mode===2)return [cx+(u-w/2)/scale,cz+((v-mid)/scale+y)/.64];
    const b=(v-mid)/focus,den=sp+cp*b;
    if(den<=.02)return [s.x,s.z];
    const d=(b*(dist-y*sp)+y*cp)/den,r=(u-w/2)*(dist-d*cp-y*sp)/focus;
    return [cx+r*cs+d*sn,cz-r*sn+d*cs];
  }
  return {w,h,cx,cz,sn,cs,sp,cp,scale,focus,dist,mid,project,ground};
}

export default function mount({root,store}) {
  const raw=store.read('home',null),restored=restore(raw),s=restored||blank();
  const protectedSave=raw!==null&&!restored;
  root.classList.add('bw');
  root.innerHTML=`<style>
    main:has(>#localRoot.bw){width:min(1180px,96vw);margin:1.5vh auto}main:has(>.bw)>header h1{font-size:21px;letter-spacing:2px}main:has(>.bw)>header a{padding:7px 12px;font-size:14px}main:has(>.bw)>p{margin:7px 0;color:#cddaf8;font-size:14px}
    #localRoot.bw{padding:0;overflow:hidden;border:1px solid #4c6385;background:#101f36;border-radius:19px;box-shadow:0 14px 46px #080d2266}
    .bw .view{position:relative;height:clamp(310px,61vh,680px);isolation:isolate;background:linear-gradient(180deg,#22265e,#73569f 36%,#f795a0 58%,#345689 80%,#143d60);overflow:hidden;user-select:none;touch-action:none}
    .bw canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}.bw button{font:600 14px/1.35 system-ui;color:#edf5ff;padding:9px 13px;border:1px solid #557397;background:#223756;border-radius:11px;min-height:38px;touch-action:manipulation}.bw button:not(:disabled):hover{border-color:white}.bw button[aria-pressed=true],.bw button.go{background:#9cf2df;color:#122d39;border-color:#beffeb}.bw button:focus-visible{outline:3px solid #fff4aa}
    .bw .bar,.bw .line,.bw .modes,.bw .tools,.bw .walk{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.bw .bar{position:absolute;inset:12px 12px auto;justify-content:space-between;pointer-events:none}.bw .bar>*{pointer-events:auto}.bw .tag,.bw .modes,.bw .walk{background:#122340d9;border:1px solid #beedff42;box-shadow:0 4px 18px #12244530;padding:5px;border-radius:15px}.bw .tag{padding:8px 13px;font-size:14px;letter-spacing:1px}.bw .tag b{color:#ffda84}.bw .modes button,.bw .walk button{background:transparent;border:1px solid transparent;min-height:32px;padding:5px 10px}.bw .modes button[aria-pressed=true],.bw .walk button[aria-pressed=true]{color:#103c46;background:#a1f3dd}
    .bw .walk{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);flex-wrap:nowrap;white-space:nowrap}.bw .zoom{position:absolute;right:14px;top:73px;display:grid;gap:6px}.bw .zoom button{min-width:39px;background:#162846c9}.bw [hidden]{display:none!important}
    html:has(#localRoot.bw){scrollbar-gutter:stable;overflow-anchor:none}
    .bw .walk button[data-going]{border-color:#ffdc8a;color:#ffdc8a}
    .bw .walk button[data-going][aria-pressed=true]{background:#ffdc8a;color:#34283f}
    .bw .ink:focus-visible{outline:2px dashed #ffe39c;outline-offset:-4px}
    .bw .dock{position:relative;padding:12px 16px;display:grid;gap:9px;background:linear-gradient(115deg,#132a43,#181f3a)}
    .bw .line{justify-content:space-between}.bw .tools{gap:7px}.bw .help{font-size:14px;color:#d7eaff}.bw .save{font-size:12px;color:#aae6d3}.bw .save.error{color:#ffbb88}.bw .pocket{color:#ffe5ae;font-weight:600}
    .bw .strip{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;min-height:44px}
    .bw .garden{display:flex;align-items:center;flex-wrap:wrap;gap:10px}
    .bw .colors{background:#0c192e;padding:4px;border-radius:28px;gap:4px}
    .bw .swatch{background:var(--tone);min-width:34px;min-height:34px;padding:0;border-radius:50%;border:4px solid #0c192e;box-shadow:inset 0 -5px #12103224}
    .bw .swatch[aria-pressed=true]{outline:2px solid white;outline-offset:-2px;background:var(--tone);border-color:#0c192e}
    .bw .swatch[aria-pressed=true]:after{content:'✦';color:#161734;font-size:18px}.bw .swatch:focus-visible{box-shadow:0 0 0 3px #ffda84}
    .bw .plots{position:absolute;bottom:calc(100% + 6px);right:8px;display:grid;grid-template-columns:repeat(5,39px);touch-action:none;gap:4px;background:#101e35f2;border:1px solid #517899;padding:8px;border-radius:14px;box-shadow:0 8px 24px #12214550}
    .bw .plots button{font-size:21px;padding:0;line-height:1;color:var(--tone);touch-action:none}.bw .plots button.current{border-color:#fff5a3}
    .bw .clear{color:#ffc2ae}.bw .stamp{font-size:12px;letter-spacing:2px;color:#b7cbde}
    @media(max-width:875px){.bw .strip{min-height:92px;align-content:center}.bw .dock{padding:10px}.bw button{padding:7px 9px;font-size:13px}.bw .garden{gap:6px}.bw .tools{gap:4px}}
    @media(max-width:630px){.bw .view{height:52svh;min-height:310px}.bw .bar{inset:8px 8px auto}.bw .tag{font-size:12px;padding:7px}.bw .help{font-size:13px}.bw .walk{bottom:8px}.bw .zoom{right:8px;top:60px}.bw .strip{min-height:140px;align-content:start}.bw .garden{justify-content:center;width:100%}.bw .swatch{min-width:40px;min-height:40px}.bw .line{font-size:13px}.bw .stamp{display:none}.bw .plots{bottom:calc(100% + 66px)}.bw .actions{margin-left:auto}.bw button{padding:7px 8px}}
    @media(max-height:510px) and (orientation:landscape){main:has(>.bw)>p,.bw .stamp{display:none}main:has(>.bw){margin:3px auto}main:has(>.bw)>header{margin-bottom:3px}.bw .view{height:calc(100svh - 145px);min-height:214px}.bw .dock{padding:6px 8px;gap:3px}.bw .walk{bottom:4px}.bw .strip{min-height:42px;align-content:center}.bw .tag,.bw .help,.bw .line{font-size:12px}.bw .tools{gap:3px}.bw .garden{gap:6px;width:auto}.bw button{font-size:12px;padding:5px 7px;min-height:34px}.bw .swatch{min-width:32px;min-height:32px}.bw .bar{inset:4px 6px auto}.bw .zoom{top:53px;right:7px;gap:4px}.bw .plots{bottom:calc(100% + 3px)}}
  </style>
  <div class="view"><canvas class="sky"></canvas><canvas class="space" hidden></canvas><canvas class="ink" tabindex="0" aria-label="月港小径，点地面移动，进入花园按 G 定位画笔"></canvas>
    <div class="bar"><span class="tag"><b>✦</b> <span class="place"></span></span><div class="modes"><button data-mode="2">2D</button><button data-mode="3">3D</button></div></div>
    <div class="zoom" hidden><button data-turn="-1" aria-label="左转">↶</button><button data-turn="1" aria-label="右转">↷</button><button data-zoom="1" aria-label="放大">＋</button><button data-zoom="-1" aria-label="缩小">−</button></div>
    <div class="walk" aria-label="步行前往"><button data-go="-1">花园</button><button data-go="0">月港广场</button><button data-go="1">海边小屋</button></div>
  </div>
  <div class="dock">
    <div class="line"><span class="pocket"></span><span class="save" role="status"></span></div>
    <div class="strip">
      <div class="garden" hidden>
        <div class="tools colors" role="group" aria-label="花色">${palette.map((c,i)=>`<button style="--tone:${c}" data-color="${i}" class="swatch" aria-label="${names[i]}" title="${i+1} · ${names[i]}"></button>`).join('')}</div>
        <div class="tools"><button data-tool="grow">种花</button><button data-tool="move">移植</button><button class="go take">抱起</button><button data-tool="walk">漫步</button><button class="grid" aria-expanded="false">排种</button></div>
        <div class="plots" hidden>${beds.map((_,i)=>`<button data-bed="${i}" aria-label="花格 ${i+1}"></button>`).join('')}</div>
      </div>
      <span class="stamp">✦　月港花信　/　星际邮局</span>
      <div class="tools actions"><button class="go vase" hidden></button><button class="undo">撤销</button><button class="clear" hidden>清空花圃</button><button class="reset">重置家园</button></div>
    </div>
    <span class="help" aria-live="polite"></span>
  </div>`;
  const $=q=>root.querySelector(q), all=q=>[...root.querySelectorAll(q)];
  const canvas=$('.ink'),ctx=canvas.getContext('2d'),sky=$('.sky'),space=$('.space'),view=$('.view');
  let width=0,height=0,pixel=1,gl=null,dirty=true,changed=true,stopped=false,raf=0,saveTimer=0;
  let target=null,drag=null,tool='grow',selected=7,previous=0,flash='',until=0,threeError=false;
  const undo=[],held=new Set(),events=new AbortController();
  const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:events.signal});
  function say(text){flash=text;until=performance.now()+2600;update();}
  function save() {
    clearTimeout(saveTimer);saveTimer=0;
    let ok=false;
    try{ok=!protectedSave && store.write('home',s);}catch{ /* 仍允许临时游玩 */ }
    $('.save').classList.toggle('error',!ok);
    $('.save').textContent=protectedSave?'存档版本不兼容 · 本次不覆盖':ok?'已保存到本机':'保存失败 · 暂留本页';
  }
  function queueSave(){clearTimeout(saveTimer);saveTimer=setTimeout(save,250);}
  let cursor=[-7,-1.57],keyboard=false,brush=null;
  function showGrid(open){$('.plots').hidden=!open;$('.grid').setAttribute('aria-expanded',String(open));}
  function update(){
    const zone=area(s),garden=zone===-1,hasFlowers=s.meadow.length>0||s.flowers.some(colorId);
    $('.place').textContent=['星露花园','月港邮局广场','海边小屋'][zone+1];
    $('.garden').hidden=$('.clear').hidden=!garden;$('.stamp').hidden=garden;$('.vase').hidden=zone!==1;
    $('.vase').textContent=s.carry>=0?'插进花瓶':'取出一枝';$('.vase').disabled=!s.vase.length&&s.carry<0;
    $('.pocket').textContent=s.carry>=0?'手捧 · '+names[s.carry]+'花':garden?'星露花园  /  '+names[s.shade]:'星际邮差  /  月港漫步';
    $('.take').disabled=s.carry>=0||!hasFlowers;$('.clear').disabled=!hasFlowers;$('.undo').disabled=!undo.length;
    const walk=s.mode===3?'点地面漫步 · 拖动画面转镜 · 滚轮缩放':'点地面或用方向键漫步 · 左边种花，右边插瓶';
    const help=keyboard?'方向键移光标 · 空格点种或按住划种 · 1–5 换色 · M 移植 · Esc 漫步':
      tool==='move'?(s.carry<0?'点一朵花抱起，再点空地移植。':'点空地移植，点另一朵花交换，或带去小屋插瓶。'):
      tool==='walk'?walk:'在彩旗下点种或划种 · 换色重画 · G 键画笔'+(s.mode===3?' · 圃外拖动转镜':'');
    $('.help').textContent=flash||(garden?help:zone===1?'点花瓶插花，最多三枝；满瓶时换回最早的一枝。':walk);
    for(const [key,value] of Object.entries({mode:s.mode,go:zone,color:s.shade,tool}))for(const b of all(`[data-${key}]`))b.setAttribute('aria-pressed',String(b.dataset[key]===String(value)));
    if(!$('.plots').hidden)for(const [i,b] of all('[data-bed]').entries()){
      const at=nearest(s,beds[i]),id=at<beds.length?s.flowers[at]:s.meadow[at-beds.length][2];
      b.style.setProperty('--tone',palette[id]||'#798fab');b.textContent=id===undefined?'·':'✿';
      b.setAttribute('aria-label',`花格 ${i+1} · ${names[id]||'空'}`);b.classList.toggle('current',i===selected);
    }
    space.hidden=s.mode!==3;$('.zoom').hidden=s.mode!==3;
    dirty=true;
  }
  // 一次拖划只入栈一次，抬手时统一刷新工具栏和持久化。花点采用不可变替换。
  function edit(op,i){
    const before=brush?.wrote ? null : arrangement(s);
    if(!arrange(s,op,i))return false;
    if(before){undo.push(before);if(undo.length>32)undo.shift();}
    flash='';changed=dirty=true;
    if(brush){brush.wrote=true;if(brush.grid)update();}else{update();save();}
    return true;
  }
  function finish(){
    const wrote=brush?.wrote;brush=null;drag=null;
    if(wrote){update();save();}
  }
  function walkTo(p,destination){
    if(p)held.clear();
    target=p;keyboard=false;flash='';showGrid(false);
    for(const b of all('[data-go]'))b.toggleAttribute('data-going',b.dataset.go===String(destination));
    update();
  }
  function mode(n){
    if(n===3&&!gl&&!threeError){try{gl=makeSpace(space);}catch{threeError=true;}}
    s.mode=n===3&&gl&&!threeError?3:2;changed=true;update();
    if(n===3&&s.mode===2)say('此设备暂不支持 3D，已保留作品并切回 2D。');
  }
  on(space,'webglcontextlost',e=>{e.preventDefault();finish();threeError=true;mode(2);say('3D 暂不可用，作品仍在。');});
  on(space,'webglcontextrestored',()=>{threeError=false;gl=null;});
  function pick(i){
    selected=Number.isInteger(i)?i:-1;
    cursor=selected<0?i:beds[i];
    return edit(tool==='move'?'move':'grow',i);
  }
  function place(x,z){
    const last=area(s),dx=x-s.x,dz=z-s.z;
    [s.x,s.z]=stroll(x,z);if(Math.hypot(dx,dz)>.001)s.face=Math.atan2(dx,dz);
    if(area(s)!==last){flash='';keyboard=false;showGrid(false);if(tool==='walk')tool='grow';update();}dirty=true;queueSave();
  }
  function rotate(delta){s.yaw=(s.yaw+delta)%tau;dirty=true;queueSave();}
  function zoom(delta){s.zoom=clamp(s.zoom+delta,.75,1.6);dirty=true;queueSave();}
  function choose(n){s.shade=n;tool='grow';flash='';update();save();}
  on(root,'click',e=>{
    const b=e.target.closest('button');if(!b||drag)return;const d=b.dataset;
    finish();
    if(d.go!==undefined)walkTo([+d.go*7,2],+d.go);
    if(d.mode){mode(+d.mode);save();}
    if(d.turn)rotate(+d.turn*.36);if(d.zoom)zoom(+d.zoom*.15);
    if(d.color)choose(+d.color);
    if(d.tool){tool=d.tool;flash='';keyboard=false;showGrid(false);update();}
    if(b.matches('.grid')){showGrid($('.plots').hidden);if(tool==='walk')tool='grow';update();}
    if(d.bed!==undefined&&e.detail===0)pick(+d.bed);
    if(b.matches('.take')){
      const first=gardenFlowers(s).next().value;
      if(first&&edit('move',nearest(s,cursor)>=0?cursor:first.slice(0,2)))say('带上这枝花，去海边小屋吧。');
    }
    if(b.matches('.vase'))edit('vase');
    if(b.matches('.undo')&&undo.length){Object.assign(s,undo.pop());changed=true;say('已撤销上一步布置。');save();}
    if(b.matches('.clear')&&confirm('清空花圃？保留手中花和花瓶，清空仍可撤销。'))edit('clear');
    if(b.matches('.reset')&&confirm('重置花圃、手捧花和花瓶？仍可撤销。'))edit('reset');
  });
  function hit(e){
    const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-bed]');
    return b&&root.contains(b)?+b.dataset.bed:-1;
  }
  on($('.plots'),'pointerdown',e=>{
    if(drag||e.button!==0)return;
    const i=hit(e);if(i<0)return;
    e.preventDefault();finish();$('.plots').setPointerCapture(e.pointerId);
    held.clear();target=null;keyboard=false;for(const b of all('[data-going]'))b.removeAttribute('data-going');
    drag={id:e.pointerId,grid:true,i};brush={grid:true};pick(i);
  });
  on($('.plots'),'pointermove',e=>{
    if(!drag?.grid||drag.id!==e.pointerId||tool!=='grow')return;
    const i=hit(e);if(i<0||i===drag.i)return;
    const step=Math.sign(i-drag.i),from=Math.floor(drag.i/5)===Math.floor(i/5)?drag.i+step:i;
    for(let n=from;n!==i+step;n+=step)pick(n);
    drag.i=i;
  });
  function location(e){
    const r=canvas.getBoundingClientRect(),u=e.clientX-r.left,v=e.clientY-r.top;
    return {u,v,cam:camera(s,width,height)};
  }
  function gardenHit(cam,u,v){
    // 优先拾取眼前的花心；其余指针按泥土平面反投影，不能把 3D 屏幕坐标当成地图坐标。
    let hit=null,r=Infinity;
    for(const [x,z] of gardenFlowers(s)){
      const y=s.mode===3 ? .71 : .57,[a,b]=cam.project(x,z,y),[c,d]=cam.project(x+.31,z,y);
      const dist=Math.hypot(u-a,v-b);
      if(dist<r&&dist<Math.max(8,Math.hypot(a-c,b-d))){hit=[x,z];r=dist;}
    }
    const p=cam.ground(u,v,.1);
    return hit||(inSoil(p)?point(...p):null);
  }
  function paint(p){
    if(p)trail(brush.last,p,pick);
    brush.last=p;
  }
  on(canvas,'pointerdown',e=>{
    if(drag||e.button!==0)return;
    finish();canvas.setPointerCapture(e.pointerId);
    const {u,v,cam}=location(e);
    const p=area(s)===-1&&tool!=='walk'?gardenHit(cam,u,v):null;
    held.clear();walkTo(null);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:s.yaw};
    if(p){
      const [a,b]=cam.project(...p,.1);brush={dx:a-u,dy:b-v};
      if(tool==='move')pick(p);else paint(p);
    }
  });
  function movePointer(e){
    if(!drag||drag.grid||drag.id!==e.pointerId)return;
    if(brush){
      if(tool!=='grow')return;
      const {u,v,cam}=location(e),p=cam.ground(u+brush.dx,v+brush.dy,.1);
      paint(inSoil(p)?point(...p):null);return;
    }
    const dx=e.clientX-drag.x;if(Math.hypot(dx,e.clientY-drag.y)>5)drag.moved=true;
    if(drag.moved&&s.mode===3)rotate(drag.yaw+dx*.009-s.yaw);
  }
  on(canvas,'pointermove',movePointer);
  on(root,'pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    movePointer(e);const tap=!drag.grid&&!drag.moved&&!brush;finish();if(!tap)return;
    const {u,v,cam}=location(e),[vx,vy]=cam.project(7,-.75,1.15);
    if(area(s)===1&&Math.hypot(u-vx,v-vy)<cam.scale*.95){edit('vase');return;}
    walkTo(stroll(...cam.ground(u,v)));
  });
  for(const type of ['pointercancel','lostpointercapture'])on(root,type,e=>{if(drag?.id===e.pointerId)finish();});
  on(canvas,'wheel',e=>{if(s.mode===3){e.preventDefault();if(!drag)zoom(-Math.sign(e.deltaY)*.1);}});
  on(window,'keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||drag)return;
    const k=e.key.toLowerCase(),garden=area(s)===-1;
    if(garden&&['g','m','1','2','3','4','5'].includes(k)){
      e.preventDefault();if(e.repeat)return;
      finish();held.clear();walkTo(null);keyboard=true;canvas.focus({preventScroll:true});
      if(k==='m'||k==='g'){tool=k==='m'?'move':'grow';update();}else choose(+k-1);
    }else if(k==='escape'){
      finish();held.clear();walkTo(null);tool='walk';update();
    }else if(keyboard&&garden&&k.startsWith('arrow')){
      e.preventDefault();const dx=Number(k==='arrowright')-Number(k==='arrowleft'),dz=Number(k==='arrowdown')-Number(k==='arrowup');
      const a=s.mode===3?s.yaw:0,c=Math.cos(a),b=Math.sin(a);
      cursor=point(cursor[0]+.29*(dx*c+dz*b),cursor[1]+.29*(dz*c-dx*b));
      if(brush)paint(cursor);dirty=true;
    }else if(['a','w','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
      e.preventDefault();if(keyboard||target){finish();walkTo(null);}held.add(k);
    }else if(k===' '&&e.target.tagName!=='BUTTON'){
      e.preventDefault();if(e.repeat)return;
      if(area(s)===1)edit('vase');
      else if(garden&&tool!=='walk'){
        held.clear();walkTo(null);keyboard=true;update();
        if(tool==='move')pick(cursor);else{brush={};paint(cursor);}
      }
    }
  });
  on(window,'keyup',e=>{held.delete(e.key.toLowerCase());if(e.key===' '&&!drag)finish();});
  on(canvas,'blur',()=>{if(keyboard){finish();keyboard=false;update();}});
  on(window,'blur',()=>{held.clear();finish();walkTo(null);});
  const axis=(a,b)=>Number(held.has(a)||held.has(b));
  function resize(){
    if(drag)finish();
    width=Math.max(1,view.clientWidth);height=Math.max(1,view.clientHeight);pixel=Math.min(2,devicePixelRatio||1,1800/width);
    for(const c of [canvas,sky,space]){c.width=Math.round(width*pixel);c.height=Math.round(height*pixel);}
    ctx.setTransform(pixel,0,0,pixel,0,0);const bg=sky.getContext('2d');bg.setTransform(pixel,0,0,pixel,0,0);night(bg,width,height);dirty=true;
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let walked=false;
  // 先将不会变化的岛屿和建筑绘制到一张有限大小的离屏画布。
  // 只随 2D 首次使用/尺寸改变重建；花、瓶、前景遮挡和角色仍逐帧分层。
  let island=null;
  function drawFlat(cam,hop){
    const k=Math.min(96,Math.ceil(1.48*pixel*camera({...s,x:0},width,height).scale));
    if(!island||island.width!==30*k){
      island=document.createElement('canvas');island.width=30*k;island.height=16*k;
      const project=(x,z)=>[(15+x)*k,(8+.64*z)*k];
      drawGarden(island.getContext('2d'),{project,scale:k},s,0,true);
    }
    const [x,z]=cam.project(0,0);
    ctx.drawImage(island,x-15*cam.scale,z-8*cam.scale,30*cam.scale,16*cam.scale);
    drawGarden(ctx,cam,s,hop,false);
  }
  function frame(t){
    const dt=clamp((t-previous)/1000,0,.06);previous=t;
    let dx=axis('d','arrowright')-axis('a','arrowleft'),dz=axis('s','arrowdown')-axis('w','arrowup');
    if(s.mode===3){const c=Math.cos(s.yaw),b=Math.sin(s.yaw);[dx,dz]=[dx*c+dz*b,dz*c-dx*b];}
    if(target){dx=target[0]-s.x;dz=target[1]-s.z;}
    const len=Math.hypot(dx,dz),step=dt*5.6;
    if(target&&len<=step){
      place(...target);if($('.walk [data-going]'))s.face=0;
      target=null;for(const b of all('[data-going]'))b.removeAttribute('data-going');
      dirty=true;save();
    }
    else if(len)place(s.x+dx*step/len,s.z+dz*step/len);
    if(flash&&t>until){flash='';update();}
    const moving=!!len&&!reduced.matches;
    const hop=moving ? .105*Math.abs(Math.sin(t/118)):0;
    if(walked&&!moving)dirty=true;walked=moving;
    if(dirty){
      const cam=camera(s,width,height);
      ctx.clearRect(0,0,width,height);
      if(s.mode===3)gl.draw(cam,s,changed,hop);else drawFlat(cam,hop);
      if(keyboard&&area(s)===-1){
        const [u,v]=cam.project(...cursor,.28);
        ctx.beginPath();ctx.arc(u,v,Math.max(12,cam.scale*.38),0,tau);
        ctx.strokeStyle='#21183c';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#fffdca';ctx.lineWidth=2;ctx.stroke();
      }
      dirty=changed=false;
    }
    if(!stopped)raf=requestAnimationFrame(frame);
  }
  const watcher=new ResizeObserver(resize);watcher.observe(view);resize();mode(s.mode);
  if(protectedSave)save();else $('.save').textContent=restored?'已恢复本机家园':'此浏览器保存';
  raf=requestAnimationFrame(frame);
  return ()=>{stopped=true;finish();events.abort();watcher.disconnect();cancelAnimationFrame(raf);if(saveTimer)save();island=null;gl?.close();};
}

// 星海只在尺寸变化时重绘，两版在同一片天空下。
function night(c,w,h){
  const moonX=w*.78,moonY=h*.115,r=Math.min(w,h)*.082;
  const disk=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();};
  const glow=c.createRadialGradient(moonX,moonY,r,moonX,moonY,5*r);glow.addColorStop(0,'#ffdbc682');glow.addColorStop(1,'#ffbfde00');
  disk(moonX,moonY,5*r,glow);disk(moonX,moonY,r,'#fff2bd');
  for(let i=0;i<175;i++){
    const x=w*((i*907)%547)/547,y=h*((i*i*79)%409)/410;
    disk(x,y,.6+i%4*.27,i%3?'#ffedcbba':'#fff4ef');
    if(i%14===0){c.fillRect(x-.5,y-4,1,8);c.fillRect(x-3,y-.5,6,1);}
  }
  for(let i=0;i<24;i++){
    const x=w*((i*37)%29)/29,y=h*(.14+(i%7)*.025);
    c.fillStyle='#ffd9e332';c.beginPath();c.ellipse(x,y,22+7*(i%6),4+i%6,0,0,tau);c.fill();
  }
}
function drawGarden(c,cam,s,hop,background){
  const {project,scale:k}=cam;
  // 以下以世界单位作画。远景、地面、建筑、人物按落脚点分层。
  function fill(color){c.fillStyle=color;c.fill();}
  function oval(x,y,a,b,color,angle=0){c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);fill(color);}
  function box(x,y,a,b,color,r=.04){c.beginPath();c.roundRect(x,y,a,b,r);fill(color);}
  function poly(points,color){c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();fill(color);}
  function fade(y,h,a,b){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
  function sprite(x,z,paint,size=1){const [u,v]=project(x,z);c.save();c.translate(u,v);c.scale(k*size,k*size);paint();c.restore();}
  function star(x,y,a,color){poly([[x,y-a],[x+a*.26,y-a*.23],[x+a*.8,y],[x+a*.21,y+a*.24],[x,y+a],[x-a*.21,y+a*.24],[x-a*.8,y],[x-a*.26,y-a*.23]],color);}
  function shadow(r){oval(.08,.05,r,r*.29,'#12334948');}
  function flower(id,x,y,f=1){
    c.save();c.translate(x,y);c.scale(f,f);
    box(-.033,-.48,.066,.5,'#1d765b');oval(-.1,-.15,.14,.062,'#87d95f',.43);oval(.1,-.23,.13,.058,'#43b879',-.47);
    const n=[5,8,6,5,7][id];
    for(let i=0;i<n;i++){const a=i*tau/n;oval(Math.sin(a)*.17,Math.cos(a)*.17-.49,.125,.16,palette[id],-a);}
    oval(0,-.49,.12,.12,'#fff0a4');oval(-.04,-.53,.05,.04,'#fff9df');c.restore();
  }
  if(background)sprite(0,0,()=>{
    for(const [y,a,b,col] of [[1.65,13.65,4.85,'#212b58'],[1.14,13.8,5.04,'#375487'],[.65,13.86,5.13,'#38888f'],[.36,13.86,5.11,'#b9eee1'],[.05,13.8,5.05,fade(-5,10,'#5eb9a9','#88d8ac')]])oval(0,y,a,b,col);
    for(let i=0;i<320;i++){
      const x=((i*137)%353/353-.5)*27,y=((i*i*739)%397/397-.5)*9.7;
      if(x*x/185+y*y/24>1)continue;
      oval(x,y,.025+i%5*.017,.038,i%4?'#2d918b60':'#def4ac9c');if(i%7===0)star(x+.09,y-.08,.084,'#ffe7ab');
    }
    for(let i=0;i<19;i++){
      const a=i*tau/19;oval(12.36*Math.cos(a),4.38*Math.sin(a),.58,.27,'#368b89');oval(12.36*Math.cos(a)-.08,4.38*Math.sin(a)-.09,.49,.25,'#62bf9a');
    }
    box(-10.9,.49,21.8,1.8,'#549f94',.9);box(-10.9,.41,21.8,1.77,'#e9be8f',.88);
    for(let i=0;i<23;i++)for(let j=0;j<3;j++)box(-10.25+i*.9+j*.04,.57+j*.51,.84,.46,(i+j)%3?'#ffe0af':'#fff0cb',.14);
    for(const x of [-7,0,7]){oval(x,1.32,1.95,1.29,'#cf9e80');oval(x,1.24,1.95,1.24,'#fff0cb');oval(x,1.24,1.78,1.09,'#eeb686');oval(x,1.24,1.69,1,'#f7dba8');star(x,1.24,.77,'#fff8d1');}
    for(let i=-10;i<=10;i++){
      const y=3.75-.008*i*i;box(i-.5,y,.96,.17,'#996d78');box(i-.5,y-.055,.96,.1,'#f2bb85');
      if(i%2===0){box(i-.09,y-.35,.18,.71,'#946179');box(i-.12,y-.39,.24,.12,'#ffdb98');}
    }
  });
  // 邮政信箱与门前的绣球花带，保留花圃的可编辑空间。
  const layers=[];
  function add(x,z,fn,size=1){layers.push({z,draw:()=>sprite(x,z,fn,size)});}
  for(const [x,z,size] of trees)if(background===(z<.6))add(x,z,()=>{
    shadow(1.1);box(-.17,-1.7,.34,1.76,'#774f67',.18);box(-.12,-1.55,.08,1.45,'#c98273');
    const mint=x<0;
    for(const [dx,dy,r] of [[0,-1.55,1.14],[.63,-1.6,.7],[-.6,-1.82,.8],[0,-2.4,.88]]){
      oval(dx,dy,r,r*.94,mint?'#307f85':'#764f92');oval(dx-.04,dy-.13,r*.96,r*.85,fade(dy-r,r*1.6,mint?'#adf4bc':'#ffc6c9',mint?'#46b99b':'#d87caa'));
      oval(dx-r*.3,dy-r*.58,.25,.1,'#fff5d47a',-.4);
    }
    for(let i=0;i<7;i++)star(Math.sin(i*3.7)*.91,-1.5-(i%3)*.45,.095,'#ffe6ae');
  },size);
  function windowPane(x,y){
    box(x-.42,y-.48,.84,.96,'#695274',.18);box(x-.34,y-.4,.68,.8,fade(y-.4,.8,'#ffd27f','#fff6b7'),.11);
    box(x-.029,y-.43,.058,.86,'#b37c78');box(x-.37,y-.04,.74,.075,'#b37c78');box(x-.5,y+.43,1,.12,'#ffdaaa');
  }
  function house(home){
    shadow(2.8);box(-2.55,-.48,5.1,.81,'#875d73',.21);box(-2.48,-.64,4.96,.78,'#ffdda5',.2);
    box(-2.26,-2.6,4.52,2.46,fade(-2.5,2.5,home?'#f1a49c':'#75b7c7',home?'#ffe3ab':'#c4f3db'),.17);
    box(1.22,-3.37,.43,1.21,'#b3767a');box(1.15,-3.39,.58,.16,'#ffe2b8');
    for(const x of [-1.45,1.45])windowPane(x,-1.22);
    box(-.66,-1.81,1.32,1.72,'#705978',.22);box(-.56,-1.72,1.12,1.63,home?'#bc6b75':'#287d8f',.2);
    oval(.34,-.76,.07,.07,'#ffdf90');
    for(let i=0;i<4;i++){
      const a=1.64+i*.31,y=-3.24+i*.34;
      poly([[-a,y-.37],[a,y-.37],[a+.34,y+.16],[-a-.34,y+.16]],home?'#ad556e':'#334984');
      box(-a-.28,y-.14,2*a+.56,.22,home?'#f78284':'#6285cf',.11);
      for(let j=-a;j<a;j+=.46)box(j,y-.24,.39,.21,home?'#ffa283':'#89b2e0',.08);
    }
    oval(0,-2.68,.67,.67,'#464974');oval(0,-2.7,.57,.57,'#ffce79');
    if(home)star(0,-2.7,.43,'#fffddd');else {
      box(-.42,-3,.84,.59,'#b36b7a',.08);box(-.38,-2.96,.76,.51,'#fffbde');poly([[-.38,-2.96],[0,-2.61],[.38,-2.96]],'#f09383');
    }
    for(const i of [-1,1]){box(i*2.07-.07,-2.13,.14,2.14,'#ffefd2');oval(i*2.07,-1.97,.099,.1,'#ffc75f');}
  }
  if(background){
    add(0,-1.45,()=>house(false));add(7,-1.65,()=>house(true));
    add(-2.06,-.38,()=>{
      shadow(.42);box(-.12,-.95,.24,1,'#864652');box(-.42,-1.48,.84,.87,'#b3435d',.16);
      box(-.42,-1.55,.84,.81,'#ff736f',.18);box(-.31,-1.26,.61,.095,'#712f59');box(-.19,-1.04,.38,.155,'#ffe4ac');
      box(.34,-1.77,.086,.65,'#663f64');box(.39,-1.77,.27,.22,'#ffcc69');
    });
    for(const [x,z] of [[-3.94,-.55],[4.5,-.58],[9.6,-.74],[-10.25,-1.41],[2.07,-.62]])add(x,z,()=>{
      shadow(.76);oval(0,-.19,.78,.35,'#338677');
      for(let i=0;i<9;i++){
        const a=i*.16-.66,b=-.22-.21*Math.sin(i*.43);
        oval(a,b,.2,.2,i%2?'#63ce99':'#86de8b');if(i%2)flower(i%5,a,b+.08,.46);
      }
    });
  }
  if(!background)add(7,-.7,()=>{
    shadow(1.33);box(-1.12,-.66,2.24,.75,'#8b5964');box(-1.3,-.8,2.6,.29,'#efae70');box(-1.3,-.84,2.6,.13,'#ffe2a7');
    s.vase.forEach((id,i)=>flower(id,(i-(s.vase.length-1)/2)*.41,-1.38-(i%2)*.23,1.08));
    oval(0,-1.11,.39,.38,fade(-1.45,.74,'#ddfff9','#66bada'));box(-.27,-1.52,.54,.28,'#8bd3de');box(-.31,-1.53,.62,.09,'#ffecb3');star(0,-1.13,.17,'#fff6cd');
  });
  if(background){
    add(-7,-2.94,()=>{
      for(const i of [-1,1]){box(2.19*i-.09,-1.71,.18,1.95,'#ae746d');oval(2.19*i,-1.78,.23,.23,'#fff0af');}
      box(-2.22,-1.59,4.44,.1,'#fbd4a8');for(let i=-5;i<=5;i++)poly([[i*.38-.15,-1.56],[i*.38+.15,-1.56],[i*.38,-1.18]],palette[(i+5)%5]);
    });
    add(-7,-3.23,()=>{
      box(-2.59,-.12,5.18,2.47,'#804568',.33);box(-2.59,-.26,5.18,2.47,'#ffc188',.33);
      box(-2.5,-.19,5,2.3,'#ffe1a0',.27);box(-2.43,-.12,4.86,2.16,fade(-.12,2.16,'#754058','#ad6259'),.22);
      for(let j=0;j<5;j++)box(-2.28,.03+j*.43,4.56,.18,'#602b4940',.1);
      for(let i=0;i<58;i++)oval(-2.24+i*37%59*.077,.03+i*53%61*.031,.043,.021,i%2?'#ffce8866':'#57254c55');
      for(const dx of [-2.44,2.44])for(const dy of [-.08,2])star(dx,dy,.15,'#fff6bf');
    });
  }
  if(!background){
    for(const [x,z,id] of gardenFlowers(s))add(x,z,()=>{oval(.025,-.075,.23,.065,'#47133850');flower(id,0,-.10,.96);});
    for(const [x,z] of lamps)add(x,z,()=>{
      shadow(.35);box(-.07,-1.6,.14,1.66,'#375674');box(-.18,-.18,.36,.23,'#557790');box(-.23,-1.95,.46,.52,'#ffe595',.1);
      poly([[-.32,-1.89],[0,-2.23],[.32,-1.89]],'#455384');oval(0,-1.7,.5,.52,'#ffe59332');
    });
    add(s.x,s.z,()=>{
      shadow(.66);c.translate(0,-hop);const lean=Math.sin(s.face)*.11;
      for(const d of [-1,1]){
        oval(d*.26,-.1,.2,.14,'#ffe5dc');oval(d*.27,-1.42,.15,.48,'#fff4e9',d*.16);oval(d*.27,-1.46,.075,.31,'#ffa4b1',d*.16);
      }
      oval(0,-.45,.46,.44,'#316aa1');box(-.36,-.35,.65,.19,'#f39a55');oval(0,-.93,.55,.49,fade(-1.4,1,'#fffefa','#ffe4da'));
      for(const d of [-1,1]){oval(d*.18+lean,-.98,.047,.077,'#302d4e');oval(d*.32+lean,-.83,.083,.043,'#ffafb5');}
      oval(lean,-.87,.046,.032,'#b46572');box(-.53,-1.37,1.06,.11,'#295a98');oval(0,-1.45,.45,.137,'#578bc9');star(0,-1.41,.109,'#ffdd77');
      box(-.55,-.7,1.1,.15,'#ef5c66',.08);box(-.46,-.68,.22,.38,'#f77565');
      if(s.carry>=0)flower(s.carry,.46,-.2,.9);
    });
  }
  layers.sort((a,b)=>a.z-b.z).forEach(item=>item.draw());
}

// 本地三角网格：地形和静物仅在布置变化后上传；人物以独立模型矩阵移动。
const flowerModels=new Map();
function mesh(s,avatar,layer='all'){
  const out=[];
  function face(a,b,d,color,light){
    const n=parseInt(color.slice(1),16);
    for(const p of [a,b,d])out.push(...p,(n>>16)*light/255,((n>>8)&255)*light/255,(n&255)*light/255);
  }
  function panel(a,b,c,d,color,k){face(a,b,c,color,k);face(a,c,d,color,k);}
  function cube(x,y,z,w,h,l,col){
    const pts=[];for(let i=0;i<8;i++)pts.push([x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?l:-l)/2]);
    for(const [a,b,c,d,k] of [[0,1,3,2,.68],[4,5,7,6,.95],[0,2,6,4,1.03],[1,3,7,5,.76],[0,1,5,4,.55],[2,3,7,6,1.12]])panel(pts[a],pts[b],pts[c],pts[d],col,k);
  }
  function round(x,y,z,rx,ry,rz,col,sides=10,levels=6){
    let row;
    for(let i=0;i<=levels;i++){
      const phi=i*Math.PI/levels,si=Math.sin(phi),co=Math.cos(phi),next=[];
      for(let j=0;j<=sides;j++){
        const a=tau*j/sides;
        next.push([x+rx*si*Math.cos(a),y+ry*co,z+rz*si*Math.sin(a)]);
        if(i&&j){const light=.87+.21*Math.cos(phi-.5*Math.PI/levels)+.12*si*(Math.sin(a)-Math.cos(a));
          panel(row[j-1],row[j],next[j],next[j-1],col,light);}
      }
      row=next;
    }
  }
  function hull(x,y,z,w,l,h,col,top=1,n=16){
    const edge=(a,b)=>[x+w*Math.cos(a)*b,y+(b===1?0:h),z+l*Math.sin(a)*b];
    for(let i=0;i<n;i++){
      const a=i*tau/n,b=(i+1)*tau/n,p=edge(a,1),q=edge(b,1),u=edge(a,top),v=edge(b,top);
      u[1]=v[1]=y+h;
      panel(p,q,v,u,col,.78+.12*(Math.sin(a)-Math.cos(a)));face([x,y+h,z],u,v,col,1.06);
      face([x,y,z],q,p,col,.65);
    }
  }
  function bloom(id,x,y,z){
    cube(x,y+.24,z,.055,.5,.055,'#319670');
    round(x+.108,y+.2,z,.15,.066,.084,'#8bd854',6,4);
    for(let i=0;i<5;i++){
      const a=i*tau/5;round(x+.18*Math.sin(a),y+.57+.15*Math.cos(a),z-.09*Math.cos(a),.145,.144,.136,palette[id],7,4);
    }
    round(x,y+.61,z+.09,.142,.14,.11,'#ffe78f',8,5);
  }
  if(avatar){
    round(0,.015,0,.58,.016,.39,'#d39d7b');
    for(const side of [-1,1]){
      round(side*.217,.13,.09,.19,.138,.265,'#fff5f1');
      round(side*.237,1.54,-.04,.146,.51,.142,'#fff8e8');round(side*.237,1.57,.03,.079,.34,.094,'#ff9ca5');
    }
    round(0,.48,0,.427,.45,.34,'#367bbd');cube(0,.48,-.33,.56,.46,.22,'#cc784a');cube(0,.61,-.44,.66,.17,.11,'#f5be72');
    round(0,.759,0,.48,.139,.4,'#f55863');round(0,1.111,0,.531,.454,.48,'#fff6e7',18,11);
    for(const side of [-1,1]){
      round(.179*side,1.13,.451,.045,.075,.041,'#302b48');round(.303*side,1,.37,.080,.049,.051,'#ffb0b0');
      round(.391*side,.48,.113,.147,.198,.16,'#fff3e7');
    }
    round(0,1.035,.475,.054,.031,.03,'#d47786');hull(0,1.408,0,.513,.48,.11,'#3665a1',.78);
    round(0,1.427,.406,.09,.089,.087,'#ffd369');if(s.carry>=0)bloom(s.carry,.44,.3,.39);
    return new Float32Array(out);
  }
  const plants=[];
  if(layer!=='land'){
    for(const [x,z,id] of gardenFlowers(s))plants.push([x,.107,z,id]);
    s.vase.forEach((id,i)=>plants.push([7+(i-(s.vase.length-1)/2)*.37,1.531+(i%2)*.19,-.75,id]));
  }
  if(layer==='flowers'){
    // 五种花各烘焙一次局部网格。编辑时按种植坐标平移，不再每个采样帧重算所有花瓣。
    let size=0;
    for(const [,,,id] of plants){
      if(!flowerModels.has(id)){
        bloom(id,0,0,0);flowerModels.set(id,new Float32Array(out));out.length=0;
      }
      size+=flowerModels.get(id).length;
    }
    const data=new Float32Array(size);let offset=0;
    for(const [x,y,z,id] of plants){
      const model=flowerModels.get(id);
      data.set(model,offset);
      for(let j=offset;j<offset+model.length;j+=6){data[j]+=x;data[j+1]+=y;data[j+2]+=z;}
      offset+=model.length;
    }
    return data;
  }
  for(const [x,y,z,id] of plants)bloom(id,x,y,z);
  hull(0,-2.7,0,9.5,5.3,1.94,'#375786',1.42,44);hull(0,-.94,0,13.49,7.54,.74,'#418f9c',1.03,44);
  hull(0,-.22,0,13.96,7.78,.22,'#74c6a4',.986,44);
  cube(0,.028,2,21,.05,2.62,'#e9b785');
  for(let i=-10;i<=10;i++)for(let j=-1;j<=1;j++)cube(i,.065,2+j*.85,.951,.06,.795,(i+j)%3?'#ffe0ad':'#ffedc4');
  for(const x of [-7,0,7]){
    hull(x,.066,2,1.935,1.935,.041,'#bc907c',1,32);hull(x,.102,2,1.836,1.836,.021,'#ffe2ae',1,32);
    hull(x,.121,2,1.56,1.56,.022,'#edb883',1,32);hull(x,.14,2,1.5,1.5,.009,'#ffe5bb',1,32);
  }
  for(let i=0;i<100;i++){
    const x=Math.sin(i*9.13)*11,z=Math.cos(i*3.2)*5.7;
    if((z>.23&&z<4)||x*x/171+z*z/48>.98)continue;
    round(x,0,z,.08+i%3*.035,.074,.084,i%4?'#a6dc82':'#ffe3ab',5,3);
  }
  for(const [x,z,f] of trees){
    const mint=x<0;
    round(x,.008,z,f*1.24,.021,f*.94,'#519887');hull(x,0,z,.21,.21,1.87*f,'#995e61',.68,8);
    for(const [a,b,r] of [[-.39,1.62,.84],[.43,1.86,.892],[0,2.53,.87]])round(x+a*f,b*f,z,r*f,r*f,r*f,mint?'#64d7a8':'#f5a6c4',11,7);
    for(let i=0;i<5;i++)round(x+Math.sin(i*3.71)*f,1.59*f+i%3*.36,z+.61*f,.112,.128,.1,'#ffdf80',6,4);
  }
  for(let i=-10;i<=10;i++){
    const z=5.98-.019*i*i;
    if(!(i%2)){cube(i,.44,z,.21,.9,.2,'#a66e69');cube(i,.92,z,.265,.13,.255,'#f1b576');}
    cube(i,.6,z,1.07,.128,.18,'#d9956c');
  }
  for(const [x,z] of lamps){
    hull(x,0,z,.25,.25,.18,'#325778');hull(x,0,z,.088,.088,1.65,'#294467');cube(x,1.8,z,.44,.545,.44,'#ffe59a');
    hull(x,2.048,z,.41,.41,.35,'#4f619c',.05,6);round(x,2.42,z,.079,.095,.08,'#ffc86a',6,4);
  }
  function house(x,z,home){
    cube(x,.15,z,5.15,.321,3.52,'#b37b70');cube(x,.326,z,5.34,.136,3.67,'#f9c996');
    cube(x,1.47,z,4.65,2.27,2.79,home?'#f7b899':'#87c7cd');
    for(const side of [-1,1]){
      const a=x+side*1.49,b=z+1.438;
      cube(a,1.41,b,.968,1.158,.162,'#725579');cube(a,1.41,b+.079,.827,.99,.084,'#ffe6a1');
      cube(a,1.41,b+.16,.061,1.061,.057,'#af756c');cube(a,1.41,b+.163,.896,.065,.075,'#ad766e');
      cube(a,.875,b+.15,1.11,.113,.228,'#f7ce95');cube(x+side*2.155,1.5,b,.161,2.3,.17,'#ffe6bb');
    }
    cube(x,1.21,z+1.44,1.36,1.83,.156,'#685074');cube(x,1.16,z+1.535,1.168,1.64,.132,home?'#d47e79':'#328496');
    round(x+.35,1.17,z+1.61,.095,.09,.1,'#ffcd6b');cube(x+1.51,3.034,z,.54,1.96,.52,'#bd7871');cube(x+1.51,4.03,z,.68,.15,.65,'#ffdda6');
    for(let i=0;i<4;i++){
      const a=2.81-i*.365,b=1.99-i*.379,y=2.534+i*.346;
      cube(x,y,z,a*2,.379,b*2,home?'#ce566f':'#3d5997');cube(x,y+.127,z,a*2+.06,.191,b*2+.07,home?'#ff927a':'#7999e2');
    }
    round(x,2.77,z+1.91,.61,.61,.258,'#484e82');round(x,2.77,z+2,.515,.515,.216,'#ffcd73');
    if(!home){cube(x,2.775,z+2.218,.731,.468,.051,'#fff6dc');face([x-.37,3,z+2.256],[x,2.714,z+2.256],[x+.37,3,z+2.256],'#ea817b',1);}
    else round(x,2.77,z+2.19,.25,.25,.08,'#fffbd5');
  }
  house(0,-3.33,false);house(7,-3.53,true);
  cube(-2.06,.52,-.38,.216,1.04,.241,'#9e6261');cube(-2.06,1.22,-.38,.791,.841,.648,'#e95c67');
  cube(-2.06,1.332,-.048,.564,.089,.043,'#762f50');cube(-2.06,1.091,-.043,.374,.168,.036,'#ffdfac');
  cube(-1.66,1.504,-.38,.058,.624,.061,'#7a445f');cube(-1.519,1.774,-.38,.26,.194,.092,'#ffda78');
  for(const x of [-3.93,4.5,9.6,-10.24,2.1]){
    round(x,.19,-.71,.72,.46,.447,'#50c693',8,5);
    for(let i=0;i<5;i++)round(x-.51+.244*i,.508+.133*Math.sin(i*.82),-.541,.149,.124,.15,palette[i],6,4);
  }
  cube(7,.388,-.75,2.03,.776,.889,'#8f545c');cube(7,.8,-.75,2.45,.18,1.047,'#f8b574');
  round(7,1.19,-.75,.369,.372,.348,'#89deff');hull(7,1.38,-.75,.223,.22,.22,'#60aad4');hull(7,1.581,-.75,.286,.28,.086,'#ffda88');
  cube(-7,.013,-1.57,5.18,.095,3.52,'#dfa375');cube(-7,.066,-1.57,5.06,.055,3.42,'#ffd693');
  cube(-7,.096,-1.57,4.86,.012,3.18,'#874858');
  for(let i=0;i<5;i++)cube(-7,.105,-2.85+i*.64,4.68,.01,.37,'#99545a');
  for(let i=0;i<48;i++)cube(-9.2+i*37%59*.077,.114,-3+i*53%61*.046,.065,.019,.05,i%2?'#d38966':'#ac6777');
  for(const x of [-9.24,-4.76]){cube(x,.966,-3.25,.139,1.942,.146,'#bc8071');round(x,1.983,-3.25,.18,.18,.18,'#fff8ba');}
  cube(-7,1.866,-3.25,4.548,.063,.055,'#ffe4bb');
  for(let i=-5;i<=5;i++){const x=-7+i*.385;face([x-.17,1.86,-3.25],[x+.17,1.86,-3.25],[x,1.44,-3.25],palette[(i+5)%5],1);}
  return new Float32Array(out);
}
function makeSpace(canvas){
  const g=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,preserveDrawingBuffer:false});
  if(!g)throw Error('3D 不可用');
  const program=g.createProgram();
  function attach(type,code){const shader=g.createShader(type);g.shaderSource(shader,code);g.compileShader(shader);
    if(!g.getShaderParameter(shader,g.COMPILE_STATUS))throw Error('着色器不可用');g.attachShader(program,shader);g.deleteShader(shader);}
  attach(g.VERTEX_SHADER,`attribute vec3 position,tint;
    uniform vec4 view,cam,model,screen;
    varying vec3 color;
    void main(){
      vec2 q=vec2(position.x*model.w+position.z*model.z,position.z*model.w-position.x*model.z)+model.xy-cam.xy;
      float lateral=q.x*view.y-q.y*view.x;
      float along=dot(q,view.xy);
      float vertical=(position.y+cam.w)*view.w-along*view.z;
      float depth=cam.z-along*view.w-(position.y+cam.w)*view.z;
      gl_Position=vec4(lateral*screen.x,vertical*screen.y+screen.z*depth,1.005*depth-.401,depth);
      color=mix(tint,vec3(.62,.60,.89),clamp((depth-cam.z)*.016,0.,.29));
    }`);
  attach(g.FRAGMENT_SHADER,`precision mediump float;varying vec3 color;void main(){gl_FragColor=vec4(color,1.);}`);
  g.linkProgram(program);if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error('3D 链接失败');
  g.useProgram(program);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
  const locations=['position','tint'].map(n=>g.getAttribLocation(program,n));
  const [view,cam,model,screen]=['view','cam','model','screen'].map(n=>g.getUniformLocation(program,n));
  // 地形常驻。重复划种只重传花束，不重算建筑、树木或人物网格。
  const objects=[g.createBuffer(),g.createBuffer(),g.createBuffer()],count=[];
  let carried;
  function draw(c,s,changed,hop){
    g.viewport(0,0,canvas.width,canvas.height);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
    g.uniform4f(view,c.sn,c.cs,c.sp,c.cp);g.uniform4f(cam,c.cx,c.cz,c.dist,0);
    g.uniform4f(screen,2*c.focus/c.w,2*c.focus/c.h,1-2*c.mid/c.h,0);
    objects.forEach((buffer,i)=>{
      g.bindBuffer(g.ARRAY_BUFFER,buffer);
      if(count[i]===undefined||(i===1&&s.carry!==carried)||(i===2&&changed)){
        const data=mesh(s,i===1,i===2?'flowers':'land');count[i]=data.length/6;
        g.bufferData(g.ARRAY_BUFFER,data,i===2?g.DYNAMIC_DRAW:g.STATIC_DRAW);
        if(i===1)carried=s.carry;
      }
      if(!count[i])return;
      locations.forEach((n,j)=>{g.enableVertexAttribArray(n);g.vertexAttribPointer(n,3,g.FLOAT,false,24,j*12);});
      g.uniform4f(cam,c.cx,c.cz,c.dist,i===1 ? .14+hop : 0);
      if(i===1)g.uniform4f(model,s.x,s.z,Math.sin(s.face),Math.cos(s.face));else g.uniform4f(model,0,0,0,1);
      g.drawArrays(g.TRIANGLES,0,count[i]);
    });
  }
  return {draw,close(){objects.forEach(b=>g.deleteBuffer(b));g.deleteProgram(program);}};
}
