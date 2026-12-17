// 模块存档测试：伪 Map 存储，不读写真实用户数据。
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const code = await readFile(new URL('../src/storage/module.js', import.meta.url), 'utf8');
const load = (storage) => Function('localStorage', code + '\nreturn gameStore;')(storage);
const fake = (map = new Map()) => ({
  getItem: (k) => (map.has(k) ? map.get(k) : null),
  setItem: (k, v) => { map.set(k, String(v)); },
});

const map = new Map();
const storage = fake(map);
const modA = load(storage);
const modB = load(storage); // 独立模块实例共享同一存储
const ga = modA('game-1');
const gb = modA('game-2');
assert.equal(ga.write('save', 'A'), true);
assert.equal(gb.write('save', 'B'), true);
assert.equal(ga.read('save', null), 'A'); // 双游戏同槽互不覆盖
assert.equal(gb.read('save', null), 'B');
assert.equal(ga.write('slot-1', 0), true);
assert.equal(ga.write('slot-2', false), true);
assert.equal(ga.write('slot-3', { hp: 3 }), true);
assert.equal(ga.read('slot-1', 'fb'), 0); // 同游戏不同槽；0/false 不视为缺失
assert.equal(ga.read('slot-2', 'fb'), false);
assert.deepEqual(ga.read('slot-3', 'fb'), { hp: 3 });
assert.equal(ga.read('absent', 'fb'), 'fb'); // 缺失回退
const ga2 = modB('game-1');
assert.equal(ga2.read('slot-1', 'fb'), 0); // 跨实例持久
assert.equal(ga2.read('slot-2', 'fb'), false);
assert.deepEqual(ga2.read('slot-3', 'fb'), { hp: 3 });

const oldRaw = JSON.stringify({ old: 1 });
map.set('legacy-key', oldRaw);
assert.deepEqual(ga.read('fresh', 'fb', 'legacy-key'), { old: 1 }); // 旧值回退
assert.equal(map.get('legacy-key'), oldRaw); // 读取不改旧键
assert.equal(ga.write('fresh', 'new'), true);
assert.equal(ga.read('fresh', 'fb', 'legacy-key'), 'new'); // 新版优先
assert.equal(map.get('legacy-key'), oldRaw);
const cyclic = {}; cyclic.self = cyclic;
assert.equal(ga.write('loop', cyclic), false); // 循环引用
assert.equal(ga.write('undef', undefined), false); // undefined 不可序列化
assert.equal(ga.read('save', null), 'A'); // 失败写入不破坏已有值

const dead = load({
  getItem() { throw new Error('disabled'); },
  setItem() { throw new Error('disabled'); },
})('game-1');
assert.equal(dead.read('save', 'fb'), 'fb'); // 存储禁用/异常回退
assert.equal(dead.write('save', 1), false); // 写失败返回 false
for (const bad of ['', 'A', 'a_b', '-a', 'a-', 'a--b', 'a b', 'a/b', 1, null]) {
  assert.throws(() => modA(bad)); // 非法 id
  assert.throws(() => ga.read(bad, null)); // 非法 slot
  assert.throws(() => ga.write(bad, 1));
}
for (const k of [...map.keys()]) map.set(k, '{bad json');
assert.equal(ga.read('save', 'fb'), 'fb'); // 损坏 JSON 回退
assert.equal(ga.read('fresh', 'fb', 'legacy-key'), 'fb');

console.log('OK  module storage isolation, fallback and disabled storage');
