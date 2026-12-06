
# animated-shorts-kit (Version Six, kit v3) vs our engine

Date: 2026-12-06. Kit root: `/projects/sandbox/work/refs2/d1/kit/animated-shorts-kit` (code in `code/`).
Ours: `/projects/sandbox/roblx/engine` (not modified), reference film `.../examples/night-lamps-v3/output/night-lamps-v3.mp4` (107.5 s, 720x1280).

## 0. What I ran, and what failed

- `npm install` in `code/`: OK, 350 packages in 12 s. Network was available. Remotion 4.0.545, three 0.187, @react-three/fiber 8.
- Gates (`VIDEO=… npx tsx --tsconfig … src/engine/check/gates.ts`) on 02_roblox_midnight and 04_roblox_day_house: both "GATES: PASS hard=0 warnings=0".
  This pass means nothing for Roblox videos. `ENGINE.md` says the Roblox characters live in `set.tsx`, not in `stage.people[]`, so the logic/framing gates "do NOT see these characters yet (TODO)".
- `remotion still` works (single frame about 35 s at 540x960 with `--gl=swangle`, 8 cores).
- `remotion render` (mp4) does NOT work on this box. Remotion prints "Rendering videos requires glibc 2.35 or higher… your system has glibc 2.34", and the render sat at `Rendered 0/990`.
  Even without that, the post chain (AO, bloom, ink, lens DOF, MSAA x4) on software GL costs about 35 s per frame, so 990 frames would be roughly 10 CPU-hours.
- What I did instead: 40 stills of 02_roblox_midnight (every 0.5 s for 0-10 s, every 1.15 s for 10-33 s) and 12 stills of 04_roblox_day_house. Remotion CLI, `stills`/loop scripts are in `/projects/sandbox/work/refs2/loop_stills.sh`.
- Not measured: motion smoothness of the kit render (no video, only stills). I judge it from code only.
- Sheets (view these): `/projects/sandbox/work/refs2/out_kit/`
  - `kit02_a_0-10s.png`, `kit02_b_10-33s.png`, `kit04_day_house.png`, `mouth_strip.png` (kit)
  - `ours_a_0-10s.png`, `ours_b_whole.png` (ours, 0-10 s every 0.5 s; whole film every 5.4 s)

## 1. What the kit does

Claude-skill pack (SKILL.md + MASTER_PROMPT.md) that drives a human through: style choice, story, plan, voice, first 10 s, v1, up to v6. Engine is Remotion + @react-three/fiber, one engine, one folder per story.

- **Story formula** (`references/roblox/R1_STORY.md`). Measured from 61 shorts (45 hits). Skeleton: "In this town…" rule by 3-5 s, price by 10 s, 3-5 world examples, "only one rule", "Me?" weak hero, planted line from Mom/Grandpa, "Then one day", crisis where others fail, twist the hero wins BECAUSE of weakness, short callback last line.
  - Four hit/flop separators: rule in one sentence (<=12 words); kid-sized fear; weak hero wins by the weakness; SHOW the twist as one image.
  - "Shock test": the user must be moved by the story before anything is built. Story first, kit second. Premises are offered 3-5 at a time, one line each (rule, price, hero, twist).
  - 60 s minimum, 1:45-2:40 for hits; 2.3-2.8 words/s overall (music-only beats for spectacle).
- **Shot/take planning** (`R2_DIRECTING.md`, `03_CAMERA_GRAMMAR.md`, `engine/camera/takes_api.ts`, `camera.ts`).
  - A take = `K(time, ['pos:x,y,z,r'], size, azimuth, elevation, fov, {push, move, lead, dur})`, with a mandatory `why:` string per shot.
  - The camera position is solved every frame from subject key points (head/chin/cheeks/hands/feet), shot size table (ECU..EWS: head width and headroom fixed) and 9:16 aspect. Moves animate the framing parameters, so the subject can't drift out.
  - One shot per sentence. Key words get `push: 1.08-1.15`. Multi-key takes travel (`dolly|arc|pan|whip`). `settle`, `kicks`, `whips`, `flashes` exist.
  - In the Roblox example almost every take is a single key with push 1.04-1.15 (one real dolly in 21 shots, the `run`).
