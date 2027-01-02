// [相对 finish 时钟, 播放中, 已交接, 比分, 操作, 原画布, 原按钮可点]。包含交接前一帧及解锁后一帧。
import assert from 'node:assert/strict';
export function measure(frames){
 const first=frames.findIndex(r=>r[2]),end=frames.findIndex(r=>!r[1]),unlock=frames.findIndex(r=>r[6]);
 if(first<1||end<=first||unlock<end)throw Error('交接或解锁缺失');
 const sequence=frames.slice(first,unlock+2),at=i=>frames[i][0];
 const visible=k=>sequence.filter(r=>r[k]>.02&&r[k]<.98),start=k=>sequence.find(r=>r[k]>0)?.[0];
 const gaps=sequence.map((r,i)=>r[0]-at(first+i-1));
 return {settle:at(first),firstScore:start(3),firstAction:start(4),shown:at(end),unlock:at(unlock),elapsed:at(unlock)-at(first),
  scoreFrames:visible(3).length,actionFrames:visible(4).length,maxGap:Math.max(...gaps),
  gapAt:at(first+gaps.indexOf(Math.max(...gaps))-1),firstGap:gaps[0],endGap:at(end)-at(end-1)};
}
export function check(frames){
 const info=measure(frames);assert(info.elapsed>=300&&info.elapsed<=500,'落地时间 '+info.elapsed);
 for(const [i,r] of frames.entries()){
  assert(r[1]||r[2]);assert(r[5],'换了画布');if(r[1])assert.equal(r[6],false);
  if(r[4]>0)assert.equal(r[3],1,'按钮先于比分');
  if(i>0){const last=frames[i-1];if(last[2])assert(r[2]);for(const j of [3,4])assert(r[j]>=last[j],'透明度倒退')}
 }
 assert.equal(frames.at(-1)[2],true);assert.equal(frames.at(-1)[3],1);assert.equal(frames.at(-1)[4],1);
 assert(info.maxGap<=100,'交接断帧 '+info.maxGap);
 for(const [k,what] of [[3,'比分'],[4,'按钮']]){
  assert(new Set(frames.filter(r=>r[k]>.02&&r[k]<.98).map(r=>r[k])).size>=3,what+'中间帧不足');
 }
 return info;
}
