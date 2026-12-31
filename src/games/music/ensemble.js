// 原创节奏事件；不含乐曲采样。每个音只分给一席，交接判定必须前后两人都踩准。
const musicEnsemble=(()=>{
 // 单位为四分之一拍，负数为长按，绝对值为至下一声的间隔。
 const patterns=[[[4,4,-8,4,4,4,4],[8,4,4,-8,4,4]],[[4,2,2,-6,2,4,4,2,2,4],[2,4,2,4,-8,2,2,4,4]],[[3,3,2,-6,2,2,3,1,4,2,2,2],[2,1,3,2,4,-6,2,2,1,3,2,2,2]]];
 const windowAt=d=>[.192,.127,.094][d];
 function start(n,d,seed){
  const beat=60/[88,109,129][d],notes=[];let at=2.2,seat=seed%n;
  for(let bar=0;bar<8;bar++){
   const seq=patterns[d][(seed+bar+(bar>4?1:0))%2];
   for(const [j,span] of seq.entries()){
    const pass=j===0&&bar>0||d===2&&j===4;
    if(pass||j&&j%3===0)seat=(seat+1)%n;
    const hold=span<0?(-span-1.5)*beat/4:0;
    notes.push({i:seat,at,hold,pass,grade:0});at+=Math.abs(span)*beat/4;
   }
  }
  return {d,seed,notes,beat,t:0,duration:at+1,time:at+1,hits:0,noise:0,combo:0,chain:0,energy:0,passes:0,
   quota:[.54,.71,.81][d],crew:Array.from({length:n},()=>({pressed:false,holding:-1,offset:0,last:-1,word:'',at:-1,points:0}))};
 }
 function result(r,j,ok,word){
  const note=r.notes[j],p=r.crew[note.i];if(note.grade)return;
  note.grade=ok?1:-1;p.word=word;p.at=r.t;if(p.holding===j)p.holding=-1;
  if(ok){
   const linked=note.pass&&r.notes[j-1]?.grade===1;
   r.combo++;r.chain=Math.max(r.chain,r.combo);r.hits++;p.points+=word==='准'?10:7;
   if(linked){r.passes++;p.points+=5}
   r.energy=Math.min(100,r.energy+(linked?8:word==='准'?3:1));
  }else{r.combo=0;r.energy=Math.max(0,r.energy-7)}
 }
 function play(r,i,down,heard=r.t){
  const p=r.crew[i],win=windowAt(r.d);if(!p||r.done||p.pressed===down||!Number.isFinite(heard))return false;
  // 延迟容忍有界，时间以对方确实看到的拍面为准；不接受未来拍或重放旧命令。
  if(heard<r.t-.37||heard>r.t+.024||heard<p.last)return false;
  p.last=heard;p.pressed=down;
  const t=heard-p.offset;
  if(!down){
   if(p.holding<0)return true;const j=p.holding,n=r.notes[j],delta=t-n.at-n.hold;
   result(r,j,Math.abs(delta)<=win*1.3,delta< -win*.5?'早松':delta>win*.5?'晚松':'准');return true;
  }
  // 挑战档的短切分会让两个容差窗交叠。漏掉前音时不应吞掉下一次准拍。
  let j=-1,closest=win;
  for(let k=0;k<r.notes.length;k++){
   const a=r.notes[k];if(a.at>t+win)break;
   if(a.i!==i||a.grade)continue;const diff=Math.abs(t-a.at);
   if(diff<closest||diff===closest&&j<0){j=k;closest=diff}
  }
  if(j<0){r.combo=0;r.noise++;p.word='空拍';p.at=r.t;r.energy=Math.max(0,r.energy-9);return false}
  const note=r.notes[j],delta=t-note.at;
  if(note.hold){p.holding=j;p.word='长按';p.at=r.t}
  else result(r,j,true,Math.abs(delta)<win*.48?'准':delta>0?'晚':'早');return true;
 }
 function tick(r,dt){
  if(r.done)return;r.t+=dt;r.time=r.duration-r.t;const window=windowAt(r.d);
  for(let j=0;j<r.notes.length;j++){
   const a=r.notes[j];if(a.grade)continue;
   const p=r.crew[a.i],last=a.at+(p.holding===j?a.hold+window*.3:0)+window+.38+p.offset;
   if(r.t>last)result(r,j,false,'漏');
  }
  if(r.time<=0){
   const passes=r.notes.filter(n=>n.pass).length,ratio=(r.hits-r.noise*.75)/r.notes.length;
   r.done=ratio>=r.quota&&r.passes>=Math.ceil(passes*r.d*.28)&&r.energy>=r.d*12?1:-1;
  }
 }
 function bot(r,i){
  const p=r.crew[i];if(p.pressed){const n=r.notes[p.holding];if(!n||r.t>=n.at+n.hold)play(r,i,false);return}
  if(r.notes.some(n=>n.i===i&&!n.grade&&r.t>=n.at&&r.t<n.at+.06))play(r,i,true);
 }
 function calibrate(samples){
  const a=samples.filter(Number.isFinite).sort((a,b)=>a-b);return a.length<3?0:Math.max(-.14,Math.min(.14,a[a.length>>1]));
 }
 return {start,play,tick,bot,calibrate,patterns,windowAt};
})();
