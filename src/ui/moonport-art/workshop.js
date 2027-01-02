// 只为原题目的可见节点加材质，不读谜底；保留按钮、aria、焦点与所有原有坐标。
function moonBoard(board,id){
 const material=id.replace(/^\d+-/,'');board.dataset.work=material;
 const add=(svg,d,front=false)=>{
  const item=document.createElementNS('http://www.w3.org/2000/svg','g');
  item.setAttribute('aria-hidden','true');item.innerHTML=d;
  if(front)svg.append(item);else svg.prepend(item);
 };
 const outline=(svg,o,tint,width,dy=0)=>{
  const edge=o.cloneNode(true);edge.setAttribute('stroke',tint);edge.setAttribute('stroke-width',width);
  edge.setAttribute('transform',`translate(0 ${dy})`);edge.setAttribute('aria-hidden','true');svg.insertBefore(edge,o);return edge;
 };
 for(const el of board.querySelectorAll('button.vtile')){
  const svg=el.querySelector('svg'),active=el.classList.contains('lit'),path=svg.querySelector('path');
  if(material==='wires'){
   outline(svg,path,'#10263a',17);outline(svg,path,active?'#d09245':'#945737',12);outline(svg,path,active?'#fcd581':'#d48d57',9,-1);
   const base=svg.querySelector('circle');base.setAttribute('stroke','#153143');base.setAttribute('stroke-width','2');
   add(svg,'<circle cx="32" cy="32" r="4" fill="#5a4936"/><path d="M30 34l4-4" stroke="#ffdc99" stroke-width="2"/>',true);
  }else if(material==='trail'){
   if(path){outline(svg,path,'#122c35',13);outline(svg,path,'#b58651',10);path.setAttribute('stroke-width','4')}
   add(svg,'<circle cx="13" cy="13" r="1.5" fill="#8fab93"/><circle cx="51" cy="51" r="1.5" fill="#8fab93"/>');
  }else if(material==='lights'){
   add(svg,'<circle cx="32" cy="32" r="22" fill="#102c40" stroke="#dd9458" stroke-width="2"/><circle cx="32" cy="32" r="17" fill="#315964"/>');
   add(svg,'<path d="M23 28q2-6 8-6" stroke="#fff6d5" fill="none" stroke-width="2.5"/>',true);
  }else if(material==='cargo'){
   const obstacle=svg.querySelector('path[fill="currentColor"]'),crate=svg.querySelector('rect'),pawn=svg.querySelector('path[fill="white"]');
   if(obstacle){
    obstacle.setAttribute('fill','#4b6c7b');add(svg,'<path d="M7 7h50L49 15H15V49L7 57Z" fill="#8fb2b3"/><path d="M7 57h50V7L49 16V49H16Z" fill="#23384b"/><circle cx="32" cy="32" r="5" fill="#d9aa66" stroke="#23384b" stroke-width="2"/>',true);
   }
   if(crate){crate.setAttribute('stroke','#753b29');crate.setAttribute('stroke-width','4');add(svg,'<path d="M14 21v-7h36M17 51h33v-6" fill="none" stroke="#fff2c0" stroke-width="3"/>',true)}
   if(pawn){add(svg,'<ellipse cx="32" cy="54" rx="18" ry="4" fill="#293445"/>');add(svg,'<path d="M20 23l-1-10M44 23l2-10M28 48h7" fill="none" stroke="#ef9c7a" stroke-width="3"/>',true)}
  }else if(material==='tower'){
   const post=svg.querySelector('path');outline(svg,post,'#293743',7,2);
   for(const disk of svg.querySelectorAll('rect')){disk.setAttribute('stroke','#192736');disk.setAttribute('stroke-width','1.25')}
  }else if(material==='twins'&&path){
   add(svg,'<path d="M9 18L32 8l23 10v30H9Z" fill="#ba6743"/><path d="M11 18h42L32 33Z" fill="#f7dfae"/>');
   add(svg,'<circle cx="32" cy="35" r="5" fill="#9f362a" stroke="#ee9c60" stroke-width="2"/>',true);
  }else if(material==='relays'){
   add(svg,'<ellipse cx="32" cy="53" rx="21" ry="5" fill="#152b41"/>');
  }else if(material==='mines'&&!svg.textContent.trim()){
   add(svg,'<path d="M7 16L15 7H53M10 55H48L56 47" fill="none" stroke="#81979b" stroke-width="2"/>');
  }
 }
}
