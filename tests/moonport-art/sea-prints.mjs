import {contact} from './sheet.mjs';
await contact(async page=>{
 const views=['street','garden','table','mail'];
 for(const [w,h]of [[844,390],[390,844],[1366,768]])for(const m of [2,3]){
  const list=views.flatMap(k=>['then','now'].map(tag=>`${tag}-${w}-${k}${m}`));
  const dw=Math.min(1024,w);await page('seaside-'+m+'-'+w,list,w===390?4:2,dw,Math.round(h*dw/w));
 }
 await page('harbour',views.flatMap(k=>[2,3].map(m=>`now-844-${k}${m}`)),2,844,390);
 await page('short',views.flatMap(k=>[2,3].map(m=>`now-568-${k}${m}`)),2,568,320);
});
