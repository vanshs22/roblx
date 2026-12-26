# Handoff, 2026-12-26 (full plan guidance added)

## What we were doing
Making `itt-story-studio` good enough that a cheap AI can produce a directed, engaging vertical story video (45-65 s) from the skill alone, on the third-party ITT "Town" engine. Character proportions are approved: do not change the neck.

## Reference analysis (completed)
All 9 videos in the Drive folder analyzed (frames every 3 s). Camera patterns and character gap documented. Rules now live in `SKILL.md`, `library/camera_rules.json`, and `CHARACTER_TIER.md`.

## Done (skill guidance)
- Camera language section in `SKILL.md` (mandatory beat → preferred camera).
- `library/camera_rules.json` with explicit mappings (dialogue, emotion, reveal, action, frozen_pair, opening, crowd) and hard constraints.
- `CHARACTER_TIER.md` with target recipes for layered hair, expanded cloak, accessories, face shapes, and required gates.
- `SKILL.md` updated to point to both new files and to require their use for directors and cast.
- Previous work: tell.py continuity, caption safe zone, frozen punch handling, Colab scaffold, etc.

## Still required for the skill to be "good enough" for a cheap AI
These are the remaining implementation items. Guidance is now in the skill; the tools and generators still need the actual code changes.

1. **Director enforcement in tools**
   - Update `tools/attention.py` and `tools/tell.py` to read `library/camera_rules.json` and prefer/enforce the beat-to-camera mapping.
   - Default frozen pairs to side angle.
   - Add a camera-intent suggestion when a line has no explicit camera.

2. **Character tier implementation**
   - Add layered hair recipes (volume + flow strands, loose/spring) in generators or engine_patches.
   - Expand cloak recipes (tassel/embroidery) and ensure they pass fit gate.
   - More mouth shapes + cheek-puff in face system.
   - Accessory placement helpers that pass fit gate.

3. **Open picture bugs (still block clean renders)**
   - Candle: `12_sign` (caption/edge), `21_reveal` (arm intrusion), `23/24_reveal` (faces hidden — side angle now recommended).
   - the_clap: 6 cm graze on `11_reveal`.

4. **Remaining gates and polish**
   - face-brightness, pose-drift, fist-occlusion, hit-stop, cloak/hair springs, eye-glow, 16+ crowd, `art_direction` schema.

5. **Pipeline proof**
   - Run Colab GPU at least once and confirm `log.txt`.
   - Verify fresh engine zip + patches produces the same video.
   - Human listen of finished soundtrack.

6. **Acceptance test story**
   - New short story that deliberately requires character-to-character swings, a push-in, a side-angle frozen pair, and the higher character tier.

## To continue
- Engine still external. Unzip, `npm ci --ignore-scripts` in `render/`, then `tools/make.py` copies patches.
- Story → video path unchanged: tell.py → reshoot.py --hd --final → soundtrack → finish → video_qa.
- Never weaken a check to make it pass.

The skill now contains the full director and character-tier guidance. The next concrete work is coding the enforcement into `attention.py` / `tell.py` and the character generators.
