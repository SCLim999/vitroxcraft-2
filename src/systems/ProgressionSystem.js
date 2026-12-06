import { XP, LEVEL_TITLES, ACTIVITY_REWARDS } from '../config/GameConfig.js';

/** Pick the text for a language from a {zh,en,ms} object (falls back to English). */
export const tr = (obj, lang) => (obj && (obj[lang] ?? obj.en)) ?? '';

export function xpToNext(level) { return XP.base + XP.step * (level - 1); }
export function totalXpForLevel(level) {           // cumulative XP at which `level` starts
  let t = 0; for (let l = 1; l < level; l++) t += xpToNext(l); return t;
}
export function levelFromXp(xp) {
  let level = 1, rest = xp;
  while (level < XP.maxLevel && rest >= xpToNext(level)) { rest -= xpToNext(level); level++; }
  const atMax = level >= XP.maxLevel;
  return { level, into: atMax ? 0 : rest, needed: atMax ? 0 : xpToNext(level), atMax };
}
export function titleForLevel(level) {
  let t = LEVEL_TITLES[0].title;
  for (const e of LEVEL_TITLES) if (level >= e.from) t = e.title;
  return t;
}

/**
 * The single place where XP/coins are paid.
 *  - `award(id, reward)`        idempotent by activity id: the same id can never pay twice.
 *  - `registerActivity(type, reward)` / `reportActivity(type, key, payload)`  the API new activities use:
 *     report what the player did, and rewards, history (for quests) and the event all happen in one call.
 */
export class ProgressionSystem {
  constructor(save, bus, rewards = ACTIVITY_REWARDS) {
    this.save = save; this.bus = bus;
    this.rewards = { ...rewards };
  }
  get data() { return this.save.data; }

  registerActivity(type, reward) { this.rewards[type] = { xp: 0, coins: 0, ...reward }; }
  has(id) { return !!this.data.completed[id]; }
  get xp() { return this.data.xp; }
  get coins() { return this.data.coins; }
  get levelInfo() { return levelFromXp(this.data.xp); }

  /** @returns {boolean} true if this call actually paid out */
  award(id, { xp = 0, coins = 0, label = '', silent = false, source = 'activity' } = {}) {
    if (!id || this.has(id)) return false;
    const before = this.levelInfo.level;
    this.data.completed[id] = Date.now();
    this.data.xp += Math.max(0, Math.round(xp));
    this.data.coins += Math.max(0, Math.round(coins));
    this.save.touch();
    const after = this.levelInfo.level;
    this.bus.emit('xp:gain', { id, xp, coins, label, silent, source, total: this.data.xp, coinsTotal: this.data.coins });
    if (after > before && !silent) this.bus.emit('level:up', { level: after, title: titleForLevel(after) });
    else if (after > before) this.bus.emit('level:set', { level: after });
    return true;
  }

  spend(amount) {
    if (this.data.coins < amount) return false;
    this.data.coins -= amount; this.save.touch();
    this.bus.emit('xp:gain', { id: 'spend', xp: 0, coins: -amount, silent: true, total: this.data.xp, coinsTotal: this.data.coins });
    return true;
  }

  /**
   * Engine → systems entry point.
   * @param {string} type  event name, e.g. 'info:read'
   * @param {string|number} key  stable identity of the thing done (info index, npc name, question id …)
   * @param {object} payload  extra fields (tags, lab id …). `key` and `firstTime` are added.
   */
  reportActivity(type, key, payload = {}, { silent = false } = {}) {
    key = String(key);
    const seen = (this.data.seen[type] ??= {});
    const firstTime = !(key in seen);
    if (firstTime) { seen[key] = { ...payload, key }; this.save.touch(); }
    let paid = false;
    const r = this.rewards[type];
    if (r && (payload.rewardable ?? true)) {
      paid = this.award(`${type}:${key}`, { xp: r.xp, coins: r.coins, label: payload.label || type, silent });
    }
    if (!silent) this.bus.emit(type, { ...payload, key, firstTime, paid });
    return { firstTime, paid };
  }

  seenCount(type, filter) {
    const m = this.data.seen[type]; if (!m) return 0;
    return filter ? Object.values(m).filter(filter).length : Object.keys(m).length;
  }
}
