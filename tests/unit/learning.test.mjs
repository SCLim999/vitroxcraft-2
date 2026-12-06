import test from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../../src/core/EventBus.js';
import { SaveSystem } from '../../src/systems/SaveSystem.js';
import { ProgressionSystem } from '../../src/systems/ProgressionSystem.js';
import { QuestSystem } from '../../src/systems/QuestSystem.js';
import { AchievementSystem } from '../../src/systems/AchievementSystem.js';
import { LearningAcademy, optionsFor } from '../../src/learning/LearningAcademy.js';
import { LABS, QUESTION_TYPES, LAB_STATIONS, PASS_MARK } from '../../src/config/LearningConfig.js';
import { QUESTS, ACHIEVEMENTS } from '../../src/config/QuestConfig.js';

const mem = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) }; };
function rig() {
  const bus = new EventBus(), save = new SaveSystem(mem()), prog = new ProgressionSystem(save, bus);
  const quests = new QuestSystem({ save, bus, progression: prog, defs: QUESTS }); const ach = new AchievementSystem(save, bus, prog, ACHIEVEMENTS);
  quests.init(); ach.init();
  const academy = new LearningAcademy({ save, bus, progression: prog });
  return { bus, save, prog, quests, academy };
}
const perfect = (a, run) => { do { a.answer(run, a.view(run, 'en').correct); } while (a.next(run)); return a.finish(run); };

