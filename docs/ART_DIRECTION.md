# VitroxCraft 2 — Art Direction

One identity, several moods. **Premium Voxel RPG** is the brand; the other styles are *moods* applied to it, never separate art styles
mixed at random. Everything below is implemented by `src/visual/ThemeManager.js` + `src/config/ThemeConfig.js` and is switchable in the
Backpack → **Style** tab (key `I`).

## 1. Styles and where they apply (Adaptive mode, the default)

| Zone | Style | How it is done |
|---|---|---|
| Main campus, roads, general outdoors | Premium Voxel RPG | Procedural 16 px atlas + detail layer, baked AO, animated leaves/water, drifting clouds |
| Buildings (atrium, canteen, gallery…) | Stylized Realism | Cooler tint, +12 % contrast, −4 % saturation |
| Gardens, fish-pond, Sakura | Fantasy Adventure | Violet-warm tint, +30 % saturation, floating fairy-light particles (GPU, 360 points) |
| Computing labs | Cyberpunk Sci-Fi | Cyan-blue grade, hologram panels and neon rings above the five terminals, bluer sky |
| NPCs and players | Cartoon 3D | Heads 1.15× (1.3× in the Cartoon theme), expressive pixel faces, accessories |
| Minimap / quest UI | Modern RPG | `--vx-*` tokens, glass panels, cyan accent bars, gold rewards |

Not implemented: a dedicated *Isometric Diorama* map. The isometric game view (`?view=iso`) exists, but the minimap itself stays the 2-D one.

Blending is continuous (`1 − e^(−2.2·dt)` per simulated second), so walking into a lab fades the mood in over about a second instead of cutting.

Manual themes: Premium Voxel, **Modern Low Poly** (each atlas tile flattened to its average colour, 20 % of the original texture kept), **Cartoon 3D**
(luminance-banded in 5 steps, saturation 1.38), **Cyberpunk**, **Fantasy**. Adaptive uses the zone styles above.

## 2. Colour palette

| Token | Hex | Use |
|---|---|---|
| ViTrox blue | `#0074ba` | Brand, shirts, cap, primary buttons |
| Navy | `#0b2a4a` | Panel headers, night UI |
| Cyan highlight | `#22d3ee` | Active states, holograms, neon |
| Natural green | `#3fae5a` | Grass, success |
| Gold | `#ffc83d` | Rewards, crown, signage trim |
| Cloud white / light grey | `#ffffff` / `#e7eef6` | Buildings, panels |

## 3. Materials
Unlit `MeshBasicMaterial` with vertex-colour AO and one patched fragment stage (`onBeforeCompile`) for the theme grade, so a theme costs
**zero extra draw calls and zero extra geometry**. Characters share box geometry and colour materials (`AvatarFactory`).

## 4. Lighting direction
No real-time lights (mobile-first). Mood comes from the day/night cycle (sky, fog, lamps, night overlay) plus the theme's sky tint
(`tintSky`). Blob shadows under characters.

## 5. Environment · Character · Building · UI
- **Environment:** tile-culled grass and flowers, four tree shapes, animated water shimmer, clouds, stars at night.
- **Characters:** pixel-face voxel people, idle / walk / wave / talk poses, 5 accessories, wardrobe unlocked with quest coins.
- **Buildings:** white slab blocks, blue trim, solar roofs, gallery-label signage and floating location signs.
- **UI:** blue/white glass panels, cyan accent, gold for rewards; see `src/ui/ui.css`.

## 6. Consistency rules
1. Premium Voxel is the base; moods only shift colour, never geometry proportions (except character heads).
2. One shader grade for all world materials; no per-building materials.
3. New (Campus 3.0) buildings inherit the zone style from their `LOCATIONS` tags (`tech`, `green`, `building`) — no code change needed.
4. All effects must stay GPU-driven or O(1) per frame.

## 7. Visual references
Screenshots of the same three spots in all six themes: `docs/screenshots/styles/compare-campus.png`, `compare-lab.png`,
`compare-garden.png`; `original-campus.png` is the first version of the game for comparison. Regenerate with
`node tests/styles.mjs && node tests/styles-sheet.mjs`.
