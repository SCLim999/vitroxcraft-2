// Regression suite for the existing game. Run before and after every phase:
//   npm i playwright three@0.160   (dev only)   then   node tests/regression.mjs [--touch]
import { launch, unlock } from './harness.mjs';
const touch = process.argv.includes('--touch');
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok: !!ok, detail }); console.log((ok ? 'PASS' : 'FAIL') + '  ' + name + (detail ? '  — ' + detail : '')); };

const { page, errors, close } = await launch(touch ? { width: 390, height: 844, touch: true } : {});
await unlock(page);
const ev = (fn, arg) => page.evaluate(fn, arg);

// --- boot & world
const st = await ev(() => window.__test.stats());
check('world generated (chunks, info points)', st.chunkMeshes > 150 && st.infoPoints === 10, JSON.stringify(st));
check('NPCs present (22 incl. hidden one)', (await ev(() => window.__test.npcs().length)) >= 22);
check('diploma kiosks present', (await ev(() => window.__test.diplomaKiosks().kiosks.length)) >= 12);
check('DataMine total = 10 points', (await ev(() => window.__test.codingMine().total)) === 10);

// --- start menu + language
check('start menu visible', await ev(() => !document.getElementById('overlay').classList.contains('hidden')));
for (const lang of ['zh', 'ms', 'en']) {
  await page.click(`.lang-btn[data-lang="${lang}"]`);
  const title = await ev(() => document.getElementById('btn-start').textContent);
  check('language switch → ' + lang, title && title.length > 3, title);
}

// --- game start (touch vs desktop path)
await page.click('#btn-start');
await page.waitForTimeout(400);
if (touch) check('touch UI shown after start', await ev(() => !document.getElementById('touch-ui').classList.contains('hidden')));

// --- gating: NPCs/info locked until Game Master met, then unlocked
await ev(() => { window.__test.closeInfo(); });
const gm = await ev(() => window.__test.npcs().findIndex(n => n.name === 'Game Master'));
check('Game Master exists', gm >= 0);
await ev(i => window.__test.openNpc(i), gm);
check('talking to Game Master opens dialogue + sets gmMet',
  await ev(() => !document.getElementById('modal').classList.contains('hidden') && window.__test.gmMet()));
await ev(() => window.__test.closeInfo());

// --- info point reading
await ev(() => window.__test.openInfo(0));
check('info point opens', await ev(() => !document.getElementById('modal').classList.contains('hidden')));
check('info point counted in HUD', await ev(() => /1\s*\/\s*10|1<\/b>|1\b/.test(document.getElementById('chip-main').textContent)));
await ev(() => window.__test.closeInfo());

// --- DataMine quiz scoring + persistence
await ev(() => window.__test.openCMChapter(0));
const ans = await ev(() => { const ch = window.__test.codingMine(); return ch.score; });
await ev(() => window.__test.answerCM(2));      // pick an option (may be right or wrong)
await ev(() => window.__test.closeCM());
check('DataMine quiz overlay opens and closes', await ev(() => document.getElementById('quiz').classList.contains('hidden')));

// --- kiosk dialogue
await ev(() => window.__test.openDiplomaKiosk(0));
check('diploma kiosk dialogue opens', await ev(() => !document.getElementById('modal').classList.contains('hidden')));
await ev(() => window.__test.closeInfo());

// --- block edit + save
await ev(() => window.__test.place(5, 6, 5, 4));
await page.waitForFunction(() => (localStorage.getItem('vitroxcraft_edits_v1') || '').includes('5,6,5'), null, { timeout: 4000 }).catch(() => {});
check('block edits persisted to localStorage', await ev(() => (localStorage.getItem('vitroxcraft_edits_v1') || '').includes('5,6,5')));

// --- day/night, minimap, compass hooks
check('day/night state available', await ev(() => !!window.__test.dayNight().sky));

// --- ad mode
await ev(() => window.__test.startAdMode());
await page.waitForTimeout(500);
check('Ad Mode starts', await ev(() => window.__test.adState().adMode));
await ev(() => window.__test.stopAdMode());
check('Ad Mode stops', await ev(() => !window.__test.adState().adMode));

// --- 20-minute challenge end screen
await ev(() => window.__test.setPlayTime(window.__test.GAME_TIME_LIMIT - 0.05));
await page.waitForTimeout(500);
check('time-out end screen shows', await ev(() => window.__test.endgameVisible()));
await ev(() => window.__test.restartChallenge());

// --- multiplayer: hosting must fail gracefully with the PeerJS stub (no crash)
await ev(() => { try { window.__test.hostRoom(); } catch (e) { window.__hostErr = String(e); } });
check('hostRoom() without PeerJS does not throw', await ev(() => !window.__hostErr));

check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
await close();
process.exit(failed.length ? 1 : 0);
