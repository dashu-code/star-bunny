// 只在新临时目录接线。原工作树、正式规则表、服务端和上传白名单均不修改。
import {cpSync,readFileSync,writeFileSync,mkdtempSync,copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';import {fileURLToPath} from 'node:url';import {execFileSync} from 'node:child_process';
export const root=fileURLToPath(new URL('../../',import.meta.url));
export function assemble(probe=false){
 const dir=mkdtempSync(join(tmpdir(),'Bunny-Crew-'));
 for(const part of ['src','tools','tests','examples','兔兔对战','VERSION','relay'])cpSync(join(root,part),join(dir,part),{recursive:true,filter:p=>!/[\\/](?:node_modules|evidence|\.env|test-saves)$/.test(p)});
 function patch(path,old,next){const file=join(dir,'src',path),raw=readFileSync(file,'utf8');if(raw.split(old).length!==2)throw Error(path+': '+old);writeFileSync(file,raw.replace(old,()=>next))}
 const lobby='ui/lobby.js',net='network/party.js',input='ui/party-input.js',core='core/squad.js';
 copyFileSync(new URL('bridge.js',import.meta.url),join(dir,'src/ui/crew-preview.js'));
 patch('entry/party.list','// @games party','// @games party\n// @part ui/crew-preview');
 patch(core,'if(voyage()||mellow())return partyRules','if(voyage()||mellow()||s.refit)return partyRules');
 patch(core,"phase('end');saveResults()","phase('end');if(s.refit){s.endedAt=Date.now();refit.record()}else saveResults()");
 patch('ui/squad.js',"if(voyage()){drawVoyage(t);return}","if(refit.game()){refit.draw(t);return}if(voyage()){drawVoyage(t);return}");
 patch('network/state.js','JSON.stringify(state,','JSON.stringify(state.refit?refit.snapshot(state):state,');
 patch(net,'const c=input[i];c.x=','if(s.refit)return refit.command(i,x,y,cmd,k);const c=input[i];c.x=');
 patch(net,'input[i]=blank();s.ready[i]=false;',`if(s.refit)refit.resetSeat(i);input[i]=blank();s.ready[i]=false;`);
 patch(net,'s=JSON.parse(msg.slice(1));netReady=true;','s=JSON.parse(msg.slice(1));netReady=true;if(s.refit)refit.receive();if(s.refit&&s.phase===\'end\')refit.record();');
 patch(net,"s.phase==='end'&&!voyage()", "s.phase==='end'&&!s.refit&&!voyage()");
 patch(net,"if(ws!==w)return;netReady=false;", "if(ws!==w)return;if(s.refit)refit.clear();netReady=false;");
 patch(lobby,"s.puzzle=s.fight=s.v=null;","refit.clear();delete s.refit;s.puzzle=s.fight=s.v=null;");
 patch(lobby,"const board=$('results');if(mellow())",`const board=$('results');if(s.refit)refit.finish(board,watched);else if(mellow())`);
 patch(lobby,"const caption=mellow()?",`const caption=refit.game()?'小队难度':mellow()?`);
 patch(lobby,'const detail=allHuman?',`const detail=refit.game()?refit.game().grades[partyGrade(s)]:allHuman?`);
 patch(lobby,"if(mellow())cfg.append",`if(!refit.game()&&mellow())cfg.append`);
 patch(lobby,'if(s.phase!==\'lobby\')stamps();','refit.update();if(s.phase!==\'lobby\')stamps();');
 patch(input,'s.paused=!s.paused;','refit.clear();s.paused=!s.paused;');
 patch(input,'showHandbook({friends:',`if(refit.game())return refit.guide();showHandbook({friends:`);
 patch(input,"showLog();$('book').showModal()",`showLog();refit.history();$('book').showModal()`);
 patch(input,'$(id).onclick=()=>intent(cmd);',`$(id).onclick=()=>refit.game()?(s.mode!==5&&refit.press(cmd)):intent(cmd);`);
 patch(input,'if(!active()||![',`if(refit.key(e))return;if(!active()||![`);
 patch(input,"if(keys.delete(e.code))intent()",`if(!refit.key(e,true)&&keys.delete(e.code))intent()`);
 patch(input,'C.onpointerdown=e=>{C.setPointerCapture',`C.onpointerdown=e=>{if(refit.point(e))return;C.setPointerCapture`);
 patch('entry/party-loop.js','bind();refresh();connect();','bind();refit.bind();refresh();connect();');
 if(probe){const file=join(dir,'src/entry/party-loop.js');writeFileSync(file,readFileSync(file,'utf8')+`\nwindow.crewQA={get s(){return s},get me(){return me},get ready(){return netReady},get rows(){return refit.records()},get old(){return [...cache.values()]},get legacyKey(){return key},logRows,intent,refit,command,step,end,option,pause,goLobby,refresh,close:()=>ws.close(),get input(){return input}};\n`)}
 execFileSync(process.execPath,['tools/build.mjs'],{cwd:dir,windowsHide:true});return dir;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(assemble(process.argv.includes('--probe')));
