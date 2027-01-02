// 仅将完整的实机帧拼成核对页，不重绘 UI 或裁掉边缘。原尺寸帧仍在 VISUAL_OUT。
import {instruments} from './source.mjs';import {readFileSync,writeFileSync} from 'node:fs';import {join} from 'node:path';
export async function contact(work){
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
 try{await work(page)}finally{await b.close()}
}
