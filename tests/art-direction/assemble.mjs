// 仅改 mkdtemp 下的副本。锚点必须唯一；不把上游变动默默吞掉。
import{cpSync,mkdtempSync,readFileSync,writeFileSync}from'node:fs';
import{fileURLToPath}from'node:url';import{tmpdir}from'node:os';import{join,resolve}from'node:path';import{execFileSync}from'node:child_process';
export const root=fileURLToPath(new URL('../../',import.meta.url));
export function assemble({old=false,probe=false}={}){
 const dir=mkdtempSync(join(tmpdir(),'Bunny-Port-'));
 for(const name of ['src','tools','tests','examples','兔兔对战','VERSION','relay'])cpSync(join(root,name),join(dir,name),{recursive:true,filter:p=>!/[\\/](?:node_modules|evidence|\.env|test-saves)$/.test(p)});
 const path=p=>join(dir,'src',p),read=p=>readFileSync(path(p),'utf8').replaceAll('\r\n','\n'),write=(p,v)=>writeFileSync(path(p),v);
 function edit(p,at,val){const src=read(p);if(src.split(at).length!==2)throw Error(p+' 锚点不唯一: '+at);write(p,src.replace(at,()=>val))}
 const art='ui/art-direction/';
 function images(target,names){
  const entries=names.map(k=>[k,'data:image/webp;base64,'+readFileSync(path(art+'plates/'+k+'.webp')).toString('base64')]);
  write(art+target+'.js','const postArt='+JSON.stringify(Object.fromEntries(entries))+';\n');
 }
 if(!old){
  images('plates',['harbor','ball','zone','race']);images('kit',['pitch','squad']);
  const at='// @part ui/hub\n';edit('entry/hub.list',at,'// @part '+art+'plates\n// @part '+art+'port\n'+at);
  for(const page of ['duel','ai'])edit('entry/'+page+'.list','// @shared','// @part '+art+'kit\n// @part '+art+'football\n// @shared');
  const last='@media(max-width:358px){.webHub .brand span{display:none}.webHub .top{gap:3px}.testLinks a{font-size:12px}}';
  edit('ui/styles/hub.css',last,last+'\n'+read(art+'port.css'));
  edit('ui/hub.js','poster(a.firstChild,area.id);return a;',"poster(a.firstChild,area.id);if(area.id==='expedition')postCover(a,'harbor');return a;");
  const tile="if(area.id!=='versus'){";edit('ui/hub.js',tile,"if(area.id==='versus'&&postCovers[game.href])postCover(a,postCovers[game.href]);\n "+tile);
  edit('modes/side-games.js',"'空格射门 · ↑↓ 选角'","(!vectorGame&&postTouch?'点射门 · 拖动选角':'空格射门 · ↑↓ 选角')");
  edit('modes/side-games.js',"'带球中 · 空格射门'","(!vectorGame&&postTouch?'带球中 · 点射门':'带球中 · 空格射门')");
  edit('modes/side-games.js',"'靠近抢断 · E 解围'","(!vectorGame&&postTouch?'靠近抢断 · 盾解围':'靠近抢断 · E 解围')");
  edit('ui/duel.js','const msg=playerMessage(s.label,i=>names[i],namedDuel)',"const msg=postTouch&&s.rule===6&&s.label===circuits[6].goal?'靠近带球 · 点击射门':playerMessage(s.label,i=>names[i],namedDuel)");
  const menu="$('hubBack').hidden=play||!!friendRoom;";
  edit('ui/duel-menu.js',menu,menu+'postResultExit();');
  const exit='#hubBack{color:#82f7dc;font-weight:750;padding:8px 14px;border-radius:10px;background:#82f7dc12;border:1px solid #82f7dc42}';
  edit('ui/styles/duel.css',exit,exit+'\n'+read(art+'return.css'));
  const field='  rr(43,118,1114,444,12,',ball='  local(b.x,b.y,(b.x+b.y)/31,1,()=>{';
  edit('modes/side-games.js',field,'  if(postGround(t)){g.restore();return}\n'+field);
  edit('modes/side-games.js',ball,'  if(postBall(b))return;\n'+ball);
  for(const [p,fn]of [['ui/duel.js','courier'],['games/ai/view.js','ship']]){
   const echo='if(p.txt){g.shadowColor=';
   edit(p,echo,'if(p.txt&&postHideEcho(p.txt))continue;'+echo);
   const sig='function '+fn+'(p,i,t){';edit(p,sig+'fluxTrail(p,i,t);',sig+'if(postPlayer(p,i,t))return;fluxTrail(p,i,t);');
  }
 }
 if(probe)for(const p of ['ui/duel.js','games/ai/view.js'])write(p,read(p)+`\nwindow.qa={get s(){return s},get me(){return me},get paired(){return paired},get view(){return ${old?'null':'postGame'}},get t(){return cinema},choose:applyKind,refresh:renderMenu};\n`);
 execFileSync(process.execPath,['tools/build.mjs'],{cwd:dir,windowsHide:true});return dir;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(assemble({old:process.argv.includes('--old'),probe:process.argv.includes('--probe')}));
