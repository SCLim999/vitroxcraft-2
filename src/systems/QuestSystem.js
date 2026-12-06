import { REWARD_MULT, DAILY } from '../config/GameConfig.js';

const round5 = n => Math.round(n / 5) * 5;
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Does `payload` satisfy an objective's match rule? Arrays mean "any of"; `tag` checks payload.tags. */
export function matches(match, payload) {
  if (!match) return true;
  for (const [k, want] of Object.entries(match)) {
    if (k === 'tag') { if (!(payload.tags || []).includes(want)) return false; continue; }
    const have = payload[k];
    if (Array.isArray(want) ? !want.includes(have) : have !== want) return false;
  }
  return true;
}

/** Reward actually paid for a quest = base × difficulty multiplier. */
export function calcRewards(def) {
  const m = REWARD_MULT[def.difficulty] ?? 1;
  return { xp: round5((def.rewards?.xp ?? 0) * m), coins: round5((def.rewards?.coins ?? 0) * m) };
}

/**
 * Data-driven quest engine. Quests are plain objects in src/config/QuestConfig.js:
 *   { id, category, difficulty, title, description, giver?, autoAccept?, requires?[], pool?:'daily',
 *     objectives:[{ id, event, count, unique?, match?, text }], rewards:{xp,coins} }
 * Objective options: `unique` counts distinct keys (or distinct `uniqueField` values); `match` filters payloads.
 * Objectives listen to engine events (the same names ProgressionSystem.reportActivity emits).
 */
export class QuestSystem {
  constructor({ save, bus, progression, defs, today = () => dayKey() }) {
    this.save = save; this.bus = bus; this.progression = progression; this.today = today;
    this.defs = defs;
    this.byId = new Map(defs.map(d => [d.id, d]));
    this._off = [];
  }
  get state() { return this.save.data.quests; }

  init() {
    const events = new Set();
    for (const d of this.defs) for (const o of d.objectives) events.add(o.event);
    for (const e of events) this._off.push(this.bus.on(e, p => this.#handle(e, p)));
    this.rollDaily();
    this.autoAccept();
  }
  dispose() { this._off.forEach(f => f()); this._off = []; }

  /* ---- ids for daily instances look like "d_talk3@2026-12-05" ---- */
  defOf(id) { return this.byId.get(id) ?? this.byId.get(id.split('@')[0]); }

  rollDaily() {
    const d = this.save.data, day = this.today();
    if (d.daily.date === day) return;
    for (const id of d.daily.ids) {                       // yesterday's unfinished dailies expire
      const st = this.state[id]; if (st && st.status === 'active') st.status = 'expired';
    }
    const pool = this.defs.filter(q => q.pool === 'daily').sort((a, b) => hash(day + a.id) - hash(day + b.id));
    d.daily = { date: day, ids: pool.slice(0, DAILY.count).map(q => `${q.id}@${day}`) };
    for (const id of d.daily.ids) this.#start(id);        // dailies are accepted for you; progress starts at 0 each day
    this.save.touch();
    this.bus.emit('quest:daily', { ids: d.daily.ids });
  }

  isUnlocked(def) { return (def.requires || []).every(r => this.state[r]?.status === 'completed'); }

  autoAccept() {
    for (const def of this.defs) {
      if (def.pool === 'daily' || !def.autoAccept || this.state[def.id]) continue;
      if (this.isUnlocked(def)) this.accept(def.id, { silent: true });
    }
  }

  #start(id, { retro = false } = {}) {
    const def = this.defOf(id);
    const st = { status: 'active', accepted: Date.now(), done: null, progress: {} };
    for (const o of def.objectives) {
      const p = { n: 0, keys: [] };
      if (retro && o.unique) {                            // count what the player already did before accepting
        const seen = this.save.data.seen[o.event] || {};
        for (const [k, payload] of Object.entries(seen)) {
          if (!matches(o.match, payload)) continue;
          const uk = String(o.uniqueField ? payload[o.uniqueField] : k);
          if (!p.keys.includes(uk)) p.keys.push(uk);
        }
        p.n = Math.min(p.keys.length, o.count);
      }
      st.progress[o.id] = p;
    }
    this.state[id] = st;
    return st;
  }

  /** Accept a quest. Returns false if locked, already taken, or unknown. */
  accept(id, { silent = false } = {}) {
    const def = this.defOf(id);
    if (!def || this.state[id] || !this.isUnlocked(def)) return false;
    const st = this.#start(id, { retro: def.pool !== 'daily' });
    if (!this.save.data.tracked) this.save.data.tracked = id;
    this.save.touch();
    this.bus.emit('quest:accepted', { id, def, silent });
    this.#evaluate(id, null, true);                       // retro progress may already complete it
    return true;
  }

  abandon(id) {
    const def = this.defOf(id), st = this.state[id];
    if (!def || !st || st.status !== 'active' || def.category === 'main' || def.pool === 'daily') return false;
    delete this.state[id];
    if (this.save.data.tracked === id) this.save.data.tracked = this.activeIds()[0] ?? null;
    this.save.touch(); this.bus.emit('quest:abandoned', { id });
    return true;
  }

  track(id) { if (this.state[id]?.status === 'active') { this.save.data.tracked = id; this.save.touch(); this.bus.emit('quest:tracked', { id }); } }

  activeIds() { return Object.keys(this.state).filter(id => this.state[id].status === 'active'); }

  #handle(event, payload) {
    for (const id of this.activeIds()) this.#evaluate(id, { event, payload });
  }

