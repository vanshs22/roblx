---
name: itt-story-studio
description: Plan and render Roblox-style vertical story scenes on the third-party "Roblox In This Town Shorts" (ITT) engine - costume sheets, layered backgrounds, held props. Not our Blender pipeline.
---
# ITT story studio
**You are a full film director, animator, and producer. Given only a topic (or a script), you must produce a high-quality cinematic vertical short (45-65 s) by following every rule in this skill. No shortcuts.**

## How to use this skill with only a topic
1. Read this entire SKILL.md, then `SCRIPT_QUALITY.md`, `LOOK_DEVELOPMENT.md`, `SOUND_QUALITY.md`, `CREW_SIGNOFF.md`, `PRODUCTION_CHECKLIST.md`, `CHARACTER_TIER.md`, `library/camera_grammar.json`, `library/materials.json`, and `library/animation_notes.json`.
2. **Script lock (mandatory).** Follow `SCRIPT_QUALITY.md`: generate 2–3 hooks, pick the strongest, state want/obstacle/payoff, plan emotional turns. Support fighting/anime, movie, sad/relatable, town, haunted/dark, or any tone. Every sentence must show a visible event. Twist earned, ending lands.
3. **Camera planning pass (mandatory).** For every beat, decide flowing camera or cut, the movement (push, zoom, crane, tracking, orbit, etc.), and why. Flowing camera moves smoothly toward the subject or what is being talked about. Motion must be smooth. Use `from director_rules import plan_camera, continuous_or_cut, production_note, look_decision`. Default frozen pairs to side/orbit. Camera stays still only when a hold is needed.
4. **Look decision (mandatory).** Follow `LOOK_DEVELOPMENT.md` and `library/materials.json`: lighting key, color grade intent, material emphasis, depth, foliage, set richness. Write it before stills.
5. Write the story file with production notes on every picture. Apply the full production checklist. Write the production report (`CREW_SIGNOFF.md`).
6. Prefer the higher character tier (`CHARACTER_TIER.md`) for heroes and villains. Neck stays locked. Turnaround + fit gates must pass before story stills.
7. Apply material and emission intent. Declare secondary motion. Smooth camera and character motion.
8. Show the user the hook, picture table, and production report. Wait for approval before stills.
9. Run stills, then the full render loop. Follow `SOUND_QUALITY.md`. Never weaken a check. Human must listen to the finished soundtrack.
10. The result must feel directed, with engaging script, good-looking characters, motivated smooth cameras, depth, intentional look, and top sound.

