import {launch,assert,wait,before,screens} from './edge.mjs';
for(const [w,h] of screens){
 const touch=w<1000,b=await launch('极夜疾驰-AI对战.html',w,h,touch);
 try{
  const pause=async()=>{await b.key('KeyP',true);await wait(620);await b.key('KeyP',false);await b.until('!document.querySelector("#shade").hidden')};
  await b.click('#start');await b.until('!document.querySelector("#stage").hidden');await wait(3510);
  const pos=await b.run(`(()=>{const r=document.querySelector('#field').getBoundingClientRect();return [r.x,r.y,r.width,r.height,document.querySelector('#rotate').getBoundingClientRect().height]})()`);
  console.log('AI',w,pos);
  if(w>h){
   if(touch&&process.argv.includes('--release')){await b.touchEvent('touchStart',[{x:w*.3,y:h*.6}]);await wait(290);await b.touchEvent('touchEnd',[])}
   else if(touch){await b.click('#rush')}
   else{await b.key('KeyD',true);await wait(380);await b.key('KeyD',false)}
  }
  await b.shot('stars-'+w);
  if(before)continue;
  if(w<h){await b.size(h,w);await wait(250);await b.shot('stars-rotate')}
  await pause();await b.click('#continue');await wait(2080);await pause();await b.click('#home');
  for(const k of [1,0]){
   await b.click('#modeLaunch');await b.click('[data-kind="'+k+'"]');await b.click('#loadDone');
   await b.click('#start');await wait(3460);
   const name=await b.run('document.querySelector("#modeName").textContent');
   assert.equal(name.includes('星核争夺'),!k);console.log('重进',w,k,name);
   if(w===1366)await b.shot('return-'+k);
   await pause();await b.click('#home');
  }
 }finally{await b.close()}
}
