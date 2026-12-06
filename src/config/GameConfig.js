/** Tunable game constants. Nothing here touches the DOM or Three.js, so it can be unit-tested in Node. */

export const STORAGE = {
  profile: 'vitroxcraft_profile_v1',
  legacy: {                       // keys written by versions before the progression system; read once, never deleted
    visited: 'vitroxcraft_visited',
    codingmine: 'vitroxcraft_codingmine',
    gmMet: 'vitroxcraft_gm_met',
    egg: 'vitroxcraft_egg',
    name: 'vitroxcraft_name',
  },
};

/** XP needed to go from level L to L+1 is base + step*(L-1). */
export const XP = { base: 100, step: 50, maxLevel: 25 };

export const LEVEL_TITLES = [
  { from: 1,  title: { zh: '新生',       en: 'Freshman',        ms: 'Pelajar Baharu' } },
  { from: 3,  title: { zh: '校园探索者', en: 'Campus Explorer', ms: 'Penjelajah Kampus' } },
  { from: 5,  title: { zh: '科技学徒',   en: 'Tech Apprentice', ms: 'Perantis Teknologi' } },
  { from: 8,  title: { zh: '园区达人',   en: 'Campus Pro',      ms: 'Pakar Kampus' } },
  { from: 12, title: { zh: '科技学者',   en: 'Tech Scholar',    ms: 'Sarjana Teknologi' } },
  { from: 18, title: { zh: 'ViTrox 大师', en: 'ViTrox Master',   ms: 'Pakar ViTrox' } },
];

/** Quest reward = base × difficulty multiplier, rounded to 5. */
export const REWARD_MULT = { easy: 1, normal: 1.25, hard: 1.6 };

/**
 * Per-activity rewards. `ProgressionSystem.reportActivity(type, key)` looks the type up here, so a new activity only
 * needs one line here (or one `registerActivity()` call) to start paying XP — each (type,key) pair pays at most once.
 */
export const ACTIVITY_REWARDS = {
  'info:read':     { xp: 20, coins: 5 },
  'npc:talk':      { xp: 10, coins: 2 },
  'kiosk:read':    { xp: 10, coins: 2 },
  'pillar:read':   { xp: 10, coins: 2 },
  'location:enter':{ xp: 8,  coins: 1 },
  'dm:correct':    { xp: 15, coins: 5 },
  'lab:open':      { xp: 5,  coins: 0 },
  'lab:question':  { xp: 12, coins: 3 },
  'lab:complete':  { xp: 60, coins: 20 },
  'minigame:win':  { xp: 40, coins: 15 },
  'secret:found':  { xp: 50, coins: 25 },
};

export const DAILY = { count: 3 };
