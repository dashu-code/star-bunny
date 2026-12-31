// 同尺度测绘图，不改游戏内镜头。保留两版原有离屏绘图与前景排序，只固定测绘投影和起始状态。
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {browser,url,out,errors,shutdown} from './browser.mjs';
const file='src/games/bunny-world/game.mjs',previous='db7c71bdb10737bd481b768075c32ece816a016d';
const before=execFileSync('git',['show',previous+':'+file],{encoding:'utf8'});
try{
 const b=await browser(url,1364,792,false);
 await b.cdp('Page.navigate',{url:'about:blank'});await b.until(`location.href==='about:blank'`);
 for(const [name,text] of [['before',before],['after',readFileSync(file,'utf8')]]){
   const start=text.indexOf('function drawFlat('),end=text.indexOf('\n  }',start);assert.ok(start>0&&end>start);
   const image=await b.run(`(()=>{
     ${text.replace('export default function','function')}
     const c=document.createElement('canvas'),ctx=c.getContext('2d'),width=c.width=1364,height=c.height=928;
     let island=null,canopy=null;const s=blank(),pixel=1;
     ${text.slice(start,end+4)}
     // 补回 .view 的 CSS 天空，避免透明画布写 JPEG 时变黑。
     const sky=ctx.createLinearGradient(0,0,0,height);
     for(const [p,col] of [[0,'#22265e'],[.36,'#73569f'],[.58,'#f795a0'],[.8,'#345689'],[1,'#143d60']])sky.addColorStop(p,col);
     ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
     night(ctx,width,height);drawFlat({scale:44,project:(x,z,y=0)=>[682+x*44,355+(.64*z-y)*44]},0);
     return c.toDataURL('image/jpeg',.93).split(',')[1];
   })()`);
   writeFileSync(new URL(`map-${name}.jpg`,out),Buffer.from(image,'base64'));
 }
 assert.deepEqual(errors,[]);console.log('OK 1364×928 同原点 (682,355)，X 44、Z 28.16 px/单位');
}finally{await shutdown();}
