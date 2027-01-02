import {instruments} from './source.mjs';import {single} from '../../src/ui/moonport-art/single.mjs';
import {writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';import {join} from 'node:path';import {tmpdir} from 'node:os';
const {illustrate,browser}=await instruments();const dest=process.argv[2]||mkdtempSync(join(tmpdir(),'Port-Gallery-'));mkdirSync(dest,{recursive:true});
import {versus} from '../../src/ui/moonport-art/versus.mjs';
import {league} from '../../src/ui/moonport-art/league.mjs';
const groups={league:[league,Object.fromEntries(['engine','tram','relay','dispatch','market','concert'].map(k=>[k,[608,323]]))],versus:[versus,Object.fromEntries(['stars','core','ink','crown','arena','shuffle'].map(k=>[k,[544,289]]))],single:[single,{classic:[640,360],ai:[768,432],puzzle:[640,360],valley:[600,900],catcher:[896,328]}]};
const [paint,sizes]=groups[process.argv[3]||'single'];const b=await browser(1200,780,false);
try{
 for(const [key,[w,h]] of Object.entries(sizes)){
  const data=await b.run(`(()=>{const c=document.createElement('canvas');c.width=${w};c.height=${h};(${illustrate})(c,p=>(${paint})('${key}',p));document.body.append(c);return c.toDataURL('image/webp',${key==='catcher'?.925:.84}).split(',')[1]})()`);
  const bytes=Buffer.from(data,'base64');writeFileSync(join(dest,key+'.webp'),bytes,{flag:'wx'});console.log(key,bytes.length);
 }
 const sheet=await b.run(`(()=>{const c=document.createElement('canvas'),all=document.querySelectorAll('canvas');c.width=1288;c.height=Math.ceil(all.length/2)*368;const ctx=c.getContext('2d');ctx.fillStyle='#152c3c';ctx.fillRect(0,0,c.width,c.height);all.forEach((src,i)=>{const k=Math.min(640/src.width,360/src.height);ctx.drawImage(src,i%2*648,Math.floor(i/2)*368,src.width*k,src.height*k)});return c.toDataURL('image/jpeg',.95).split(',')[1]})()`);
 writeFileSync(join(dest,'index.jpg'),Buffer.from(sheet,'base64'),{flag:'wx'});console.log(dest);
}finally{await b.close()}
