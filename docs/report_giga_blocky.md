# GigaByte Roblox Studio skill vs "In This Town" blocky-shorts skill vs our engine

Paths are under `/projects/sandbox/work/refs2/` unless absolute. Contact sheets: `out_blocky/`, `out_giga/`.
Our engine: `/projects/sandbox/roblx/engine` (not modified).

## 1. What each one is

**(b) blocky-shorts** (`d3/town/blocky-shorts`): fully code-driven. A three.js engine (about 1,500 lines of JS in `engine/js/`) runs in headless Chrome and renders a declarative `story.json`. Python/ffmpeg do timing, mix and encode. It is deterministic, so every feedback note becomes a JSON edit. Output is 720x1280, 30 fps, with a captions-only draft or a voice-over version.
- Story format: `shots[]`, each with `lines[]` (1-3 word caption chunks, `*word*` highlights, which also drive timing), `set`, `mood`, `cast{}` (spot/at/face/expr/hold/do[]), `extras{walkers,crowd}`, `props[]`, `camera{}`, `fx[]`. Times are refs such as `"clap...+0.1"`, `"#2"`, `"end-0.3"`.
- Camera model (`engine.js` 298-385): `shot` is a size (extreme/close/medium/cowboy/full/wide/establishing) that maps to a frame height S, and distance is derived from the FOV. `angle` is eye/low/high/top/worm. `from` is a side. `move` is one of push/pull/crane/track/orbit/zoom/handheld. There are also `whip` (mid-shot pan to another subject with motion blur), `crash` (accelerating zoom plus jolt), `roll` (dutch tilt), `raw` (manual keyframes), and the `punch` and `shake` FX.
- Rig: rounded-box blocky body with joint arrays (`up`, `neck`, `aL`, `aR`, `lL`, `lR`, `body`). Poses are partial-joint functions blended over base loops (idle/walk/run/sit/lie/float) with fade weights (`poses.js`). There are 40+ actions: clap, facepalm, shrug, yawn, tremble, panic, slam, faint and others.
- Faces: a canvas decal built from eyes, brows, mouth and extras. There are 28 expressions (`faces.js`), automatic blinking, and a talking mouth. Extras are sweat, tears, vein, blush, freckles, glasses, shades and stache. Some expressions tint the skin red.
- Sets: plaza (+stage), street, living_room, bedroom, classroom, office, farm, clinic and studio, each with named spots. Moods are day/sunset/night. Night turns on lamp and window emissives, stars and a camera fill light. 21 character presets.
- Props, animals and overlays: 30 props. Overlays are caption pop/bounce, sign, stamp, bulb, glint, sparkle, burst, 25 vector icons, speech bubble, title card/banner, and flash/fade/zoom/whip/glitch transitions.
- Audio (`bs.py`): the VO script is exported for ElevenLabs. Timing comes from ElevenLabs alignment, an SRT, or energy-based pause alignment. Cues go into `events.json`, auto-placed from FX. SFX are ducked under the VO and the master is normalised to -14 LUFS. Music is looped and ducked.
- QA loop (`references/qa-and-iteration.md`): `render.mjs check` (no warnings allowed), then `preview` (3 frames per shot with red cut markers, in about 10 s), then look at the sheet, then render, then verify the file. Resumable render with `--budget`. A feedback-to-fix table.

**(a) GigaByte Roblox Studio** (`d2/giga/gigabyte-roblox-studio`): a different primary product. Claude drives real Roblox Studio over MCP.
- A Luau kit is installed: `studio/Build.luau` (town, houses, vehicles, interiors), `Look.luau` (lighting presets golden/dusk/night), `Cast.luau` (R15 avatars from HumanoidDescription), `Director.luau` (camera, countdown, white sync flash, proof "Seek", timing log).
- `scripts/studio.py story|cast|seeks` turns `story.json` (a Studio-flavoured variant: `place`, `do`, `movers`) into `Story.luau`. The user records Play with OBS. `studio.py post` finds the flash, crops to 9:16, and adds captions, VO, SFX and music.
- Its "engine mode" fallback is the same engine as blocky-shorts. All engine JS, `assets/sfx/*.wav`, `library.md`, `audio.md` and `storyboard.md` are byte-identical (`diff -q`). My preview sheet of Clap Town is byte-identical (`cmp`). The differences are in `render.mjs` (workers auto, fps capped at 30, a timing-change guard), `bs.py` (status/finish/save/load), and a longer QA checklist.
- Giga adds `references/look-rules.md`, `my-style.md` (a pattern for learned rules), and `studio-*.md`.
- The guide docx (`guides/giga.txt`, `guides/readthis.txt`) holds a long single prompt for building a first-person "In this town" film in Studio. It includes lighting numbers: ClockTime 16.3, Brightness 3.5, ColorCorrection, Bloom, Atmosphere values. It also has shot-pace statistics (see section 7).

## 2. What I ran

