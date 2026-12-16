// Writes docs/MAP_COORDINATES.md from src/config/CampusMap.js   node tests/map-table.mjs
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const M = await import(pathToFileURL(path.resolve('src/config/CampusMap.js')).href);
const f = n => n.toFixed(0), c = (u, v) => { const w = M.toWorld(u, v); return `(${f(w.x)}, ${f(w.z)})`; };
let s = `# Real campus map: coordinates\n\nGenerated from \`src/config/CampusMap.js\` (\`node tests/map-table.mjs\`). Source: Google Maps satellite image, north up, 1240 × 874 px.\n\n` +
`**Scale (an estimate, the image has no scale bar):** 1 px ≈ 0.47 m (parked cars ≈ 4.5 m long = ~10 px). 1 voxel = 2 m → ${M.CELLS_PER_PX} cells per px.\n` +
`**Origin:** the centre of the Campus 2.0 round building = world (0, 0). x grows east, z grows south (north is −z).\n` +
`**Orientation:** the whole campus grid is rotated about −12° (its north edge rises to the east); buildings carry that angle.\n\n` +
`World extent needed: x ${f(M.toWorld(0, 0).x)} … ${f(M.toWorld(1240, 0).x)}, z ${f(M.toWorld(0, 0).z)} … ${f(M.toWorld(0, 874).z)} (the game world is currently x −108 … 215, z −216 … 64).\n\n`;
s += `## Buildings\n\n| id | name | centre cell (x, z) | footprint (cells) | angle | storeys |\n|---|---|---|---|---|---|\n`;
for (const b of M.BUILDINGS) {
  const fp = b.kind === 'rect' ? `${f(M.toCells(b.w))} × ${f(M.toCells(b.d))}` : b.kind === 'ring' ? `r ${f(M.toCells(b.rIn))}–${f(M.toCells(b.rOut))}` : b.kind === 'arc' ? `r ${f(M.toCells(b.r))}, width ${f(M.toCells(b.w))}` : `r ${f(M.toCells(b.r))}, ${b.sides}-gon`;
  s += `| ${b.id} | ${b.name} | ${c(b.u, b.v)} | ${fp} | ${b.angle ?? '–'} | ${b.storeys} |\n`;
}
s += `\n## Lots\n\n| id | name | centre cell | size (cells) | angle |\n|---|---|---|---|---|\n`;
for (const l of M.LOTS) s += `| ${l.id} | ${l.name} | ${c(l.u, l.v)} | ${f(M.toCells(l.w))} × ${f(M.toCells(l.d))} | ${l.angle} |\n`;
s += `\n## Roads (centre line, width in cells ≈ ×2 m)\n\n| id | width | points (cell x, z) |\n|---|---|---|\n`;
for (const r of M.ROADS) s += `| ${r.id} | ${f(M.toCells(r.w))} | ${r.pts.map(([u, v]) => c(u, v)).join(' → ')} |\n`;
s += `\n![site plan](screenshots/map/site-plan.png)\n`;
fs.writeFileSync('docs/MAP_COORDINATES.md', s); console.log('ok');