- **Camera grammar** (measured on Ricks Clips, carried over): avg shot 3.4-5 s; camera moving 77 % of time; push-in 53 %, pull-back 22 %; move length about 1.3 s; velocity peak at 40 % of the move; ~1 hard cut per video; edits are 3-6 frame dissolves at place/time changes. Roblox numbers per channel (Noobified 1.8-2.1 s/shot, R6Rants 1.1-1.6 s, SensBlox 3.5-4.7 s, 75-90 % moving).
- **Characters + expressions** (`engine/chars/roblox.tsx`, 1105 lines).
  - 10 cast members, 12 expressions (neutral smile scared angry sad laugh grin wow worried trance sleep blank), each drawn as a 512 px canvas decal.
  - Detail: eyelashes, blush, tapered brows with per-expression tilt, scared teeth, grin teeth, spiral eyes (`trance`), closed-lid blink variant, faceless `blank`.
  - Body: sculpted lofted hair shells with tufts, fabric weave textures (knit, denim, rib, cotton), elbows and knees, hats/glasses.
  - Motion: `poseRoblox` = planted-foot gait (heel roll, toe pivot, `walk = distance / stepLen`), run, sleepwalk, sit, wave, look/nod/tilt, breathing + weight shift idle, scheduled blinks.
  - `solveHands`: two-bone IK hands with palm/finger/elbow-pole targets. `coverEars(other, me)` puts one character's hands on another's ears. `robloxPoint()` returns hand/ear/head world points so props attach to them.
- **Lip sync** (`tools/mouth.py` -> `mouth.ts`): RMS loudness per 30 fps frame -> 0..1 (20th..98th percentile, 3-tap smooth). `talkAt(t, [[start,end]...])` in set.tsx gates it to each character's own words and adds a sine flutter. `roblox.tsx` then picks one of 3 face textures (closed / half / open, thresholds 0.3 and 0.68). Eyes and brows keep the emotion.
  There are no visemes. The mouth is a small oval (see `mouth_strip.png`: worried frown vs a tiny "o").
- **Voice** (`R6_VOICE_SOUND.md`, `tools/voice_roblox.sh`): any narrator -> `asetrate` x1.36 + `atempo` for x1.25 total, loudnorm -16. Whisper word times -> `timeline.py` (script with `[shot]` markers, difflib alignment, captions 1-3 words broken at punctuation/pauses > 0.25 s). A quiet bed 10-15 dB under the voice, no bells/ticks/music boxes, master -14 LUFS.
- **Light** (`R4_LIGHT.md`, `look/look.ts`, `render/Video.tsx`).
  - Named time-of-day looks switched per story second (`TOD = [[0,'rbxnight'],[6.15,'rbxkitchen'],…]`): rbxsoft/day (white sun, strong blue sky fill, pale grey shadows), rbxnight (cool moon key, deep blue fill, stars, glowing windows, lamps), rbxkitchen, rbxdayin, rbxhouse.
  - Per look: sun/sky/ground/rim/bounce lights, fog, background colour, character tint, grade curve (7-point tone curve, saturation, split tint, vignette), vibrance, bloom threshold/intensity, noise, DOF strength.
  - Post chain: AO > bloom > ink (off for Roblox) > lens DOF (focus = camera subject distance) > tone map > colour > grade > film grain.
  - Face rule: a point light at 45° off the camera axis, +0.55 m above the subject, following the take's `pos:` point (`FaceKey` in 02 `set.tsx`), plus a back/rim light.
  - Lamp model: `pointLight` intensity 26, distance 16, decay 1.6, colour #ffcf88 at each lamp head, plus a glow sprite and a per-character contact-shadow disc.
  - Documented lessons: "morning and night at once" in day rooms came from SSAO navy corners (AO 0.3 for day rooms); "milky ceilings" came from lighting the house twice (own lamps + global).
