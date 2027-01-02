// 选关与单人分组。安装对象由 assemble 自己创建，与工作树没有链接。
import {readFileSync,writeFileSync} from 'node:fs';
export function solo({src,read,edit,style}){
 const root='ui/moonport-art/';
 const picture=key=>'data:image/webp;base64,'+readFileSync(src(root+'plates/'+key+'.webp')).toString('base64');
 const data=names=>JSON.stringify(Object.fromEntries(names.map(k=>[k,picture(k)])));
 edit('ui/art-direction/plates.js','const postArt={','const postArt={'+data(['classic','ai','puzzle']).slice(1,-1)+',');
 const hub='ui/hub.js';
 const original='poster(art,area.id,game);a.append(art);';
 edit(hub,original,`a.append(art);
  const scene=area.id==='solo'&&(arcade?'puzzle':game.id);
  if(scene&&postArt[scene])postCover(a,scene,()=>poster(art,area.id,game));else poster(art,area.id,game);`);
 edit('entry/hub.list','// @part ui/arcade\n','// @part '+root+'workshop\n// @part ui/arcade\n');
 edit('ui/arcade.js',"},'#ffcf73');","},'#ffcf73');\n      moonBoard(grid,game.id);");
 style(root+'studio.css');
 const file='games/classic/rules.js',ai='games/ai/menu.js';
 const css=(page,value)=>edit(page,'</head>','<style>'+value+'</style></head>');
 css('games/classic/page.html',`:root{--parcel:url("${picture('classic')}")}\n`+read(root+'catch.css'));
 const setup='  const stage = canvas.parentElement;';
 edit(file,setup,setup+'\n'+read(root+'catch.js')+'\nconst parcel=moonDelivery(ctx,'+data(['valley','catcher'])+');');
 // 仍执行原星点循环（其中会调用 Math.random），仅减少对比。推进喷焰同样保留采样次数。
 edit(file,'function drawBackground(dt) {','function drawBackground(dt) {\n    const sky=parcel.scene();if(!sky){');
 edit(file,'    for (const s of stars) {','    }\n    for (const s of stars) {');
 edit(file,'ctx.globalAlpha = s.a *','ctx.globalAlpha = (sky?.37:1) * s.a *');
 edit(file,"    ctx.globalAlpha = .14; ctx.strokeStyle = '#9ca9ff';","    if(sky){ctx.globalAlpha=1;return}\n    ctx.globalAlpha = .14; ctx.strokeStyle = '#9ca9ff';");
 edit(file,'function drawHud() {','function drawHud() {if(parcel.tally(score,lives,combo,level,missionCount,missionGoal,roundTime,dashCooldown,shield,magnet,slow))return;');
 edit(file,'function drawItem(o) {','function drawItem(o) {if(parcel.cargo(o))return;');
 const jet="    ctx.fillStyle = '#ff9bde'; ctx.globalAlpha *= .8;";
 edit(file,jet,'    if(parcel.courier(player,lastDir,dashTime,pointerX)){ctx.restore();return}\n'+jet);
 const practice=read(root+'practice.css');css('games/ai/page.html',practice);
 const h=read('ui/styles/duel.css');writeFileSync(src('ui/styles/duel.css'),h+'\n'+practice.slice(practice.indexOf('#garage[open]')));
 const anchor='const levelBtns=';
 edit(ai,anchor,`const training=document.querySelector('.splash'),flightTitle=document.querySelector('.hero h1');
 const visual=new Image();visual.alt='';visual.draggable=false;visual.decoding='sync';visual.src='${picture('ai')}';training.append(visual);
 flightTitle.textContent='极夜疾驰';flightTitle.removeAttribute('aria-label');
 `+anchor);
}
