// Renders the same three spots in every theme   node tests/styles.mjs   (writes docs/screenshots/styles/*.png)
import { launch, unlock } from './harness.mjs';
const { page, errors, close } = await launch({ width: 1280, height: 720 });
await unlock(page);
await page.evaluate(() => document.querySelectorAll('.overlay').forEach(e => e.classList.add('hidden')));
const cam = (x, y, z, p, yaw) => page.evaluate(([x, y, z, p, yaw]) => { const c = window.__test.camera; c.position.set(x, y, z); c.rotation.set(p, yaw, 0); window.__test.player.pos.set(x, y - 1.6, z); }, [x, y, z, p, yaw]);
const spots = { campus: [0.5, 6, 52, 0, 0, null], lab: [46.5, 18.2, 3, 0.02, Math.PI, 'loc_academy'], garden: [170, 7, 38, -0.12, Math.PI * 0.9, 'loc_sakura'] };
for (const th of ['voxel', 'lowpoly', 'cartoon', 'cyberpunk', 'fantasy', 'adaptive']) {
  await page.evaluate(id => { const s = window.__test.svc(); s.save.data.theme = id; window.__test.setTheme(id, true); }, th);
  for (const [name, [x, y, z, p, yaw, zone]] of Object.entries(spots)) {
    await cam(x, y, z, p, yaw);
    await page.evaluate(zid => window.__test.setZoneById(zid), zone);
    await page.waitForTimeout(th === 'adaptive' ? 2600 : 900);
    await page.screenshot({ path: `docs/screenshots/styles/${th}-${name}.png` });
  }
}
console.log('errors', errors); await close();
