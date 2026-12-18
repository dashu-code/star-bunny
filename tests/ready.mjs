import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = file => readFileSync(new URL('../src/'+file, import.meta.url),'utf8');
const controls = read('network/state.js') + read('ui/ready.js');
function lobby(me, members, launchId='start',nameOf) {
  const classes = new Set(), notices = [], messages = [];
  const launch = {disabled:false, classList:{
    add:name=>classes.add(name), remove:name=>classes.delete(name),
    toggle:(name,on)=>on ? classes.add(name) : classes.delete(name)
  }};
  const button = {}, s = {ready:[], clock:1.23456};
  const env = {
    s, online:true, connected:true, me, members, launchId, nameOf, now:0, writable:true,
    $:id => id===launchId ? launch : button, note:text=>notices.push(text), tone:()=>{},
    performance:{now:()=>env.now}, setTimeout:()=>{}, clearTimeout:()=>{},
    send(msg){if (!env.writable) return false; messages.push(msg); return true}
  };
  const ui = runInNewContext(controls+`
    bindReadyReminder(launchId,me===0,()=>connected,()=>members,nameOf)`,env);
  const sync = () => runInNewContext('sendSnapshot()',env);
  ui.update();
  return {env,s,button,launch,notices,classes,messages,sync,...ui};
}

const named=lobby(0,[1,3],'start',i=>i===1?'青柠':'月&兔');
named.s.ready[1]=true;named.button.onclick();
assert.equal(named.notices.at(-1),'已提醒 月&兔 准备');
assert.doesNotMatch(named.messages[0],/青柠|月&兔/);
const {playerMessage,shortName}=runInNewContext(read('ui/nicknames.js')+';({playerMessage,shortName})',{friendRoom:{}});
assert.equal(playerMessage('1P、4P 并列第一',i=>i?'月&兔':'2P船长'),'2P船长、月&兔 并列第一');
assert.equal(playerMessage('2P 进球！',()=> '月&兔'),'月&兔 进球！');
assert.equal(shortName('阿🌟飞船兔',3),'阿🌟…');

const h = lobby(0,[]);
assert.ok(h.button.hidden && !h.classes.has('team-ready'));
h.env.members=[1,3]; h.s.ready[1]=true;
h.env.connected=false; h.update(); h.button.onclick();
assert.ok(h.button.hidden); assert.equal(h.messages.length,0);
h.env.connected=true; h.update();
assert.ok(!h.button.hidden && !h.button.disabled);
h.env.writable=false; h.button.onclick(); assert.ok(!h.button.disabled);
h.env.writable=true; h.button.onclick(); assert.ok(h.button.disabled);
assert.match(h.notices.at(-1),/4P/); assert.doesNotMatch(h.notices.at(-1),/2P/);
assert.equal(h.messages[0][0],'S');
const ping=JSON.parse(h.messages[0].slice(1));
assert.equal(ping.readyPing,true); assert.equal(ping.clock,1.235);
assert.ok(!('readyPing' in h.s));
h.env.now=4999; h.update(); h.button.onclick(); assert.equal(h.messages.length,1);
h.env.now=5000; h.update(); assert.ok(!h.button.disabled);
h.sync(); assert.ok(!('readyPing' in JSON.parse(h.messages[1].slice(1))));

for (const seat of [1,3]) {
  const guest=lobby(seat,[1,3]);
  guest.s.ready=ping.ready.slice(); guest.update(); guest.button.onclick(); guest.receive();
  assert.ok(guest.button.hidden); assert.equal(guest.messages.length,0);
  assert.equal(guest.notices.length,seat===3?1:0);
  assert.equal(guest.classes.has('ready-prompt'),seat===3);
  guest.s.ready[seat]=true; guest.update(); assert.ok(!guest.classes.has('ready-prompt'));
}
for (const host of [h,lobby(0,[1],'go')]) {
  const teammate=host.env.members.at(-1);
  host.s.ready[teammate]=true; host.update();
  assert.ok(host.button.hidden && host.classes.has('team-ready'));
  host.launch.disabled=true; host.update(); assert.ok(!host.classes.has('team-ready'));
  host.launch.disabled=false; host.s.ready[teammate]=false; host.update();
  assert.ok(!host.classes.has('team-ready') && !host.button.hidden);
  host.env.online=false; host.update(); assert.ok(host.button.hidden && !host.classes.has('team-ready'));
}
console.log('OK  lobby reminders, ready-only highlight, cancellation, cooldown and no snapshot replay');
