// 两套画面共用一份家园和世界坐标；不读角色、战绩或其他游戏的存储槽。
const palette=['#ff769e','#ffc54e','#a78bff','#4ef2df','#ff8857'];
const names=['樱桃','蜜金','丁香','薄荷','晚霞'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi;
const blank=()=>({...extras(),version:1,x:0,z:2,face:0,mode:2,yaw:0,zoom:1,shade:0,flowers:Array(15).fill(-1),meadow:[],carry:-1,vase:[]});
const colorId=n=>Number.isInteger(n)&&n>=0&&n<palette.length;
// 同一张地图。z 增大朝海。外侧大道与三条支路通过真实门洞相连，平面图、拾取和三角网格共用坐标。
const harbours=[[-7,-1.55],[0,-2.59],[7,-2.82]];
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
const inside=s=>s.z<=-.5&&Math.abs(s.x-7)<=2.49;
const inGarden=s=>s.z<=.32&&Math.abs(s.x+7)<=2.49;
const square=s=>s.z<=.28&&Math.abs(s.x)<2.76;
const reveal=s=>smooth((1.78-s.z)/1.82)*smooth((3.41-Math.abs(s.x-7))/.87);
const furniture=[
  ['绒云沙发',1.52,.82,'#42aead'],['星绒床',1.33,1.8,'#7465b6'],
  ['柑橘茶几',.86,.62,'#da8757'],['铃兰灯',.48,.48,'#ecbe65']
];
const cards=['月港晚风','薄荷流星','海盐晨曦'],seals=['星邮','花信','月兔'];
const letters=['把今晚的星星，藏在你的信封里。','不赶路的时候，也可以闪闪发光。','从海边寄来的风，刚好吹到你窗前。'];
const lights=[[-1.72,-.47],[-.99,-1.23],[-.61,-.12],[.68,-.51],[1.31,-1.49],[2,-.47],[2.07,-2.52]];
const fixedObjects={counter:[0,-3.79,2.88,.94],post:[-2.04,-2.39,.72,.69],vase:[7,-4.03,1.51,.72],mail:[8.93,-1.02,.79,.67]};
const stops={counter:[0,-2.59],post:[-1.83,-1.46],vase:[7,-2.82],mail:[7.95,-1.08]};
const extras=()=>({tide:tideBlank(),works:emptyWorks(),furn:[[5.27,-3.24,0],[8.77,-3.49,0],null,[4.76,-1.04,0]],rest:-1,
  paper:0,ink:0,letter:-1,post:[],album:[],exhibit:-1,stars:[]});
const validCard=i=>Number.isInteger(i)&&i>=0&&i<cards.length*seals.length;
function bounds(i,p){const [x,z,r]=p,[,w,d]=furniture[i];return r%2?[x,z,d,w]:[x,z,w,d];}
function obstacles(s,high=false){
  const list=[...Object.values(fixedObjects),...offshore];
  if(high)list.high=true;
  s.furn.forEach((p,i)=>{if(p)list.push(bounds(i,p));});return list;
}
const overlaps=([x,z,w,d],[a,b,l,h],gap)=>Math.abs(x-a)<(w+l)/2+gap&&Math.abs(z-b)<(d+h)/2+gap;
function canFit(s,i,p,checkPlayer=true){
  if(!Array.isArray(p)||p.length!==3||!finite(p[0],4.36,9.64)||!finite(p[1],-4.87,-.32)||!Number.isInteger(p[2])||p[2]<0||p[2]>3)return false;
  const rect=bounds(i,p),[x,z,w,h]=rect;
  // 预留中央走道、桌前、取信口及门槛；不能困住正在布置的兔子。
  if(Math.abs(x-7)+w/2>2.58||Math.abs(x-7)-w/2<.59||z-h/2< -4.75||z+h/2>-.53)return false;
  if(checkPlayer&&overlaps(rect,[s.x,s.z,0,0],.32))return false;
  if(overlaps(rect,fixedObjects.vase,.17)||overlaps(rect,fixedObjects.mail,.22)||overlaps(rect,[7.95,-1.08,.62,.64],.07))return false;
  return !s.furn.some((v,j)=>v&&j!==i&&overlaps(rect,bounds(j,v),.12));
}
function loadExtras(s,d){
  if(d.furn!==undefined){
    if(!Array.isArray(d.furn)||d.furn.length!==furniture.length)return false;
    s.furn=Array(furniture.length).fill(null);
    for(const [i,p] of d.furn.entries())if(p!==null){if(!canFit(s,i,p,false))return false;s.furn[i]=p.slice();}
  }
  for(const key of ['post','album','stars'])if(d[key]!==undefined){
    const a=d[key],sky=key==='stars';
    if(!Array.isArray(a)||a.length>(sky?lights.length:9)||!a.every(sky?i=>Number.isInteger(i)&&!!lights[i]:validCard))return false;
    if(sky&&new Set(a).size!==a.length)return false;s[key]=a.slice();
  }
  for(const [key,max] of [['paper',cards.length-1],['ink',seals.length-1],['letter',8],['exhibit',s.album.length-1],['rest',1]]){
    const v=d[key];if(v===undefined)continue;
    if(!Number.isInteger(v)||!finite(v,['ink','paper'].includes(key)?0:-1,max))return false;s[key]=v;
  }
  return s.letter===-1||s.letter===s.paper*3+s.ink;
}
// 潮花环线。坐标与旧地图共用，矩形是扣除岸边留白后的脚底范围，水面不参与寻路。
const piers=[-7,0,7], islands=[[-10.1,-4.29,6.15,10.91],[-2.96,2.96,6.34,11.29],[4.29,10.1,6.15,10.91]];
const decks=[...islands,...piers.map(x=>[x-1.03,x+1.03,3.48,6.83]),[-4.55,-2.68,8.01,9.57],[2.68,4.55,8.01,9.57]];
// 望潮舞台：左手音乐台，右手焰火架。两处共用 8 拍，音符完全由玩家填写。
const concert=[-2.87,2.87,13.37,17.44],gangway=[-2.46,-1.32,10.76,13.65];
const consoles=[[-1.46,15.37,1.79,1.12],[1.46,15.37,1.79,1.12]];
const musicStops=[[-1.46,14.28],[1.46,14.28]];
function stageAt(s){
  if(!contains(concert,s.x,s.z))return -1;
  return consoles.findIndex(([x,z])=>Math.hypot(s.x-x,s.z-z)<1.57);
}
const bpm=[72,88,104,120,138],voices=['玻璃琴','木低音','鼓点'],shapes=['星芒','花环','彗尾','月兔'];
// 每列 3 种乐器 × 4 行独立开关；焰火每拍一个形状和颜色，0 表示留白。
const blankSet=()=>({tempo:2,notes:Array(8).fill(0),bursts:Array(8).fill(0)});
function readSet(raw){
  const valid=(a,max)=>Array.isArray(a)&&a.length===8&&a.every(v=>Number.isInteger(v)&&finite(v,0,max));
  if(!raw||Object.keys(raw).some(k=>!['tempo','notes','bursts'].includes(k))||!Number.isInteger(raw.tempo)||
    !finite(raw.tempo,0,bpm.length-1)||!valid(raw.notes,4095)||!valid(raw.bursts,20))return null;
  return {tempo:raw.tempo,notes:raw.notes.slice(),bursts:raw.bursts.slice()};
}
function stageEdit(s,op,arg){
  const at=stageAt(s);if(at<0)return false;
  const score=readSet(s.works.set)||blankSet();
  if(op==='tempo'){score.tempo=(score.tempo+1)%bpm.length;}
  else if(op==='silentBar'){
    const bar=at===0?score.notes:score.bursts;if(!bar.some(Boolean))return false;bar.fill(0);
  }else if(op==='pad'&&Array.isArray(arg)&&arg.length===3&&arg.every(Number.isInteger)){
    const [step,row,voice]=arg;if(!finite(step,0,7)||!finite(row,0,3))return false;
    if(at===0){if(!finite(voice,0,2))return false;score.notes[step]^=1<<(4*voice+row);}
    else{if(!colorId(voice))return false;const id=1+voice+5*row;score.bursts[step]=score.bursts[step]===id?0:id;}
  }else return false;
  s.works.set=score;return true;
}
// 跳过已错过的拍，不在电脑从休眠恢复时一口气重放所有声音。
function scoreStep(run,now,score,schedule,show){
  const period=60/bpm[score.tempo],look=.094;
  // 循环中途点「单轮」，播完当前八拍；不能把总拍数当成本轮进度。
  const until=run.loop?Infinity:(run.until??8);
  if(now-run.next>period){const skip=Math.floor((now-run.next)/period);run.next+=skip*period;run.n+=skip;}
  while(run.next<=now+look){
    if(run.n>=until)break;
    const i=run.n%8,at=Math.max(now,run.next);
    schedule(score.notes[i],at);run.queue.push({i,at,id:run.sky?score.bursts[i]:0});
    run.n++;run.next+=period;
  }
  while(run.queue.length&&run.queue[0].at<=now){
    const pulse=run.queue.shift();if(now-pulse.at<period)show(pulse);
  }
  return run.n<until||run.queue.length>0||now<run.next;
}
// 只在用户主动试听后创建 Web Audio，不录音、不联网。不预装旋律或歌曲。
function instrument(audio,master,notes,when){
  const count=notes.toString(2).split('1').length-1;if(!count)return;
  const start=Math.max(when,audio.currentTime),gain=.13/Math.sqrt(count);
  for(let bit=0;bit<12;bit++)if(notes&(1<<bit)){
    const voice=bit>>2,row=bit%4,drum=voice===2;
    const tone=audio.createOscillator(),envelope=audio.createGain();
    const hz=[[880,659.255,587.33,440],[220,164.814,146.832,110],[1120,680,353,132]][voice][row];
    const duration=drum?.09+row*.032:voice?.265:.39;
    tone.type=voice===0?'sine':voice===1?'triangle':row>1?'sine':'square';
    tone.frequency.setValueAtTime(hz,start);
    if(drum)tone.frequency.exponentialRampToValueAtTime(hz*(row===3?.31:.63),start+duration*.79);
    envelope.gain.setValueAtTime(.0001,start);envelope.gain.linearRampToValueAtTime(gain*(drum&&row<2?.41:1),start+.007);
    envelope.gain.exponentialRampToValueAtTime(.0001,start+duration);
    tone.connect(envelope);envelope.connect(master);tone.onended=()=>{tone.disconnect();envelope.disconnect();};
    tone.start(start);tone.stop(start+duration+.009);
  }
}
// 海螺水族馆与星云画坊伸向南侧。涨潮只淹浅石，长桥从不封路。
const shores=[[-7.4,13.04],[7.4,13.04]], tidePeriod=24;
const wings=[[-10.68,-4.12,12.54,17.44],[4.12,10.68,12.54,17.44]];
const ramps=[[-9.14,-7.86,10.64,12.84],[9.32,10.05,10.64,12.84]];
const shallow=[-1,1].flatMap(sign=>[[2.76,3.99,10.22,11.15],[3.08,3.99,10.88,13.41],[3.45,4.78,12.58,13.41]]
  .map(([a,b,c,d])=>sign>0?[a,b,c,d]:[-b,-a,c,d]));
const floors=[...decks,...wings,...ramps,concert,gangway],lowFloors=[...floors,...shallow];
const contains=([a,b,c,d],x,z)=>x>=a&&x<=b&&z>=c&&z<=d;
const onDeck=(x,z,high=false)=>(high?floors:lowFloors).some(r=>contains(r,x,z));
const onShoal=s=>s.z>=10.22&&s.z<=13.41&&!onDeck(s.x,s.z,true)&&onDeck(s.x,s.z);
const studioAt=s=>wings.findIndex(r=>contains(r,s.x,s.z));
function seaPhase(seconds,s){
  const time=seconds%tidePeriod,high=time>=14,grace=high&&onShoal(s);
  return {high,grace,closed:high&&!grace,remaining:Math.ceil((high?tidePeriod:14)-time)};
}
function seaLabel(phase){
  return phase.grace?'护航中 · 走到岸边再涨潮':phase.high?'涨潮 · '+phase.remaining+' 秒退潮 · 可走木桥':'浅滩开放 · '+phase.remaining+' 秒涨潮';
}
const poolZ=15.12,basins=shores.map(([x])=>[x,poolZ,4.96,2.94]);
const pools=shores.map(([x])=>[x,poolZ]);
const seaMarkers=[...musicStops,[-1.89,10.8],[-1.89,13.88],[0,15.37],[0,16.79],...shores,[-8.5,10.54],[-8.5,12.89],[9.69,10.54],[9.69,12.89],
  ...[-1,1].flatMap(d=>[[2.6*d,10.67],[3.5*d,10.67],[3.12*d,11.12],[3.94*d,12.62],[3.5*d,12.99],[4.61*d,12.99],[7.4*d,17.06]])];
const shore=x=>Math.min(5.1,5.75-.019*x*x);
const beacons=[[-1.86,8.88],[0,7.69],[1.86,8.88]];
const sockets=[[5.16,10.23],[7,10.23],[8.84,10.23]];
const scenery={nursery:[-8.25,7.18,2.12,1.12],workshop:[8.31,7.24,2.04,1.03],tower:[-2.24,6.99,1.01,.88]};
const offshore=[...consoles,...basins,...Object.values(scenery),[-9.64,9.14,.45,1.26],[-6.31,10.49,1.64,.42],
  ...sockets.map(([x,z])=>[x,z,.34,.34])];
const calls={nursery:[-7.85,8.36],workshop:[7.94,8.39],ferry:[0,10.46]};
const tideBlank=()=>({pair:[0,3],visitor:-1,signal:[],wick:-1,lantern:-1,hung:[-1,-1,-1]});
const lanternId=n=>Number.isInteger(n)&&n>=-1&&n<10;
const guests=['霞羽蝶','蜜绒蜂','月光蛾'];
function readTide(v){
  if(!v||typeof v!=='object'||Object.keys(v).some(k=>!Object.hasOwn(tideBlank(),k))||
    !Array.isArray(v.pair)||v.pair.length!==2||!v.pair.every(colorId)||!Number.isInteger(v.visitor)||!finite(v.visitor,-1,2)||
    !Array.isArray(v.signal)||v.signal.length>3||new Set(v.signal).size!==v.signal.length||
    !v.signal.every(n=>Number.isInteger(n)&&finite(n,0,2))||![-1,0,1].includes(v.wick)||
    !lanternId(v.lantern)||!Array.isArray(v.hung)||v.hung.length!==3||!v.hung.every(lanternId))return null;
  return {...v,pair:v.pair.slice(),signal:v.signal.slice(),hung:v.hung.slice()};
}
const atBay=(s,p,r)=>Math.hypot(s.x-p[0],s.z-p[1])<=r;
function shoreStop(s){
  if(s.z<6)return '';
  if(atBay(s,scenery.nursery,1.89))return 'nursery';
  if(atBay(s,scenery.workshop,1.83))return 'workshop';
  if(atBay(s,calls.ferry,1.08))return 'ferry';
  const i=sockets.findIndex(q=>atBay(s,q,1.01));return i<0?'':'lamp'+i;
}
const hybrid=pair=>(pair[0]+pair[1]*2)%5;
const sailType=line=>line.length===3&&(line[0]+1)%3!==line[1]?1:0;
const lanternName=id=>names[id%5]+(id<5?'星灯':'月灯');
function tideAction(s,op,i){
  const t=s.tide,at=shoreStop(s);
  if(op==='pollen'&&at==='nursery'&&(i===0||i===1)){
    t.pair[i]=(t.pair[i]+1)%5;t.visitor=-1;return true;
  }
  if(op==='bloom'&&at==='nursery'&&s.carry<0){
    s.carry=hybrid(t.pair);t.visitor=(t.pair[0]*2+t.pair[1])%3;return true;
  }
  if(op==='signal'&&Number.isInteger(i)&&beacons[i]&&atBay(s,beacons[i],.47)&&!t.signal.includes(i)){
    t.signal.push(i);return true;
  }
  if(op==='relight'&&s.z>=6.34&&Math.abs(s.x)<3&&t.signal.length){t.signal=[];return true;}
  if(op==='receive'&&at==='ferry'&&t.signal.length===3&&t.wick===-1){
    t.wick=sailType(t.signal);t.signal=[];return true;
  }
  if(op==='weave'&&at==='workshop'&&s.carry!==-1&&t.wick!==-1&&t.lantern===-1){
    t.lantern=s.carry+5*t.wick;t.wick=s.carry=-1;return true;
  }
  // 取下、悬挂、对换都是原子操作；同色不会把原物覆盖掉。
  if(op==='hang'&&Number.isInteger(i)&&sockets[i]&&at==='lamp'+i&&t.hung[i]!==t.lantern){
    [t.hung[i],t.lantern]=[t.lantern,t.hung[i]];return true;
  }
  return false;
}
// 海上固定障碍的碰撞边界不随家具或潮水移动。保留原有的相切余量。
const seaWalls=offshore.map(([x,z,w,d])=>[x-w/2-.229999,x+w/2+.229999,z-d/2-.229999,z+d/2+.229999]);
// 用线段与凸地块的参数区间做并集；相邻点间哪怕只擦过一小角海面也不能抄近路。
function clipFloor(a,b,box){
  let lo=0,hi=1;
  for(let i=0;i<2;i++){
    const min=box[2*i],max=box[2*i+1];
    if(a[i]<min&&b[i]<min||a[i]>max&&b[i]>max)return null;
    const d=b[i]-a[i];if(!d)continue;
    const u=(min-a[i])/d,v=(max-a[i])/d;
    lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));if(lo>hi)return null;
  }
  return [lo,hi];
}
function deckLine(a,b,high=false){
  const [p,q]=a[1]<b[1]?[a,b]:[b,a];
  if(p[1]<.6)return false;
  let end=0;
  if(p[1]<=shore(p[0])){
    // 大道南沿为下凹二次曲线与 z=5.1 的交集，二分求离岸点，只在点按寻路时运行。
    let hi=1;
    for(let i=0;i<24;i++){
      const m=(hi+end)/2;if(p[1]+m*(q[1]-p[1])<=shore(p[0]+m*(q[0]-p[0])))end=m;else hi=m;
    }
  }
  const ranges=[];
  for(const box of high?floors:lowFloors){
    const part=clipFloor(p,q,box);if(part)ranges.push(part);
  }
  // 若从低处的栈桥斜向走回主岛，也要把后段大道纳入。
  if(q[1]<=shore(q[0])){
    let lo=0,hi=1;
    for(let i=0;i<24;i++){
      const m=(lo+hi)/2;if(p[1]+m*(q[1]-p[1])<=shore(p[0]+m*(q[0]-p[0])))hi=m;else lo=m;
    }
    ranges.push([hi,1]);
  }
  ranges.sort((a,b)=>a[0]-b[0]);
  for(const [u,v] of ranges){if(u>end+1e-7)return false;end=Math.max(end,v);if(end>=1)return true;}
  return false;
}
const pathMarkers=[...seaMarkers,...piers.flatMap(x=>[[x,3.95],[x,6.69],[x,8.82],[x,9.47]]),
  [-6.36,7.71],[6.36,7.71],[-4.58,8.76],[4.58,8.76],[-2.67,8.76],[2.67,8.76],...Object.values(calls)];
function shoreGoal(p,high=false){
  const [x,z]=p,land=stroll(x,z);if(z<3.48||distance(land,p)<1e-8)return land;
  let best=land;
  for(const [a,b,c,d] of high?floors:lowFloors){const q=[clamp(x,a,b),clamp(z,c,d)];if(distance(p,q)<distance(p,best))best=q;}
  return best;
}

function stroll(x,z){
  x=clamp(x,-10.8,10.8);
  const bottom=shore(x);
  const edge=Math.abs(x+7)<=2.42?-3.49:Math.abs(x)<=2.63?-3.04:Math.abs(x-7)<=2.48?-4.58:.6;
  return [x,clamp(z,edge,bottom)];
}
function openFloor(x,z,boxes){
  const [u,v]=stroll(x,z);if((x!==u||z!==v)&&!onDeck(x,z,boxes.high))return false;
  if(z>=.6&&z<5.5)return true;
  if(x>4&&z>-.5&&z<.6&&Math.abs(x-7)>.74)return false;
  return !boxes.some(([a,b,w,d])=>Math.abs(a-x)<w/2+.23&&Math.abs(b-z)<d/2+.23);
}
function slide(s,dx,dz,boxes){
  // 连续小步，斜向顶墙时仍沿切线滑行。不会把墙外点击直接截成室内位置。
  let {x,z}=s;const n=Math.ceil(Math.hypot(dx,dz)/.055);
  for(let i=0;i<n;i++){
    const a=x+dx/n,b=z+dz/n;
    if(openFloor(a,z,boxes))x=a;
    if(openFloor(x,b,boxes))z=b;
  }
  return [x,z];
}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function lineOpen(a,b,boxes){
  if(!openFloor(...b,boxes))return false;
  // 大道是凸区域。穿出支路时检查交点，不靠离散采样猜测有没有擦过墙角。
  const [p,q]=a[1]<=b[1]?[a,b]:[b,a],dx=q[0]-p[0],dz=q[1]-p[1];
  if(p[1]>shore(p[0])||q[1]>shore(q[0])){
    if(!deckLine(p,q,boxes.high))return false;
    return !seaWalls.some(wall=>clipFloor(p,q,wall));
  }
  if(p[1]>=.6)return true;
  const at=z=>dz?p[0]+dx*clamp((z-p[1])/dz,0,1):q[0];
  const exit=at(.6);
  if(p[0]<-4){if(Math.abs(exit+7)>2.42)return false;}
  else if(p[0]>4){
    if(Math.abs(exit-7)>2.48)return false;
    if(q[1]>-.5&&(Math.abs(exit-7)>.74||Math.abs(at(-.5)-7)>.74))return false;
  }else if(Math.abs(exit)>2.63)return false;
  // 与带兔子半径的矩形做线段相交，t ∈ [0,1]。零分量单独判断，边界相切允许通行。
  for(const [x,z,w,d] of boxes){
    const u=x-p[0],v=z-p[1],r=w/2+.23,h=d/2+.23;
    if((!dx&&Math.abs(u)>=r)||(!dz&&Math.abs(v)>=h))continue;
    const l=dx?(u-Math.sign(dx)*r)/dx:0,t=dz?(v-h)/dz:0;
    const right=dx?(u+Math.sign(dx)*r)/dx:1,bottom=dz?(v+h)/dz:1;
    if(Math.max(l,t,0)<Math.min(right,bottom,1))return false;
  }
  return true;
}
// 岛内、涨潮、退潮分别保留最近一份障碍几何。按需计算连通性，家具变化后整组失效。
// 规模有上限，不持有存档、画布或玩家状态；返回路径复制坐标，外部修改不影响缓存。
const walkGraphs=[];
function walkGraph(boxes,coastal){
  const key=coastal?(boxes.high?2:1):0,signature=Number(!!boxes.high)+':'+boxes.join(';');
  const cached=walkGraphs[key];
  if(cached?.signature===signature)return cached;
  const via=[[-7,.89],[0,.89],[7,.89],[7,-.73],[7,-1.82],[7,-2.82],[5.4,.91],[8.6,.91],[-2.28,.86],[2.28,.86],[-4.94,.86],[-9.16,.86]];
  if(coastal)via.push(...pathMarkers);
  for(const [x,z,w,h] of boxes)if(coastal||z<5.5)for(const i of [-1,1])for(const j of [-1,1])via.push([x+i*(w/2+.29),z+j*(h/2+.29)]);
  const nodes=via.filter(a=>openFloor(...a,boxes));
  return walkGraphs[key]={signature,nodes,edges:new Int8Array(nodes.length*nodes.length)};
}
// 点按时才建立由门槛、街口、家具四角组成的小型可见性图，不在逐帧循环搜索地图。
function route(s,goal,boxes=obstacles(s)){
  const start=[s.x,s.z];let end=shoreGoal(goal,boxes.high);
  if(!openFloor(...end,boxes)){
    let found;
    for(let r=.1;r<1.75&&!found;r+=.12)for(let j=0;j<24;j++){
      const q=[end[0]+Math.sin(j*Math.PI/12)*r,end[1]+Math.cos(j*Math.PI/12)*r];
      if(openFloor(...q,boxes)&&(!found||distance(q,start)<distance(found,start)))found=q;
    }
    if(!found)return [];end=found;
  }
  if(lineOpen(start,end,boxes))return [end];
  const coastal=start[1]>shore(start[0])||end[1]>shore(end[0]);
  const {nodes,edges}=walkGraph(boxes,coastal),points=[start,end,...nodes];
  function visible(i,j){
    // 起点和终点随点击改变，不写进固定图。保留原方向的相切判定与等距优先级。
    if(i===0||j===1)return lineOpen(points[i],points[j],boxes);
    const slot=(i-2)*nodes.length+j-2;
    if(!edges[slot])edges[slot]=lineOpen(points[i],points[j],boxes)?1:-1;
    return edges[slot]===1;
  }
  const cost=points.map(()=>Infinity),prev=[],done=new Set();cost[0]=0;
  while(true){
    let i=-1;
    for(let j=0;j<points.length;j++)if(!done.has(j)&&cost[j]<(cost[i]??Infinity))i=j;
    if(i===-1)return [];
    if(i===1){const path=[];for(let j=1;j;j=prev[j])path.unshift(points[j].slice());return path;}
    done.add(i);
    for(let j=1;j<points.length;j++)if(!done.has(j)){
      const n=cost[i]+distance(points[i],points[j]);
      if(n<cost[j]&&n<cost[1]&&visible(i,j)){cost[j]=n;prev[j]=i;}
    }
  }
}
function nearby(s,id){
  const house=!['counter','post','stars'].includes(id);
  if(house?!inside(s):!square(s))return false;
  if(id==='stars')return true;
  const i=Number(id);if(!fixedObjects[id]&&!s.furn[i])return false;
  const [x,z,w,d]=fixedObjects[id]||bounds(i,s.furn[i]);
  return Math.hypot(Math.max(0,Math.abs(s.x-x)-w/2),Math.max(0,Math.abs(s.z-z)-d/2))<.94;
}
function localAction(s,op,arg){
  if(op==='lights'&&square(s)){
    if(arg===-1){if(!s.stars.length)return false;s.stars=[];return true;}
    if(!Number.isInteger(arg)||!lights[arg]||distance([s.x,s.z],lights[arg])>.36)return false;
    s.stars=s.stars.includes(arg)?s.stars.filter(x=>x!==arg):[...s.stars,arg];return true;
  }
  if(op==='stamp'&&nearby(s,'counter')&&s.letter<0){s.letter=s.paper*3+s.ink;return true;}
  if(op==='unseal'&&nearby(s,'counter')&&s.letter>=0){s.letter=-1;return true;}
  if(op==='send'&&nearby(s,'post')&&s.letter>=0&&s.post.length<9){s.post.push(s.letter);s.letter=-1;return true;}
  if(op==='collect'&&nearby(s,'mail')&&s.post.length&&s.album.length<9){s.album.push(s.post.shift());return true;}
  if(op==='show'&&nearby(s,'mail')&&Number.isInteger(arg)&&finite(arg,-1,s.album.length-1)&&arg!==s.exhibit){s.exhibit=arg;s.works.wall=false;return true;}
  if(op==='repost'&&nearby(s,'mail')&&s.album.length&&s.letter<0&&Number.isInteger(arg)&&finite(arg,0,s.album.length-1)){
    s.letter=s.album.splice(arg,1)[0];s.paper=Math.floor(s.letter/3);s.ink=s.letter%3;
    if(s.exhibit===arg)s.exhibit=-1;else if(s.exhibit>arg)s.exhibit--;return true;
  }
  if(op==='layout'&&inside(s)&&s.rest===-1&&Array.isArray(arg)){
    const [i,p]=arg;if(!Number.isInteger(i)||!furniture[i])return false;
    if(s.furn[i]&&!nearby(s,i))return false;
    if(p===null){if(!s.furn[i])return false;s.furn[i]=null;return true;}
    if(canFit(s,i,p)){
      const next=s.furn.slice();next[i]=p.slice();
      const placed={...s,furn:next};
      if(!route(placed,stops.vase).length||!route(placed,[7,2]).length)return false;
      s.furn=next;return true;
    }
  }
  return false;
}
// 画面和声音只存作品。位置是小整数；动画、投食、练习游标不进入 home。
const emptyWorks=()=>({v:1,lines:[],reef:[[0,57,76],[1,175,49],[2,151,115]],wall:false});
const boardPoint=(x,z)=>Number.isInteger(x)&&Number.isInteger(z)&&finite(x,0,240)&&finite(z,0,140);
const validStroke=a=>Array.isArray(a)&&a.length>=4&&a.length<=98&&!(a.length%2)&&colorId(a[0])&&[0,1,2].includes(a[1])&&
  a.every((x,i)=>i<2||i%2||boardPoint(x,a[i+1]));
