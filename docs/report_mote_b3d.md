# MOTE vs blocky-3d-story-video vs our night-lamps-v3

All paths below are under `/projects/sandbox/work/refs2/` unless absolute. `/projects/sandbox/roblx` was not modified.

## 1. What each one is

### MOTE (`MOTE-SKILL/mote/mote`, working copy `mote_run/`)
- **Stack.** Plain three.js in headless Chromium (playwright), one `window.seek(t)` per frame, ffmpeg and python for audio. Everything is a pure function of time.
- **Authoring.** One JS file per story (`web/story.js`): `[[start, end, (t,u)=>{...}], ...]`. Cuts are keyed to spoken words with `C(wi('word'))`, so shots survive script edits (`engine/core.js`).
- **Script format.** `script.txt` is one line per sentence. `[excited]` style tags go to the TTS and are never captioned. `references/scripts.md` holds the "In this world…" beat formula and a hook bank.
- **Post chain** (`core.js` L38-55). MSAA half-float target, then `BokehPass` (DOF), `UnrealBloomPass`, `OutputPass`, then a custom grade shader (sat, contrast, tint, vignette, flash). ACES tone mapping. Eight time-of-day presets (`TOD`, `setTOD`) that also drive sky, fog, hemisphere light and the shadow box.
- **Camera.**
  - `CAM.push/dolly/orbit/tiltUp/punch/follow/fly`, `handheld()`, whip-pan blur on the first and last 85 ms of every shot (`run()`).
  - `kits/shots.js` has `SHOT.ecu/cu/mcu/ms/ots/trail/lead/side/top/wide/insert`. Every one pushes in slowly. `ots` raycasts and flips shoulder if a head or wall hides the face. Close-up distance scales with head size.
- **Characters** (`kits/characters.js`, 40 KB).
  - Blocky avatars with hair meshes, outfits and accessories. About 35 canvas-drawn faces, including teary, sob, gasp, terrified and furious.
  - `pose()`, `POSES`, `walk`, `runCycle`, `cast()` presets, `crowd`/`crowdPose`.
  - Faces swap instantly, with no in-betweening.
- **Sets and kits.** `sets.js` (town, party, room, classroom, forest, spooky street, castle, ice, beach, city), `snowtown.js`, `school.js`, `bus.js`, `creatures.js` (dragons, flocks, beast, ghost), `props.js`, `fx.js` (burst, confetti, portal, lightning, weather, plus 2D `soundWord/hudPill/chapterCard` overlays).
- **Captions.** One word at a time, yellow with a black outline, ALL-CAPS words in red, a small scale pop, and Arabic RTL. Defined in `core.js` `chunks()` and `caption()`.
- **Voice.** `scripts/voice.py` does TTS (Kokoro, Edge or ElevenLabs/file), squeezes pauses to `maxGap`, and runs whisper. Whisper hears a 1.25x-sped copy, and a difflib pass maps the script's own words onto the heard words, so captions keep script spelling. It prints `matched N/N`.
- **Mix.** `scripts/mix.py` takes a `cues.json` with cue times written as `12.3`, `word:dragon+0.5`, `word:the#3`, `cut:5+0.25` or `end-1`. Options are `align: peak|attack`, `max`, `fade`, `gain`. It ducks effects under the voice from the voice envelope and prints voice-vs-everything-else dB per 100 ms window (target: worst ≥ 9 dB, median ≥ 18 dB). It warns when a sample is used more than twice, and optionally adds a music bed. `build.py` then does a two-pass `loudnorm` to -14 LUFS / -1.8 dBTP and a final ebur128 check.
- **QA.** `scripts/qa.mjs` (section 4).
- **Render.** `render.mjs` for frames and stills, `build.py` for orchestration (`shots`, `stills`, `frames`, `final`, `resume A B`), and `sheet.py` for contact sheets.

### blocky-3d-story-video (`d4/anim/blocky-3d-story-video/skill`, working copy `b3d_studio/`)
- **Stack.** Remotion + three.js. You author **data**, not code: `story.json`, `cast.json`, `words.json`. `scripts/build-video.ts` turns word cues into frames and writes `final.json` and `sounds.json`.
- **Content.**
  - 9 sets (plaza, fire/water streets, kitchen, night field, aerial map, courtyards, volcano) and 8 "looks" (sky, fog, lights, post).
  - Per-actor `clips` (gestures started on a word), `faces` swapped on a word, `talk` (mouth follows word timings), `to`/`path` (real travel), crowd moods and walking.
  - Effects: embers, flame, jet, fireballs, rain, steam, personal rain cloud, props, water.
