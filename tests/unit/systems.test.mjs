// Pure-Node unit tests (no browser, no deps):  node --test tests/unit
import test from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../../src/core/EventBus.js';
import { SaveSystem, defaultProfile } from '../../src/systems/SaveSystem.js';
import { ProgressionSystem, levelFromXp, xpToNext, totalXpForLevel, titleForLevel } from '../../src/systems/ProgressionSystem.js';
import { QuestSystem, matches, calcRewards, dayKey } from '../../src/systems/QuestSystem.js';
import { AchievementSystem } from '../../src/systems/AchievementSystem.js';
import { QUESTS, ACHIEVEMENTS, LOCATIONS, NPC_TAGS } from '../../src/config/QuestConfig.js';

const memStorage = (init = {}) => { const m = new Map(Object.entries(init)); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k), m }; };
function rig({ storage = memStorage(), today = () => '2026-12-05', defs = QUESTS } = {}) {
  const bus = new EventBus(), save = new SaveSystem(storage), prog = new ProgressionSystem(save, bus);
  const q = new QuestSystem({ save, bus, progression: prog, defs, today });
  const ach = new AchievementSystem(save, bus, prog, ACHIEVEMENTS);
  q.init(); ach.init();
  const log = []; for (const e of ['xp:gain', 'level:up', 'quest:accepted', 'quest:complete', 'achievement:unlocked']) bus.on(e, p => log.push([e, p]));
  return { bus, save, prog, q, ach, log, storage };
}

test('level curve is monotonic and consistent', () => {
  assert.equal(xpToNext(1), 100); assert.equal(xpToNext(2), 150);
  assert.deepEqual(levelFromXp(0), { level: 1, into: 0, needed: 100, atMax: false });
  assert.equal(levelFromXp(100).level, 2); assert.equal(levelFromXp(99).level, 1);
  for (let l = 1; l < 25; l++) assert.equal(levelFromXp(totalXpForLevel(l)).level, l);
  assert.equal(levelFromXp(1e9).atMax, true);
  assert.ok(titleForLevel(1).en && titleForLevel(20).en !== titleForLevel(1).en);
});

test('award is idempotent per activity id', () => {
  const { prog } = rig();
  assert.equal(prog.award('a', { xp: 10, coins: 3 }), true);
  assert.equal(prog.award('a', { xp: 10, coins: 3 }), false);
  assert.equal(prog.xp, 10); assert.equal(prog.coins, 3);
});

test('reportActivity pays once, emits every time, remembers history', () => {
  const { prog, bus } = rig();
  const seen = []; bus.on('info:read', p => seen.push(p));
  const a = prog.reportActivity('info:read', 3, { label: 'x' });
  const b = prog.reportActivity('info:read', 3, { label: 'x' });
  assert.deepEqual([a.firstTime, a.paid, b.firstTime, b.paid], [true, true, false, false]);
  assert.equal(prog.xp, 20); assert.equal(seen.length, 2); assert.equal(seen[1].firstTime, false);
  assert.equal(prog.seenCount('info:read'), 1);
});

test('registerActivity lets new activity types pay XP with no engine change', () => {
  const { prog } = rig();
  prog.registerActivity('fishing:catch', { xp: 7, coins: 1 });
  prog.reportActivity('fishing:catch', 'trout'); prog.reportActivity('fishing:catch', 'trout'); prog.reportActivity('fishing:catch', 'carp');
  assert.equal(prog.xp, 14);
});

test('level up is announced once', () => {
  const { prog, log } = rig();
  prog.award('big', { xp: 120 });
  assert.equal(log.filter(([e]) => e === 'level:up').length, 1);
  assert.equal(prog.levelInfo.level, 2);
});

test('matches(): tag, equality, any-of', () => {
  assert.ok(matches({ tag: 'x' }, { tags: ['x', 'y'] }));
  assert.ok(!matches({ tag: 'z' }, { tags: ['x'] }));
  assert.ok(matches({ lab: ['a', 'b'] }, { lab: 'b' }));
  assert.ok(!matches({ lab: 'a' }, { lab: 'b' }));
  assert.ok(matches(undefined, {}));
});

test('quest config is well-formed and covers all 6 categories', () => {
  const ids = new Set(), cats = new Set();
  for (const d of QUESTS) {
    assert.ok(!ids.has(d.id), 'duplicate id ' + d.id); ids.add(d.id); cats.add(d.category);
    for (const k of ['zh', 'en', 'ms']) { assert.ok(d.title[k] && d.description[k], `${d.id} missing ${k}`); }
    assert.ok(d.objectives.length && d.rewards.xp > 0 && ['easy', 'normal', 'hard'].includes(d.difficulty));
    const oids = new Set(); for (const o of d.objectives) { assert.ok(!oids.has(o.id)); oids.add(o.id); assert.ok(o.count >= 1 && o.event); for (const k of ['zh', 'en', 'ms']) assert.ok(o.text[k]); }
    for (const r of d.requires || []) assert.ok(QUESTS.some(x => x.id === r), `${d.id} requires unknown ${r}`);
  }
  assert.deepEqual([...cats].sort(), ['daily', 'exploration', 'learning', 'main', 'npc', 'side']);
  for (const l of LOCATIONS) assert.ok(l.id && l.r > 0);
  assert.ok(NPC_TAGS['Ms Syira'].includes('computing'));
});

test('main chain: auto-accepts first quest, unlocks the next on completion, pays rewards', () => {
  const { q, prog } = rig();
  assert.equal(q.state.main_welcome.status, 'active');
  assert.ok(!q.state.main_explore_campus);
  prog.reportActivity('npc:talk', 'Game Master', { tags: [] });
  assert.equal(q.state.main_welcome.status, 'completed');
  assert.equal(q.state.main_explore_campus.status, 'active');
  const r = calcRewards(QUESTS.find(d => d.id === 'main_welcome'));
  assert.equal(r.xp, 30);
  assert.ok(prog.has('quest:main_welcome'));
  assert.equal(prog.xp, 10 /* npc:talk */ + r.xp + 10 /* first_steps achievement */);
});

