import {test} from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,unlinkSync} from 'node:fs';import {tmpdir}from'node:os';import {join}from'node:path';
import {line,event,parallel,fixture,isolated} from './fixture.mjs';
import {audit,processRound} from '../../agent-link-round/round.mjs';
import {github,withReplay}from'../../agent-link-round/source.mjs';
import {execFileSync,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const source=process.env.BUNNY_TEAM_REPO;if(!source)throw Error('需指定 BUNNY_TEAM_REPO');
await isolated(source,async read=>{
 await test('两条并行均识别；示例或声称已读不算接手',()=>{
  const rows=fixture();rows.pop();rows.push(line(6,'dev','收到 track，我已读'));const a=read(rows);
  assert.deepEqual(a.items.map(t=>[t.status,t.phase]),[['working',''],['ready','progress'],['ready','']]);
  assert.deepEqual(audit(a).summary.blocked,['track']);
 });
 await test('新增、双备注、退修和重交；阶段通过不推进游标',()=>{
  const s=audit(read(fixture())),n=audit(read(fixture(1)),s.next),end=audit(read(fixture(2)),n.next);
  assert.deepEqual(n.summary.added,['moon']);assert.deepEqual(n.summary.changed,['ring','track']);assert.ok(!end.complete);
  assert.ok(end.lines.some(x=>x.startsWith('ring 开发可办·待正式交付')&&x.includes('draft@12')&&x.includes('advance')));
  assert.ok(end.summary.waiting.includes('orchard'));assert.ok(end.summary.missing.includes('ring'));
 });
 await test('旧同意、分行实名、无标签进展须由原维护端精确引用',()=>{
  const a=fixture().slice(0,2);a.push(event(3,'sky','new',0),event(4,'cave','new',0),line(5,'lead','<!-- parallel-owner-3-4 -->\nsky 3 和 cave 4 明确并行授权'),line(6,'dev','<!-- queue-parallel-5-dev -->\n回复 5\n'+['sky','cave'].map((k,i)=>`${3+i} ${k} 并行接手 codex/demo@${'a'.repeat(40)} codex/${k}`).join('\n')),line(7,'dev','接 5 / 6 sky 独立进展'),parallel(8,'sky',3,7,'revise','lead','补对照'));
  assert.deepEqual(read(a).items.map(t=>t.prev),[1,8,6]);a[6].body='sky 5';assert.throws(()=>read(a));
 });
 await test('无授权、越权签收、错链、错基线、已编辑、重复编号、假正式领取拒绝',()=>{
  for(const edit of [a=>a[3].role='lead',a=>a[3].role='stranger',a=>a[3].body=a[3].body.replace('3 3','3 2'),a=>a[3].body=a[3].body.replace('a'.repeat(40),'b'.repeat(40)),a=>a[3].updated_at='later',a=>a[2].updated_at='later',a=>a.push(a[4]),a=>a[2]=event(3,'ring','new',0),a=>a.push(event(10,'ring','claim',3,'dev')),a=>a.push(parallel(12,'ring',3,4,'revise','dev'))]){
   const a=fixture();edit(a);assert.throws(()=>read(a));
  }
 });
 await test('身份、缺页、漂移、断网、读口不能发',()=>{
  for(const opt of [{offline:true},{role:'stranger'},{role:'lead'},{offset:1},{sha:'b'.repeat(40)}])assert.throws(()=>read(fixture(),opt));
  for(const p of ['user','repos/else/issues/7/comments'])assert.throws(()=>github(p,{body:'x'}),/只读/);
 });
 await test('开工与上次检查双基准，后增单消失不能被悄悄遗忘',()=>{
  const a=audit(read(fixture())),b=audit(read(fixture(1)),a.next);
  assert.throws(()=>audit(read(fixture()),b.next),/缺失/);
  const v=read(fixture(2));v.items.pop();assert.throws(()=>audit(v,b.next),/缺单/);
  assert.throws(()=>audit({...v,user:44},b.next),/身份/);
 });
 await test('草稿、正式待验、已验但缺证据、已过期都不能放行',()=>{
  const a=fixture().slice(0,2),start=audit(read(a));a.push(event(3,'orchard','submit',2,'dev'));assert.equal(audit(read(a),start.next).complete,false);
  a.push(event(4,'orchard','accept',3));assert.ok(!audit(read(a),start.next).complete);
  const p={'orchard/1.1':{state:'已测',tested:'重入',evidence:'合成断言 #2',untested:'无',left:'无',why:'通过',next:'维护端'}};
  assert.ok(audit(read(a),start.next,p).complete);assert.ok(!audit(read(a,{time:9e7}),start.next,p).complete);
  const b=read(a);b.loose.push(5);assert.ok(!audit(b,start.next,p).complete);p['orchard/1.1'].evidence='无';assert.ok(!audit(read(a),start.next,p).complete);
 });
 await test('原子清单跨调用恢复，覆盖、并发、断线或损坏不得重建成零单',()=>{
  const state=join(mkdtempSync(join(tmpdir(),'Round-test-')),'manifest'),run=(action,opt)=>processRound({state,action,fetch:()=>read(fixture(),opt),write:()=>{}});
  assert.throws(()=>run('end'));assert.equal(run('start'),0);const first=readFileSync(state,'utf8');assert.throws(()=>run('start'));assert.throws(()=>run('end',{offline:true}));assert.equal(readFileSync(state,'utf8'),first);
  writeFileSync(state+'.lock','busy');assert.throws(()=>run('check'));unlinkSync(state+'.lock');assert.equal(run('end'),2);writeFileSync(state,'{}');assert.throws(()=>run('end'));
 });
});

const stage=(id,ref,body='转正式交付。',key='ring',action='advance')=>line(id,'lead',`<!-- bunny-stage-review-v1 ${key} ${ref} ${action} -->\n${body}`);
await isolated(source,async read=>{
 await test('旧阶段通过不压住新稿和问题；确认收到保留意见，不将待复验报作交付',()=>{
  for(const action of ['draft','ask']){
   const list=[...fixture(2),parallel(15,'ring',3,12,action)];
   const r=audit(read(list));assert(r.summary.waiting.includes('ring'));
   assert(!r.summary.work.includes('ring'));assert.equal(read(list).items[1].stage,'');
   list.push(parallel(16,'ring',3,15,'progress','dev','已读，等回执。'));
   assert(audit(read(list)).summary.waiting.includes('ring'));
   if(action==='ask'){
    list.push(parallel(17,'ring',3,16,'answer','lead','继续补验证。'));
    assert(audit(read(list)).summary.work.includes('ring'));
   }
  }
  const ack=[...fixture(2),parallel(15,'ring',3,12,'progress','dev','接 13，确认已读、保留本稿。')];
  assert(audit(read(ack)).lines.some(x=>x.startsWith('ring 开发可办·待正式交付')));
  assert.throws(()=>read([...ack,stage(16,15)]));
 });
 await test('错前序、旧稿、签收/提问/普通进展、伪造作者与重复意见均不能阶段放行',()=>{
  const a=fixture(1);
  for(const bad of [[stage(12,4)],[stage(12,10)],[parallel(12,'ring',3,10,'ask'),stage(13,12)],
   [parallel(12,'ring',3,10,'draft'),stage(13,9)],[parallel(12,'ring',3,10,'draft'),{...stage(13,12),role:'dev'}],
   [parallel(12,'ring',3,10,'draft'),stage(13,12),stage(14,12)],
   [event(12,'orchard','progress',2,'dev','准备实现。'),stage(13,12,'可以。','orchard')]])assert.throws(()=>read([...a,...bad]));
  assert.throws(()=>read([...fixture(),stage(7,4)]));
  assert.throws(()=>read([...fixture(2),parallel(15,'ring',3,12,'draft'),stage(16,12)]));
 });
 await test('分组通过可以继续；整稿通过还要等 working 释放；正式提交仍按原链',()=>{
  const a=fixture(2).slice(0,-2);
  for(const text of ['只通过本组，请继续下一组。','首批可继续，不是整单。','通过阶段，暂不正式提交。']){
   const s=audit(read([...a,stage(13,12,text)]));assert(s.summary.work.includes('ring'));
   assert(s.lines.some(x=>x.includes('分组通过可继续')));
  }
  const whole=[...a,stage(13,12,'复验通过，待正式交付；非正式验收。')];
  assert(audit(read(whole)).summary.blocked.includes('ring'));
  whole.push(event(14,'orchard','submit',2,'dev'),event(15,'ring','claim',3,'dev'),event(16,'ring','submit',15,'dev'));
  assert(audit(read(whole)).lines.some(x=>x.startsWith('ring 等维护·正式待验')));
 });
 await test('真正的 working 阶段送审、待答、进展按时间区分；长首段与重复已读不污染正式游标',()=>{
  const run=words=>[...fixture(),event(7,'orchard','progress',2,'dev',words)];
  for(const words of ['阶段复验：只交本轮成果，请复验。','请阶段复验两星，非整单提交。','复跑记录。'.repeat(200)+'请维护端复核本批。']){
   const list=run(words),t=read(list).items[0];assert.equal(t.status,'working');assert.equal(t.last,7);
   assert(audit(read(list)).lines.some(x=>x.startsWith('orchard 等维护·阶段待复验')));
   const lead=stage(8,7,'需要重测','orchard','revise');
   assert(audit(read([...list,lead])).summary.work.includes('orchard'));
   list.push(lead,event(9,'orchard','progress',7,'dev','已读。'));
   assert.equal(read(list).items[0].stage,'revise');
   list.push(event(10,'orchard','progress',9,'dev','请阶段复验第二稿。'));
   assert(audit(read(list)).summary.waiting.includes('orchard'));
   assert.throws(()=>read([...list,stage(11,7,'过','orchard')]));
  }
  assert(audit(read(run('等待负责人答复。'))).lines.some(x=>x.startsWith('orchard 等维护·进展待答')));
  for(const text of ['收到，正在处理。','现在暂不申请复验。','> 请阶段复验\n这是之前的话。','样式改好了，`请阶段复验` 是示例。'])assert(audit(read(run(text))).summary.work.includes('orchard'));
 });
 await test('原始授权长首段、同段签收和逐行旧合签逐项对照，未签/错项不互借基线',()=>{
  const a=fixture();a[3].body=a[3].body.replace('并行接手。\n','已并行接手，'+('保留测试。'.repeat(75)));
  assert.equal(read(a).items[1].prev,4);
  for(const bad of ['没有并行接手','示例：并行接手','未并行接手']){
   const b=fixture();b[3].body=b[3].body.replace('并行接手',bad);assert.throws(()=>read(b));
  }
  for(const sep of ['；','\n']){
   const b=[...fixture().slice(0,2),event(3,'sky','new',0),event(4,'cave','new',0),line(5,'lead','<!-- parallel-owner-3-4 -->\n3 sky / 4 cave 明确并行授权。')];
   const body='<!-- queue-parallel-5-dev -->\n接 5。'+['sky','cave'].map((k,i)=>`${3+i} ${k} 并行接手 codex/demo@${'a'.repeat(40)} codex/${k}`).join(sep);
   assert.deepEqual(read([...b,line(6,'dev',body)]).items.map(t=>t.prev),[1,6,6]);
   for(const wrong of [body.replace('codex/sky','codex/skylab'),body.replace('codex/demo@','`codex/oops` @'),body.replace('并行接手','未并行接手'),body.replace('a'.repeat(40),'b'.repeat(40))])assert.throws(()=>read([...b,line(6,'dev',wrong)]));
  }
 });
});

await test('离线原件逐一核验，缺件、变更、调包、相对路径均在调用前拒绝，不退回工作树',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'Team-pair-')),origin='files:'+dir;
 const files=['team.mjs','team-state.mjs'];
 const copy=files.map(name=>source.startsWith('files:')?readFileSync(join(source.slice(6),name)):
  execFileSync('git',['--no-replace-objects','-C',source,'show','574c3cf62f46b9cee74eaaf671450fdfa57dcc8b:tools/'+name],{windowsHide:true,env:{...process.env,GIT_NO_LAZY_FETCH:'1'}}));
 let imports=0;const load=(where=origin)=>withReplay(where,()=>imports++);
 await assert.rejects(load('files:relative'));await assert.rejects(load());
 for(const [i,name] of files.entries())writeFileSync(join(dir,name),copy[i]);
 await load();assert.equal(imports,1);
 for(const [i,name] of files.entries()){
  const file=join(dir,name);unlinkSync(file);await assert.rejects(load());
  writeFileSync(file,Buffer.concat([copy[i],Buffer.from(' ')]));await assert.rejects(load(),/工具内容不符/);
  writeFileSync(file,copy[1-i]);await assert.rejects(load(),/工具内容不符/);writeFileSync(file,copy[i]);
 }
 assert.equal(imports,1);
 await isolated(source,read=>isolated(origin,offline=>assert.deepEqual(read(fixture(2)),offline(fixture(2)))));
 for(const name of files)unlinkSync(join(dir,name));
});
await test('独立进程同一清单：草稿通过 → 新稿 → 待答 → 退修，正式阶段送审不误关',()=>{
 const state=join(mkdtempSync(join(tmpdir(),'Round-sync-')),'round');
 for(const [i,expect] of ['待正式交付','草稿待复验','并行待答','阶段退修'].entries()){
  const c=spawnSync(process.execPath,[fileURLToPath(new URL('fixture.mjs',import.meta.url)),source,state,'repeat-'+i],{windowsHide:true,encoding:'utf8',timeout:25000});
  assert.equal(c.status,i===3?2:0,c.stderr);assert(c.stdout.includes(expect),c.stdout);
  if(i===2)assert(c.stdout.includes('阶段待复验'),c.stdout);
  if(i===3)assert(c.stdout.includes('仍有未核项'));
 }
});

