import {launch,assert,wait,before,screens} from './edge.mjs';
for(const [w,h] of [...screens,[1920,1080]]){
 const touch=w<1000,b=await launch('经典单人.html',w,h,touch);
 try{
  const bounds=await b.run(`(()=>{const r=game.getBoundingClientRect(),a=hubBack.getBoundingClientRect();return [r.width,r.height,a.x,a.y,a.height]})()`);
  console.log(w,h,bounds);
  if(!before){
   if(!touch)assert.ok(bounds[0]>=w*.6);
   assert.deepEqual(bounds.slice(2),touch?[12,12,44]:[16,16,44]);
  }
  if(!before&&w!==1920)await b.shot('launch-'+w);
  if(before)await b.run('document.querySelector("#start").click()');else await b.click('#start');
  await b.until('document.querySelector(".shade.hidden")');
  await wait(1830);
  if(!before){
   assert.equal(await b.run('!!hubBack.getClientRects().length'),false);
   if(touch){
    const p=await b.run(`(()=>{const r=game.getBoundingClientRect();return {x:r.x+18,y:r.y+r.height*.7}})()`);
    await b.touchEvent('touchStart',[p]);await wait(360);await b.touchEvent('touchEnd',[]);
    await b.click('#dash');
   }else {await b.key('KeyD',true);await wait(270);await b.key('KeyD',false)}
  }
  await b.shot('classic-'+w);
  if(before)continue;
  if(touch){await b.size(h,w);await b.click('#left');await b.click('#right')}
  await b.key('KeyP',true);await wait(610);await b.key('KeyP',false);await b.until('!document.querySelector(".shade.hidden")');
  await b.click('#start');await b.until('document.querySelector(".shade.hidden")');
  await b.key('KeyP',true);await wait(610);await b.key('KeyP',false);await b.click('#hubBack');await b.until('location.hash==="#home"');
 }finally{await b.close()}
}
