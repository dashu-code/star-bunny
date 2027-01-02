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
}finally{await b.close()}