- **Set building** (`kits/suburb/*`, `R5_TOWN.md`, `R7_BUILD_YOUR_WORLD.md`).
  - 400 m street, 54 houses (brick/siding, gables, shutters, porches, mailboxes, hydrants, picket fences, power poles with wires, water tower, church, parked cars, trees).
  - 2 shop fronts, a full house (kid's bedroom + kitchen/dining/living with hundreds of small props), small rooms, ice-cream truck with frozen kids inside, window views from a real street photo.
  - Procedural PBR via `matlib.ts` (colour + height + roughness canvases -> normal map): brick with burnt/pale/chipped bricks, asphalt with cracks, pavers, wood planks with grain/knots/varnish, wallpaper, tile.
  - Growth method: build simple, compare next to reference, one agent per problem (characters, light, materials, details, motion), judge agent scores /10 with top-10 fixes, keep every version.
- **QA / checks** (`06_CHECKS.md`, `engine/check/*`): hard gates LOGIC (person-person/car/building), FLOOR, CAMIN (camera in geometry), CAMFACE (<0.5 m from a head), CROP, OCCL (>=5 frames), FGBLOCK; soft EDGE OFFC SIZE HANDS FEET HEADROOM CAPT SIGN. Waivers need a written reason. No render while a hard gate fails.
  `tools/sheet.py` makes 5x4 sheets and `motion.txt` with CUT / POP / FREEZE notes. Weakness: gates are blind to the Roblox characters (see §0).

## 2. Side by side (viewer, sound off)

Kit: 02_roblox_midnight, 33 s, 540x960, my stills. Ours: night-lamps-v3, 107 s. Different stories, both night, both 9:16.

| Criterion | Better | Why |
|---|---|---|
| Environment richness | **Kit**, clearly | Street has depth: lamp rows, crossings, autumn trees, signs, picket fences, lit windows, a truck with a pink cone. Interiors (kitchen with tiles, plates, curtains; kid's room with quilt, rug, wallpaper stars, window view) read as lived-in. Ours: 1-2 simplified houses on black, empty roads, flat grey ground, long stretches of near-black; the bakery and park shots are the richest.
| Character expressiveness / acting | **Kit**, clearly | Volume hair, fabric, lashes, blush, angled brows; Mom goes worried -> furious on "cover your ears"; hands really on ears/cone via IK; spiral eyes on "heard it"/"humming"; blink on close-ups. Ours: boxy figures, faces dark or tiny; the pajama kid holds a T-pose for ~3 s (0-5 s, same frame under 3 captions). Ours has more expression names (24) and a far better parameter model, but I could not see them in the sheet.
| Camera | **Kit, slightly** | Every shot has a reason, sizes are consistent (CU/MS/WS), headroom is fixed, eye-level choices (Leo eye level for the faceless man, low camera for Mom), one dolly follows the run. Weakness: most takes are static + 4-15 % push, so it feels like a slideshow of nice frames. Ours has 56 shots in 107 s and follow/grow paths, but frames are often off-centre and dark, with long holds on doors/empty street.
| Lip sync / mouth | **Kit** (on evidence) | `mouth_strip.png` shows the mouth really switching between closed frown and open "o" on Mom's words; only the speaker moves. It is crude (3 states, tiny mouth, no vowel shapes). Ours: visemes from word timings (A/E/O/M) in `face.js`, which is better in design, but at the moments I sampled the faces are too dark or the narrator is off-screen, so I could not confirm it on screen.
| Lighting | **Kit**, clearly | Key + rim + warm lamp pools + bloom + DOF; faces stay lit at night (FaceKey), lamps glow, blue/orange contrast. Flaw: truck rear at 5.0-6.0 s blows out to white-blue haze. Ours: crushed blacks, muddy mid-tones, little separation of subject from background; only the lamp at 0-2 s looks good.
| Caption readability | **Ours** | Ours: big uppercase heavy outline, key words yellow, readable on any background. Kit: small lowercase white (74 px at 1080), thin look at 540 px, partly lost over the plate/table at 6.5-7.0 s; no key-word colour in the engine.
| Motion smoothness | **Not measured** | No kit video could be rendered (glibc 2.34). Code review only: kit has planted-foot gait, eased camera moves, smoothed subject tracking (+-0.2 s window). Ours: motion gate PASS in its own report.
| Glitches | **Kit** has fewer | Kit: blown-out truck rear (5-6 s); odd arm pose at 9.5 s and 28.9 s; extreme crop at 24.3 s; gate PASS is vacuous. Ours (from its own `critique/final.md`): frozen picture at 72.8 s, 1 black frame, duration 107.5 s outside its 40-75 s budget, T-pose hold at 3-5.5 s.

Overall: for a viewer with sound off the kit film looks like a finished Roblox short; ours looks like a prototype. The gap is lighting, materials and character polish, not camera logic or QA, where ours is ahead (critics c0-c3, telemetry, whole-or-gone framing, 24 expressions, visemes, per-word caption highlight).

## 3. What we lack (concrete)

1. Post chain: no bloom (thresholded), no SSAO/GTAO, no depth-of-field, no tone-map/grade curve, no film grain, no per-time-of-day look table. `player.html` has just one directional light + `PCFSoftShadowMap`.
2. Subject-following face key light (45° off camera, +0.55 m, warm) + rim light on every shot.
3. Lamp model: strong point light per lamp with decay 1.6 + additive glow sprite + emissive windows. Ours has pointLights in `world.js:102` but weak and not tied to a glow.
4. Contact-shadow discs under characters and a soft halo/rim sprite.
5. Procedural PBR materials (brick, asphalt with cracks, pavers, wood planks, wallpaper, fabric weave) with normal + roughness maps.
6. Character face detail: lashes, blush, wedge brows with tilt, scared/grin teeth, spiral eyes, closed-lid blink texture; sculpted hair shells; fabric textures; hats/glasses.
7. Idle life: breathing, weight shift, "turtle" shrug when covering ears.
8. IK hand targets with palm / fingers / elbow-pole vectors, and helper `coverEars(other, me)` and `robloxPoint(c, 'handR')` so props attach to hands (cone in fist).
9. Set pieces: ice-cream truck with doors/frozen kids/eyes headlights, kitchen, kid's room, window-view photos, bedroom `Notes` (floating music notes), street props (hydrants, mailboxes, signs, fences, power poles with wires).
10. Take system fields: `why:` per shot, `settle`, `kicks`, `whips`, `flashes`, `track/smooth` windows.
11. Gates from the kit that we may lack: CAMFACE (camera <0.5 m from head), FLOOR (feet sunk/floating), `waiver with reason`. (Ours has stronger C0-C3 critics.)
12. Story docs: measured hit/flop rules, shock test, picture-per-sentence plan, "show the twist as one image" rule. Our skill may already cover part of this.
13. Voice: `voice_roblox.sh` pitch x1.36 / speed x1.25 recipe. Check `tools/voice.mjs` for the same numbers.

What the kit lacks that we have: visemes (A/E/O/M), 24 expression blend params, geometry critics C0-C3 that do see Roblox-style characters, telemetry per frame (screen box, pixel visibility), whole-or-gone framing, bigger captions with key-word colour, full 107 s story pipeline.

## 4. Code worth porting (paths are in the kit `code/` folder; port as plain JS/three, no React/Remotion)

| Source | What to take |
|---|---|
| `src/engine/render/Video.tsx` L55-170 (`Lights`, `FX`, `Post`) | light rig recipe: ambient + hemi + sun with big shadow box + rim + bounce; contact discs, glow sprite textures (`glowTex`, `shaftTex`), post order |
| `src/engine/look/look.ts` L264-310 (`rbxsoft`, `rbxnight`, `rbxkitchen`, `rbxday*`) | numbers: sun/fill colours + intensities, fog near/far, grade tone-curve `ky`, sat, tints, vignette, bloom T/I, noise |
| `src/engine/look/ink.ts` (GradeEffect L552-618, LensBlur L446-534), `look/premium.ts` (AOPass L192-285, ColourEffect L286-296) | shader code for grade, DOF, AO, vibrance. Reimplement over three's `EffectComposer` / `postprocessing` npm package |
| `src/videos/02_roblox_midnight/set.tsx` L37-47 (`FaceKey`), L62-125 | face-key light formula; scene light placement per shot; FROZEN kids set dressing |
| `src/engine/chars/roblox.tsx` L102-203 `faceTex` | all face drawing (eyes/brows/mouth per expression, talking mouth levels, closed-lid). Merge into our `face.js` canvas drawing |
| `roblox.tsx` L247-275 `hairMesh`/`tuft`, L275-360 `SPECS`/`dressLimbs`, `weave()` L66-96 | hair, clothes, fabric textures |
| `roblox.tsx` L796-935 `poseRoblox`, L940-1013 `solveHands`/`coverEars`/`robloxPoint` | gait with planted feet, idle life, IK hands API |
| `src/engine/kits/suburb/matlib.ts` + `surfaces.ts` + `houseMats.ts` + `interiors.ts` | canvas PBR generators (brick, asphalt, pavers, wood, tile, wallpaper) |
| `kits/suburb/icecream.tsx`, `bedroom.tsx` (`Notes`, `Lying`, `Blanket`), `house.tsx`, `streetprops.tsx`, `roomprops.tsx`, `suburb.tsx` (houses/poles/trees) | set pieces. `house.tsx` (653 lines) and `suburb.tsx` (421) are the biggest |
| `src/engine/tools/voice_roblox.sh`, `timeline.py`, `mouth.py`, `sheet.py` | voice trick; word-aligned captions; loudness envelope (use it to scale our visemes' `mOpen`); CUT/POP/FREEZE detector |
| `src/engine/check/gates.ts` L41-50 | FLOOR + CAMFACE checks (tiny) |
| `references/roblox/R1_STORY.md`, `R4_LIGHT.md` | docs to merge into our `references/` |

## 5. Ranked port list (value for what a viewer sees / effort)

| # | Item | Effort | Why this rank |
|---|---|---|---|
| 1 | Subject-following face key + rim light per shot | S (0.5 day) | Fixes dark/unreadable faces, our weakest frames |
| 2 | Per-ToD look table + grade curve + vignette + grain (rbxnight/rbxday numbers) | S-M (1 day) | Biggest mood change, mostly numbers |
| 3 | Bloom with high threshold + lamp glow sprites + stronger lamp pointLights | S (0.5 day) | Lamps are our story hook (night-lamps) |
| 4 | Contact-shadow discs + halo under characters | S (0.25 day) | Grounds the blocky figures |
| 5 | Face detail merge into `face.js`: lashes, blush, tilted wedge brows, teeth, spiral eyes, blink texture | M (1-1.5 day) | Acting reads at small size |
| 6 | Amplitude envelope * viseme shape for mouth, per-speaker word ranges | S (0.5 day) | Best of both: visemes + loudness scale; bigger mouth |
| 7 | Procedural PBR material library (brick, asphalt+cracks, pavers, wood, fabric weave) | M-L (2-3 days) | Environment richness; start with asphalt/pavers/brick |
| 8 | SSAO/GTAO + DOF (focus = subject distance) | M (1-2 days) | Depth. Costly in software GL, so make it optional per render preset |
| 9 | IK hand targets (palm/fingers/elbow pole), `coverEars`, `robloxPoint` | M (1-2 days) | Hands landing on props sells acting |
| 10 | Street/house prop kit (picket fences, hydrants, mailboxes, power poles, trees, shop fronts) and window-view photo | L (3-5 days) | Fills the empty streets. Take the cheapest 10 props first |
| 11 | Idle life (breath, weight shift, blink schedule) + planted-foot gait check | S-M (0.5-1 day) | Kills T-pose holds |
| 12 | CAMFACE / FLOOR gates + sheet.py POP detector | S (0.25 day) | Cheap safety net |
| 13 | Story docs (R1 hit/flop rules, shock test), voice trick check | S (0.25 day) | Free value |

Cost warning: the kit's look costs about 35 s/frame at 540x960 on software GL (AO + DOF + MSAA 4). Our engine renders 0.5-1 fps at 720p. Port 1-4 and 6 first (cheap, big gain), keep 8 behind a flag.

## 6. Limits of this review

- Kit judged on 40 + 12 stills, not a rendered video. Motion smoothness and real lip-sync timing are unverified.
- Different stories: criteria like "environment richness" depend partly on what each story needs (kit shows the town; ours is mostly doors and lamps).
- Our film was judged from 20 + 20 sampled frames, not frame by frame.
