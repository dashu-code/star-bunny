import test from 'node:test';
import assert from 'node:assert/strict';
import { replay } from '../../tools/team-state.mjs';

const c = (id, key, paths, actor = 'lead') => ({ id, actor, action: 'new', key, prev: 0, text: '说明', paths, base: 'main', sha: 'a'.repeat(40) });
const e = (id, actor, action, key, prev) => ({ id, actor, action, key, prev, text: '说明' });
const bad = (r, ids) => {
  assert.ok(r.tasks instanceof Map);
  assert.deepEqual(r.rejected.map(({ id }) => id).sort((a, b) => a - b), ids);
  r.rejected.forEach(({ reason }) => assert.equal(typeof reason, 'string'));
};

test('正常往返：新建、领取、进展、提问、答复、提交、返修、验收', () => {
  const steps = [
    ['ready', c(1, 'task-a', ['src/levels'])], ['working', e(2, 'dev', 'claim', 'task-a', 1)],
    ['working', e(3, 'dev', 'progress', 'task-a', 2)], ['blocked', e(4, 'dev', 'ask', 'task-a', 3)],
    ['working', e(5, 'lead', 'answer', 'task-a', 4)], ['review', e(6, 'dev', 'submit', 'task-a', 5)],
    ['working', e(7, 'lead', 'revise', 'task-a', 6)], ['review', e(8, 'dev', 'submit', 'task-a', 7)],
    ['done', e(9, 'lead', 'accept', 'task-a', 8)],
  ];
  for (let i = 0; i < steps.length; i += 1) {
    const input = steps.slice(0, i + 1).map(([, item]) => item).reverse();
    const result = replay(input);
    bad(result, []);
    const task = result.tasks.get('task-a');
    assert.deepEqual([task.status, task.last], [steps[i][0], steps[i][1].id]);
  }
});

test('乱序并发双领取：较小 id 成功，另一个旧 prev 被拒', () => {
  const result = replay([
    e(4, 'dev', 'progress', 'task-a', 2), e(3, 'dev', 'claim', 'task-a', 1),
    c(1, 'task-a', ['src/levels']), e(2, 'dev', 'claim', 'task-a', 1),
  ]);
  bad(result, [3]);
  assert.deepEqual([result.tasks.size, result.tasks.get('task-a').status, result.tasks.get('task-a').last], [1, 'working', 4]);
});

test('旧版本迟到与重放被拒绝且不改变当前状态', () => {
  const result = replay([
    e(6, 'dev', 'submit', 'task-a', 2), c(1, 'task-a', ['src/levels']),
    e(5, 'dev', 'claim', 'task-a', 1), e(3, 'dev', 'progress', 'task-a', 2),
    e(4, 'dev', 'ask', 'task-a', 1), e(2, 'dev', 'claim', 'task-a', 1),
    e(7, 'dev', 'ask', 'task-a', 3),
  ]);
  bad(result, [4, 5, 6]);
  assert.deepEqual([result.tasks.get('task-a').status, result.tasks.get('task-a').last], ['blocked', 7]);
});

test('角色越权事件被拒绝且不影响合法事件', () => {
  const result = replay([
    c(1, 'task-a', ['src/levels'], 'dev'), c(2, 'task-a', ['src/levels']),
    e(3, 'lead', 'claim', 'task-a', 2), e(4, 'dev', 'claim', 'task-a', 2),
    e(5, 'lead', 'progress', 'task-a', 4), e(6, 'lead', 'ask', 'task-a', 4),
    e(7, 'dev', 'ask', 'task-a', 4), e(8, 'dev', 'answer', 'task-a', 7),
    e(9, 'lead', 'answer', 'task-a', 7), e(10, 'lead', 'submit', 'task-a', 9),
    e(11, 'dev', 'submit', 'task-a', 9), e(12, 'dev', 'accept', 'task-a', 11),
    e(13, 'dev', 'revise', 'task-a', 11), e(14, 'lead', 'accept', 'task-a', 11),
    e(15, 'lead', 'cancel', 'task-a', 14), c(16, 'task-b', ['src/other']),
    e(17, 'dev', 'cancel', 'task-b', 16), e(18, 'lead', 'cancel', 'task-b', 16),
  ]);
  bad(result, [1, 3, 5, 6, 8, 10, 12, 13, 15, 17]);
  assert.deepEqual([result.tasks.get('task-a').status, result.tasks.get('task-a').last], ['done', 14]);
  assert.deepEqual([result.tasks.get('task-b').status, result.tasks.get('task-b').last], ['cancelled', 18]);
});

test('活动范围等值或父子重叠冲突，相邻前缀不冲突', () => {
  const result = replay([
    c(1, 'task-a', ['src/levels']), c(2, 'task-b', ['SRC/Levels']),
    c(3, 'task-c', ['src']), c(4, 'task-d', ['src/levels/boss']),
    c(5, 'task-e', ['src/ui']), c(6, 'task-f', ['src/ui2']),
    c(7, 'task-g', ['src/ui/components']),
  ]);
  bad(result, [2, 3, 4, 7]);
  assert.deepEqual([...result.tasks.keys()].sort(), ['task-a', 'task-e', 'task-f']);
  for (const [key, last] of [['task-a', 1], ['task-e', 5], ['task-f', 6]]) {
    const task = result.tasks.get(key);
    assert.deepEqual([task.status, task.last], ['ready', last]);
  }
});

test('完成或取消后释放范围，但旧任务键始终不能复用', () => {
  const result = replay([
    c(1, 'task-a', ['src/levels']), e(2, 'dev', 'claim', 'task-a', 1),
    e(3, 'dev', 'submit', 'task-a', 2), e(4, 'lead', 'accept', 'task-a', 3),
    c(5, 'task-a', ['src/fresh']), c(6, 'task-b', ['src/levels']), c(7, 'task-c', ['src/alpha']),
    e(8, 'dev', 'claim', 'task-b', 6), e(9, 'lead', 'cancel', 'task-b', 8),
    c(10, 'task-b', ['src/fresh-2']), c(11, 'task-d', ['src/levels']),
    c(12, 'task-e', ['SRC/LEVELS']),
  ]);
  bad(result, [5, 10, 12]);
  assert.deepEqual([...result.tasks.keys()].sort(), ['task-a', 'task-b', 'task-c', 'task-d']);
  for (const [key, status, last] of [['task-a', 'done', 4], ['task-b', 'cancelled', 9], ['task-c', 'ready', 7], ['task-d', 'ready', 11]]) {
    const task = result.tasks.get(key);
    assert.deepEqual([task.status, task.last], [status, last]);
  }
});
