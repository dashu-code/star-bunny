// 只支持三种显式检查。没有发送、自动领取、执行正文、后台常驻或模型入口。
import {withReplay,github} from './source.mjs';
import {collect} from './reconcile.mjs';
import {processRound} from './round.mjs';
import {isAbsolute} from 'node:path';
const [action,source,state,key,proof,...extra]=process.argv.slice(2);
try{
 if(!source||!state||!isAbsolute(state)||extra.length||[action,source,state,key,proof].some(x=>x?.startsWith('--')))throw Error('用法: start|check|end 已有协作工具仓库 清单绝对路径 [工单键或 *] [证据文件]');
 process.exitCode=await withReplay(source,load=>processRound({action,state,proof,detail:key==='*'?'':key,fetch:()=>collect(load,github)}));
}catch(e){
 const reason=e.code||e instanceof SyntaxError||e.message.length>140?'文件、隔离依赖或并发检查异常':e.message;
 console.error('阻塞：'+reason+'。未完成核对，不发送也不按旧缓存放行。');process.exitCode=3;
}
