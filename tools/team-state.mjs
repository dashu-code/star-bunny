// 纯状态机：只认 GitHub 给出的评论 ID 和作者，正文里的角色、命令均不可信。
const rules = [
  ['claim',    'dev',  'ready',   'working'],
  ['progress', 'dev',  'working', 'working'],
  ['ask',      'dev',  'working', 'blocked'],
  ['answer',   'lead', 'blocked', 'working'],
  ['submit',   'dev',  'working', 'review'],
  ['revise',   'lead', 'review',  'working'],
  ['accept',   'lead', 'review',  'done'],
  ['cancel',   'lead', '*',       'cancelled'],
];
export const active = t => t.status !== 'done' && t.status !== 'cancelled';
export const validKey = key => typeof key === 'string' && /^[a-z0-9][a-z0-9-]{0,47}$/.test(key);
export const validBase = base => typeof base === 'string' && /^(?:main|codex\/[a-z0-9][a-z0-9.-]*)$/.test(base)
  && !base.includes('..') && !base.endsWith('.');
export const validSha = sha => typeof sha === 'string' && /^[a-f0-9]{40}$/.test(sha);
const validPath = p => typeof p === 'string' && p.length <= 200 && p.split('/').every(part =>
  /^[\p{L}\p{N}_.-]+$/u.test(part) && !part.endsWith('.') && part.toLowerCase() !== '.git');

export function overlaps(a, b) {
  const dir = p => p.normalize('NFC').toLowerCase() + '/';
  return a.some(x => b.some(y => dir(x).startsWith(dir(y)) || dir(y).startsWith(dir(x))));
}

function apply(tasks, e) {
  if (!validKey(e.key) || typeof e.text !== 'string' || !e.text.trim() || e.text.length > 2000 ||
      /[\x00-\x08\x0b-\x1f\x7f-\x9f]/.test(e.text)) return '任务键或说明无效';
  const task = tasks.get(e.key);
  if (e.action === 'new') {
    if (e.actor !== 'lead' || e.prev !== 0) return '只有维护端可派单';
    if (task) return '任务键已使用，不可重开';
    if (!validBase(e.base) || !validSha(e.sha) || !Array.isArray(e.paths) || !e.paths.length ||
        e.paths.length > 20 || !e.paths.every(validPath)) return '基线或路径无效，使用相对路径，不用通配符';
    if (e.key === 'link-check' ? e.paths.join() !== 'coord/link-check' : overlaps(e.paths,['coord/link-check'])) {
      return '联通测试键和范围只用于专用回执，不对应代码文件';
    }
    for (const other of tasks.values()) {
      if (active(other) && overlaps(other.paths, e.paths)) return `范围与 ${other.key} 冲突`;
    }
    tasks.set(e.key, {key:e.key, base:e.base, sha:e.sha, paths:e.paths, status:'ready', last:e.id, history:[e]});
    return;
  }
  if (!task || !active(task)) return '任务不存在或已结束';
  if (e.prev !== task.last) return `旧回执，当前为 ${task.last}`;
  const rule = rules.find(([op, who, from]) => e.action === op && e.actor === who &&
    (task.status === from || from === '*'));
  if (!rule) return '账号或状态不允许此动作';
  if (e.action === 'claim' && [...tasks.values()].some(t => t.status === 'working')) return '已有任务开发中';
  task.status = rule[3];
  task.last = e.id;
  task.history.push(e);
}

export function replay(events) {
  const tasks = new Map(), rejected = [];
  let previous = 0;
  for (const e of [...events].sort((a,b) => a.id - b.id)) {
    if (!Number.isSafeInteger(e.id) || e.id <= previous) throw Error('评论编号重复或无效，请重新读取');
    previous = e.id;
    const reason = apply(tasks, e);
    if (reason) rejected.push({id:e.id, reason});
  }
  return {tasks, rejected};
}
