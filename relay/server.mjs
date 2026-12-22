import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { once } from 'node:events';
import { execFile } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { WebSocketServer } from 'ws';
import { homedir } from 'node:os';
import { join, isAbsolute } from 'node:path';
import { accounts, accountProtocols } from './accounts.mjs';
import { manageRooms } from './rooms.mjs';

const read = path => readFileSync(new URL(path, import.meta.url),'utf8');
function assets() {
  const files = new Map();
  const game = read('../dist/play/兔兔对战/星际兔兔快递.html');
  const version = read('../VERSION').trim();
  files.set('/', ['text/html',read('index.html').replace('__VERSION__',version)]);
  files.set('/room.css',['text/css',read('room.css')]);
  files.set('/room.js',['text/javascript',read('room.js')]);
  for(const asset of ['account.js','profile.js','slots.js','cache.js'])files.set('/'+asset,['text/javascript',read(asset)]);
  if (!game.includes('__ROOM_TRANSPORT__') || !game.includes('__ROOM_ROLE__')) {
    throw Error('请先在项目根目录运行 node tools/build.mjs，再启动好友房。');
  }
  // 与大厅使用同一份构建目录；仅接收已装配的联机引擎和稳定 slot。
  const catalog = JSON.parse(game.match(/^const gameModules = (.*);$/m)[1]);
  const choices = new Set(['party','duel'].flatMap(engine=>catalog[engine].map(g=>engine+'/'+g.slot)));
  function page(id,html) {
    // 仅在好友房交付时绑定每个 iframe 自己的存档视图。局域网和离线构建不变。
    if(!html.includes("<script>'use strict';"))throw Error('游戏存档入口缺失');
    html=html.replace("<script>'use strict';","<script>'use strict';\nconst localStorage=window.parent.playerStorage?.() ?? window.localStorage;");
    if(id==='hub')html=html.replace('</head>',()=>'<style>'+read('profile.css')+'</style></head>');
    // 主页面在脚本末尾才装配目标视图。慢网下不能先展示模板中的本地双人准备页。
    html=html.replace('</head>',`<style>
      html:not(.mounted) body{visibility:hidden}
      html:not(.mounted)::after{content:'星际兔兔　·　加载中…';position:fixed;inset:0;display:grid;place-items:center;background:#090f20;color:#85fbe1;font:600 16px system-ui}
    </style></head>`).replace('</script>',"\ndocument.documentElement.classList.add('mounted');\n</script>");
    const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
    const hash = createHash('sha256').update(script.replaceAll('\r\n','\n')).digest('base64');
    files.set('/play/'+id,['text/html',html,hash]);
  }
  for (const role of ['hub','guest','host']) {
    page(role, game.replaceAll('__ROOM_TRANSPORT__','friends')
      .replaceAll('__ROOM_ROLE__',role).replaceAll('__ROOM_LINKS__','')
      .replace('</head>','<style>#back,#solo,#night,.squadLink{display:none!important}</style></head>'));
  }
  // 单机只提供这两个独立页面，不开放静态目录、Windows 服务或磁盘存档接口。
  for(const [id,file] of [['ai','极夜疾驰-AI对战.html'],['classic','经典单人.html']]){
    page(id,read('../dist/play/兔兔对战/'+file).replace('href="星际兔兔快递.html#home"','href="hub#solo"'));
  }
  // 同一版本号也会多次部署；用实际提供的资源计算批次，不读取工作树或服务器配置。
  const digest=createHash('sha256');
  for (const [path,[,body]] of files) digest.update(path).update('\0').update(body);
  const lobby=files.get('/');
  lobby[1]=lobby[1].replace('__BUILD__',digest.digest('hex').slice(0,12));
  return {files,choices};
}

export async function start({port=18733, publicOrigin='', database=publicOrigin?'/var/lib/star-bunny/players/accounts.sqlite':':memory:', ...limits}={}) {
  if (publicOrigin && (!publicOrigin.startsWith('https://') || new URL(publicOrigin).origin!==publicOrigin)) {
    throw Error('PUBLIC_ORIGIN 只允许不带路径和末尾斜杠的 HTTPS 来源');
  }
  if(publicOrigin&&!isAbsolute(database))throw Error('公网账户需要独立的持久数据库绝对路径');
  const {files,choices}=assets();
  const players=accounts(database,!!publicOrigin,limits.now);
  const origin=()=>publicOrigin || `http://127.0.0.1:${server.address().port}`;
  const allowed=req=>req.headers.host===new URL(origin()).host;
  const server=createServer((req,res)=>{
    const asset=files.get(req.url.split('?')[0]);
    if (!allowed(req) || !asset || req.method!=='GET') return res.writeHead(404).end();
    const [mime,body,hash]=asset;
    const policy = hash
      ? `script-src 'sha256-${hash}'; style-src 'unsafe-inline'; frame-ancestors 'self'`
      : `script-src 'self'; style-src 'self'; connect-src 'self' ${origin().replace(/^http/,'ws')}; frame-src 'self'; frame-ancestors 'none'`;
    res.writeHead(200,{
      'Content-Type':mime+'; charset=utf-8','Cache-Control':'no-store',
      'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':`default-src 'none'; base-uri 'none'; form-action 'none'; img-src 'self' data:; ${policy}`
    });
    res.end(body);
  });
  const wss = new WebSocketServer({noServer:true, maxPayload:128*1024, perMessageDeflate:false});
  const {sweep} = manageRooms(wss,{...limits,choices});
  server.on('upgrade',(req,socket,head)=>{
    const protocol=req.headers['sec-websocket-protocol'];
    const target=accountProtocols.includes(protocol)?players:wss;
    if (!allowed(req) || req.headers.origin!==origin() || req.url!=='/relay' ||
        (target===wss ? protocol!==undefined||wss.clients.size>=80 : players.clients.size>=24)) {
      socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
      return;
    }
    target.handleUpgrade(req,socket,head,ws=>target.emit('connection',ws,req));
  });
  server.listen(port,'127.0.0.1');
  await once(server,'listening');
  return {origin:origin(), sweep, close:async()=>{
    const closed=[wss,players].map(target=>new Promise(resolve=>{
      for(const ws of target.clients)ws.terminate();
      target.close(resolve);
    }));
    await Promise.all([...closed,new Promise(resolve=>server.close(resolve))]);
  }};
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  process.umask(0o077);
  const database=process.env.BUNNY_DATABASE||(process.env.PUBLIC_ORIGIN?undefined:join(homedir(),'.starbunny-preview.sqlite'));
  const {origin}=await start({database,port:Number(process.env.BUNNY_PORT||18733),publicOrigin:process.env.PUBLIC_ORIGIN});
  console.log('星际兔兔 · 好友房预览：'+origin+'  （Ctrl+C 停止）');
  if (process.argv.includes('--open') && process.platform==='win32' && !process.env.PUBLIC_ORIGIN) {
    execFile('explorer.exe',[origin],{windowsHide:true},()=>{});
  }
}