- **Camera** (`camera/eval.ts`). Keys with per-segment easing, interpolated spherically around the target so a linear ease gives a constant %-per-frame creep. Alternating or random shake with decay and bursts. `cameraSpeed()` drives auto motion blur.
- **Post** (`post/pipeline.ts`). MSAA, optional GTAO, bloom, tone map, then a display-space grade (lift, gain, gamma, contrast, saturation, vignette).
- **Motion blur** (`CanvasHost.tsx`). N sub-frames averaged on a 2D canvas. Supersample ×2.
- **Pipeline.** A 9-stage gated pipeline (titles → script → voice → cast sheet → storyboard → project → render → QA → learn), driven by a skill prompt.
- **Tools** (`scripts/`).
  - `script_check.py`: structure and n-gram copy check against the samples.
  - `align.py`, `voice_check.py`, `tighten_pauses.py`, `voice_profile.py`.
  - `storyboard.ts` and `board_sheet.py`: beat table plus one frame per shot.
  - `sfx_fetch.py`: CC0 sounds via Openverse, with credits.
  - `mix_audio.py`: bed, effects, hard stop.
  - `verify_final.py`: caption sync, cut offsets, audio hold, whisper re-transcription of the final file.
  - `qa_score.py`: measured style distance to a target profile.
- **Self-improvement loop.** `lab/lessons.md`, `lab/scores.csv` and `lab/reports/`, applied before every stage.
- **Gaps.** Only 2 synthesised SFX plus the user's pack, narration must be supplied by the user, no DOF by design, and a small set and look catalogue.

## 2. What was actually run

| Item | Result |
|---|---|
| MOTE `npm install` (playwright 1.64.1, browser download skipped) | OK |
| Python deps | `scipy soundfile edge-tts faster-whisper opencv-python-headless` installed in `work/.venv` |
| MOTE door-ar (`proj_door/`) | Voice: edge-tts `ar-SA-HamedNeural`. Alignment: faster-whisper `small`, "matched 28/28". Frames: 195 at 1080x1920, 15 fps, SwiftShader at about 2.9 s/frame. `build.py final` gave `proj_door/proj_door.mp4`: 13.0 s, 1080x1920, -14.1 LUFS / -1.8 dBTP (rendered at 15 fps, duplicated to 60). |
| MOTE QA | Ran on door-ar (section 4) |
| b3d `npm install` and example project | OK. Edge-tts en-US-GuyNeural stand-in narration → `align.py` → `voice_check.py` → `build-video.ts` → `storyboard.ts` all ran. |
| b3d render | Stills only: 6 storyboard frames and 24 preview frames (4 per shot) at 720x960 via `remotion render --sequence --gl=swangle`, about 14 s/frame. **No full video.** |
| b3d `qa_score.py frames` on the storyboard | colour 70.8, detail 52.8 |
| b3d `script_check.py` on the example script | 7 structure items to look at |
| Contact sheets viewed | `out_mote/stills_sheet.jpg`, `proj_door/check/final.jpg`, `proj_door/qa/sheet_01.jpg`, `out_b3d/preview_sheet.jpg`, `out_ours/ours_sheet.jpg`, `out_ours/ours_20_32.jpg` |
| `qa_score.py score` on both videos | `out_qa/mote/report.md` and `out_qa/ours/report.md` |

### Environment fixes needed (all on copies)
- **MOTE launch flags.**
  - Both `render.mjs` and `qa.mjs` hard-code `--use-angle=d3d11`. I replaced it with `executablePath: $PUPPETEER_EXECUTABLE_PATH` and `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --no-sandbox`.
  - `voice.py` and `mix.py` default to `D:/reels/...` tool paths (override with `MAVEN_*` env vars).
  - The cues reference `LIB:` sounds that are not shipped, so I substituted b3d's `sfx/*.wav` and the `extra-sounds`. Door-ar cues therefore differ from the original.
- **MOTE QA bug.** `qa.mjs` crashes with `Sprite.raycast ... matrixWorld` whenever a scene has sprites (`clouds()` does), because the `Raycaster` has no `.camera`. I set `rc.camera = camera` in my copy. `kits/shots.js` `blocked()` (used by `SHOT.ots`) has the same unset camera. The code works on the author's older three.js.
- **Remotion.**
  - `--gl=angle` cannot create a context under headless_shell; `--gl=swangle` works.
  - The Rust compositor warns about glibc 2.35 (this box has 2.34). Image sequences work, but mp4 stitching via Remotion likely won't, so use ffmpeg.
  - Remotion also warns about a zod 3 vs 4 version mismatch (harmless).
- **Sandbox.** A background process dies when its tool call returns (about 120 s). Long renders only survive as foreground calls with an explicit large timeout.

## 3. Strict muted-viewer comparison

**Ours** is `night-lamps-v3.mp4`, 107 s, 720x1280.