function readWorks(w){
  if(!w||w.v!==1||Object.keys(w).some(k=>k!=='set'&&!Object.hasOwn(emptyWorks(),k))||typeof w.wall!=='boolean'||
    !Array.isArray(w.lines)||w.lines.length>12||!w.lines.every(validStroke)||(!w.lines.length&&w.wall)||
    !Array.isArray(w.reef)||w.reef.length>12||!w.reef.every(r=>Array.isArray(r)&&r.length===3&&[0,1,2].includes(r[0])&&boardPoint(r[1],r[2])))return null;
  const next={...w,lines:w.lines.map(a=>a.slice()),reef:w.reef.map(a=>a.slice())};
  if(w.set!==undefined){next.set=readSet(w.set);if(!next.set)return null;}
  return next;
}
function artAction(s,op,arg){
  const site=studioAt(s),w=s.works;
  if(site===1){
    if(op==='stroke'&&w.lines.length<12&&validStroke(arg)){w.lines.push(arg.slice());return true;}
    if(op==='erase'&&w.lines.length){w.lines=[];w.wall=false;return true;}
    if(op==='frame'&&w.lines.length){w.wall=!w.wall;return true;}
  }
  if(site===0&&op==='plant'&&Array.isArray(arg)&&arg.length===3&&[-1,0,1,2].includes(arg[0])&&boardPoint(arg[1],arg[2])){
    const [id,x,z]=arg,i=w.reef.findIndex(([,a,b])=>Math.hypot(a-x,b-z)<23);
    if(id===-1){if(i<0)return false;w.reef.splice(i,1);return true;}
    if(i>=0)w.reef[i]=arg.slice();else if(w.reef.length<12)w.reef.push(arg.slice());else return false;
    return true;
  }
  return false;
}
const toSea=(site,x,z)=>[pools[site][0]+(x-120)/50,poolZ+(z-70)/50];
const fromSea=(site,x,z)=>[Math.round((x-pools[site][0])*50+120)+0,Math.round((z-poolZ)*50+70)+0];
// 以实际笔程而非触屏采样频率安排回放，折线越长，跟飞越久。
function journey(lines){
  const points=[];let length=0;
  for(const line of lines)for(let i=2;i<line.length;i+=2){
    const x=line[i],z=line[i+1],prev=points.at(-1);
    length+=prev?Math.max(1,Math.hypot(prev.x-x,prev.z-z)):0;
    points.push({x,z,length,color:line[0],lift:i===2});
  }
  return {points,length};
}
function fly(path,dist){
  const pts=path.points;if(!pts.length)return null;
  let n=0;while(n+1<pts.length&&pts[n+1].length<dist)n++;
  const a=pts[n],b=pts[n+1]||a,k=clamp((dist-a.length)/(b.length-a.length||1),0,1);
  return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,face:Math.atan2(b.x-a.x,b.z-a.z),color:b.color,lift:b.lift};
}
function shoal(){
  return {fish:Array.from({length:9},(_,i)=>({x:15+23*i,z:18+(i*38)%112,dx:i%2?1:-1,dz:0,glow:0})),food:[],diver:[118,46],ate:0};
}
function feed(school,x,z,reef){
  if(!boardPoint(x,z))return false;
  if(reef.some(([id,a,b])=>id===1&&Math.hypot(x-a,z-b)<16))return false;
  const last=school.food.at(-1);if(last&&Math.hypot(x-last.x,z-last.z)<9)return false;
  if(school.food.length===10)school.food.shift();school.food.push({x,z,ttl:9});return true;
}
function swim(q,reef,time,dt){
  for(let i=q.food.length-1;i>=0;i--)if((q.food[i].ttl-=dt)<=0)q.food.splice(i,1);
  const next=q.food[0];if(next){const f=1-Math.exp(-dt*2.9);q.diver[0]+=(next.x-q.diver[0])*f;q.diver[1]+=(next.z-q.diver[1])*f;}
  for(let i=0;i<q.fish.length;i++){
    const f=q.fish[i];f.glow=Math.max(0,f.glow-dt);
    let tx=120+94*Math.sin(time*.45+i*3.72),tz=70+48*Math.cos(time*.62+i*2.31),d=Infinity,index=-1;
    for(let j=0;j<q.food.length;j++){
      const a=q.food[j],r=Math.hypot(a.x-f.x,a.z-f.z);if(r<d){tx=a.x;tz=a.z;d=r;index=j;}
    }
    if(d<6){q.food.splice(index,1);f.glow=.66;q.ate++;}
    const speed=index>=0?57+i:18+i*.9,n=Math.max(1,Math.hypot(tx-f.x,tz-f.z));
    let dx=(tx-f.x)/n,dz=(tz-f.z)/n;
    for(const g of q.fish)if(g!==f){const r=Math.hypot(f.x-g.x,f.z-g.z);if(r>0&&r<17){dx+=(f.x-g.x)*(17-r)/r*.058;dz+=(f.z-g.z)*(17-r)/r*.058;}}
    for(const [id,a,b] of reef){
      if(id===0)continue;
      const x=f.x-a,z=f.z-b,r=Math.hypot(x,z)||1,guard=id===1?26:18;
      if(r>=guard)continue;
      const push=(guard-r)*.092,side=dx*z-dz*x>0?1:-1;
      dx+=(x*push+z*side*.79)/r;dz+=(z*push-x*side*.79)/r;
    }
    const k=1-Math.exp(-dt*8),len=Math.max(1,Math.hypot(dx,dz));
    f.dx+=(dx/len-f.dx)*k;f.dz+=(dz/len-f.dz)*k;f.x+=speed*f.dx*dt;f.z+=speed*f.dz*dt;
    for(const [kind,a,b] of reef)if(kind===1){
      const r=Math.hypot(f.x-a,f.z-b);if(r<15){f.x=a+15*(r?(f.x-a)/r:1);f.z=b+15*(r?(f.z-b)/r:0);}
    }
    f.x=clamp(f.x,5,235);f.z=clamp(f.z,5,135);
  }
}
function restore(d) {
  if(!d||d.version!==1||!Array.isArray(d.flowers)||d.flowers.length!==15||!d.flowers.every(n=>n===-1||colorId(n))||
    !Array.isArray(d.vase)||d.vase.length>3||!d.vase.every(colorId)||!(d.carry===-1||colorId(d.carry)))return null;
  const s=blank();
  for(const [k,a,b] of [['x',-10.8,10.8],['z',-4.58,d.tide?17.44:5.1],['face',-Math.PI,Math.PI],['yaw',-7,7],['zoom',.75,1.6]])if(finite(d[k],a,b))s[k]=d[k];
  if(d.works!==undefined){s.works=readWorks(d.works);if(!s.works)return null;}
  if(!loadExtras(s,d))return null;
  if(d.tide!==undefined){s.tide=readTide(d.tide);if(!s.tide)return null;}
  if(!onDeck(s.x,s.z))[s.x,s.z]=stroll(s.x,s.z);
  // 老版本允许将家具挪到玩家身后，读档后若位置孤立，退回同列大道而非重置作品。
  if(!openFloor(s.x,s.z,obstacles(s))||(inside(s)&&!route(s,[7,2]).length))s.z=2;
  if(s.rest!==-1&&!nearby(s,s.rest))s.rest=-1;
  if(d.mode===3)s.mode=3;if(colorId(d.shade))s.shade=d.shade;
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
function area(s) {return s.z>5.1?Math.round(s.x/7):s.z>3.7?0:Math.abs(s.x+7)<2.9?-1:Math.abs(s.x-7)<2.9?1:0;}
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
function arrangement(s){return {works:readWorks(s.works),tide:readTide(s.tide),furn:s.furn.slice(),paper:s.paper,ink:s.ink,letter:s.letter,post:s.post.slice(),album:s.album.slice(),exhibit:s.exhibit,stars:s.stars.slice(),flowers:s.flowers.slice(),meadow:s.meadow.slice(),carry:s.carry,vase:s.vase.slice()};}
function arrange(s,op,i) {
  if(op==='reset') {
    const walls=obstacles(extras());if(!openFloor(s.x,s.z,walls)||!route(s,[0,2],walls).length)return false;
    Object.assign(s,extras());s.flowers.fill(-1);s.meadow=[];s.carry=-1;s.vase=[];return true;}
  if(op==='vase'&&nearby(s,'vase')) {
    if(s.carry===-1) {if(!s.vase.length)return false;s.carry=s.vase.pop();}
    else {s.vase.push(s.carry);s.carry=s.vase.length>3?s.vase.shift():-1;}
    return true;
  }
  if(!['grow','move','clear'].includes(op))return localAction(s,op,i)||tideAction(s,op,i)||artAction(s,op,i)||stageEdit(s,op,i);
  if(!inGarden(s))return false;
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
const trees=[[-11,-3,1],[-9.8,-5,.8],[-4.25,-4.2,1.1],[-3.5,-5.4,.67],[3.62,-4.98,.79],[10.84,-4.76,.89],[11,-1,.63],[-11.4,3,.76],[11.6,4,.9]];
const lamps=[[-3,0],[3,0],[-9.8,1.3],[9.9,1.3],[-4,4.6],[4,4.6]];
const tau=Math.PI*2;
// 镜头只属于本次挂载。不要向 home 塞帧计时、门锁或画面状态。
function doorway(s){return inGarden(s)?-1:square(s)?0:inside(s)?1:null;}
// 沿街斜穿广场边缘不代表要进邮局。导航只认终点对应的门，键盘仍按当前位置预备。
// 此提示只用于静态绘制；实际进出仍由 stepLens 判定。
function approach(s,dz,goal){
  if(!(dz<0&&s.z>0&&s.z<1.48))return null;
  const spot=Math.round(s.x/7)||0;
  if(Math.abs(spot)>1||Math.abs(s.x-7*spot)>=2.7)return null;
  return !goal||doorway({x:goal[0],z:goal[1]})===spot?spot:null;
}
function lensAt(s){const site=doorway(s);return {site,enter:site!==null,amount:site===null?0:1};}
function stepLens(lens,s,delta,reduced=false){
  const before=lens.amount,place=doorway(s);
  // 外线在大道边缘，内线与各自可操作区域一致。两线之间维持原方向。
  if(lens.site!==null&&(s.z>=.6||Math.abs(s.x-lens.site*7)>2.87))lens.enter=false;
  if(place!==null&&(lens.site===null||place===lens.site)){lens.site=place;lens.enter=true;}
  lens.amount=reduced?Number(lens.enter):clamp(before+(lens.enter?1:-1)*delta/.46,0,1);
  if(!lens.amount&&!lens.enter)lens.site=null;
  return lens.amount!==before;
}
function camera(s,w,h,lens,ocean) {
  // 无帧状态时供路径工具连续采样；局内投影和指针始终传同一个真实镜头。
  const spot=lens?lens.site:Math.round(s.x/7),center=7*(spot??0);
  const zoomIn=lens?smooth(lens.amount):smooth((.6-s.z)/2.1)*smooth((3.1-Math.abs(s.x-center))/.43);
  const blend=(from,to)=>from+(to-from)*zoomIn;
  const t=clamp(1-Math.abs(s.x+7)/6,0,1),near=t*t*(3-2*t);
  const deep=smooth((1.94-s.z)/4),cabin=smooth((3.7-Math.abs(s.x-7))/1.7),court=smooth((3.8-Math.abs(s.x))/1.7);
  let cx=s.x-(s.x+7)*near*.64+deep*((7-s.x)*cabin-s.x*court)*.62;
  let cz=s.z-1.25-(1-near)*(1-deep)*.996-near*(.85+.56*(s.z-2))+deep*(cabin+court)*(.71-.044*s.z);
  // 走下南岸时把前方水面留给视野，人物尺度不缩小。原三地入口保持原镜头。
  const bay=smooth((s.z-2)/2.25);
  cx+=(s.x-cx)*bay;cz+=(s.z-.86-cz)*bay;
  const detail=smooth(ocean?.amount||0),yaw=s.yaw%tau;
  const azimuth=(1-detail)*Math.atan2(Math.sin(yaw),Math.cos(yaw));
  const pitch=blend(.735,.86)*(1-detail)+detail*1.13,sp=Math.sin(pitch),cp=Math.cos(pitch),sn=Math.sin(azimuth),cs=Math.cos(azimuth);
  const street=Math.min(h/10.9,w/Math.min(22,Math.max(9,w/h*11)))*(1+.48*near+deep*(cabin+court)*(w<h?.32:.74)+(.46-.46*near)*bay);
  // 房间横向保留可走的两翼，竖向随人移动。收窄视锥而非把近侧家具推到相机后面。
  const gallery=spot===1&&s.works?.wall?smooth((-s.z-1.47)/1.33)*smooth((w/h-1.22)/.7):0;
  const close=Math.min(w/6.28,h*(spot===1?(s.mode===3?.27-.07*gallery:.33-.125*gallery):spot===0?.283:.291)),scale=blend(street,close)*(1-detail)+detail*Math.min(w/6.75,(h-44)/(s.mode===3?3.49:2.51));
  const ratio=blend(s.zoom,1+(s.zoom-1)*.43)*(1-detail)+detail,focus=h*(blend(1.17,2.26)+detail*1.61),dist=focus/(scale*ratio),mid=h*.55+detail*(21-.05*h);
  cx=blend(cx,center+(s.x-center)*(w<h?.16:.32));
  const look=spot===1?(s.mode===3?.04+1.26*gallery:.43+1.29*gallery):spot===0?.19:.33;
  cz=blend(cz,s.z-look);
  if(zoomIn&&spot!==1){const at=spot===0?-2.59:-1.55;cz-=zoomIn*clamp((s.z-at)*.53,-.63,.88);}
  if(s.mode===3){
    // 极限缩放且镜头转向海边时，把焦点往角色收，不能让跟随偏移把脸推到屏幕外。
    const height=1.11,depth=dist-height*sp;
    const limit=t=>{const v=(t*h-mid)/focus;return (v*depth+height*cp)/(sp+v*cp);};
    const dx=s.x-cx,dz=s.z-cz,along=clamp(dx*sn+dz*cs,limit(.225),limit(.74));
    const margin=.304*w*(depth-along*cp)/focus,lateral=clamp(dx*cs-dz*sn,-margin,margin);
    cx=s.x-lateral*cs-along*sn;cz=s.z+lateral*sn-along*cs;
  }
  if(detail){const [x,z]=pools[ocean.focus];cx+=(x-cx)*detail;cz+=(z-.13-cz)*detail;}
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
  return {w,h,cx,cz,sn,cs,sp,cp,scale,focus,dist,mid,project,ground,spot,zoomIn,detail,ocean};
}

// 手绘邮片的图案在柜台预览、相册和屋内挂画中共用。
const skies=[['#413577','#ff998e','#76528a'],['#114965','#79ebd4','#328899'],['#7b80d5','#ffe1a9','#5883b3']];
function postcard(c,id,sealed){
  const i=Math.floor(id/3),[top,low,hill]=skies[i];
  c.save();c.scale(c.canvas.width/160,c.canvas.height/96);
  const g=c.createLinearGradient(0,0,0,94);g.addColorStop(0,top);g.addColorStop(.68,low);g.addColorStop(1,hill);
  c.fillStyle=g;c.fillRect(0,0,160,96);
  function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill();}
  for(let j=1;j<=27;j++)dot(j*79%163,j*j*13%57,j%4===0?1.47:.66,'#fff9cb');
  dot([36,96,61][i],40,i===2?27:18,'#fff4bc');if(!i)dot(44,34,16,'#ad6c95');
  if(i===1)for(let j=0;j<3;j++){c.strokeStyle='#fff9b7';c.lineWidth=2;c.beginPath();c.moveTo(54+j*12,4+j*7);c.lineTo(14+j*12,19+j*7);c.stroke();}
  for(let j=0;j<2;j++){
    c.fillStyle=j?hill:top+'99';c.beginPath();c.moveTo(0,96);
    for(let x=0;x<163;x+=2)c.lineTo(x,65+11*j+9*Math.sin(.048*x+2*i+3*j));
    c.lineTo(165,96);c.fill();
  }
  for(let j=0;j<12;j++){c.fillStyle='#fff3c691';c.fillRect(17+j*31%100,76+j*17%19,5+j*.6,1);}
  if(sealed){
    c.save();c.translate(132,27);c.rotate(.21);c.fillStyle='#ffe8b9';c.fillRect(-19,-19,38,38);dot(0,0,16,'#c04566');
    if(id%3===2){dot(0,5,8,'#fff7dd');for(const d of [-1,1]){c.fillStyle='#fff7dd';c.beginPath();c.ellipse(d*4,-5,3,8,.2*d,0,tau);c.fill();}}
    else{c.font='bold 23px system-ui';c.fillStyle='#fff7dd';c.textAlign='center';c.fillText(id%3?'✿':'★',0,8);}
    c.restore();
  }
  c.restore();
}
function marker(c,cam,s,target,planner,chosen,preview){
  c.save();c.lineWidth=2;c.lineJoin='round';
  if(target&&!planner){
    const [x,y]=cam.project(...target,.2);c.beginPath();c.ellipse(x,y,12,6,0,0,tau);
    c.strokeStyle='#2a455b';c.lineWidth=5;c.stroke();c.strokeStyle='#fffbcd';c.lineWidth=2;c.stroke();
  }
  if(planner&&preview){
    const [x,z,w,d]=bounds(chosen,preview),ok=canFit(s,chosen,preview);
    const polygon=points=>{c.beginPath();for(const [dx,dz] of points)c.lineTo(...cam.project(x+dx,z+dz,.24));c.closePath();c.fill();c.stroke();};
    c.fillStyle=ok?'#52edd980':'#ff475688';c.strokeStyle=ok?'#deffef':'#ffeace';
    polygon([[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]]);
    const a=preview[2]*Math.PI/2,u=Math.sin(a),v=Math.cos(a);c.fillStyle='#fffdcb';c.strokeStyle='#1c324c';
    polygon([[.29*u,.29*v],[-.19*v-.12*u,.19*u-.12*v],[.19*v-.12*u,-.19*u-.12*v]]);
  }
  if(s.rest===1){
    const [x,y]=cam.project(...s.furn[1].slice(0,2),1.7);c.strokeStyle='#4d3963';c.fillStyle='#fff5bf';c.lineWidth=3;
    c.font='bold 17px system-ui';c.strokeText('z Z',x+8,y);c.fillText('z Z',x+8,y);
  }
  c.restore();
}
export default function mount({root,store}) {
  // store.read 对损坏 JSON 与首次运行都返回缺省值。只检查本模块自己槽的存在性，
  // 无法确认时宁可临时游玩，也不把空家园写回去。
  const absent={},raw=store.read('home',absent),restored=restore(raw),s=restored||blank();
  let protectedSave=raw!==absent&&!restored;
  if(raw===absent){
    try{protectedSave='starBunny.game.v1.bunny-world.home' in window.localStorage;}catch{protectedSave=true;}
  }
  root.classList.add('bw');
  root.innerHTML=`<style>
    main:has(>#localRoot.bw){width:min(1180px,96vw);margin:1.5vh auto}main:has(>.bw)>header h1{font-size:21px;letter-spacing:2px}main:has(>.bw)>header a{padding:7px 12px;font-size:14px}main:has(>.bw)>p{margin:7px 0;color:#cddaf8;font-size:14px}
    #localRoot.bw{padding:0;overflow:hidden;border:1px solid #4c6385;background:#101f36;border-radius:19px;box-shadow:0 14px 46px #080d2266}
    .bw .view{position:relative;height:clamp(310px,61vh,680px);isolation:isolate;background:#22265e;overflow:hidden;user-select:none;touch-action:none}
    .bw canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}.bw button{font:600 14px/1.35 system-ui;color:#edf5ff;padding:9px 13px;border:1px solid #557397;background:#223756;border-radius:11px;min-height:38px;touch-action:manipulation}.bw button:not(:disabled):hover{border-color:white}.bw button[aria-pressed=true],.bw button.go{background:#9cf2df;color:#122d39;border-color:#beffeb}.bw button:focus-visible{outline:3px solid #fff4aa}
    .bw .bar,.bw .line,.bw .modes,.bw .tools,.bw .walk{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.bw .bar{position:absolute;inset:12px 12px auto;justify-content:space-between;pointer-events:none}.bw .bar>*{pointer-events:auto}.bw .tag,.bw .modes,.bw .walk{background:#122340d9;border:1px solid #beedff42;box-shadow:0 4px 18px #12244530;padding:5px;border-radius:15px}.bw .tag{padding:8px 13px;font-size:14px;letter-spacing:1px}.bw .tag b{color:#ffda84}.bw .modes button,.bw .walk button{background:transparent;border:1px solid transparent;min-height:32px;padding:5px 10px}.bw .modes button[aria-pressed=true],.bw .walk button[aria-pressed=true]{color:#103c46;background:#a1f3dd}
    .bw .walk{flex-wrap:nowrap;white-space:nowrap}.bw .zoom{position:absolute;right:14px;top:73px;display:grid;gap:6px}.bw .zoom button{min-width:39px;background:#162846c9}.bw [hidden]{display:none!important}
    html:has(#localRoot.bw){scrollbar-gutter:stable;overflow-anchor:none}
    .bw .walk button[data-going]{border-color:#ffdc8a;color:#ffdc8a}
    .bw .walk button[data-going][aria-pressed=true]{background:#ffdc8a;color:#34283f}
    .bw .ink:focus-visible{outline:2px dashed #ffe39c;outline-offset:-4px}
    .bw .dock{position:relative;padding:8px 14px 12px;display:grid;gap:6px;background:linear-gradient(115deg,#132a43,#181f3a)}
    .bw .line{justify-content:space-between}.bw .tools{gap:7px}.bw .help{font-size:14px;color:#d7eaff}.bw .save{font-size:12px;color:#aae6d3}.bw .save.error{color:#ffbb88}.bw .pocket{color:#ffe5ae;font-weight:600}
    .bw .strip{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;min-height:44px}
    .bw .garden{display:flex;align-items:center;flex-wrap:wrap;gap:10px}
    .bw .colors{background:#0c192e;padding:4px;border-radius:28px;gap:4px}
    /* 首次进园时不叠加五枚圆形内阴影、外轮廓和厚描边。选中色仍有白圈和星标。 */
    .bw .swatch{background:var(--tone);min-width:34px;min-height:34px;padding:0;border-radius:50%;border:2px solid #0c192e}
    .bw .swatch[aria-pressed=true]{background:var(--tone);border-color:white}
    .bw .swatch[aria-pressed=true]:after{content:'✦';color:#161734;font-size:18px}.bw .swatch:focus-visible{box-shadow:0 0 0 3px #ffda84}
    .bw .plots{position:absolute;bottom:calc(100% + 6px);right:8px;display:grid;grid-template-columns:repeat(5,39px);touch-action:none;gap:4px;background:#101e35f2;border:1px solid #517899;padding:8px;border-radius:14px;box-shadow:0 8px 24px #12214550}
    .bw .plots button{font-size:21px;padding:0;line-height:1;color:var(--tone);touch-action:none}.bw .plots button.current{border-color:#fff5a3}
    .bw .clear{color:#ffc2ae}.bw .more{display:none}
    @media(max-height:510px) and (orientation:landscape){
      .bw .actions{flex:none;flex-wrap:nowrap}.bw .actions .more{display:block;min-width:46px}
      .bw .actions .manage{position:absolute;right:5px;bottom:calc(100% + 5px);padding:6px;gap:5px;flex-wrap:nowrap;z-index:6;background:#101e35fa;border:1px solid #698aa8;border-radius:16px;box-shadow:0 6px 20px #0814306b}
      .bw .more[aria-expanded=false]+.manage{display:none}
      .bw .actions .manage button{padding:6px 11px;min-height:44px;font-size:13px}
      .bw .actions .more[aria-expanded=true]{background:#9cf2df;color:#122d39}
    }
    .bw .context{display:flex;align-items:center;flex-wrap:wrap;gap:6px;max-width:100%}
    .bw .context .print{position:static;width:70px;height:42px;border:2px solid #ffe9bb;border-radius:5px;transform:rotate(-3deg);margin:0 5px 0 2px;box-shadow:0 3px 7px #081430}
    .bw .context b,.bw .verse{font-size:14px;color:#ffe8b6}.bw .way{background:#192f4b;color:#baf2f1}.bw .way:before{content:'↗ ';color:#88decf}
    .bw button:disabled{opacity:.51;cursor:default}.bw .road{color:#ffe0a4}.bw .help{min-height:19px}
    .bw .line{display:grid;grid-template-columns:1fr auto 1fr}.bw .save{text-align:right}
    .bw .walk{background:#101c30;border:1px solid #5776926b;box-shadow:none;padding:3px}.bw .walk button{padding:5px 13px}
    @media(max-width:875px){
      .bw .strip{min-height:92px;align-content:center}.bw .dock{padding:6px 8px;gap:4px}.bw button{padding:7px 9px;font-size:13px}
      .bw .garden{gap:6px}.bw .tools,.bw .context{gap:4px}.bw .walk button{padding:5px 8px}.bw .context button{padding:6px 8px}.bw .context .print{width:54px;height:34px}
    }
    @media(max-width:630px){
      .bw .view{height:52svh;min-height:310px}.bw .bar{inset:8px 8px auto}.bw .tag{font-size:12px;padding:7px}.bw .zoom{right:8px;top:60px}
      .bw .line{grid-template-columns:1fr auto;font-size:13px}.bw .walk{gap:1px;grid-area:2/1/2/3;justify-self:center}.bw .walk button{padding:6px 9px}
      .bw .garden,.bw .context{width:100%;justify-content:center}.bw .context .print{margin-left:0}.bw .help{min-height:36px;font-size:13px}.bw .pocket{font-size:12px}
      .bw .strip{min-height:124px;align-content:start}.bw .swatch{min-width:40px;min-height:40px}.bw .plots{bottom:calc(100% + 66px)}.bw .actions{margin-left:auto}.bw button{padding:7px 8px}
    }
    @media(max-height:510px) and (orientation:landscape){
      main:has(>.bw)>p{display:none}main:has(>.bw){margin:3px auto}main:has(>.bw)>header{margin-bottom:3px}
      .bw .view{height:calc(100svh - 166px);min-height:214px}.bw .dock{padding:3px 8px;gap:2px}.bw .walk button{padding:3px 9px;min-height:28px}
      .bw .strip{min-height:36px;align-content:center}.bw .tag,.bw .help,.bw .line{font-size:12px}.bw .tools{gap:3px}.bw .garden{gap:6px;width:auto}
      .bw button{font-size:12px;padding:5px 7px;min-height:34px}.bw .swatch{min-width:32px;min-height:32px}.bw .bar{inset:4px 6px auto}.bw .zoom{top:53px;right:7px;gap:4px}
      .bw .plots{bottom:calc(100% + 3px)}.bw .context button,.bw .actions button{padding:5px 6px}.bw .help{min-height:16px}
    }
    .bw .petal:before{content:'';display:inline-block;border-radius:50%;width:12px;height:12px;background:var(--petal);margin-right:6px;box-shadow:inset -1px -2px #26164226}
    .bw .atlas{position:absolute;right:126px;top:12px;background:#122340e0;min-width:46px;min-height:42px}
    .bw .atlas[aria-pressed=true]{background:#ffdea1;color:#35243d}
    .bw .tag{background:linear-gradient(120deg,#0a243ff2,#142747d9)}
    .bw .help:empty{visibility:hidden}
    .bw .ink{cursor:crosshair}.bw .strip:has(.context:empty){justify-content:flex-end}
    .bw .strip:has(.context:empty) .garden:not([hidden]){margin-right:auto}
    .bw .pocket{font-size:13px}.bw .actions button:not(.go):not(:hover){background:#172c48}
    .bw .actions .vase:disabled{background:transparent;color:#d4e0f5;border:0;opacity:1}
    @media(pointer:coarse){
      .bw button,.bw .modes button,.bw .walk button,.bw .swatch,.bw .zoom button{min-width:44px;min-height:44px}
      .bw .plots{grid-template-columns:repeat(5,44px)}.bw .zoom{top:70px}
      .bw .atlas{right:130px;top:12px;padding:4px 10px}
    }
    @media(max-width:630px){.bw .atlas{right:121px;top:9px}.bw .tag{padding:7px 9px}.bw .bar{flex-wrap:nowrap}}
    @media(max-height:510px) and (orientation:landscape){
      main:has(>#localRoot.bw){position:relative;margin:3px auto}
      main:has(>.bw)>header{position:absolute;left:7px;top:5px;z-index:4}
      main:has(>.bw)>header h1{display:none}
      main:has(>.bw)>header a{display:grid;place-items:center;min-height:44px;padding:4px 11px;font-size:13px}
      .bw .tag{margin-left:110px}
      .bw .atlas{right:122px;top:9px}.bw .zoom{top:63px;grid-template-columns:44px 44px;opacity:.9}
      .bw .view{height:calc(100svh - 132px - var(--bw-head,0px));min-height:138px}.bw .modes,.bw .walk{padding:1px;gap:2px}
      .bw .walk button{padding:3px 7px}.bw .strip{min-height:44px}.bw .line{font-size:11px}
      .bw .help{line-height:16px}.bw .pocket{font-size:12px}.bw .garden{gap:3px}.bw .actions{margin-left:auto}
      .bw .tools{gap:3px}.bw .colors{padding:0}.bw .zoom button{padding:2px}.bw .actions .reset{padding:5px}
    }

    @media(max-height:510px) and (orientation:landscape){
      .bw .line{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:4px}
      .bw .walk{grid-area:auto;justify-self:center}.bw .context{width:auto;gap:4px}
      .bw .save,.bw .pocket,.bw .help{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
      .bw .help{min-height:16px}.bw .dock{padding:3px 5px;gap:2px}
      .bw .strip{gap:3px;align-items:center}.bw .zoom{top:54px;gap:2px}
    }
    @media(max-height:510px) and (orientation:landscape) and (max-width:735px){
      .bw .line{font-size:10px}.bw .pocket{font-size:11px}.bw .actions,.bw .tools,.bw .strip,.bw .garden{gap:1px}
      .bw .actions button,.bw .garden button,.bw .context button,.bw .actions .reset{padding:3px;font-size:11px}
      .bw .garden,.bw .strip,.bw .context{flex-wrap:nowrap;min-width:0}.bw .garden{justify-content:start}.bw .garden>.tools{flex-wrap:nowrap}
      .bw .garden>.tools{flex-shrink:0}.bw .context{overflow-x:auto;justify-content:start}.bw .context>*{flex:none}
      .bw .strip{min-height:44px}.bw .walk button{padding:3px 5px}.bw .zoom{top:51px}
    }
    .bw .context:has([data-act="voice"]) button,.bw .context:has([data-act="spark"]) button{padding-inline:8px;min-height:44px;}
    @media(max-width:735px){
      .bw .context:has([data-act="voice"]) button,.bw .context:has([data-act="spark"]) button{padding-inline:4px;min-height:44px}
    }
    .bw .silence{justify-self:start;min-height:40px;background:#5d3948;color:#ffe1a2;border-color:#d98c83}
    .bw .level{font-size:12px;color:#a4f1f1;border-radius:8px;padding:6px 9px;background:#0c2439;font-variant-numeric:tabular-nums}
    @media(max-width:630px){.bw .level{padding:3px;font-size:11px}.bw .context:has([data-act="nib"]) button{padding:3px 4px;font-size:11px}}
  </style>
  <div class="view"><canvas class="sky"></canvas><canvas class="space" hidden></canvas><canvas class="ink" tabindex="0" aria-label="月港小径，点地面移动，进入花园按 G 定位画笔"></canvas>
    <div class="bar"><span class="tag"><b>✦</b> <span class="place"></span></span><div class="modes"><button data-mode="2">2D</button><button data-mode="3">3D</button></div></div>
    <button class="atlas" aria-pressed="false" aria-label="展开环岛图">地图</button>
    <div class="zoom" hidden><button data-turn="-1" aria-label="左转">↶</button><button data-turn="1" aria-label="右转">↷</button><button data-zoom="1" aria-label="放大">＋</button><button data-zoom="-1" aria-label="缩小">−</button></div>
  </div>
  <div class="dock">
    <div class="line"><span class="pocket"></span><button class="silence" data-act="silence" hidden>停止演出</button>
      <div class="walk" aria-label="步行前往"><button data-go="-1">花园</button><button data-go="0">月港广场</button><button data-go="1">海边小屋</button><button class="road">大道</button></div>
      <span class="save" role="status"></span></div>
    <div class="strip">
      <div class="garden" hidden>
        <div class="tools colors" role="group" aria-label="花色">${palette.map((c,i)=>`<button style="--tone:${c}" data-color="${i}" class="swatch" aria-label="${names[i]}" title="${i+1} · ${names[i]}"></button>`).join('')}</div>
        <div class="tools"><button data-tool="grow">种花</button><button data-tool="move">移植</button><button class="go take">抱起</button><button data-tool="walk">漫步</button><button class="grid" aria-expanded="false">排种</button></div>
        <div class="plots" hidden>${beds.map((_,i)=>`<button data-bed="${i}" aria-label="花格 ${i+1}"></button>`).join('')}</div>
      </div>
      <div class="context"></div>
      <div class="tools actions"><button class="go vase" hidden></button><button class="more" aria-expanded="false" aria-controls="bw-management">更多</button>
        <div class="tools manage" id="bw-management" role="group" aria-label="家园管理"><button class="undo">撤销</button><button class="clear" hidden>清空花圃</button><button class="reset">重置家园</button></div></div>
    </div>
    <span class="help" aria-live="polite"></span>
  </div>`;
  const $=q=>root.querySelector(q), all=q=>[...root.querySelectorAll(q)];
  // 2D 动态层与高分近景保持同一栅格路径，避免进门首帧把整张花田从 CPU 传给 GPU。
  // 不禁用浏览器加速：天空/岛屿沿用原路径，3D 的 space 仍为独立 WebGL 画布。
  const canvas=$('.ink'),ctx=canvas.getContext('2d',{willReadFrequently:true}),sky=$('.sky'),space=$('.space'),view=$('.view');
  let width=0,height=0,pixel=1,gl=null,dirty=true,changed=true,stopped=false,raf=0,saveTimer=0;
  let chart=false,chartCam=null;
  const lens=lensAt(s);
  // 本次出海的状态。玩家在浅石上时保留退路；从木桥下来不会把他锁在海面。
  const ocean={seconds:0,phase:seaPhase(0,s),school:shoal(),site:-1,amount:0,focus:-1,tap:0,
    ink:0,pen:0,material:-2,draft:null,flight:null,aim:[120,70],cursor:false};
  const band={edit:-1,voice:0,shade:1,cursor:[0,0],keyboard:false,muted:false,loop:true,run:null,queued:0,
    beat:-1,display:[],audio:null,amp:null,now:0,last:0};
  function hush(close=false){
    band.queued++;band.run=null;band.beat=-1;band.display.length=0;
    if(band.amp){band.amp.disconnect();band.amp=null;}
    if(close&&band.audio){void band.audio.close().catch(()=>{});band.audio=null;}
    dirty=true;
  }
  async function playSet(sky){
    const score=s.works.set||blankSet();
    if(band.run){hush(true);update();return;}
    if(sky?!score.bursts.some(Boolean):!score.notes.some(Boolean))return say(sky?'先点几拍烟花，再一起点亮夜空。':'点格子加音，再按试听。');
    hush(true);const ticket=band.queued;
    try{
      if(!band.muted){
        band.audio??=new AudioContext();await band.audio.resume();
        if(stopped||ticket!==band.queued)return;
        band.amp=band.audio.createGain();band.amp.gain.value=.72;band.amp.connect(band.audio.destination);
      }
    }catch{
      if(stopped||ticket!==band.queued)return;
      hush(true);band.muted=true;say('声音不可用，改为无声预览。');
    }
    const now=band.audio?band.audio.currentTime:performance.now()*.001;
    band.run={sky,loop:band.loop,next:now+.05,n:0,queue:[]};band.now=now;
    if(sky)band.edit=-1;
    update();
  }
  function stageStep(t){
    if(!band.run&&!band.display.length)return;
    band.now=band.audio?band.audio.currentTime:t*.001;
    if(band.run){
      const alive=scoreStep(band.run,band.now,s.works.set||blankSet(),(bits,at)=>{
        if(!band.muted&&band.amp)instrument(band.audio,band.amp,bits,at);
      },pulse=>{
        band.beat=pulse.i;dirty=true;
        if(pulse.id)band.display.push(pulse);
      });
      if(!alive){band.run=null;band.beat=-1;dirty=true;update();}
    }
    if(band.display.length){
      while(band.display.length&&band.now-band.display[0].at>1.36)band.display.shift();
      if(t-band.last>=33||!band.display.length){band.last=t;dirty=true;}
    }
    if(!band.display.length&&!band.run)hush(true);
  }
  function stageAction(op){
    if(op==='journeyMusic'||op==='journeySky'){walkTo(musicStops[op==='journeySky'?1:0]);return true;}
    if(op==='silence'){hush(true);update();return true;}
    if(op==='switchShow'){hush(true);void playSet(true);return true;}
    if(op==='desk'){
      const at=stageAt(s);if(at<0)return true;
      held.clear();stopWalk();closeStudio();band.edit=at;band.keyboard=false;band.cursor=[0,0];flash='';update();return true;
    }
    if(band.edit===-1)return false;
    if(op==='packSet'){band.edit=-1;if(!band.run)hush(true);}
    else if(op==='bank'){
      band.cursor=nextBank(width,height,band.cursor);
    }
    else if(op==='voice')band.voice=(band.voice+1)%3;
    else if(op==='spark')band.shade=(band.shade+1)%5;
    else if(op==='tempo')return edit('tempo');
    else if(op==='loop'){
      band.loop=!band.loop;
      if(band.run){
        band.run.loop=band.loop;
        band.run.until=Math.max(1,Math.ceil(band.run.n/8))*8;
      }
    }
    else if(op==='mute'){
      band.muted=!band.muted;
      if(band.amp){
        // 静音后没有新声源时，部分设备会暂停计算孤立的 AudioParam 自动化曲线。
        // 直接切主增益，并停发后续音符。节拍、焰火和播放头继续用同一时钟。
        band.amp.gain.value=band.muted?0:.72;
      }
      if(!band.muted&&band.run&&!band.audio){hush();void playSet(band.edit===1);return true;}
    }else if(op==='listen'){void playSet(band.edit===1);return true;}
    else if(op==='silentBar'){
      if(confirm(band.edit?'清空八拍烟花？不影响音乐。':'清空八拍音乐？不影响烟花。')){hush(true);edit('silentBar');}
    }else return false;
    flash='';update();return true;
  }
  function stageTap(x,y){
    const {left,top,col,row,first,high,cols,rows}=panelRect(width,height,band.cursor),i=first+Math.floor((x-left)/col),j=high+Math.floor((y-top)/row);
    if(i<first||i>=first+cols||j<high||j>=high+rows)return;
    band.keyboard=false;band.cursor=[i,j];edit('pad',[i,j,band.edit?band.shade:band.voice]);
  }
  function stageKey(k,e){
    if(band.edit===-1||k==='escape')return false;
    const d={w:[0,-1],a:[-1,0],s:[0,1],d:[1,0],arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]}[k];
    if(d){band.cursor=[(band.cursor[0]+d[0]+8)%8,(band.cursor[1]+d[1]+4)%4];band.keyboard=true;update();}
    else if(k===' '){if(!e.repeat)edit('pad',[...band.cursor,band.edit?band.shade:band.voice]);}
    else if(k==='f'){if(!e.repeat)stageAction('listen');}
    else return false;
    e.preventDefault();return true;
  }
  const seaCam=()=>camera(s,width,height,lens,ocean);
  function tideStep(elapsed){
    if(document.hidden)return;
    ocean.seconds+=elapsed;
    const prev=ocean.phase,now=ocean.phase=seaPhase(ocean.seconds,s);
    if(now.closed!==prev.closed){
      boxes=obstacles(s,now.closed);
      if(target&&now.closed){
        const old=[[s.x,s.z],target,...path],goal=old.at(-1);
        if(old.slice(1).some((p,i)=>!lineOpen(old[i],p,boxes))){
          if(openFloor(...goal,boxes)){
            const reroute=route(s,goal,boxes);target=reroute.shift();path=reroute;
            if(!target)stopWalk();
            say('浅石被海水淹没，改走不涨水的木桥。');
          }else{stopWalk();say('浅滩涨潮了，沿木桥可以继续走。');}
        }
      }
      if(s.z>3||chart)dirty=true;
    }
    if(now.remaining!==prev.remaining||now.grace!==prev.grace){
      const el=$('.level');if(el)el.textContent=seaLabel(now);
    }
  }
  function closeStudio(){
    if(band.edit>=0&&!band.run)hush(true);band.edit=-1;
    ocean.site=-1;ocean.flight=null;ocean.draft=null;ocean.cursor=false;
  }
  function startStudio(){
    const site=studioAt(s);if(site===-1)return;
    held.clear();stopWalk();ocean.focus=ocean.site=site;ocean.flight=null;ocean.cursor=false;
    ocean.aim=[120,70];ocean.material=-2;flash='';dirty=true;update();
  }
  function brushPoint(x,z){
    if(!boardPoint(x,z))return;
    if(ocean.site===0){
      if(ocean.material===-2)feed(ocean.school,x,z,s.works.reef);
      else if(!edit('plant',[ocean.material,x,z]))say(ocean.material<0?'点珊瑚、海草或礁石收起。':'水族馆最多十二件，点原位可替换。');
      dirty=true;return;
    }
    if(ocean.site!==1||!ocean.draft)return;
    const a=ocean.draft;
    if(a.length>2&&Math.hypot(x-a.at(-2),z-a.at(-1))<3)return;
    // 长笔划保持起终点，等间隔压缩一次旧点，再继续跟手，不截断尾端。
    if(a.length===98){const prev=a.splice(2);for(let i=0;i<prev.length;i+=4)a.push(prev[i],prev[i+1]);}
    a.push(x,z);dirty=true;
  }
  function commitStroke(){
    const draft=ocean.draft;ocean.draft=null;
    if(draft?.length>2&&!edit('stroke',draft))say('十二笔已满，撤销或清纸再画。');
    dirty=true;
  }
  function boardHit(e,first){
    if(ocean.amount<1)return;
    const {u,v,cam}=location(e),site=ocean.site;
    const [x,z]=fromSea(site,...cam.ground(u,v,site===0?.25:.22));
    if(!boardPoint(x,z))return;
    if(first){ocean.flight=null;ocean.cursor=false;if(site===1)ocean.draft=[ocean.ink,ocean.pen];}
    if(first||site===1||ocean.material===-2)brushPoint(x,z);
  }
  function studioAction(op){
    if(op==='study'){startStudio();return true;}
    if(op==='visitWest'||op==='visitEast'){walkTo(shores[op==='visitWest'?0:1]);return true;}
    if(ocean.site<0)return false;
    if(op==='shore'){closeStudio();flash='';update();return true;}
    if(op==='feed')ocean.material=-2;
    else if(op==='reef')ocean.material=(Math.max(-1,ocean.material)+1)%3;
    else if(op==='net')ocean.material=-1;
    else if(op==='dye')ocean.ink=(ocean.ink+1)%5;
    else if(op==='nib')ocean.pen=(ocean.pen+1)%3;
    else if(op==='fly')ocean.flight=ocean.flight?null:{path:journey(s.works.lines),dist:0};
    else if(op==='frame'){if(edit('frame'))say(s.works.wall?'已挂上小屋窗边，原邮片保留在相册。':'已收起星轨画，原邮片恢复。');return true;}
    else if(op==='erase'){
      if(confirm('清空画坊作品和挂画？可撤销。')){ocean.flight=null;edit('erase');}return true;
    }else return false;
    flash='';update();return true;
  }
  function studioStep(dt){
    const a=ocean.amount;
    ocean.amount=reduced.matches?+(ocean.site>=0):clamp(a+dt*(ocean.site<0?-3.6:3.2),0,1);
    if(ocean.amount!==a)dirty=true;
    if(!ocean.amount)ocean.focus=-1;
    if(ocean.flight){
      ocean.flight.dist+=dt*97;
      if(ocean.flight.dist>ocean.flight.path.length+54){ocean.flight=null;update();}
      dirty=true;
    }
    if(s.z>6.5&&!chart&&s.x<3&&(!reduced.matches||ocean.school.food.length||ocean.site===0)){
      swim(ocean.school,s.works.reef,ocean.seconds,dt);
    }
  }
  function studioKey(k,e){
    if(ocean.site<0||k==='escape')return false;
    if(k==='f'){if(!e.repeat)interact();return true;}
    const delta={w:[0,-1],a:[-1,0],s:[0,1],d:[1,0],arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]}[k];
    if(!delta&&k!==' ')return false;
    e.preventDefault();ocean.cursor=true;ocean.flight=null;
    if(delta){ocean.aim=ocean.aim.map((v,i)=>clamp(v+delta[i]*7,0,i?140:240));if(ocean.draft)brushPoint(...ocean.aim);}
    else if(!e.repeat){if(ocean.site===1)ocean.draft=[ocean.ink,ocean.pen];brushPoint(...ocean.aim);}
    dirty=true;return true;
  }
  let target=null,drag=null,tool='walk',selected=7,previous=0,flash='',until=0,threeError=false;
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
    const zone=area(s),garden=inGarden(s),hasFlowers=s.meadow.length>0||s.flowers.some(colorId);
    const tide=s.tide;
    $('.atlas').hidden=inside(s)||planner||keyboard||ocean.site>=0||band.edit>=0;
    $('.atlas').textContent=chart?'收起':'地图';$('.atlas').setAttribute('aria-pressed',String(chart));
    $('.atlas').setAttribute('aria-label',chart?'收起环岛图':'展开环岛图');
    $('.place').textContent=chart?'月港环岛图':contains(concert,s.x,s.z)?(s.x<0?'望潮音乐台':'烟花码头'):studioAt(s)>=0?(s.x<0?'海螺水族馆':'星云画坊'):onShoal(s)?'月牙浅滩':s.z>=5.1?(s.x<-3.6?'星露花溪':s.x>3.6?'小屋露台':'潮汐码头'):garden?'星露花园':inside(s)?'海边小屋':square(s)?'月港邮局广场':s.x>6.24&&s.x<7.76&&s.z<.6?'小屋门廊':'月港大道';
    $('.road').textContent=target?'停步':'大道';
    $('.garden').hidden=$('.clear').hidden=chart||!garden;$('.vase').hidden=planner||s.rest!==-1||!nearby(s,'vase');
    $('.vase').textContent=s.carry>=0?'插进花瓶':s.vase.length?'取出一枝':'花瓶 · 空';$('.vase').disabled=!s.vase.length&&s.carry<0;
    $('.pocket').textContent=tide.lantern>=0?'手提 · '+lanternName(tide.lantern):tide.wick>=0?
      (tide.wick?'月':'星')+'灯芯'+(s.carry>=0?' ＋ '+names[s.carry]+'花':''):s.carry>=0?'手捧 · '+names[s.carry]+'花':garden?'星露花园  /  '+names[s.shade]:s.letter>=0?'已盖戳 · '+cards[s.paper]:s.stars.length?'星灯 · '+s.stars.length+' / 7':'星际邮差  /  月港漫步';
    $('.silence').hidden=!band.run||band.edit>=0;$('.pocket').hidden=!$('.silence').hidden;
    $('.take').disabled=s.carry>=0||!hasFlowers;$('.clear').disabled=!hasFlowers;$('.undo').disabled=!undo.length;
    const walk=s.mode===3?'点地面漫步 · 拖动画面转镜 · 滚轮缩放':'漫步中 · 选择种花再划过泥土，或按 G 进入画笔';
    const help=keyboard?'方向键移光标 · 空格点种或按住划种 · 1–5 换色 · M 移植 · Esc 漫步':
      tool==='move'?(s.carry<0?'点一朵花抱起，再点空地移植。':'点空地移植，点另一朵花交换，或带去小屋插瓶。'):
      tool==='walk'?walk:'在彩旗下点种或划种 · 换色重画 · G 键画笔'+(s.mode===3?' · 圃外拖动转镜':'');
    const guide=context();$('.help').textContent=chart?'点地图上的地点，沿小路走过去 · 不是传送':flash||(garden?help:guide);
    for(const [key,value] of Object.entries({mode:s.mode,go:zone,color:s.shade,tool}))for(const b of all(`[data-${key}]`))b.setAttribute('aria-pressed',String(b.dataset[key]===String(value)));
    if(!$('.plots').hidden)for(const [i,b] of all('[data-bed]').entries()){
      const at=nearest(s,beds[i]),id=at<beds.length?s.flowers[at]:s.meadow[at-beds.length][2];
      b.style.setProperty('--tone',palette[id]||'#798fab');b.textContent=id===undefined?'·':'✿';
      b.setAttribute('aria-label',`花格 ${i+1} · ${names[id]||'空'}`);b.classList.toggle('current',i===selected);
    }
    space.hidden=s.mode!==3||chart;$('.zoom').hidden=s.mode!==3||chart||ocean.site>=0||band.edit>=0;
    dirty=true;
  }
  // 一次拖划只入栈一次，抬手时统一刷新工具栏和持久化。花点采用不可变替换。
  function edit(op,i){
    const before=brush?.wrote ? null : arrangement(s);
    if(!arrange(s,op,i))return false;
    if(op==='layout'||op==='reset'){if(op==='reset')hush(true);stopWalk();ocean.flight=null;boxes=obstacles(s,ocean.phase.closed);planner=false;preview=null;}
    if(before){undo.push(before);if(undo.length>32)undo.shift();}
    flash='';changed=dirty=true;
    if(brush){brush.wrote=true;if(brush.grid)update();}else{update();save();}
    return true;
  }
  function finish(){
    if(ocean.draft){ocean.draft=null;dirty=true;}
    const wrote=brush?.wrote;brush=null;drag=null;
    if(wrote){update();save();}
  }
  // “去哪里”只产生步行路线；“做什么”必须在物件旁重新确认。
  let path=[],pending=-1,boxes=obstacles(s),onLight=-1,planner=false,chosen=0,preview=null,albumAt=0;
  const road=()=>[s.z>3.7?Math.round(s.x/7)*7:area(s)*7,2];
  const here=()=>[contains(concert,s.x,s.z),stageAt(s),studioAt(s),onShoal(s),s.z>9.53&&s.z<13.55,s.z>=5.1,s.z>4.15,Math.abs(s.x)<3.6,shoreStop(s),area(s),square(s),inGarden(s),inside(s),...['counter','post','vase','mail',0,1,2,3].map(id=>nearby(s,id))].join(':');
  function stopWalk(){
    target=null;path=[];pending=-1;
    for(const b of all('[data-going]'))b.removeAttribute('data-going');
  }
  function rise(){if(s.rest!==-1){s.rest=-1;changed=true;queueSave();}}
  function walkTo(p,destination){
    closeStudio();chart=false;stopWalk();keyboard=false;flash='';showGrid(false);
    if(p){
      held.clear();rise();planner=false;preview=null;
      // 跨街导航走广场中轴，不替玩家改掉两侧画好的星图。
      const cross=(square(s)&&Math.abs(s.x)<.25&&Math.abs(p[0])>3)||
        (Math.abs(s.x)>3&&p[0]===0&&p[1]===stops.counter[1]);
      if(cross){
        const entry=route(s,[0,.87],boxes),exit=route({...s,x:0,z:.87},p,boxes);
        path=entry.length&&exit.length?entry.concat(exit):[];
      }else path=route(s,p,boxes);
      target=path.shift();
      if(!target)return say('这一侧走不到，试试空地或收回挡路的家具。');
      const b=destination===undefined?$('.road'):$('[data-go="'+destination+'"]');
      b.toggleAttribute('data-going',true);
    }
    update();
  }
  function navigate(id){
    if(id==='lights')return walkTo(lights.find((_,i)=>!s.stars.includes(i))||lights[0]);
    if(stops[id])return walkTo(stops[id]);
    if(!s.furn[id])return;
    const [x,z,w,d]=bounds(id,s.furn[id]);
    const goals=[[x,z+d/2+.49],[x+Math.sign(7-x)*(w/2+.46),z],[x,z-d/2-.43],[x-Math.sign(7-x)*(w/2+.39),z]];
    if(+id===2)goals.unshift([x+Math.sign(7-x)*(w/2+.58),z]);
    if(+id===1)goals.unshift([x+Math.sign(7-x)*(w/2+.43),z+.39]);
    const goal=goals.find(p=>openFloor(...p,boxes)&&route(s,p,boxes).length);
    if(goal)walkTo(goal);else walkTo([x,z]);
  }
  function rest(i){
    if(i!==-1&&(![0,1].includes(i)||!nearby(s,i)))return;
    held.clear();stopWalk();planner=false;preview=null;s.rest=i;changed=true;flash='';save();update();
  }
  function rearrange(i){
    if(!inside(s)||!furniture[i])return;
    if(s.furn[i]&&!nearby(s,i)){navigate(i);if(target)pending=i;return;}
    held.clear();stopWalk();rise();chosen=i;planner=true;
    preview=s.furn[i]?.slice()||null;flash='';update();
  }
  function decorate(op,arg){
    if(!edit(op,arg)){if(op==='layout')say('这里会挡住回路，请留出一条通道。');return;}
    const note={stamp:'盖好邮戳了。走到左边的红邮筒，亲手投进信口。',send:'明信片已寄出，在小屋门内右侧取信。',collect:'已收入本机相册。可以把它挂上墙。',show:arg===-1?'已从墙上取下。':'已经挂在窗边。',repost:'取回明信片，可重新投递或去柜台改图。',layout:'布置已保存。',vase:'花瓶里有 '+s.vase.length+' 枝花。'};
    if(op==='collect')albumAt=s.album.length-1;
    if(op==='repost')albumAt=Math.max(0,albumAt-1);
    if(op==='layout'){planner=false;preview=null;}
    say(note[op]||'');
  }
  function action(op,arg){
    if(stageAction(op))return;
    if(studioAction(op))return;
    if(op==='rise')rest(-1);
    if(s.rest!==-1)return;
    if(['pollen','bloom','relight','receive','weave','hang'].includes(op)){
      if(!edit(op,arg))return;
      const t=s.tide;
      if(op==='bloom')say(guests[t.visitor]+'闻香来了！带花去右边的潮汐码头。');
      if(op==='receive')say('收好'+(t.wick?'月':'星')+'灯芯。和花一起带去小屋露台。');
      if(op==='weave')say('扎好了！走到南边的金色挂杆旁，挑个位置。');
      if(op==='hang')say(t.hung[arg]===-1?'花灯被轻轻摘下了。':'灯亮了，顺着光走回小屋吧。');
      return;
    }

    if(op==='sit')rest(0);if(op==='sleep')rest(1);
    if(op==='plan'&&inside(s)){stopWalk();planner=true;chosen=-1;preview=null;flash='';update();}
    if(op==='cancel'){planner=false;preview=null;flash='';update();}
    if(op==='furn')rearrange(arg);
    if(op==='spin'&&preview){preview[2]=(preview[2]+1)%4;flash='';update();}
    if(op==='apply'&&planner&&preview)decorate('layout',[chosen,preview]);
    if(op==='pack'&&planner)decorate('layout',[chosen,null]);
    if(['ink','paper'].includes(op)&&nearby(s,'counter')&&s.letter<0){s[op]=(s[op]+1)%3;flash='';update();save();}
    if(op==='next'&&s.album.length){albumAt=(albumAt+1)%s.album.length;flash='';update();}
    if(['stamp','unseal','send','collect','show','repost','lights','vase'].includes(op))decorate(op,arg);
  }
  function interact(){
    const button=$('.context button.go:not(:disabled)');
    if(button)button.click();else if(!planner&&nearby(s,'vase'))decorate('vase');
  }
  function context(){
    const panel=$('.context');panel.replaceChildren();panel.hidden=!chart&&inGarden(s);
    const add=(tag,text,cls='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;panel.append(el);return el;};
    const button=(title,op,primary=false,arg,disabled=false)=>{
      const b=add('button',title,primary?'go':'');b.dataset.act=op;b.disabled=disabled;
      if(arg!==undefined)b.dataset.arg=arg;return b;
    };
    const go=(id,name)=>{const b=add('button',name,'way');b.dataset.walk=id;return b;};
    const card=(id,sealed)=>{
      const art=add('canvas','','print');art.width=160;art.height=96;art.setAttribute('aria-label',cards[Math.floor(id/3)]+' · '+seals[id%3]);
      postcard(art.getContext('2d'),id,sealed);
    };
    if(chart){
      button('水族馆','visitWest');button('画坊','visitEast');button('音乐台','journeyMusic');button('焰火架','journeySky');
      add('span',seaLabel(ocean.phase),'level');return '';
    }
    if(panel.hidden)return '';
    if(band.edit!==-1){
      const sky=band.edit===1,score=s.works.set||blankSet(),{cols,rows,high,first}=panelRect(width,height,band.cursor);
      if(sky){const spark=button(names[band.shade],'spark');spark.classList.add('petal');spark.style.setProperty('--petal',palette[band.shade]);}
      else button(voices[band.voice],'voice');
      if(cols===4&&rows===2)button('翻页 '+(1+first/4+high)+'/4','bank');
      else if(cols===4||rows===2)button(cols===4?(first?'前4拍':'后4拍'):(high?'上两行':'下两行'),'bank');
      button(bpm[score.tempo]+' BPM','tempo');button(band.loop?'循环':'单轮','loop');button(band.muted?'已静音':'有声','mute');
      button(band.run?'停止':sky?'合放':'试听','listen',true);button('清轨','silentBar');button('收起','packSet');
      return sky?'每列一拍，点格选花型，再点取消。合放会使用音乐台的曲子。':'每列一拍，切换音色叠奏。点亮音格，按试听才出声，F 启停。';
    }

    const desk=stageAt(s);
    if(desk!==-1){
      button(desk?'编排烟花':'编写音乐','desk',true);
      if(band.run&&!band.run.sky&&desk)button('合放','switchShow');
      return desk?'安排八拍花型和颜色。合放时可去别处看夜空。':'点击琴键或按 F 编写八拍。右侧烟花架可以跟着你的节拍亮起来。';
    }
    if(contains(concert,s.x,s.z)||contains(gangway,s.x,s.z))return '左侧是音乐台，右侧是烟花架，走到仪器旁操作。';
    const spot=studioAt(s);
    if(spot!==-1){
      if(ocean.site===-1){
        button(spot?'画一道星轨':'潜入水族馆','study',true);
        return spot?'点亮画板，画出一条能让兔兔飞过的星轨。':'玻璃下藏着鱼群，潜进去喂鱼、种水草、布置礁石。';
      }
      const active=(b,flag)=>{b.setAttribute('aria-pressed',String(flag));return b;};
      if(spot===0){
        active(button('投食','feed'),ocean.material===-2);
        active(button(['海草','礁石','珊瑚'][ocean.material]||'布景','reef'),ocean.material>=0);
        active(button('收起布景','net'),ocean.material===-1);
        button('上岸','shore',true);
        return ocean.material===-2?'在水中轻点或拖出一串鱼食，鱼会追食、绕礁。':'反复点布景键换种类，点水底放置。方向键移动光标，空格操作。';
      }
      const lineCount=s.works.lines.length;
      const dye=button(names[ocean.ink],'dye');dye.classList.add('petal');dye.style.setProperty('--petal',palette[ocean.ink]);
      button(['星沙','彗尾','双轨'][ocean.pen],'nib');button(ocean.flight?'停飞':'伴飞','fly',false,undefined,!lineCount);
      button(s.works.wall?'摘画':'挂小屋','frame',false,undefined,!lineCount);
      button('清纸','erase',false,undefined,!lineCount);button('收笔','shore',true);
      return '拖动画星轨 · '+lineCount+' / 12 笔 · 点颜色和笔触可切换 · 按住空格配合方向键也能画。';
    }
    if(s.z>9.53&&s.z<13.55)add('span',seaLabel(ocean.phase),'level');
    const t=s.tide,where=shoreStop(s);
    if(where==='nursery'){
      for(const [i,id] of t.pair.entries()){
        const b=button((i?'右 · ':'左 · ')+names[id],'pollen',false,i);
        b.style.setProperty('--petal',palette[id]);b.classList.add('petal');
      }
      button('育出'+names[hybrid(t.pair)]+'花','bloom',true,undefined,s.carry>=0);
      return s.carry!==-1?'带花走过右侧小桥，踏亮三颗航星。':'轻触左右花盆调花色，不同花香会引来不同访客。';
    }
    if(where==='workshop'){
      if(t.lantern>=0)return '带着'+lanternName(t.lantern)+'，去露台南边挑一根挂杆。';
      if(s.carry>=0&&t.wick>=0){
        button('扎一盏'+lanternName(s.carry+t.wick*5),'weave',true);
        return '把怀里的花和船长送的灯芯扎在一起。';
      }
      return t.wick<0?'到左边码头踏亮三颗星，向船长取一枚灯芯。':'带一朵花来吧。花圃和花溪的花都能做灯。';
    }
    if(where.startsWith('lamp')){
      const i=+where.at(-1),previous=t.hung[i];
      if(t.lantern>=0||previous>=0)button(t.lantern<0?'摘下花灯':previous<0?'挂上花灯':'交换花灯','hang',true,i,previous===t.lantern);
      return previous>=0?lanternName(previous)+' · 灯光一直延伸到小屋门前。':'这是挂花灯的铜杆。带着花和灯芯找露台上的工作台。';
    }
    if(s.z>=5.1&&Math.abs(s.x)<3.6){
      if(where==='ferry'&&t.signal.length===3&&t.wick<0)button('收下'+(sailType(t.signal)?'月':'星')+'灯芯','receive',true);
      if(t.signal.length&&s.z>=6.34&&Math.abs(s.x)<3)button('重新连星','relight',false);
      if(t.wick!==-1)return '已经带上灯芯了。沿右侧木桥到小屋露台扎花灯。';
      return t.signal.length<3?'踏过三颗不同的航星引船 · '+t.signal.length+' / 3　顺序不同，船帆也不同。':
        where==='ferry'?'兔船长带来一枚灯芯。':'船来了！走到码头最南边接船。';
    }
    if(s.z>4.15&&Math.abs(s.x)<3.6)return '沿栈桥走近蓝色航盘，踩亮三颗星。';
    if(s.z>4.15)return s.x<0?'走近花溪的双生花盆，试配一种花香。':'工作台在屋旁露台，花灯能照亮回程。';

    if(s.rest!==-1){
      button(s.rest?'起床':'起身','rise',true);add('span',s.rest?'海浪替你数星星。':'偷得一刻清闲。','verse');
      return '按 F 或移动起身 · 休息时也能原地切换视角';
    }
    if(planner&&inside(s)){
      if(chosen<0){
        furniture.forEach(([name],i)=>button((s.furn[i]?nearby(s,i)?'':'↗ ':'＋ ')+name,'furn',false,i));button('收起','cancel');
        return '选家具布置 · ↗ 先走近，＋ 从仓库取出。也可以直接点室内家具。';
      }
      const ok=preview&&canFit(s,chosen,preview);
      add('b',furniture[chosen][0]);button('↻ 转向','spin',false,undefined,!preview);button('放这里','apply',true,undefined,!ok);
      if(s.furn[chosen])button('收回','pack');button('取消','cancel');
      return preview&&!ok?'这里会挡住行走或碰到家具，换个位置或转向。':'点两侧空地预览，再转向或确认摆放 · 中间留作过道';
    }
    if(inside(s)){
      if(nearby(s,'mail')&&(s.post.length||s.album.length)){
        if(s.post.length)button('取信 · '+s.post.length,'collect',true,undefined,s.album.length>=9);
        if(s.album.length){
          albumAt=clamp(albumAt,0,s.album.length-1);const id=s.album[albumAt],shown=s.exhibit===albumAt;
          card(id,true);button('相册 '+(albumAt+1)+'/'+s.album.length,'next',false,undefined,s.album.length===1);
          button(shown?'从墙上取下':'挂上墙','show',!s.post.length,shown?-1:albumAt);
          if(s.letter<0)button('取回重寄','repost',false,albumAt);
        }
        for(const i of [0,1])if(nearby(s,i))button(i?'睡觉':'坐下',i?'sleep':'sit');
        button('布置','plan');
        return s.album.length===9?'相册已满，取回一张可腾出位置。':s.album.length?cards[Math.floor(s.album[albumAt]/3)]+' · '+letters[Math.floor(s.album[albumAt]/3)]:'小屋信箱 · 只在你的设备上寄送与收藏';
      }
      const atTable=nearby(s,'vase')&&(s.vase.length>0||s.carry>=0);
      for(const i of [0,1])if(nearby(s,i))button(i?'睡觉':'坐下',i?'sleep':'sit',!atTable);
      button('布置','plan');
      return atTable?'花瓶可放三枝，装满后交换最早的一枝。':'';
    }
    if(square(s)){
      if(nearby(s,'counter')){
        card(s.paper*3+s.ink,s.letter>=0);
        if(s.letter<0){
          button('图 · '+cards[s.paper],'paper');button('戳 · '+seals[s.ink],'ink');button('盖邮戳','stamp',true);
        }else{button('重选','unseal');go('post','去投筒');}
      }else if(nearby(s,'post')){
        if(s.letter>=0){card(s.letter,true);button('投进邮筒','send',true,undefined,s.post.length>=9);}
        else go('counter','选明信片');
        go('mail','回屋取信');
      }else go(s.letter<0?'counter':'post',s.letter<0?'邮局柜台':'投筒');
      if(s.stars.length)button('熄灯 '+s.stars.length+'/7','lights',false,-1);
      else go('lights','踩星灯');
      if(nearby(s,'post')&&s.post.length===9)return '信箱已满，先回屋取信。';
      if(nearby(s,'counter'))return s.letter<0?'点图案与邮戳切换 · '+letters[s.paper]:'带着盖好的明信片走到左侧红邮筒。';
      return '踏上星灯按顺序连线，再踩一次熄灭 · 点亮七颗试试';
    }
    return s.mode===3?'点地面走，拖动转镜 · 沿海边木桥去花溪和码头':'点地面或 WASD 走，靠近后按 F 互动 · 打开地图探访海上环路';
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
    const dx=x-s.x,dz=z-s.z;if(Math.hypot(dx,dz)<1e-9)return;
    const last=here();s.x=x;s.z=z;s.face=Math.atan2(dx,dz);
    if(here()!==last){flash='';keyboard=false;showGrid(false);if(!inGarden(s))tool='walk';update();}
    const lamp=square(s)?lights.findIndex(p=>distance(p,[x,z])<.36):-1;
    if(lamp!==-1&&lamp!==onLight){edit('lights',lamp);if(s.stars.length===lights.length)say('七星已连成！再走一遍，画出不同的星图。');}
    onLight=lamp;
    const beacon=z>7?beacons.findIndex(p=>distance(p,[x,z])<=.47):-1;
    if(beacon!==-1&&!s.tide.signal.includes(beacon)&&edit('signal',beacon)&&s.tide.signal.length===3){
      say('三颗航星亮了！去码头南边迎接'+(sailType(s.tide.signal)?'月帆':'星帆')+'。');
    }
    dirty=true;queueSave();
  }
  function rotate(delta){s.yaw=(s.yaw+delta)%tau;dirty=true;queueSave();}
  function zoom(delta){s.zoom=clamp(s.zoom+delta,.75,1.6);dirty=true;queueSave();}
  function choose(n){s.shade=n;tool='grow';flash='';update();save();}
  const more=$('.more'),manage=$('.manage');
  function manageMenu(open,refocus=false){
    more.setAttribute('aria-expanded',String(open));
    if(open)showGrid(false);
    if(refocus&&more.getClientRects().length)more.focus({preventScroll:true});
  }
  on(document,'pointerdown',e=>{if(!e.target.closest('.bw .actions'))manageMenu(false);});
  on(root,'focusin',e=>{if(!e.target.closest('.actions'))manageMenu(false);});
  on(window,'resize',()=>manageMenu(false));
  on(root,'click',e=>{
    const b=e.target.closest('button');if(!b||drag)return;const d=b.dataset;
    finish();
    if(b===more){manageMenu(more.getAttribute('aria-expanded')==='false');return;}
    manageMenu(false,manage.contains(b));
    if(b.matches('.atlas')){
      const next=!chart;held.clear();walkTo(null);tool='walk';chart=next;update();return;
    }
    if(chart){chart=false;update();}
    if(d.go!==undefined)walkTo(harbours[+d.go+1],+d.go);
    if(b.matches('.road')){held.clear();walkTo(target?null:road());}
    if(d.walk)navigate(d.walk);
    if(d.act)action(d.act,Number(d.arg));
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
    if(b.matches('.vase')&&!b.hidden)decorate('vase');
    if(b.matches('.undo')&&undo.length){
      const was=undo.at(-1),rebuild=obstacles(was,ocean.phase.closed);
      if(!openFloor(s.x,s.z,rebuild)||!route(s,road(),rebuild).length)return say('先走到中间过道，给原家具留出位置。');
      stopWalk();planner=false;preview=null;s.rest=-1;Object.assign(s,undo.pop());boxes=rebuild;ocean.flight=null;hush(true);
      changed=true;say('已撤销上一步布置。');save();
    }
    if(b.matches('.clear')&&confirm('清空花圃？保留手中花和花瓶，清空仍可撤销。'))edit('clear');
    if(b.matches('.reset')&&confirm('重置家园、花园、邮片、星灯、画作、水族馆、音乐和焰火？仍可撤销。')&&!edit('reset'))say('先走到中间过道，再重置家具。');
  });
  function hit(e){
    const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-bed]');
    return b&&root.contains(b)?+b.dataset.bed:-1;
  }
  on($('.plots'),'pointerdown',e=>{
    if(drag||e.button!==0)return;
    const i=hit(e);if(i<0)return;
    e.preventDefault();finish();$('.plots').setPointerCapture(e.pointerId);
    held.clear();stopWalk();keyboard=false;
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
    return {u,v,cam:seaCam()};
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
    if(band.edit>=0){drag={id:e.pointerId,pad:true,x:e.clientX,y:e.clientY};return;}
    if(ocean.site>=0){drag={id:e.pointerId,board:true};boardHit(e,true);return;}
    if(chart){drag={id:e.pointerId,x:e.clientX,y:e.clientY,chart:true};return;}
    const p=inGarden(s)&&tool!=='walk'?gardenHit(cam,u,v):null;
    held.clear();walkTo(null);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:s.yaw,aim:{cam,u,v}};
    if(p){
      const [a,b]=cam.project(...p,.1);brush={dx:a-u,dy:b-v};
      if(tool==='move')pick(p);else paint(p);
    }
  });
  function movePointer(e){
    if(!drag||drag.grid||drag.id!==e.pointerId)return;
    if(drag.pad)return;
    if(drag.board){boardHit(e,false);return;}
    if(brush){
      if(tool!=='grow')return;
      const {u,v,cam}=location(e),p=cam.ground(u+brush.dx,v+brush.dy,.1);
      paint(inSoil(p)?point(...p):null);return;
    }
    const dx=e.clientX-drag.x;if(Math.hypot(dx,e.clientY-drag.y)>5)drag.moved=true;
    if(drag.moved&&!drag.chart&&s.mode===3)rotate(drag.yaw+dx*.009-s.yaw);
  }
  on(canvas,'pointermove',movePointer);
  on(root,'pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(drag.pad){
      const tap=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<14;finish();
      if(tap&&band.edit!==-1){const {u,v}=location(e);stageTap(u,v);}return;
    }
    if(drag.board){if(ocean.site===1){boardHit(e,false);commitStroke();}finish();return;}
    movePointer(e);const tap=!drag.grid&&!drag.moved&&!brush,aim=drag.aim;finish();if(!tap)return;
    // 轻点命中按下时看见的地点。松手时镜头很可能已经移动；拖镜、绘画仍逐帧反投影。
    const {u,v,cam}=aim||location(e),p=cam.ground(u,v);
    if(chart){
      if(!chartCam)return;
      const entry=chartCam.stops.filter(a=>Math.abs(a.u-u)<=a.radius&&Math.abs(a.v-v)<=22)
        .sort((a,b)=>Math.hypot(a.u-u,a.v-v)-Math.hypot(b.u-u,b.v-v))[0];
      const goal=entry?.p||chartCam.ground(u,v);
      if(entry||openFloor(...goal,boxes))walkTo(goal);
      return;
    }
    if(s.rest!==-1){rest(-1);return;}
    if(planner&&chosen!==-1){
      const [x,z]=cam.ground(u,v,.15);
      preview=[Math.round(x*20)/20,Math.round(z*20)/20,preview?.[2]||0];flash='';update();return;
    }
    // 航星与可触摸实物都在世界里命中。落点由同一座相机反算，操作仍需到场。
    const hitPoint=(x,z,h,r)=>{
      const [a,d]=cam.project(x,z,h),[u2,v2]=cam.project(x+r,z,h);
      return Math.hypot(u-a,v-d)<=Math.max(16,Math.hypot(a-u2,d-v2));
    };
    if(s.z>=10.22){
      const desk=consoles.findIndex(([x,z])=>hitPoint(x,z,.65,.89));
      if(desk!==-1){if(stageAt(s)===desk)stageAction('desk');else walkTo(musicStops[desk]);return;}
    }
    if(s.z>8.65){
      const which=pools.findIndex(([x,z])=>Math.abs(p[0]-x)<2.48&&Math.abs(p[1]-z)<1.47);
      if(which!==-1){if(studioAt(s)===which)startStudio();else walkTo(shores[which]);return;}
    }
    if(s.z>3.25){
      const lamp=beacons.findIndex(([x,z])=>hitPoint(x,z,.14,.42));
      if(lamp>=0){walkTo(beacons[lamp]);return;}
      for(const [id,[x,z,w]] of Object.entries(scenery)){
        if(!calls[id]||!hitPoint(x,z,.8,w*.49))continue;
        if(id==='nursery'&&shoreStop(s)===id){action('pollen',cam.ground(u,v,.88)[0]>x?1:0);return;}
        if(id==='workshop'&&shoreStop(s)===id){interact();return;}
        walkTo(calls[id]);return;
      }
      for(const [i,[x,z]] of sockets.entries())if(hitPoint(x,z,.88,.42)){
        if(shoreStop(s)==='lamp'+i)action('hang',i);else walkTo([x,z-.74]);return;
      }
      if(s.tide.signal.length===3&&hitPoint(1.38,11.98,.88,1.24)){
        if(shoreStop(s)==='ferry')action('receive');else walkTo(calls.ferry);return;
      }
    }

    // 空地优先用地面反投影。物件的上半部分也可以作为步行目的地，不会远程操作。
    const items=[['post',1.04],['counter',.65],['vase',1.02],['mail',.72],[0,.53],[1,.43],[2,.38],[3,.91]];
    for(const [id,y] of items){
      if(!fixedObjects[id]&&(!s.furn[id]||!inside(s)))continue;
      const [x,z,w,d]=fixedObjects[id]||bounds(id,s.furn[id]);
      if(cam.zoomIn>.5&&Math.abs(x-cam.spot*7)>2.73)continue;
      if(x>4&&!inside(s)&&reveal(s)<.7)continue;
      const [a,b]=cam.ground(u,v,y);
      if(Math.abs(p[0]-x)<=w/2&&Math.abs(p[1]-z)<=d/2||Math.abs(a-x)<=w/2&&Math.abs(b-z)<Math.max(.43,d/2)){
        if(planner&&Number.isInteger(id))rearrange(id);
        else if(!nearby(s,id))navigate(id);
        else if(id==='vase')decorate('vase');
        else if(id==='post')decorate('send');
        else if(id==='mail')decorate('collect');
        else if(id==='counter'){if(s.letter<0)decorate('stamp');}
        else if(id>1)rearrange(id);else rest(id);
        return;
      }
    }
    // 近景内书柜、港外水面和花溪是布景，不把点击投射到已离开视口的另一栋建筑。
    if(cam.zoomIn>.5&&p[1]<.6&&Math.abs(p[0]-cam.spot*7)>2.76)return;
    walkTo(p);
  });
  for(const type of ['pointercancel','lostpointercapture'])on(root,type,e=>{if(drag?.id===e.pointerId)finish();});
  on(canvas,'wheel',e=>{if(s.mode===3){e.preventDefault();if(!drag&&ocean.site<0&&band.edit<0)zoom(-Math.sign(e.deltaY)*.1);}});
  on(window,'keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||drag)return;
    const k=e.key.toLowerCase(),garden=inGarden(s);
    if(stageKey(k,e)||studioKey(k,e))return;
    if(more.getAttribute('aria-expanded')==='true'){
      if(k==='escape'){e.preventDefault();manageMenu(false,true);return;}
      if(['a','w','s','d','arrowup','arrowdown','arrowleft','arrowright','g','m','f'].includes(k))manageMenu(false);
    }
    if(chart&&!['escape','a','w','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k))return;
    if(garden&&['g','m','1','2','3','4','5'].includes(k)){
      e.preventDefault();if(e.repeat)return;
      finish();held.clear();walkTo(null);keyboard=true;canvas.focus({preventScroll:true});
      if(k==='m'||k==='g'){tool=k==='m'?'move':'grow';update();}else choose(+k-1);
    }else if(k==='escape'){
      finish();held.clear();planner=false;preview=null;walkTo(null);tool='walk';update();
    }else if(k==='f'&&!e.repeat){
      e.preventDefault();interact();
    }else if(keyboard&&garden&&k.startsWith('arrow')){
      e.preventDefault();const dx=Number(k==='arrowright')-Number(k==='arrowleft'),dz=Number(k==='arrowdown')-Number(k==='arrowup');
      const a=s.mode===3?s.yaw:0,c=Math.cos(a),b=Math.sin(a);
      cursor=point(cursor[0]+.29*(dx*c+dz*b),cursor[1]+.29*(dz*c-dx*b));
      if(brush)paint(cursor);dirty=true;
    }else if(['a','w','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
      e.preventDefault();if(chart||keyboard||target||planner||s.rest!==-1){finish();rise();planner=false;preview=null;walkTo(null);}held.add(k);
    }else if(k===' '&&e.target.tagName!=='BUTTON'){
      e.preventDefault();if(e.repeat)return;
      if(!garden)interact();
      else if(garden&&tool!=='walk'){
        held.clear();walkTo(null);keyboard=true;update();
        if(tool==='move')pick(cursor);else{brush={};paint(cursor);}
      }
    }
  });
  on(window,'keyup',e=>{held.delete(e.key.toLowerCase());if(e.key===' '&&!drag){if(ocean.draft)commitStroke();finish();}});
  on(canvas,'blur',()=>{if(keyboard){finish();keyboard=false;update();}});
  on(window,'blur',()=>{held.clear();finish();walkTo(null);});
  const axis=(a,b)=>Number(held.has(a)||held.has(b));
  function resize(){
    const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight),ratio=Math.min(2,devicePixelRatio||1,1800/w);
    // 挂载时手动 resize 与观察器的首个通知通常同尺寸。不要重置三张画布或中断拖动。
    if(w===width&&h===height&&ratio===pixel)return;
    if(drag)finish();width=w;height=h;pixel=ratio;
    for(const c of [canvas,sky,space]){c.width=Math.round(width*pixel);c.height=Math.round(height*pixel);}
    ctx.setTransform(pixel,0,0,pixel,0,0);const bg=sky.getContext('2d',{alpha:false,willReadFrequently:true});bg.setTransform(pixel,0,0,pixel,0,0);night(bg,width,height);dirty=true;
    if(band.edit!==-1)update();
  }
  on(document,'visibilitychange',()=>{if(document.hidden&&(band.audio||band.run)){hush(true);update();}});
  on(window,'pagehide',()=>hush(true));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let walked=false;
  onLight=square(s)?lights.findIndex(p=>distance(p,[s.x,s.z])<.36):-1;
  // 先将不会变化的岛屿和建筑绘制到一张有限大小的离屏画布。
  // 只随 2D 首次使用/尺寸改变重建；花、瓶、前景遮挡和角色仍逐帧分层。
  let island=null,canopy=null,detail=null;
  function prepareDetail(spot){
    // 近景独立按目标分辨率重画。只保留正在看的那一块，不把整座岛盲目放大。
    const u=Math.min(162,Math.ceil(pixel*Math.min(width/6.28,height*.33)*1.13));
    const center=7*spot;
    if(!detail||detail.spot!==spot||detail.u!==u){
      const plate=document.createElement('canvas');plate.width=16*u;plate.height=13*u;
      const project=(x,z)=>[(8+x-center)*u,(8+.64*z)*u];
      drawGarden(plate.getContext('2d',{willReadFrequently:true}),{project,scale:u,local:spot},s,0,true);
      detail={spot:spot,u,plate};
    }
  }
  function drawFlat(cam,hop,upcoming=null){
    const k=Math.min(96,Math.ceil(1.74*pixel*camera({...s,x:0,z:2},width,height).scale));
    if(!island||island.width!==36*k){
      island=document.createElement('canvas');island.width=36*k;island.height=20*k;
      const project=(x,z)=>[(18+x)*k,(8+.64*z)*k];
      drawGarden(island.getContext('2d',{willReadFrequently:true}),{project,scale:k},s,0,true);
      // 瓦顶整层一次混合。逐片设置透明度会让重叠部位无法按同样的曲线退隐。
      canopy=document.createElement('canvas');canopy.width=6*k;canopy.height=7*k;
      drawGarden(canopy.getContext('2d',{willReadFrequently:true}),{project:()=>[3*k,6.4*k],scale:k},s,0,'roof');
    }
    const [x,z]=cam.project(0,0);
    const water=ctx.createLinearGradient(0,z+3.45*cam.scale,0,z+11.4*cam.scale);
    for(const [p,col] of [[0,'#296f98'],[.23,'#18869e'],[.53,'#136387'],[.79,'#234b78'],[1,'#222e5e']])water.addColorStop(p,col);
    const seaStart=z+cam.scale*3.45;
    ctx.fillStyle=water;ctx.fillRect(0,Math.max(-1,seaStart-.5),width,height+1);
    const mist=ctx.createLinearGradient(0,seaStart-cam.scale*1.93,0,seaStart);
    mist.addColorStop(0,'#89e0f200');mist.addColorStop(.74,'#38a6c2a8');mist.addColorStop(1,'#296f98');
    ctx.fillStyle=mist;ctx.fillRect(0,seaStart-1.94*cam.scale,width,1.94*cam.scale);
    // 带方向走近门洞时才烘焙下一块近景，避开双层缩放和透明混合同时开始的那一帧。
    // 不等图片、不拦反向输入。旧档在室内、直接跳视口和缩放仍由下方同步兜底。
    if(upcoming!==null)prepareDetail(upcoming);
    if(cam.zoomIn!==1)ctx.drawImage(island,x-18*cam.scale,z-8*cam.scale,36*cam.scale,20*cam.scale);
    if(cam.zoomIn){
      prepareDetail(cam.spot);
      const center=7*cam.spot;
      ctx.save();ctx.globalAlpha=cam.zoomIn;
      const [a,b]=cam.project(center,0);ctx.drawImage(detail.plate,a-8*cam.scale,b-8*cam.scale,16*cam.scale,13*cam.scale);ctx.restore();
    }
    drawGarden(ctx,cam,s,hop,false,canopy);
  }
  function overview(){
    const k=Math.min((width-18)/28.5,(height-57)/16.7),top=49+(height-49-16.7*k)/2;
    const project=(x,z,y=0)=>[width/2+x*k,top+(5.39+.64*z-y)*k];
    const map={scale:k,project,sail,ocean,ground:(x,y)=>[(x-width/2)/k,((y-top)/k-5.39)/.64],stops:[]};
    const g=ctx.createLinearGradient(0,0,0,height);g.addColorStop(0,'#27274e');g.addColorStop(1,'#136582');
    ctx.fillStyle=g;ctx.fillRect(0,0,width,height);drawFlat(map,0);
    const stops=[...harbours,calls.nursery,[0,9.61],calls.workshop,...shores,musicStops[0]];
    for(const [i,p] of stops.entries()){
      const [u,v]=project(i===8?0:p[0],i<3?-.39:i<6?10.55:15.42);
      const font=Math.max(11,Math.min(15,k*.79)),text=['花园','月港广场','海边小屋','花溪','潮汐码头','露台','水族馆','画坊','舞台'][i];
      ctx.font='bold '+font+'px system-ui';const w=ctx.measureText(text).width+18;
      map.stops.push({u,v,p,radius:Math.max(w/2,22)});
      ctx.fillStyle='#102540ef';ctx.strokeStyle=i<3?'#a6fff6':'#ffdf84';ctx.lineWidth=1.25;
      ctx.beginPath();ctx.roundRect(u-w/2,v-font*.91,w,font*1.82,10);ctx.fill();ctx.stroke();
      ctx.textAlign='center';ctx.fillStyle=i<3?'#fcfffa':'#ffe09a';ctx.fillText(text,u,v+font*.33);
    }
    const [x,y]=project(s.x,s.z);ctx.beginPath();ctx.arc(x,y,6,0,tau);ctx.fillStyle='#ff6571';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='white';ctx.stroke();
    ctx.textAlign='start';chartCam=map;
  }
  let lastWind=0,ship=s.tide.signal.length===3?1:0,sail=sailType(s.tide.signal);
  function frame(t){
    const elapsed=clamp((t-previous)/1000,0,.24),dt=Math.min(elapsed,.06);previous=t;
    tideStep(elapsed);studioStep(dt);stageStep(t);
    let dx=axis('d','arrowright')-axis('a','arrowleft'),dz=axis('s','arrowdown')-axis('w','arrowup');
    // 保留旧存档的轻微斜视角，但近正面时让 W/S 对齐门洞。
    if(s.mode===3&&Math.cos(s.yaw)<.9798){const c=Math.cos(s.yaw),b=Math.sin(s.yaw);[dx,dz]=[dx*c+dz*b,dz*c-dx*b];}
    if(target){dx=target[0]-s.x;dz=target[1]-s.z;}
    const len=Math.hypot(dx,dz),step=dt*5.6;
    if(target){
      const next=len<=step?target:[s.x+dx*step/len,s.z+dz*step/len];
      if(!openFloor(...next,boxes)){stopWalk();say('前面有障碍，换一个落脚点。');}
      else{
        place(...next);
        if(len<=step){
          target=path.shift();
          if(!target){
            if($('.walk [data-go][data-going]'))s.face=0;
            const id=pending;stopWalk();
            if(id!==-1&&nearby(s,id))rearrange(id);else update();
            save();
          }
        }
      }
    }else if(len)place(...slide(s,dx*step/len,dz*step/len,boxes));
    if(stepLens(lens,s,elapsed,reduced.matches))dirty=true;
    if(flash&&t>until){flash='';update();}
    const moving=!!len&&!reduced.matches;
    const hop=moving ? .105*Math.abs(Math.sin(t/118)):0;
    if(walked&&!moving)dirty=true;walked=moving;
    const arrived=s.tide.signal.length===3,wind=!reduced.matches&&!chart&&s.z>2.22;
    if(arrived)sail=sailType(s.tide.signal);
    const oldShip=ship;
    ship=reduced.matches?+arrived:clamp(ship+dt*(arrived?.91:-1.22),0,1);
    // 离岸末帧也要清除 3D 船体；收灯芯后仍沿用原帆色。
    if(oldShip>0&&!ship&&!chart)dirty=true;
    // 停步时 WebGL 场景保持合成层，花草和海面只重绘前方透明层。
    const overlayOnly=!dirty&&s.mode===3&&!arrived&&ship===0&&!(s.z>7&&s.x<3);
    if((wind||ocean.site===0&&ocean.school.food.length)&&t-lastWind>=(ocean.site===0?32:66)){dirty=true;lastWind=t;}
    if(dirty){
      const cam=seaCam();cam.time=reduced.matches?0:t*.001;cam.ship=smooth(ship);cam.sail=sail;
      ctx.clearRect(0,0,width,height);
      if(chart)overview();
      else{
        const upcoming=cam.spot===null?approach(s,dz,path.at(-1)||target):null;
        if(s.mode===3){if(!overlayOnly)gl.draw(cam,s,changed,hop,upcoming);}
        else drawFlat(cam,hop,upcoming);
        if(s.z>1.8)drift(ctx,cam,s);
        if(s.z>6.5)tideDetails(ctx,cam,s);
        marker(ctx,cam,s,path.at(-1)||target,planner,chosen,preview);
        if(band.edit>=0)consoleInk(ctx,width,height,band,s.works.set||blankSet());
        else festival(ctx,width,height,band,reduced.matches);
      }
      if(keyboard&&inGarden(s)){
        const [u,v]=cam.project(...cursor,.28);
        ctx.beginPath();ctx.arc(u,v,Math.max(12,cam.scale*.38),0,tau);
        ctx.strokeStyle='#21183c';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#fffdca';ctx.lineWidth=2;ctx.stroke();
      }
      dirty=changed=false;
    }
    if(!stopped)raf=requestAnimationFrame(frame);
  }
  // 合版页头可能在 main 之外；只测自身起点，不猜测也不改动共享导航。
  let layoutFrame=0;
  function fitStage(){
    layoutFrame=0;
    const top=Math.max(0,Math.ceil(root.getBoundingClientRect().top+window.scrollY)-3);
    if(root.style.getPropertyValue('--bw-head')!==top+'px')root.style.setProperty('--bw-head',top+'px');
  }
  const fitSoon=()=>{if(!layoutFrame)layoutFrame=requestAnimationFrame(fitStage);};
  const shell=new ResizeObserver(fitSoon);shell.observe(document.body);
  // 页头折叠和边距变化只移动根节点，未必改变 body 的内容尺寸。
  function fitNow(){
    // 外壳只改 margin 时，不能等一个被后台节流的绘制帧再补高度。
    if(layoutFrame)cancelAnimationFrame(layoutFrame);fitStage();
  }
  const shifts=new MutationObserver(fitNow);
  for(let el=root.parentElement;el;el=el.parentElement){
    shell.observe(el);
    shifts.observe(el,{attributes:true,attributeFilter:['class','style','hidden'],childList:true});
    for(const sibling of el.children)if(!sibling.contains(root))shell.observe(sibling);
  }
  // 旋转时竖持标题的高度不能残留到横屏的第一幅图。页头随后变化仍由 shell 回补。
  on(window,'resize',fitNow);on(document,'fullscreenchange',fitNow);fitStage();
  const watcher=new ResizeObserver(resize);watcher.observe(view);resize();mode(s.mode);
  if(protectedSave)save();else $('.save').textContent=restored?'已恢复本机家园':'此浏览器保存';
  raf=requestAnimationFrame(frame);
  return ()=>{stopped=true;hush(true);finish();events.abort();watcher.disconnect();shell.disconnect();shifts.disconnect();cancelAnimationFrame(layoutFrame);root.style.removeProperty('--bw-head');cancelAnimationFrame(raf);if(saveTimer)save();island=canopy=detail=null;gl?.close();};
}

