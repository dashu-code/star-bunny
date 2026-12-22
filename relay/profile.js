import {validCareerRow,validPartyRow,validTotals} from './slots.js';
// 公共个人主页战绩统计：只读取传入的 localStorage 快照，不访问 DOM、网络或存储。
const CAREER_KEYS = ['starBunny.career.friends.0', 'starBunny.career.friends.1'];
const PARTY_KEYS = ['starBunny.party.friends.host', 'starBunny.party.friends.guest'];
export const SKINS = ['薄荷', '蜜桃', '赤焰', '冰川', '紫电', '墨影', '翡翠', '鎏金'];
const DASH = '—';

function decode(raw) {
  if (typeof raw !== 'string') return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

function readCatalog(catalog) {
  const maps = {duel: new Map(), party: new Map()};
  for (const engine of ['duel', 'party']) {
    const entries = catalog && Array.isArray(catalog[engine]) ? catalog[engine] : [];
    for (const entry of entries) {
      if (!entry || typeof entry !== 'object' || !Number.isSafeInteger(entry.slot)) continue;
      const name = typeof entry.lobbyName === 'string' && entry.lobbyName
        ? entry.lobbyName
        : typeof entry.name === 'string' && entry.name ? entry.name : '';
      if (name && !maps[engine].has(entry.slot)) maps[engine].set(entry.slot, name);
    }
  }
  return maps;
}

function addGame(counts, name) {
  counts.set(name, (counts.get(name) || 0) + 1);
}

function readCareer(raw, names, seen, tally) {
  const book = decode(raw);
  if (!book || typeof book !== 'object' || Array.isArray(book)) return;
  if (book.game !== 'starBunny' || book.schema !== 1 || book.track !== 'friends') return;
  if (!validTotals(book.base)) return;
  if (!Array.isArray(book.rows)) return;
  tally.wins += book.base[0];
  tally.losses += book.base[1];
  for (const row of book.rows) {
    if (!validCareerRow(row) || seen.has(row[0])) continue;
    const [id, , wins, losses, , slot, , skin] = row;
    seen.add(id);
    tally.rows++;
    tally.skins[skin]++;
    if (wins > losses) tally.wins++;
    else tally.losses++;
    const name = names.duel.get(slot);
    if (name) addGame(tally.gamesByName, name);
  }
}

function readParty(raw, names, seen, tally) {
  const rows = decode(raw);
  if (!Array.isArray(rows)) return;
  for (const row of rows) {
    if (!validPartyRow(row) || seen.has(row[0])) continue;
    const [id, , slot, result, , skin] = row;
    seen.add(id);
    tally.rows++;
    tally.skins[skin]++;
    if (result === 1) tally.wins++;
    else if (result === 2) tally.draws++;
    else tally.losses++;
    const name = names.party.get(slot);
    if (name) addGame(tally.gamesByName, name);
  }
}

export function summarize(slots, catalog) {
  const names = readCatalog(catalog);
  const tally = {
    wins: 0,
    losses: 0,
    draws: 0,
    rows: 0,
    skins: Array(8).fill(0),
    gamesByName: new Map(),
  };
  const seen = new Set();
  const source = slots && typeof slots === 'object' ? slots : {};
  for (const key of CAREER_KEYS) {
    if (Object.prototype.hasOwnProperty.call(source, key)) readCareer(source[key], names, seen, tally);
  }
  for (const key of PARTY_KEYS) {
    if (Object.prototype.hasOwnProperty.call(source, key)) readParty(source[key], names, seen, tally);
  }

  const games = tally.wins + tally.losses + tally.draws;
  const rate = games ? `${(tally.wins * 100 / games).toFixed(1)}%` : DASH;

  let favoriteSkin = DASH;
  if (tally.rows) {
    let best = 0;
    for (let i = 0; i < tally.skins.length; i++) {
      if (tally.skins[i] > best) {
        best = tally.skins[i];
        favoriteSkin = SKINS[i];
      }
    }
  }

  let favoriteGame = DASH;
  let best = 0;
  for (const [name, count] of tally.gamesByName) {
    if (count > best) {
      best = count;
      favoriteGame = name;
    }
  }

  return {
    games,
    wins: tally.wins,
    losses: tally.losses,
    draws: tally.draws,
    rate,
    favoriteSkin,
    favoriteGame,
  };
}
