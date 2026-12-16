# Real campus map: coordinates

Generated from `src/config/CampusMap.js` (`node tests/map-table.mjs`). Source: Google Maps satellite image, north up, 1240 × 874 px.

**Scale (an estimate, the image has no scale bar):** 1 px ≈ 0.47 m (parked cars ≈ 4.5 m long = ~10 px). 1 voxel = 2 m → 0.235 cells per px.
**Origin:** the centre of the Campus 2.0 round building = world (0, 0). x grows east, z grows south (north is −z).
**Orientation:** the whole campus grid is rotated about −12° (its north edge rises to the east); buildings carry that angle.

World extent needed: x -156 … 135, z -146 … 60 (the game world is currently x −108 … 215, z −216 … 64).

## Buildings

| id | name | centre cell (x, z) | footprint (cells) | angle | storeys |
|---|---|---|---|---|---|
| c2_round | Campus 2.0 round building (fan wings S/E) | (0, 0) | r 14–24 | – | 4 |
| c2_north_wing | North solar wing | (-21, -25) | 80 × 20 | -12 | 4 |
| c2_solar_block | North-east solar block | (12, -53) | 24 × 21 | -12 | 3 |
| c2_west_wing | West solar wing | (-28, 8) | 19 × 34 | 20 | 4 |
| c2_small_n | Small north block | (-29, -48) | 26 × 14 | -12 | 2 |
| c2_connector | Grey connecting canopy to Indium | (51, -45) | 56 × 8 | -12 | 2 |
| c2_white_ne | White block (north-east) | (83, -71) | 11 × 21 | -12 | 3 |
| in_round | Indium round building | (80, -15) | r 6–13 | – | 4 |
| in_terrace | Indium terraced curved wing (S/W) | (80, -19) | r 39, width 10 | – | 4 |
| in_solar_wing | Indium north solar wing | (89, -43) | 28 × 21 | -12 | 4 |
| vie_a | ViE Technologies warehouse A | (-121, -108) | 21 × 13 | 0 | 2 |
| vie_b | ViE Technologies warehouse B | (-115, -95) | 14 × 11 | 0 | 2 |
| site_shed | Site warehouse | (7, -101) | 14 × 15 | 0 | 2 |
| site_build | Building under construction (north-east) | (45, -100) | r 18, 8-gon | – | 3 |

## Lots

| id | name | centre cell | size (cells) | angle |
|---|---|---|---|---|
| park_w | West car park (~600 bays) | (-96, 11) | 56 × 89 | 8 |
| park_n | North car park | (51, -69) | 40 × 16 | -12 |
| park_s | South strip parking | (55, 30) | 99 × 9 | -10 |
| site_land | Vacant land / Campus 3.0 site | (-34, -92) | 212 × 94 | 0 |

## Roads (centre line, width in cells ≈ ×2 m)

| id | width | points (cell x, z) |
|---|---|---|
| ring_n | 6 | (-135, -31) → (-66, -48) → (27, -71) → (99, -86) |
| ring_e | 6 | (99, -86) → (102, -68) → (114, -24) → (121, 16) |
| ring_s | 6 | (121, 16) → (15, 36) → (-46, 46) |
| ring_w | 5 | (-66, -48) → (-67, -24) → (-61, 19) → (-48, 44) |
| outer_w | 5 | (-135, -31) → (-133, 5) → (-125, 38) → (-114, 59) |
| e28 | 14 | (110, -146) → (118, -75) → (129, -5) → (135, 24) |

![site plan](screenshots/map/site-plan.png)
