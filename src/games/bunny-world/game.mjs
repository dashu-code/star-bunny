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
const extras=()=>({furn:[[5.27,-3.24,0],[8.77,-3.49,0],null,[4.76,-1.04,0]],rest:-1,
  paper:0,ink:0,letter:-1,post:[],album:[],exhibit:-1,stars:[]});
const validCard=i=>Number.isInteger(i)&&i>=0&&i<cards.length*seals.length;
function bounds(i,p){const [x,z,r]=p,[,w,d]=furniture[i];return r%2?[x,z,d,w]:[x,z,w,d];}
function obstacles(s){
  const list=Object.values(fixedObjects);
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
function stroll(x,z){
  x=clamp(x,-10.8,10.8);
  const bottom=Math.min(5.1,5.75-.019*x*x);
  const edge=Math.abs(x+7)<=2.42?-3.49:Math.abs(x)<=2.63?-3.04:Math.abs(x-7)<=2.48?-4.58:.6;
  return [x,clamp(z,edge,bottom)];
}
function openFloor(x,z,boxes){
  const [u,v]=stroll(x,z);if(x!==u||z!==v)return false;
  if(z>=.6)return true;
  if(x>4&&z>-.5&&Math.abs(x-7)>.74)return false;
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
// 点按时才建立由门槛、街口、家具四角组成的小型可见性图，不在逐帧循环搜索地图。
function route(s,goal,boxes=obstacles(s)){
  const start=[s.x,s.z];let end=stroll(...goal);
  if(!openFloor(...end,boxes)){
    let found;
    for(let r=.1;r<1.75&&!found;r+=.12)for(let j=0;j<24;j++){
      const q=[end[0]+Math.sin(j*Math.PI/12)*r,end[1]+Math.cos(j*Math.PI/12)*r];
      if(openFloor(...q,boxes)&&(!found||distance(q,start)<distance(found,start)))found=q;
    }
    if(!found)return [];end=found;
  }
  if(lineOpen(start,end,boxes))return [end];
  const via=[[-7,.89],[0,.89],[7,.89],[7,-.73],[7,-1.82],[7,-2.82],[5.4,.91],[8.6,.91],[-2.28,.86],[2.28,.86],[-4.94,.86],[-9.16,.86]];
  for(const [x,z,w,h] of boxes)for(const i of [-1,1])for(const j of [-1,1])via.push([x+i*(w/2+.29),z+j*(h/2+.29)]);
  const points=[start,end,...via.filter(a=>openFloor(...a,boxes))];
  const cost=points.map(()=>Infinity),prev=[],done=new Set();cost[0]=0;
  while(true){
    let i=-1;
    for(let j=0;j<points.length;j++)if(!done.has(j)&&cost[j]<(cost[i]??Infinity))i=j;
    if(i===-1)return [];
    if(i===1){const path=[];for(let j=1;j;j=prev[j])path.unshift(points[j]);return path;}
    done.add(i);
    for(let j=1;j<points.length;j++)if(!done.has(j)){
      const n=cost[i]+distance(points[i],points[j]);
      if(n<cost[j]&&lineOpen(points[i],points[j],boxes)){cost[j]=n;prev[j]=i;}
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
  if(op==='show'&&nearby(s,'mail')&&Number.isInteger(arg)&&finite(arg,-1,s.album.length-1)&&arg!==s.exhibit){s.exhibit=arg;return true;}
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
      if(!route({...s,furn:next},stops.vase).length)return false;
      s.furn=next;return true;
    }
  }
  return false;
}
function restore(d) {
  if(!d||d.version!==1||!Array.isArray(d.flowers)||d.flowers.length!==15||!d.flowers.every(n=>n===-1||colorId(n))||
    !Array.isArray(d.vase)||d.vase.length>3||!d.vase.every(colorId)||!(d.carry===-1||colorId(d.carry)))return null;
  const s=blank();
  for(const [k,a,b] of [['x',-10.8,10.8],['z',-4.58,5.1],['face',-Math.PI,Math.PI],['yaw',-7,7],['zoom',.75,1.6]])if(finite(d[k],a,b))s[k]=d[k];
  if(!loadExtras(s,d))return null;
  [s.x,s.z]=stroll(s.x,s.z);
  if(!openFloor(s.x,s.z,obstacles(s)))s.z=2;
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
function arrangement(s){return {furn:s.furn.slice(),paper:s.paper,ink:s.ink,letter:s.letter,post:s.post.slice(),album:s.album.slice(),exhibit:s.exhibit,stars:s.stars.slice(),flowers:s.flowers.slice(),meadow:s.meadow.slice(),carry:s.carry,vase:s.vase.slice()};}
function arrange(s,op,i) {
  if(op==='reset') {
    const walls=obstacles(extras());if(!openFloor(s.x,s.z,walls)||!route(s,[0,2],walls).length)return false;
    Object.assign(s,extras());s.flowers.fill(-1);s.meadow=[];s.carry=-1;s.vase=[];return true;}
  if(op==='vase'&&nearby(s,'vase')) {
    if(s.carry===-1) {if(!s.vase.length)return false;s.carry=s.vase.pop();}
    else {s.vase.push(s.carry);s.carry=s.vase.length>3?s.vase.shift():-1;}
    return true;
  }
  if(!['grow','move','clear'].includes(op))return localAction(s,op,i);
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
function camera(s,w,h) {
  // 镜头不读交互分区。靠近花园时沿小径连续取景，给手指和画笔留出空间。
  const t=clamp(1-Math.abs(s.x+7)/6,0,1),near=t*t*(3-2*t);
  const deep=smooth((1.94-s.z)/4),cabin=smooth((3.7-Math.abs(s.x-7))/1.7),court=smooth((3.8-Math.abs(s.x))/1.7);
  let cx=s.x-(s.x+7)*near*.64+deep*((7-s.x)*cabin-s.x*court)*.62;
  let cz=s.z-1.25-(1-near)*(1-deep)*.996-near*(.85+.56*(s.z-2))+deep*(cabin+court)*(.71-.044*s.z);
  const pitch=.735, sp=Math.sin(pitch), cp=Math.cos(pitch), sn=Math.sin(s.yaw),cs=Math.cos(s.yaw);
  const scale=Math.min(h/10.9,w/Math.min(22,Math.max(9,w/h*11)))*(1+.48*near+deep*(cabin+court)*(w<h?.32:.74));
  const focus=h*1.17,dist=focus/(scale*s.zoom),mid=h*.55;
  if(s.mode===3){
    // 极限缩放且镜头转向海边时，把焦点往角色收，不能让跟随偏移把脸推到屏幕外。
    const height=1.11,depth=dist-height*sp;
    const limit=t=>{const v=(t*h-mid)/focus;return (v*depth+height*cp)/(sp+v*cp);};
    const dx=s.x-cx,dz=s.z-cz,along=clamp(dx*sn+dz*cs,limit(.225),limit(.74));
    const margin=.304*w*(depth-along*cp)/focus,lateral=clamp(dx*cs-dz*sn,-margin,margin);
    cx=s.x-lateral*cs-along*sn;cz=s.z+lateral*sn-along*cs;
  }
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
  const raw=store.read('home',null),restored=restore(raw),s=restored||blank();
  const protectedSave=raw!==null&&!restored;
  root.classList.add('bw');
  root.innerHTML=`<style>
    main:has(>#localRoot.bw){width:min(1180px,96vw);margin:1.5vh auto}main:has(>.bw)>header h1{font-size:21px;letter-spacing:2px}main:has(>.bw)>header a{padding:7px 12px;font-size:14px}main:has(>.bw)>p{margin:7px 0;color:#cddaf8;font-size:14px}
    #localRoot.bw{padding:0;overflow:hidden;border:1px solid #4c6385;background:#101f36;border-radius:19px;box-shadow:0 14px 46px #080d2266}
    .bw .view{position:relative;height:clamp(310px,61vh,680px);isolation:isolate;background:linear-gradient(180deg,#22265e,#73569f 36%,#f795a0 58%,#345689 80%,#143d60);overflow:hidden;user-select:none;touch-action:none}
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
    .bw .swatch{background:var(--tone);min-width:34px;min-height:34px;padding:0;border-radius:50%;border:4px solid #0c192e;box-shadow:inset 0 -5px #12103224}
    .bw .swatch[aria-pressed=true]{outline:2px solid white;outline-offset:-2px;background:var(--tone);border-color:#0c192e}
    .bw .swatch[aria-pressed=true]:after{content:'✦';color:#161734;font-size:18px}.bw .swatch:focus-visible{box-shadow:0 0 0 3px #ffda84}
    .bw .plots{position:absolute;bottom:calc(100% + 6px);right:8px;display:grid;grid-template-columns:repeat(5,39px);touch-action:none;gap:4px;background:#101e35f2;border:1px solid #517899;padding:8px;border-radius:14px;box-shadow:0 8px 24px #12214550}
    .bw .plots button{font-size:21px;padding:0;line-height:1;color:var(--tone);touch-action:none}.bw .plots button.current{border-color:#fff5a3}
    .bw .clear{color:#ffc2ae}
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
  </style>
  <div class="view"><canvas class="sky"></canvas><canvas class="space" hidden></canvas><canvas class="ink" tabindex="0" aria-label="月港小径，点地面移动，进入花园按 G 定位画笔"></canvas>
    <div class="bar"><span class="tag"><b>✦</b> <span class="place"></span></span><div class="modes"><button data-mode="2">2D</button><button data-mode="3">3D</button></div></div>
    <div class="zoom" hidden><button data-turn="-1" aria-label="左转">↶</button><button data-turn="1" aria-label="右转">↷</button><button data-zoom="1" aria-label="放大">＋</button><button data-zoom="-1" aria-label="缩小">−</button></div>
  </div>
  <div class="dock">
    <div class="line"><span class="pocket"></span>
      <div class="walk" aria-label="步行前往"><button data-go="-1">花园</button><button data-go="0">月港广场</button><button data-go="1">海边小屋</button><button class="road">大道</button></div>
      <span class="save" role="status"></span></div>
    <div class="strip">
      <div class="garden" hidden>
        <div class="tools colors" role="group" aria-label="花色">${palette.map((c,i)=>`<button style="--tone:${c}" data-color="${i}" class="swatch" aria-label="${names[i]}" title="${i+1} · ${names[i]}"></button>`).join('')}</div>
        <div class="tools"><button data-tool="grow">种花</button><button data-tool="move">移植</button><button class="go take">抱起</button><button data-tool="walk">漫步</button><button class="grid" aria-expanded="false">排种</button></div>
        <div class="plots" hidden>${beds.map((_,i)=>`<button data-bed="${i}" aria-label="花格 ${i+1}"></button>`).join('')}</div>
      </div>
      <div class="context"></div>
      <div class="tools actions"><button class="go vase" hidden></button><button class="undo">撤销</button><button class="clear" hidden>清空花圃</button><button class="reset">重置家园</button></div>
    </div>
    <span class="help" aria-live="polite"></span>
  </div>`;
  const $=q=>root.querySelector(q), all=q=>[...root.querySelectorAll(q)];
  const canvas=$('.ink'),ctx=canvas.getContext('2d'),sky=$('.sky'),space=$('.space'),view=$('.view');
  let width=0,height=0,pixel=1,gl=null,dirty=true,changed=true,stopped=false,raf=0,saveTimer=0;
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
    $('.place').textContent=garden?'星露花园':inside(s)?'海边小屋':square(s)?'月港邮局广场':s.x>6.24&&s.x<7.76&&s.z<.6?'小屋门廊':'月港大道';
    $('.road').textContent=target?'停步':'大道';
    $('.garden').hidden=$('.clear').hidden=!garden;$('.vase').hidden=planner||s.rest!==-1||!nearby(s,'vase');
    $('.vase').textContent=s.carry>=0?'插进花瓶':'取出一枝';$('.vase').disabled=!s.vase.length&&s.carry<0;
    $('.pocket').textContent=s.carry>=0?'手捧 · '+names[s.carry]+'花':garden?'星露花园  /  '+names[s.shade]:s.letter>=0?'已盖戳 · '+cards[s.paper]:s.post.length?'信箱 · '+s.post.length+' 封待取':s.stars.length?'星灯 · '+s.stars.length+' / 7':'星际邮差  /  月港漫步';
    $('.take').disabled=s.carry>=0||!hasFlowers;$('.clear').disabled=!hasFlowers;$('.undo').disabled=!undo.length;
    const walk=s.mode===3?'点地面漫步 · 拖动画面转镜 · 滚轮缩放':'漫步中 · 选择种花再划过泥土，或按 G 进入画笔';
    const help=keyboard?'方向键移光标 · 空格点种或按住划种 · 1–5 换色 · M 移植 · Esc 漫步':
      tool==='move'?(s.carry<0?'点一朵花抱起，再点空地移植。':'点空地移植，点另一朵花交换，或带去小屋插瓶。'):
      tool==='walk'?walk:'在彩旗下点种或划种 · 换色重画 · G 键画笔'+(s.mode===3?' · 圃外拖动转镜':'');
    const guide=context();$('.help').textContent=flash||(garden?help:guide);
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
    if(op==='layout'||op==='reset'){stopWalk();boxes=obstacles(s);planner=false;preview=null;}
    if(before){undo.push(before);if(undo.length>32)undo.shift();}
    flash='';changed=dirty=true;
    if(brush){brush.wrote=true;if(brush.grid)update();}else{update();save();}
    return true;
  }
  function finish(){
    const wrote=brush?.wrote;brush=null;drag=null;
    if(wrote){update();save();}
  }
  // “去哪里”只产生步行路线；“做什么”必须在物件旁重新确认。
  let path=[],pending=-1,boxes=obstacles(s),onLight=-1,planner=false,chosen=0,preview=null,albumAt=0;
  const road=()=>[area(s)*7,2];
  const here=()=>[area(s),square(s),inGarden(s),inside(s),...['counter','post','vase','mail',0,1,2,3].map(id=>nearby(s,id))].join(':');
  function stopWalk(){
    target=null;path=[];pending=-1;
    for(const b of all('[data-going]'))b.removeAttribute('data-going');
  }
  function rise(){if(s.rest!==-1){s.rest=-1;changed=true;queueSave();}}
  function walkTo(p,destination){
    stopWalk();keyboard=false;flash='';showGrid(false);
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
    if(op==='rise')rest(-1);
    if(s.rest!==-1)return;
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
    const panel=$('.context');panel.replaceChildren();panel.hidden=inGarden(s);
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
    if(panel.hidden)return '';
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
      if(nearby(s,'mail')){
        if(s.post.length)button('取信 · '+s.post.length,'collect',true,undefined,s.album.length>=9);
        if(s.album.length){
          albumAt=clamp(albumAt,0,s.album.length-1);const id=s.album[albumAt],shown=s.exhibit===albumAt;
          card(id,true);button('相册 '+(albumAt+1)+'/'+s.album.length,'next',false,undefined,s.album.length===1);
          button(shown?'从墙上取下':'挂上墙','show',!s.post.length,shown?-1:albumAt);
          if(s.letter<0)button('取回重寄','repost',false,albumAt);
        }else if(!s.post.length)go('counter','去寄明信片');
        button('布置','plan');
        return s.album.length===9?'相册已满，取回一张可腾出位置。':s.album.length?cards[Math.floor(s.album[albumAt]/3)]+' · '+letters[Math.floor(s.album[albumAt]/3)]:'小屋信箱 · 只在你的设备上寄送与收藏';
      }
      const atTable=nearby(s,'vase');
      for(const [i,word] of [[0,'沙发'],[1,'床边']])if(s.furn[i]){
        if(nearby(s,i))button(i?'睡觉':'坐下',i?'sleep':'sit',!atTable);else go(i,word);
      }
      go('mail',s.post.length?'新信 '+s.post.length:'信箱');if(!atTable)go('vase','花桌');button('布置','plan');
      return atTable?'花桌 · 花瓶可放三枝，装满后交换最早的一枝。':'点家具走到旁边 · 沙发可坐，床可睡，窗前花桌可插花';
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
    go(s.letter<0?'counter':'post',s.letter<0?'寄明信片':'去投筒');go('lights','踩星灯');go('mail',s.post.length?'新信 '+s.post.length:'看信箱');
    return s.mode===3?'点地面行走，拖动转镜，滚轮缩放 · 方向键随时接管':'点地面 / WASD 漫步，靠近后按 F 互动 · 地点按钮带你走进去';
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
    onLight=lamp;dirty=true;queueSave();
  }
  function rotate(delta){s.yaw=(s.yaw+delta)%tau;dirty=true;queueSave();}
  function zoom(delta){s.zoom=clamp(s.zoom+delta,.75,1.6);dirty=true;queueSave();}
  function choose(n){s.shade=n;tool='grow';flash='';update();save();}
  on(root,'click',e=>{
    const b=e.target.closest('button');if(!b||drag)return;const d=b.dataset;
    finish();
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
      const was=undo.at(-1),rebuild=obstacles(was);
      if(!openFloor(s.x,s.z,rebuild)||!route(s,road(),rebuild).length)return say('先走到中间过道，给原家具留出位置。');
      stopWalk();planner=false;preview=null;s.rest=-1;Object.assign(s,undo.pop());boxes=rebuild;
      changed=true;say('已撤销上一步布置。');save();
    }
    if(b.matches('.clear')&&confirm('清空花圃？保留手中花和花瓶，清空仍可撤销。'))edit('clear');
    if(b.matches('.reset')&&confirm('重置花园、花瓶、家具、邮片和星灯？仍可撤销。')&&!edit('reset'))say('先走到中间过道，再重置家具。');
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
    const p=inGarden(s)&&tool!=='walk'?gardenHit(cam,u,v):null;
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
    const {u,v,cam}=location(e),p=cam.ground(u,v);
    if(s.rest!==-1){rest(-1);return;}
    if(planner&&chosen!==-1){
      const [x,z]=cam.ground(u,v,.15);
      preview=[Math.round(x*20)/20,Math.round(z*20)/20,preview?.[2]||0];flash='';update();return;
    }
    // 空地优先用地面反投影。物件的上半部分也可以作为步行目的地，不会远程操作。
    const items=[['post',1.04],['counter',.65],['vase',1.02],['mail',.72],[0,.53],[1,.43],[2,.38],[3,.91]];
    for(const [id,y] of items){
      if(!fixedObjects[id]&&(!s.furn[id]||!inside(s)))continue;
      const [x,z,w,d]=fixedObjects[id]||bounds(id,s.furn[id]);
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
    walkTo(p);
  });
  for(const type of ['pointercancel','lostpointercapture'])on(root,type,e=>{if(drag?.id===e.pointerId)finish();});
  on(canvas,'wheel',e=>{if(s.mode===3){e.preventDefault();if(!drag)zoom(-Math.sign(e.deltaY)*.1);}});
  on(window,'keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||drag)return;
    const k=e.key.toLowerCase(),garden=inGarden(s);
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
      e.preventDefault();if(keyboard||target||planner||s.rest!==-1){finish();rise();planner=false;preview=null;walkTo(null);}held.add(k);
    }else if(k===' '&&e.target.tagName!=='BUTTON'){
      e.preventDefault();if(e.repeat)return;
      if(!garden)interact();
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
  onLight=square(s)?lights.findIndex(p=>distance(p,[s.x,s.z])<.36):-1;
  // 先将不会变化的岛屿和建筑绘制到一张有限大小的离屏画布。
  // 只随 2D 首次使用/尺寸改变重建；花、瓶、前景遮挡和角色仍逐帧分层。
  let island=null,canopy=null;
  function drawFlat(cam,hop){
    const k=Math.min(96,Math.ceil(1.74*pixel*camera({...s,x:0,z:2},width,height).scale));
    if(!island||island.width!==30*k){
      island=document.createElement('canvas');island.width=30*k;island.height=16*k;
      const project=(x,z)=>[(15+x)*k,(8+.64*z)*k];
      drawGarden(island.getContext('2d'),{project,scale:k},s,0,true);
      // 瓦顶整层一次混合。逐片设置透明度会让重叠部位无法按同样的曲线退隐。
      canopy=document.createElement('canvas');canopy.width=6*k;canopy.height=7*k;
      drawGarden(canopy.getContext('2d'),{project:()=>[3*k,6.4*k],scale:k},s,0,'roof');
    }
    const [x,z]=cam.project(0,0);
    ctx.drawImage(island,x-15*cam.scale,z-8*cam.scale,30*cam.scale,16*cam.scale);
    drawGarden(ctx,cam,s,hop,false,canopy);
  }
  function frame(t){
    const dt=clamp((t-previous)/1000,0,.06);previous=t;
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
    if(flash&&t>until){flash='';update();}
    const moving=!!len&&!reduced.matches;
    const hop=moving ? .105*Math.abs(Math.sin(t/118)):0;
    if(walked&&!moving)dirty=true;walked=moving;
    if(dirty){
      const cam=camera(s,width,height);
      ctx.clearRect(0,0,width,height);
      if(s.mode===3)gl.draw(cam,s,changed,hop);else drawFlat(cam,hop);
      marker(ctx,cam,s,path.at(-1)||target,planner,chosen,preview);
      if(keyboard&&inGarden(s)){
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
  return ()=>{stopped=true;finish();events.abort();watcher.disconnect();cancelAnimationFrame(raf);if(saveTimer)save();island=canopy=null;gl?.close();};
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
  const layers=[];let drawPlayer;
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
    sprite(0,-1.47,()=>{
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
      if(id!==undefined){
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
      if(s.post.length){envelope(0,-1.13,.285);star(.29,-1.32,.161,'#fff9ac');}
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
    const seat=s.furn[s.rest];
    drawPlayer=()=>sprite(seat?seat[0]:s.x,seat?seat[1]+.06:s.z,()=>{
      if(!seat){shadow(.59);c.translate(0,-hop);}
      else if(s.rest===0){c.translate(0,-.08);c.scale(.87,.71);}
      else{c.translate(0,-.167);c.rotate(-seat[2]*Math.PI/2);c.translate(0,.55);c.scale(.72,.639);}
      const lean=seat?0:Math.sin(s.face)*.11;
      for(const d of [-1,1]){
        oval(d*.26,-.1,.2,.14,'#ffe5dc');oval(d*.27,-1.42,.15,.48,'#fff4e9',d*.16);oval(d*.27,-1.46,.075,.31,'#ffa4b1',d*.16);
      }
      oval(0,-.45,.46,.44,'#316aa1');box(-.36,-.35,.65,.19,'#f39a55');oval(0,-.93,.55,.49,fade(-1.4,1,'#fffefa','#ffe4da'));
      for(const d of [-1,1]){oval(d*.18+lean,-.98,s.rest===1?.078:.047,s.rest===1?.019:.077,'#302d4e');oval(d*.32+lean,-.83,.083,.043,'#ffafb5');}
      oval(lean,-.87,.046,.032,'#b46572');box(-.53,-1.37,1.06,.11,'#295a98');oval(0,-1.45,.45,.137,'#578bc9');star(0,-1.41,.109,'#ffdd77');
      box(-.55,-.7,1.1,.15,'#ef5c66',.08);box(-.46,-.68,.22,.38,'#f77565');
      if(s.rest===1){box(-.72,-.62,1.44,.75,'#9c89ce',.13);star(0,-.29,.221,'#ffdf91');}
      if(s.carry>=0)flower(s.carry,.46,-.2,.9);
    });
  }
  layers.sort((a,b)=>a.z-b.z).forEach(item=>item.draw());
  if(!background&&reveal(s)<1){
    const [x,y]=project(7,.02);c.save();c.globalAlpha=1-reveal(s);
    c.drawImage(canopy,x-3*k,y-6.4*k,6*k,7*k);c.restore();
  }
  drawPlayer?.();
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
    if(id!==undefined){
      const [,low,hill]=skies[type];cube(7,1.69,-4.61,1.424,.531,.055,low);
      round(6.78+type*.13,1.923,-4.554,.191,.188,.036,'#fff1ae');
      for(const d of [-1,1])round(7+d*.349,1.649,-4.554,.359,.172,.053,hill);
      cube(7.516,2.126,-4.555,.213,.219,.055,'#ffe9b6');round(7.516,2.126,-4.517,.087,.084,.03,['#bf4a56','#b44e8a','#e97257'][id%3]);
    }else{round(7,1.89,-4.592,.303,.303,.082,'#ffca81');round(7.096,1.973,-4.534,.231,.238,.065,'#594b7b');}
    for(let j=0;j<7;j++)round(6.38+(j*17%13)*.092,2.042+(j*3%7)*.041,-4.57,.032,.032,.021,'#fff7ce',6,3);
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
  attach(g.FRAGMENT_SHADER,`precision mediump float;varying vec3 color;uniform float opacity;void main(){gl_FragColor=vec4(color,opacity);}`);
  g.linkProgram(program);if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error('3D 链接失败');
  g.useProgram(program);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
  const locations=['position','tint'].map(n=>g.getAttribLocation(program,n));
  const [view,cam,model,screen]=['view','cam','model','screen'].map(n=>g.getUniformLocation(program,n));
  // 地形和可退隐的前墙独立常驻。房间、星灯仅在布置变化时上传；花按花色复用局部网格。
  const layers=['land','room','flowers','cover','actor'];
  const objects=layers.map(()=>g.createBuffer()),count=[],opacity=g.getUniformLocation(program,'opacity');
  let decor='',pose='',garden='';
  function draw(c,s,changed,hop){
    g.viewport(0,0,canvas.width,canvas.height);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
    g.uniform4f(view,c.sn,c.cs,c.sp,c.cp);g.uniform4f(cam,c.cx,c.cz,c.dist,0);
    g.uniform4f(screen,2*c.focus/c.w,2*c.focus/c.h,1-2*c.mid/c.h,0);
    const nextRoom=changed?JSON.stringify([s.furn,s.post.length,s.album[s.exhibit],s.stars]):decor;
    const nextGarden=changed?JSON.stringify([s.vase,s.meadow,s.flowers]):garden;
    const nextPose=s.carry+':'+s.rest;
    objects.forEach((buffer,i)=>{
      const name=layers[i],actor=name==='actor',alpha=name==='cover'?1-reveal(s):1;
      if(alpha<=0)return;
      g.bindBuffer(g.ARRAY_BUFFER,buffer);
      if(count[i]===undefined||(actor&&nextPose!==pose)||(name==='flowers'&&garden!==nextGarden)||(name==='room'&&decor!==nextRoom)){
        const data=mesh(s,actor,name);count[i]=data.length/6;
        g.bufferData(g.ARRAY_BUFFER,data,name==='flowers'||name==='room'?g.DYNAMIC_DRAW:g.STATIC_DRAW);
      }
      if(!count[i])return;
      locations.forEach((n,j)=>{g.enableVertexAttribArray(n);g.vertexAttribPointer(n,3,g.FLOAT,false,24,j*12);});
      if(actor){
        // 独立人物深度层：相机转到屋后、花丛和前景路灯也不会吞掉主角。
        const p=s.furn[s.rest],a=p?p[2]*Math.PI/2:s.face;
        g.clear(g.DEPTH_BUFFER_BIT);g.uniform4f(cam,c.cx,c.cz,c.dist,p?s.rest===1?1.052:.625:.16+hop);
        g.uniform4f(model,p?p[0]:s.x,p?p[1]:s.z,Math.sin(a),Math.cos(a));
      }else g.uniform4f(model,0,0,0,1);
      g.uniform1f(opacity,alpha);
      if(alpha<1){
        // 先只写深度，再混合最近表面，避免多层瓦片在渐隐中叠成不透明块。
        g.colorMask(false,false,false,false);g.drawArrays(g.TRIANGLES,0,count[i]);g.colorMask(true,true,true,true);
        g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);
      }
      g.drawArrays(g.TRIANGLES,0,count[i]);if(alpha<1)g.disable(g.BLEND);
    });
    pose=nextPose;decor=nextRoom;garden=nextGarden;
  }
  return {draw,close(){objects.forEach(b=>g.deleteBuffer(b));g.deleteProgram(program);}};
}
