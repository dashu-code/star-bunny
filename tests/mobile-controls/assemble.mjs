// 仅向新建的临时目录装配。保留原测试，包括键鼠版 ringTouch 七格命中断言。
import {cpSync,readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
export const base='8a41e5f81ec6873c187a5b5bd9d1fda873236244';
export const root=fileURLToPath(new URL('../../',import.meta.url));
export function assemble({probe=false,baseline=false}={}){
 const dir=mkdtempSync(join(tmpdir(),'Bunny-Mobile-'));
 for(const item of ['src','tools','tests','examples','兔兔对战','VERSION','relay']){
  cpSync(join(root,item),join(dir,item),{recursive:true,filter:p=>!/[\\/](?:node_modules|evidence|\.env|test-saves)$/.test(p)});
 }
 if(baseline){
  execFileSync(process.execPath,['tools/build.mjs'],{cwd:dir,windowsHide:true});return dir;
 }
 const edits=new Set();
 const read=f=>readFileSync(join(dir,'src',f),'utf8').replaceAll('\r\n','\n');
 function edit(f,from,to){
  const body=read(f);
  if(body.split(from).length!==2)throw Error(`基线接线点不是唯一匹配：${f} ${from}`);
  writeFileSync(join(dir,'src',f),body.replace(from,()=>to));edits.add(f);
 }
 edit('entry/common.list','// @catalog',['adapters','controls','native'].map(name=>'// @part ui/mobile-controls/'+name+'\n').join('')+'// @catalog');
 const css=['controls','native'].map(name=>read('ui/mobile-controls/'+name+'.css')).join('\n');
 for(const html of ['ui/main.html','games/ai/page.html','games/classic/page.html'])edit(html,'</head>',`<style>${css}</style></head>`);
 // 原有好友房长按横屏守卫仍管理 iframe；本地和 LAN 使用浏览器全屏。
 edit('entry/duel.js',"namedDuel&&matchMedia('(pointer:coarse)').matches",'bunnyPads.coarse()');
 edit('entry/duel.js','touchDuel?(friendRoom||window.parent.friendHub)?.duelDisplay:null','touchDuel&&namedDuel?(friendRoom||window.parent.friendHub)?.duelDisplay:null');
 edit('ui/garage.js','拖动移动　·　按住连斩　·　点按底部招式','左手移动与下穿　·　右手按住连斩');
 for(const ai of [false,true]){
  const input=ai?'games/ai/menu.js':'ui/duel-input.js',view=ai?'games/ai/view.js':'ui/duel.js';
  edit(input,'function axes(){','let mobilePad;\nfunction axes(){');
  edit(input,'if(isRing())ringAxis(c)}',`if(isRing())ringAxis(c);
 if(mobilePad?.axis)[c.x,c.y]=mobilePad.axis;
 if(isRing()&&mobilePad?.slash)c.held=true;
}`);
  edit(input,'C.onpointerdown=e=>{','C.onpointerdown=e=>{if(mobilePad)return;');
  edit(view,'initGarage();',`initGarage();
mobilePad=mountBunnyPad({page:'${ai?'ai':'duel'}',canvas:C,wake:initAudio,
 read:()=>bunnyPads.duel(s,me,look(me),powerOf(me),isRing()?moves:null),
 send:k=>{if(k)skill(k);else{axes();${ai?'':'input();'}}}});
`);
  edit(view,'function tick(now){','function tick(now){mobilePad?.sync();');
  edit(view,'powerHUD(i);',`if(!mobilePad)powerHUD(i);
  else if(i!==me)text(bunnyPads.status(s,me,look(i)),600,642,17,'#bcd2eb');`);
  edit(view,ai?'modeStatus(),600,626':'modeStatus(),600,625',`modeStatus(),600,mobilePad?609:${ai?626:625}`);
 }
 edit('ui/garage.js','拖动画面移动，点底部招式跳跃或攻击。','左拇指移动或下穿，右拇指跳跃或攻击。');
 edit('ui/garage.js','const touch=!vectorGame&&touchDuel;', 'const touch=bunnyPads.coarse();');
 edit('games/ai/view.js',"text('局间表情 · 按 1–6 发送',", "text(mobilePad?'局间可点选表情':'局间表情 · 按 1–6 发送',");
 edit('ui/garage.js','m=circuits[k],mine=', 'm=bunnyPads.circuit(circuits[k]),mine=');
 edit('ui/garage.js','<small>${m.brief}</small>', '<small>${bunnyPads.circuit(m).brief}</small>');
 edit('ui/duel.js','playerMessage(s.label,','playerMessage(mobilePad?bunnyPads.notice(s.label):s.label,');
 edit('games/ai/view.js','text(s.label,600,116','text(mobilePad?bunnyPads.notice(s.label):s.label,600,116');
 const side='modes/side-games.js';
 edit(side,"'带球中 · 空格射门'","(mobilePad?'带球中 · 点按射门':'带球中 · 空格射门')");
 edit(side,"'靠近抢断 · E 解围'","(mobilePad?'靠近抢断 · 开盾解围':'靠近抢断 · E 解围')");
 edit(side,"'空格射门 · ↑↓ 选角'","mobilePad?'摇杆上下选角':'空格射门 · ↑↓ 选角'");
 const ring='games/arena/view.js';
 edit(ring,'g.fillRect(0,496,W,96);','g.fillRect(0,496,W,H-496);');
 edit(ring,'rr(0,581,W,79', 'if(!mobilePad)rr(0,581,W,79');
 edit(ring,'if(!wide||!s.p.some(q=>q.y<267&&Math.abs(q.x-W/2)<355)){','if(!mobilePad&&(!wide||!s.p.some(q=>q.y<267&&Math.abs(q.x-W/2)<355))){');
 edit(ring,'for(let j=0;j<7;j++){','if(!mobilePad)for(let j=0;j<7;j++){');
 edit(ring,'g.rect(0,85,W,499);','g.rect(0,85,W,mobilePad?575:499);');
 edit(ring,'const zoom=ringZoom();','const zoom=mobilePad?1:ringZoom();');
 edit('ui/party-input.js','function axes(){',`let mobilePad;
function axes(){if(mobilePad?.axis)return mobilePad.axis;`);
 edit('ui/party-input.js','C.onpointerdown=e=>{','C.onpointerdown=e=>{if(mobilePad)return;');
 edit('ui/party-input.js',"bindScreenGuard($('full'));",`bindScreenGuard($('full'),bunnyPads.coarse()?friendRoom?.duelDisplay:null);`);
 edit('entry/party-loop.js','bind();refresh();',`bind();
mobilePad=mountBunnyPad({page:'party',canvas:C,wake:initAudio,send:cmd=>intent(cmd),
 read:()=>{const p=pilot(me);return bunnyPads.party(s,p,netReady&&p&&!isBot(p),powers[p?.skin])}});
refresh();`);
 edit('entry/party-loop.js','refresh();draw(now/1000);','refresh();mobilePad?.sync();draw(now/1000);');
 edit('ui/dock.js',"'靠近自动射击 · WASD 移动'","mobilePad?'左手移动 · 靠近自动射击':'靠近自动射击 · WASD 移动'");
 edit('ui/squad.js',"'按 P 继续，或点击上方返回大厅'","mobilePad?'点右侧继续，或返回大厅':'按 P 继续，或点击上方返回大厅'");
 edit('ui/dock.js',"'远征结束　/　按 1–6 发送大表情'","mobilePad?'远征结束　/　点选大表情':'远征结束　/　按 1–6 发送大表情'");
 edit('ui/squad.js',"'下一轮即将开始 · 按 1–6 发送表情'","mobilePad?'下一轮即将开始 · 点兔脸发表情':'下一轮即将开始 · 按 1–6 发送表情'");
 // 利用腾出的技能行，把下沿任务移到双拇指之间，不动场上坐标和碰撞。
 edit('ui/squad.js','text(mine?(p.down?',`if(mobilePad){g.save();g.translate(317,0)}
 text(mine?(p.down?`);
 edit('ui/squad.js','if(mine){const labels=',`if(mobilePad){g.restore();return}
 if(mine){const labels=`);
 edit('ui/expedition.js','if(f.run)riftHud(f,p,mine);','if(mobilePad){g.save();g.translate(302,0)}\n if(f.run)riftHud(f,p,mine);');
 edit('ui/expedition.js',"if(mine)[['Space 冲刺'",`if(mobilePad)g.restore();else if(mine)[['Space 冲刺'`);
 edit('modes/casual.js','text(mine?m.hint:',`if(mobilePad){g.save();g.translate(s.mode===5?220:305,0);g.scale(s.mode===5?.63:.72,1)}
 text(mine?m.hint:`);
 edit('modes/casual.js',"amber,'right');roundOverlay();","amber,'right');if(mobilePad)g.restore();roundOverlay();");
 const classic='games/classic/rules.js';
 edit(classic,"document.getElementById('dash').addEventListener('click', tryDash);",`const classicPad=mountBunnyClassic({canvas,playing:()=>state==='playing',drag:setPointer,
    release:()=>{pointerX=previousPointerX=null},keys,dash:tryDash,remaining:()=>dashCooldown});
  document.getElementById('dash').addEventListener('click',e=>{if(!classicPad||!e.pointerType||e.pointerType==='mouse')tryDash()});`);
 edit(classic,"render(state === 'playing' ? dt : 0);",`classicPad?.sync();render(state === 'playing' ? dt : 0);`);
 edit('games/free-garden/game.mjs','return ()=>controller.abort();',`bindBunnyPalette(buttons,controller.signal);
  const drag=bunnyPads.coarse()?mountBunnyDrag([{node:field,down:e=>{backup();place(e,true)},move:e=>place(e,false)}]):null;
  return ()=>{drag?.unmount();controller.abort()};`);
 // 显式开启的边界测试只导出内存引用。不进入普通候选、双端联机或前后截图。
 if(probe){
  for(const view of ['ui/duel.js','games/ai/view.js']){
   edit(view,'function tick(now){',`window.qa={get s(){return s},controls,me,finish,mode,applyKind,reset:()=>mobilePad?.reset(),
    get pad(){return mobilePad},calls:[]};
function tick(now){`);
   edit(view,'send:k=>{if(k)skill(k);','send:k=>{if(k)window.qa.calls.push(k);if(k)skill(k);');
  }
  edit('entry/party-loop.js','function frame(now){',`window.qa={get s(){return s},get input(){return input},get pad(){return mobilePad},pilot,phase,portResult};
function frame(now){`);
  edit(classic,'const classicPad=',`window.qa={get p(){return [pointerX,player.x,dashCooldown,state]}};const classicPad=`);
 }
 writeFileSync(join(dir,'mobile-assembly.json'),JSON.stringify({base,probe,edits:[...edits]},null,2));
 execFileSync(process.execPath,['tools/build.mjs'],{cwd:dir,windowsHide:true});
 return dir;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)console.log(assemble());
