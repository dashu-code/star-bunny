// 文本仅在各自的渲染端解析；同步的进球提示和排名仍是座位号，不传玩家输入。
function playerMessage(message,nameOf,enabled=!!friendRoom){
 return enabled?message.replace(/\b([1-4])P\b/g,(_,n)=>nameOf(Number(n)-1)):message;
}
// 小型画布标签按字素缩短，避免截断表情或组合字符。完整昵称仍可在房间栏查看。
const nameSegments=new Map();
function shortName(name,limit=6){
 if(name.length<=limit)return name;
 if(!nameSegments.has(name)){
  if(nameSegments.size>=32)nameSegments.clear();
  const parts=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter().segment(name),x=>x.segment):Array.from(name);
  nameSegments.set(name,parts);
 }
 const parts=nameSegments.get(name);
 return parts.length<=limit?name:parts.slice(0,limit-1).join('')+'…';
}
