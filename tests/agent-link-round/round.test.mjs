import {test} from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,unlinkSync} from 'node:fs';import {tmpdir}from'node:os';import {join}from'node:path';
import {line,event,parallel,fixture,isolated} from './fixture.mjs';
import {audit,processRound} from '../../agent-link-round/round.mjs';
import {github}from'../../agent-link-round/source.mjs';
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
