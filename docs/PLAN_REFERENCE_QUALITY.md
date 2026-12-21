# Plan: reach reference-level quality (story, camera, look, faces, FX, sound)

Evidence: `docs/showcase/ref_cutsheet_11015330.jpg` (reference, 20 s at 1 frame/s) vs `docs/showcase/ours_cutsheet_rocketday.jpg` (ours, same). Earlier numbers: `docs/REFERENCE_COMPARISON.md`, `docs/SKILL_FIXES_NEEDED.md`, `tools/look_compare.py`.

## 1. Where we differ (seen + measured)
| Area | Reference (14 videos, 720x1280, 30 fps, 51-177 s) | Ours (Rocket Day, 540x960, 24 fps) |
|---|---|---|
| Cuts | a new shot about every 1 s; 42-131 cuts/min; median 0.6-1.1 s | about 33 shots/min, median 1.4 s; same wide/medium framing held for 3-5 s |
| Camera | mostly face/fist close-ups, dutch tilt, low and high angles, whips, punch-ins | eye-level, characters small, no tilt |
| Light | night/dusk, rim light, glows; mean luminance 0.33, 21% dark pixels, saturation 0.47 | flat daylight; mean 0.62, 3% dark, saturation 0.29 |
| Faces/hair | angry brows, open mouths, sculpted layered hair with colour streaks | blank faces, hair caps, stiff arms-out poses |
| FX | sparks, aura, shockwave, impact flashes | none |
| Sets | dense (shelves, crowds, stadium, signs) | sparse, blob trees |
| Story | narrated second-person, escalating stakes, hook in the first seconds | clear 3 acts, low stakes, little action |
| Sound | -14 LUFS, expressive voice, strong music | -16 LUFS, flat TTS |

Main finding: the gap is art direction (camera, light, faces, FX, sets), not the renderer. Wall time is the real limit: Cycles on the 3060 is about 5.7 s/frame at 540x960; 720x1280 at 30 fps would be about 6.3 h per film minute (about $0.45 at $0.07/h, but slow). Plan to try EEVEE for iteration and maybe finals.

## 2. Phases (by impact per effort), each with a measured gate
**Phase 0 - metrics harness (first).** `tools/ref_metrics.py` (extends `look_compare.py`): cut rate, median shot length, luminance/dark/saturation, LUFS, FX-frame fraction; shot scale/roll/pitch from our camera telemetry; refs hand-labelled once (about 20 frames x 14 videos) into `docs/ref_targets.json`. Gates for all phases: cuts/min >= 45; median shot <= 1.1 s; >= 55% shots with face >= 25% of frame height; >= 25% shots with |roll| >= 8 deg; >= 30% with |pitch| >= 15 deg; mean luminance 0.28-0.40; dark pixels 15-28%; saturation 0.40-0.55; FX frames >= 15% and >= 1 per action beat; -14 +-1 LUFS; 720x1280 at 30 fps. Tune once labels exist.

**Phase 1 - story and shot-per-beat grammar (no render cost).** `rbx_story.py` / `rbx_screenplay.py`: second-person narrator, hook within 2.5 s, 4-6 escalating beats with intensity 1-5, five premise templates (underdog, rescue, betrayal, competition, transformation), validators for escalation every 15 s and narration rate (measure refs by ASR first). `rbx_cine.py`: each narration sentence becomes 2-4 shots (subject CU, insert, reaction, at most one wide per location); new types `ecu`, `insert_hand`, `dutch_cu`, `low_hero`, `high_weak`, `whip`, `punch_in`; static dutch roll; shots clamped to 0.5-1.3 s; impact punch-in plus shake; axis (180-degree) check in `validate`. Test: plan-only telemetry gates, then Workbench clay render at 270x480 on CPU, then a 1 fps sheet next to the ref sheet.

**Phase 2 - in-Blender look.** Wire `rbx_look.py` into `render_film.py` (code is in, not yet tested in a real render): moods per beat (night, dusk, storm, neon), key + rim + coloured fill, emissive practicals, mist pass for fog, compositor glare, grade last. Add an EEVEE path; benchmark 10 frames EEVEE vs Cycles. Gate: luminance/dark/saturation in band; face-region luminance >= 0.35.

**Phase 3 - expressive faces and poses.** `rbx_char.py` `EXPR`: stronger V-brows, wide eyes, shout mouth with teeth, gritted teeth, smirk, anger vein, sweat, tears; intensity 0-1 from the beat; head tilt and gaze in close-ups; bent-elbow fist/guard poses in `rbx_perform`/`rbx_bake`. Gate: >= 4 distinct expressions per minute, every CU non-neutral, human review sheet.

**Phase 4 - FX (`renderers/blender/rbx_fx.py`, new).** Impact flash, shockwave ring, aura shell, sparks (deterministic instances, no particle sim), speed lines, dust. Triggered by perf events plus Phase 1 punch-ins. Clamp indirect light to avoid fireflies. Gate: FX-frame fraction, >= 1 per action beat.

**Phase 5 - sound and captions.** Loudness -14 LUFS (true-peak gate kept), music bed with sidechain duck, whoosh/hit/riser SFX (CC0), per-line narrator pace/pitch (Piper is limited; a better TTS is the user's choice), bold word-by-word accent captions. Gate: LUFS, SFX on >= 80% of impacts, ASR check.

**Phase 6 - sets and crowds (needs assets).** Kits for arena/stadium, night street, school hall, shop interior with a density rule; instanced crowds; CC0 kits (Kenney, Poly Haven), licence checked per kit. Gate: dressed-pixel fraction in wides.

**Phase 7 - hair and outfits.** Layered strand cards or curves with colour streaks in `rbx_hair.py`; outfit texture variants. Gate: human review of a CU sheet.

**Phase 8 - final format.** 720x1280 at 30 fps last (about 2.2x render cost); render one 10 s GPU slice first.

## 3. Cheap-test ladder (every phase)
1. Plan/telemetry gates, no render. 2. Clay Workbench 270x480 on CPU. 3. One keyframe per shot at final look (CPU, low spp, denoise). 4. 10 s GPU slice. 5. Full render on Vast in resumable chunks of 30 min or less; always delete the instance.

## 4. Code only vs external
Code only: phases 0-5 (except better TTS and SFX files), 8. External: CC0 SFX/music, set kits, possibly hair meshes, possibly a better TTS, about 1 h of hand labelling.

## 5. Risks
Gaming the metrics (fast cuts on weak frames look worse: keep the human sheet review); rapid cuts break screen direction; dark grade plus x264 can band and hide faces (use crf <= 16 and the face-luminance gate); EEVEE may not run on the rented GPU (fallback Cycles, slow); face detectors fail on blocky faces so scale/dutch targets rest on hand labels; asset licences; 14 references is a narrow genre sample; earlier `str.replace` patches failed silently, so keep match-count asserts.

Not checked: whether `engine/src` (three.js) has reusable pieces; whether `rbx_subs` already does accent-colour captions; EEVEE speed is an estimate.
