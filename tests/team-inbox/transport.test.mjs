import test from 'node:test';
import assert from 'node:assert/strict';
import {run, load, checkPRs, formatEvent, parseComment} from '../../tools/team.mjs';

// 模拟回执不是 GitHub 链接，不输出到 CI 日志。
test.beforeEach(t=>t.mock.method(console,'log',()=>{}));

const lead=191487565, dev=370313443, sha='a'.repeat(40), other='c'.repeat(40);
const repo='repos/dashu-code/star-bunny', board=repo+'/issues/7';
const create=['new','puzzle','main','src/minigames/03-pulse','按约定自测后交付'];
function fixture() {
  const db = {user:lead, sha, messages:[], open:true};
  db.api = (path, opts={})=>{
    if(path==='user') return {id:db.user};
    if(path===board) return {id:7081931564,user:{id:lead},state:db.open?'open':'closed',
      body:'<!-- star-bunny-team-v1 -->',comments:db.messages.length};
    if(path===board+'/comments?per_page=100' && opts.pages) return db.messages;
    if(path===repo+'/pulls?state=open&per_page=100' && opts.pages) return [];
    if(path===repo+'/branches/main') return {commit:{sha:db.sha}};
    if(path===board+'/comments' && opts.body) {
      const entry={id:db.messages.length+1,user:{id:db.user},body:opts.body};
      db.messages.push(entry);
      return entry;
    }
    throw Error(`禁止未知请求 ${path}`);
  };
  db.call = (...args)=>run(args,db.api);
  db.post = (...args)=>db.call(...args,'--send');
  return db;
}

test('跨账号：无写预演、只能派一次、重启读回、等新任务自动领一项、答疑、交付和验收',async()=>{
  const d=fixture();
  await d.call(...create);
  assert.equal(d.messages.length,0);
  await d.post(...create);
  await assert.rejects(d.post(...create),/任务键已使用/);
  d.user=dev;
  await d.post('wait','0');
  await assert.rejects(d.post('take','puzzle'),/已有任务/);
  await d.post('ask','puzzle','2','失败重试给奖励吗？');
  d.user=lead;
  await d.call('wait','2');
  await d.post('answer','puzzle','3','不重复给。');
  d.user=dev;
  await assert.rejects(d.post('submit','puzzle','2','过期'),/旧回执/);
  await d.post('submit','puzzle','4','已覆盖失败重试');
  d.user=lead;
  await d.post('accept','puzzle','5','通过');
  assert.equal(load(d.api).tasks.get('puzzle').status,'done');
  assert.equal(d.messages.length,6);
});

test('首次接入只回复指定测试；重复接入不再发评论；断线后读回已有领取',async()=>{
  const d=fixture();
  await d.post('new','link-check','main','coord/link-check','只测通信');
  d.user=dev;
  await d.post('take','link-check');
  await d.post('connect');
  await d.post('connect');
  assert.equal(load(d.api).tasks.get('link-check').status,'review');
  assert.equal(d.messages.length,3);
});

test('不信任外部留言、伪造作者、重写记录、错误账号或非开放协作台',async()=>{
  const d=fixture(); await d.post(...create);
  const msg=d.messages[0];
  assert.equal(parseComment({...msg,user:{id:100,login:'dashu-code'}}),null);
  assert.equal(parseComment({...msg,body:'普通讨论'}),null);
  assert.throws(()=>parseComment({...msg,body:msg.body.replace('"action":','"actor":"lead","action":')}),/损坏/);
  assert.throws(()=>parseComment({...msg,created_at:'a',updated_at:'b'}),/被编辑/);
  d.user=100; await assert.rejects(d.post('take'),/不是已约定/);
  d.user=dev; d.open=false; await assert.rejects(d.post('take'),/关闭/);
  assert.equal(d.messages.length,1);
});