// 星海只在尺寸变化时重绘，两版在同一片天空下。
function night(c,w,h){
  // 直接把天空底色烘到不透明画布，避免每帧把透明星点再混合到整幅 CSS 渐变上。
  const dusk=c.createLinearGradient(0,0,0,h);
  for(const [at,color] of [[0,'#22265e'],[.36,'#73569f'],[.58,'#f795a0'],[.8,'#345689'],[1,'#143d60']])dusk.addColorStop(at,color);
  c.fillStyle=dusk;c.fillRect(0,0,w,h);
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
const prints=new Map();
function drawGarden(c,cam,s,hop,background,canopy){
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
  if(background==='roof')return sprite(7,.02,()=>{
    for(const d of [-1,1]){
      const x=d*1.795;box(x-.913,-2.23,1.826,2.281,'#b25c66');box(x-.862,-2.22,1.724,2.05,fade(-2.2,2.2,'#ef9f8a','#ffdd9e'));
      windowPane(x,-1.17);box(x-.617,-.641,1.234,.26,'#bb665a');for(let j=0;j<5;j++)flower(j,x+(j-2)*.237,-.603,.461);
      box(d*.865-.082,-2.125,.164,2.157,'#ffe2ad');oval(d*.875,-1.788,.118,.184,'#fff2a3');
    }
    box(-.81,-2,.1,1.86,'#834963');box(.71,-2,.1,1.86,'#834963');
    box(1.31,-5.96,.52,1.4,'#9a5367');box(1.21,-6.06,.721,.223,'#ffd79e');
    box(-2.796,-5.48,5.592,3.381,'#ae4860',.24);
    for(let i=0;i<10;i++){
      const a=2.706+i*.018,y=-5.067+i*.33;
      poly([[-a,y-.38],[a,y-.38],[a+.13,y+.14],[-a-.13,y+.14]],'#a44462');
      box(-a-.105,y-.177,a*2+.21,.232,'#ed6d70',.123);
      for(let j=-a;j<a-.16;j+=.431)box(j,y-.26,.391,.211,i%2?'#ff9377':'#ffa377',.098);
    }
    oval(0,-2.67,.694,.68,'#6c415d');oval(0,-2.698,.598,.57,'#ffce76');star(0,-2.705,.429,'#ffffcc');
  });
  // 海湾底色在地面下方，岸线不盖住旧大道。星沫的分布只算一次。
  const close=cam.local!=null;
  if(close)sprite(cam.local*7,0,()=>{
    const site=cam.local;
    const water=(r)=>{
      box(-8,-8,16,13,fade(-6,10,'#263762','#1696ab'));
      for(let j=0;j<440;j++){
        const x=(j*79%461)/28.7-8,y=(j*113%467)/45-6;
        oval(x,y,.035+(j%6)*.039,.013+(j%3)*.009,j%6?'#a0ffff4d':'#c9ffffbf');
        if(!(j%19))star(x,y,.072,'#c1fff4');
      }
      for(const sign of [-1,1]){
        c.save();c.scale(sign,1);
        for(let j=0;j<24;j++){const y=-5+j*.28,x=r+Math.sin(j*.3)*.08;
          oval(x+.22,y,.35,.23,'#caffed99');oval(x+.14,y-.06,.29,.21,'#4c8799');oval(x+.1,y-.1,.24,.17,'#8dc7bf');}
        c.restore();
      }
    };
    if(site===1){
      box(-8,-8,16,13,fade(-6,10,'#553246','#bd685b'));
      for(let i=-16;i<13;i++){
        const y=i*.35;box(-8,y,16,.34,i%2?'#ae5d53':'#b86653');box(-8,y,16,.033,'#d48864');
        for(let j=-4;j<4;j++){const x=j*2.68+(i%3)*.9;box(x,y,.026,.34,'#814350');oval(x+.41,y+.14,.23,.014,'#c8795e');}
      }
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        box(2.68,-6,5.5,8,'#884753');box(2.73,-5.8,5.4,7.55,fade(-5,7,'#764556','#b26356'));
        for(let j=0;j<4;j++){
          const x=2.94+j*1.69;
          box(x,-3.8,1.46,3.61,'#5c344a',.08);
          if((side<0&&j===0)||j===2){
            for(let i=0;i<4;i++){
              const y=-2.62+i*.74;
              for(let k=0;k<7;k++){
                const h=.28+((i*7+k*3)%6)*.056;
                box(x+.09+k*.182,y-h,.168,h,['#528f88','#e39a5e','#9576a1','#cb515b'][(k+i)%4],.023);
                box(x+.104+k*.182,y-h+.063,.14,.032,'#ffda8e');
              }
              box(x-.04,y,1.54,.116,'#ed9d69',.026);box(x-.04,y+.09,1.54,.044,'#ae595a');
            }
          }else{
            box(x+.09,-3.69,1.28,2.68,fade(-3.6,2.61,'#553c80','#ffb27a'),.093);
            for(let i=0;i<15;i++)star(x+.14+(i*67%17)*.069,-3.55+i*.124,.041,'#ffe7ac');
            oval(x+.73,-2.67,.36,.36,'#ffeaa5');box(x+.68,-3.74,.1,2.81,'#80485e');box(x,-2.1,1.46,.082,'#a56360');
            box(x-.05,-1.02,1.56,.145,'#ffd193',.044);
            for(let k=0;k<4;k++)flower(k,x+.25+k*.31,-.97,.63);
          }
          box(x-.16,-4.3,.15,4.3,'#f7b275',.044);
        }
        box(2.74,-.25,5.5,.24,'#cd7b52');box(2.72,-.33,5.5,.084,'#ffd790');
        for(let k=0;k<9;k++)oval(3.1+k*.45,.24,.55,.42,'#84404b');
        c.restore();
      }
      box(-2.7,-6,5.4,4,'#c57c63');box(-2.7,0,5.4,4,'#9c514c');
    }else if(site===-1){
      water(2.56);box(-2.72,-7,5.44,12,'#58ab83',.29);
      for(const side of [-1,1]){
        for(let j=0;j<17;j++){
          const x=side*(4.47+.15*Math.sin(j*.68)),y=j*.35-4.75;
          oval(x+side*.93,y,1.67,.54,'#38817b');oval(x+side*.93,y-.09,1.62,.48,'#81cc94');
          if(j%3===0){oval(x-side*1.23,y,.22,.109,'#2f9275');oval(x-side*1.23,y-.05,.16,.069,'#a6ed86');flower(j%5,x-side*1.22,y-.06,.42);}
          for(let a=0;a<4;a++){const v=x+side*a*.37;oval(v,y,.35,.19,'#248365');flower((a+2*j)%5,v,y-.04,.59+(a*j%4)*.11);}
        }
        for(let k=0;k<6;k++)box(side*3.3-.115,-.72+k*.093,.23,.085,'#c78c61');
      }
      for(let j=0;j<31;j++){const x=(j-15)*.38,y=-3.26+.17*Math.cos(j);oval(x,y,.65,.41,'#368c77');flower(j%5,x,y,.88);}
    }else{
      water(2.68);box(-2.95,-4.1,5.9,7,'#2e6074',.1);
      for(const side of [-1,1]){
        for(let i=0;i<22;i++){
          const y=i*.218-4.22;box(side*3.02-.32,y,.64,.21,i%3?'#cd835e':'#efab6e',.029);
          if(!(i%4)){oval(side*3.28,y,.158,.126,'#75405a');oval(side*3.28,y-.1,.132,.082,'#ffe2a6');}
        }
      }
      // 小灯塔和侧泊帆船在码头外沿，与走动平面分离。
      oval(-4.28,-.58,.88,.41,'#28566f');oval(-4.27,-.7,.79,.34,'#90b4b5');
      for(let i=0;i<5;i++){const y=-.75-i*.41,w=.48-i*.045;box(-4.28-w,y-.42,2*w,.45,i%2?'#d65758':'#fff0bc',.062);}
      box(-4.73,-3.37,.9,.64,'#354262',.09);box(-4.63,-3.27,.7,.38,'#ffe997');oval(-4.28,-3.1,.77,.77,'#fff4ac39');
      poly([[-4.87,-3.37],[-4.27,-3.85],[-3.7,-3.37]],'#da6d62');box(-4.39,-1.24,.22,.48,'#684664',.06);
      for(const [x,y,r] of [[4.24,-.81,1],[-5.64,-2.13,.59],[5.51,-2.31,.76]]){
        c.save();c.translate(x,y);c.scale(r,r);oval(0,0,1.09,.44,'#1037718c');
        poly([[-.87,-.38],[.82,-.38],[.55,.06],[-.57,.06]],'#824a57');box(-.94,-.42,1.83,.12,'#ffc38a',.05);
        box(-.04,-2.2,.07,1.82,'#e49768');poly([[-.085,-2.08],[-.085,-.56],[-.87,-.9]],'#ffe7aa');
        poly([[.04,-1.89],[.68,-.66],[.04,-.52]],'#e46969');star(-.31,-1.17,.14,'#ffae64');c.restore();
      }
    }
  });
  if(background&&!close)sprite(0,0,()=>{
    for(let j=0;j<9;j++){
      c.beginPath();for(let x=-19;x<=19;x+=.15)c.lineTo(x,4+j*.8+.12*Math.sin(x*1.25+j*2.7)+.16*Math.cos(x*.66-j));
      c.lineWidth=.03+j%4*.02;c.strokeStyle=j%2?'#80ffe023':'#162b5a34';c.stroke();
    }
    for(let j=0;j<530;j++){
      const x=(j*131%557)/557*37-18.5,y=3.6+(j*j*23%701)/701*7.9;
      oval(x,y,.042+(j%8)*.034,.016+j%3*.008,j%5?'#98edf53b':'#aafbf29b');
      if(j%19===0)star(x+.05,y,.088,'#cbfff2');
    }
    for(let j=0;j<22;j++){
      const x=(j*37%29)*1.18-16,y=4.4+(j*31%23)*.26;
      oval(x,y,.42,.15,'#74fff433');oval(x,y-.04,.328,.129,'#233b67');oval(x-.033,y-.072,.22,.084,'#6083a6');
    }
  });

  if(background&&!close)sprite(0,0,()=>{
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
      if(piers.some(x=>Math.abs(x-i)<1.6))continue;
      const y=3.75-.008*i*i;box(i-.5,y,.96,.17,'#996d78');box(i-.5,y-.055,.96,.1,'#f2bb85');
      if(i%2===0){box(i-.09,y-.35,.18,.71,'#946179');box(i-.12,y-.39,.24,.12,'#ffdb98');}
    }
  });
  // 邮政信箱与门前的绣球花带，保留花圃的可编辑空间。
  const layers=[];let drawPlayer;
  function add(x,z,fn,size=1){
    // 近景推镜仍会遍历全岛。只剔除画面外的动态装饰，不处理静态图集、地图和玩家。
    // 以落脚点向上留两倍余量，覆盖树冠、帆与灯柱；与交互、排序无关。
    if(!background&&cam.w){
      const [a,b]=project(x,z),pad=3.3*k*size;
      if(a<-pad||a>cam.w+pad||b<-pad||b>cam.h+pad*2)return;
    }
    const dist=Math.abs(x-7*(cam.local??cam.spot??0)),outside=dist>2.73||z>1.7;
    if((close&&outside)||(!background&&cam.zoomIn===1&&outside))return;
    layers.push({z,draw:()=>{c.save();if(!background&&outside&&cam.zoomIn)c.globalAlpha*=1-cam.zoomIn;sprite(x,z,fn,size);c.restore();}});
  }
  if(background&&!close){
    // 三种材料：溪畔草甸、镶铜的靛青航盘、围着小屋的暖木露台。
    for(const [i,[a,b,d,e]] of islands.entries())sprite((a+b)/2,(d+e)/2,()=>{
      const w=(b-a)/2+.31,h=(e-d)*.32+.19,r=i===1?.66:.44;
      box(-w-.29,-h+.12,w*2+.58,h*2+.59,'#87fff035',r+.28);
      box(-w-.13,-h+.063,w*2+.26,h*2+.48,'#9cf4eb9c',r+.16);
      box(-w-.07,-h,w*2+.14,h*2+.48,'#183761',r);
      box(-w,-h,w*2,h*2+.33,['#37687a','#3b4874','#7b495d'][i],r);
      for(let j=-5;j<=5;j++)box(j*.548-.2,h-.23,.391,.51,['#549287','#546492','#a46261'][i],.068);
      box(-w,-h,w*2,h*2+.16,['#389e91','#d68863','#c47853'][i],r);
      box(-w,-h-.06,w*2,h*2,['#bce8a4','#ffdb93','#ffcd8d'][i],r);
      box(-w+.12,-h+.01,w*2-.24,h*2-.16,[fade(-h,h*2,'#68bc98','#9ddb97'),fade(-h,h*2,'#40638a','#25375e'),'#be7361'][i],r-.1);
      if(!i){
        for(let n=0;n<125;n++){
          const x=n*13%41*.141-2.83,y=(n*n*11%127)*.025-1.61;
          oval(x,y,.033+n%4*.016,.035,n%4?'#207c824c':'#fff691ba');
        }
        // 一条从花房流向海湾的窄花溪，岸边的睡莲会随风摆动。
        for(const [col,thick] of [['#d1f3b5',.772],['#3ab8b3',.647],['#298da6',.419]]){
          c.strokeStyle=col;c.lineWidth=thick;c.lineCap='round';c.beginPath();
          for(let n=0;n<31;n++)c.lineTo(n*.104-2.83,.71+Math.sin(n*.25)*.171+n*.017);
          c.stroke();
        }
        for(let n=0;n<=7;n++){
          const x=n*.415-2.842,y=.69+Math.sin(n)*.171+n*.067;
          oval(x,y,.126,.067,'#99d771');oval(x-.026,y-.061,.066,.044,'#ffe7dd');oval(x+.167,y+.068,.081,.014,'#cdfdf8');
        }
        for(let j=0;j<11;j++){
          const x=1.18+Math.sin(j*.71)*.42,y=-1.49+.252*j;
          oval(x,y,.304,.126,'#649878');oval(x,y-.05,.289,.124,j%2?'#ffe9b1':'#ffcf98');
        }
        for(let i=0;i<15;i++)flower(i%5,2.45+.28*Math.cos(i*7),-1.36+i*.187,.42+i%3*.086);
        for(let i=0;i<6;i++)flower((i+1)%5,-2.59+.14*Math.sin(i*4),.06+i*.17,.64);
      }else if(i===1){
        for(let j=0;j<3;j++){
          c.strokeStyle=['#6d9fb3','#3a86a6','#f4ca79'][j];c.lineWidth=j===2?.025:.05;
          c.beginPath();c.ellipse(0,-.02,2.55-.16*j,1.49-.095*j,0,0,tau);c.stroke();
        }
        for(let i=0;i<36;i++){
          const p=i*tau/36;star(2.367*Math.cos(p),1.379*Math.sin(p),i%3?.051:.092,i%3?'#80b6bf':'#f9dc8c');
        }
        for(let j=0;j<8;j++){
          const a=j*tau/8,u=Math.sin(a),v=Math.cos(a);
          poly([[-.19*v,.116*u],[1.3*u,.8*v],[.19*v,-.116*u],[0,0]],j%2?'#417498':'#5688a3');
          poly([[0,0],[1.3*u,.8*v],[.19*v,-.116*u]],'#193c73a3');
        }
        oval(0,0,.37,.234,'#f3be6d');oval(0,0,.303,.187,'#22436a');star(0,0,.198,'#ffecaa');
        box(-1.3,h-.26,2.6,.33,'#efbb7a');for(let i=0;i<5;i++)box(-1.2+i*.49,h-.22,.452,.24,'#9d5d5a');
      }else{
        for(let i=0;i<12;i++){
          const y=-1.57+i*.277;box(-2.971,y,5.942,.261,i%2?'#edac78':'#e39969',.05);
          for(const j of [-1,0,1])box(j*1.92-.87+i%2*.063,y+.044,1.42,.024,'#ffda9378');
          for(const j of [-1,1])oval(j*2.89,y+.13,.032,.026,'#90465e');
        }
        box(-1.97,-.29,3.84,.974,'#aa5852',.21);box(-1.94,-.33,3.76,.945,'#ffd594',.2);
        box(-1.87,-.28,3.62,.83,'#408d91',.18);box(-1.75,-.23,3.38,.73,'#266887',.15);
        for(let j=-5;j<=5;j++)star(j*.287-.06,.13,j%2?.097:.154,'#f4cea3');
      }
    });
    sprite(-1.89,12.13,()=>{
      for(let i=0;i<14;i++){
        box(-.73,i*.14-.98,1.46,.126,i%2?'#ad6253':'#c68257',.021);
        for(const d of [-1,1])oval(d*.589,i*.14-.92,.038,.032,'#ffd38c');
      }
    });
    sprite(0,15.405,()=>{
      box(-3.16,-1.69,6.32,3.54,'#243454',.33);box(-3.1,-1.61,6.2,3.19,'#ffa655',.28);
      box(-3.01,-1.54,6.02,3.035,'#40376c',.244);
      for(let i=0;i<17;i++){
        const x=i*.338-2.704;box(x-.147,-1.408,.291,2.73,i%2?'#554475':'#594c82',.058);
        if(!(i%2))star(x,1.21,.079,'#ffc56a');
      }
      for(const d of [-1,1]){
        const x=d*2.758;box(x-.07,-1.832,.142,2.811,'#c98563');
        for(let i=0;i<4;i++){box(x-.147,i*.772-1.95,.294,.338,'#ffd18c',.08);oval(x,i*.772-1.78,.102,.148,'#fff7b8');}
      }
    });
    add(-1.46,15.37,()=>{
      shadow(1.1);box(-.99,-.883,1.98,1.17,'#16203e',.193);box(-.935,-1,1.87,.919,'#337383',.161);
      box(-.813,-.919,1.626,.678,'#0f3351',.068);
      for(let j=0;j<8;j++){
        const x=-.742+j*.19;box(x,-.594,.169,.511,'#fff5dc',.027);
        if(![2,6,7].includes(j))box(x+.121,-.596,.107,.289,'#403e67');
        oval(x+.089,-.752,.058,.051,j%2?'#5ce8bb':'#ffb56e');
      }
      for(const i of [-1,1]){box(i*.835-.111,-1.416,.221,.471,'#483759');oval(i*.835,-1.51,.188,.19,'#ffbd67');oval(i*.835,-1.51,.131,.118,'#122549');}
      oval(-.1,-1.29,.169,.091,'#78ffe0',-.33);box(.01,-1.781,.063,.49,'#78ffe0');box(.01,-1.81,.314,.081,'#78ffe0');
    });
    add(1.46,15.37,()=>{
      shadow(1.1);box(-1,-.404,2,.714,'#783e66',.136);box(-.964,-.464,1.928,.42,'#e78f5b',.112);
      for(let j=0;j<3;j++){
        c.save();c.translate((j-1)*.534,-.315);c.rotate((j-1)*.21);
        box(-.068,-.367,.136,.623,'#917364');box(-.196,-1.061,.392,.829,'#fff1c2');
        for(let i=0;i<3;i++)box(-.196,-1.026+i*.259,.392,.135,palette[j]);
        poly([[-.279,-1],[0,-1.498],[.279,-1]],palette[j]);star(0,-.627,.144,'#fff9bc');c.restore();
      }
    });
    sprite(-8.5,9.66,()=>{
      for(let i=0;i<11;i++){
        const y=-.724+i*.131;
        box(-.68,y,1.36,.125,i%2?'#c4805d':'#db9566',.021);
        for(const d of [-1,1])oval(.585*d,y+.064,.028,.025,'#794357');
      }
    });
    for(const [a,b,d,e] of ramps)sprite((a+b)/2,(d+e)/2,()=>{
      const w=(b-a)/2+.18;
      for(let i=0;i<10;i++){
        const y=-.82+i*.16;box(-w,y,w*2,.15,i%2?'#dc8c66':'#edac76',.021);
        for(const sign of [-1,1])oval((w-.1)*sign,y+.08,.038,.021,'#7c5460');
      }
      for(const sign of [-1,1])for(const j of [-.49,.46]){box(w*sign-.079,j-.26,.16,.41,'#955358');oval(w*sign,j-.24,.104,.077,'#ffe3a3');}
    });
    for(const [site,[x,z]] of pools.entries())sprite(x,z,()=>{
      const tone=site?'#63508d':'#227f94',rim=site?'#ffa576':'#8affea';
      box(-3.51,-1.81,7.02,3.75,'#34355f',.5);box(-3.51,-1.86,7.02,3.58,rim,.44);
      box(-3.43,-1.8,6.86,3.43,tone,.41);
      for(let i=-7;i<=7;i++)for(const y of [-1.5,1.35]){
        box(i*.445-.204,y-.206,.416,.42,site?'#9e7197':'#439fa5',.067);
        if(i%2===0)star(i*.445,y,.101,rim);
      }
      for(const d of [-1,1])for(const sign of [-1,1]){
        const x=3.138*d,y=sign*1.07;
        oval(x,y,.3,.14,'#203956');box(x-.105,y-.57,.21,.581,'#70405b');
        oval(x,y-.51,.25,.307,rim);box(x-.248,y-.821,.496,.102,'#794e66');star(x,y-.54,.159,'#ffffc2');
      }
      box(-2.643,-1.238,5.286,2.16,'#153956',.238);box(-2.578,-1.22,5.156,2.055,rim,.192);
      box(-2.5,-1.18,5,1.94,fade(-1.17,1.92,site?'#231d51':'#118ba1',site?'#593a78':'#102d5a'),.144);
      for(let i=0;i<68;i++){
        const u=i*41%71/15-2.35,v=i*71%89/53-1.05;
        if(site&&!(i%8))star(u,v,.054,'#fff5c6');else oval(u,v,site?.014+i%4*.003:.058+i%4*.03,.012+i%4*.003,site?'#ffc6ff96':'#97ffed4d');
      }
      if(site){
        for(let i=0;i<5;i++){const y=-.65+.28*i;box(-3.2,y,.37,.19,'#302956');oval(-3.017,y,.149,.105,palette[i]);}
        box(2.91,-.84,.19,1,'#edaf6f');poly([[2.87,-.73],[3.005,-1.01],[3.14,-.73]],'#fff1bf');
      }else for(const d of [-1,1])for(let i=0;i<3;i++){
        const x=d*(2.85+.17*i);oval(x,.39,.086,.412,['#50dfbb','#95e07e','#ffa886'][i],d*(i-1)*.4);
      }
    });
    // 纵桥从原有路口伸出；横桥与左右两端做错缝搭接。
    for(const [i,[a,b,d,e]] of decks.slice(3).entries())sprite((a+b)/2,(d+e)/2,()=>{
      const vert=i<3,w=(b-a)/2+.155,h=(e-d)*.32+.14,n=vert?10:7;
      box(-w,-h,w*2,h*2+.17,'#623e5a');
      for(let j=0;j<n;j++){
        const x=vert?-w:-w+j*2*w/n,y=vert?-h+j*2*h/n:-h,l=vert?2*w:2*w/n-.023,m=vert?2*h/n-.023:2*h;
        box(x,y,l,m,j%3?'#e79e71':'#eeb87b',.03);box(x+.014,y+.006,l-.028,.034,'#ffdb98');
        for(const t of [-1,1])oval(vert?t*(w-.18):x+l*.5,vert?y+m*.54:t*(h-.11),.031,.026,'#8d5363');
      }
      for(const t of [-1,1])for(const j of [-1,1]){
        const x=(w-.07)*j,y=(h-.06)*t;box(x-.082,y-.286,.164,.48,'#814e5d');oval(x,y-.29,.114,.084,'#ffdf98');
      }
    });
    add(-2.24,6.99,()=>{
      shadow(.88);oval(0,-.08,.72,.24,'#ab6262');oval(0,-.2,.69,.225,'#ffce8c');
      for(let j=0;j<4;j++){
        const x=.516-j*.05,y=-.21-.436*j;poly([[-x,y],[x,y],[x-.049,y-.44],[-x+.049,y-.44]],j%2?'#ed6766':'#ffebbe');
        poly([[.51*x,y],[x,y],[x-.049,y-.44],[.51*x-.02,y-.44]],'#77355340');
      }
      box(-.171,-.771,.342,.612,'#693c5b',.14);oval(0,-1.301,.151,.163,'#d79256');oval(0,-1.304,.103,.115,'#253d73');
      box(-.628,-2.011,1.256,.174,'#253765');box(-.556,-2.103,1.112,.125,'#db8f6a');
      box(-.409,-2.669,.818,.62,'#474475');box(-.303,-2.619,.606,.502,'#ffcb67');oval(0,-2.357,.219,.271,'#fff6ae');
      poly([[-.61,-2.622],[0,-3.12],[.61,-2.622]],'#e45162');box(-.616,-2.667,1.232,.099,'#f68764');star(0,-3.149,.195,'#ffdb88');
      for(const d of [-1,1]){box(.161*d-.096,-3.47,.192,.509,'#ffd4a4',.09);box(.161*d-.04,-3.39,.08,.38,'#ee8b85',.04);}
    });
    for(const [x,z,hue] of [[-8.25,7.18,'#359987'],[8.31,7.24,'#d45866']])add(x,z,()=>{
      shadow(1.29);
      for(const d of [-1,1]){
        box(d*.962-.071,-2.11,.142,2.17,'#93566a');box(d*.962-.045,-2.096,.063,2.091,'#ffd099');
        box(d*.762-.118,-.579,.236,.668,'#a2504b');
        if(x>0){box(d*.7-.014,-1.84,.029,.446,'#ffdd82');oval(d*.7,-1.315,.141,.181,'#ffc867');star(d*.7,-1.31,.096,'#fff8c9');}
      }
      box(-1.09,-.59,2.18,.64,'#874757');for(let i=0;i<7;i++)box(i*.295-1.03,-.492,.269,.487,i%2?'#bb665d':'#c57858');
      box(-1.202,-.751,2.404,.241,'#995458');box(-1.18,-.771,2.36,.127,'#ffd29b');
      if(x<0){
        box(-1.098,-2.292,2.196,.568,'#478ba7');oval(0,-2.138,1.12,.686,fade(-2.9,1,'#b9fff3','#57b8be'));
        for(const a of [-.66,0,.66]){c.lineWidth=.045;c.strokeStyle='#faffda';c.beginPath();c.ellipse(0,-2.133,.09+Math.abs(a),.671,0,Math.PI,tau);c.stroke();}
        oval(-.33,-2.539,.185,.074,'#ffffffc4',-.39);
      }else{
        poly([[-1.1,-2.02],[0,-2.714],[1.1,-2.02]],'#8c484a');poly([[-.828,-2.091],[0,-2.57],[.828,-2.091]],'#ffb074');star(0,-2.289,.154,'#fff5b4');
        for(let i=0;i<3;i++){
          const x=-.46+i*.258;box(x,-1.023,.257,.237,palette[i]);box(x+.027,-1.08,.214,.077,'#ffe1b4');
        }
        box(.47,-1.08,.31,.341,'#478c9f');for(let j=0;j<3;j++)box(.5+.102*j,-1.223-j*.084,.056,.358+j*.084,'#ffda93');
      }
      for(let j=0;j<8;j++){
        const x=-1.184+j*.296,col=j%2?'#fff0b4':hue;box(x,-2.154,.303,.422,col,.079);
      }
      box(-.61,-.51,1.22,.44,hue,.108);if(x<0){for(const side of [-1,1])oval(.104*side,-.287,.157,.068,'#ddf6a4',-.61*side);}else star(0,-.293,.168,'#ffe899');
    });
  }

  if(!background&&cam.zoomIn!==1&&(cam.stops||s.z>1.3)){
    if(!cam.ocean?.phase.closed)for(const [a,b,d,e] of shallow)sprite((a+b)/2,(d+e)/2,()=>{
      const w=(b-a)/2,h=(e-d)*.32;box(-w,-h,w*2,h*2+.12,'#1c6474',.128);
      box(-w,-h-.08,w*2,h*2,'#f2c07c',.097);box(-w+.05,-h-.068,w*2-.1,h*2-.062,'#ffe4a7',.081);
      for(let j=0;j<5;j++)oval(w*Math.cos(4.1*j)*.68,h*Math.cos(1.49*j)*.57-.083,.059,.032,'#e5b16c');
    });
    for(const [id,x,z] of s.works.reef){
      const pt=toSea(0,x,z);sprite(...pt,()=>{
        shadow(.31);
        if(id===1){oval(0,-.298,.308,.196,'#14324c');oval(-.042,-.356,.251,.148,'#72abb4');oval(.107,-.396,.102,.071,'#a0d3c4');}
        else for(let j=-1;j<=1;j++){
          oval(.124*j,-.321,.084,.245,id?'#fe826c':'#3cd4b2',.63*j);
          oval(.091*j,-.357,.041,.196,id?'#ffb393':'#9fef99',.63*j);
        }
      });
    }
    if(cam.ocean)for(const [i,f] of cam.ocean.school.fish.entries())sprite(...toSea(0,f.x,f.z),()=>{
      c.translate(0,-.25);c.scale(f.dx<0?-1:1,1);c.rotate(.52*f.dz);
      const hue=['#ffc265','#ff8493','#a8dfff'][i%3];
      oval(-.012,.045,.23,.12,'#14426880');
      poly([[-.099,0],[-.32,-.122],[-.29,.114]],hue);oval(.018,0,.186,.102,hue);
      oval(.071,.03,.093,.049,'#fff0b8');oval(0,-.012,.023,.098,'#fff6d9',-.33);
      oval(.126,-.018,.032,.032,'#1c2347');oval(.135,-.027,.009,.009,'white');
    });
    traceArt(c,s.works.lines,(x,z)=>project(...toSea(1,x,z),.22),k/50);
  }
  if(!background){
    const t=s.tide;
    add(-8.25,7.2,()=>{
      for(const [i,col] of t.pair.entries()){
        const x=i?.48:-.48;flower(col,x,-.86,1.027);
        poly([[x-.218,-.975],[x+.218,-.975],[x+.145,-.729],[x-.145,-.729]],'#db7860');
        box(x-.248,-1.034,.496,.11,'#fff0b7');oval(x,-.861,.071,.074,palette[col]);
      }
    });
    sprite(0,0,()=>{
      const pts=t.signal.map(i=>[beacons[i][0],beacons[i][1]*.64-.084]);
      if(pts.length>1){
        c.beginPath();for(const p of pts)c.lineTo(...p);
        c.lineWidth=.133;c.strokeStyle='#ffa05466';c.stroke();c.lineWidth=.042;c.strokeStyle='#ffedaa';c.stroke();
      }
      beacons.forEach(([x,z],i)=>{
        const lit=t.signal.includes(i),y=.64*z-.084;
        oval(x,y+.072,.478,.298,'#162740');oval(x,y,.466,.287,lit?'#ffe288':'#85d9e4');
        oval(x,y,.394,.246,lit?'#f09a3b':'#2f6081');star(x,y-.022,.292,lit?'#fffde0':'#a6f1ff');
      });
    });
    for(const [i,[x,z]] of sockets.entries())add(x,z,()=>{
      const id=t.hung[i];shadow(.29);oval(0,0,.274,.12,'#87546a');box(-.083,-1.7,.166,1.72,'#773f57');
      box(-.043,-1.602,.05,1.54,'#eda05e');box(-.117,-1.72,.627,.115,'#ffd87d');oval(-.044,-1.76,.151,.127,'#ffbd63');
      box(.336,-1.7,.025,.36,'#813c52');
      if(id===-1){oval(.348,-1.316,.077,.077,'#ffe3a1');return;}
      oval(.347,-1.03,.58,.65,palette[id%5]+'63');oval(.347,-1.048,.353,.394,palette[id%5]);
      for(const j of [-1,1])oval(.347+j*.192,-1.048,.094,.301,'#ffefb65e');
      box(.156,-1.465,.382,.108,'#965148');box(.18,-.731,.336,.1,'#ffc76b');box(.308,-.636,.078,.257,'#fed175');
      if(id<5)star(.347,-1.04,.229,'#ffffd7');else{oval(.32,-1.029,.192,.209,'#fff9ce');oval(.405,-1.101,.149,.181,palette[id%5]);}
    });
    if(t.signal.length===3||cam.ship>0)add(1.42+(1-(cam.ship??1))*4.8,12.06+Math.sin(cam.time||0)*.065,()=>{
      const sail=cam.sail??sailType(t.signal),tone=sail?'#9e87ee':'#ef7961';
      oval(0,.1,1.58,.34,'#b4ffe56e');oval(0,.129,1.32,.265,'#143e6e');
      poly([[-1.38,-.49],[1.38,-.49],[.917,.048],[-.9,.048]],'#854552');
      box(-1.286,-.48,2.567,.164,'#ffcb80');for(let j=-2;j<=2;j++)oval(.353*j,-.151,.069,.075,'#ffe7a5');
      box(.017,-2.48,.074,2.14,'#ffc07d');poly([[.094,-2.419],[.778,-2.221],[.09,-2.048]],'#ffb260');
      poly([[-.039,-2.269],[-1.201,-.641],[-.04,-.644]],'#ffeac3');poly([[.133,-2.104],[1.18,-.65],[.13,-.65]],tone);
      if(sail){oval(.456,-1.141,.212,.23,'#ffefbe');oval(.527,-1.206,.175,.191,tone);}else star(.434,-1.16,.233,'#fff7bc');
      for(const d of [-1,1])oval(-.61+d*.13,-1.223,.079,.276,'#fff6df',d*.19);
      oval(-.61,-.845,.325,.313,'#fff8e4');for(const d of [-1,1])oval(-.61+d*.119,-.844,.031,.058,'#53344c');
      box(-.95,-1.125,.68,.097,'#456399');star(-.61,-1.122,.083,'#ffd36f');
    });
  }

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
  function postOffice(){
    shadow(2.8);box(-2.55,-.48,5.1,.81,'#875d73',.21);box(-2.48,-.64,4.96,.78,'#ffdda5',.2);
    box(-2.26,-2.6,4.52,2.46,fade(-2.5,2.5,'#75b7c7','#c4f3db'),.17);
    box(1.22,-3.37,.43,1.21,'#b3767a');box(1.15,-3.39,.58,.16,'#ffe2b8');
    for(const x of [-1.45,1.45])windowPane(x,-1.22);
    box(-.66,-1.81,1.32,1.72,'#705978',.22);box(-.56,-1.72,1.12,1.63,'#287d8f',.2);
    oval(.34,-.76,.07,.07,'#ffdf90');
    for(let i=0;i<4;i++){
      const a=1.64+i*.31,y=-3.24+i*.34;
      poly([[-a,y-.37],[a,y-.37],[a+.34,y+.16],[-a-.34,y+.16]],'#334984');
      box(-a-.28,y-.14,2*a+.56,.22,'#6285cf',.11);
      for(let j=-a;j<a;j+=.46)box(j,y-.24,.39,.21,'#89b2e0',.08);
    }
    oval(0,-2.68,.67,.67,'#464974');oval(0,-2.7,.57,.57,'#ffce79');
    {
      box(-.42,-3,.84,.59,'#b36b7a',.08);box(-.38,-2.96,.76,.51,'#fffbde');poly([[-.38,-2.96],[0,-2.61],[.38,-2.96]],'#f09383');
    }
    for(const i of [-1,1]){box(i*2.07-.07,-2.13,.14,2.14,'#ffefd2');oval(i*2.07,-1.97,.099,.1,'#ffc75f');}
  }
  function envelope(x,y,r){
    box(x-r,y-.65*r,2*r,r*1.3,'#ffedbf',r*.12);
    poly([[x-r,y-.62*r],[x,y+.21*r],[x+r,y-.62*r]],'#f68c7f');
    poly([[x-.92*r,y-.65*r],[x,y+.07*r],[x+.92*r,y-.65*r]],'#fffbe4');
  }
  if(background){
    if(!close||cam.local===0)sprite(0,-1.47,()=>{
      box(-2.91,-1.52,5.82,2.94,'#356975',.53);box(-2.86,-1.52,5.72,2.86,'#f9cd93',.47);
      box(-2.77,-1.48,5.54,2.75,fade(-1.48,2.76,'#466187','#648fa3'),.43);
      for(let j=0;j<6;j++)for(let i=0;i<10;i++)box(-2.62+i*.528,-1.23+j*.403,.501,.379,(i+j)%3?'#ffffff0c':'#122f4b17',.09);
      for(let i=0;i<34;i++)star((i*79%163)/31-2.56,i*53%71*.032-1.05,.032+i%3*.012,'#9bc2cf');
      for(const x of [-.56,.56])box(x-.018,-1,.036,2.36,'#fee39c50');
      for(let j=0;j<4;j++)star(0,.18+j*.31,.105-j*.013,'#ffefb6');
    });
    add(0,-4.62,postOffice,.89);
    add(0,-3.79,()=>{
      shadow(1.78);box(-1.48,-.63,2.96,.78,'#75435a',.1);box(-1.39,-.55,2.78,.61,'#b96163',.07);
      for(let i=-3;i<=3;i++)box(i*.36-.154,-.55,.31,.55,'#cf7268');
      for(const i of [-1,1]){
        box(i*1.36-.06,-1.86,.12,1.38,'#885668');box(i*1.36-.06,-1.82,.056,1.25,'#ffda99');
        oval(i*1.24,-1.51,.145,.19,'#ffda77');oval(i*1.24,-1.54,.093,.14,'#fff4ad');
        oval(.39+i*.168,-1.73,.104,.301,'#ac6853',i*.13);oval(.39+i*.168,-1.73,.052,.225,'#ffb487',i*.13);
      }
      oval(.39,-.86,.316,.28,'#366590');oval(.39,-1.21,.393,.34,'#ebac75');oval(.39,-1.16,.317,.221,'#ffe7bd');
      for(const i of [-1,1]){oval(.39+i*.155,-1.24,.035,.053,'#542d47');oval(.39+i*.239,-1.14,.054,.028,'#f19072');}
      oval(.39,-1.16,.036,.025,'#6a424a');oval(.39,-1.54,.32,.096,'#3e6991');star(.39,-1.54,.082,'#fff0a6');
      box(-1.57,-.84,3.14,.29,'#ffb571',.09);box(-1.57,-.86,3.14,.14,'#ffedb3');
      for(let i=0;i<4;i++)envelope(-.83+i*.035,-.9-.04*i,.31);
      oval(.94,-.9,.194,.064,'#c75d49');box(.89,-1.08,.1,.14,'#9e475a');oval(.94,-1.13,.119,.09,'#ff8465');
      box(-.69,-.51,1.38,.47,'#855474',.12);envelope(0,-.28,.28);for(const d of [-1,1])star(.47*d,-.28,.11,'#ffd978');
      for(let j=-4;j<=4;j++){
        const x=j*.363,col=j%2?'#fb776a':'#fff2c0';
        poly([[x-.157,-2.24],[x+.157,-2.24],[x+.19,-1.92],[x-.19,-1.92]],col);
        box(x-.181,-1.99,.362,.25,col,.11);
      }
    });
    add(-2.04,-2.39,()=>{
      shadow(.47);box(-.14,-.95,.28,1,'#864652');box(-.36,-.13,.72,.21,'#914353');box(-.42,-1.48,.84,.97,'#ad3457',.16);
      box(-.42,-1.55,.84,.85,fade(-1.55,.85,'#ff9572','#ef4657'),.18);box(-.31,-1.34,.61,.095,'#712f59');envelope(0,-.97,.212);
      box(.34,-1.77,.086,.65,'#663f64');box(.39,-1.77,.27,.22,'#ffcc69');
    });
    for(const [x,z] of [[-3.94,-.55],[3.68,-.52],[10.26,-.74],[-10.25,-1.41]])add(x,z,()=>{
      shadow(.76);oval(0,-.19,.78,.35,'#338677');
      for(let i=0;i<9;i++){
        const a=i*.16-.66,b=-.22-.21*Math.sin(i*.43);
        oval(a,b,.2,.2,i%2?'#63ce99':'#86de8b');if(i%2)flower(i%5,a,b+.08,.46);
      }
    });
    // 后墙和木板地面常驻，只有向海的那面墙、瓦顶会收起。
    add(7,-4.93,()=>{
      box(-2.81,-2.26,5.62,5.64,'#834d65',.16);box(-2.69,-2.12,5.38,2.29,fade(-2.1,2.25,'#ea947d','#ffdda3'));
      box(-2.64,-.34,5.28,.43,'#b86d66');box(-2.65,-.42,5.3,.14,'#ffbd89');
      for(const d of [-1,1]){
        const x=d*1.82;windowPane(x,-1.29);
        for(const i of [-1,1]){box(x+i*.49-.089,-1.97,.18,1.23,'#398c9b',.17);box(x+i*.5-.116,-1.15,.232,.12,'#ffcf79');}
        box(x-.64,-2.02,1.28,.12,'#a45a64');
        box(d*2.67-.14,-2.15,.28,5.5,'#b26a68',.11);box(d*2.67-.115,-2.14,.23,5.36,'#ffd39b',.11);
      }
      for(let i=0;i<11;i++){
        box(-2.55,i*.296,5.1,.289,i%2?'#e08d68':'#e89d72');
        box(-2.55,i*.296,5.1,.044,'#ffca89');for(let j=0;j<3;j++)box(-2.3+j*1.84+i%3*.46,.04+i*.296,.025,.232,'#a2595a80');
      }
      oval(0,1.85,1.77,.902,'#a65a63');oval(0,1.82,1.75,.88,'#ffdd89');oval(0,1.82,1.68,.826,'#398a96');oval(0,1.82,1.5,.724,'#6cb9ac');oval(0,1.82,1.41,.675,'#438e9d');
      for(let i=0;i<20;i++)star(1.61*Math.cos(i*tau/20),1.82+.78*Math.sin(i*tau/20),.059,'#ffde9e');
      star(0,1.82,.51,'#fbd49c');for(const i of [-1,1])star(i*.81,1.82,.152,'#fff7b0');
      box(-.99,3.09,1.98,.54,'#a35a61',.12);box(-.94,3.12,1.88,.4,'#ffe1aa',.12);
      for(const d of [-1,1])box(d*.7-.027,3.14,.054,.36,'#e99b71');
    });
  }else{
    sprite(0,0,()=>{
      if(cam.zoomIn&&cam.spot!==0)c.globalAlpha*=1-cam.zoomIn;
      const points=s.stars.map(i=>[lights[i][0],lights[i][1]*.64-.075]);
      if(points.length>1){
        c.beginPath();for(const p of points)c.lineTo(...p);if(points.length===lights.length)c.closePath();
        c.strokeStyle='#ffa13966';c.lineWidth=.132;c.stroke();c.strokeStyle='#ffe09d';c.lineWidth=.043;c.stroke();
      }
      lights.forEach(([x,z],i)=>{
        const lit=s.stars.includes(i),y=z*.64-.075;
        if(lit)oval(x,y,.47,.322,'#ffbf6233');oval(x,y+.032,.271,.181,'#243853');oval(x,y,.25,.16,lit?'#ffbd55':'#98cad5');
        oval(x,y,.209,.13,lit?'#ffdf81':'#446480');star(x,y-.038,.171,lit?'#fffcd8':'#abd9dc');
      });
    });
    add(7,-4.88,()=>{
      box(-.83,-2.04,1.66,1.24,'#965563',.088);box(-.766,-1.99,1.532,1.1,'#ffd592');box(-.69,-1.9,1.38,.92,'#584574');
      const id=s.album[s.exhibit];
      if(s.works.wall){traceArt(c,s.works.lines,(x,z)=>[-.636+x*.00531,-1.845+z*.00565],.0055,1/k);}
      else if(id!==undefined){
        if(!prints.has(id)){const art=document.createElement('canvas');art.width=160;art.height=96;postcard(art.getContext('2d'),id,true);prints.set(id,art);}
        c.drawImage(prints.get(id),-.666,-1.877,1.332,.87);
      }else{star(0,-1.43,.343,'#ffda7c');for(const d of [-1,1])star(d*.399,-1.42,.119,'#fedeb3');}
    });
    add(7,-4.03,()=>{
      shadow(.94);box(-.73,-.61,1.46,.73,'#8b5964');box(-.67,-.48,1.34,.47,'#bc745c');box(-.83,-.8,1.66,.29,'#dc8656');box(-.83,-.84,1.66,.18,'#ffe2a7');
      for(const x of [-.36,.36])oval(x,-.31,.053,.053,'#ffd383');
      c.translate(-.36,0);s.vase.forEach((id,i)=>flower(id,(i-(s.vase.length-1)/2)*.36,-1.19-(i%2)*.19,.94));
      oval(0,-1.01,.315,.312,fade(-1.33,.62,'#ddfff9','#66bada'));box(-.205,-1.39,.41,.27,'#8bd3de');box(-.244,-1.4,.488,.08,'#ffecb3');star(0,-1.04,.117,'#fff6cd');
    });
    add(8.93,-1.02,()=>{
      shadow(.52);box(-.39,-.86,.78,.91,'#804257',.12);box(-.36,-.81,.72,.69,'#c75158');box(-.45,-.96,.9,.19,'#ff8c6a');box(-.306,-.692,.61,.113,'#673c5d');envelope(0,-.358,.219);
      if(s.post.length){envelope(0,-1.13,.285);box(.326,-1.6,.068,1.01,'#8b4254');poly([[.39,-1.611],[.873,-1.439],[.39,-1.287]],'#ffdc61');}
    });
    s.furn.forEach((p,i)=>{if(!p)return;
      const [x,z,r]=p,[,w,d,col]=furniture[i];
      add(x,z,()=>{
        shadow((r%2?d:w)*.65);c.scale(1,.68);c.rotate(-r*Math.PI/2);
        if(i===0){
          box(-.81,-.63,1.62,1.18,'#29607b',.21);box(-.8,-.84,1.6,.91,col,.2);box(-.73,-.79,1.46,.36,'#9fe8cf',.17);
          for(const d of [-1,1]){box(d*.31-.296,-.34,.59,.735,'#79d4c2',.12);box(d*.682-.127,-.46,.254,.92,col,.12);box(d*.683-.127,-.47,.254,.763,'#bff5cd',.12);}
          box(-.571,-.4,.403,.49,'#ffba69',.084);star(-.37,-.153,.164,'#fff1b8');
        }else if(i===1){
          box(-.7,-1.39,1.4,2.33,'#894961',.12);box(-.66,-1.302,1.32,2.089,'#ffedc7',.21);box(-.529,-1.226,1.058,.49,'#ffb4b1',.17);
          box(-.673,-.632,1.346,1.408,col,.14);box(-.684,-.623,1.368,.266,'#c0a2eb',.11);star(0,.148,.314,'#ffda87');
          for(const a of [-1,1])star(a*.42,.36,.104,'#ffffce');
        }else if(i===2){
          oval(0,-.12,.5,.374,'#853d58');oval(0,-.26,.49,.394,col);oval(0,-.33,.47,.37,'#ffc17a');
          oval(-.18,-.34,.164,.194,'#fff1cf');oval(-.18,-.37,.112,.122,'#bb6151');envelope(.17,-.26,.154);
        }else{
          c.rotate(r*Math.PI/2);c.scale(.92,.81);box(-.04,-1.68,.08,1.74,'#76475e');oval(0,-1.77,.61,.78,'#ffdf8a44');
          poly([[-.21,-2.21],[.21,-2.21],[.382,-1.38],[-.382,-1.38]],'#ffcf67');oval(0,-1.38,.379,.113,'#fff5bc');star(0,-1.77,.191,'#fffdd3');
          oval(.27*Math.sin(r*Math.PI/2),-1.35+.055*Math.cos(r*Math.PI/2),.057,.074,'#c47758');
        }
      });
    });
  }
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
      for(let j=0;j<8;j++){
        const x=.065*Math.sin(j*2),y=.032+j*.31;
        box(x-.324,y,.648,.264,'#be7969',.119);box(x-.324,y-.041,.648,.239,j%2?'#f7cc97':'#ffdfa3',.118);
        if(j%2)star(x,y+.071,.089,'#fff3cb');
      }
      for(const dx of [-2.44,2.44])for(const dy of [-.08,2])star(dx,dy,.15,'#fff6bf');
    });
  }
  if(!background){
    for(const [x,z,id] of gardenFlowers(s))add(x,z,()=>{oval(.025,-.075,.23,.065,'#47133850');flower(id,0,-.10,.96);});
    for(const [x,z] of lamps)add(x,z,()=>{
      shadow(.35);box(-.07,-1.6,.14,1.66,'#375674');box(-.18,-.18,.36,.23,'#557790');box(-.23,-1.95,.46,.52,'#ffe595',.1);
      poly([[-.32,-1.89],[0,-2.23],[.32,-1.89]],'#455384');oval(0,-1.7,.5,.52,'#ffe59332');
    });
    const seat=s.furn[s.rest],diver=tideActor(s,cam);
    drawPlayer=()=>sprite(seat?seat[0]:diver?.x??s.x,seat?seat[1]+.06:diver?.z??s.z,()=>{
      if(diver)c.translate(0,-diver.y);
      const size=diver?.scale??(1-(cam.zoomIn||0)*.24);c.scale(size,size);
      if(!seat){shadow(.59);c.translate(0,-hop);}
      else if(s.rest===0){c.translate(0,-.08);c.scale(.87,.71);}
      else{c.translate(0,-.167);c.rotate(-seat[2]*Math.PI/2);c.translate(0,.55);c.scale(.72,.639);}
      const lean=seat?0:Math.sin(diver?.face??s.face)*.11;
      for(const d of [-1,1]){
        oval(d*.26,-.1,.2,.14,'#ffe5dc');oval(d*.27,-1.42,.15,.48,'#fff4e9',d*.16);oval(d*.27,-1.46,.075,.31,'#ffa4b1',d*.16);
      }
      oval(0,-.45,.46,.44,'#316aa1');box(-.36,-.35,.65,.19,'#f39a55');oval(0,-.93,.55,.49,fade(-1.4,1,'#fffefa','#ffe4da'));
      for(const d of [-1,1]){oval(d*.18+lean,-.98,s.rest===1?.078:.047,s.rest===1?.019:.077,'#302d4e');oval(d*.32+lean,-.83,.083,.043,'#ffafb5');}
      oval(lean,-.87,.046,.032,'#b46572');box(-.53,-1.37,1.06,.11,'#295a98');oval(0,-1.45,.45,.137,'#578bc9');star(0,-1.41,.109,'#ffdd77');
      box(-.55,-.7,1.1,.15,'#ef5c66',.08);box(-.46,-.68,.22,.38,'#f77565');
      if(s.rest===1){box(-.72,-.62,1.44,.75,'#9c89ce',.13);star(0,-.29,.221,'#ffdf91');}
      if(diver&&cam.ocean.site===0){
        c.strokeStyle='#95feff';c.lineWidth=.077;c.beginPath();c.arc(0,-.977,.83,0,tau);c.stroke();
        oval(-.41,-1.433,.18,.072,'#dfffff',-.4);oval(-.634,-.96,.054,.118,'#dfffffc7');
      }
      if(s.carry>=0)flower(s.carry,.46,-.2,.9);
    });
  }
  layers.sort((a,b)=>a.z-b.z).forEach(item=>item.draw());
  if(!background&&reveal(s)<1&&cam.zoomIn!==1){
    const [x,y]=project(7,.02);c.save();c.globalAlpha=(1-reveal(s))*(1-(cam.zoomIn||0));
    c.drawImage(canopy,x-3*k,y-6.4*k,6*k,7*k);c.restore();
  }
  drawPlayer?.();
}

