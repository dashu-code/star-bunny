// 不装配游戏调试口；同一入口同一席位，常规菜单选人，实帧读画布。
import {watchCountdown} from './countdown.mjs';
import {assemble} from './assemble.mjs';
import {browser,wait,assert,file,output} from './edge.mjs';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
const dir=process.argv[2]||assemble(),b=await browser(1366,768,false),all=[],samples=[],poses=[];
const record=()=>writeFileSync(join(output,'poses.json'),JSON.stringify(poses,null,1)+'\n');
// 按头像中心裁剪，舍去名牌和远处背景；AI 尾焰根部仍进入左/右边缘。再比较固定的画外草皮，防机位变更造成假阳性。
const crop=`(()=>{
 const c=document.querySelector('#field'),g=c.getContext('2d');if(c.width!==1200||c.height!==660||window.qa)throw Error('机位或探针');
 const enc=d=>btoa(String.fromCharCode(...d));
 return [264,936].map(x=>{
  const patch=document.createElement('canvas');patch.width=patch.height=80;
  patch.getContext('2d').drawImage(c,x-40,308,80,80,0,0,80,80);
  return {patch:patch.toDataURL(),body:enc(g.getImageData(x-23,318,46,51).data),grass:enc(g.getImageData(x-20,415,40,7).data)};
 });
})()`;
function pixels(a,b){
 const points=[];
 for(let i=0;i<a.length;i+=4){
  const diff=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
  if(diff>36)points.push([i/4%46,Math.floor(i/184),diff]);
 }
 return points;
}
const delta=(a,b)=>pixels(a,b).length;
function verify(frame,ai){
 assert.equal(frame.count,2);assert.equal(frame.pitch,1);assert.equal(frame.ball,1);
 if(ai){
  assert.deepEqual(frame.jets.map(j=>j[0]).sort(),[264,264,264,264,936,936,936,936]);
  assert.equal(new Set(frame.jets.map(j=>j[1])).size,1);assert(frame.jets[0][1]>=35.98);
 }else assert.deepEqual(frame.poses.sort((a,b)=>a[1]-b[1]),[[0,0,264,348,1,0],[0,1,936,348,-1,0]]);
}
try{
 for(const ai of [true,false]){
  const series=[[],[]],name=ai?'AI':'双人';
  for(const k of [0,1,2,3,4,5,6,7,0]){
   await b.goto(file(dir,+ai,ai?'':'#duel/6'));
   await b.click('#modeLaunch');await b.click('#circuitList button[data-kind="6"]');
   for(const [who,num] of [['mineTab',k],['botTab',7-k]]){
    await b.click('#'+who);const btn=`#paintList button:nth-child(${num+1})`;await b.click(btn);
    await b.until(`document.querySelector('${btn}').getAttribute('aria-pressed')==='true'`);
   }
   await b.click('#loadDone');
   await b.run(`(${watchCountdown})(${ai},()=>${crop})`);
   await b.click(ai?'#start':'#go');await wait(565);
   // 保留旧固定延时的读数作对照，不用它决定是否换姿态或再试一次。
   const legacy=await b.run(`({frame:countdownSample.last,read:${crop}})`);
   await b.until('!!countdownSample.fixed||countdownSample.last?.count===1',4000);
   const {first,fixed,last}=await b.run('countdownSample');
   poses.push({name,k,first,legacy:legacy.frame,aligned:fixed?.info,last});record();
   assert(fixed,'倒数 2 时未观测到指定姿态');verify(fixed.info,ai);
   if(process.argv[2]){assert.equal(first.pitch,1,'合看首帧未铺草皮');assert.equal(first.ball,1)}
   for(const [i,p]of fixed.read.entries())series[i].push({patch:p.patch,body:Buffer.from(p.body,'base64'),grass:p.grass,legacy:Buffer.from(legacy.read[i].body,'base64')});
  }
  for(const [seat,r] of series.entries()){
   const again=r.pop();poses.push({name,seat,legacyDelta:pixels(again.legacy,r[0].legacy),alignedDelta:pixels(again.body,r[0].body)});record();
   assert.equal(delta(again.body,r[0].body),0,'复选同一外观需一致');
   assert.equal(new Set(r.map(v=>v.grass)).size,1,'背景要相同');
   if(seat)r.reverse();const diffs=[];
   for(let i=0;i<8;i++)for(let j=0;j<i;j++)diffs.push([j,i,delta(r[i].body,r[j].body)]);
   const min=Math.min(...diffs.map(d=>d[2]));console.log(name,seat,min);assert.ok(min>14,'出现不可分辨外观');
   samples.push({name,seat,min,diffs});all.push(r.map(v=>v.patch));
  }
 }
 const image=await b.run(`(async()=>{const c=document.createElement('canvas'),g=c.getContext('2d');c.width=1356;c.height=741;g.fillStyle='#102333';g.fillRect(0,0,1356,741);g.font='bold 18px system-ui';g.fillStyle='#fff0d6';
 for(const [row,line]of ${JSON.stringify(all)}.entries()){
  g.fillText(['独立 AI · 本人','独立 AI · 对手','双人入口 · 本人','双人入口 · 对手'][row],10,28+row*183);
  for(const [i,src]of line.entries()){const img=new Image();img.src=src;await img.decode();g.drawImage(img,17+i*168,33+row*183,150,150)}
 }return c.toDataURL('image/jpeg',.96).split(',')[1]})()`);
 writeFileSync(join(output,'skins.jpg'),Buffer.from(image,'base64'));writeFileSync(join(output,'skins.json'),JSON.stringify(samples)+'\n');
}finally{await b.close()}