**Caveats.**
- MOTE is a 13 s clip and ours is 107 s.
- b3d is stills only.
- MOTE was rendered at 15 fps, which inflates its "still frames" statistic.
- I judged mostly from sheets.

| Criterion | Best | Why |
|---|---|---|
| Environment | **MOTE** > b3d ≥ ours | **MOTE:** bright sky, cloud sprites, DOF and bloom, 3 distinct places (town, corridor of portal doors, castle with a crowd). **b3d:** flat magenta dusk, empty cobble street, brick kitchen. **Ours:** convincing suburb props (lamp, house numbers, bakery, fences), but the same house/lamp angle recurs about 8 times, and large parts of frames are near-black. |
| Characters / acting | **MOTE** | Faces fill the frame in reaction shots (shock, evil grin, worry), with hair meshes, crown and backpack. Limbs are stiff and the king's crossed arms render as black boxes. **Ours:** best clothing detail (striped pyjamas, graffiti hoodie), but faces are small, dark or cropped, and a cardboard box covers the face for 4 consecutive samples. **b3d:** readable face swaps (smug → laugh) but tiny heads and plain clothes. |
| Camera | **MOTE** > b3d > ours | **MOTE:** fly-over, dolly down the corridor, crane, punch-in, low-angle hold, whip blur. **b3d:** push-ins, whip-in, shake (6 shots only). **Ours:** the 20-32 s window is three near-static shots. `qa_score`: nearly-still frames 68% vs target 0%, median frame change 0.38 vs 9.6. |
| Lighting | **MOTE** > b3d > ours | **MOTE:** per-scene grade, bloom on portals and crown, DOF. **b3d:** clean but flat. **Ours:** underexposed. `qa_score` mean luma 39 vs 101 target, brightness score 0.55. The warm lamp islands are a good idea but are crushed. |
| Captions | **ours ≈ MOTE** > b3d | **Ours:** bold, coloured emphasis, lower third. **MOTE:** yellow with outline and red keywords, one word at a time. Both sit on the chin or mouth in close-ups (MOTE shots 028-039, ours "MY MISTAKE"). **b3d:** small white. |
| Motion | **MOTE** > b3d > ours | Whip blur, handheld drift and face pushes in MOTE. Ours mostly holds and has a few arm swings. |
| Glitches | **b3d** (none seen) | **MOTE:** black arm boxes on the king, a crowd member popping, a crowd face hidden behind a box (both flagged by QA). **Ours:** occluding box, a blob face on "nobody has", repeated near-identical shots, near-black frames. |

`qa_score.py score` totals. These measure statistics only, and are not comparable across 13 s and 107 s.
- MOTE **46.1**: colour 69, pacing 66, narration 71, camera 10, captions 8. The camera and caption scores are measurement artifacts: the 15 fps duplication and yellow (not white) glyphs.
- Ours **40.0**: arc 77, pacing 76, colour 57, detail 20, narration 13, camera 5, captions 0 (coloured glyphs not detected by the near-white detector).

## 4. QA scripts vs our critics

### MOTE `qa.mjs`
Samples 3 frames per shot (start, mid, end) in the live 3D scene.
- `OVERLAP`: bodies closer than 1.7 u.
- `BLOCKED`: ray from the camera to the face hits a solid.
- `BACKHEAD`: close-up, face points away.
- `CAMINSIDE`: ray test, plus bounding-box containment for closed solids.
- `POP`: the visible-avatar set changes mid-shot.
- `JUMP`: more than 22 u/s inside a shot.
- `EMPTY`: nothing in the centre of the frame.

Intended exceptions go in `QA_ALLOW` with a reason. Output is `qa/report.txt` plus red/green-labelled sheets.

**door-ar result:** 9 shots, 2 flagged.
- S5: crowd avatar #15 behind a `BoxGeometry`.
- S8: avatar #22 disappears mid-shot.

### What it checks that `engine/critics` does not
Our critics already cover occlusion, overlap, face angle, inside-geometry, teleport, too_small and cropped_subject. `tools/review.mjs` (C4) is stronger on occlusion because it uses an object-ID pixel pass.
- **`POP`.** Visibility changes on a character mid-shot. We only check teleport and posture reset.
- **`EMPTY`.** A lost camera with nothing in the centre.
- **Exceptions with a written reason** (`QA_ALLOW`) and per-sample annotated sheets.

### b3d QA (all post-render or script, none exists in our engine)
- **`qa_score.py score`.** A video's colour histograms, edge density, frame-to-frame change and "nearly still" share, caption box position, size and coverage, brightness/warmth arc, silent hold and end level, narration wpm and pause median, compared with a target profile (`lab/target/profile.json`), plus a 70/30 combination with a visual rubric and a scores log.
- **`verify_final.py`.** Re-transcribes the mixed mp4 to check caption sync (median and worst ms), cut offset per shot, and the audio hold.
- **`script_check.py`.** Story structure, and no 5-word run copied from the samples. (We have `data/ref_ngrams.json`, so this is probably covered.)
- **Our `c3`/`c4`.** Run on the timeline and on stills only, never on the finished mp4. The mean-luma gap (39 vs 101) would have been caught by the b3d scorer.

