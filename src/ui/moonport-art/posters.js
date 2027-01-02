// 只响应首次展示；用绑定在该卡的 img 替换画布，解码失败则回到原画布。
function outfitCards(){
 const slots=$('modes').children;
 for(const [i,[plate,name,tag,hint]]of crewCards.entries()){
  const card=slots[i];if(card.hidden||card.disabled&&card.getAttribute('aria-pressed')!=='true'||card.dataset.ticket)continue;
  const canvas=card.querySelector('canvas'),img=new Image(),tagline=document.createElement('em');
  card.dataset.ticket=plate;img.alt='';img.draggable=false;img.decoding='sync';tagline.textContent=tag;
  card.querySelector('b').replaceChildren(name,tagline);card.querySelector('span').textContent=byBrief(i)||hint;
  img.onerror=()=>{img.replaceWith(canvas);if(i===1||i===2)cover(canvas,i);else refit.fallback(i)};
  canvas.replaceWith(img);img.src=crewPrints[plate];
 }
 function byBrief(i){return partyRules[i]?.cooperative?crewExplain(i,partyRules[i].brief):''}
}
const crewTouch=globalThis.matchMedia?.('(pointer:coarse)')||{};
const onGlass=()=>crewTouch.matches&&s.mode<6;
function crewNotice(){
 return ['按住船舱移动 · 靠近机器点操作 · 门边开关隔断','按住场地移动 · 站进车圈 · 抢金晶加力',
  '按住场地移动 · 持核碰人转移 · 护盾可挡传核','点选岔口，再点切换 · 点时差改出发拍 · 标记共享',
  '点地选格 · 旋转、换种后种植 · 亮单可收获','点画面或打拍键 · 长音按住到尾环再松手'][s.mode];
}
const crewKey=label=>onGlass()?label.replace(/ (?:␣|E|Q|Space)$/,''):label;
