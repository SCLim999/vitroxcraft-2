// Mobile-profile check (emulated touch device + 4x CPU throttle; software GL, so FPS is only a relative signal).   node tests/mobile.mjs
import { launch, unlock } from './harness.mjs';
const { page, errors, close } = await launch({ width: 844, height: 390, touch: true });
await unlock(page);
const cdp = await page.context().newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await page.evaluate(() => { document.querySelectorAll('.overlay').forEach(e => e.classList.add('hidden')); const c = window.__test.camera; c.position.set(0.5, 6, 45); c.rotation.set(0, 0, 0); window.__test.player.pos.set(0.5, 4.4, 45); });
await page.waitForTimeout(1500);
const fps = await page.evaluate(() => new Promise(res => { let n = 0; const t0 = performance.now(); const f = () => { n++; performance.now() - t0 < 3000 ? requestAnimationFrame(f) : res(n / 3); }; requestAnimationFrame(f); }));
const info = await page.evaluate(() => ({ ...window.__test.renderInfo(), pr: devicePixelRatio, coarse: matchMedia('(pointer:coarse)').matches }));
console.log(JSON.stringify({ fps: +fps.toFixed(1), ...info, errors }));
await close();
