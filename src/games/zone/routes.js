// 三组真实长度的线路。每段：[起点、分岔、道岔扳手、短线折点、长线折点…]，
// 终点直接引用下一段起点，确保过闸连续。轨图本地只建一次，快照不携带采样点。
const zoneMaps=['交叉货场','环潮堤','双岔船坞'];
const zoneRadius=94,zoneSwitchRadius=46,zoneSpeed=137;
function zoneRail(points){
 const line=[];let total=0;
 function add(x,y){const p=line.at(-1);if(p)total+=Math.hypot(x-p.x,y-p.y);line.push({x,y,d:total})}
 add(...points[0]);
 for(let i=1;i<points.length-1;i++){
  const [x,y]=points[i],a=points[i-1],b=points[i+1];
  const inset=p=>Math.min(.38,74/Math.hypot(p[0]-x,p[1]-y)),k=inset(a),q=inset(b);
  for(let j=0;j<=8;j++){
   const t=j/8,u=k*(1-t)**2,v=q*t*t;
   add(x+(a[0]-x)*u+(b[0]-x)*v,y+(a[1]-y)*u+(b[1]-y)*v);
  }
 }
 add(...points.at(-1));return {line,total};
}
function zoneCourse(rows){
 return rows.map(([from,fork,pad,fast,...long],i)=>{
  const to=rows[(i+1)%rows.length][0],stem=zoneRail([from,fork]);
  const lanes=[[fast],long].map(bends=>zoneRail([fork,...bends,to]));
  // 垂足沿原干线，扳手收近但与独占半径始终隔开。不改岔口、里程、站速或时钟。
  const dx=fork[0]-from[0],dy=fork[1]-from[1];
  const t=Math.max(0,Math.min(1,((pad[0]-from[0])*dx+(pad[1]-from[1])*dy)/(dx*dx+dy*dy)));
  const x=from[0]+t*dx,y=from[1]+t*dy,k=154/Math.hypot(pad[0]-x,pad[1]-y);
  return {stem,lanes,pad:{x:x+(pad[0]-x)*k,y:y+(pad[1]-y)*k},gate:{x:to[0],y:to[1]}};
 });
}
const zoneAtlas=[
 // 交叉场：对角的直穿线和沿岸绕行线，斜切中庭可以迎击两次。
 zoneCourse([
  [[600,340],[802,420],[730,212],[890,452],[928,182],[1080,260]],
  [[996,468],[756,377],[873,220],[522,307],[565,502],[295,485]],
  [[204,212],[461,212],[383,411],[734,212],[618,489],[857,488]],
  [[996,212],[767,309],[862,500],[489,403],[553,177],[277,198]],
  [[204,468],[411,468],[315,260],[494,399],[650,504],[799,334]]
 ]),
 // 环堤：一对内外弧共用交接码头。守内弦能比绕外沿的站体先到对岸。
 zoneCourse([
  [[600,340],[600,518],[394,448],[811,471],[970,514],[1110,387]],
  [[952,322],[815,186],[1027,155],[595,243],[471,168],[292,178]],
  [[423,322],[303,480],[181,255],[514,474],[145,523],[442,536]],
  [[696,414],[886,467],[788,270],[736,360],[1090,386],[847,173]]
 ]),
 // 早锁、晚锁交替；船坞南北支线能预判直角拦截而非照追站尾。
 zoneCourse([
  [[600,340],[762,340],[655,147],[859,274],[866,502],[1082,470]],
  [[996,188],[638,191],[783,400],[385,191],[485,496],[185,492]],
  [[204,188],[208,363],[430,235],[361,443],[366,237],[735,249]],
  [[491,487],[868,487],[695,289],[695,394],[1090,308],[833,174]]
 ])
];
// 左右镜像只变换线路，不对任何一席改变速度、计分或控制方向。
const zoneReflect=p=>({...p,x:1200-p.x});
const zoneReverse=rail=>({total:rail.total,line:rail.line.map(zoneReflect)});
const zoneMirrors=zoneAtlas.map(track=>track.map(o=>({
 stem:zoneReverse(o.stem),lanes:o.lanes.map(zoneReverse),pad:zoneReflect(o.pad),gate:zoneReflect(o.gate)
})));
function zoneSegment(r){const track=(r.mirror?zoneMirrors:zoneAtlas)[r.map];return track[r.idx%track.length]}
function zoneLocation(rail,at){
 const pts=rail.line;let i=1;while(i<pts.length-1&&pts[i].d<at)i++;
 const a=pts[i-1],b=pts[i],t=Math.max(0,Math.min(1,(at-a.d)/(b.d-a.d||1)));
 return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
}
function zoneSpot(r,lead=0){
 const a=zoneSegment(r),d=r.dist+lead*zoneSpeed;
 return d<=a.stem.total?zoneLocation(a.stem,d):zoneLocation(a.lanes[r.lane],d-a.stem.total);
}
const zoneLock=r=>(zoneSegment(r).stem.total-r.dist)/zoneSpeed;
const zoneETA=r=>zoneLock(r)+zoneSegment(r).lanes[r.lane].total/zoneSpeed;
// 兼容回溯信标和旧入口；新视图和 AI 都按当前站体取点。
function station(n){const r=s.field;if(r.zones){const [x,y]=r.zones[n];return {x,y}}return zoneSpot(r)}