| Step | Result |
|---|---|
| `scripts/setup.sh` | Passed offline. Node 22, ffmpeg and Chrome were found, and the 27-sound pack was present. It reported "numpy installed", because my `python3` symlink resolved to the pyenv python and pip put numpy there. I replaced the symlink with a wrapper that execs the venv python. No network install failed. `ffprobe` is absent but unused. |
| Clap Town (their example) | `bs.py estimate`, `render.mjs check` (no warnings), `preview`, `frames`, `mix`, `encode`. 14.8 s, 444 frames, `proj/clap/out/clap_town.mp4`. |
| Our story "Lamp Street" | 17.65 s, 11 shots, 530 frames, `proj/night/story.json` and `proj/night/out/lamp_street.mp4`. I did one fix round after the first preview: the lamplighter was cropped, so I switched his shots to establishing/wide/full. |
| Giga Studio path | **Could not run.** It needs Roblox Studio, MCP and an OBS recording. I ran only `studio.py story` and `studio.py cast` on `studio-icecream` (output in `out_giga/`: `Story.luau`, `Cast.luau`, `shots.txt`). `studio.py post` was not tested. |

Render speed was about 1.5-2 fps on 8 cores with 4-8 workers.

Two quirks while rendering:
- `nohup … &` died when the tool call ended.
- `run_in_background` printed nothing and rendered nothing.
- I used repeated foreground `--budget 108` calls instead. The render resumes, so it works.

**Deviation:** stock blocky-shorts has no per-character height. A tall lamplighter is impossible in stock. I made a copy, `blocky-patched/`, with a one-line change at `engine/js/engine.js:265`: `P.scale = sc * (A.c.spec.scale||1)`. The story uses `"scale"` in `cast`. The stock skill under `d3/` is untouched.

## 3. Judgement as a muted viewer

Compared: their Clap Town, my Lamp Street (same engine), and our `night-lamps-v3.mp4` (107 s; sheets `sheet_OURS_first18s.png` and `sheet_OURS_full107s.png`). I judged from still sheets and one motion strip (`motion_strip_footsteps.png`), not from real-time playback.

| Criterion | Better | Why |
|---|---|---|
| Environment | **Ours** | Our houses have porches, door numbers, mailboxes, lit windows, lamp posts, HDR sky and an HUD clock. Their sets are flat-colour toy plazas with a clean readable layout, but little depth. |
| Characters | **Ours for fidelity, theirs for appeal** | Ours look like Roblox avatars (textured clothes, hair). Theirs are consistent cartoon blocks with distinct silhouettes (hats, ties, stache). |
| Expressions and acting | **Theirs, clearly** | They have 28 faces with brows, sweat and red tint, and 40 actions. Ours show a stiff T-pose or arms-out stance, with the same face across many shots. In ours, kids stand and the "acting" is mostly the caption. |
| Camera | **Theirs, clearly** | Every shot moves (push, crane, whip, crash, punch, shake), with 7 shot sizes and low/high angles. Ours is mostly static eye-level, with repeated house framings and no roll. |
| Lighting | **Ours for mood, theirs for readability** | Ours is more cinematic, but 30-50% of frames are crushed dark and faces are hard to read. Theirs has a clean day/night flip, but night relies on a camera fill light. In my Lamp Street, bloom blew out Mia's face next to a lamp (shot 4). |
| Captions | **Tie, slight edge ours** | Theirs: white, yellow highlight, pop-in, stable at 72% height. Ours: heavy caps with coloured key words. Both are readable. |
| Motion | **Theirs** | Blinking, bounce, whip blur and crowd actions. In my footsteps shot the walker is nearly off-screen, which is a blocking error of mine. |
| Glitches | **Theirs fewer, but not clean** | Theirs, in my render: scaled character cropped until re-framed, beard/stache mesh reads as a blue blob in the dark, face over-bloom, `look` action barely visible. Ours: shots blocked by a box ("SHE WHISPERED"), backs of heads, empty wall/ground frames, tiny characters. |

## 4. What we lack (from their toolbox)

- Overlay vocabulary: stamp, sign, icons, bulb, glint, title, flash/zoom/glitch transitions. Our `effects.js` is 58 lines.
- Camera: whip with blur, crash, punch, shake and dutch roll. `src/camera.js` has no roll channel. It has `snap` only.
- Only 3 SFX wavs in `assets/sfx` (`drip`, `thunder`, `hiss`), plus whatever `tools/audio.mjs` synthesizes.
- A fast contact-sheet loop, and a QA checklist in executable form.
- Per-character height (not even in theirs).

## 5. Their SFX, 27 wavs

Location: `d3/town/blocky-shorts/assets/sfx/` (identical in `d2/.../assets/sfx/`). All 44.1 kHz mono.
- alert .21s, applause 2.62s, blip .09s, boing .62s, boop .16s
- clap_1/2/3 .18s, day_chime 1.1s, ding 1.32s, flash .42s
- glitch .24s, grr .52s, impact .72s, night_hit 1.62s, poof .37s
- pop .11s, pop_small .08s, riser 1.22s, snore 1.12s, sparkle .57s
- stamp .37s, swish .2s, thud .32s, tick .05s
- whoosh .4s, whoosh_long .72s

