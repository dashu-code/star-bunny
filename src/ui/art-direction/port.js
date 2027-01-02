// 图片只在大厅用到相应入口时才解码。原件及逐笔绘制源文件均在本单，资源不联网。
const postCovers={'#duel/1':'zone','#duel/3':'race','#duel/6':'ball'};
function postCover(link,name){
 const art=new Image();art.className='portPlate';art.alt='';art.decoding='sync';art.draggable=false;
 const source=postArt[name];if(!source)return;

 // 模板从第一帧起就按成图尺寸排版，避免图到达后重新分栏。旧海报只在读图失败时回退。
 link.dataset.plate=name;
 const fallback=()=>{if(art.parentNode===link){delete link.dataset.plate;art.remove()}};
 art.onerror=fallback;

 link.prepend(art);art.src=source;
 if(art.decode)art.decode().catch(fallback);
}