## 5. What we lack (engine facts)

- **No post chain.** `src/player.html` and `src/world.js` use only the renderer plus ACES tone mapping. No composer, DOF, bloom or grade. This is the main reason the image looks flat and dark next to MOTE.
- **No whip-pan transitions or handheld drift.** We have decaying shakes (`timeline.js shakeAt`) and nothing else.
- **No sub-frame motion blur.**
- **No face-punch-in grammar** and no shot-helper library with auto-flip OTS.
- **No final-video measurement** (luma, caption box, still-frame share, sync of the mix).
- **No effect-vs-voice masking report**, no cue-by-word/cut DSL.

## 6. Ranked port list

Effort: S ≤ ½ day, M ≈ 1-2 days, L ≈ 3+ days.

| # | Item | Source file(s) | Effort |
|---|---|---|---|
| 1 | Post chain: Bokeh DOF, Unreal bloom, grade shader (sat/con/tint/vig/flash), OutputPass. Drive DOF `focus` from the camera-to-subject distance we already have. Optionally GTAO from b3d (it needs the seeded-Math.random patch for deterministic tabs). | `MOTE .../engine/core.js` L38-55 (`dof`, `gradeSet`, `flash`); `d4/.../template/src/engine/post/pipeline.ts` | S |
| 2 | Fix underexposure: per-scene presets with lift/gain and an exposure floor. Add a luma check on rendered stills. | `core.js` `TOD`/`setTOD`; b3d `lab/lessons.md` (day = haze + bloom 0.3) | S |
| 3 | Finished-video scorer: `qa_score.py score` and `verify_final.py`. Make the caption detector accept our coloured glyphs, and build our own `profile.json` from our reference videos. | `b3d_studio/scripts/qa_score.py`, `verify_final.py` | S-M |
| 4 | Whip-pan blur at cuts plus `handheld()` drift. | `core.js` `run()` (L~170) and `handheld` | S |
| 5 | Face-punch-in and shot grammar: ECU/CU numbers, "every shot pushes in", the OTS raycast flip, distance scaling for big heads, the portrait rule (about 17° wide, so people stand ≥3.8 u apart). | `kits/shots.js`, `core.js` `CAM.punch` | M |
| 6 | Reaction faces (shock, terrified, gasp, evil, teary, etc.) with big-eye ECU rendering. Fit them to our parametric `face.js`. | `kits/characters.js` `FACE_DRAW`; `references/kits.md` | M |
| 7 | Mix: cue-time DSL (`word:`, `cut:`, `end-`), `align: peak`, envelope ducking, voice-vs-SFX dB report, ≤2 uses per sample, two-pass loudnorm. Compare with our `tools/audio.mjs`. | `scripts/mix.py`, `build.py` (final) | S-M |
| 8 | Voice: silence squeeze (`maxGap`), whisper on a 1.25x-sped copy, difflib script alignment (`matched N/N`), `tighten_pauses.py`, `voice_check.py`. | `scripts/voice.py`; b3d `scripts/align.py`, `voice_check.py`, `tighten_pauses.py` | S |
| 9 | Extend our C-critics: `POP` and `EMPTY` on the rendered scene, an `allow` list with reasons, per-sample annotated sheets. Fix the `rc.camera` bug if the code is reused. | `scripts/qa.mjs` | S |
| 10 | Adaptive sub-frame motion blur (render N sub-frames averaged, N from `cameraSpeed` only at whips and shakes). | `d4/.../src/remotion/CanvasHost.tsx`, `camera/eval.ts` `cameraSpeed` | M |

Lower priority:
- Lessons/scores loop (`lab/*`).
- `sfx_fetch.py` CC0 library fetching with credits.
- 2D overlays (`soundWord`, `hudPill`, `chapterCard`) from `kits/fx.js`.
- Crowd moods and walk (`avatar/crowd.ts`), `kits/snowtown.js`/`school.js`/`bus.js` (treadmill world for travelling stories).
- Canvas `Captions` red-word and pop animation.

## 7. Not done or not verified
- No full b3d video, so its motion and sound are unverified (stand-in narration only).
- MOTE rendered at 15 fps, so its `qa_score` camera and captions numbers are unreliable.
- Door-ar SFX substituted.
- All viewing was from contact sheets at small sizes (no full-resolution frame-by-frame review of ours).
- I did not run our `engine/critics` against anything; the list of our checks comes from reading `critics/*.mjs` and `tools/review.mjs`.