  #evaluate(id, hit, quiet = false) {
    const def = this.defOf(id), st = this.state[id];
    if (!def || !st || st.status !== 'active') return;
    let changed = false;
    if (hit) {
      for (const o of def.objectives) {
        if (o.event !== hit.event) continue;
        const prog = st.progress[o.id];
        if (prog.n >= o.count || !matches(o.match, hit.payload)) continue;
        if (o.unique) {
          const k = String(o.uniqueField ? hit.payload[o.uniqueField] : hit.payload.key);
          if (prog.keys.includes(k)) continue;
          prog.keys.push(k); prog.n = prog.keys.length;
        } else prog.n++;
        changed = true;
        this.bus.emit('quest:objective', { id, def, objective: o, n: prog.n, count: o.count, done: prog.n >= o.count });
      }
    }
    const complete = def.objectives.every(o => st.progress[o.id].n >= o.count);
    if (complete) this.#complete(id);
    else if (changed) { this.save.touch(); this.bus.emit('quest:progress', { id, def }); }
  }

  #complete(id) {
    const def = this.defOf(id), st = this.state[id];
    st.status = 'completed'; st.done = Date.now();
    const rewards = calcRewards(def);
    this.progression.award(`quest:${id}`, { ...rewards, label: id, source: 'quest' });
    if (this.save.data.tracked === id) this.save.data.tracked = this.activeIds()[0] ?? null;
    this.save.touch();
    this.bus.emit('quest:complete', { id, def, rewards });
    this.autoAccept();                                    // may unlock the next chapter
    this.bus.emit('quest:unlocked', {});
  }

  /* ---- read side for the UI ---- */
  view(id) {
    const def = this.defOf(id), st = this.state[id];
    if (!def) return null;
    return {
      id, def, status: st?.status ?? 'available', rewards: calcRewards(def),
      objectives: def.objectives.map(o => { const p = st?.progress[o.id] ?? { n: 0 }; return { o, n: Math.min(p.n, o.count), count: o.count, done: p.n >= o.count }; }),
      accepted: st?.accepted ?? null, done: st?.done ?? null,
    };
  }
  active() { return this.activeIds().map(id => this.view(id)); }
  completed() { return Object.keys(this.state).filter(id => this.state[id].status === 'completed').map(id => this.view(id)).sort((a, b) => b.done - a.done); }
  /** Quests you could accept now (unlocked, not yet taken, not daily pool entries). */
  available() { return this.defs.filter(d => d.pool !== 'daily' && !this.state[d.id] && this.isUnlocked(d)).map(d => this.view(d.id)); }
  /** Locked quests are hidden except for a teaser of the next main chapter. */
  availableFrom(npcName) { return this.available().filter(v => v.def.giver === npcName); }
  progressSummary() {
    const total = this.defs.filter(d => d.pool !== 'daily').length;
    const done = Object.keys(this.state).filter(id => this.state[id].status === 'completed' && !id.includes('@')).length;
    return { done, total };
  }
}
