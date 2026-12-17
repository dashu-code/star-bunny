// Optional local preferences and records only. Never put network identities or campaign saves here.
function gameStore(id) {
  const valid = key => typeof key === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key);
  if (!valid(id)) throw Error('无效的游戏 ID');
  const path = slot => {
    if (!valid(slot)) throw Error('无效的存储槽');
    return 'starBunny.game.v1.' + id + '.' + slot;
  };
  return {
    read(slot, fallback, legacyKey) {
      const key = path(slot);
      try {
        const raw = localStorage.getItem(key) ?? (legacyKey ? localStorage.getItem(legacyKey) : null);
        return raw === null ? fallback : JSON.parse(raw);
      } catch { return fallback; }
    },
    write(slot, value) {
      const key = path(slot);
      try {
        const raw = JSON.stringify(value);
        if (raw === undefined) return false;
        localStorage.setItem(key, raw);
        return true;
      } catch { return false; }
    }
  };
}