// 只在海边给薄层动效按需重绘，不重新生成地形模型。与 WebGL 共用世界投影。
// 本次潜水和伴飞用局部角色姿态，不改变脚下的岸边落点。
function panelRect(w,h,cursor=[0,0]){
  // 横屏矮画布分高低两组，竖屏分前后四拍；不能把音格缩到只能用鼠标编辑。
  const rows=h<231?2:4,cols=w<457?4:8,labels=w<457?48:58;
  const col=Math.min(84,(w-labels-28)/cols),row=Math.min(56,(h-56)/rows);
  const left=(w-col*cols+labels)/2,top=53+(h-55-row*rows)*.5;
  return {left,top,col,row,rows,cols,first:Math.floor(cursor[0]/cols)*cols,high:Math.floor(cursor[1]/rows)*rows,labels};
}
function nextBank(w,h,cursor){
  const {cols,rows,first,high}=panelRect(w,h,cursor);
  return [(first+cols)%8,first+cols<8?high:(high+rows)%4];
}
function consoleInk(c,w,h,band,score){
  const sky=band.edit===1,layout=panelRect(w,h,band.cursor);
  const {left,top,row,col,first,high,cols,rows,labels}=layout;
  const cw=cols*col,ch=rows*row,noteColor=['#6de7e1','#ffbe79','#d5a8ff'];
  const box=(x,y,a,b,r,color)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,a,b,r);c.fill();};
  const text=(t,x,y,size,color)=>{c.font=`600 ${size}px system-ui`;c.fillStyle=color;c.fillText(t,x,y);};
  c.save();c.textBaseline='middle';c.textAlign='center';
  const shade=c.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#060d24b5');shade.addColorStop(1,'#0c102dd9');
  c.fillStyle=shade;c.fillRect(0,0,w,h);
  box(left-labels-8,top-4,cw+labels+16,ch+6,12,'#0a162de8');
  const font=Math.min(16,row*.32);
  for(let v=0;v<rows;v++){
    const r=high+v,y=top+row*v,name=sky?shapes[r]:[['高铃','亮铃','轻铃','低铃'],['上弦','中弦','下弦','低弦'],['短沙','木击','边鼓','低鼓']][band.voice][r];
    text(name,left-labels/2,y+row/2,font,sky?palette[band.shade]:noteColor[band.voice]);
    for(let k=0;k<cols;k++){
      const beat=first+k,x=left+k*col,id=score.bursts[beat],bits=score.notes[beat];
      const on=sky?id&&Math.floor((id-1)/5)===r:bits&(1<<(4*band.voice+r));
      const selected=band.keyboard&&beat===band.cursor[0]&&r===band.cursor[1],playing=beat===band.beat;
      const color=sky?palette[(id-1)%5]:noteColor[band.voice];
      box(x+1.5,y+1.5,col-3,row-3,8,selected?'#fff7d9':playing?'#ffda8e':on?color:beat%4?'#22334e':'#304464');
      box(x+4,y+4,col-8,row-8,6,on?color:playing?'#5a4f59':'#132440');
      const u=x+col/2,v=y+row/2;
      if(on){
        c.fillStyle='#15243f';
        if(sky&&r===3){
          c.save();c.translate(u,v);c.scale(font/16,font/16);
          c.beginPath();c.ellipse(0,3.3,9,7,0,0,tau);c.fill();
          for(const side of [-1,1]){
            c.beginPath();c.ellipse(3.7*side,-5,2.9,7,side*.2,0,tau);c.fill();
          }
          for(const side of [-1,1])box(side*3-1,2,2,3,1,color);c.restore();
        }else if(sky)text(['✦','◎','彡'][r],u,v,font*1.23,'#212440');
        else for(let j=-2;j<=2;j++){const dy=(1+Math.cos((j+r)*1.82)*.52)*row*.14;box(u+j*5-1.42,v-dy,2.84,dy*2,1.42,'#142a43');}
      }else text(beat+1,u,v,font*.86,playing?'#ffe1a8':'#8ca8c8');
      for(let j=0;j<3;j++)if((sky||j!==band.voice)&&(bits&(1<<(j*4+r))))box(u+6*(j-1)-2,y+row-9,4,4,2,noteColor[j]);
      if(sky&&on)box(x+9,y+8,4,4,2,'#fffbce');
    }
  }
  c.restore();
}
// 每个粒子由拍号、生命进度直接求出。颜色来自手选，峰值受限，不叠白、不闪屏。
function festival(c,w,h,band,reduced){
  if((!band.run?.sky&&!band.display.length)||band.edit!==-1)return;
  c.save();
  // 只在演出期间保留一层恒定的暮色，不能为了每次爆开都闪暗整屏。
  const sky=c.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,'#090f38f2');sky.addColorStop(.29,'#101643de');sky.addColorStop(.48,'#1c1b50a8');sky.addColorStop(.78,'#15294a00');
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  const dot=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill();};
  for(let i=0;i<55;i++)dot(w*(i*47%59)/59,h*(i*89%67)*.0074,.6+(i%3)*.21,'#b9ddf084');
  for(const p of band.display){
    const t=clamp((band.now-p.at)/1.36,0,1),shape=Math.floor((p.id-1)/5),color=palette[(p.id-1)%5];
    const cx=w*[.345,.655,.254,.625,.286,.679,.38,.59][p.i],cy=h*(.32+(p.i%3)*.06),r=Math.min(w*.124,h*.259,102);
    c.globalAlpha=(1-smooth((t-.48)/.52))*(reduced?.63:1);
    const grow=reduced?1:1-Math.pow(1-t,6),count=shape===3?52:36;
    const glow=c.createRadialGradient(cx,cy,0,cx,cy,r*1.3);
    glow.addColorStop(0,color+'40');glow.addColorStop(1,color+'00');dot(cx,cy,r*1.3,glow);
    if(!reduced&&t<.48)for(let j=0;j<10;j++)dot(cx+Math.sin(j)*3,cy+r*(1.05+j*.17),1.7-.12*j,color+'88');
    for(let i=0;i<count;i++){
      const a=tau*i/count,arm=shape===0?.68+.31*Math.cos(5*a):shape===1?.89:1;
      let x=arm*Math.sin(a),y=arm*Math.cos(a);
      if(shape===2){x=.75*Math.sin(a)*(.4+i/count);y=Math.cos(a)*.49-x*.41+t*t*.71;}
      if(shape===3){
        if(i<28){x=.665*Math.sin(tau*i/28);y=.56*Math.cos(tau*i/28)+.28;}
        else{const side=i<40?-1:1,q=tau*(i-28)/12;x=side*.26+.156*Math.sin(q);y=-.55+.447*Math.cos(q);}
      }
      const u=cx+x*grow*r,v=cy+y*grow*r+(reduced?0:t*t*r*.41);
      if(!reduced&&shape!==3){c.beginPath();c.moveTo(u,v);c.lineTo(u-x*r*.245*(1-t),v-y*r*.245*(1-t));c.lineWidth=1.67;c.strokeStyle=color;c.stroke();}
      dot(u,v,Math.max(2.73,r*.069),'#10244a9c');dot(u,v,Math.max(2,r*.051),color);if(i%3===0||shape===3)dot(u,v,Math.max(1,r*.022),'#fff9d7');
      if(i%4===0&&shape!==3)dot(cx+x*grow*r*.45,cy+y*grow*r*.45,1.74,'#ffefc7');
    }
    if(shape===3)for(const d of [-1,1])dot(cx+d*grow*r*.22,cy+.22*grow*r+(reduced?0:t*t*r*.41),Math.max(2,r*.062),'#fff5d4');
  }
  c.restore();
}
function tideActor(s,cam){
  const a=cam.ocean;
  if(!a||a.site<0||!cam.detail)return null;
  const at=a.site===0?{x:a.school.diver[0],z:a.school.diver[1],face:0}:a.flight?fly(a.flight.path,a.flight.dist):null;
  if(!at)return null;
  const [x,z]=toSea(a.site,at.x,at.z),v=cam.detail;
  return {x:s.x+(x-s.x)*v,z:s.z+(z-s.z)*v,scale:1-v*.65,face:at.face,y:.16+v*.26};
}
// 画板、相框及在写的一笔共用同一渲染器。坐标转换留给当下的相机。
function traceArt(c,lines,project,k,pixel=1){
  c.save();c.lineJoin=c.lineCap='round';
  const disc=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill();};
  for(const a of lines){
    const col=palette[a[0]],tool=a[1];if(a.length<4)continue;
    const points=[];
    for(let j=2;j<a.length;j+=2)points.push(project(a[j],a[j+1]));
    if(!points.flat().every(Number.isFinite))continue;
    for(const shift of tool===2?[-1,1]:[0]){
      c.beginPath();for(const [x,y] of points)c.lineTo(x,y+shift*k*2.5);
      c.lineWidth=Math.max(.9*pixel,k*(tool===1?6:2));c.strokeStyle=col;c.stroke();
      if(tool===1){c.strokeStyle='#fff6c4';c.lineWidth=Math.max(.5*pixel,1.25*k);c.stroke();}
    }
    for(let i=0;i<points.length;i++){
      if(tool!==0&&i&&i!==points.length-1)continue;
      const [x,y]=points[i],r=i%3===0?3.8:2;
      disc(x,y,Math.max(.8*pixel,k*r),col);disc(x,y,Math.max(.5*pixel,k*r*.58),'#fff9de');
      if(!tool&&i%3===0){c.fillStyle='#fff6c3';c.fillRect(x-.54*k,y-6*k,1.11*k,12*k);c.fillRect(x-5*k,y-.63*k,10*k,1.24*k);}
    }
  }
  c.restore();
}
function tideDetails(c,cam,s){
  const o=cam.ocean;if(!o||cam.zoomIn===1)return;
  const k=cam.scale,t=cam.time||0,world=site=>(x,z)=>cam.project(...toSea(site,x,z),site?.22:.25);
  function oval(x,y,rx,ry,col,a=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau);c.fill();}
  function icon(x,z,y,fn){
    if(s.mode===3&&(x-cam.cx)*cam.sn+(z-cam.cz)*cam.cs>(cam.dist-y*cam.sp-.7)/cam.cp)return;
    const [u,v]=cam.project(x,z,y);
    if(u< -k||v< -k||u>cam.w+k||v>cam.h+k)return;
    const [a,b]=cam.project(x+.1*cam.cs,z-.1*cam.sn,y),r=Math.min(2*k,Math.hypot(a-u,b-v)*10);
    c.save();c.translate(u,v);c.scale(r,r);fn();c.restore();
  }
  if(o.site===0&&cam.detail>.96){
    const pt=world(0);
    c.save();c.beginPath();for(const [x,z] of [[0,0],[240,0],[240,140],[0,140]])c.lineTo(...pt(x,z));c.closePath();c.clip();
    const shine=c.createLinearGradient(0,0,0,cam.h);shine.addColorStop(0,'#6fffe76e');shine.addColorStop(.6,'#68e7ee09');shine.addColorStop(1,'#11205e29');
    c.fillStyle=shine;c.fillRect(0,0,cam.w,cam.h);
    for(let i=0;i<6;i++){
      const u=i*59-27+6*Math.sin(t*.59+i);c.beginPath();
      for(const p of [[u,0],[u+17,0],[u-18,140],[u-54,140]])c.lineTo(...pt(...p));
      c.fillStyle='#aefff715';c.fill();
    }
    for(let j=0;j<3;j++)for(let i=0;i<13;i++){
      const x=i*19+(j*3),z=4+j*6+2*Math.cos(t*.91+i*3+j);c.beginPath();
      c.moveTo(...pt(x,z));c.quadraticCurveTo(...pt(x+6,z+2.3),...pt(x+13,z));c.strokeStyle='#c9fff44a';c.lineWidth=.91;c.stroke();
    }
    c.restore();
    if(s.mode===3){const a=tideActor(s,cam);icon(a.x,a.z,a.y+.35,()=>{
      c.strokeStyle='#c5fcff';c.lineWidth=.024;c.beginPath();c.arc(0,0,.285,0,tau);c.stroke();oval(-.163,-.18,.057,.024,'#ecffff',-.58);
    });}
  }
  for(const a of o.school.food){icon(...toSea(0,a.x,a.z),.31,()=>{
    oval(0,.03,.092,.068,'#40275c');oval(0,0,.081,.066,'#ffbd5c');oval(-.024,-.022,.034,.023,'#fff3a1');
  });}
  for(let i=0;i<12;i++)icon(-9.57+(i*3.39)%4.28,poolZ+1.04-(t*.36+i*1.91)%2.21,.24,()=>{
    c.strokeStyle='#9af7f789';c.lineWidth=.011;c.beginPath();c.arc(0,0,.026+(i%4)*.013,0,tau);c.stroke();
  });
  for(const f of o.school.fish)if(f.glow>0)icon(...toSea(0,f.x,f.z),.36,()=>{
    c.strokeStyle='#fff2a5';c.lineWidth=.019;c.globalAlpha=f.glow;c.beginPath();c.arc(0,0,.39-f.glow*.26,0,tau);c.stroke();
  });
  if(o.draft)traceArt(c,[o.draft],world(1),k/50);
  if(o.flight){
    const f=fly(o.flight.path,o.flight.dist);
    for(let i=1;i<13;i++){
      const a=fly(o.flight.path,o.flight.dist-2.5*i);if(a.lift)continue;
      const [x,y]=world(1)(a.x,a.z);oval(x,y,.078*k*(1-i/14),.05*k,palette[f.color]);
    }
  }
  if(o.site!==-1&&o.cursor){
    const [x,y]=world(o.site)(...o.aim);c.beginPath();c.arc(x,y,9,0,tau);c.strokeStyle='#1a254b';c.lineWidth=4;c.stroke();c.strokeStyle='#ffe795';c.lineWidth=2;c.stroke();
  }
  if(o.phase.closed)for(const d of [-1,1])for(let j=0;j<6;j++){
    icon(3.53*d,10.62+j*.48,-.23,()=>{
      oval(.14*Math.sin(j+t*1.7),0,.285,.044,'#89e3ed');oval(.27*Math.cos(j+t*1.7),.096,.137,.029,'#bdeef4');
    });
  }
}
// 浪点的位置和避让栈桥的范围不随潮位或镜头变；只更新振幅和视口投影。
const waveSites=[];
for(let i=0;i<62;i++){
  const x=i*91%67*.419-13.8,z=6.2+(i*37%71)*.108;
  if(onDeck(x,z)||onDeck(x-.53,z-.39)||onDeck(x+.53,z+.35)||onDeck(x,z+.47))continue;
  waveSites.push([i,x,z]);
}
function drift(c,cam,s){
  const t=cam.time,{w,h}=cam,b=s.tide;
  function at(x,z,y,fn){
    const [u,v]=cam.project(x,z,y),[a,d]=cam.project(x+.15*cam.cs,z-.15*cam.sn,y);
    const k=s.mode===2?cam.scale:Math.hypot(a-u,d-v)/.15;
    if((s.mode===3&&(x-cam.cx)*cam.sn+(z-cam.cz)*cam.cs>cam.dist/cam.cp)||k>cam.scale*3||u< -k||u>w+k||v< -k||v>h+k)return;
    c.save();c.translate(u,v);c.scale(k,k);fn();c.restore();
  }
  function disc(x,y,a,r,col,angle=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,r,angle,0,tau);c.fill();}
  function aura(r,col){const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col+'a9');g.addColorStop(1,col+'00');disc(0,0,r,r,g);}
  for(const [i,x,z] of waveSites){
    at(x,z,-.29,()=>{const l=.13+.08*Math.sin(t*1.49+i);disc(Math.sin(t+i)*.1,0,l,.021,'#b7ffedc9');disc(l,.081,l*.51,.016,'#a6ecffb0');});
  }
  for(let i=0;i<13;i++){
    const x=i<7?-9.79:-4.78,z=6.58+i%7*.576;
    at(x,z,.15,()=>{
      const a=Math.sin(t*1.96+i)*.24;for(let j=-1;j<=1;j++)disc(.115*j,-.136,.052,.197,j?'#348c74':'#b8e966',j*.58+a);
      disc(.32*a,-.328,.079,.076,i%2?'#fff6b9':'#ffbbbc');
    });
  }
  at(-2.24,6.99,2.36,()=>aura((b.signal.length===3?1.69:.69)+.09*Math.sin(2*t),'#ffde86'));
  for(const i of b.signal)at(...beacons[i],.22,()=>aura(.54+.09*Math.sin(t*3+i),'#ffdf78'));
  b.hung.forEach((id,i)=>{
    if(id<0)return;
    const col=palette[id%5];at(sockets[i][0]+.35,sockets[i][1],1.05,()=>aura(.91+.074*Math.sin(t*3+i),col));
    for(const d of [-1,1])at(7+d*1.065,3.83+i*1.229,.62,()=>{
      aura(.84,col);disc(0,0,.142,.178,col);disc(0,-.02,.072,.099,'#fff3ae');
      for(let j=0;j<3;j++)disc(.19*Math.sin(j+t),-.19-(t*.215+j*.24)%.72,.03,.033,'#fff4a7');
    });
  });
  if(b.visitor>=0){
    const x=-6.62+.79*Math.cos(t*1.19),z=7.18+.56*Math.sin(t);
    at(x,z,1.19+.108*Math.sin(t*2.5),()=>{
      const id=b.visitor,wing=[['#ff985d','#ffde7d'],['#def5ff','#9decef'],['#c2b5ff','#ffbada']][id],k=.65+.24*Math.cos(t*10);
      aura(.6,wing[0]);for(const d of [-1,1]){
        disc(d*.209*k,-.091,k*.213,id===1?.149:.264,'#3b3f65',d*.574);
        disc(d*.209*k,-.091,k*.182,id===1?.129:.224,wing[0],d*.574);
        disc(d*.168*k,.127,k*.173,.122,wing[1],-d*.41);disc(d*.31*k,-.158,.049,.056,'#fff9bd');
      }
      disc(0,.03,id===1?.114:.067,.188,'#533355');disc(0,-.124,.09,.087,'#49365e');
      if(id===1){disc(0,0,.119,.041,'#ffd05c');disc(0,.112,.093,.039,'#ffd05c');}
    });
  }
}

