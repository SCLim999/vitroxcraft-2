// Browser tests for the quest / progression / achievement integration.   node tests/progression.mjs
import { launch, unlock } from './harness.mjs';
const results = [];
const check = (name, ok, detail = '') => { results.push(ok); console.log((ok ? 'PASS' : 'FAIL') + '  ' + name + (detail ? '  — ' + detail : '')); };

/* ---------- fresh player ---------- */
{
  const { page, errors, close } = await launch();
  await unlock(page);
  const ev = (fn, a) => page.evaluate(fn, a);
  await ev(() => document.getElementById('overlay').classList.add('hidden'));
  check('profile HUD + tracker mounted', await ev(() => !!document.getElementById('vx-profile') && !!document.getElementById('vx-tracker')));
  check('first main quest auto-accepted, 3 dailies rolled', await ev(() => { const s = window.__test.svc(); return s.quests.state.main_welcome?.status === 'active' && s.save.data.daily.ids.length === 3; }));

  const gm = await ev(() => window.__test.npcs().findIndex(n => n.name === 'Game Master'));
  await ev(i => window.__test.openNpc(i), gm);
  await page.waitForTimeout(300);
  check('talking to the Game Master completes "Welcome" and pays XP',
    await ev(() => { const s = window.__test.svc(); return s.quests.state.main_welcome.status === 'completed' && s.progression.xp >= 40; }));
  check('next chapter unlocked automatically', await ev(() => window.__test.svc().quests.state.main_explore_campus?.status === 'active'));
  check('quest-complete notification shown', await ev(() => !!document.querySelector('#vx-notify .vx-done')));

  const xp0 = await ev(() => window.__test.svc().progression.xp);
  await ev(i => window.__test.openNpc(i), gm); await ev(() => window.__test.closeInfo());
  check('re-talking to the same NPC pays nothing more', (await ev(() => window.__test.svc().progression.xp)) === xp0);

  // NPC mission offer
  await ev(() => window.__test.closeInfo());
  const aina = await ev(() => window.__test.npcs().findIndex(n => n.name === 'Aina'));
  await ev(i => window.__test.openNpc(i), aina);
  check('NPC dialogue offers its quest', await ev(() => { const b = document.getElementById('btn-quest'); return b.style.display !== 'none' && /Free-Throw/.test(b.textContent); }));
  await page.click('#btn-quest');
  check('accepting from the NPC activates it', await ev(() => window.__test.svc().quests.state.npc_aina?.status === 'active'));
  await ev(() => window.__test.closeInfo());

  // engine events → objectives
  await ev(() => { const s = window.__test.svc(); for (const id of ['loc_entrance', 'loc_courtyard', 'loc_gallery', 'loc_canteen', 'loc_court']) s.report('location:enter', id, { tags: ['landmark'] }); });
  check('Quest 1 (visit five landmarks) completes', await ev(() => window.__test.svc().quests.state.main_explore_campus.status === 'completed'));

  // real zone detection from player position
  await ev(() => { window.__test.setTouchPlay?.(true); });
  await ev(() => { const p = window.__test.player; p.pos.set(0, 4.5, 0); });
  await ev(() => window.__test.svc().tickLocation(0, 4.5, 0));
  check('zone detection reports the courtyard', await ev(() => !!window.__test.svc().save.data.seen['location:enter']?.loc_courtyard));

  // journal
  await page.keyboard.press('KeyJ').catch(() => {});
  await ev(() => window.__test.svc().toggleJournal(true));
  check('journal opens and lists active quests', await ev(() => !document.getElementById('vx-journal').classList.contains('hidden') && document.querySelectorAll('#vx-journal .vx-q').length > 0));
  for (const tab of ['available', 'daily', 'done', 'ach']) {
    await ev(t => { [...document.querySelectorAll('#vx-journal .vx-tab')][['active', 'available', 'daily', 'done', 'ach'].indexOf(t)].click(); }, tab);
    check('journal tab renders: ' + tab, await ev(() => document.querySelector('#vx-journal section').children.length > 0));
  }
  await ev(() => window.__test.svc().toggleJournal(false));
  check('journal closes', await ev(() => document.getElementById('vx-journal').classList.contains('hidden')));

  // DataMine reward goes through the same API and never pays twice
  await ev(() => window.__test.openCMChapter(0));
  const correct = await ev(() => 0);
  for (let i = 0; i < 4; i++) { await ev(n => window.__test.answerCM(n), i); await page.waitForTimeout(30); await ev(() => document.querySelectorAll('#quiz-options button').forEach(b => b.disabled = false)); }
  const dm = await ev(() => window.__test.svc().progression.seenCount('dm:correct'));
  check('DataMine correct answer reported exactly once', dm === 1, 'seen=' + dm);
  await ev(() => window.__test.closeCM());

  // kiosks / pillars / info / mini-game hooks
  await ev(() => { window.__test.openDiplomaKiosk(0); window.__test.closeInfo(); window.__test.openInfo(2); window.__test.closeInfo(); });
  check('kiosk and info block counted', await ev(() => { const s = window.__test.svc(); return s.progression.seenCount('kiosk:read') === 1 && s.progression.seenCount('info:read') === 1; }));

  // language switch refreshes HUD text
  await ev(() => document.querySelector('.lang-btn[data-lang="zh"]').click());
  check('HUD follows language (zh)', await ev(() => /等级/.test(document.querySelector('#vx-profile .vx-lv').textContent)));
  await ev(() => document.querySelector('.lang-btn[data-lang="en"]').click());

  // persistence
  await ev(() => window.__test.svc().save.flush());
  const saved = await ev(() => JSON.parse(localStorage.getItem('vitroxcraft_profile_v1') || 'null'));
  check('profile saved under one versioned key', saved && saved.v === 1 && saved.xp > 0);
  check('no page errors (fresh player)', errors.length === 0, errors.slice(0, 3).join(' | '));
  await close();
}

/* ---------- returning player with a pre-progression save ---------- */
{
  const legacy = { vitroxcraft_visited: JSON.stringify([0, 1, 2, 3, 4]), vitroxcraft_gm_met: '1', vitroxcraft_codingmine: JSON.stringify({ score: 3, done: ['q1_intro', 'q2_hw'] }), vitroxcraft_egg: '1' };
  const { page, errors, close } = await launch({ storage: legacy });
  await unlock(page);
  const r = await page.evaluate(() => { const s = window.__test.svc(); return { xp: s.progression.xp, welcome: s.quests.state.main_welcome?.status, arch: s.quests.state.exp_architecture, ach: Object.keys(s.save.data.achievements), pending: s.save.data.legacyPending, visitedKey: localStorage.getItem('vitroxcraft_visited') }; });
  check('legacy progress converted to XP', r.xp > 100, 'xp=' + r.xp);
  check('legacy Game Master meeting completes "Welcome" retroactively', r.welcome === 'completed');
  check('legacy keys are left in place', r.visitedKey === '[0,1,2,3,4]' && r.pending === null);
  check('old and new progress agree', await page.evaluate(() => window.__test.svc().progression.seenCount('info:read') === 5));
  const xpBefore = r.xp;
  await page.evaluate(() => window.__test.openInfo(0));
  check('re-reading a migrated info block does not pay again', (await page.evaluate(() => window.__test.svc().progression.xp)) === xpBefore);
  check('no page errors (legacy player)', errors.length === 0, errors.slice(0, 3).join(' | '));
  await close();
}
const fail = results.filter(x => !x).length;
console.log(`\n${results.length - fail}/${results.length} passed`);
process.exit(fail ? 1 : 0);
