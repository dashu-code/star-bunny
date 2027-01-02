import {contact} from './sheet.mjs';
await contact(async page=>{
 const images=[0,1,2,3,4,5];
 for(const [w,h] of [[844,390],[390,844],[1366,768]]){
  const front=['shelf','desk0','desk2','desk5'].flatMap(k=>['orig','crew'].map(t=>`${t}-${k}-${w}`));
  await page('counter-'+w,front,w===390?4:2,Math.min(w,1000),Math.round(h*Math.min(1,1000/w)));
  for(const [j,ids]of [[0,1,2],[3,4,5]].entries()){
   const keys=ids.flatMap(i=>['orig','crew'].map(t=>`${t}-field${i}-${w}`));
   await page('fields-'+j+'-'+w,keys,w===390?6:2,Math.min(w,1100),Math.round(h*Math.min(1,1100/w)));
  }
 }
 await page('six',images.map(i=>'filled-'+i),2,844,390);
 await page('signals',images.map(i=>'reaction-'+i),2,844,390);
 await page('four',images.slice(0,4).map(i=>'convoy-1-'+i),2,844,390);
});