test('Quest 1 needs five DISTINCT landmarks', () => {
  const { q, prog } = rig();
  prog.reportActivity('npc:talk', 'Game Master');
  for (const id of ['loc_entrance', 'loc_entrance', 'loc_courtyard', 'loc_gallery', 'loc_canteen']) prog.reportActivity('location:enter', id, { tags: ['landmark'] });
  assert.equal(q.view('main_explore_campus').objectives[0].n, 4);
  prog.reportActivity('location:enter', 'loc_court', { tags: ['landmark'] });
  assert.equal(q.state.main_explore_campus.status, 'completed');
});

test('retroactive progress: things done before a quest unlocks still count', () => {
  const { q, prog } = rig();
  for (let i = 0; i < 5; i++) prog.reportActivity('info:read', i);        // read before accepting anything
  assert.equal(q.accept('exp_architecture'), false, 'locked until main_welcome is done');
  prog.reportActivity('npc:talk', 'Game Master');
  assert.ok(q.accept('exp_architecture'));
  assert.equal(q.state.exp_architecture.status, 'completed', 'completed instantly from history');
});

test('giver quests are offered by their NPC only; abandon is blocked for main & daily', () => {
  const { q, prog } = rig();
  prog.reportActivity('npc:talk', 'Game Master');
  assert.ok(q.availableFrom('Aina').some(v => v.id === 'npc_aina'));
  assert.equal(q.availableFrom('Nobody').length, 0);
  assert.equal(q.abandon('main_explore_campus'), false);
  q.accept('npc_aina'); assert.equal(q.abandon('npc_aina'), true); assert.ok(!q.state.npc_aina);
});

test('daily missions: 3 per day, deterministic, expire next day, rewards pay per day', () => {
  let day = '2026-12-05';
  const storage = memStorage();
  const r = rig({ storage, today: () => day });
  const ids = r.save.data.daily.ids; assert.equal(ids.length, 3);
  assert.equal(new Set(ids.map(i => i.split('@')[0])).size, 3);
  assert.deepEqual(rig({ today: () => day }).save.data.daily.ids, ids, 'same day → same picks');
  const first = ids[0];
  const def = r.q.defOf(first);
  for (let i = 0; i < def.objectives[0].count; i++) r.prog.reportActivity(def.objectives[0].event, 'k' + i, { tags: [], lab: 'x', game: 'basketball' });
  assert.equal(r.q.state[first].status, 'completed');
  day = '2026-12-06'; r.q.rollDaily();
  assert.notDeepEqual(r.save.data.daily.ids, ids);
  assert.equal(r.q.state[ids[1]].status === 'expired' || r.q.state[ids[1]].status === 'completed', true);
});

test('per-activity XP can never be paid twice even across quests', () => {
  const { prog } = rig();
  prog.reportActivity('lab:question', 'q1', { lab: 'ai' });
  const xp = prog.xp;
  prog.reportActivity('lab:question', 'q1', { lab: 'ai' });
  assert.equal(prog.xp, xp);
});

test('achievements unlock once, pay their reward silently', () => {
  const { prog, log } = rig();
  prog.reportActivity('npc:talk', 'Game Master');
  const unlocked = log.filter(([e]) => e === 'achievement:unlocked').map(([, p]) => p.id);
  assert.deepEqual(unlocked, ['first_steps']);
  prog.reportActivity('npc:talk', 'Siti');
  assert.equal(log.filter(([e, p]) => e === 'achievement:unlocked' && p.id === 'first_steps').length, 1);
});

test('profile persists and reloads', () => {
  const storage = memStorage();
  const a = rig({ storage }); a.prog.reportActivity('info:read', 0); a.save.flush();
  const b = rig({ storage });
  assert.equal(b.prog.xp, a.prog.xp); assert.equal(b.prog.seenCount('info:read'), 1);
});

test('legacy saves are detected (and never deleted)', () => {
  const storage = memStorage({ vitroxcraft_visited: '[0,1,2]', vitroxcraft_codingmine: '{"done":["q1_intro"]}', vitroxcraft_gm_met: '1', vitroxcraft_egg: '1', vitroxcraft_name: 'Amy' });
  const s = new SaveSystem(storage);
  assert.deepEqual(s.data.legacyPending, { visited: [0, 1, 2], dmDone: ['q1_intro'], gmMet: true, egg: true, name: 'Amy' });
  assert.equal(storage.getItem('vitroxcraft_visited'), '[0,1,2]');
  assert.equal(new SaveSystem(memStorage()).data.legacyPending, null);
});

test('corrupt or foreign save data falls back to a fresh profile', () => {
  const s = new SaveSystem(memStorage({ vitroxcraft_profile_v1: '{not json' }));
  assert.equal(s.data.xp, 0);
  const s2 = new SaveSystem(memStorage({ vitroxcraft_profile_v1: JSON.stringify({ v: 99, xp: 5 }) }));
  assert.equal(s2.data.xp, 0);
});

test('EventBus isolates handler errors and supports off()', () => {
  const b = new EventBus(); let n = 0;
  b.on('x', () => { throw new Error('boom'); }); const off = b.on('x', () => n++);
  const orig = console.error; console.error = () => {}; b.emit('x'); console.error = orig;
  assert.equal(n, 1); off(); b.emit('x'); assert.equal(n, 1);
});

test('dayKey format', () => assert.match(dayKey(new Date(2026, 0, 5)), /^2026-01-05$/));
