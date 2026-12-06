// Builds docs/screenshots/styles/compare-*.png contact sheets from the per-theme screenshots   node tests/styles-sheet.mjs
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const dir = path.resolve('docs/screenshots/styles'), themes = ['voxel', 'lowpoly', 'cartoon', 'cyberpunk', 'fantasy', 'adaptive'];
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium' });
for (const spot of ['campus', 'lab', 'garden']) {
  const p = await b.newPage({ viewport: { width: 1920, height: 760 } });
  const cells = themes.map(t => `<figure><img src="data:image/png;base64,${fs.readFileSync(`${dir}/${t}-${spot}.png`).toString('base64')}"><figcaption>${t}</figcaption></figure>`).join('');
  await p.setContent(`<style>body{margin:0;background:#0b2a4a;display:grid;grid-template-columns:repeat(3,640px);font:700 18px sans-serif;color:#fff}figure{margin:0;position:relative}img{width:640px;height:360px;display:block}figcaption{position:absolute;left:8px;bottom:8px;background:rgba(11,42,74,.85);padding:3px 10px;border-radius:8px}</style>${cells}`);
  await p.screenshot({ path: `${dir}/compare-${spot}.png`, clip: { x: 0, y: 0, width: 1920, height: 720 } }); await p.close();
}
await b.close();
