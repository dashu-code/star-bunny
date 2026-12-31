// 经典与花园保持原来的直接操作。一个区域一个笔触，副指不能抢走或松掉首指。
function mountBunnyDrag(bindings,playing=()=>true){
 const abort=new AbortController(),held=new Map();
 const listen=(node,event,fn)=>node.addEventListener(event,fn,{signal:abort.signal,capture:true});
 function end(node){
  const owner=held.get(node);if(!owner)return;
  held.delete(node);owner.up?.();
  if(node.hasPointerCapture(owner.id))node.releasePointerCapture(owner.id);
 }
 function reset(){for(const node of held.keys())end(node)}
 for(const {node,down,move,up} of bindings){
  function handle(e){
   if(e.pointerType==='mouse')return;
   e.stopImmediatePropagation();
   if(e.type==='pointerdown'){
    e.preventDefault();if(e.button||held.has(node)||!playing())return;
    node.setPointerCapture(e.pointerId);held.set(node,{id:e.pointerId,up});down(e);
   }else if(held.get(node)?.id===e.pointerId){
    if(e.type==='pointermove'&&playing())move?.(e);else end(node);
   }
  }
  for(const event of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])listen(node,event,handle);
 }
 for(const event of ['blur','resize','orientationchange'])listen(window,event,reset);
 listen(document,'visibilitychange',reset);
 function unmount(){reset();abort.abort()}
 listen(window,'pagehide',e=>e.persisted?reset():unmount());
 return {reset,unmount,sync:()=>{if(held.size&&!playing())reset()}};
}
function mountBunnyClassic({canvas,playing,drag,release,keys,dash,remaining}){
 if(!bunnyPads.coarse())return null;
 const byId=id=>document.getElementById(id),boost=byId('dash');
 const bindings=['left','right'].map(id=>{
  const node=byId(id),key='arrow'+id;
  return {node,down:()=>{keys.add(key);node.classList.add('active')},up:()=>{keys.delete(key);node.classList.remove('active')}};
 });
 const inputs=mountBunnyDrag([...bindings,{node:canvas,down:drag,move:drag,up:release},{node:boost,down:dash}],playing);
 const sync=inputs.sync;
 inputs.sync=()=>{
  sync();const t=remaining(),text=t>0?String(Math.ceil(t*10)/10):'⚡';
  if(boost.textContent!==text){boost.textContent=text;boost.setAttribute('aria-disabled',String(t>0))}
 };
 return inputs;
}
// 一笔拖画后浏览器可能吞掉紧接着的兼容 click。工具在原按钮内松手才提交，
// 过滤后续触摸合成 click；键盘、读屏和鼠标仍走原事件。
function bindBunnyPalette(buttons,signal){
 if(!bunnyPads.coarse())return;
 let owner=null;
 const reset=()=>{owner=null};
 for(const b of buttons){
  b.addEventListener('pointerdown',e=>{
   if(b.disabled||e.pointerType!=='touch'||!e.isPrimary||owner)return;
   owner={id:e.pointerId,b};b.setPointerCapture(e.pointerId);
  },{signal});
  b.addEventListener('pointerup',e=>{
   if(owner?.id!==e.pointerId||owner.b!==b)return;
   reset();if(b.contains(document.elementFromPoint(e.clientX,e.clientY)))b.click();
  },{signal});
  for(const type of ['pointercancel','lostpointercapture'])b.addEventListener(type,e=>{if(e.pointerId===owner?.id)reset()},{signal});
  b.addEventListener('click',e=>{
   if(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents){e.preventDefault();e.stopImmediatePropagation()}
  },{capture:true,signal});
 }
 for(const type of ['blur','resize','orientationchange'])window.addEventListener(type,reset,{signal});
 document.addEventListener('visibilitychange',reset,{signal});
}