// 本地三角网格：地形和静物仅在布置变化后上传；人物以独立模型矩阵移动。
const flowerModels=new Map();
function mesh(s,avatar,layer='all',sail=sailType(s.tide.signal)){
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
          // 顶点和底点各自重合，只保留有面积的半片。
          if(i>1)face(row[j-1],row[j],next[j],col,light);
          if(i<levels)face(row[j-1],next[j],next[j-1],col,light);}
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
    // 近景两侧成排的小花用轻量花瓣，作品、瓶花和手持花保持原精度。
    const trim=layer.startsWith('nook');
    cube(x,y+.24,z,.055,.5,.055,'#319670');
    round(x+.108,y+.2,z,.15,.066,.084,'#8bd854',6,4);
    for(let i=0;i<5;i++){
      const a=i*tau/5;round(x+.18*Math.sin(a),y+.57+.15*Math.cos(a),z-.09*Math.cos(a),.145,.144,.136,palette[id],trim?5:7,trim?3:4);
    }
    round(x,y+.61,z+.09,.142,.14,.11,'#ffe78f',trim?6:8,trim?3:5);
  }
  if(avatar){
    if(s.rest===-1)round(0,.015,0,.58,.016,.39,'#d39d7b');
    for(const side of [-1,1]){
      round(side*.217,.13,.09,.19,.138,.265,'#fff5f1');
      round(side*.237,1.54,-.04,.146,.51,.142,'#fff8e8');round(side*.237,1.57,.03,.079,.34,.094,'#ff9ca5');
    }
    round(0,.48,0,.427,.45,.34,'#367bbd');cube(0,.48,-.33,.56,.46,.22,'#cc784a');cube(0,.61,-.44,.66,.17,.11,'#f5be72');
    round(0,.759,0,.48,.139,.4,'#f55863');round(0,1.111,0,.531,.454,.48,'#fff6e7',18,11);
    for(const side of [-1,1]){
      round(.179*side,1.13,.451,s.rest===1?.086:.045,s.rest===1?.023:.075,.041,'#302b48');round(.303*side,1,.37,.080,.049,.051,'#ffb0b0');
      round(.391*side,.48,.113,.147,.198,.16,'#fff3e7');
    }
    round(0,1.035,.475,.054,.031,.03,'#d47786');hull(0,1.408,0,.513,.48,.11,'#3665a1',.78);
    round(0,1.427,.406,.09,.089,.087,'#ffd369');if(s.carry>=0)bloom(s.carry,.44,.3,.39);
    for(let i=0;s.rest!==-1&&i<out.length;i+=6){
      const y=out[i+1],z=out[i+2];out[i]*=.8;
      if(s.rest===0){out[i+1]*=.72;out[i+2]=z*.78+(y<.31?.32:.06);}
      else{out[i+1]=z*.76;out[i+2]=.728-y*.704;}
    }
    return new Float32Array(out);
  }
  function letter(x,y,z,w){
    cube(x,y,z,w,.64*w,.056,'#fff2cd');face([x-w/2,y+.31*w,z+.031],[x,y-.09*w,z+.031],[x+w/2,y+.31*w,z+.031],'#ef7866',1);
  }
  function star(x,y,z,r,c){
    for(let i=0;i<8;i++){
      const tip=k=>[x+r*Math.cos(k*Math.PI/4)*(k%2?.36:1),y,z+r*Math.sin(k*Math.PI/4)*(k%2?.36:1)];
      face([x,y,z],tip(i),tip(i+1),c,1);
    }
  }
  function turn(start,x,z,n){
    const a=n*Math.PI/2,u=Math.sin(a),v=Math.cos(a);
    for(let i=start;i<out.length;i+=6){const dx=out[i]-x,dz=out[i+2]-z;out[i]=x+dx*v+dz*u;out[i+2]=z+dz*v-dx*u;}
  }
  // 入内的两翼是独立静态网格。世界碰撞与中间的地板、邮局、花田、家具仍是原对象。
  if(layer.startsWith('nook')){
    const site=Number(layer.slice(4)),ox=site*7;
    // 分片水面没有反面的巨大三角形。近镜转向时跨过近裁面的水片也不会反盖花床。
    function floorTiles(y,col){
      for(let x=ox-12;x<ox+12;x+=2)for(let z=-14;z<10;z+=2){
        panel([x,y,z],[x+2,y,z],[x+2,y,z+2],[x,y,z+2],col,1);
      }
    }
    if(site===1){
      // 阅览角、书脊烫金、落地玻璃和窗下小花；高物件靠后排，转镜时不会盖住可走地面。
      for(const d of [-1,1]){
        const side=x=>ox+d*x;
        for(let j=0;j<23;j++){
          const z=-8.3+j*.51;
          cube(side(5.77),-.017,z,6.04,.19,.50,j%2?'#ad6453':'#b96e58');
          for(let k=0;k<3;k++)cube(side(2.83+j%2*.73+2*k),.081,z,.026,.015,.46,'#88404a');
        }
        cube(side(5.75),1.26,-4.97,5.99,2.77,.28,'#ae5858');
        for(let j=0;j<3;j++){
          const x=side(3.77+1.95*j);
          cube(x,1.45,-4.56,1.84,2.92,.69,'#70374b');
          if((d<0&&j===0)||j>0){
            for(let row=0;row<4;row++){
              const y=.23+row*.68;cube(x,y,-4.1,1.87,.085,.88,'#ed9b62');
              for(let k=0;k<8;k++){
                const h=.28+((k*5+row)%7)*.051,xx=x-.72+k*.206;
                cube(xx,y+.05+h*.5,-4.04,.188,h,.52,['#64ae9d','#db7469','#e7a555','#756196'][(k+row)%4]);
                cube(xx,y+h-.034,-3.77,.171,.026,.025,'#ffdc8c');
              }
            }
          }else{
            cube(x,1.63,-4.164,1.59,2.16,.088,'#69649a');
            cube(x,1.03,-4.105,1.59,.96,.046,'#ed8777');round(x-.23,1.62,-4.04,.39,.39,.07,'#ffe593',12,7);
            for(const k of [-1,0,1])cube(x+.79*k,1.67,-3.97,.084,2.27,.128,'#e6996e');
            cube(x,1.27,-3.96,1.73,.082,.13,'#ffc17c');cube(x,.48,-3.84,1.86,.132,.86,'#ffc27f');
            for(let i=0;i<3;i++)bloom(i,x+(i-1)*.45,.57,-3.67);
          }
          cube(x,2.93,-4.31,1.94,.14,.9,'#ffc280');
        }
        for(const z of [-2.42,-.67]){
          const x=side(4.19);hull(x,.061,z,.56,.56,.49,'#a65256',.84);hull(x,.53,z,.561,.561,.085,'#ffbd7f');
          for(let a=0;a<6;a++)round(x+.25*Math.sin(a*1.05),.81,z+.25*Math.cos(a*1.05),.239,.37,.207,a%2?'#469488':'#84ce83',7,4);
          bloom(d+1,x,.79,z);
        }
      }
      // 向门外回看有一圈木廊，不再看到旁边广场的邮筒。
      for(let j=0;j<10;j++)cube(7,.003,.62+j*.52,5.53,.158,.505,j%2?'#9d5b56':'#ab6355');
      floorTiles(-.185,'#794355');
    }else{
      floorTiles(-.23,site?'#2b98a2':'#23688d');
      for(const sign of [-1,1]){
        const side=x=>ox+sign*x;
        for(let i=0;i<89;i++){
          const x=side(2.86+(i*47%79)*.059),z=(i*113%97)*.12-8.54;
          const d=.0295+(i%6)*.0465;
          panel([x-d,-.201,z-.019],[x+d,-.201,z-.019],[x+d,-.201,z+.019],[x-d,-.201,z+.019],i%3?'#68c3c8':'#b1ffeb',1.12);
        }
        if(site===-1){
          for(let j=0;j<16;j++){
            const z=j*.69-6.61,x=side(4.28+.16*Math.cos(j));
            hull(x+.79*sign,-.25,z,1.46,.82,.36,'#387979',.92,10);
            round(x+.57*sign,.11,z,1.02,.29,.56,'#6fb975',9,4);
            bloom((j+3+sign)%5,x,.19,z);bloom((j+2)%5,x+.66*sign,.27,z-.23);
            hull(side(3.13+.21*Math.sin(j)),-.205,z,.235,.19,.036,'#71cf89',1,9);
            if(j%3===0)round(side(3.13+.21*Math.sin(j)),-.116,z,.094,.089,.098,'#ffcabe',7,4);
          }
        }else{
          for(let i=0;i<21;i++){
            const z=i*.355-5.5;cube(side(3),.024,z,.67,.21,.34,i%2?'#c67756':'#da8b67');
            if(!(i%4)){
              hull(side(3.23),-.24,z,.113,.113,.71,'#995259',.92,8);hull(side(3.23),.48,z,.129,.129,.08,'#ffcf7f',1,9);
            }
          }
        }
      }
      if(site===0){
        const start=out.length,x=-3.72,z=-1.78;
        hull(x,-.21,z,.9,.78,.39,'#43677e',.8);
        for(let j=0;j<5;j++)hull(x,.18+j*.42,z,.54-j*.052,.54-j*.052,.43,j%2?'#dc5954':'#ffe4ad',.91);
        hull(x,2.27,z,.44,.44,.117,'#853953');hull(x,2.38,z,.31,.31,.41,'#fff098');hull(x,2.79,z,.5,.5,.34,'#ff7455',.1);
        for(let n=start;n<out.length;n+=6){out[n]=x+.76*(out[n]-x);out[n+1]*=.72;out[n+2]=z+.76*(out[n+2]-z);}
        for(const [x,z] of [[3.85,-1.93],[5.57,-4.54],[-5.43,-4.72]]){
          hull(x,-.19,z,.68,1.12,.38,'#a44750',1.19,12);hull(x,.184,z,.81,1.34,.09,'#ffbe75',1,12);
          cube(x,1.23,z,.083,2.19,.087,'#de895e');
          face([x,2.28,z],[x-.77,.52,z+.41],[x,.49,z+.42],'#fff2bb',1);
          face([x+.06,2.08,z],[x+.07,.48,z+.34],[x+.69,.61,z+.32],'#ed6566',1);
        }
      }else for(let i=0;i<13;i++){
        const x=ox-3+i*.5;round(x,.32,-4.07,.43,.68,.52,'#5caa7c',7,4);bloom((i+1)%5,x,.53,-3.94);
      }
    }
    return new Float32Array(out);
  }
  // 海湾是地形、作品、船三批几何，只有真正修改灯或花时才更新作品缓冲。
  function ribbons(frame){
    const pos=(x,z,shift=0)=>frame?[6.35+.00542*x,2.255-(z+shift)*.00555,-4.607]:[4.999+x/50,.221,poolZ+(z+shift-70)/50];
    for(const a of s.works.lines){
      const color=palette[a[0]],tool=a[1];
      for(const shift of tool===2?[-2.6,2.6]:[0])for(let j=2;j+2<a.length;j+=2){
        const x=a[j],z=a[j+1],b=a[j+2],d=a[j+3],len=Math.hypot(x-b,z-d);if(!len)continue;
        const rad=tool===1?3:1.13,u=(d-z)*rad/len,v=(x-b)*rad/len;
        panel(pos(x+u,z+v,shift),pos(b+u,d+v,shift),pos(b-u,d-v,shift),pos(x-u,z-v,shift),color,1.1);
      }
      for(let j=2;j<a.length;j+=2){
        if(tool&&j!==2&&j!==a.length-2)continue;
        const [x,y,z]=pos(a[j],a[j+1]),k=frame?.00545:.02,w=k*((j-2)%6?2.3:4.23);
        if(frame){
          panel([x-w,y,z+.008],[x,y+w,z+.008],[x+w,y,z+.008],[x,y-w,z+.008],color,1.2);
        }else{
          star(x,y+.006,z,w*1.38,color);star(x,y+.011,z,w*.61,'#fff8bf');
        }
      }
    }
  }
  if(layer==='sand'||layer==='all'){
    for(const [a,b,d,e] of shallow){
      const x=(a+b)/2,z=(d+e)/2;
      cube(x,-.161,z,b-a,.468,e-d,'#bd8b62');cube(x,.078,z,b-a-.047,.066,e-d-.042,'#ffdc94');
      for(let i=0;i<6;i++)hull(x+(b-a)*Math.sin(i*8)*.32,.119,z+(e-d)*Math.cos(i*3)*.37,.089,.044,.019,'#d79768',1,6);
    }
    if(layer==='sand')return new Float32Array(out);
  }
  if(layer==='craft'||layer==='all'){
    for(const [id,x0,z0] of s.works.reef){
      const [x,z]=toSea(0,x0,z0);
      if(id===1){round(x,.192,z,.32,.24,.29,'#447595',8,4);round(x-.109,.329,z,.179,.169,.182,'#83bfb1',7,4);}
      else for(let i=-1;i<=1;i++){
        const hue=id?'#ff7e8a':'#3ecda9';round(x+i*.141,.29,z,.086,.217-Math.abs(i)*.067,.074,hue,6,4);
        round(x+i*.161,.432-Math.abs(i)*.087,z,.065,.073,.063,id?'#ffd3a3':'#b9fc9c',5,3);
      }
    }
    ribbons(false);
    if(layer==='craft')return new Float32Array(out);
  }
  if(layer.startsWith('fish')){
    const color=['#ffc265','#ff8493','#a8dfff'][+layer.at(-1)];
    round(0,0,.014,.098,.095,.196,color,8,4);
    face([0,0,-.095],[.118,.085,-.31],[-.118,-.079,-.31],color,1.1);
    face([0,0,-.095],[-.108,.014,-.31],[.136,.034,-.31],color,1.1);
    round(0,.019,.017,.099,.083,.033,'#fff3c6',6,3);
    for(const d of [-1,1])round(d*.055,.057,.122,.024,.023,.023,'#182442',5,3);
    return new Float32Array(out);
  }
  if(layer==='ship'||layer==='all'){
    hull(0,-.29,0,1.04,.398,.453,'#9a4852',1.239,14);hull(0,.154,0,1.309,.528,.112,'#ffd08d',1,16);
    hull(0,.231,0,.053,.053,2.031,'#f7b86b',.719,7);
    face([.08,2.042,0],[.08,.49,0],[1.178,.49,0],sail?'#9a89eb':'#ee7351',1);
    face([-.088,2.2,0],[-1.18,.49,0],[-.088,.49,0],'#ffedbd',1);
    face([0,2.39,0],[.738,2.236,0],[0,2.063,0],'#ffb252',1);
    round(.434,.91,.041,.172,.184,.022,'#ffefab',8,5);
    if(sail)round(.514,.971,.064,.141,.161,.019,'#9c82e1',8,5);
    round(-.51,.434,.25,.292,.245,.237,'#476db1',8,5);
    round(-.535,.798,.32,.31,.316,.291,'#fff4dc',11,7);
    for(const i of [-1,1]){
      round(-.535+i*.132,1.14,.298,.092,.266,.089,'#fff8de',8,4);
      round(-.535+i*.109,.808,.602,.037,.046,.029,'#3a3651',7,4);
    }
    hull(-.53,1.012,.331,.342,.331,.083,'#3963a2',.79,11);
    if(layer==='ship')return new Float32Array(out);
  }
  if(layer==='bay'||layer==='all'){
    s.tide.pair.forEach((id,i)=>{
      const x=-8.25+(i?.48:-.48);hull(x,.816,7.18,.182,.182,.287,'#de6f50',1.32,10);
      hull(x,1.063,7.18,.254,.254,.1,'#ffe9a3',1,10);bloom(id,x,1.1,7.18);
    });
    for(let i=1;i<s.tide.signal.length;i++){
      const [x,z]=beacons[s.tide.signal[i-1]],[a,b]=beacons[s.tide.signal[i]];
      const u=(b-z)*.022,v=(x-a)*.022;
      panel([x+u,.164,z+v],[x-u,.164,z-v],[a-u,.164,b-v],[a+u,.164,b+v],'#ffec96',1);
    }
    beacons.forEach(([x,z],i)=>{
      const lit=s.tide.signal.includes(i);hull(x,.14,z,.465,.465,.048,lit?'#ffdd83':'#87cedb',1,18);
      hull(x,.186,z,.393,.393,.023,lit?'#ed8b4d':'#28506d',.98,18);star(x,.218,z,.336,lit?'#fffed1':'#b1feff');
    });
    for(const [i,id] of s.tide.hung.entries())if(id!==-1){
      const x=sockets[i][0]+.32,z=sockets[i][1],col=palette[id%5];
      round(x,1.076,z,.348,.411,.348,col,12,7);hull(x,1.401,z,.207,.207,.122,'#ffcf8a',1.17);
      round(x,1.093,z+.319,.159,.175,.057,'#fffcd2',9,5);if(id>=5)round(x+.088,1.157,z+.372,.132,.139,.021,col,9,5);
      hull(x,.659,z,.185,.185,.088,'#ffd69c',.92);hull(x,.351,z,.052,.052,.32,'#ffb367');
      for(const d of [-1,1])round(7+1.065*d,.62,3.83+i*1.229,.164,.181,.174,col,8,4);
    }
    if(layer==='bay')return new Float32Array(out);
  }

  if(layer==='cover'||layer==='all'){
    for(const side of [-1,1]){
      const x=7+side*1.807;
      cube(x,1.17,-.12,1.83,2.19,.24,'#ec977e');cube(x,.31,.006,1.83,.33,.062,'#a45058');
      cube(x,1.31,.014,1.04,1.16,.13,'#965372');cube(x,1.31,.079,.89,1,.08,'#ffe8a1');
      cube(x,1.31,.143,.066,1.084,.05,'#c47763');cube(x,1.34,.15,.936,.075,.064,'#c47763');
      cube(x,.704,.16,1.22,.256,.32,'#c77455');
      for(let j=0;j<5;j++)round(x+(j-2)*.21,.885,.224,.141,.149,.128,palette[j],7,4);
      cube(7+side*.898,1.17,.057,.144,2.31,.21,'#ffe1ab');cube(7+side*2.686,1.18,-2.51,.148,2.24,5,'#e69374');
    }
    cube(8.52,3.79,-3.63,.53,1.42,.52,'#9c535b');cube(8.52,4.52,-3.63,.659,.116,.679,'#ffbd8a');
    for(let i=0;i<6;i++){
      const a=2.92-i*.163,b=2.82-i*.364,y=2.314+i*.294;
      cube(7,y,-2.54,a*2,.328,b*2,'#b94c67');cube(7,y+.116,-2.54,a*2+.053,.143,b*2+.05,i%2?'#ff9173':'#f9846d');
    }
    round(7,2.627,.21,.659,.638,.235,'#7f4b68');round(7,2.646,.33,.551,.554,.206,'#ffd47f');
    for(const side of [-1,1])for(const dir of [-1,1])face([7+side*.4,2.64,.546],[7,2.64+dir*.434,.546],[7,2.64,.585],'#fff4c3',1);
    if(layer==='cover')return new Float32Array(out);
  }
  if(layer==='room'||layer==='all'){
    // 真实地灯与连线均处于地板表面上方：转动镜头时仍然沿地面投影。
    const line=s.stars.map(i=>lights[i]);if(line.length===lights.length)line.push(line[0]);
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[a,b]=line[i],len=Math.hypot(a-x,b-z),u=(b-z)*.034/len,v=(x-a)*.034/len;
      panel([x+u,.122,z+v],[a+u,.122,b+v],[a-u,.122,b-v],[x-u,.122,z-v],'#ffce6f',1.12);
    }
    lights.forEach(([x,z],i)=>{
      const lit=s.stars.includes(i);
      hull(x,.112,z,.266,.266,.052,lit?'#ffa341':'#94bcdb',.911);hull(x,.167,z,.211,.211,.02,lit?'#ffda6c':'#40577e');
      star(x,.192,z,.19,lit?'#ffffdc':'#d8f0e5');
    });
    const id=s.album[s.exhibit],type=Math.floor(id/3);
    cube(7,1.87,-4.787,1.73,1.171,.082,'#925969');cube(7,1.87,-4.721,1.597,1.063,.052,'#ffcf8a');
    cube(7,1.87,-4.664,1.45,.934,.066,skies[type]?.[0]||'#594b7b');
    if(s.works.wall)ribbons(true);
    else if(id!==undefined){
      const [,low,hill]=skies[type];cube(7,1.69,-4.61,1.424,.531,.055,low);
      round(6.78+type*.13,1.923,-4.554,.191,.188,.036,'#fff1ae');
      for(const d of [-1,1])round(7+d*.349,1.649,-4.554,.359,.172,.053,hill);
      cube(7.516,2.126,-4.555,.213,.219,.055,'#ffe9b6');round(7.516,2.126,-4.517,.087,.084,.03,['#bf4a56','#b44e8a','#e97257'][id%3]);
    }else{round(7,1.89,-4.592,.303,.303,.082,'#ffca81');round(7.096,1.973,-4.534,.231,.238,.065,'#594b7b');}
    if(!s.works.wall)for(let j=0;j<7;j++)round(6.38+(j*17%13)*.092,2.042+(j*3%7)*.041,-4.57,.032,.032,.021,'#fff7ce',6,3);
    if(s.post.length){letter(8.93,1.16,-.95,.622);round(9.211,1.396,-.88,.094,.101,.092,'#ffe088');}
    s.furn.forEach((p,i)=>{
      if(!p)return;
      const [x,z,r]=p,[,,,col]=furniture[i],mark=out.length;
      if(i===0){
        cube(x,.391,z,1.49,.342,.84,'#296578');cube(x,.806,z-.312,1.49,.817,.25,col);
        for(const d of [-1,1]){
          cube(x+d*.68,.585,z,.216,.577,.835,col);round(x+d*.68,.856,z,.121,.092,.437,'#95e9c3');
          cube(x+d*.294,.58,z+.09,.562,.231,.65,'#85d9bf');round(x+d*.321,.98,z-.192,.349,.27,.124,'#70d5bf');
        }
        round(x-.37,.869,z,.209,.233,.122,'#ffa957');
      }else if(i===1){
        cube(x,.35,z,1.311,.347,1.798,'#994c5a');cube(x,.706,z-.847,1.322,.82,.137,'#c56f5d');
        cube(x,.584,z,1.291,.232,1.697,'#fff0ce');round(x,.772,z-.538,.512,.152,.234,'#ffacaa');
        cube(x,.696,z+.256,1.316,.175,1.246,col);cube(x,.744,z-.281,1.333,.125,.235,'#bca6ed');star(x,.792,z+.283,.328,'#ffda8e');
      }else if(i===2){
        hull(x,.137,z,.261,.161,.386,'#9e4b5a',.76);hull(x,.506,z,.472,.342,.147,col,1.03);
        hull(x-.169,.647,z+.041,.114,.114,.157,'#ffe8cd');hull(x-.169,.808,z+.041,.088,.087,.013,'#834558');cube(x+.138,.668,z,.241,.031,.159,'#ffecbb');
      }else{
        hull(x,.155,z,.25,.25,.136,'#ab6b4d',.64);hull(x,.26,z,.039,.039,1.279,'#83506b');
        hull(x,1.308,z,.321,.321,.478,col,.51);round(x,1.336,z,.226,.173,.197,'#fff4b5');cube(x+.201,1.213,z+.128,.04,.39,.043,'#c47d55');
      }
      turn(mark,x,z,r);
    });
    if(layer==='room')return new Float32Array(out);
  }
  const plants=[];
  if(layer==='flowers'||layer==='all'){
    for(const [x,z,id] of gardenFlowers(s))plants.push([x,.107,z,id]);
    s.vase.forEach((id,i)=>plants.push([6.64+(i-(s.vase.length-1)/2)*.312,1.515+(i%2)*.19,-4.03,id]));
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
  for(const [a,b,d,e] of ramps){
    const x=(a+b)/2,w=b-a+.32;
    for(let j=0;j<11;j++)cube(x,.086,d+(e-d)*j/10,w,.109,.207,j%2?'#db8961':'#edab73');
    for(const dir of [-1,1])for(const z of [d+.46,e-.46]){
      hull(x+dir*w/2,-.34,z,.091,.091,.805,'#89505b',1,7);hull(x+dir*w/2,.465,z,.124,.124,.073,'#ffd28b',1,7);
    }
  }
  for(let j=0;j<14;j++)cube(-1.89,.091,10.78+j*.217,1.382,.147,.202,j%2?'#ac6657':'#d58759');
  cube(0,-.202,15.405,6.148,.596,4.461,'#534673');cube(0,.081,15.405,6.12,.052,4.381,'#ffb35c');
  for(let i=0;i<17;i++){
    const x=i*.338-2.704;cube(x,.123,15.405,.326,.069,4.17,i%2?'#554475':'#594c82');
    if(!(i%2))star(x,.163,17.14,.119,'#ffc56a');
  }
  for(const d of [-1,1])for(let i=0;i<4;i++){
    const x=d*2.753,z=13.773+i*1.05;hull(x,.104,z,.072,.072,.536,'#c78665',1,7);round(x,.698,z,.136,.18,.136,'#ffe78f',7,4);
  }
  cube(-1.46,.363,15.37,1.947,.41,1.071,'#2d5e82');cube(-1.46,.58,15.07,1.838,.218,.403,'#162441');
  for(let i=0;i<8;i++){
    const x=-2.182+i*.207;cube(x,.594,15.554,.191,.048,.647,'#ffefcc');
    if(![2,6,7].includes(i))cube(x+.094,.65,15.381,.121,.086,.377,'#25263f');
    cube(x,.708,15.104,.091,.07,.102,i%2?'#6de8cf':'#ffac51');
  }
  for(const x of [-2.316,-.604]){cube(x,.9,14.993,.219,.468,.271,'#423462');round(x,1.235,14.993,.18,.18,.181,'#ffbc61',7,4);}
  cube(1.46,.333,15.37,1.977,.35,.965,'#c06352');cube(1.46,.535,15.37,2.04,.079,1.027,'#ffc67c');
  for(let j=0;j<3;j++){
    const x=1.46+(j-1)*.578,y=j===1?.858:.605;
    hull(x,.49,15.37,.072,.074,.442,'#784655',1,7);
    for(let k=0;k<5;k++)hull(x,y+k*.13,15.37,.17,.17,.131,k%2?'#fff2ca':palette[j],1,8);
    hull(x,y+.65,15.37,.228,.228,.39,palette[j],.04,8);
  }
  for(let j=0;j<11;j++)cube(-8.5,.182,8.65+j*.21,1.362,.09,.194,j%2?'#c4805d':'#db9566');
  for(const [site,[x,z]] of pools.entries()){
    const edge=site?'#f8a06e':'#6bf0d5';
    cube(x,-.23,z-.12,7.14,.53,5.51,'#384372');cube(x,.052,z-.12,7.061,.098,5.442,edge);
    cube(x,.104,z-.12,6.881,.058,5.314,site?'#66558b':'#27748a');
    for(let i=-7;i<=7;i++)for(const d of [-1,1]){
      cube(x+i*.441,.128,z+d*2.04,.416,.054,.707,site?'#aa748c':'#448e9d');if(i%2===0)star(x+i*.441,.158,z+d*2.04,.129,edge);
    }
    for(const d of [-1,1])for(const i of [-1,1]){
      const a=x+3.18*d,b=z+1.41*i;
      hull(a,.102,b,.114,.114,.69,'#a95f62',1,8);round(a,.812,b,.199,.252,.195,edge,8,4);
      hull(a,1.008,b,.231,.229,.096,'#794e63',.59,8);
    }
    cube(x,.152,z,5.214,.123,3.121,edge);cube(x,.198,z,5.012,.04,2.934,site?'#302359':'#135977');
    for(let i=0;i<53;i++){
      const u=x+(i*41%71)/15-2.35,v=z+(i*71%89)/32-1.35;
      if(site)star(u,.219,v,i%4?.029:.061,'#9789d4');else cube(u,.22,v,.139,.01,.019,'#268fac');
    }
    if(site){
      for(let i=0;i<5;i++)hull(x-2.95,.11,z-.94+i*.47,.187,.187,.156,palette[i],1,9);
      cube(x+2.98,.156,z,.154,.086,1.78,'#ffb96e');
      face([x+2.88,.2,z-.89],[x+3.08,.2,z-.89],[x+2.98,.2,z-1.28],'#ffe3a2',1);
    }else for(const d of [-1,1])for(let i=0;i<4;i++){
      round(x+d*(2.79+i*.127),.38,z+(i-1)*.18,.134,.22+(i%3)*.138,.158,i%2?'#3ac79b':'#73e1a6',6,4);
    }
  }
  // 水面非常低，不是一张能踩过去的隐藏地板。
  cube(0,-.404,13,56,.11,19,'#207c9a');
  for(let j=0;j<109;j++){
    const x=j*31%41-20,z=5.87+((j*j*7)%113)*.089;
    const d=.089+j%5*.0615;
    panel([x-d,-.324,z-.024],[x+d,-.324,z-.024],[x+d,-.324,z+.024],[x-d,-.324,z+.024],j%4?'#3eaabc':'#83d6d5',1.12);
  }
  for(const [i,[a,b,d,e]] of islands.entries()){
    const x=(a+b)/2,z=(d+e)/2,w=b-a+.49,h=e-d+.45;
    cube(x,-.331,z,w,.528,h,'#43567a');cube(x,-.041,z,w+.069,.187,h,['#a5d797','#ffc181','#ffd49b'][i]);
    cube(x,.077,z,w-.176,.064,h-.181,['#77c38d','#345a7e','#be7858'][i]);
    if(!i){
      for(let j=0;j<16;j++){
        const x=-10.12+j*.201,z=9.59+j*.06+.31*Math.sin(j*.487);
        hull(x,.103,z,.359,.471,.025,'#248fa8',.966,9);
        if(j%4===0)round(x,.144,z,.119,.023,.198,'#78d582',6,3);
      }
      for(let j=0;j<10;j++)hull(-6.09+.279*Math.cos(j*.734),.112,6.524+j*.391,.291,.199,.041,'#ffeeae',.948,10);
      for(let j=0;j<10;j++){
        const x=j%2?-9.73:-4.74,z=6.97+.351*j;
        round(x,.181,z,.353,.227,.389,'#34936e',7,4);round(x,.438,z,.171,.13,.156,palette[j%5],6,4);
      }
    }else if(i===1){
      for(const [rad,y,col] of [[2.497,.114,'#7db8c9'],[2.39,.124,'#2a456c'],[2.237,.134,'#365f81']])hull(0,y,z,rad,rad*.891,.008,col,1,32);
      for(let j=0;j<18;j++)star(2.321*Math.cos(j*tau/18),.146,z+2.049*Math.sin(j*tau/18),.119,'#ffda8e');
      star(0,.149,z,1.184,'#48849a');star(0,.15,z,.459,'#ffe0a4');
    }else{
      for(let j=0;j<13;j++)cube(x,.116,d+.052+j*.377,w-.261,.028,.354,j%2?'#de9163':'#efab74');
      cube(x,.141,z+.2,3.912,.027,1.46,'#ffdf95');cube(x,.158,z+.2,3.734,.022,1.27,'#237688');
      for(let j=-4;j<=4;j++)star(x+j*.354,.179,z+.2,j%2?.142:.216,'#ffdaa7');
    }
  }
  for(const [i,[a,b,d,e]] of decks.slice(3).entries()){
    const x=(a+b)/2,z=(d+e)/2,w=b-a+.239,h=e-d+.199,vertical=i<3,n=vertical?11:7;
    cube(x,.034,z,w,.112,h,'#985765');
    for(let j=0;j<n;j++)cube(vertical?x:x-w/2+(j+.5)*w/n,.102,vertical?z-h/2+(j+.5)*h/n:z,
      vertical?w:w/n-.02,.062,vertical?h/n-.024:h,j%3?'#e39d72':'#f2c086');
    for(const k of [-1,1])for(const l of [-1,1]){
      const x0=x+(w/2-.072)*k,z0=z+(h/2-.074)*l;
      hull(x0,-.341,z0,.092,.092,.859,'#78465b',1,7);hull(x0,.52,z0,.11,.11,.093,'#ffc67d',1,7);
    }
  }
  for(const [x,z] of sockets){
    hull(x,.108,z,.26,.26,.119,'#814a5d');cube(x,.958,z,.143,1.646,.139,'#87475f');cube(x+.19,1.768,z,.572,.125,.135,'#ffb955');
    cube(x+.324,1.621,z,.038,.323,.036,'#d9924e');round(x+.324,1.46,z,.066,.079,.063,'#ffda85',6,4);
  }
  {
    const x=-2.24,z=6.99;hull(x,.114,z,.68,.68,.223,'#ed994b',.917);
    for(let i=0;i<4;i++){const r=.502-i*.041;hull(x,.313+i*.403,z,r,r,.409,i%2?'#f37665':'#ffefce',.925);}
    hull(x,1.918,z,.622,.622,.145,'#3e456b');hull(x,2.029,z,.368,.368,.596,'#ffcc6b');
    for(const d of [-1,1])cube(x+d*.322,2.33,z,.078,.601,.147,'#ac5764');
    hull(x,2.606,z,.597,.605,.43,'#ea5560',.23,9);
    for(const d of [-1,1])round(x+d*.135,3.14,z,.112,.323,.112,'#ffd0ad',7,4);
  }
  for(const [x,z] of [scenery.nursery,scenery.workshop]){
    const color=x<0?'#318c89':'#d85458';cube(x,.456,z,2.059,.746,.96,'#ba6958');cube(x,.799,z,2.293,.122,1.12,'#ffcc90');
    for(const d of [-1,1]){
      cube(x+d*.987,1.28,z,.131,1.981,.153,'#a96955');
      if(x>0){cube(x+.701*d,1.842,z+.261,.026,.456,.029,'#ffba83');round(x+.701*d,1.642,z+.261,.122,.178,.134,'#ffd471',9,5);}
    }
    if(x<0){round(x,2.094,z,1.129,.707,.665,'#74d1c6',14,7);round(x-.274,2.594,z+.346,.204,.078,.076,'#cdfbf0',8,4);}
    else{hull(x,2.017,z,1.469,.922,.745,'#f88065',.134,8);for(let i=0;i<3;i++)hull(x+i*.262-.17,.851,z,.131,.121,.256,palette[i],.923,8);}
    for(let i=0;i<8;i++)cube(x+(i-3.5)*.284,2.046,z+.467,.286,.311,.41,i%2?'#ffe8ac':color);
  }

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
    if(piers.some(x=>Math.abs(x-i)<1.6))continue;
    const z=5.98-.019*i*i;
    if(!(i%2)){cube(i,.44,z,.21,.9,.2,'#a66e69');cube(i,.92,z,.265,.13,.255,'#f1b576');}
    cube(i,.6,z,1.07,.128,.18,'#d9956c');
  }
  for(const [x,z] of lamps){
    hull(x,0,z,.25,.25,.18,'#325778');hull(x,0,z,.088,.088,1.65,'#294467');cube(x,1.8,z,.44,.545,.44,'#ffe59a');
    hull(x,2.048,z,.41,.41,.35,'#4f619c',.05,6);round(x,2.42,z,.079,.095,.08,'#ffc86a',6,4);
  }
  function postOffice(x,z){
    cube(x,.15,z,5.15,.321,3.52,'#b37b70');cube(x,.326,z,5.34,.136,3.67,'#f9c996');
    cube(x,1.47,z,4.65,2.27,2.79,'#87c7cd');
    for(const side of [-1,1]){
      const a=x+side*1.49,b=z+1.438;
      cube(a,1.41,b,.968,1.158,.162,'#725579');cube(a,1.41,b+.079,.827,.99,.084,'#ffe6a1');
      cube(a,1.41,b+.16,.061,1.061,.057,'#af756c');cube(a,1.41,b+.163,.896,.065,.075,'#ad766e');
      cube(a,.875,b+.15,1.11,.113,.228,'#f7ce95');cube(x+side*2.155,1.5,b,.161,2.3,.17,'#ffe6bb');
    }
    cube(x,1.21,z+1.44,1.36,1.83,.156,'#685074');cube(x,1.16,z+1.535,1.168,1.64,.132,'#328496');
    round(x+.35,1.17,z+1.61,.095,.09,.1,'#ffcd6b');cube(x+1.51,3.034,z,.54,1.96,.52,'#bd7871');cube(x+1.51,4.03,z,.68,.15,.65,'#ffdda6');
    for(let i=0;i<4;i++){
      const a=2.81-i*.365,b=1.99-i*.379,y=2.534+i*.346;
      cube(x,y,z,a*2,.379,b*2,'#3d5997');cube(x,y+.127,z,a*2+.06,.191,b*2+.07,'#7999e2');
    }
    round(x,2.77,z+1.91,.61,.61,.258,'#484e82');round(x,2.77,z+2,.515,.515,.216,'#ffcd73');
    {cube(x,2.775,z+2.218,.731,.468,.051,'#fff6dc');face([x-.37,3,z+2.256],[x,2.714,z+2.256],[x+.37,3,z+2.256],'#ea817b',1);}
  }
  postOffice(0,-6.03);
  cube(0,.036,-1.58,5.76,.09,4.41,'#ffd68c');cube(0,.085,-1.58,5.58,.027,4.26,'#425a7a');
  for(let i=0;i<9;i++)for(let j=0;j<7;j++)cube((i-4)*.606,.104,-3.32+j*.588,.586,.012,.567,(i+j)%3?'#54738f':'#587a95');
  for(const d of [-1,1])cube(d*.527,.114,-1.13,.039,.006,3.23,'#97a7a7');
  cube(0,.432,-3.79,2.889,.75,.81,'#b05859');cube(0,.831,-3.77,3.08,.165,.994,'#ffbe7b');
  for(const d of [-1,1]){
    cube(d*1.373,1.47,-3.68,.112,1.879,.124,'#af6c61');round(d*1.226,1.865,-3.364,.117,.183,.13,'#ffde7a');
    round(.453+d*.156,1.823,-3.968,.116,.335,.126,'#cd8152');round(.453+d*.156,1.823,-3.906,.067,.218,.083,'#ffa783');
  }
  round(.453,1.044,-3.931,.304,.375,.281,'#3968a2');round(.453,1.446,-3.938,.403,.335,.318,'#e29d72');round(.453,1.389,-3.694,.299,.176,.091,'#ffe5b4');
  for(const d of [-1,1])round(.453+d*.141,1.46,-3.603,.031,.052,.021,'#4c2e42');
  round(.453,1.407,-3.588,.037,.027,.027,'#ab6561');hull(.453,1.677,-3.87,.368,.331,.088,'#426da8',.88);
  letter(0,.469,-3.352,.584);for(let i=0;i<4;i++)cube(-.876+i*.027,.938+i*.038,-3.559,.531,.032,.32,'#fff4c8');
  hull(.991,.924,-3.578,.174,.174,.07,'#e0525c');round(.991,1.079,-3.578,.1,.156,.104,'#ed605e');
  for(let j=-4;j<=4;j++){
    const x=j*.362,col=j%2?'#ee6764':'#ffeebf';cube(x,2.306,-3.863,.363,.178,1.013,col);round(x,2.204,-3.423,.181,.164,.121,col,8,5);
  }
  cube(-2.04,.497,-2.39,.216,.982,.241,'#9e6261');cube(-2.04,1.109,-2.39,.782,.884,.648,'#e95c67');
  cube(-2.04,1.284,-2.04,.566,.092,.042,'#762f50');letter(-2.04,.979,-2.032,.409);
  cube(-1.653,1.45,-2.39,.058,.624,.061,'#7a445f');cube(-1.527,1.747,-2.39,.26,.194,.092,'#ffda78');
  for(const x of [-3.93,3.69,10.3,-10.24]){
    round(x,.19,-.71,.72,.46,.447,'#50c693',8,5);
    for(let i=0;i<5;i++)round(x-.51+.244*i,.508+.133*Math.sin(i*.82),-.541,.149,.124,.15,palette[i],6,4);
  }
  cube(7,.024,-2.43,5.502,.134,5.171,'#aa5659');cube(7,1.304,-4.94,5.513,2.484,.216,'#f0a180');
  for(let j=0;j<12;j++)cube(7,.102,-4.697+j*.419,5.302,.041,.409,j%2?'#efad78':'#df9468');
  for(const d of [-1,1]){
    const x=7+d*1.793;cube(x,1.536,-4.79,1.034,1.307,.12,'#a55763');cube(x,1.529,-4.709,.911,1.151,.053,'#ffe6a4');
    cube(x,1.54,-4.65,.06,1.14,.074,'#b97269');cube(x,1.546,-4.65,.981,.059,.078,'#b97269');
    for(const dir of [-1,1])cube(x+dir*.535,1.655,-4.581,.175,1.333,.146,'#459498');
    cube(7+d*2.688,.279,-2.57,.151,.321,5.056,'#a35662');cube(7+d*2.688,.459,-2.57,.198,.066,5.097,'#ffbf8b');
  }
  cube(7,.119,.23,1.869,.073,.784,'#ffca8c');hull(7,.132,-2.071,1.754,1.315,.018,'#ffdf8b',1,32);hull(7,.154,-2.071,1.673,1.238,.014,'#458fa0',1,32);
  for(let j=0;j<20;j++)star(7+Math.sin(tau*j/20)*1.56,.172,-2.071+Math.cos(tau*j/20)*1.144,.064,'#ffdf91');star(7,.173,-2.071,.514,'#ffdc94');
  cube(8.93,.581,-1.02,.784,.903,.619,'#ba494b');cube(8.93,1.022,-1.02,.875,.144,.679,'#ff805b');cube(8.93,.818,-.699,.593,.096,.042,'#542e53');letter(8.93,.491,-.676,.393);
  cube(7,.469,-4.03,1.47,.709,.702,'#ae6155');cube(7,.86,-4.03,1.64,.194,.863,'#ffb572');
  for(const x of [6.67,7.33])round(x,.496,-3.662,.053,.053,.042,'#ffd882');
  round(6.64,1.198,-4.03,.313,.323,.289,'#89deff');hull(6.64,1.368,-4.03,.203,.203,.175,'#60aad4');hull(6.64,1.532,-4.03,.227,.227,.067,'#ffda88');
  cube(-7,.013,-1.57,5.18,.095,3.52,'#dfa375');cube(-7,.066,-1.57,5.06,.055,3.42,'#ffd693');
  cube(-7,.096,-1.57,4.86,.012,3.18,'#874858');
  for(let i=0;i<5;i++)cube(-7,.105,-2.85+i*.64,4.68,.01,.37,'#99545a');
  for(let i=0;i<48;i++)cube(-9.2+i*37%59*.077,.114,-3+i*53%61*.046,.065,.019,.05,i%2?'#d38966':'#ac6777');
  for(let j=0;j<8;j++){
    const x=-7+.065*Math.sin(j*2),z=-3.16+j*.466;
    cube(x,.13,z,.64,.052,.401,j%2?'#f7cc97':'#ffdfa3');if(j%2)star(x,.159,z,.091,'#fff3cb');
  }
  for(const x of [-9.24,-4.76]){cube(x,.966,-3.25,.139,1.942,.146,'#bc8071');round(x,1.983,-3.25,.18,.18,.18,'#fff8ba');}
  cube(-7,1.866,-3.25,4.548,.063,.055,'#ffe4bb');
  for(let i=-5;i<=5;i++){const x=-7+i*.385;face([x-.17,1.86,-3.25],[x+.17,1.86,-3.25],[x,1.44,-3.25],palette[(i+5)%5],1);}
  return new Float32Array(out);
}
// 上传时记录连续三角片段的包围盒。只在整个盒子落在视锥同一侧时跳过，
// 跨近裁面的树木、转镜时的屋顶、进门渐变中的两翼均保留。相邻区间仍一次提交。
function sceneryRuns(data){
  const blocks=[];
  for(let i=0;i<data.length;i+=18*112){
    const end=Math.min(data.length,i+18*112);
    let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity;
    for(let p=i;p<end;p+=6){
      const x=data[p],y=data[p+1],z=data[p+2];
      x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);z0=Math.min(z0,z);z1=Math.max(z1,z);
    }
    blocks.push({first:i/6,end:end/6,x:(x0+x1)/2,y:(y0+y1)/2,z:(z0+z1)/2,rx:(x1-x0)/2,ry:(y1-y0)/2,rz:(z1-z0)/2});
  }
  return blocks;
}
function visibleRuns(blocks,c,clip,spans){
  spans.length=0;
  const sn=Math.abs(c.sn),cs=Math.abs(c.cs),left=c.w/(2*c.focus),top=c.mid/c.focus,bottom=(c.h-c.mid)/c.focus;
  for(const b of blocks){
    if(clip&&(Math.abs(b.x-clip[0])>clip[1]+b.rx+.04||b.z-b.rz>clip[2]+.04||b.z+b.rz<clip[3]-.04))continue;
    const dx=b.x-c.cx,dz=b.z-c.cz,along=dx*c.sn+dz*c.cs,reach=sn*b.rx+cs*b.rz;
    const depth=c.dist-(along-reach)*c.cp-(b.y-b.ry)*c.sp+.01;
    if(depth<=0||Math.abs(dx*c.cs-dz*c.sn)>left*depth+cs*b.rx+sn*b.rz+.01)continue;
    const rise=b.y*c.cp-along*c.sp,edge=b.ry*c.cp+reach*c.sp+.01;
    if(rise>top*depth+edge||rise< -bottom*depth-edge)continue;
    if(spans.length&&spans[spans.length-1]===b.first)spans[spans.length-1]=b.end;
    else spans.push(b.first,b.end);
  }
  return spans;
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
    varying vec2 world;
    void main(){
      vec2 q=vec2(position.x*model.w+position.z*model.z,position.z*model.w-position.x*model.z)+model.xy-cam.xy;
      q=(q+cam.xy-model.xy)*screen.w+model.xy-cam.xy;
      world=q+cam.xy;
      float lateral=q.x*view.y-q.y*view.x;
      float along=dot(q,view.xy);
      float vertical=(position.y*screen.w+cam.w)*view.w-along*view.z;
      float depth=cam.z-along*view.w-(position.y*screen.w+cam.w)*view.z;
      gl_Position=vec4(lateral*screen.x,vertical*screen.y+screen.z*depth,1.005*depth-.401,depth);
      color=mix(tint,vec3(.62,.60,.89),clamp((depth-cam.z)*.016,0.,.29));
    }`);
  attach(g.FRAGMENT_SHADER,`precision mediump float;
    varying vec3 color;varying vec2 world;uniform float opacity;uniform vec4 limit;
    void main(){
      if(limit.y>0. && (abs(world.x-limit.x)>limit.y || world.y>limit.z || world.y<limit.w))discard;
      gl_FragColor=vec4(color,opacity);
    }`);
  g.linkProgram(program);if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error('3D 链接失败');
  g.useProgram(program);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
  const locations=['position','tint'].map(n=>g.getAttribLocation(program,n));
  const [view,cam,model,screen]=['view','cam','model','screen'].map(n=>g.getUniformLocation(program,n));
  // 地形和可退隐的前墙独立常驻。房间、星灯仅在布置变化时上传；花按花色复用局部网格。
  const layers=['land','room','flowers','cover','bay','ship','craft','sand','fish0','fish1','fish2','nook-1','nook0','nook1','actor'];
  const limit=g.getUniformLocation(program,'limit');
  const batches=[],spans=[],objects=layers.map(()=>g.createBuffer()),count=[],opacity=g.getUniformLocation(program,'opacity');
  let decor='',pose='',garden='',bay='',craft='',sail=-1;
  function upload(i,s,nextSail){
    const name=layers[i],actor=name==='actor',data=mesh(s,actor,name,nextSail);
    count[i]=data.length/6;
    if(!actor&&!name.startsWith('fish')&&name!=='ship')batches[i]=sceneryRuns(data);
    g.bufferData(g.ARRAY_BUFFER,data,name==='flowers'||name==='room'?g.DYNAMIC_DRAW:g.STATIC_DRAW);
  }
  function draw(c,s,changed,hop,upcoming){
    g.viewport(0,0,canvas.width,canvas.height);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
    g.uniform4f(view,c.sn,c.cs,c.sp,c.cp);g.uniform4f(cam,c.cx,c.cz,c.dist,0);
    const projection=k=>g.uniform4f(screen,2*c.focus/c.w,2*c.focus/c.h,1-2*c.mid/c.h,k);
    projection(1);
    const nextRoom=changed?JSON.stringify([s.furn,s.post.length,s.album[s.exhibit],s.stars,s.works.wall?s.works.lines:null]):decor;
    const nextGarden=changed?JSON.stringify([s.vase,s.meadow,s.flowers]):garden;
    const nextBay=changed?JSON.stringify([s.tide.signal,s.tide.pair,s.tide.hung]):bay;
    const nextCraft=changed?JSON.stringify(s.works):craft;
    const nextSail=c.sail;
    const nextPose=s.carry+':'+s.rest;
    objects.forEach((buffer,i)=>{
      const name=layers[i],actor=name==='actor',scene=name.startsWith('nook');
      const fish=name.startsWith('fish');
      if(name==='sand'&&c.ocean?.phase.closed) return;
      if((fish||name==='sand'||name==='craft')&&c.zoomIn===1){
        if(name==='craft'&&changed&&craft!==nextCraft)count[i]=undefined;
        return;
      }
      if(fish&&(!c.ocean||s.z<4||s.x>5))return;
      if(scene&&name!=='nook'+c.spot){
        // 花园两翼约两万三角形，仅走近该门且缓冲为空才上传。镜头开始前绝不提交绘制。
        if(upcoming===-1&&name==='nook-1'&&count[i]===undefined){
          g.bindBuffer(g.ARRAY_BUFFER,buffer);upload(i,s,nextSail);
        }
        return;
      }
      const alpha=scene?c.zoomIn:name==='cover'?(1-reveal(s))*(1-c.zoomIn):1;
      if(alpha<=0||(name==='ship'&&!c.ship))return;
      if(c.zoomIn===1&&(name==='bay'||name==='ship')){
        if(name==='bay'&&changed&&bay!==nextBay)count[i]=undefined;
        return;
      }
      const extra=(1-c.zoomIn)*9;
      const bounds=scene||actor||!c.zoomIn?null:[7*c.spot,(c.spot===0?2.86:c.spot===1?2.75:2.58)+extra,.54+extra,(c.spot===0?-5.74:c.spot===1?-5.07:-3.58)-extra];
      if(bounds)g.uniform4f(limit,...bounds);else g.uniform4f(limit,0,0,0,0);
      g.bindBuffer(g.ARRAY_BUFFER,buffer);
      if(count[i]===undefined||(name==='craft'&&craft!==nextCraft)||(name==='bay'&&bay!==nextBay)||(name==='ship'&&sail!==nextSail)||(actor&&nextPose!==pose)||(name==='flowers'&&garden!==nextGarden)||(name==='room'&&decor!==nextRoom)){
        upload(i,s,nextSail);
      }
      if(!count[i])return;
      locations.forEach((n,j)=>{g.enableVertexAttribArray(n);g.vertexAttribPointer(n,3,g.FLOAT,false,24,j*12);});
      if(actor){
        const diver=tideActor(s,c);projection(diver?.scale??(1-c.zoomIn*.24));
        // 独立人物深度层：相机转到屋后、花丛和前景路灯也不会吞掉主角。
        const p=s.furn[s.rest],a=p?p[2]*Math.PI/2:diver?.face??s.face;
        g.clear(g.DEPTH_BUFFER_BIT);g.uniform4f(cam,c.cx,c.cz,c.dist,p?s.rest===1?1.052:.625:diver?.y??.16+hop);
        g.uniform4f(model,p?p[0]:diver?.x??s.x,p?p[1]:diver?.z??s.z,Math.sin(a),Math.cos(a));
      }else if(fish){
        g.uniform1f(opacity,1);
        for(let n=+name.at(-1);n<c.ocean.school.fish.length;n+=3){
          const f=c.ocean.school.fish[n],[x,z]=toSea(0,f.x,f.z),a=Math.atan2(f.dx,f.dz)+.11*Math.sin(c.time*9+n);
          g.uniform4f(model,x,z,Math.sin(a),Math.cos(a));g.uniform4f(cam,c.cx,c.cz,c.dist,.356+.029*Math.sin(n+c.time*4));
          g.drawArrays(g.TRIANGLES,0,count[i]);
        }
        g.uniform4f(cam,c.cx,c.cz,c.dist,0);return;
      }else if(name==='ship'){
        g.uniform4f(model,1.33+(1-c.ship)*4.86,12.01,0,1);g.uniform4f(cam,c.cx,c.cz,c.dist,.061*Math.sin(c.time*2));
      }else {g.uniform4f(cam,c.cx,c.cz,c.dist,0);g.uniform4f(model,0,0,0,1);}
      const ranges=batches[i]?visibleRuns(batches[i],c,bounds,spans):null;
      const submit=()=>{
        if(!ranges){g.drawArrays(g.TRIANGLES,0,count[i]);return;}
        for(let k=0;k<ranges.length;k+=2)g.drawArrays(g.TRIANGLES,ranges[k],ranges[k+1]-ranges[k]);
      };
      g.uniform1f(opacity,alpha);
      if(alpha<1){
        // 先只写深度，再混合最近表面，避免多层瓦片在渐隐中叠成不透明块。
        g.colorMask(false,false,false,false);submit();g.colorMask(true,true,true,true);
        g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);
      }
      submit();
      if(alpha<1)g.disable(g.BLEND);
    });
    pose=nextPose;decor=nextRoom;garden=nextGarden;if(c.zoomIn<1){craft=nextCraft;bay=nextBay;if(c.ship)sail=nextSail;}
  }
  return {draw,close(){objects.forEach(b=>g.deleteBuffer(b));g.deleteProgram(program);}};
}
