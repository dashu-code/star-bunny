import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from './profile.js';

const DASH = '—';
const CATALOG = {
  duel: [
    {slot: 0, name: '星核争夺', lobbyName: '星星争夺'},
    {slot: 1, name: '移动据点'},
    {slot: 2, name: '夺芯速递'},
  ],
  party: [
    {slot: 0, name: '方舟突围'},
    {slot: 1, name: '轨道拉锯'},
    {slot: 2, name: '过载派对'},
  ],
};
const EMPTY = {
  games: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  rate: DASH,
  favoriteSkin: DASH,
  favoriteGame: DASH,
};

const id = n => n.toString(16).padStart(24, '0');
const career = (rows, base = [0, 0], extra = {}) => JSON.stringify({
  game: 'starBunny',
  schema: 1,
  track: 'friends',
  base,
  rows,
  ...extra,
});
const careerRow = (matchId, overrides = {}) => {
  const {w = 2, l = 1, need = 2, slot = 0, level = 0, skin = 0, time = 1700000000000} = overrides;
  return [matchId, time, w, l, need, slot, level, skin];
};
const partyRow = (matchId, overrides = {}) => {
  const {time = 1700000000000, slot = 0, result = 1, score = 10, skin = 0, players = 2} = overrides;
  return [matchId, time, slot, result, score, skin, players];
};

test('空数据返回零值、占位胜率和占位偏好', () => {
  assert.deepEqual(summarize({}, CATALOG), EMPTY);
  assert.deepEqual(summarize(undefined, undefined), EMPTY);
  assert.deepEqual(summarize({starBunny: 'ignored'}, null), EMPTY);
});

test('汇总 career 明细并按 lobbyName 优先返回偏好', () => {
  const slots = {
    'starBunny.career.friends.0': career([
      careerRow(id(1), {w: 2, l: 1, need: 2, slot: 0, skin: 0}),
      careerRow(id(2), {w: 1, l: 2, need: 2, slot: 0, skin: 0}),
    ]),
    'starBunny.career.friends.1': career([
      careerRow(id(3), {w: 2, l: 0, need: 2, slot: 1, skin: 1}),
    ]),
  };
  assert.deepEqual(summarize(slots, CATALOG), {
    games: 3,
    wins: 2,
    losses: 1,
    draws: 0,
    rate: '66.7%',
    favoriteSkin: '薄荷',
    favoriteGame: '星星争夺',
  });
});

test('party 主客同局去重，平局计入总数与胜率分母', () => {
  const slots = {
    'starBunny.party.friends.host': JSON.stringify([
      partyRow(id(10), {slot: 1, result: 1, skin: 2}),
      partyRow(id(11), {slot: 1, result: 2, skin: 2}),
      partyRow(id(12), {slot: 2, result: 0, skin: 3}),
    ]),
    'starBunny.party.friends.guest': JSON.stringify([
      partyRow(id(10), {slot: 1, result: 0, skin: 5}),
      partyRow(id(13), {slot: 1, result: 1, skin: 2}),
    ]),
  };
  assert.deepEqual(summarize(slots, CATALOG), {
    games: 4,
    wins: 2,
    losses: 1,
    draws: 1,
    rate: '50.0%',
    favoriteSkin: '赤焰',
    favoriteGame: '轨道拉锯',
  });
});

test('career 两玩家存档中的同一对局 ID 只计一次', () => {
  const slots = {
    'starBunny.career.friends.0': career([
      careerRow(id(20), {w: 2, l: 0, need: 2, slot: 0, skin: 6}),
    ]),
    'starBunny.career.friends.1': career([
      careerRow(id(20), {w: 0, l: 2, need: 2, slot: 1, skin: 1}),
    ]),
  };
  assert.deepEqual(summarize(slots, CATALOG), {
    games: 1,
    wins: 1,
    losses: 0,
    draws: 0,
    rate: '100.0%',
    favoriteSkin: '翡翠',
    favoriteGame: '星星争夺',
  });
});

