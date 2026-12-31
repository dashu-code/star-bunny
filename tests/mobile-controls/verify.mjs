import {assemble} from './assemble.mjs';
import {output} from './edge.mjs';
import {engine} from './engine.mjs';
import {party} from './party.mjs';
import {lan} from './lan.mjs';
import {screens,pair} from './screens.mjs';
import {native,desktop} from './native.mjs';
import {fullscreen} from './full.mjs';
import {overlays} from './overlays.mjs';
import {skills} from './skills.mjs';
import {recovery} from './recovery.mjs';
const groups={
 recovery:['qa',recovery],
 skills:['qa',skills],
 overlays:['qa',overlays],
 arena:['qa',dir=>engine(dir,'arena')],duel:['qa',dir=>engine(dir,'duel')],party:['qa',party],
 native:['qa',native],desktop:['qa',desktop],lan:['candidate',lan],pair:['candidate',pair],full:['candidate',fullscreen],
 before:['base',dir=>screens(dir,false)],after:['candidate',dir=>screens(dir,true)]
};
const chosen=process.argv.slice(2),work=new Map();
console.log('证据目录',output);
for(const name of chosen.length?chosen:Object.keys(groups)){
 if(!Object.hasOwn(groups,name))throw Error('未知检查组 '+name);
 const [key,verify]=groups[name];
 if(!work.has(key))work.set(key,assemble({probe:key==='qa',baseline:key==='base'}));
 await verify(work.get(key));
}