await isolated(source,async read=>{
 const progress=text=>[...fixture(),event(7,'orchard','progress',2,'dev',text)];
 const result=(rows,prefix)=>assert(audit(read(rows)).lines.some(s=>s.startsWith(prefix)),JSON.stringify(audit(read(rows)).lines));
 const accept=stage(8,7,'可继续下一组。','orchard');
 await test('正式送审以前缀为准，冒号后的准备页不是计划；意见不改正式号',()=>{
  for(const text of ['待复验：本轮已交两颗卫星。','请阶段复验：准备页布局已改好。','阶段复验：首轮只交准备页。','**待复验**:准备场景还原。','请阶段复验准备页。','实测后回传。\n待复验：计划页也改好了。']){
   const a=progress(text);result(a,'orchard 等维护·阶段待复验');
   const b=read([...a,accept]);assert.equal(b.items[0].last,7);assert.equal(b.items[0].reviewed,7);
   result([...a,accept],'orchard 开发可办·阶段通过可继续');
  }
 });
 await test('引用、示例、否定、未送审或未来计划不能阶段通过；明确阻塞单列',()=>{
  for(const text of ['> 待复验：首轮','`待复验：已交。`','```md\n请阶段复验：准备页。\n```','示例：待复验：未交。','上次说“请阶段复验：准备页”。','他说「阶段复验：两星。」','待复验列表还在整理。','还没送审。','暂不请阶段复验。','计划稍后请阶段复验。','如果通过再请阶段复验。','准备请阶段复验。','计划：阶段复验：两星。','无需阶段复验：两星。','待复验：暂未送审。','部分完成：还在开发。']){
   const a=progress(text);result(a,'orchard 开发可办·正式开发');assert.throws(()=>read([...a,accept]),/并行链异常 8/);
  }
  const stuck=progress('阻塞：缺维护端确认。');result(stuck,'orchard 阻塞');assert.deepEqual(audit(read(stuck)).summary.blocked,['orchard']);
  assert.throws(()=>read([...stuck,accept]));
  result([...stuck,event(8,'orchard','progress',7,'dev','已解除阻塞，继续制作。')],'orchard 开发可办·正式开发');
 });
 await test('已交版本后请求定向复测是新稿；退修→核头→复测→阶段意见，正式号不变',()=>{
  const first=progress('请阶段复验首批。'),revise=stage(8,7,'补上单人测试。','orchard','revise');
  for(const text of ['接退修，隔离渠道已核新头 abcdef1，请复测前两站单人平衡。仅阶段回报。','已交付本轮， 请维护端复测本轮。','已核新头 `fedcba9`。请负责人复测本组准备页。']){
   const rows=[...first,revise,event(9,'orchard','progress',7,'dev',text)];
   result(rows,'orchard 等维护·阶段待复验');
   assert.throws(()=>read([...rows,stage(10,7,'旧稿','orchard')]));
   const next=[...rows,stage(10,9,'请继续下一组。','orchard')];
   result(next,'orchard 开发可办·阶段通过可继续');
   assert.deepEqual([read(next).items[0].last,read(next).items[0].reviewed],[9,9]);
   assert.throws(()=>read([...next,stage(11,9,'重复','orchard')]));
  }
 });
 await test('复测不能泛化为送审：无交付、工具、计划、引用、自测、延后决定都拒绝阶段通过',()=>{
  for(const text of ['请复测前两站。','已核新头 abcdef1，我方复测前两站。','已核新头 abcdef1，请复测工具是否可用。',
   '已核新头 abcdef1，请复测后再决定是否送审。','已核新头 abcdef1，请复测本轮后再决定是否送审。',
   '已核新头 abcdef1，不要请维护端复测本轮。','之前拟写的例子：已核新头 abcdef1，请复测前两站。','已核新头 abcdef1，请复测本轮？','已核新头 abcdef1，请复测本轮吗？','示例，已核新头 abcdef1，请复测本轮。','已核新头 abcdef1，请复测。','已核新头 abcdef1，请复测本轮，这不是送审。','尚未交付本轮，请复测本轮。',
   '示例：已核新头 abcdef1，请复测本轮。','已核新头 abcdef1，计划请负责人复测本轮。','已核新头 abcdef1。> 请复测本轮。',
   '> 已核新头 abcdef1，请复测本轮。','已核新头 abcdef1。\n`请复测本轮`','已核新头 abcdef1，请复测本轮工具是否可用。',
   '已核新头 abcdef1，请复测本轮。暂不送审。','已核新头 abcdef1，先看效果。请复测本轮。']){
   const rows=progress(text);result(rows,'orchard 开发可办·正式开发');assert.throws(()=>read([...rows,accept]),/并行链异常 8/,text);
  }
  const tip=progress('已核新头 abcdef1，请维护端答复本轮范围。');result(tip,'orchard 等维护·进展待答');
  const plain=[...fixture(),line(7,'dev','已核新头 abcdef1，请复测本轮。')];result(plain,'orchard 开发可办·正式开发');assert.throws(()=>read([...plain,accept]));
 });
 await test('补充要求先核对，单纯已读不冲意见，不能重复 advance 或改游标',()=>{
  const note=(text,id=15)=>line(id,'lead','<!-- bunny-parallel-note-v1 ring 3 12 -->\n'+text);
  for(const text of ['已读，保持原意见。','仅确认收到。','已收到，不用补测。','引用：`补充要求：增加一项。`'])result([...fixture(2),note(text)],'ring 开发可办·待正式交付');
  for(const text of ['补充要求：还需增加四端联调再交。','请补录两端实战。','收到，还需要重测。','新增必改：四端联调。','这项必须补充。']){
   const a=[...fixture(2),note(text),note('已读。',16)];
   result(a,'ring 开发可办·增补待核');assert.equal(read(a).items[1].prev,12);
   assert.throws(()=>read([...a,stage(17,12)]));
   a.push(parallel(17,'ring',3,12,'progress','dev','已读。'));result(a,'ring 开发可办·增补待核');
   a.push(parallel(18,'ring',3,17,'draft'));result(a,'ring 等维护·草稿待复验');
   result([...a,stage(19,18)],'ring 开发可办·待正式交付');
  }
 });
 await test('同段和换行的意向、待确认、否认均非签收；旧版合签也逐项检查',()=>{
  const signed=words=>{const a=fixture();a[3].body=a[3].body.replace('并行接手。',words);return a};
  for(const words of ['并行接手，待确认。','并行接手。未接手。','并行接手。\n暂不接手。','并行接手；尚未确认。','并行接手，等待负责人确认。','并行接手。并未接手。','并行接手。实际没有接手。','并行接手。取消接手。'])assert.throws(()=>read(signed(words)),/并行链异常 4/);
  assert.equal(read(signed('已并行接手。准备页布局待确认。')).items[1].prev,4);
  const a=[...fixture().slice(0,2),event(3,'sky','new',0),line(4,'lead','<!-- parallel-owner-3 -->\n3 sky 明确并行授权。')];
  for(const words of ['并行接手，待确认。','并行接手。未接手。'])assert.throws(()=>read([...a,line(5,'dev',`<!-- queue-parallel-4-dev -->\n接 4。3 sky ${words} codex/demo@${'a'.repeat(40)} codex/sky`)]));
 });
});
await test('四个独立进程沿同一清单：待复验→收到意见→继续→再送审',()=>{
 const state=join(mkdtempSync(join(tmpdir(),'Round-stage-')),'round');
 for(const [i,expect] of ['等维护·阶段待复验','开发可办·阶段通过可继续','开发可办·阶段通过可继续','等维护·阶段待复验'].entries()){
  const p=spawnSync(process.execPath,[fileURLToPath(new URL('fixture.mjs',import.meta.url)),source,state,'stage-'+i],{windowsHide:true,encoding:'utf8',timeout:25000});
  assert.equal(p.status,i===3?2:0,p.stderr);assert(p.stdout.includes('orchard '+expect+' 正式:working@'+[7,7,9,10][i]),p.stdout);
  if(i===3)assert(p.stdout.includes('部分完成：'));
 }
});
await test('独立进程退修重交：定向复测等意见，允许新稿通过但不会宣布收工',()=>{
 const state=join(mkdtempSync(join(tmpdir(),'Round-retest-')),'round');
 for(const [i,expect] of ['等维护·阶段待复验','开发可办·阶段退修','等维护·阶段待复验','开发可办·阶段通过可继续'].entries()){
  const p=spawnSync(process.execPath,[fileURLToPath(new URL('fixture.mjs',import.meta.url)),source,state,'retest-'+i],{windowsHide:true,encoding:'utf8',timeout:25000});
  assert.equal(p.status,i===3?2:0,p.stderr);assert(p.stdout.includes('orchard '+expect+' 正式:working@'+[7,7,9,9][i]),p.stdout);
  if(i===3)assert(p.stdout.includes('部分完成：'));
 }
});