test('旧 base 计入胜负与总数，但不参与偏好', () => {
  const slots = {
    'starBunny.career.friends.0': career([], [3, 1]),
  };
  assert.deepEqual(summarize(slots, CATALOG), {
    games: 4,
    wins: 3,
    losses: 1,
    draws: 0,
    rate: '75.0%',
    favoriteSkin: DASH,
    favoriteGame: DASH,
  });
});

test('base 与明细合并统计，偏好只来自明细', () => {
  const slots = {
    'starBunny.career.friends.0': career([
      careerRow(id(30), {w: 2, l: 0, need: 2, slot: 1, skin: 4}),
    ], [5, 2]),
  };
  assert.deepEqual(summarize(slots, CATALOG), {
    games: 8,
    wins: 6,
    losses: 2,
    draws: 0,
    rate: '75.0%',
    favoriteSkin: '紫电',
    favoriteGame: '移动据点',
  });
});

test('忽略其余存档键与练习/AI 记录', () => {
  const decoyParty = JSON.stringify([partyRow(id(40), {slot: 0, result: 1, skin: 0})]);
  const slots = {
    'starBunny.career.friends.2': career([careerRow(id(41))]),
    'starBunny.career.solo': career([careerRow(id(42))]),
    'starBunny.career.practice': career([careerRow(id(43))]),
    'starBunny.party.friends.other': decoyParty,
    'starBunny.party.practice': decoyParty,
    'starBunny.party.host': decoyParty,
    unrelated: decoyParty,
  };
  assert.deepEqual(summarize(slots, CATALOG), EMPTY);
});

test('忽略元数据不符的 career 存档', () => {
  const book = {
    game: 'starBunny',
    schema: 1,
    track: 'friends',
    base: [4, 0],
    rows: [careerRow(id(45))],
  };
  assert.deepEqual(summarize({
    'starBunny.career.friends.0': JSON.stringify({...book, game: 'other'}),
    'starBunny.career.friends.1': JSON.stringify({...book, track: 'solo'}),
  }, CATALOG), EMPTY);
  assert.deepEqual(summarize({
    'starBunny.career.friends.0': JSON.stringify({...book, schema: 2}),
  }, CATALOG), EMPTY);
});

test('忽略无效 career 行和无法解析的字符串，不抛错', () => {
  const good = careerRow(id(50), {w: 2, l: 1, need: 2, slot: 0, skin: 0});
  const invalidRows = [
    'not-a-row',
    null,
    [id(51), 1700000000000, 2, 1, 2, 0, 0],
    [id(52), 1700000000000, 2, 1, 2, 0, 0, 0, 0],
    ['A'.repeat(24), 1700000000000, 2, 1, 2, 0, 0, 0],
    ['g'.repeat(24), 1700000000000, 2, 1, 2, 0, 0, 0],
    [id(53), -1, 2, 1, 2, 0, 0, 0],
    [id(54), 1.5, 2, 1, 2, 0, 0, 0],
    [id(55), 1700000000000, 2, 1, 0, 0, 0, 0],
    [id(56), 1700000000000, 2, 1, 6, 0, 0, 0],
    [id(57), 1700000000000, 1, 1, 2, 0, 0, 0],
    [id(58), 1700000000000, 2, 2, 2, 0, 0, 0],
    [id(59), 1700000000000, 3, 1, 2, 0, 0, 0],
    [id(60), 1700000000000, 2, -1, 2, 0, 0, 0],
    [id(61), 1700000000000, 2, 1, 2, -1, 0, 0],
    [id(62), 1700000000000, 2, 1, 2, 9, 0, 0],
    [id(63), 1700000000000, 2, 1, 2, 0, 3, 0],
    [id(64), 1700000000000, 2, 1, 2, 0, 0, 8],
  ];
  const slots = {
    'starBunny.career.friends.0': career([good, ...invalidRows]),
    'starBunny.career.friends.1': '{broken',
    'starBunny.party.friends.host': 'not json',
    'starBunny.party.friends.guest': 'null',
  };
  assert.deepEqual(summarize(slots, CATALOG), {
    games: 1,
    wins: 1,
    losses: 0,
    draws: 0,
    rate: '100.0%',
    favoriteSkin: '薄荷',
    favoriteGame: '星星争夺',
  });
});

