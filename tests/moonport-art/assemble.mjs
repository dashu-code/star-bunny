// 所有共享接线都发生在临时目录；不装配未公开路线，不用工作盘中的“最新版”猜依赖。
import {compact} from './compact.mjs';
import {shore} from './shore.mjs';
import {league} from './league.mjs';
import {solo} from './single.mjs';
import {versus} from './versus.mjs';
import {root,extract,load} from './source.mjs';
import {fileURLToPath} from 'node:url';import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';import {mkdtempSync,cpSync,readFileSync,writeFileSync} from 'node:fs';
const base=()=>mkdtempSync(join(tmpdir(),'Port-Deck-'));
function files(dir){
 const src=f=>join(dir,'src',f),read=f=>readFileSync(src(f),'utf8').replaceAll('\r\n','\n');
 function edit(f,key,value){const body=read(f);if(body.split(key).length!==2)throw Error(`${f} 接点不唯一：${key}`);writeFileSync(src(f),body.replace(key,()=>value))}
 function style(f){const css='ui/styles/hub.css';writeFileSync(src(css),read(css)+'\n'+read(f))}
 return {src,read,edit,style};
}
async function dependencies(dir,stage){
 // #29 只取双人与经典的实际装配结果；四款合作有自己的新版操作，不带入旧小队的适配器接线。
 extract(dir,'touch','src/ui/mobile-controls','tests/mobile-controls/assemble.mjs');
 const mobile=(await load(dir,'tests/mobile-controls/assemble.mjs')).assemble();
 for(const f of ['entry/common.list','entry/duel.js','ui/main.html','games/ai/page.html','games/classic/page.html','games/classic/rules.js','ui/garage.js','ui/duel-input.js','ui/duel.js','games/ai/menu.js','games/ai/view.js','games/arena/view.js','modes/side-games.js'])cpSync(join(mobile,'src',f),join(dir,'src',f));
 extract(dir,'zone','src/games/zone','tests/zone-rework/assemble.mjs');
 dir=(await load(dir,'tests/zone-rework/assemble.mjs')).assemble();
 extract(dir,'party','tests/party-rework/assemble.mjs','tests/party-rework/bridge.js',...['ark/rescue','garden/greenhouse','music/ensemble','trail/routes'].flatMap(p=>['','-view'].map(k=>`src/games/${p}${k}.js`)));
 dir=(await load(dir,'tests/party-rework/assemble.mjs')).assemble();
 extract(dir,'cg','src/ui/match-result-cg','tests/match-result-cg/assemble.mjs');
 dir=(await load(dir,'tests/match-result-cg/assemble.mjs')).assemble();
 extract(dir,stage==='new'?'world':'leagueWorld','src/games/bunny-world');
 extract(dir,'arcade','src/ui/arcade-art.js','src/ui/styles/arcade-art.css');
 const {edit,style}=files(dir);
 // 只给原战报标出实际席位，沿用整场 CG，不新增动画或胜负计算。
 const seat='card.style.setProperty(\'--c\',inks[p.i]);';edit('ui/crew-preview.js',seat,'card.dataset.flightSeat=p.i;'+seat);
 const hook='// @part ui/arcade\n';edit('entry/hub.list',hook,'// @part ui/arcade-art\n'+hook);
 const arc='el.onclick=()=>round(i);list.append(el);\n    });';edit('ui/arcade.js',arc,arc+'\n    decorateArcadeLibrary(list,radioGames);');
 style('ui/styles/arcade-art.css');
 // 不改模块号或目录数据；只有休闲目的地直进星球。老存档和显式旧书签原样保留。
 edit('entry/local.js','const root=document.getElementById(\'localRoot\');',`if(game.id==='bunny-world'){
 const back=document.querySelector('main>header>a');back.href='#home';back.textContent='← 游戏大厅';
}
const root=document.getElementById('localRoot');`);
 const hub='ui/hub.js',cover="a.href=area.href||'#'+area.id;";
 edit(hub,cover,"a.href=area.id==='relax'?'#game/bunny-world':area.href||'#'+area.id;");
 edit(hub,'<a href="#${a.id}"','<a href="#${a.id===\'relax\'?\'game/bunny-world\':a.id}"');
 return dir;
}
function hang(dir){
 const {src,read,edit,style}=files(dir);
 cpSync(join(root,'src/ui/moonport-art'),src('ui/moonport-art'),{recursive:true});
 const names=['solo','versus','squad','relax'],data={};
 for(const key of names){const img=readFileSync(src('ui/moonport-art/plates/'+key+'.webp'));if(img.toString('ascii',8,12)!=='WEBP')throw Error(key);data[key]='data:image/webp;base64,'+img.toString('base64')}
 const catalog='ui/art-direction/plates.js';edit(catalog,'const postArt={','const postArt={'+JSON.stringify(data).slice(1,-1)+',');
 // 不再同时绘制被遮住的五幅旧图。仅当资源损坏/未挂载时才调用原 poster。
 const cover="poster(a.firstChild,area.id);if(area.id==='expedition')postCover(a,'harbor');return a;";
 edit('ui/hub.js',cover,`const canvas=a.firstChild;
 const retry=()=>poster(canvas,area.id);
 postCover(a,area.id==='expedition'?'harbor':area.id,retry);
 if(!a.dataset.plate)retry();
 return a;`);
 const port='ui/art-direction/port.js';
 edit(port,'function postCover(link,name){','function postCover(link,name,restore){');
 edit(port,'delete link.dataset.plate;art.remove()','delete link.dataset.plate;art.remove();restore?.()');
 edit('entry/hub.list','// @part ui/hub\n','// @part ui/moonport-art/catalog\n// @part ui/hub\n');
 edit('ui/hub.js','function tile(area,game){','function tile(area,game){\n game=moonEntry(game);');
 edit('ui/hub.js','合作冲分 · 45 秒争三星','小队协作');
 edit('ui/hub.js','${area.brief}',"${area.id==='expedition'?'合作迎敌 · 航线探索':area.brief}");
 edit('ui/arcade.js','想和室友一起解？进入「深空远征」的长篇航线，选择解谜支线。','每日三连按全球统一日期换题。');
 // 录像发现首次倒数才解码，旧地板会先出现。只预热当下的球赛，不提前解码全库。
 edit('ui/art-direction/football.js','function postPitchReady(){\n if(s.rule!==6||s.ot)',
   'function postPitchReady(preview=false){\n if(preview?s.load?.kind!==6:s.rule!==6||s.ot)');
 edit('ui/garage.js','function renderGarage(){','function renderGarage(){if(!postDecoded)postPitchReady(true);');
 style('ui/moonport-art/home.css');
}
export async function assemble(stage='new',{probe=false}={}){
 if(!['old','prev','pilot','matched','cards','routes','league','new'].includes(stage))throw Error('未知对照版本');
 const source=base();extract(source,'base','src','tools','tests','examples','兔兔对战','VERSION','relay');
 extract(source,stage==='prev'?'prev':'pilot','src/ui/art-direction','tests/art-direction/assemble.mjs');
 let dir=(await load(source,'tests/art-direction/assemble.mjs')).assemble({old:stage==='old',probe});
 if(['new','league','routes','cards','matched'].includes(stage)){
  dir=await dependencies(dir,stage);if(stage!=='matched')hang(dir);
  if(['routes','league','new'].includes(stage)){solo(files(dir));versus(files(dir))}
  if(['league','new'].includes(stage))league(files(dir));
  if(stage==='new'){
   shore(files(dir));compact(files(dir));
   if(probe){
    const start='bind();refit.bind();refresh();connect();requestAnimationFrame(frame);';
    files(dir).edit('entry/party-loop.js',start,'window.__crewLens={get s(){return s},get me(){return me},draw,arkRescue,trailRoutes};'+start);
   }
  }
  execFileSync(process.execPath,['tools/build.mjs'],{cwd:dir,windowsHide:true});
 }
 return dir;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(await assemble(process.argv[2]||'new'));
