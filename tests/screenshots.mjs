// Regenerates docs/screenshots/*.png   node tests/screenshots.mjs
import { launch, unlock } from './harness.mjs';
const out = 'docs/screenshots/';
const { page, close } = await launch({ width: 1280, height: 720 });
const shot = n => page.screenshot({ path: out + n + '.png' });
await page.waitForTimeout(800); await shot('01-main-menu');
await unlock(page);
await page.evaluate(() => document.querySelectorAll('.overlay').forEach(e => e.classList.add('hidden')));
const cam = (x, y, z, p, yaw) => page.evaluate(([x, y, z, p, yaw]) => { const c = window.__test.camera; c.position.set(x, y, z); c.rotation.set(p, yaw, 0); window.__test.player.pos.set(x, y - 1.6, z); }, [x, y, z, p, yaw]);
await cam(0.5, 6, 45, 0, 0); await page.waitForTimeout(1500); await shot('02-campus-entrance');
await cam(40, 120, 90, -0.9, 0); await page.waitForTimeout(1500); await shot('03-campus-aerial');
await page.evaluate(() => window.__test.svc().toggleJournal(true)); await page.waitForTimeout(400); await shot('04-quest-journal');
await page.evaluate(() => window.__test.svc().toggleJournal(false));
await page.evaluate(() => window.__test.svc().openLab('programming')); await page.waitForTimeout(400); await shot('05-academy-lab');
await page.evaluate(() => window.__test.svc().learningUI.close());
await page.evaluate(() => window.__test.svc().toggleInventory(true, 'wardrobe')); await page.waitForTimeout(400); await shot('06-wardrobe');
await page.evaluate(() => window.__test.svc().toggleInventory(true, 'blocks')); await page.waitForTimeout(300); await shot('07-inventory');
await close();