test('忽略无效 party 行，平局只允许 slot=1', () => {
  const good = partyRow(id(70), {slot: 1, result: 2, skin: 1, players: 4});
  const invalidRows = [
    'not-a-row',
    null,
    [id(71), 1700000000000, 0, 2, 10, 0, 2],
    [id(72), 1700000000000, 1, 3, 10, 0, 2],
    [id(73), 1700000000000, 6, 1, 10, 0, 2],
    [id(74), 1700000000000, -1, 1, 10, 0, 2],
    [id(75), 1700000000000, 0, 1, 1000000, 0, 2],
    [id(76), 1700000000000, 0, 1, 10, 8, 2],
    [id(77), 1700000000000, 0, 1, 10, 0, 0],
    [id(78), 1700000000000, 0, 1, 10, 0, 5],
    [id(79), -1, 0, 1, 10, 0, 2],
    [id(80), 1.5, 0, 1, 10, 0, 2],
    [id(81), 1700000000000, 0, 1, 10, 0, 2, 0],
    ['G'.repeat(24), 1700000000000, 0, 1, 10, 0, 2],
  ];
  const slots = {
    'starBunny.party.friends.host': JSON.stringify([good, ...invalidRows]),
    'starBunny.party.friends.guest': '[]',
  };
  assert.deepEqual(summarize(slots, CATALOG), {
    games: 1,
    wins: 0,
    losses: 0,
    draws: 1,
    rate: '0.0%',
    favoriteSkin: '蜜桃',
    favoriteGame: '轨道拉锯',
  });
});

test('无效行不占用对局 ID，同 ID 有效行只计首次', () => {
  const slots = {
    'starBunny.party.friends.host': JSON.stringify([
      partyRow(id(90), {slot: 0, result: 2}),
      partyRow(id(90), {slot: 0, result: 1, skin: 0}),
      partyRow(id(90), {slot: 0, result: 0, skin: 1}),
    ]),
  };
  assert.deepEqual(summarize(slots, CATALOG), {
    games: 1,
    wins: 1,
    losses: 0,
    draws: 0,
    rate: '100.0%',
    favoriteSkin: '薄荷',
    favoriteGame: '方舟突围',
  });
});

test('缺少 catalog 时仍统计胜负与角色，游戏偏好回退占位符', () => {
  const slots = {
    'starBunny.party.friends.host': JSON.stringify([
      partyRow(id(100), {slot: 4, result: 1, skin: 7}),
    ]),
  };
  assert.deepEqual(summarize(slots), {
    games: 1,
    wins: 1,
    losses: 0,
    draws: 0,
    rate: '100.0%',
    favoriteSkin: '鎏金',
    favoriteGame: DASH,
  });
});

test('catalog 的 lobbyName 为空时回退 name', () => {
  const slots = {
    'starBunny.career.friends.0': career([
      careerRow(id(110), {w: 2, l: 0, need: 2, slot: 2, skin: 0}),
    ]),
  };
  const catalog = {
    duel: [{slot: 2, name: '备用玩法', lobbyName: ''}],
    party: [],
  };
  assert.equal(summarize(slots, catalog).favoriteGame, '备用玩法');
});

test('忽略非字符串的存档值', () => {
  const slots = {
    'starBunny.career.friends.0': {
      game: 'starBunny',
      schema: 1,
      track: 'friends',
      base: [1, 0],
      rows: [],
    },
    'starBunny.party.friends.host': [partyRow(id(120))],
    'starBunny.party.friends.guest': null,
  };
  assert.deepEqual(summarize(slots, CATALOG), EMPTY);
});
