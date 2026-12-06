// Browser test: theme picker, persistence, shader programs compile in every theme.   node tests/styles-ui.mjs
import { launch, unlock } from './harness.mjs';
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log((ok ? 'PASS' : 'FAIL') + '  ' + n + (d ? '  — ' + d : '')); };
const { page, errors, close } = await launch(); await unlock(page);
const ev = (fn, a) => page.evaluate(fn, a);
await ev(() => document.querySelectorAll('.overlay').forEach(e => e.classList.add('hidden')));
check('default theme is adaptive', await ev(() => window.__test.svc().save.data.theme === 'adaptive'));
await ev(() => window.__test.svc().toggleInventory(true, 'style'));
check('style tab lists 6 themes', await ev(() => document.querySelectorAll('#vx-inventory .vx-theme').length === 6));
for (const id of ['lowpoly', 'cartoon', 'cyberpunk', 'fantasy', 'voxel']) {
  await ev(i => document.querySelector(`#vx-inventory .vx-theme[data-theme="${i}"]`).click(), id);
  await page.waitForTimeout(500);
  check('selecting ' + id + ' saves and marks it active', await ev(i => window.__test.svc().save.data.theme === i && document.querySelector('#vx-inventory .vx-theme.on').dataset.theme === i, id));
}
await ev(() => window.__test.setTheme('cartoon', true)); await page.waitForTimeout(300);
check('cartoon enlarges NPC heads', await ev(() => window.__test.npcHeadScale() > 1.25));
await ev(() => window.__test.setTheme('cyberpunk', true)); await page.waitForTimeout(300);
check('cyberpunk shows holograms', await ev(() => window.__test.theme().holoGroup.visible === true));
await ev(() => window.__test.setTheme('fantasy', true)); await page.waitForTimeout(300);
check('fantasy shows fairy lights, hides holograms', await ev(() => window.__test.theme().spores.visible === true && window.__test.theme().holoGroup.visible === false));
await ev(() => window.__test.setTheme('lowpoly', true)); await page.waitForTimeout(300);
check('low poly swaps to the flat atlas', await ev(() => window.__test.theme().flat === true));
await ev(() => { window.__test.setTheme('adaptive', true); window.__test.setZoneById('loc_academy'); });
await page.waitForFunction(() => window.__test.theme().cur.glow > 0.8, null, { timeout: 20000 }).catch(() => {});
check('adaptive in the labs blends towards cyberpunk', await ev(() => window.__test.theme().cur.glow > 0.8));
await ev(() => window.__test.setZoneById(null));
await page.waitForFunction(() => window.__test.theme().cur.glow < 0.1, null, { timeout: 20000 }).catch(() => {});   // blend speed is per simulated second; software GL runs few frames
check('adaptive outdoors goes back to voxel', await ev(() => window.__test.theme().cur.glow < 0.1));
check('no page or shader errors', errors.length === 0, errors.join(' | ').slice(0, 300));
await close(); console.log(`\n${results.filter(Boolean).length}/${results.length} passed`); process.exit(results.every(Boolean) ? 0 : 1);
