// No runtime imports: the browser must also run this game offline via file://.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { compileContent } from './content.mjs';
import { catalog, compileRules, compileLocal, readGames } from './modules.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const production = process.argv.includes('--production');
const out = join(root, 'dist', production ? 'package' : 'play', '兔兔对战');
const read = file => readFileSync(join(root, 'src', file), 'utf8');
const pages = {main: '星际兔兔快递.html', ai: '极夜疾驰-AI对战.html', classic: '经典单人.html'};
const files = new Map();
const games = readGames();
const src = join(root,'src');
const rules = {duel:compileRules('duel',src,games), party:compileRules('party',src,games)};

function parts(name) {
  return read(`entry/${name}.list`).trim().split('\n').map(line => {
    if (line === '// @local') return compileLocal(src, games);
    if (line === '// @catalog') return catalog(games);
    if (line === '// @games duel') return rules.duel;
    if (line === '// @games party') return rules.party;
    if (line === '// @content') return compileContent(src);
    if (line === '// @shared' && name !== 'shared') return parts('shared');
    const ref = /^\/\/ @part ((?:[a-z-]+\/)+[a-z-]+)$/.exec(line);
    if (!ref) throw Error(`Invalid entry/${name}.list: ${line}`);
    return read(`${ref[1]}.js`).trimEnd() + '\n';
  }).join('');
}

function script(page) {
  if (page === 'classic') return read('games/classic/rules.js');
  if (page === 'ai') return '\n'+parts('ai')+read('ui/guards.js');
  return read('entry/main.js')
    .replace(/^\/\/ @bundle (party|duel|hub|puzzles|local)\n/gm, (_, name) => parts(name))
    .replace('// @part ui/guards\n', () => read('ui/guards.js'));
}

for (const [id, name] of Object.entries(pages)) {
  const body = "'use strict';\n" + parts('common') + script(id);
  if (/<\/script/i.test(body)) throw Error(`Unexpected closing script tag: ${name}`);
  new Script(body, {filename:name});
  const html = read(id === 'main' ? 'ui/main.html' : `games/${id}/page.html`)
    .replace(/@@([a-z0-9-]+\.css)@@/g, (_, file) => read(id === 'main' || file === 'handbook.css' ? `ui/styles/${file}` : `games/${id}/${file}`))
    .replace('@@script@@', () => body);
  if (html.includes('@@') || !html.includes(`<script>${body}</script>`)) throw Error(`Incomplete ${name}`);
  files.set(name, html);
}
for (const file of ['room.cs','双击开房.cmd','双击AI对战-自动存档.cmd','双击陪练-自动存档.cmd',
  '玩法与联机说明.txt','一键更新.cmd','update.ps1']) {
  const data = readFileSync(join(root, '兔兔对战', file));
  if (production) files.set(file, data);
  else if (file==='room.cs') files.set(file, '\uFEFF#define STARBUNNY_PREVIEW\n'+data.toString().replace(/^\uFEFF/,''));
  else if (file==='玩法与联机说明.txt') {
    const guide = data.toString();
    const notes = '试玩版 · 不支持正式更新，请完整解压到独立目录。\r\n';
    files.set(file, '\uFEFF'+notes+guide.replace(/^\uFEFF/,'')
      .replaceAll('StarBunny\\scores','StarBunny-Preview\\scores')
      .replace(/更新与恢复（Windows）[\s\S]*?(?=专属技能：Q 键)/, ''));
  } else if (!['一键更新.cmd','update.ps1'].includes(file)) files.set(file,data);
}
mkdirSync(out, {recursive:true});
if (existsSync(join(out,'release.json'))) throw Error('Refusing to overwrite a signed installation.');
for (const [name, data] of files) writeFileSync(join(out, name), data);
console.log(`Built ${files.size} files in ${out}`);
