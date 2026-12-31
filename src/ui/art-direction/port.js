// 图片只在大厅用到相应入口时才解码。原件及逐笔绘制源文件均在本单，资源不联网。
const postCovers={'#duel/1':'zone','#duel/3':'race','#duel/6':'ball'};
function postCover(link,name){
 const art=new Image();art.className='portPlate';art.alt='';art.decoding='sync';art.draggable=false;
 const source=postArt[name];if(!source)return;
 // onload 可能先于异步解码。等位图确实能画再隐藏旧海报，避免进大厅首帧只剩底色。
 const show=()=>{if(art.naturalWidth&&art.parentNode===link)link.dataset.plate=name};
 if(!art.decode)art.onload=show;
 link.prepend(art);art.src=source;
 if(art.decode)art.decode().then(show,()=>art.remove());
}
