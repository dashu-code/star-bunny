import {cpSync,readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';import {execFileSync} from 'node:child_process';
export const root=fileURLToPath(new URL('../../',import.meta.url));
export function assemble(probe=false){
 const dir=mkdtempSync(join(tmpdir(),'Bunny-Final-'));
 for(const part of ['src','tools','tests','examples','兔兔对战','VERSION','relay'])cpSync(join(root,part),join(dir,part),{recursive:true,filter:p=>!/[\\/](?:node_modules|evidence|\.env|test-saves)$/.test(p)});
 function edit(path,anchor,next){const file=join(dir,'src',path),raw=readFileSync(file,'utf8');if(raw.split(anchor).length!==2)throw Error(path+': '+anchor);writeFileSync(file,raw.replace(anchor,()=>next))}
 const pieces=['outcome','flight','landing','player'].map(name=>'// @part ui/match-result-cg/'+name+'\n').join('');
 for(const page of ['ai','duel','party']){
  const isParty=page==='party',ai=page==='ai';
  const target=isParty?'ui/lobby':ai?'games/ai/menu':'ui/duel-menu';
  const tag='// @part '+target;edit('entry/'+page+'.list',tag,pieces+tag);
  const begin=isParty?'function refresh(){':'function renderMenu(){';
  const actor=ai?`local(0,-5,-.35,1.55,()=>hull(skin,51));`:`rabbit(me,0,0,1,1,0,time,true,skin);`;
  const mount=`const finalFlight=mountBunnyResult('${page}',(ctx,skin,time,won)=>{
   const saved=g;try{g=ctx;if(won||${ai}){${actor}}else headgear(skin,looks[skin][1],looks[skin][2],'#241d59')}finally{g=saved}
  }${isParty?',state=>partyRules[state.mode]?.cooperative===true':''});\n`;
  edit(target+'.js',begin,mount+begin);
  // 手动装配只插观察点。对局、结算、存档、输入及通信代码保持原样。
  if(isParty)edit(target+'.js',"const i=p.i,c=side(i),win=s.winners.includes(i),card=document.createElement('article');","const i=p.i,c=side(i),win=s.winners.includes(i),card=document.createElement('article');card.dataset.flightSeat=i;");
  if(isParty)edit(target+'.js','const beat=s.phase===','finalFlight(s,me,netReady,looks);const beat=s.phase===');
  else edit(target+'.js','recordMatch();','recordMatch();finalFlight(s,me,!online||paired,looks,joined);');
  if(probe){
   const file=isParty?'entry/party-loop.js':ai?'games/ai/view.js':'ui/duel.js';
   const snapshot=isParty?`{state:()=>s,seat:()=>me,refresh,start,end,step,goLobby,portResult}`:`{state:()=>s,seat:()=>me,key:code=>keys.has(code),refresh:renderMenu,record:()=>book.rows.length,finish,startRound,update,mode}`;
   const path=join(dir,'src',file);writeFileSync(path,readFileSync(path,'utf8')+'\nwindow.__flightQA='+snapshot+';\n');
  }
 }
 execFileSync(process.execPath,['tools/build.mjs'],{cwd:dir,windowsHide:true});return dir;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(assemble(process.argv.includes('--probe')));
