// Shared test harness: serves the repo over http (ES modules need http, not file://),
// stubs the CDN-hosted Three.js / PeerJS so tests run offline, and returns a ready page.
// Usage (dev only, not shipped to players):  npm i playwright three@0.160  &&  node tests/regression.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const MIME = { '.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css',
               '.mp3':'audio/mpeg', '.json':'application/json', '.md':'text/plain' };

export function serve(port = 0) {
  const srv = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    const f = path.join(ROOT, url === '/' ? 'index.html' : url);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('nf'); }
    res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(port, '127.0.0.1', () => r({ srv, url: `http://127.0.0.1:${srv.address().port}` })));
}

export async function launch({ width = 1280, height = 760, touch = false, search = '', storage = null } = {}) {
  const { chromium } = require('playwright');
  const threePath = path.join(path.dirname(require.resolve('three')), 'three.module.js');
  const { srv, url } = await serve();
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium',
    args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
  const page = await ctx.newPage();
  if (storage) await page.addInitScript(obj => { for (const [k, v] of Object.entries(obj)) localStorage.setItem(k, v); }, storage);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await page.route('**/three.module.js', r => r.fulfill({ body: fs.readFileSync(threePath), contentType: 'text/javascript' }));
  await page.route('**/peerjs*', r => r.fulfill({ body: '', contentType: 'text/javascript' }));
  await page.goto(url + '/' + search);
  await page.waitForFunction(() => window.__test && window.__test.stats, null, { timeout: 90000 });
  return { page, errors, close: async () => { await browser.close(); srv.close(); } };
}

export async function unlock(page) {          // skip the password screen without touching its hash
  await page.evaluate(() => document.getElementById('lockscreen').classList.add('hidden'));
}
