// Draws the site plan in src/config/CampusMap.js as a top-down diagram (same orientation as the satellite)   node tests/map-plan.mjs [out.png]
import { createRequire } from 'module'; import path from 'path'; import { pathToFileURL } from 'url';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const out = process.argv[2] || 'docs/screenshots/map/site-plan.png';
const M = await import(pathToFileURL(path.resolve('src/config/CampusMap.js')).href);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium' });
const p = await b.newPage({ viewport: { width: M.SAT.width, height: M.SAT.height } });
await p.setContent('<body style="margin:0;background:#c9b88a"><canvas id=c width=1240 height=874></canvas></body>');
await p.evaluate(M0 => {
  const { ROADS, BUILDINGS, LOTS, WATER, LAWNS, DISTRICTS } = M0, g = document.getElementById('c').getContext('2d');
  const rad = d => d * Math.PI / 180, rect = (b, fill, stroke) => { g.save(); g.translate(b.u, b.v); g.rotate(rad(b.angle || 0)); g.fillStyle = fill; g.fillRect(-b.w / 2, -b.d / 2, b.w, b.d); g.strokeStyle = stroke || '#333'; g.lineWidth = 2; g.strokeRect(-b.w / 2, -b.d / 2, b.w, b.d); g.restore(); };
  g.fillStyle = '#c9b88a'; g.fillRect(0, 0, 1240, 874);
  g.fillStyle = '#7fae5a'; g.fillRect(0, 440, 1240, 440);                                    // campus side: green
  for (const l of LOTS) rect(l, l.kind === 'dirt' ? '#d8c590' : '#8a8f98', '#555');
  for (const w of WATER) { if (w.pts) { g.strokeStyle = '#2d5f7a'; g.lineWidth = w.w; g.beginPath(); w.pts.forEach(([u, v], i) => i ? g.lineTo(u, v) : g.moveTo(u, v)); g.stroke(); } else { g.fillStyle = '#2d5f7a'; g.beginPath(); g.arc(w.u, w.v, w.r, 0, 7); g.fill(); } }
  for (const r of ROADS) { g.strokeStyle = r.kind === 'highway' ? '#444' : '#555'; g.lineWidth = r.w; g.lineJoin = 'round'; g.beginPath(); r.pts.forEach(([u, v], i) => i ? g.lineTo(u, v) : g.moveTo(u, v)); g.stroke(); g.strokeStyle = '#eee'; g.lineWidth = 1.5; g.setLineDash([8, 8]); g.stroke(); g.setLineDash([]); }
  for (const l of LAWNS) { g.fillStyle = '#9ad06a'; g.beginPath(); g.arc(l.u, l.v, l.r, 0, 7); g.fill(); }
  for (const b of BUILDINGS) {
    const col = b.roof === 'solar' ? '#35508a' : b.state === 'construction' ? '#b09060' : '#f1f3f5';
    if (b.kind === 'rect') rect(b, col);
    else if (b.kind === 'ring') { g.fillStyle = '#e9ecef'; g.strokeStyle = '#333'; g.lineWidth = 2; g.beginPath(); g.arc(b.u, b.v, b.rOut, rad(b.a0), rad(b.a1)); g.arc(b.u, b.v, b.rIn, rad(b.a1), rad(b.a0), true); g.closePath(); g.fill(); g.stroke(); }
    else if (b.kind === 'arc') { g.strokeStyle = '#dfe6dc'; g.lineWidth = b.w; g.beginPath(); g.arc(b.u, b.v, b.r, rad(b.a0), rad(b.a1)); g.stroke(); }
    else if (b.kind === 'poly') { g.fillStyle = col; g.strokeStyle = '#333'; g.beginPath(); for (let i = 0; i < b.sides; i++) { const a = i / b.sides * 6.2832; g.lineTo(b.u + Math.cos(a) * b.r, b.v + Math.sin(a) * b.r); } g.closePath(); g.fill(); g.stroke(); }
  }
  g.fillStyle = '#000'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center';
  for (const d of DISTRICTS) g.fillText(d.name.en, d.u, d.v);
  g.font = '16px sans-serif'; g.fillStyle = '#123'; for (const b of BUILDINGS) g.fillText(b.id, b.u, b.v + (b.kind === 'arc' ? -b.r : 0) + 6);
  g.fillText('N ↑', 1190, 40);
}, { SAT: M.SAT, ROADS: M.ROADS, BUILDINGS: M.BUILDINGS, LOTS: M.LOTS, WATER: M.WATER, LAWNS: M.LAWNS, DISTRICTS: M.DISTRICTS });
await p.screenshot({ path: out }); await b.close(); console.log('wrote', out);
