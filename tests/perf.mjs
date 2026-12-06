// Render statistics at three camera spots + heap + load time. Software GL → FPS is meaningless, counts are not.
import { launch, unlock } from './harness.mjs';
const t0 = Date.now();
const { page, errors, close } = await launch();
const load = Date.now() - t0;
await unlock(page);
await page.evaluate(() => document.querySelectorAll('.overlay').forEach(e => e.classList.add('hidden')));
const spots = { 'ground (main entrance)': [0.5, 6, 45, 0, 0], 'courtyard': [0, 6, 0, 0, 1.2], 'aerial': [40, 120, 90, -0.9, 0] };
const out = { loadMs: load };
for (const [name, [x, y, z, pitch, yaw]] of Object.entries(spots)) {
  await page.evaluate(([x, y, z, pitch, yaw]) => { const c = window.__test.camera; c.position.set(x, y, z); c.rotation.set(pitch, yaw, 0); window.__test.player.pos.set(x, y - 1.6, z); }, [x, y, z, pitch, yaw]);
  await page.waitForTimeout(1500);
  out[name] = await page.evaluate(() => window.__test.renderInfo());
}
out.sceneObjects = await page.evaluate(() => window.__test.sceneCount());
out.heapMB = await page.evaluate(() => performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : null);
out.errors = errors;
console.log(JSON.stringify(out, null, 1));
await close();