Engine is NOT in this repo (third-party, licence unknown, ~100 MB). Get it from the Drive zip, `npm ci --ignore-scripts`
in `render/`, set `BROWSER=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`.
`engine_patches/` = every engine file this skill edits; `tools/make.py` copies each to its place (`.ts`/`.tsx` to `render/src/`, `.mjs` to `render/`, `audio.mjs` to `sound/`). What is done and left: `HANDOFF.md`.
Render: `node render/short.mjs <project> --name N --stills 0.5` (a big place needs ~60-90 s; run in background, don't pipe through a short timeout).

## Shared systems (change a rule here, never one film)
| File | Decides |
|---|---|
| `tools/tell.py` | **the way to make a video**: checks the story, makes voice, timing, cuts, cameras and the project |
| `library/forms.json`, `library/action.json`, `tools/angles.py` | the kinds of story and their limits; ready-made fight phrases; named cameras round one performance and slow motion that leaves the voice alone |
| `tools/crew.py`, `library/crew.json` | **the film crew**: writer, producer, director, light, animator, sound, editor, analyst, critic; each has a brief, hands in evidence and signs; no video before all have |
| `tools/polyhaven.py`, `library/dressing.json` | photographed surfaces, real light, scanned things from Poly Haven (CC0); what stands in every place |
| `tools/make.py` | **one command**: `--doctor`, `--stills`, `--video`, `--video --hd`; also copies `engine_patches/` into the engine |
| `tools/compare.py`, `library/references.json` | your film beside 11 measured real ones of the same form |
| `generators/creatures.py`, `moon_room.py` | creatures with faces: snail, brute, watcher, moon |
| `tools/look.py` | two stills of every picture on one sheet, before any video |
| `tools/panel.py` | the scroll test: ten imagined strangers judge the script or the finished pictures; score it until it passes |
| `tools/direct.py`, `story.py` | the older way, for played scenes with dialogue. The user rejected its videos; `tell.py` uses its voice code |
| `tools/story.py` | is it a story: genre, wants, causes, feelings, payoff; does it make sense: who is where and why, who has the thing. `--shape`, `--places`, `--tell` |
| `tools/play.py` | performance: who stands where, acts, props, owners, feelings; one timeline per scene |
| `tools/attention.py` | director: what the viewer needs to see now, from where, when to cut |
| `tools/director_rules.py` | **director helper**: loads grammar/materials/animation; `plan_camera()`, `continuous_or_cut()`, `look_decision()`, `suggest_camera()`, `production_note()`. Call during story drafting. |
| `tools/motion.mjs` | animation audit without rendering; also lists every contact for the sound. `--break detach|slide|pop|cut|face|frame|shake|close|away|lens` must exit 3 |
| `tools/soundtrack.py`, `music.py`, `openverse.py` | sound |
| `tools/finish.py`, `video_qa.py`, `bench.mjs` | edit, check of the finished file, time per render stage |
| `library/where.json` | every place: world, who belongs, where to stand, the first picture (`show`). A new place needs an entry |
| `library/furniture.json` | what stands in every place, so the camera and the people avoid it. Made by `tools/furniture.mjs`; run it after adding a place |
| `library/story_shapes.json` | five story skeletons |
| `generators/castle.py` | throne room, castle gate, cottage; copy it to make a new place. A place file may carry `builds` (scenery) |
| `library/craft.json` | the craft book: story, camera, edit, acting, sound and light words with a recipe for each |
| `library/camera_rules.json` | beat-to-camera mapping. Director must prefer these. |
| `library/camera_grammar.json` | **full camera grammar**: movements, compounds, selection rules, framing. Default decision system. |
| `library/materials.json` | PBR-like, emission, contrast, saturation, depth, foliage, set dressing, lighting presets. |
| `library/animation_notes.json` | secondary motion, hit-stop, anticipation, per-frame rules. |
| `SCRIPT_QUALITY.md` | **mandatory script lock**: hooks, want/obstacle/payoff, emotional turns, quality gates, strong vs weak openings. |
| `CHARACTER_TIER.md` | higher character tier recipes for handsome/good-looking heroes and villains. Neck locked. Mandatory turnaround + fit gates. |
| `LOOK_DEVELOPMENT.md` | **mandatory look decision** before stills: lighting key, color grade, materials, depth, foliage, set richness. |
| `SOUND_QUALITY.md` | elevated soundtrack, SFX timing, voice tone, cinematic captions, human listen required. |
| `CREW_SIGNOFF.md` | multi-pass sign-off with evidence and production report. |
| `PRODUCTION_CHECKLIST.md` | **mandatory per-frame checklist**. Director enforces it. |
| `library/*.json` | shots, genres, props, looks, outfits, sounds |
| `engine_patches/` | camera operator, moves, poses, light, speed |

## Script excellence (mandatory — see `SCRIPT_QUALITY.md`)
Before any picture table:
- Generate 2–3 hook options and pick the strongest.
- State want, obstacle, and payoff.
- Plan emotional turns.
- Support the tone of the topic (fighting/anime, movie, sad/relatable, town, haunted/dark, or other).
- Every sentence shows a visible event.
- Twist is earned. Ending lands.

## Camera language, grammar, and planning (mandatory)
The expanded `library/camera_grammar.json` is the default decision system.

Before writing each picture, run a planning pass:
- Decide flowing camera or hard cut, and why (`continuous_or_cut`).
- Choose the movement (push, dolly, crane, tracking, orbit, side, fist, etc.) from the grammar or invent a justified one.
- Flowing camera moves smoothly toward the subject or what is being talked about. Motion must be smooth.
- Camera stays still only when a deliberate hold is needed (emotion peak, frozen moment).
- Record the reason.
- Default frozen pairs to side or orbit so faces stay visible.
- Use `from director_rules import plan_camera, continuous_or_cut, production_note, look_decision` while drafting.

Rules:
- Dialogue: smooth short character-to-character swing or OTS that moves to the speaker. Both faces readable. Avoid wide.
- Emotion / reveal: smooth flowing push or hold toward the face.
- Action: hard cut to close on the deed.
- Opening: close or medium-close on the strangest thing. No wide daylight first shot.
- Every picture declares camera intent. Hidden face is always a BLOCK.
- Same-view consecutive pictures are reshot. Captions never cross faces.
- Motivated transitions only. Continuous smooth movement when the feeling or walk continues; hard cut when attention jumps or impact must read.

## Look development (mandatory — see `LOOK_DEVELOPMENT.md` and `library/materials.json`)
Before stills, write a look decision:
- Lighting key, color grade intent, material emphasis.
- Contrast and saturation that keep faces readable.
- Procedural texture variation, shadow quality, depth cues.
- Foliage density and variation.
- Practical lights and set dressing richness so backgrounds and objects feel intentional and three-dimensional.

## Sound, SFX, voice, and captions (mandatory — see `SOUND_QUALITY.md`)
- Score matches emotional beats.
- Precise SFX timing. Silence before the twist.
- Voice tone matches the story type.
- Cinematic captions in the safe zone, never crossing faces.
- A human must listen to the finished soundtrack before the film is done.

## Crew sign-off and production report (mandatory — see `CREW_SIGNOFF.md`)
Each role (writer, director, character designer, lighting, animator, sound, critic) signs off with evidence before the next step. Write a short production report listing script choices, camera intents, look decision, and character tier used. No video until the report exists.

## Materials, lighting, and 3D-ness (see `library/materials.json`)
Push the engine toward cinematic surfaces:
- Roughness / metalness intent on metal, cloth, stone, wood, skin.
- Emission for lanterns, eyes, magic, clock faces, weapon glows.
- Controlled bloom and rim lights (steel-blue on frozen, warm practical on night).
- Procedural variation, contrast, saturation, depth, foliage, and set dressing as defined in materials.json.
- Lighting presets for night, frozen, day, haunted, and anime fight that keep faces readable.

## Animation thinking (see `library/animation_notes.json`)
Every picture declares primary action + secondary motion:
- Layered hair, cloak, tassel use loose/spring where possible.
- Anticipation, hit-stop (on impact), and follow-through.
- More mouth shapes and cheek-puff for emotion.
- Crowd has subtle life. Frozen pose carries until resume.
- All motion (camera and character) must be smooth.

## Per-frame production checklist (mandatory — see `PRODUCTION_CHECKLIST.md`)
Before any still or render, every picture must answer:
1. Characters: pose, expression, gaze, hands, primary action.
2. Camera: intent, framing, movement, why (from grammar or invented). Smooth flowing or justified cut.
3. Background & objects: layers, practical lights, prop interaction, emission.
4. Materials & lighting: roughness/metalness, emission sources, rim.
5. 3D-ness: what gives depth (occlusion, rim, emission, secondary motion).
6. Animation: primary + secondary + timing notes. Smooth.
7. Continuity: what carries from the previous picture.

A picture that cannot answer these is rejected. Record a short production note per picture.

## Character style tier (target — see `CHARACTER_TIER.md`)
Higher tier is the default for protagonists and antagonists.
- Keep neck proportions locked.
- Handsome / good-looking: layered flowing hair, clothing that suggests better proportions, intentional accessories, expressive face with more mouth shapes.
- Cloaks: collar + side falls + back drape + optional embroidery/tassel.
- Accessories must sit correctly and pass the fit gate.
- Turnaround + fit gates must pass for any main character before story stills.

## The six steps of every film, in this order
1. **Story lock.** Follow `SCRIPT_QUALITY.md`. Pick an arc in `library/story_shapes.json`. Write one visible event per sentence. Show the user the hook and the picture table before any drawing. Apply camera planning pass, look decision, and the production checklist when drafting. Write the production report.
2. **Cast sheet.** Start from `library/cast10.json`; `python3 tools/cast_sheet.py <engine> sheet.jpg <roster>`; look at it. Higher character tier for protagonists and antagonists. Turnaround + fit gates must pass.
3. **Stills.** `tools/make.py <story> --stills`; `tools/watch.py` for the blind watcher. Every still must satisfy the production checklist and look decision.
4. **Full render.** Shots 1.0 to 3.2 s. Camera words from the grammar. Smooth motion. A line's `"cut": "rew"` is the tape-rewind opening; `"card": {"title": .., "rows": [..]}` is a rank or scan card.
5. **Sound and captions.** Follow `SOUND_QUALITY.md`. `tools/soundtrack.py`, then `tools/finish.py`; `"caption_style": "cinematic"` for the gold serif.
6. **Checks.** `tools/gate.py`, `tools/video_qa.py`, `tools/compare.py`. Fix the story or the skill; never bypass a fault. Human listen required.

## Release rules (tell.py, soundtrack.py, gate.py and video_qa.py block on most of these)

Run in this order; never finish a film without step 5, or it keeps the engine's preview sound:
1. **Hook and script lock.** Open close and dark on the strangest thing. No wide daylight opening. Follow script quality gates.
2. **Cast and look stills.** One world per story. Old worlds: tunics, cloaks, trousers, boots; never track pants or white sneakers. `high_street` is modern; use `market`, `lane`, `square`, `cottage`. Higher character tier for mains. Look decision written.
3. **A close picture for every deed.** Swung, blew, froze: `fist`, `over`, `pov` or `close` on it. A long sentence about a frozen moment is three fast pictures, not one wide one. Walking round someone: `orbit arc:100`.
4. **Render.** `gate.py <engine>/render <project> <name> --hd --final` (no watermark). Fix each BLOCK by changing that line and rendering again (nothing reshoots by itself). A hidden face is a BLOCK in every kind of picture.
5. **Sound.** `soundtrack.py`, then `finish.py --sound`. Score per beat, action sounds from the moves and effects, silence before the twist. Line fields: `"score"`, `"tone"` (`whisper`, `tense`, `emphatic`). Human listen required.
6. **QA.** `video_qa.py` must report 0 faults. Then look at a frame sheet yourself: the checks do not see whether a deed reads.

**State carries over (tell.py does it, do not restage it).** After a `time_stop`, every later picture stays grey, dusty and still, and whoever was caught mid-blow keeps that pose on that spot, until a picture says `"resume": true`. Give the stopped figure its `punch` in the picture that stops time.
**Walking past one** after the freeze: tell.py starts the walker one step clear of the outstretched arm.
**Walking round a frozen figure:** they stand where the stop picture left them, not where a later line puts them. Lead the walk a step clear of the outstretched arm.
**A blow** needs both people in one picture (`fist a to=b` or `over b to=a`); shake and impact sound come from the move itself, never from the word.
**A landmark that stands in the place** (a clock tower) is filmed with the picture's own `camera` keys. Never spawn a second small copy of it in the air.
**Rooms at night** get low lamps by themselves. The film ends on 0.4 s of black (`"black"` in the story changes it).

**Words** sit at 0.645 of the height, centred at x 450 of 1080, inside what phone apps leave free; the gate checks they cross no face. **Time stopping** brings half a second of total silence, then only the drone; frozen people keep a steel-blue edge so dark skin and cloth keep their shape. **Old worlds** also ban striped tops. A candle that is blown (`flame_bend`) bends away from the face.

Effects for the look: `magic_ribbons` (in front of the hero), `flame_bend` (on the flame), `time_stop`, `crack`, `shake`. A line naming a whole town or everyone gets a crowd by itself.

## 0. GATES - nothing is shown to the user until all pass
Failure that created these: props were built blind from numbers, judged from ONE front still, and shown. Square tyres, a sword not in the hand, a flat helmet reached the user.
1. **Reference line.** Per prop write 3 silhouette features (Model T: round spoked wheels, upright boxy cabin, brass lamps; sallet: dome, brim, open face, neck tail; sword: hilt+guard+blade, gripped fist).
2. **Turnaround gate.** `node render/short.mjs <proj> --name tb --builds <props>` gives front/side/back/face/walk/run per prop. Fail if any feature missing from the SIDE view (wheel must read as a disc, not a block).
3. **Fit gate.** `python3 -I tools/fit_sheet.py <proj> <shot> <figure>` then render the 4 shots of `<proj>_fit` and compose one sheet. Check: hand wraps grip (blade rises from the fist, not beside the arm); no piece inside the body; nothing hovering; cape/cloak visible from the FRONT (needs shoulder fall + side drape); helm sits on the head and face is open; shield on the forearm.
4. **Layout gate.** One line before rendering: camera pos, hero pos, prop pos, light direction, sky. Hero and key prop both inside the 9:16 frame (x within +-1.7 m at 12 m).
5. Show the user ONE 4-angle sheet, not many stills. Say what failed and what is unchecked.

## 0b. Verified parts (reuse, do not reinvent)
- Wheel: `shape: wheel` size [thickness, d, d] (lies across x) + a bigger darker `wheel` tyre ring + brass hub ball + 6-8 thin spoke boxes turned. Never a plain box.
- Cloak: collar at shoulders + two side falls + back drape, `kind: loose`; drape at least 0.7 wide and extending past the shoulders (x +-0.4) so the front view shows it.
- Sword grip: put the grip centre at the hand origin, blade along the grip axis, guard 0.3 wide. Tilt by baking turn into parts.

## 1. Read the story first (before any JSON)
Write the costume checklist per role, then the place layers, then the camera. See `SCRIPT_QUALITY.md`, `LOOK_DEVELOPMENT.md`, `CHARACTER_TIER.md`, and `PRODUCTION_CHECKLIST.md`.

## 2. Worn builds - hard-won rules
- Part `at` inside a build is BUILD space; do NOT use `on` between parts of one build (children landed far off). One flat parts list, `"ground": false`.
- Figure units: stud 0.33 m. Torso 0.66x0.66x0.33, arm/leg 0.33 wide x 0.66 long, head ~0.44x0.48. Body origin = hips, head origin = neck (top of head = +0.48).
- Worn offsets that work: chest `sir.body [0,0.36,0.03]`; helm `sir.head [0,0.24,0]`; pauldron `arm_* [+-0.04,0.28,0]`; cape `body [0,0.68,0]`; sword `hand_right [0,0,0.02]` (blade tilted ~28 deg baked into parts); shield `arm_left [0.3,-0.12,0.12]` facing -30.
- Thin wide gold "trim" parts read as floating planks. Colour the big part instead.
- Long steel-grey `knit` sleeves = chain mail; hair is hidden by the helm.
- Camera: figure ~2 m, so fov 30-36 needs the camera 8-10 m back; at 3 m you only see a belt.

## 3. Background planning (what to show where)
Layers, front to back: (1) ground surface + 2-3 colour patches + path; (2) foreground scatter: tufts 4-5k, flowers 600, pebbles, leaves, mushrooms, logs, stumps; (3) acting zone kept clear (x +-2.5, z -2..4); (4) mid: bushes, rocks, trunks - nothing bigger than ~1.5x within 6 m of the hero, or the canopy swallows the sky; (5) back: pines/trees 1.5-2x bigger and bluer (`#4a8880`) with distance; (6) hills backdrop at z -110; (7) sky: `morning` for readable green, `golden` for low long shadows (dark under canopy - keep trees away from the hero). One light direction, one time of day per shot. Foliage and set dressing must vary and feel intentional.
`generators/scenes.py` builds `deepwood` (seeded random layout) and the 1920s car; `generators/knight.py` the armour.

## Tools added
- `tools/plan_scene.py spec.json out_place.json`: layered forest place + framing report (flags props outside the 9:16 frame; it caught the cart and torch in the road scene).
- `tools/fit_sheet.py`: 4-angle fit shots. `generators/props.py`: cart, haystack, chest, torch, milestone (only cart/haystack/milestone seen in a render so far; chest and torch not looked at).
- Gate results this round: car side view = round wooden wheels (pass); knight front/side/back = helm, cloak, shield, sword in a steel fist (pass); shot 4 of road1 (dog low, camera 3.5 m away) FAILS framing - dog fills the frame, kid cut off.

## Checkers (use these, not your eye alone)
- Time on 4 cores: draft (540x960) about 30 s of work per film second, full HD about 2 minutes per film second. `gate.py` draws a film in parts, one browser per core (`tools/parts.mjs`); never use `--concurrency` above 1, one browser then loses its WebGL. Test a change with `--shots <name>` first.
- Run long renders detached (`setsid nohup`). After a break, run the same command again: finished parts are kept.
- `tools/scout.mjs <engine>/render <project>`: seconds, no render. Engine validation (bad face/move/colour/field) + build lint (square wheels, `on` inside worn builds). `--selftest`.
- `tools/gate.py <engine>/render <project> <name> [--stills ...|--draft]`: renders, then exits 1 on the engine's own fault list. Never show a blocked render. `--selftest`.
- After a gate pass still LOOK: it cannot see dark faces in backlight, a back turned to camera, or a prop out of frame that no camera `include`s.
- Every camera key needs `include` + `focus`, or the framing check has nothing to check.
- Light: `golden` in `old_town` backlights faces; use `noon`. Explicit cameras (fov 24) for close faces; engine `face` framing cuts big heads.
- A prop is owned: `throw`, `give`, `drop`, `equip` move the object itself. Change how in `tools/play.py`, never in a generated scene.
- `generators/phases.py <engine>`: interaction film (`film1`, storyboard in `projects/film1`) and 16-test benchmark (`bench1`, report `docs/VISUAL_BENCHMARK_REPORT.md`).
- Off Windows copy `engine_patches/audio.mjs` over `sound/audio.mjs` (system ffmpeg), otherwise video has no sound and no checks.

## GPU render on Colab (optional)
This machine has no GPU. A Colab notebook renders jobs from the Drive folder `itt_jobs`. Not yet run on Colab: trust it only after `log.txt` shows the GPU check passing.
1. Once: put `colab/itt_gpu.ipynb` in `itt_jobs`. The user opens it, picks a GPU runtime, Run all, allows Drive.
2. Make the sound here (`soundtrack.py`), then `python3 -I tools/colab.py <engine> <project> <name> --sound mix.wav -o job.tar.gz`.
3. The Drive connector takes about 7 MB a file: `split -n 5 -d job.tar.gz part`, upload as `job.tar.gz.p1of5` to `p5of5`.
4. Results: `itt_jobs/out/<job>/` (`video.mp4`, `log.txt`, `done.txt`, checks). The GPU is released after 15 idle minutes.
- A job is code that runs with the user's Drive mounted: the folder stays private, never shared.
- The engine is third-party: a job goes only to the owner's Drive, never into the repository.

## Not verified
Licence of the engine unknown. Cloche sits high on the bun; helm still slightly mushroom; sword blade thin.

## The render loop (do not skip)

1. `python3 -I tools/reshoot.py <engine> <project> <name> --hd --final` renders, checks, and takes failed pictures again with another camera (3 tries each). Read `renders/<name>-reshoot.json`.
2. `soundtrack.py`, `finish.py --sound`, then `video_qa.py`. Any `AUDIO BLOCK` or QA fault: fix the story or the skill, and run again. Only changed pictures are rendered again.
3. Never hand over a film with a fault left, and say what the checks cannot see: how it sounds, and whether it is any good. Human listen required.
