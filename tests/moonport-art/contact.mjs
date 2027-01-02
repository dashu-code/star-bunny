// 仅将完整的实机帧拼成核对页，不重绘 UI 或裁掉边缘。原尺寸帧仍在 VISUAL_OUT。
import {instruments} from './source.mjs';import {readFileSync,writeFileSync} from 'node:fs';import {join} from 'node:path';
const {browser,output}=await instruments(),b=await browser(844,390);
async function page(name,keys,cols,width,height){
 const raw=keys.map(k=>readFileSync(join(output,k+'.jpg')).toString('base64'));
 const data=await b.run(`(async()=>{
  const w=${width},h=${height},n=${cols},images=${JSON.stringify(raw)};
  const sheet=document.createElement('canvas');sheet.width=(w+10)*n-10;sheet.height=(h+10)*Math.ceil(images.length/n)-10;
  const g=sheet.getContext('2d');g.fillStyle='#0a2030';g.fillRect(0,0,sheet.width,sheet.height);
  g.imageSmoothingQuality='high';
  for(let i=0;i<images.length;i++){
   const pic=new Image();pic.src='data:image/jpeg;base64,'+images[i];await pic.decode();
   const scale=Math.min(w/pic.width,h/pic.height),dw=pic.width*scale,dh=pic.height*scale;
   g.drawImage(pic,(i%n)*(w+10)+(w-dw)/2,Math.floor(i/n)*(h+10)+(h-dh)/2,dw,dh);
  }
  return sheet.toDataURL('image/jpeg',.923).split(',')[1];
 })()`);
 writeFileSync(join(output,name+'.jpg'),Buffer.from(data,'base64'));console.log(name);
}
try{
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
}finally{await b.close()}
