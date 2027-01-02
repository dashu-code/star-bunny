import {contact} from './sheet.mjs';
await contact(async page=>{
 for(const [w,h] of [[844,390],[390,844],[1366,768]]){
  const keys=['solo','practice','parcel','sky','versus','prepare','gates'];
  for(const [i,pages] of [keys.slice(0,4),keys.slice(4)].entries()){
   const tags=pages.flatMap(page=>['prior','next'].map(stage=>`${stage}-${page}-${w}`));
   await page((i?'matches':'studio')+'-'+w,tags,w===390?4:2,Math.min(w,1044),Math.round(h*Math.min(1,1044/w)));
  }
 }
 const units=['wires','lights','code','twins','trail','relays','tower','flash','cargo','quota','mines'];
 await page('materials',units.map(k=>'unit-844-'+k),2,792,366);
 for(const art of ['suit','hull'])await page(art+'-games',[0,1,2,3,5,6,7,8,4].map(k=>art+'-'+k),3,644,298);
});
