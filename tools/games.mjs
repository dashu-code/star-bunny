// 开发命令仅操作源码。新建只写新目录，绝不覆盖同名模块。
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readGames, source, validId } from './modules.mjs';
import { puzzles } from './content.mjs';

export function inventory(src = source) {
  const games = Object.values(readGames(src)).flat().map(g=>({
    ...g, path:`src/games/${g.id}/`,
    entry:g.engine==='local'?`#game/${g.id}`:g.engine==='solo'?`${g.id==='ai'?'极夜疾驰-AI对战':'经典单人'}.html`:`#${g.engine}/${g.slot}`
  }));
  return games.concat(puzzles(src).map(({id,name})=>({id,name,engine:'puzzle',path:`src/minigames/${id}/`,entry:'益智街机 / 远征'})));
}

export function scaffold(kind, key, name, src = source) {
  if (!['local','puzzle'].includes(kind) || !validId(key) || !name?.trim() || name.includes('@@') || /[<>"'\\\r\n]/.test(name))
    throw Error('格式：new local|puzzle 英文短名 "中文标题"。短名以小写字母开头，只用小写字母、数字、单连字符。');
  const rows = inventory(src);
  if (rows.some(g=>g.id===key || g.name===name || g.lobbyName===name || (kind==='puzzle' && g.engine==='puzzle' && g.id.slice(3)===key)))
    throw Error('ID 或名称已使用，请换一个');
  const local = kind==='local', index = rows.filter(g=>g.engine==='puzzle').length;
  if (!local && index>99) throw Error('两位编号已满，先讨论协议升级');
  const id = local ? key : `${String(index).padStart(2,'0')}-${key}`;
  const path = `${local?'games':'minigames'}/${id}`;
  const read = file => readFileSync(new URL(`../examples/${local?'local':'03-pulse'}/${file}`,import.meta.url),'utf8');
  const files = {'game.mjs':read('game.mjs')};
  if (local) {
    const game = {...JSON.parse(read('game.json')),id,name};
    files['game.json'] = JSON.stringify(game,null,2)+'\n';
  } else files['game.mjs'] = files['game.mjs'].replace("name: '追踪脉冲'",()=>`name: ${JSON.stringify(name)}`);
  const dir = join(src,path);
  mkdirSync(dir);
  for (const [file,body] of Object.entries(files)) writeFileSync(join(dir,file),body,{flag:'wx'});
  return `src/${path}/`;
}

async function cli([action='list',...args]) {
  if (action==='new' && args.length===3) {
    console.log('已新建',scaffold(...args),'。编辑后运行 node tools/games.mjs check');
  } else if (action==='list') {
    for (const g of inventory()) console.log(`${g.id.padEnd(16)}${g.name}  ${g.path}  ${g.entry}`);
  } else if (action==='show') {
    const game = inventory().find(g=>g.id===args[0]);
    if (!game) throw Error('未找到该 ID，请用 list 查看');
    console.log(JSON.stringify(game,null,2));
  } else if (action==='check') {
    await import('./build.mjs');
    await import('../tests/modules.mjs');
    await import('../tests/content.mjs');
    console.log('检查通过。试玩：dist/play/兔兔对战/星际兔兔快递.html');
  } else throw Error('用法：node tools/games.mjs list | show ID | new local|puzzle 英文短名 "中文标题" | check');
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  cli(process.argv.slice(2)).catch(e=>{ console.error(e.message);process.exitCode=1; });
}
