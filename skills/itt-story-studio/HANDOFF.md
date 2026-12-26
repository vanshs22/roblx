# Handoff, 2026-12-26 (updated after full reference analysis)

## What we were doing
Making `itt-story-studio` good enough that a cheap AI can produce a directed, engaging vertical story video (45-65 s) from the skill alone, on the third-party ITT "Town" engine. Character proportions are approved: do not change the neck.

The last two requests:
1. Implement an "architectural upgrade" document (cinematic camera, VFX, audio, hard QA gates).
2. Use a Google Colab GPU for rendering.

## Reference analysis (completed)
All 9 videos in the Drive folder were downloaded and frames extracted every 3 seconds (~380 frames). Representative sequences reviewed for character style, camera language, cuts, captions, and production.

**Findings:**
- References are classic-to-elevated Roblox vertical shorts: blocky bodies, simple expressive faces, stronger hair detail in some, bold captions, fast motivated cuts.
- Camera patterns: strong close/medium-close preference; character-to-character (OTS or short swings) for dialogue; push-ins or holds for emotion/reveal; dynamic low/dutch/orbit for action; rare wide establishing; openings usually tighter.
- Target image style (semi-human proportions under clothes + Roblox-readable face + detailed flowing hair/cloak/accessories) is a step above most references. Character tier upgrade is still needed.
- These patterns are now written into `SKILL.md` under "Camera language (derived from full analysis...)".

## Done
- `tell.py`: blocks unknown move names; accepts shot-name and mood aliases; places people itself; keeps a frozen punch across pictures; starts a later walker clear of the frozen fist.
- Picture: night windows, curved flame, Roman numerals on the clock, period crowd, blue rim in frozen time, lantern no longer hides the face, over-the-shoulder camera keeps the head in frame.
- Sound and captions: silence at the freeze, captions kept in the safe zone (and checked).
- Checks: a cut that shows the same view is reshot; pace is judged once on the joined film.
- Gate change to know about: up to 10 cm of arm contact is allowed for an intended punch.
- `stories/moon.json` and `slow.json` were edited; `stories/the_clap.json` is a new unseen test story.
- Colab GPU worker: `colab/itt_gpu.ipynb`, `tools/colab.py`, `tools/colab_job.py`. Steps are in `SKILL.md`.
- Camera language rules and character-style tier guidance added to `SKILL.md` from the reference analysis.

## Left
1. **Candle story: 4 pictures still blocked** in the last HD render (video QA itself: 0 faults).
   - `12_sign`: caption crosses the face; the candle is cut by the edge of the picture.
   - `21_reveal`: the rival's arm goes 10 cm into his own body.
   - `23_reveal`, `24_reveal`: faces hidden on the frozen punch (we see backs). Likely fix in the skill: film a frozen pair from the side (now explicit in camera language).
2. **the_clap: one 6 cm own-arm graze** (`11_reveal`). Not fully re-drafted after the last walker fix.
3. **Colab: never run yet.** GPU use and speed are unproven. A candle job (5 parts, made before any fix for item 1) and the notebook are in the Drive folder `itt_jobs`. Next: the user opens `itt_gpu.ipynb`, picks a GPU, runs all; then read `itt_jobs/out/candle_gpu1/log.txt`. Delete `old_do_not_use.ipynb`.
4. **From the upgrade document, not done:** face-brightness gate, pose-drift gate, 16+ crowd gate, fist-occlusion metric, hit-stop on the punch, break-freeze clip, iris gradient, cloak/tassel/hair springs, cheek-puff and more mouth shapes, eye-glow check, `art_direction` schema.
   - Not possible on this machine: ElevenLabs voices (paid key), Blender-made models.
   - Tried and rejected: AgX tone mapping (washed out).
5. **Never checked:** that a fresh engine zip plus `engine_patches/` gives the same video; the sound has not been listened to (a person has to).
6. **Next concrete skill work (from analysis):**
   - Implement the camera-language rules more deeply in `tools/attention.py` and `tools/tell.py` (auto-suggest or enforce by beat type).
   - Build the higher character tier (layered hair, improved cloak/accessory recipes, more mouth shapes) that can approach the target image while staying engine-compatible.
   - Add face-brightness and related gates.
   - Test a new story that deliberately uses character-to-character swings and push-ins.

## To continue
- The engine is not in this repository (third-party, licence unknown). Unzip your copy, run `npm ci --ignore-scripts` in `render/`. `tools/make.py` copies `engine_patches/` into it.
- Story to video: `python3 tools/tell.py stories/candle.json <engine> --voices <voices>`, then `python3 -I tools/reshoot.py <engine> <engine>/candle <name> --hd --final`, `tools/soundtrack.py`, `tools/finish.py`, `tools/video_qa.py`.
- A full HD render takes about 2 hours on 4 CPUs. Finished shots are cached, so a restarted run continues where it stopped.
- Never weaken a check to make it pass.
