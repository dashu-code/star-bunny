import {instruments} from './source.mjs';
import {scene} from '../../src/ui/moonport-art/scenes.mjs';
import {writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {join} from 'node:path';import {tmpdir} from 'node:os';
const {illustrate,browser}=await instruments();
const dest=process.argv[2]||mkdtempSync(join(tmpdir(),'Post-Cards-'));
mkdirSync(dest,{recursive:true});console.log(dest);
const b=await browser(1366,900,false);
try{
 for(const key of ['solo','versus','squad','relax']){
  const data=await b.run(`(()=>{const c=document.createElement('canvas');c.width=768;c.height=516;
   (${illustrate})(c,p=>(${scene})('${key}',p));document.body.append(c);return c.toDataURL('image/webp',.87).split(',')[1]})()`);
  const bytes=Buffer.from(data,'base64');writeFileSync(join(dest,key+'.webp'),bytes,{flag:'wx'});console.log(key,bytes.length);
 }
 const sheet=await b.run(`(()=>{const c=document.createElement('canvas');c.width=1552;c.height=1048;const ctx=c.getContext('2d');ctx.fillStyle='#152c3c';ctx.fillRect(0,0,c.width,c.height);
  document.querySelectorAll('canvas').forEach((src,i)=>ctx.drawImage(src,i%2*784,Math.floor(i/2)*532));return c.toDataURL('image/jpeg',.96).split(',')[1]})()`);
 writeFileSync(join(dest,'sheet.jpg'),Buffer.from(sheet,'base64'),{flag:'wx'});
}finally{await b.close()}