test('content: 5 labs, 4+ modules each (programming has 5), trilingual, answers valid, ids unique', () => {
  assert.deepEqual(LABS.map(l => l.id), ['programming', 'database', 'networking', 'ai', 'cyber']);
  const ids = new Set(); let n = 0;
  for (const lab of LABS) {
    assert.ok(lab.modules.length >= 4);
    for (const k of ['zh', 'en', 'ms']) { assert.ok(lab.title[k] && lab.intro[k], `${lab.id} ${k}`); lab.objectives.forEach(o => assert.ok(o[k])); }
    assert.ok(lab.objectives.length >= 3);
    for (const mod of lab.modules) {
      assert.ok(mod.questions.length >= 4, `${lab.id}/${mod.id} needs ≥4 questions`);
      for (const k of ['zh', 'en', 'ms']) assert.ok(mod.title[k] && mod.blurb[k]);
      for (const q of mod.questions) {
        assert.ok(!ids.has(q.id), 'dup ' + q.id); ids.add(q.id); n++;
        assert.ok(QUESTION_TYPES[q.type], `${q.id} bad type ${q.type}`);
        assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${q.id} answer out of range`);
        assert.equal(q.options.length, 4, `${q.id} should have 4 options`);
        for (const k of ['zh', 'en', 'ms']) {
          assert.ok(q.prompt[k] && q.explain[k], `${q.id} missing ${k}`);
          const opts = optionsFor(q, k); assert.equal(new Set(opts).size, 4, `${q.id} duplicate options in ${k}`);
          opts.forEach(o => assert.ok(o && o.length > 0));
        }
        if (['read', 'predict', 'debug'].includes(q.type)) assert.ok(q.code && q.code.length > 5, `${q.id} should show code`);
      }
    }
  }
  assert.ok(n >= 80, 'expected ≥80 questions, got ' + n);
});

test('options are shuffled per run: the right answer is spread over all four positions and maps back correctly', () => {
  const { academy } = rig();
  const counts = [0, 0, 0, 0];
  for (let r = 0; r < 60; r++) for (const lab of LABS) for (const mod of lab.modules) {
    const run = academy.start(lab.id, mod.id);
    do {
      const v = academy.view(run, 'en'); counts[v.correct]++;
      assert.equal(v.options.length, 4);
      assert.equal(academy.answer(run, v.correct).correct, true);
    } while (academy.next(run));
  }
  const total = counts.reduce((a, b) => a + b);
  console.log('displayed answer positions:', counts.join(','));
  for (const c of counts) assert.ok(c / total > 0.18 && c / total < 0.32, 'positions should be roughly uniform: ' + counts);
});

test('a wrong display choice is wrong whatever the shuffle', () => {
  const { academy } = rig();
  for (let r = 0; r < 30; r++) {
    const run = academy.start('ai', 'basics'); const v = academy.view(run, 'ms');
    assert.equal(academy.answer(run, (v.correct + 1) % 4).correct, false);
  }
});

test('stations: one per lab, on the same desk grid as the other computers', () => {
  assert.deepEqual(LAB_STATIONS.map(s => s.id), LABS.map(l => l.id));
  for (const s of LAB_STATIONS) { assert.equal(s.floorY, 16); assert.equal(s.z, 13); }
});

test('opening a lab reports lab:open once for XP but always as an event', () => {
  const { academy, prog } = rig();
  academy.open('ai'); academy.open('ai');
  assert.equal(prog.seenCount('lab:open'), 1); assert.equal(prog.xp >= 5, true);
});

test('answering: wrong answers pay nothing, right ones pay once, retrying never double-pays', () => {
  const { academy, prog } = rig();
  const run = academy.start('database', 'sql');
  assert.equal(academy.answer(run, (academy.view(run, 'en').correct + 1) % 4).correct, false);
  const xp0 = prog.xp;
  assert.equal(academy.answer(run, academy.view(run, 'en').correct), null, 'second answer in the same run ignored');
  const run2 = academy.start('database', 'sql');
  assert.equal(academy.answer(run2, academy.view(run2, 'en').correct).correct, true);
  const xp1 = prog.xp; assert.ok(xp1 > xp0);
  const run3 = academy.start('database', 'sql'); academy.answer(run3, academy.view(run3, 'en').correct);
  assert.equal(prog.xp, xp1, 'same question answered correctly again pays nothing');
});

test('module completion needs the pass mark and pays once', () => {
  const { academy, prog } = rig();
  let run = academy.start('networking', 'ip');
  do { academy.answer(run, (academy.view(run, 'en').correct + 1) % 4); } while (academy.next(run));     // all wrong
  let r = academy.finish(run);
  assert.equal(r.passed, false); assert.equal(academy.progress('networking').done, 0);
  run = academy.start('networking', 'ip'); r = perfect(academy, run);
  assert.equal(r.passed, true); assert.equal(r.newlyCompleted, true); assert.equal(academy.progress('networking').done, 1);
  const xp = prog.xp;
  run = academy.start('networking', 'ip'); r = perfect(academy, run);
  assert.equal(r.newlyCompleted, false); assert.equal(prog.xp, xp, 'repeat completion pays nothing');
  assert.ok(PASS_MARK > 0 && PASS_MARK <= 1);
});

test('mastering a lab emits lab:mastered and counts for the Polymath achievement path', () => {
  const { academy, bus, save } = rig();
  const mastered = []; bus.on('lab:mastered', p => mastered.push(p.lab));
  for (const m of LABS.find(l => l.id === 'cyber').modules) perfect(academy, academy.start('cyber', m.id));
  assert.deepEqual(mastered, ['cyber']); assert.ok(save.data.learning.cyber.completed);
  assert.equal(academy.progress('cyber').mastered, true);
});

test('quests integrate: programming + database + stations quests complete from lab activity', () => {
  const { academy, prog, quests } = rig();
  prog.reportActivity('npc:talk', 'Game Master'); prog.reportActivity('npc:talk', 'Ts Dr Lim SC', { tags: ['computing'] });
  prog.reportActivity('npc:talk', 'Ms Syira', { tags: ['computing'] }); prog.reportActivity('npc:talk', 'Mr Eng YK', { tags: ['computing'] });
  for (const id of ['loc_entrance', 'loc_courtyard', 'loc_gallery', 'loc_canteen', 'loc_court']) prog.reportActivity('location:enter', id, { tags: ['landmark'] });
  assert.equal(quests.state.main_programming.status, 'active');
  perfect(academy, academy.start('programming', 'python'));
  assert.equal(quests.state.main_programming.status, 'completed');
  perfect(academy, academy.start('database', 'sql')); perfect(academy, academy.start('database', 'fundamentals'));
  assert.equal(quests.state.main_database.status, 'completed');
  for (const l of LABS) academy.open(l.id);
  assert.equal(quests.state.main_technology.status, 'completed');
});

test('shuffle keeps every question exactly once', () => {
  const { academy } = rig();
  const run = academy.start('programming', 'c', { shuffle: true });
  assert.deepEqual([...run.order].sort(), [0, 1, 2, 3]);
});

test('unknown lab / module are handled', () => {
  const { academy } = rig();
  assert.equal(academy.open('nope'), null); assert.equal(academy.start('ai', 'nope'), null);
});

test('mastering all five labs unlocks the Polymath achievement (and only then)', () => {
  const { academy, bus, save } = rig();
  const got = []; bus.on('achievement:unlocked', p => got.push(p.id));
  for (const lab of LABS.slice(0, 4)) for (const m of lab.modules) perfect(academy, academy.start(lab.id, m.id));
  assert.ok(!got.includes('polymath'));
  for (const m of LABS[4].modules) perfect(academy, academy.start(LABS[4].id, m.id));
  assert.ok(got.includes('polymath') && save.data.achievements.polymath);
});
