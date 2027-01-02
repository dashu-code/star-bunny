// 独立经典入口；嵌入的是带透明通道的动作表，不在帧循环生成图片。
function moonDelivery(ctx,images){
 const sprites={};for(const key of ['catcher','valley']){
  const img=sprites[key]=new Image();img.decoding='sync';img.src=images[key];
 }
 const quiet=matchMedia('(prefers-reduced-motion: reduce)');
 const row=['star','rock','comet','carrot','magnet','slow','gem'];
 const ready=img=>img.complete&&img.naturalWidth>0;
 function scene(){
  if(!ready(sprites.valley))return false;
  ctx.drawImage(sprites.valley,0,0,480,720);return true;
 }
 function cargo(o){
  const n=row.indexOf(o.type);if(n<0||!ready(sprites.catcher))return false;
  const k=o.r/[51,49,39,49,43,47,49][n];
  ctx.save();ctx.translate(o.x,o.y);ctx.scale(k,k);
  if(n===2){ctx.rotate(-Math.atan2(o.vx,o.vy));ctx.translate(0,-10)}
  else if(n<2)ctx.rotate(quiet.matches?0:o.rot);
  else ctx.rotate(quiet.matches?0:Math.sin(o.rot)*.14);
  ctx.drawImage(sprites.catcher,128*n,196,128,132,-64,-68,128,132);ctx.restore();return true;
 }
 function courier(player,dir,dash,pointer){
  if(!ready(sprites.catcher))return false;
  const moving=player.vx!==0||(pointer!==null&&Math.abs(pointer-player.x)>4);
  const pose=dash?2:moving?1:0;
  // 原画每帧两次推进火焰采样，保留随机数消费次数，避免改变同种子落物顺序。
  const sparks=[Math.random(),Math.random()];
  ctx.save();ctx.scale(dir,1);
  if(!quiet.matches&&dash){
   ctx.fillStyle='#ffe99599';ctx.beginPath();ctx.moveTo(-15,1);ctx.lineTo(-74,10);ctx.lineTo(-13,15);ctx.fill();
  }
  for(let i=0;i<2;i++){
   const x=i*21-10.5;ctx.fillStyle='#ffc469';ctx.beginPath();ctx.ellipse(x,24,3,quiet.matches?6:5+4*sparks[i],.08,0,Math.PI*2);ctx.fill();
  }
  ctx.drawImage(sprites.catcher,pose*192,0,192,192,-31,-39,62,62);ctx.restore();return true;
 }
 // 竖向航线不拉伸。横握时利用两侧空位放计分和订单，窄屏保留原画布 HUD。
 const wide=matchMedia('(min-aspect-ratio: 3/2) and (min-width: 540px) and (min-height: 300px)');
 const rack=document.createElement('div');rack.className='orderRack';
 rack.innerHTML=`<section><small>星星积分</small><b></b><strong></strong><span></span><em></em></section>
 <section><small></small><b></b><progress max="1" value="0"></progress><strong></strong><span></span></section>`;
 ctx.canvas.closest('.app').append(rack);
 const [a,b]=rack.children;
 const write=(lane,i,v)=>{const tag=lane.children[i];if(tag.textContent!==v)tag.textContent=v};
 function tally(score,lives,combo,level,count,goal,seconds,cool,shield,magnet,slow){
  if(!wide.matches)return false;
  write(a,1,String(score));write(a,2,'♥'.repeat(Math.max(0,lives))+'♡'.repeat(Math.max(0,3-lives)));
  write(a,3,combo>1?`${combo} 连击   ×${1+Math.floor((combo-1)/5)}`:'');
  const tags=[];if(shield>0)tags.push(`盾 ${Math.ceil(shield)}s`);if(magnet>0)tags.push(`磁 ${Math.ceil(magnet)}s`);if(slow>0)tags.push(`缓 ${Math.ceil(slow)}s`);
  write(a,4,tags.join(' · '));write(b,0,'第 '+level+' 航段');write(b,1,`★ ${count} / ${goal}`);
  const fill=goal>0?Math.min(1,count/goal):0;if(b.children[2].value!==fill)b.children[2].value=fill;
  write(b,3,'还剩 '+Math.ceil(seconds)+' 秒');write(b,4,cool<=0?'冲刺就绪':'冲刺 '+cool.toFixed(1)+' 秒');return true;
 }
 return {scene,cargo,courier,tally};
}
