// 只给这次打开的 #field 上三个 Canvas API 加原样转发。观察已画出的实帧，不写游戏、素材、rAF 和时钟。
export function watchCountdown(ai,read){
 const g=document.querySelector('#field').getContext('2d');
 const data=window.countdownSample={index:0};
 const blank=()=>({pitch:0,ball:0,poses:[],jets:[]});let frame=blank();
 function observe(name,seen){
  const original=g[name];
  g[name]=function(...args){const result=original.apply(this,args);seen(...args);return result};
 }
 observe('drawImage',(img,x,y,w,h)=>{
  if(img.naturalWidth===1560&&img.naturalHeight===660&&x===0&&y===84&&w===1200&&h===508)frame.pitch++;
  if(img.naturalWidth===1200&&img.naturalHeight===480&&w===240&&h===240){
   if(x===960)frame.ball++;
   else{const m=g.getTransform();frame.poses.push([x/240,y/240,m.e,m.f,m.a,m.b])}
  }
 });
 observe('createLinearGradient',(x,y,u,v)=>{
  if(ai&&x>=-36&&x<=-28&&y===0&&u===-17&&v===0){
   const m=g.getTransform();if((m.e===264||m.e===936)&&m.f===348)frame.jets.push([m.e,-x]);
  }
 });
 observe('fillText',(n,x,y)=>{
  if(x!==600||y!==(ai?360:358)||!['1','2','3'].includes(String(n)))return;
  const complete={...frame,index:++data.index,count:Number(n)};frame=blank();
  data.first??=complete;data.last=complete;
  // 预先确定倒数 2；AI 取该秒第一个尾焰长度处于峰顶 0.02 内的真实帧。
  // 不比较像素后选帧；机位、人数、贴图和姿态另断言，没看到该帧要报错。
  if(read&&!data.fixed&&complete.count===2&&(!ai||complete.jets[0]?.[1]>=35.98)){
   data.fixed={info:complete,read:read()};
  }
 });
}
