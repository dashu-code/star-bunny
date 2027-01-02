// 核对 #33 film.mjs 生成的 VP8 原速采样帧。读实际文件，不依赖播放器补帧。
import {instruments} from './source.mjs';import {readFileSync,writeFileSync} from 'node:fs';import {join} from 'node:path';
const {browser,assert,output}=await instruments();const b=await browser(844,390);
try{
 await b.goto(import.meta.url);const reports={};
 for(const name of process.argv.slice(2).length?process.argv.slice(2):['roundtrip','home-match']){
  const raw=readFileSync(join(output,name+'.webm'));const frames=[];
  let pos=raw.indexOf(Buffer.from('1f43b675','hex'));
  while(pos>0&&pos<raw.length){
   assert.equal(raw.toString('hex',pos,pos+4),'1f43b675');const stop=pos+8+(raw.readUInt32BE(pos+4)&0xfffffff);
   assert.equal(raw[pos+8],0xe7);const n=raw.readUInt32BE(pos+9)&0xfffffff,t=raw.readUIntBE(pos+13,n),start=pos+13+n;
   assert.equal(raw[start],0xa3);assert.equal(raw[start+5],0x81);frames.push({key:raw[start+8]===128,t,p:raw.toString('base64',start+9,stop)});pos=stop;
  }
  assert.equal(pos,raw.length);assert(frames.length>50);
  await b.run(`(()=>{
   const ref=document.createElement('canvas');ref.width=84;ref.height=39;
   const g=ref.getContext('2d',{willReadFrequently:true});window.report={n:0,blank:[],changes:[],lowest:255,brightest:0};let prev;
   window.sheet=document.createElement('canvas');sheet.width=1200;sheet.height=1372;
   const ctx=sheet.getContext('2d');let j=0;
   window.reader=new VideoDecoder({error:e=>{report.error=String(e)},output:f=>{
    g.drawImage(f,0,0,84,39);const t=f.timestamp/1000;f.close();const pixels=g.getImageData(0,0,84,39).data;
    let dark=0,light=0,diff=0,mean=0;const n=pixels.length/4;
    for(let i=0;i<pixels.length;i+=4){const y=(pixels[i]+2*pixels[i+1]+pixels[i+2])/4;mean+=y;
      if(y<9)dark++;if(y>246)light++;if(prev)diff+=Math.abs(prev[i+1]-pixels[i+1]);}
    if((diff>21*n||mean<22*n)&&j<28){
      const x=(j%4)*300,y=(j>>2)*196;ctx.drawImage(ref,x,y,300,139);ctx.fillStyle='#f4efe0';ctx.font='18px monospace';ctx.fillText(t+' ms  '+Math.round(mean/n)+' Y',x+10,y+164);j++;
    }
    if(light+dark>.95*n)report.blank.push(t);
    report.lowest=Math.min(report.lowest,Math.round(mean/n));report.brightest=Math.max(report.brightest,Math.round(mean/n));
    if(diff>21*n)report.changes.push(t);prev=pixels;report.n++;
   }});reader.configure({codec:'vp8',optimizeForLatency:true});return true;
  })()`);
  for(let i=0;i<frames.length;i+=24)await b.run(`(async()=>{for(const f of ${JSON.stringify(frames.slice(i,i+24))})reader.decode(new EncodedVideoChunk({type:f.key?'key':'delta',timestamp:f.t*1000,data:Uint8Array.from(atob(f.p),s=>s.charCodeAt(0))}));while(reader.decodeQueueSize>5)await new Promise(ok=>setTimeout(ok,10));return true})()`);
  const r=await b.run(`reader.flush().then(()=>{reader.close();return report})`);reports[name]=r;console.log(name,r);
  const sheet=await b.run(`sheet.toDataURL('image/jpeg',.94).split(',')[1]`);writeFileSync(join(output,name+'-cuts.jpg'),Buffer.from(sheet,'base64'));
  assert.equal(r.n,frames.length);assert.deepEqual(r.blank,[]);
 }
 writeFileSync(join(output,'scan.json'),JSON.stringify(reports,null,1)+'\n');
}finally{await b.close()}
