// 仅开发时运行；输出到指定空目录，不需要 npm、任何生图凭据或远程资源。
import {browser}from './edge.mjs';import{illustrate}from '../../src/ui/art-direction/illustrations.mjs';import{plates}from '../../src/ui/art-direction/sizes.mjs';
import{writeFileSync,mkdirSync,mkdtempSync,existsSync}from'node:fs';import{join}from'node:path';import{tmpdir}from'node:os';
const dest=process.argv[2]||mkdtempSync(join(tmpdir(),'Post-Paint-'));mkdirSync(dest,{recursive:true});console.log(dest);
const b=await browser(1000,770,false);try{
 for(const [key,[w,h]]of Object.entries(plates)){
  const file=join(dest,key+'.webp');if(existsSync(file))throw Error('请使用空目录');
  const raw=await b.run(`(()=>{const c=document.createElement('canvas');c.width=${w};c.height=${h};(${illustrate})(c,'${key}');const raw=c.toDataURL('image/webp',.91);document.body.append(c);return raw.split(',')[1]})()`);
  const bin=Buffer.from(raw,'base64');writeFileSync(file,bin);console.log(key,w,h,bin.length);
 }
 const sheet=await b.run(`(()=>{const c=document.createElement('canvas');c.width=1200;c.height=1650;const g=c.getContext('2d');g.fillStyle='#122a40';g.fillRect(0,0,c.width,c.height);const all=document.querySelectorAll('canvas');[[12,12,1176,412],[12,435,386,205],[407,435,386,205],[802,435,386,205],[12,652,1176,498],[12,1160,1176,470]].forEach(([x,y,w,h],i)=>{g.drawImage(all[i],x,y,w,h)});return c.toDataURL('image/jpeg',.95).split(',')[1]})()`);
 writeFileSync(join(dest,'proof.jpg'),Buffer.from(sheet,'base64'));
}finally{await b.close()}
