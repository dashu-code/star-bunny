import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

export const source = fileURLToPath(new URL('../src/', import.meta.url));
// Compatibility contract, not display order. A changed slot requires protocol/save review.
const slots = {
  duel: ['stars','zone','core','race','shuffle','ink','ball','crown','arena'],
  party: ['ark','tug','overload','trail','garden','music','ember','hold','rift'],
  solo: ['ai','classic']
};
const sections = {duel:['versus'], party:['squad','casual','expedition'], solo:['solo'], local:['solo','relax']};
const text = v => typeof v === 'string' && v.trim() && !/[<>]/.test(v);
const pair = v => Array.isArray(v) && v.length === 2 && v.every(text);
const fields = ['version','id','engine','section','order','name','tag','brief','color','icon'];
const extra = {duel:['lobbyName','tip','goal','hint'], party:['skin','lesson','card','casual'], solo:['skin'], local:['skin','hint','controls']};

export const validId = id => typeof id === 'string' && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id)
  && !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(id);

function game(src, id) {
  const dir = join(src, 'games', id);
  const fail = msg => { throw Error(`games/${id}/game.json: ${msg}`); };
  let g;
  try { g = JSON.parse(readFileSync(join(dir, 'game.json'), 'utf8')); }
  catch (e) { fail(e.message); }
  if (!validId(id) || !g || g.id !== id || g.version !== 1) fail('版本应为 1，id 必须与目录名一致');
  const {engine, slot, section, order} = g;
  if (typeof engine !== 'string') fail('engine 必须是字符串');
  if (engine === 'local') {
    if (Object.values(slots).flat().includes(id) || !text(g.hint) || !Array.isArray(g.controls) ||
        !g.controls.length || !g.controls.every(pair)) fail('本地游戏不得占用保留 ID，须填写 hint 和 controls');
  } else if (!Object.hasOwn(slots, engine) || !Number.isInteger(slot) || slots[engine][slot] !== id)
    fail('不兼容的 engine/slot，禁止重用或擅自增减联机与存档编号');
  const sectionIndex = engine === 'party' ? Math.floor(slot/3) : 0;
  if (engine === 'local' ? !sections.local.includes(section) : section !== sections[engine][sectionIndex]) fail('分区与引擎不匹配');
  const allowed = [...fields, ...extra[engine]];
  if (engine !== 'local') allowed.push('slot');
  for (const key of Object.keys(g)) if (!allowed.includes(key)) fail(`未知字段 ${key}`);
  if (!Number.isSafeInteger(order) || order < 0) fail('order 必须是非负整数');
  if (![g.name,g.tag,g.brief].every(text) || typeof g.color !== 'string' || !/^#[0-9a-f]{6}$/i.test(g.color) ||
      !text(g.icon) || !/^[a-z0-9 .,\-]+$/i.test(g.icon)) fail('检查名称、标签、简介、颜色和 SVG 路径');
  if (engine === 'duel') {
    if (![g.goal,g.tip,g.hint].every(text) || ('lobbyName' in g && !text(g.lobbyName))) fail('缺少对战目标或手册');
  } else if (!Number.isInteger(g.skin) || g.skin < 0 || g.skin > 7) fail('无效 skin');
  if (engine === 'party' && (!pair(g.lesson) || !pair(g.card))) fail('lesson、card 各需两段文字');
  if (section === 'casual') {
    const c = g.casual;
    if (!c || Object.keys(c).some(k=>!['hint','unit','targets'].includes(k)) || !text(c.hint) || !text(c.unit) || !Array.isArray(c.targets) || c.targets.length !== 3 ||
        !c.targets.every(n => Number.isSafeInteger(n) && n > 0)) fail('合作冲分须配置提示、单位与三档目标');
  } else if ('casual' in g) fail('只有合作冲分使用 casual');
  return g;
}

export function readGames(src = source) {
  const all = readdirSync(join(src,'games'), {withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>game(src,d.name));
  for (const id of Object.values(slots).flat()) if (!all.some(g=>g.id===id)) throw Error(`缺少已注册的游戏 ${id}`);
  const orders = new Set(), names = new Set();
  for (const g of all) {
    const key = `${g.section}/${g.order}`;
    if ((g.engine !== 'local' && orders.has(key)) || names.has(g.name) || names.has(g.lobbyName)) throw Error(`${g.id}: 大厅排序或显示名重复`);
    if (g.engine !== 'local') orders.add(key);
    names.add(g.name);
    if (g.lobbyName) names.add(g.lobbyName);
  }
  const groups = Object.fromEntries(Object.keys(slots).map(engine=>[engine, all.filter(g=>g.engine===engine).sort((a,b)=>a.slot-b.slot)]));
  groups.local = all.filter(g=>g.engine==='local').sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  return groups;
}

export function catalog(games = readGames()) {
  return `const gameModules = ${JSON.stringify(games)};
const partyGames=gameModules.party, modeNames=partyGames.map(g=>g.name);
const circuits=gameModules.duel.map(g=>({...g}));
`;
}

// Rules share the engine's lexical scope, as do the existing .list fragments. Don't execute them at build time.
export function compileRules(engine, src = source, games = readGames(src)) {
  if (!['party','duel'].includes(engine)) throw Error('无效的规则引擎');
  const blocks = games[engine].map(({id})=>{
    const dir = join(src, 'games', id);
    const parts = ['rules.js', ...readdirSync(dir).filter(f=>f.endsWith('.js') && f!=='rules.js').sort()];
    return parts.map((file,i)=>{
      const body = readFileSync(join(dir,file),'utf8');
      if (!i && !new RegExp(`^const ${id}Rules\\s*=`, 'm').test(body)) throw Error(`${id}/rules.js: 需要 const ${id}Rules`);
      return `// games/${id}/${file}\n${body.trimEnd()}\n`;
    }).join('');
  });
  blocks.push(`const ${engine}Rules=[${games[engine].map(g=>g.id+'Rules').join(',')}];\n`);
  const code = blocks.join('');
  new Script(code, {filename:`games/${engine}`});
  return code;
}

// The entry is a function declaration, wrapped per game; only the chosen game is mounted.
export function compileLocal(src = source, games = readGames(src)) {
  const entries = games.local.map(({id})=>{
    const path = join(src,'games',id,'game.mjs');
    const body = readFileSync(path,'utf8');
    if (!/^export default function mount\(/m.test(body)) throw Error(`${path}: 需要 export default function mount(...)`);
    const factory = body.replace(/^export default function mount\(/m,'function mount(');
    const code = `context=>{\n${factory}\nreturn mount(context);\n}`;
    new Script(`(${code})`, {filename:path});
    return `${JSON.stringify(id)}:${code}`;
  });
  return `const localGames={${entries.join(',\n')}};\n`;
}
