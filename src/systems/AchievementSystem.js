/**
 * Declarative achievements. Each has a `when` rule evaluated after anything that could change the answer.
 * Rules: { seen:'info:read', count:10 } | { level:5 } | { quests:5 } | { labs:5 } | { coins:200 } | { seenKey:'secret:found' }
 */
export class AchievementSystem {
  constructor(save, bus, progression, defs, questsApi = null) {
    this.save = save; this.bus = bus; this.progression = progression; this.defs = defs; this.questsApi = questsApi;
    this._off = [];
  }
  init() {
    const check = () => this.check();
    for (const e of ['xp:gain', 'quest:complete', 'level:up', 'level:set', 'lab:mastered']) this._off.push(this.bus.on(e, check));
    this.check(true);
  }
  dispose() { this._off.forEach(f => f()); this._off = []; }
  has(id) { return !!this.save.data.achievements[id]; }
  list() { return this.defs.map(d => ({ def: d, unlocked: this.save.data.achievements[d.id] || null })); }

  #met(rule) {
    const d = this.save.data, p = this.progression;
    if (rule.seen) return p.seenCount(rule.seen, rule.filter) >= (rule.count ?? 1);
    if (rule.level) return p.levelInfo.level >= rule.level;
    if (rule.coins) return d.coins >= rule.coins;
    if (rule.quests) return Object.values(d.quests).filter(q => q.status === 'completed').length >= rule.quests;
    if (rule.labs) return Object.values(d.learning).filter(l => l.completed).length >= rule.labs;
    return false;
  }
  check(silent = false) {
    for (const def of this.defs) {
      if (this.has(def.id) || !this.#met(def.when)) continue;
      this.save.data.achievements[def.id] = Date.now();
      this.save.touch();
      if (def.reward) this.progression.award(`ach:${def.id}`, { ...def.reward, label: def.id, silent: true, source: 'achievement' });
      this.bus.emit('achievement:unlocked', { id: def.id, def, silent });
    }
  }
}
