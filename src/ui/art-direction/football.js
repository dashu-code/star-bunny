// 独立的视图记忆。只看已经发生的速度、方向与比分变化，不写球、人物或房间状态。
const postQuiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
const postTouch=matchMedia('(pointer:coarse)').matches;
const postImages={};let postGame,postDecoded=false;
// 静止时共用一张网格路径；只有入网的那一侧在 0.95 秒内重建。
function postWeave(y0,bow){
 const mesh=new Path2D(),dent=y=>bow*Math.max(0,1-Math.abs(y-y0)/102);
 for(let j=0;j<5;j++){
  const u=(j+1)/6;mesh.moveTo(43,232);
  for(let y=240;y<448;y+=8)mesh.lineTo(43-(39+dent(y))*u*Math.min(1,(y-231)/36,(449-y)/36),y);
  mesh.lineTo(43,448);
 }
 for(let y=244;y<448;y+=17){mesh.moveTo(43,y);mesh.quadraticCurveTo(24,y+5,4-dent(y),y+1)}
 return mesh;
}
let postStill;
function postPitchReady(){
 if(s.rule!==6||s.ot)return false;
 if(postDecoded)return true;
 for(const name of ['pitch','squad'])if(!postImages[name]){
  const img=postImages[name]=new Image();img.decoding='async';img.src=postArt[name];
 }
 return postDecoded=Object.values(postImages).every(img=>img.complete&&img.naturalWidth>0);
}
function postGround(t){
 if(!postPitchReady())return false;
 const r=s.field,b=r.ball,key=s.matchId+'-'+s.round;
 if(!postGame||postGame.key!==key||s.t>postGame.remain+.5){
  postGame={key,score:r.goals.slice(),remain:s.t,actors:[{},{}],ball:{...b},net:null,wall:null};
 }
 const v=postGame,last=v.ball;
 for(let i=0;i<2;i++)if(r.goals[i]>v.score[i]){
  // kickoff 会在同一步回中圈，因此命中高度由上一帧的球与球门交线推算。
  const line=i?43:1157,dy=last.vx?(line-last.x)*last.vy/last.vx:0;
  v.net={side:1-i,t,y:clamp(last.y+dy,237,443)};v.score[i]=r.goals[i];
 }
 if(!r.serve){
  if(last.vy*b.vy<0&&(b.y<145||b.y>535))v.wall={x:b.x,y:b.y<340?119:561,t,angle:0};
  if(last.vx*b.vx<0&&(b.x<85||b.x>1115))v.wall={x:b.x<600?43:1157,y:b.y,t,angle:Math.PI/2};
 }
 v.remain=s.t;Object.assign(last,b);
 g.drawImage(postImages.pitch,0,84,1200,508);
 for(let i=0;i<2;i++){
  const teamInk=i?'#fb9261':'#97f3ff',net=v.net,age=net&&net.side===i?t-net.t:2;
  const bow=age>.95||postQuiet?0:20*Math.exp(-age*4)*Math.sin(age*21);
  g.save();if(i){g.translate(W,0);g.scale(-1,1)}
  // 两侧分别用三角旗和菱形旗，灰度下仍与球员标志对应。
  path('M43 232Q0 228 2 293L2 392Q1 452 43 448Z','#142e45e5','#203544',5);
  postStill??=postWeave(340,0);
  path(bow?postWeave(net.y,bow):postStill,null,'#d4ebdcb9',1.6);
  path(i?'M24 198l10 10-10 10-10 -10Z':'M24 198L35 217H13Z',teamInk,'#142e45',3);
  path('M47 230Q6 218 4 269M4 411Q6 462 47 450',null,'#112a3c',13);
  path('M47 230Q6 218 4 269M4 411Q6 462 47 450',null,teamInk,8);
  for(const y of [232,448]){disk(43,y+3,9,'#112b42');disk(43,y,8,teamInk,'#122b37',2);disk(42,y-2,4,'#fff0ce')}
  // 开球时球已回中圈。只压出网兜折线，缩短近网反馈；静态模式不弹动。
  if(age>=0&&age<.34){
   const k=postQuiet?0:age/.34;
   g.save();g.translate(14,net.y);g.globalAlpha=1-k;
   path('M17 -23L3 0L17 23',null,'#fff1c2',postQuiet?3:4);
   if(!postQuiet)for(const dy of [-1,1]){
    const v=dy*(14+18*k);path(`M15 ${v}l8 ${dy*6}l-10 -1Z`,'#ffcc71');
   }
   g.restore();
  }
  g.restore();
 }
 if(v.wall&&t-v.wall.t<.23&&!postQuiet){
  const a=v.wall,k=(t-a.t)/.23;local(a.x,a.y,a.angle,1,()=>{
   g.globalAlpha=1-k;const size=12+k*32;rr(-size,-3,size*2,6,3,'#fff1b6');
   for(let i=0;i<4;i++)disk((i-1.5)*size*.54,(i%2?1:-1)*k*17,3,'#ffc569');
  });
 }
 return true;
}
function postPlayer(p,i,t){
 if(!postGame||!postPitchReady())return false;
 const state=postGame.actors[i],speed=Math.hypot(p.vx,p.vy),dir=Math.abs(p.vx)>20?Math.sign(p.vx):p.face||state.facing||(i?-1:1);
 if(state.speed>170&&(speed<35||dir!==state.facing)&&!p.burst)state.stop=t;
 if(state.speed<55&&speed>130)state.go=t;
 const slide=t-state.stop<.17&&!s.field.serve,run=speed>35,pose=p.burst||p.guard&&run?3:slide?2:run?1:0;
 state.speed=speed;state.facing=dir;state.pose=pose;
 // 独立 AI 关卡的八款机身由 ship → hull(look(i)) 画；兔兔图集只适用于双人入口。
 if(vectorGame)return false;
 const bob=postQuiet?0:run&&!slide&&!p.burst?Math.sin(t*19)*2:0;
 const spin=postQuiet?0:pose===3?clamp(p.vy*.0005,-.42,.42)*dir:slide?-.08:t-state.go<.17?.17:0;
 const c=team[i],x=p.x,y=p.y;
 if(p.mag){g.save();g.setLineDash([6,9]);disk(x,y,157,'#c9ebbc09','#cee49ab9',1.8);g.restore()}
 oval(x+3,y+23,pose===3?36:23,8,'#0a223ea0');
 if(p.guard){disk(x,y,46,'#a5e1ec26','#d6eee4',3);if(p.guard>=.75)disk(x,y,50,null,'#ffe481',3)}
 if(p.burst||slide){for(let j=-1;j<2;j++)oval(x-dir*(28+j*9),y+16+j*3,8,3,'#fce0afaa')}
 g.save();g.translate(x,y+bob);g.scale(dir,1);g.rotate(p.stun&&!postQuiet?Math.sin(t*27)*.18:spin);
 if(p.immune&&!p.stun)g.globalAlpha=.8;
 g.drawImage(postImages.squad,pose*240,i*240,240,240,-43,-47,86,86);
 const k=look(i),skin=looks[k];
 // 头饰跟随四个姿态中的面罩中心，急停时头部在后，而非躯干正上方。
 const [hx,hy]=[[3,-11],[3,-11],[-6,-5],[10,0]][pose];
 local(hx,hy,pose===2?-.22:0,.213,()=>headgear(k,skin[1],skin[2],'#1a364b'));
 g.restore();
 const tag=p.stun?'眩晕':namedDuel?shortName(names[i]):i===me?'你':(i+1)+'P';
 const w=Math.max(52,Array.from(tag).length*14+29),left=clamp(x,w/2+4,W-w/2-4);
 const ball=s.field.ball,above=y-57,below=y+47;
 let top=y<158?below:above;
 if(Math.abs(left-ball.x)<w/2+24&&Math.abs(top-ball.y)<36){
  if(top===above&&below<578)top=below;
  else if(top===below&&above>95)top=above;
 }
 rr(left-w/2,top-11,w,22,4,'#0d2b3c',c,1.7);text((i?'◆ ':'▲ ')+tag,left,top+1,14,'#fff3d6');
 return true;
}
// 仅去掉球赛动作产生的浮字。保留顶部原比分提示、抢断、技能及其他模式。
function postHideEcho(txt){return s.rule===6&&!s.ot&&/^(?:进球 \+\d+|射门！?|强射)$/.test(txt)}
function postBall(b){
 if(!postGame||!postPitchReady())return false;
 const speed=Math.hypot(b.vx,b.vy),distance=clamp(speed/1200,0,1);
 oval(b.x+4,b.y+17+distance*5,21,8,'#102a3c92');
 local(b.x,b.y,(b.x+b.y)/29,1,()=>{
  disk(0,0,23,'#fff6cf','#132a3d',2.4);
  g.drawImage(postImages.squad,960,0,240,240,-26.5,-26.5,53,53);
 });return true;
}
// 旧版开启赛后嘲讽时会把整个 footer 隐藏，连未 hidden 的原返回入口也一起消失。
// 球赛结算时把同一个链接借给顶部工具栏，再战即归位。不创建新路由、不越过好友大厅托管。
function postResultExit(){
 const link=$('hubBack');if(!link||friendRoom)return;
 const result=s.rule===6&&s.mode==='result'&&openMic;
 const target=document.querySelector(result?'main header':'footer');
 if(link.parentElement!==target){if(result)target.prepend(link);else target.append(link)}
}
