import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {channel,exited} from './edge.mjs';
const fake=()=>({send(){}});
test('真实回包、CDP 报错、发送异常和无事件超时均有出口',async()=>{
 const ws=fake(),{cdp,receive}=channel(ws,25);
 const request=cdp('Page.enable');receive({id:1,result:3});assert.equal(await request,3);
 const denied=cdp('Runtime.evaluate');receive({id:2,error:{message:'失败'}});await assert.rejects(denied,/失败/);
 await assert.rejects(cdp('Browser.close'),/timeout/);
 ws.send=()=>{throw Error('发送失败')};await assert.rejects(cdp('Browser.close'),/发送失败/);
});
test('只允许已发关机的断连先于回包；其他请求、连接异常都报错',async()=>{
 const ws=fake(),{cdp}=channel(ws),waiting=cdp('Page.navigate'),end=cdp('Browser.close');
 ws.onclose({type:'close'});await assert.rejects(waiting,/close/);assert.equal(await end,'socket-first');
 await assert.rejects(cdp('Browser.close'),/close/);
 const bad=fake(),p=channel(bad).cdp('Browser.close');bad.onerror({type:'error'});await assert.rejects(p,/error/);
});
test('无论回包顺序都必须等独立进程退出，非零、信号、超时均不可放行',async()=>{
 const child=Object.assign(new EventEmitter(),{exitCode:null,signalCode:null});
 await assert.rejects(exited(child,15),/超时/);assert.equal(child.listenerCount('exit'),0);
 const ready=exited(child);child.exitCode=0;child.emit('exit');await ready;await exited(child);
 child.exitCode=13;await assert.rejects(exited(child),/异常退出/);child.signalCode='SIGTERM';await assert.rejects(exited(child),/退出信号/);
});
