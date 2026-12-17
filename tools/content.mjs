import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// IDs are used by the battle simulation. The save file records progress, not a copy of the level.
const missions = ['hunt', 'beacon', 'escort', 'collect', 'nest', 'siege', 'boss'];
const fields = new Set(['normal', 'elite', 'hpScale', 'puzzle']);
export function compileStation(stage, {boss, mode, puzzles, location}) {
  const fail = reason => { throw Error(`${location}: ${reason}`); };
  const variants = Array.isArray(stage) ? stage : [stage];
  if (!variants.length) fail('关卡至少需要一个变体');
  return variants.map(v => {
    if (!v || typeof v !== 'object' || Object.keys(v).some(key => !fields.has(key))) fail('未知关卡字段');
    if ((v.normal === 'boss') !== boss) fail('仅章末站必须是 boss');
    const elite = boss ? [] : v.elite;
    if ((boss && 'elite' in v) || !Array.isArray(elite) || (!boss && !elite.length)) fail('普通站必须设置 elite，首领站不能设置');
    const names = [v.normal, ...elite];
    if (new Set(names).size !== names.length) fail('任务重复');
    if (names.some(n => !missions.includes(n) || (mode === 6 && n === 'siege')) || elite.includes('boss')) fail('无效的任务类型');
    const {hpScale = 1, puzzle} = v;
    if (!Number.isFinite(hpScale) || hpScale < 0.25 || hpScale > 4) fail('hpScale 应为 0.25 到 4');
    if (puzzle !== undefined && !puzzles.includes(puzzle)) fail(`未知解谜小游戏 ${puzzle}`);
    return {normal: missions.indexOf(v.normal), elite: elite.map(k => missions.indexOf(k)), hpScale,
      puzzle: puzzle === undefined ? undefined : puzzles.indexOf(puzzle)};
  });
}

function campaign(src, folder, mode, chapters, size, puzzles) {
  const dir = join(src, 'levels', folder);
  const files = readdirSync(dir).filter(n => n.endsWith('.json')).sort();
  // The two fixed-length save slots are also validated by room.cs. Do not silently resize them.
  if (files.length !== chapters) throw Error(`${folder}: 存档格式要求 ${chapters} 章`);
  return files.map((name, ch) => {
    const path = join(dir, name);
    if (name !== `0${ch+1}.json`) throw Error(`${path}: 章节编号应从 01 连续递增`);
    let stages;
    try { stages = JSON.parse(readFileSync(path,'utf8')); }
    catch (e) { throw Error(`${path}: ${e.message}`); }
    if (!Array.isArray(stages) || stages.length !== size) throw Error(`${path}: 每章应有 ${size} 站`);
    return stages.map((stage, i) => compileStation(stage, {boss:i===size-1, mode, puzzles, location:`${path} 第 ${i+1} 站`}));
  });
}

export function compileContent(src) {
  const dir = join(src, 'minigames');
  const ids = readdirSync(dir, {withFileTypes:true}).filter(d => d.isDirectory()).map(d => d.name).sort();
  if (!ids.length) throw Error('没有解谜小游戏');
  const games = ids.map((id,i) => {
    if (!/^\d\d-[a-z][a-z0-9-]*$/.test(id) || Number(id.slice(0,2)) !== i) throw Error(`${id}: 小游戏目录须从 00- 开始连续编号`);
    const path = join(dir, id, 'game.mjs');
    const code = readFileSync(path,'utf8');
    if (!/^export default \{/m.test(code)) throw Error(`${path}: 需要 export default { ... }`);
    // Keep helpers private. Do not run plug-in code while creating a package.
    return `// ${id}\n(() => {\n${code.replace(/^export default \{/m, 'return {')}\n})()`;
  });
  const campaigns = {6:campaign(src, 'ember', 6, 3, 5, ids), 7:campaign(src, 'hold', 7, 6, 6, ids)};
  return `const campaigns = ${JSON.stringify(campaigns)};\nconst radioGames = [\n${games.join(',\n')}\n];\n`;
}
