import {readFileSync} from 'node:fs';
export const load=(folder,name,varname)=>Function(readFileSync(new URL(`../../src/games/${folder}/${name}.js`,import.meta.url),'utf8')+`;return ${varname}`)();
