// 采集真实合成画面（含 HUD），录完才转码，不反复打断游戏请求屏幕截图。
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const cat=arr=>Buffer.concat(arr),hex=s=>Buffer.from(s,'hex');
function uint(n){const b=Buffer.alloc(4);b.writeUInt32BE(n);return b.subarray(n<256?3:n<65536?2:0);}
function tag(id,...payload){
 const data=cat(payload),len=Buffer.alloc(4);assert.ok(data.length<0xfffffff);len.writeUInt32BE(0x10000000+data.length);
 return cat([hex(id),len,data]);
}
function movie(frames,width,height,duration){
 const num=(id,n)=>tag(id,uint(n)),str=(id,s)=>tag(id,Buffer.from(s)),time=Buffer.alloc(8);time.writeDoubleBE(duration);
 const head=tag('1a45dfa3',num('4286',1),num('42f7',1),num('42f2',4),num('42f3',8),str('4282','webm'),num('4287',2),num('4285',2));
 const info=tag('1549a966',num('2ad7b1',1000000),str('4d80','Star Bunny'),str('5741','Star Bunny'),tag('4489',time));
 const track=tag('1654ae6b',tag('ae',num('d7',1),num('73c5',1),num('83',1),str('86','V_VP8'),tag('e0',num('b0',width),num('ba',height))));
 const clusters=frames.map(({t,frame,key})=>tag('1f43b675',num('e7',t),tag('a3',hex(key?'81000080':'81000000'),frame)));
 return cat([head,tag('18538067',info,track,...clusters)]);
}
// WebCodecs 使用浏览器自身的 VP8 编码器，按合成时间写入，保持停留时间，不补帧、不拼接。
async function encode(b,images,width,height){
 const call=async expression=>{
   const r=await b.cdp('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
   if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value;
 };
 await call(`(()=>{
   const frames=[];let error;
   const enc=new VideoEncoder({error:e=>{error=e},output(chunk){
     const bytes=new Uint8Array(chunk.byteLength);chunk.copyTo(bytes);let binary='';
     for(let j=0;j<bytes.length;j+=8192)binary+=String.fromCharCode(...bytes.subarray(j,j+8192));
     frames.push({t:chunk.timestamp/1000,key:chunk.type==='key',bytes:btoa(binary)});
   }});
   enc.configure({codec:'vp8',width:${width},height:${height},bitrate:1450000,framerate:17,latencyMode:'quality'});
   window.encodeBatch=async batch=>{
     for(const {jpeg,t,key} of batch){
       const bin=Uint8Array.from(atob(jpeg),c=>c.charCodeAt(0));
       const bitmap=await createImageBitmap(new Blob([bin],{type:'image/jpeg'}));
       if(bitmap.width!==${width}||bitmap.height!==${height})throw Error('录屏尺寸变化');
       const f=new VideoFrame(bitmap,{timestamp:t*1000});enc.encode(f,{keyFrame:key});f.close();bitmap.close();
     }
     await enc.flush();if(error)throw error;
     return frames.splice(0);
   };
   window.stopEncode=()=>{enc.close();delete window.encodeBatch;delete window.stopEncode};
 })()`);
 const frames=[];
 try{
   for(let i=0;i<images.length;i+=16){
     const result=await call(`encodeBatch(${JSON.stringify(images.slice(i,i+16))})`);
     for(const {bytes,t,key} of result)frames.push({t,key,frame:Buffer.from(bytes,'base64')});
   }
 }finally{await call('stopEncode()');}
 assert.equal(images.length,frames.length);return frames;
}
export async function film(b,dest){
 const {width,height}=await b.run('({width:innerWidth,height:innerHeight})');
 const images=[];let start,lastKey=-Infinity,pending;
 b.onFrame(({data,metadata})=>{
   start??=metadata.timestamp;const t=Math.round((metadata.timestamp-start)*1000);
   // 合成器在静止的战报上不再送帧。保留降采样区间中最后一张原帧，
   // 否则刚亮完按钮的一帧可能被丢掉，录像会停在半亮态直到下一次操作。
   if(images.length&&t-images.at(-1).t<60){if(t>images.at(-1).t)pending={jpeg:data,t,key:false};return}
   if(pending&&t-pending.t>100&&images.length<2400)images.push(pending);
   pending=null;
   const key=t-lastKey>=1500;if(key)lastKey=t;
   if(images.length<2400)images.push({jpeg:data,t,key});
 });
 await b.cdp('Page.startScreencast',{format:'jpeg',quality:87,everyNthFrame:1});
 const now=performance.now();let stopped=false;
 return async()=>{
   if(stopped)return;stopped=true;
   await b.cdp('Page.stopScreencast');b.onFrame(null);if(pending)images.push(pending);assert.ok(images.length>1&&images.length<2400,'未录到完整画面或超出录制上限');
   const duration=Math.max(images.at(-1).t+1,Math.round(performance.now()-now));
   const frames=await encode(b,images,width,height),data=movie(frames,width,height,duration);
   const gaps=frames.slice(1).map((f,i)=>f.t-frames[i].t);writeFileSync(dest,data);
   return {width,height,duration,times:frames.map(v=>v.t),frames:frames.length,maxGap:Math.max(...gaps),bytes:data.length};
 };
}
