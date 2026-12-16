/**
 * Real-campus site plan, read from the Google Maps satellite image of ViTrox College (north up).
 * Source coordinates are image pixels (1240 x 874). The map is geometry only: no game logic. The voxel generator and the minimap read it.
 *
 *   world x = (u - ORIGIN.u) * CELLS_PER_PX          (east  +)
 *   world z = (v - ORIGIN.v) * CELLS_PER_PX          (south +, so north is -z as everywhere else in the game)
 *
 * Scale: the satellite image has no scale bar. Parked cars are ~4.5 m and ~10 px long, so 1 px ≈ 0.47 m; one voxel = 2 m
 * gives CELLS_PER_PX = 0.235. ORIGIN is the centre of the Campus 2.0 round building, which is also the world origin of the game.
 * Angles are degrees, clockwise on screen (north-up image); the campus grid is rotated about -12 degrees (north edge rises to the east).
 */
export const SAT = { width: 1240, height: 874 };
export const ORIGIN = { u: 665, v: 620 };
export const CELLS_PER_PX = 0.235;
export const METERS_PER_CELL = 2;

export const toWorld = (u, v) => ({ x: (u - ORIGIN.u) * CELLS_PER_PX, z: (v - ORIGIN.v) * CELLS_PER_PX });
export const toCells = px => px * CELLS_PER_PX;
export const toPixel = (x, z) => ({ u: x / CELLS_PER_PX + ORIGIN.u, v: z / CELLS_PER_PX + ORIGIN.v });

/** Roads: centre-line polyline in image pixels, width in pixels (1 px ≈ 0.47 m). `lanes` is only a hint for markings. */
export const ROADS = [
  { id: 'ring_n',   pts: [[90, 490], [385, 415], [780, 318], [1085, 252]], w: 24 },
  { id: 'ring_e',   pts: [[1085, 252], [1100, 330], [1150, 520], [1182, 690]], w: 24 },
  { id: 'ring_s',   pts: [[1182, 690], [730, 772], [470, 815]], w: 24 },
  { id: 'ring_w',   pts: [[385, 415], [380, 520], [405, 700], [460, 808]], w: 20 },
  { id: 'outer_w',  pts: [[90, 490], [100, 640], [135, 780], [180, 870]], w: 20 },
  { id: 'e28',      pts: [[1135, 0], [1165, 300], [1215, 600], [1240, 720]], w: 60, kind: 'highway' },
];

/** Buildings and lots. centre (u,v) px, size (w = along its own x axis, d = along its own y axis) px, angle deg, storeys. */
export const BUILDINGS = [
  // ── Campus 2.0 (ViTrox College) ──
  { id: 'c2_round',      kind: 'ring',   u: 665,  v: 620, rIn: 58, rOut: 100, a0: 15, a1: 205, storeys: 4, name: 'Campus 2.0 round building (fan wings S/E)' },
  { id: 'c2_north_wing', kind: 'rect',   u: 575,  v: 515, w: 340, d: 85,  angle: -12, storeys: 4, roof: 'solar', name: 'North solar wing' },
  { id: 'c2_solar_block',kind: 'rect',   u: 715,  v: 395, w: 100, d: 90,  angle: -12, storeys: 3, roof: 'solar', name: 'North-east solar block' },
  { id: 'c2_west_wing',  kind: 'rect',   u: 545,  v: 655, w: 80,  d: 145, angle: 20,  storeys: 4, roof: 'solar', name: 'West solar wing' },
  { id: 'c2_small_n',    kind: 'rect',   u: 540,  v: 415, w: 110, d: 60,  angle: -12, storeys: 2, roof: 'flat',  name: 'Small north block' },
  { id: 'c2_connector',  kind: 'rect',   u: 880,  v: 430, w: 240, d: 35,  angle: -12, storeys: 2, roof: 'canopy',name: 'Grey connecting canopy to Indium' },
  { id: 'c2_white_ne',   kind: 'rect',   u: 1020, v: 320, w: 45,  d: 90,  angle: -12, storeys: 3, roof: 'flat',  name: 'White block (north-east)' },
  // ── Indium Corporation (BPO), east of Campus 2.0 ──
  { id: 'in_round',      kind: 'ring',   u: 1005, v: 555, rIn: 25, rOut: 55, a0: 0, a1: 360, storeys: 4, name: 'Indium round building' },
  { id: 'in_terrace',    kind: 'arc',    u: 1005, v: 540, r: 165, w: 42, a0: 70, a1: 175, storeys: 4, terraces: true, name: 'Indium terraced curved wing (S/W)' },
  { id: 'in_solar_wing', kind: 'rect',   u: 1045, v: 435, w: 120, d: 90,  angle: -12, storeys: 4, roof: 'solar', name: 'Indium north solar wing' },
  // ── north of the ring road: ViE Technologies and the construction site ──
  { id: 'vie_a',         kind: 'rect',   u: 150,  v: 160, w: 90,  d: 55,  angle: 0,   storeys: 2, roof: 'flat',  name: 'ViE Technologies warehouse A' },
  { id: 'vie_b',         kind: 'rect',   u: 175,  v: 215, w: 60,  d: 45,  angle: 0,   storeys: 2, roof: 'flat',  name: 'ViE Technologies warehouse B' },
  { id: 'site_shed',     kind: 'rect',   u: 695,  v: 190, w: 60,  d: 65,  angle: 0,   storeys: 2, roof: 'flat',  name: 'Site warehouse' },
  { id: 'site_build',    kind: 'poly',   u: 855,  v: 195, r: 75, sides: 8, storeys: 3, state: 'construction', name: 'Building under construction (north-east)' },
];

export const LOTS = [
  { id: 'park_w',    kind: 'parking', u: 255,  v: 665, w: 240, d: 380, angle: 8,   name: 'West car park (~600 bays)' },
  { id: 'park_n',    kind: 'parking', u: 880,  v: 325, w: 170, d: 70,  angle: -12, name: 'North car park' },
  { id: 'park_s',    kind: 'parking', u: 900,  v: 748, w: 420, d: 40,  angle: -10, name: 'South strip parking' },
  { id: 'site_land', kind: 'dirt',    u: 520,  v: 230, w: 900, d: 400, angle: 0,   name: 'Vacant land / Campus 3.0 site' },
];

/** Water and green features. */
export const WATER = [
  { id: 'canal_ne', pts: [[850, 70], [990, 120], [1060, 190]], w: 22, name: 'Drainage canal' },
  { id: 'lake_nw',  kind: 'blob', u: 40, v: 40, r: 90, name: 'Pond (north-west corner)' },
];
export const LAWNS = [
  { id: 'round_lawn', kind: 'disc', u: 665, v: 620, r: 52, name: 'Campus 2.0 inner lawn' },
  { id: 'in_lawn',    kind: 'disc', u: 1005, v: 555, r: 22, name: 'Indium inner lawn' },
];

export const DISTRICTS = [
  { id: 'campus2',  name: { zh: 'Campus 2.0', en: 'Campus 2.0', ms: 'Kampus 2.0' },           u: 600, v: 600 },
  { id: 'indium',   name: { zh: 'Indium 大楼', en: 'Indium Corporation', ms: 'Indium Corporation' }, u: 1005, v: 600 },
  { id: 'campus3',  name: { zh: 'Campus 3.0 工地', en: 'Campus 3.0 site', ms: 'Tapak Kampus 3.0' },   u: 520, v: 230 },
  { id: 'carpark',  name: { zh: '西侧停车场', en: 'West car park', ms: 'Tempat letak kereta barat' }, u: 255, v: 665 },
];
