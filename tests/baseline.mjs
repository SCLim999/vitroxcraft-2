// Quick snapshot of what the game exposes (counts, draw calls) — used to compare before/after refactors.
import { launch, unlock } from './harness.mjs';
const { page, errors, close } = await launch();
await unlock(page);
const r = await page.evaluate(() => {
  const t = window.__test;
  return { stats: t.stats(), npcs: t.npcs().length, kiosks: t.diplomaKiosks().kiosks.length,
           codingMine: t.codingMine().total, lamps: t.lampCount?.() };
});
console.log(JSON.stringify({ ...r, errors }, null, 1));
await close();