**Licence:**
- The docs state the pack is original and synthesized (generated from math by `scripts/sfx_synth.py`, numpy-only, seeded) and free to use. They give no formal licence file for the audio.
- Safest port is to run `sfx_synth.py` ourselves and ship the output, rather than copy the wavs.
- three.js is MIT (`THREE_LICENSE.txt`). Inter fonts are OFL (`INTER_LICENSE.txt`).
- Their SFX are cartoon-bright. They suit comedy, not our creepy night mood. Reusable for us: `riser`, `tick`, `thud`, `impact`, `night_hit`, `whoosh`, `stamp`, `ding`.

## 6. QA rules worth keeping

From `qa-and-iteration.md`:
- Run `render.mjs check` and fix every warning (unknown names fall back silently).
- Review the preview sheet before any full render. Check for: subject framed (face not cut), caption not covering the face, intended expression at the key line, night looks like night, signs not covering faces, every shot moves, shot sizes vary, nothing clipping through anything.
- Verify the final file: extract frames, check duration and audio stream, check sync at 2-3 points.
- If timing changes, delete `build/frames` before re-rendering.
- Map feedback to a precise edit (the fix table).

From Giga's `look-rules.md`, the proof-shot checklist (any "yes" means the shot is not done): empty, too dark, floating, blocked, cut off, missing (every noun in the line must be visible), cheap, wrong scale, hands. The fix order is camera, then placement, then world, then look.

From Giga's `qa` and `my-style.md` ideas: faces bright, feet with contact shadow, both hands visible, close angles for story shots.

Framing traps from `quick.md`: 2-3 people side by side need `full`, and a walker shot with `medium` shows the back of the head.

## 7. Pacing statistics (from `readthis.txt`)

Measured from a 133-shot, 134 s reference film:
- One new picture about every second; half of shots under 0.95 s, none over 2.5 s.
- 6 in 10 shots push in (8-15% growth), 1 in 6 pulls out, 1 in 10 is a hard snap on a key word, 1 in 6 is a still hold on a face.
- A dutch tilt of about 5° on 1 in 7 shots.
- New place or new subject on almost every cut. About 12 different things in 20 s.
- No shot mostly ground, wall or sky. Nearest person at least 1/4 frame height. Faces front or three-quarter. Signs in the top third.

## 8. Ranked port list into `/projects/sandbox/roblx/engine`

| # | Item | Source path | Effort |
|---|---|---|---|
| 1 | SFX pack: run `sfx_synth.py` and ship the wavs as `assets/sfx/` | `d3/.../scripts/sfx_synth.py`, `assets/sfx/` | S (1-2 h) |
| 2 | Event-driven SFX auto-placement from FX, plus -14 LUFS normalise, `"sfx":false` and `"gain"` per FX | `scripts/bs.py` (`cmd_mix`), `engine.js events()` | S-M |
| 3 | Camera move/FX set: push/pull/crane/track/orbit, `punch`, `shake`, `whip`, `crash`, `roll` | `engine/js/engine.js` 298-385 (`SHOTSIZE`, `applyMove`, `cameraFor`, `finishCam`) | M (1-2 d; our `camera.js` has no roll channel) |
| 4 | Motion blur for whip/crash/zoom transitions | `engine.js` `blurWindows`, `frame()` (`blurSamples`) | M |
| 5 | Overlay set: stamp, sign, bulb, glint, icons, title, say bubble, flash/fade/zoom/glitch | `engine/js/overlays.js` (142 lines) + `frame()` | M |
| 6 | Pacing rules (section 7) as a director lint: cut length, every-shot-moves, sign in top third | `readthis.txt`, `SKILL.md` style DNA | S |
| 7 | Fast contact sheet (3 frames/shot, cut markers, `--times`, `--every`) and resumable `--budget` multi-worker render | `scripts/render.mjs` (giga version for workers auto) | S-M |
| 8 | Action library as additive pose functions (clap, facepalm, shrug, tremble, panic, yawn, bow, slam, faint) | `engine/js/poses.js` | M (rework to our rig and `anim/poses.json`) |
| 9 | Face extras and missing expressions (strain, furious tint, sus, dizzy spiral, tears, sweat, vein) | `engine/js/faces.js` | S |
| 10 | QA doc: proof-shot checklist, feedback-to-fix table, `my-style.md` learned-rules pattern | `d2/.../references/look-rules.md`, `qa-and-iteration.md`, `my-style.md` | S |

Not worth porting: the Studio kit, `studio.py post` (flash-sync recording workflow), the ElevenLabs helper (unless we want forced alignment), the plaza and street sets (ours are richer).

## 9. Not verified

- I did not listen to the audio or play the videos in real time. Judgement is from frame sheets and one motion strip.
- I read `faces.js`, `poses.js`, the head of `characters.js`, and the camera and mood sections of `engine.js` in full. `overlays.js`, `sets.js`, `props.js` and the rest of `engine.js` I skimmed or read by grep only.
- The Roblox Studio mode was not run.
- I did not run `bs.py align` against a real voice-over.