test('基线改变与路径逃逸一律不发送；正文仅作为文本传递',async()=>{
  const d=fixture();
  for(const p of ['../src','C:/src','src/','src\\ui','.git/config','/tmp','src/../tmp','src/*.js']) {
    await assert.rejects(d.post('new','bad','main',p,'说明'),/路径/);
  }
  const text='$(不会执行)\n\n仅为文本';
  await d.post('new','read-only','main','src',text);
  assert.equal(parseComment(d.messages[0]).text,text);
  d.user=dev; d.sha=other;
  await assert.rejects(d.post('take'),/基线已更新/);
  assert.equal(d.messages.length,1);
});

test('并发领取：POST 成功但别的有效回执在先，不得认定自己胜出',async()=>{
  const d=fixture(); await d.post(...create); d.user=dev;
  const race=(path,opts)=>{
    if(opts?.body) d.api(path,opts);
    return d.api(path,opts);
  };
  await assert.rejects(run(['take','--send'],race),/未胜出/);
  assert.equal(load(d.api).tasks.get('puzzle').last,2);
});

test('已有 PR 改名也会挡住旧路径；已包含的祖先提交不误报',()=>{
  const task={sha,paths:['src/ui']};
  let ancestor=false;
  const api=path=>{
    if(path.includes('/pulls?')) return [{number:4,head:{sha:other}}];
    if(path.includes('/pulls/4/files?')) return [{filename:'src/new.js',previous_filename:'src/ui/old.js'}];
    if(path.includes('/compare/')) return {merge_base_commit:{sha:ancestor?other:'b'.repeat(40)}};
    throw Error('意外请求');
  };
  assert.throws(()=>checkPRs(api,task),/PR #4/);
  ancestor=true; checkPRs(api,task);
});

test('读回漏页、重复 ID 或隐藏字段不可信，拒绝写入',async()=>{
  const d=fixture(); await d.post(...create);
  const truncated=(path,opts)=>opts?.pages?[]:d.api(path,opts);
  assert.throws(()=>load(truncated),/数量/);
  d.messages.push(d.messages[0]); assert.throws(()=>load(d.api),/重复/);
  const event={action:'progress',key:'puzzle',prev:1,text:'说明'};
  const body=formatEvent(event).replaceAll('\n','\r\n');
  assert.deepEqual(parseComment({user:{id:dev},id:12,body}),{...event,actor:'dev',id:12});
});

test('两个窗口并发领取两个不同任务时只启用一个；拒绝伪装联通测试',async()=>{
  const d=fixture();
  await assert.rejects(d.post('new','link-check','main','src/ui','普通任务'),/联通测试键/);
  await d.post(...create);
  await d.post('new','level','main','src/levels','试做一站');
  d.user=dev;
  const claim=(key,prev)=>d.api(board+'/comments',{body:formatEvent({action:'claim',key,prev,text:'领取'})});
  claim('level',2); claim('puzzle',1);
  const state=load(d.api);
  assert.equal(state.tasks.get('puzzle').status,'ready');
  assert.equal(state.rejected[0].id,4);
});

test('首次联通完整路径：即使游戏分支已变化，虚拟握手仍只发跟进两条',async()=>{
  const d=fixture();
  await d.post('new','link-check','main','coord/link-check','不改游戏');
  d.sha=other; d.user=dev;
  await d.call('connect'); assert.equal(d.messages.length,1);
  await d.post('connect');
  assert.deepEqual(d.messages.map(m=>parseComment(m).action),['new','claim','submit']);
  d.user=lead; await d.post('accept','link-check','3','确认');
  assert.equal(load(d.api).tasks.get('link-check').status,'done');
});

test('公开评论保护：拒绝本机路径；读回失败后不自动重发',async()=>{
  const d=fixture();
  await assert.rejects(d.post(...create.slice(0,-1),'见 D:\\project\\file'),/私密信息/);
  assert.equal(d.messages.length,0);
  const flaky=(path,opts)=>{
    if(d.messages.length) throw Error('断线');
    return d.api(path,opts);
  };
  await assert.rejects(run([...create,'--send'],flaky),/勿重发/);
  assert.equal(d.messages.length,1);
  await assert.rejects(d.post(...create),/任务键已使用/);
});
