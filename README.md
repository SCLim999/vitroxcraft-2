# 🟩 VitroxCraft

**ViTrox Campus 2.0, rebuilt as a browser-based Minecraft-Education-style world.**

VitroxCraft is a standalone, single-file 3D voxel world — [play it live](https://sclim999.github.io/vitroxcraft/) —
that recreates [ViTrox Campus 2.0 by CYC Architect](https://www.cycarch.com/vitrox-campus-20)
(Batu Kawan, Penang): a central circular courtyard, radial layout, circular
landscape ramp, a ring building whose internal corridor is a full block wider
on every floor than the original design and free of the radial support columns
that used to stand in the middle of the walkway, doorless entrances on all four
sides (E/S/W/N), a mostly-paved (no planters) roof terrace — cleared of paving across a wide
band from the stair tower around to the northeast, dropping one level down
to the slab below there (only the southeast stretch facing the courtyard
keeps its original paving) — and the ring's inner glass curtain wall restored
to its original, fully continuous design (the gardener NPC Kumar was moved
off the wall's boundary onto open terrace so he's no longer boxed in). The
stair tower's own roof-level doorways (north and south) used to be only
3 blocks wide, narrower than the skybridge itself, making the tower feel
like a wall blocking the terrace walkway — both were widened to match the
skybridge's 5-block width, and a second door was cut straight through the
skybridge's own side wall partway along, opening directly onto the ring's
terrace so players don't have to walk all the way to the tower. Restoring the inner/outer curtain walls to their full original design had
left their parapet caps sitting a block proud of the terrace wherever the
paving was dropped (reading like scattered raised grey boxes) — the
parapet is now dropped to match everywhere, so the terrace is one flat,
uniform level all the way around. The terrace's ring corridor was later
widened by another full block on both the inner and outer sides, with
the entrance's 2nd-floor skybridge moved out to match. A thin,
single-block steel safety fence now runs both the inner and outer edges
of the terrace, placed by stepping through angles and bridging the
diagonal corners so it forms one unbroken loop, with gaps only at the
stair tower, the skybridge's side door, the VITROX atrium connection,
and around Kumar — the stair tower and VITROX atrium gaps were
originally several blocks wider than the actual doorway, since
tightened to match the real door width exactly, and the fence's outer
ring was originally only excluded from the width of those two doors,
so the rest of it cut straight through the skybridge corridor and the
VITROX building's interior, leaving stray fence segments floating
inside both — now excluded from each building's full footprint
instead, so the fence no longer clips through walls. The stair
tower's own exclusion zone had a similar one-block margin beyond its
actual footprint, leaving a visible sliver gap between the fence and
the tower wall; tightened to match the tower's exact bounds so the
fence now runs flush against it on both sides. The four-storey skybridge used to open a door
into the tower on its top floor too, but the tower doesn't reach that
high — there was nothing on the other side — so that floor now dead-ends
at the skybridge's own solid glass wall instead, connecting to the lab
building only — (with a wide door
straight across to the VITROX-lettered building's 3rd floor, a widened 2nd-floor
entrance skybridge, and a wide four-storey glass skybridge from the stair
tower to the lab building), and rectangular production/office blocks punching
through the circular form, plus the Campus 3.0 expansion and a ViTrox
Education building. It's built for teaching — architecture concepts,
company history, and now a full **C/C++ programming curriculum** — through
free exploration rather than a fixed lesson sequence.

No installation, no build step, no server: `index.html` is nearly the entire
project, rendered with [Three.js](https://threejs.org) (loaded from a CDN) and
generated entirely from code — every block, texture, and character is
procedural, with no external art assets except two music tracks
(`pixelrush.mp3` and `starlightstrut.mp3`, alongside `index.html`).

## Play

Open **[sclim999.github.io/vitroxcraft](https://sclim999.github.io/vitroxcraft/)**
in a desktop browser (needs internet once, to load Three.js; everything else works
offline after that). The page opens on a lock screen and won't reveal the start
menu until the correct password is entered (ask the maintainer for it) —
re-checked on every page load; only a SHA-256 hash of the password ships in the
source. Walk with `WASD`, fly with `F`, break/place blocks with the mouse, and
press `E` near anything interactive.

**3D isometric version:** open
[sclim999.github.io/vitroxcraft/?view=iso](https://sclim999.github.io/vitroxcraft/?view=iso)
(or use the "🧊 Try the 3D isometric version" link on the start menu) to play the same
campus from a classic isometric bird's-eye view: the camera follows your character at a 45°
angle, `Z` / `X` rotate the view by 90°, the mouse wheel zooms, and you point at a block
(white outline) to break it with left click or place one with right click. Floors above
you are cut away automatically when you walk indoors. On touch devices the same joystick
and buttons work, and dragging on the right side rotates the view.

## What's inside

- **10 golden info blocks** — walk up and press `E` to read short architecture
  lessons on the campus's design concepts (radial layout, solid vs. void, green
  roof, geometric juxtaposition, industry × campus culture, and the computer
  lab, and more).
- **Campus masterplan additions (north-east)** — four more enterable building groups modelled on the masterplan aerial render: a round drum building with a timber-louvre façade, a glass ground floor, a green roof ring around a central round skylight, and a glass canopy facing a small drop-off roundabout, a triangular building with a glass skylight, a C-shaped block wrapping a lawn courtyard (open to the east), and a cluster of three solar-roof slabs. Each has doors and a switchback stair all the way up to a walkable roof, and indoor lamps that light at night. They have no quests or dialogue yet.
- **21 NPCs** — a tutorial Game Master, guards, receptionists, engineers,
  gardeners, chefs, students, the three real ViTrox co-founders, an architect,
  lecturers, and a marketing officer — walk up and press `E` to talk. Dialogue
  is voiced with the browser's text-to-speech, using a voice that matches each
  character (male/female). The Game Master stands just outside the
  basketball court's south gate and explains the controls — WASD to move,
  mouse to look, Space to jump, `F` to fly, number keys/scroll wheel to pick
  a block, left-click to break, right-click to place, `E` to interact, `Q`
  for quests. **Talking to the Game Master isn't quite enough on its own** —
  every other NPC and golden info block stays locked (the on-screen prompt
  and the reminder toast both point you to the basketball court's south
  gate) until you also complete his hands-on practice: a yellow tile right
  next to him where you place a block, and a plank block you break.
  Do both and a "🎉 Practice complete" toast unlocks everything, so the
  exploration quest can't be finished before that either. Progress is saved
  to `localStorage`, so it only has to happen once.
- **DataMine IT quiz stations**: inside the VITROX-lettered building's
  4th-floor computer rooms, all 10 quiz computers are concentrated in the
  first room — the one Ts Dr Lim SC is stationed in — 5 per row, facing each
  other across the aisle he stands in. Each has a *different screen colour*
  and a *single* multiple-choice question on a different computing topic —
  Introduction to Computing, C++ Programming, Database, Information Technology,
  Data Science, Artificial Intelligence, Networking & Internet, Operating
  System, HTML, and Software Design. Questions are short and fun, aimed at
  primary/secondary-school level. Correct answers are scored live in the HUD
  (1 point per question, 10 points total), saved to `localStorage` — get all
  10 right and a congratulatory toast calls you out as a future computer
  scientist. The second
  computer room is mostly décor — two rows of plain computers, no quiz —
  except one desk with a distinct dark-red screen: walk up and press E to
  reset the DataMine score and progress (with a confirmation prompt first). A
  big blackboard mounted between the two rooms (visible from both sides) — the
  classroom dashboard — shows live progress per topic and total score, plus a
  live leaderboard of every connected player's score whenever a multiplayer
  room is active. Four Computing School lecturers staff the rooms and teach
  Software Engineering, Data Science, Mobile App Development (Flutter), and
  Artificial Intelligence. Ms Syira (Data Science) is a Malay Muslim woman,
  shown wearing a hijab and long dress. All four wander the aisles between
  the desks rather than standing still, and pause to face you once you walk
  up. Two of them offer a "▶ Watch teaching
  animation" button in their dialogue: Ms Syira shows a data packet
  bouncing between a client and a server, labeled Request/Response, for the
  Networking & Internet topic; Mr Eng YK (AI) shows a CPU box cycling
  round-robin through four processes (P1–P4), for the Operating System
  topic. Scattered through the ground-floor pilotis of the
  ViTrox Education college building — well apart from each other and from Dr
  Janaka Low (its Principal) — are 7 wooden mailbox-style kiosks — a post, a
  crate and a coloured icon plaque, Minecraft-signpost style — grouped by
  qualification type along the walkway: 4 diplomas first (💻 Computer Science,
  📈 Business Studies, ⚙️ Mechatronics Engineering, ⚡ Electrical and Electronic
  Engineering), then 3 bachelor's degrees (🎓 Mechatronics Engineering Hons
  with UCSI University, 🔌 Electronic Engineering Hons and 🤖 Computer Science
  (Intelligent Computing) Hons — both marked *Coming Soon* — with Universiti
  Sains Malaysia). On the walkway leading in from Campus 3.0, a **College Story trail** of 5 more kiosks tells ViTrox College's story in order — ViTrox Academy's start in 2020, the first diploma class and the "13 Pioneers" in 2023, learning by doing alongside real engineers, the USM and UCSI degree partnerships in 2026, and the planned ViTrox Institute of Technology. Marketing officer Cindy wanders that floor to point
  visitors to them. Just south of the building, across a stretch of lawn, is
  a small **sakura garden**: a cross-shaped stone path around a central
  lantern, four benches, and a ring of 8 pink cherry-blossom trees with
  fallen-petal tiles scattered underneath — now dressed up as a full
  **Japanese garden**: a red torii gate at the north entrance, stone lanterns that
  glow at night, an oval koi pond (red, gold and white koi under the water) crossed
  by a red arched bridge, a raked-gravel zen rock garden, a dark-roofed tea house
  with shoji screens, bamboo groves at the corners and red maples. Just south of the tea house, a
  path leads through a "♨ Onsen 温泉" gate into an open-air **onsen**: a fenced,
  stone-paved yard with a waist-deep hot spring pool of milky turquoise water (you
  can step in), ringed by mossy stones and small shrubs, with thick steam drifting
  up and a bamboo spout pouring into it from a mossy feature rock, a changing hut, and a row of wooden stools
  and buckets. Pure scenery,
  free to wander through. On the left side of the main entrance roundabout stand 5 stone
  pillars capped in ViTrox blue, each labelled with one of the company's
  I.A.C.T.G. core values — Integrity, Accountability, Courage, Trust &
  Respect, and Gratitude & Care — per the official core-values page. Walk
  up to one and press `E` to read (and hear, via text-to-speech) the
  official story behind that value, in the selected language.
- **Mini-game — Free Throw Challenge**: talk to Aina at the basketball court
  and click "🏀 Shoot some hoops!" in her dialogue to start a 5-shot
  free-throw challenge. A power meter oscillates left-right; click *Shoot!*
  (or press it again) when the indicator is in the gold "sweet spot" for a
  swish, the wider green zone for a rim-in, or outside both for an air ball.
  After 5 shots a tiered message reacts to the final score, and *Play Again*
  restarts the round on the same screen.
- **Mini-game — Defect Spotter Challenge**: talk to Priya, the vision
  algorithm engineer on the lab building's 3rd floor, and click "🔍 Try the
  Defect Spotter!" to start it. Chips scroll across a conveyor belt; the ones
  marked with a red X are defective and must be clicked before they scroll
  off-screen, while clicking a good chip counts as a false alarm. 12 chips
  pass through (5 of them defective); a tiered message reacts to how many
  defects were caught vs. false alarms, and *Inspect Again* restarts the
  round. Both mini-games advance their internal timers using real elapsed
  time between frames rather than an assumed fixed frame rate, so they run
  at the same speed regardless of the device's performance.
- **Day/night cycle, ambient sound, photo mode**: the sky and fog colour drift
  between day and night on a 5-minute loop, with a matching translucent overlay
  darkening the screen at night (a cheap colour animation, since the world has
  no dynamic lighting — every block's shading is baked into its vertex colours).
  A soft ambient drone (two detuned tones plus a slow volume swell) starts once
  you click "Start Exploring," respecting the same `M` mute toggle as the sound
  effects. Press `P` to enter **photo mode**, which hides every HUD element for
  a clean shot; press `Enter` to save the current view as a PNG download, and
  `P` again to exit (on mobile/tablet, tap the 📷 button instead — a 📸 capture
  and ✕ exit button appear in its place). The start-menu info page (shown
  before you click "Start Exploring") now mentions all three, with a new
  key-table row for `M`/`P`. Indoor ceiling lamps (20 of them, spread across the ring
  corridor, both computer rooms, the canteen, the lab building, the entrance
  hall/skybridge, and the ViTrox Gallery) switch on at night in a warm yellow
  glow and back off by day, in sync with the sky. The 14 outdoor lamp posts
  (the basketball court's 4 corner floodlights and the parking-lot streetlights)
  get the same treatment — the lamp head itself doesn't change, but a soft
  warm halo fades in around it at night and disappears by day.
- **Cheerful background music**: a looping track (`pixelrush.mp3`) plays
  softly once you click "Start Exploring." It's on by default via a checkbox
  in the start menu, independent from the `M` mute key — `M` silences
  everything (sound effects, ambience, and music together), while the
  checkbox lets you keep the ambience but turn off just the music. The
  choice is remembered between visits.
- **HUD minimap, compass and play timer**: a small top-down minimap (top-left)
  shows the central courtyard as a reference circle, gold/green dots for
  unvisited/visited info points, blue dots for NPCs, and a white arrow for
  the player's position and facing. A scrolling compass tape (top-center)
  shows N/E/S/W sliding past a fixed center pointer as you turn, so it's
  always obvious which way you're facing and where to walk next.
- **20-minute timed challenge**: the whole game is a race against a 20-minute
  countdown shown next to the explore/DataMine chips (paused while a menu or
  dialogue is open; turns red under a minute, with a pulsing red screen
  vignette, a pulsing timer, and a once-a-second tick that speeds up to a
  higher-pitched tick in the final 10 seconds). Finish both the exploration
  quest and the DataMine quiz (20/20 combined) before time runs out for an
  instant "Challenge Complete!" screen — otherwise the clock hits zero, play
  freezes, and you get "⏰ Time's Up! Practice makes perfect — give it another
  go!" Either way you're awarded a title based on your combined score and
  time taken — 🧠 Geek Player, ⭐ Skilled Player, 🙂 Casual Player, 📘 Advanced
  Player, 🌱 Novice Player, or 🔰 Beginner — with a "🔄 Try Again" button that
  resets progress and the timer for a fresh run (world edits are untouched;
  that's what the separate reset-world button is for). The result screen
  swaps the background track for a dedicated end-of-challenge piece
  (`starlightstrut.mp3`), on either ending, and switches back to the regular
  background music on "Try Again" — following the same music checkbox and
  `M` mute state as everything else.
- **Hidden easter egg**: a 22nd, unlisted NPC is tucked away off the beaten
  path, with no quest marker pointing to it — finding it and talking to it
  once triggers a one-time "hidden easter egg found" toast, remembered in
  `localStorage`. Where exactly it's hiding is left for players to discover.
- **Ad Mode (auto demo)**: a second start-menu button, next to "Enter Campus,"
  hands the camera to a virtual guide that flies itself around the campus for
  about 5-10 minutes with no input needed — visiting the three founders, an
  ViTrox core-value pillar, the Gallery, the computing lecturers, a DataMine
  station (opening the Intro-to-Computing question and picking the correct
  answer on its own), the ViTrox Education rebrand, the Principal, the
  marketing officer, and a Diploma in Computer Science kiosk — auto-narrated
  via the same text-to-speech engine used elsewhere. Meant for open days,
  booths, or a classroom projector: HUD chrome is hidden, a "🛑 Exit Demo"
  button (or E/Esc/Enter to skip ahead) returns to the menu any time, and
  whatever it "visits" doesn't touch the real player's saved explore/DataMine
  progress — that state is snapshotted before the demo and restored after.
  Which stops it visits, aside from a fixed intro/outro card, is reshuffled
  into a fresh random order every run. A "♾️ Loop playback" checkbox next to
  the Ad Mode button (remembered in `localStorage`) makes it reshuffle and
  restart automatically after the outro instead of returning to the menu —
  handy for an unattended booth screen; "🛑 Exit Demo" still stops it any time.
- **Trilingual**: the whole UI, every lesson, and all dialogue switch between
  中文 / English / Bahasa Melayu (top-right of the start menu; auto-detected on
  first load).
- **Multiplayer**: host a room from the start menu, share the 5-letter code,
  and classmates join over WebRTC ([PeerJS](https://peerjs.com)) — positions
  and block edits sync live, no server needed.
- **Free build mode**: 9 block types to build with; break a wall to see the
  floor/column structure underneath (the golden info blocks can't be broken).
  Edits are saved to `localStorage`, with a one-click world reset.
- **Touch controls**: fully playable on mobile/tablet with an on-screen joystick
  and action buttons.

## Campus 3.0 district (north expansion)

The world is one continuous map that now covers both campuses. Following the
satellite view, **Campus 2.0 stays exactly where it was** (south) and **Campus 3.0 is
built on the vacant plot to its north**, up to the E28 highway. The world grew
northwards only: `WORLD.minZ` went from −64 to −216 (−z is north). Every existing
building, NPC, info block and saved edit keeps its coordinates.

| Area | x | z |
|---|---|---|
| Campus 2.0 + east wing (unchanged) | −108 – 215 | −64 – 64 |
| Campus avenue, sidewalk and gateways | −100 – 212 | −76 – −66 |
| Campus 3.0 district (ring road included) | 30 – 212 | −200 – −76 |
| Lake park | about −80 – −5 | −170 – −110 |
| E28 highway (elevated) | full width | −214 – −205 |

What's in Campus 3.0, laid out after CYC Architect's masterplan rendering:

- **Curved R&D building**: a five-storey boomerang wrapping the north-west corner,
  with planted terraces stepping back floor by floor on the inner side, white floor
  bands, continuous glazing and a solar roof.
- **Central ring building**: a five-storey ring around an open-air courtyard (glass
  curtain wall, pool, trees), timber-coloured louvres outside, a green roof, and a
  fan-shaped glass canopy facing the drop-off roundabout.
- **Office A and Office B**, joined by a third-floor glass sky bridge.
- **Research hall**: sawtooth solar and north-light roof, a loading yard with
  roller shutters, and a three-storey office wing.
- A glass carport, parking, a concrete stair tower, a reflecting pool, a
  tree-lined promenade, street lights, and a ring road.

**Getting there:** a campus avenue runs along the old north edge of the map. It
meets the Campus 2.0 north-gate path (with a zebra crossing), the west car park and
the Campus 2.0 ↔ east-wing road, and three gateways lead into Campus 3.0. You can
also use the start menu's **Start at** buttons: Campus 2.0, Campus 3.0, or a
bird's-eye view of the whole campus. These are shortcuts inside the same world, not
separate maps.

**Navigation:** the minimap is now a real top-down map of both campuses. Press `N`
(🗺 on touch screens) for a full campus map with place names, info points, kiosks,
NPCs and your position. Floating name boards mark each campus and its main
buildings.

**Activities:** six info kiosks (zh/en/ms) explain the district and its buildings,
and reading all six completes the new **Campus 3.0 Explorer** quest. Two new NPCs
live here: Hafiz, the site guide at the west gateway, and Wei Ling, an R&D engineer
in the ring courtyard. Ad Mode's guided tour now includes Campus 3.0 stops.

**Rendering:** tree leaves sway in the wind, faces are shaded more strongly on the
sun side, fog and draw distance open up as you fly higher, and chunks beyond the fog
are skipped to keep draw calls down.
## VitroxCraft 2 — multi-style visuals

This repository continues [`vitroxcraft`](https://github.com/SCLim999/vitroxcraft) with a **visual theme system**: Premium Voxel (base), Modern Low Poly,
Cartoon 3D, Cyberpunk and Fantasy, plus an **Adaptive** mode (default) that changes mood by place — labs turn cyberpunk, gardens fantasy, buildings
realistic. Pick a style in the Backpack (`I`) → **Style**. Details: [`docs/ART_DIRECTION.md`](docs/ART_DIRECTION.md).

## Phase 1 upgrade (quests · Computing Academy · inventory)

- **Quests** (`J`/`Q`): main, side, daily, exploration, NPC and learning quests defined in `src/config/QuestConfig.js`; XP, coins, levels and achievements share one profile.
- **Computing Learning Academy**: five lab terminals in Computer Room 2 (Programming, Database, Networking, AI, Cybersecurity), 84 questions in English / Bahasa Malaysia / 中文.
- **Backpack** (`I`): choose hotbar blocks, change your look (coins unlock extra colours), see your stats.
- **Run it over http**: the game now loads ES modules from `src/`, so it works on GitHub Pages or `python3 -m http.server`, but not by double-clicking `index.html` (`file://`).
- Architecture, perf numbers and tests: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). Screenshots: `docs/screenshots/`.

## Full guide

[`MANUAL.md`](MANUAL.md) (Chinese) covers every system in detail — controls,
each info point's location, the full DataMine question list, multiplayer setup,
and classroom suggestions for teachers.

## Hosting your own copy

It's static files — clone the repo and open `index.html` directly (keep
`pixelrush.mp3` and `starlightstrut.mp3` alongside it for the music), or
host the folder anywhere static (GitHub Pages, Netlify, your own server).
No backend, API keys, or build tooling required.

## Credit

Architectural prototype: [ViTrox Campus 2.0 — CYC Architect](https://www.cycarch.com/vitrox-campus-20)
· Phase 1 ≈ 450,000 sq ft. This is an educational block-style interpretation
built for teaching purposes, not a to-scale model.
