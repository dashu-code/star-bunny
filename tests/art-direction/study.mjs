// 比较图不改变发布包。单独关闭文案、取原件 100% 和裁切缩略图。
import {assemble} from './assemble.mjs';import {browser,wait,output,assert,file} from './edge.mjs';
import {writeFileSync} from 'node:fs';import {join} from 'node:path';
const dir=assemble(),b=await browser(1366,768,false);
try{
 await b.goto(file(dir,0,'#home'));await b.until(`document.querySelector('.home .portPlate')?.naturalWidth===1760`);
 await b.run(`document.head.insertAdjacentHTML('beforeend','<style>.cover :is(.players,i,.label){visibility:hidden} .cover{box-shadow:none!important;filter:none!important}</style>')`);
 await b.shot('no-title');
 const raw=await b.run(`(()=>{const art=document.querySelector('.home .portPlate'),paper=document.createElement('canvas'),g=paper.getContext('2d');paper.width=1040;paper.height=677;
 g.fillStyle='#112839';g.fillRect(0,0,1040,660);g.drawImage(art,490,20,1000,546,20,12,1000,546);
 for(const [x,w] of [[20,258],[307,160],[492,91]])g.drawImage(art,x,575,w,w*616/1760);
 g.drawImage(art,523,0,843,616,610,571,118,86);g.drawImage(art,430,0,1150,616,773,571,161,86);return paper.toDataURL('image/jpeg',.98).split(',')[1]})()`);
 writeFileSync(join(output,'details.jpg'),Buffer.from(raw,'base64'));
 await b.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`HTMLImageElement.prototype.decode=()=>Promise.reject(new Error('fixture'))`});
 await b.goto(file(dir,0,'#home'));await wait(60);assert.ok(await b.run(`!document.querySelector('.home .portPlate,.home [data-plate]')`));
 await b.click('.home a.versus');await b.point('a[href="#duel/6"]');await b.click('a[href="#duel/6"]');await b.point('#go');console.log('100%、缩图、去字、解码拒绝的回退与原入口 OK');
}finally{await b.close()}
