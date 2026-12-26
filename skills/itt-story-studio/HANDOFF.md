# Handoff, 2026-12-26 (full production plan guidance implemented)

## What we were doing
Making `itt-story-studio` good enough that a cheap AI can produce directed, cinematic vertical story videos (45-65 s) from the skill alone on the third-party ITT engine. Character neck proportions stay locked.

## Full plan now in the skill
The following guidance files and sections were added and integrated into `SKILL.md`:

- `library/camera_grammar.json` — full movements, compounds, selection rules, framing.
- `library/materials.json` — roughness/metalness, emission (lantern, eye, magic, weapon), bloom, rim, lighting presets, procedural variation.
- `library/animation_notes.json` — secondary motion (hair/cloak/tassel), anticipation, hit-stop, follow-through, per-frame rules.
- `PRODUCTION_CHECKLIST.md` — mandatory 7-point per-frame checklist (character, camera, background/objects, materials/lighting, 3D-ness, animation, continuity).
- `SKILL.md` updated with new shared-systems entries, camera grammar enforcement, materials, animation thinking, and the production checklist as required steps.
- Previous: `library/camera_rules.json`, `CHARACTER_TIER.md`, continuity rules, gates, Colab scaffold.

Director tools are instructed to prefer or invent from the grammar, apply materials and emission, declare secondary motion, and enforce the checklist before any still or render.

## Still required (code and proof, not just guidance)
1. **Tool enforcement**
   - Make `tools/attention.py` and `tools/tell.py` actually load and apply `camera_grammar.json`, `materials.json`, and `animation_notes.json`.
   - Auto-suggest or insert camera intent when a line has none.
   - Default frozen pairs to side/orbit.

2. **Character and asset implementation**
   - Layered hair, expanded cloak with tassel, accessory recipes that pass fit/turnaround gates.
   - More mouth shapes and cheek-puff.
   - Springs for hair/cloak/tassel where the engine allows.

3. **Open picture bugs**
   - Candle story blocks and the_clap graze still need fixing in the stories or skill rules.

4. **Remaining gates**
   - face-brightness, pose-drift, fist-occlusion, hit-stop implementation, eye-glow check, 16+ crowd.

5. **Pipeline proof**
   - Run Colab GPU and confirm `log.txt`.
   - Fresh engine + patches equality check.
   - Human listen of soundtrack.
   - New acceptance test story that uses the full checklist, grammar, materials, and character tier.

## To continue
- Engine still external. Unzip, `npm ci --ignore-scripts` in `render/`, `tools/make.py` copies patches.
- Story → video path unchanged.
- Never weaken a check to make it pass.

The skill now contains the complete movie-like production guidance (camera grammar, materials/emission, animation thinking, and mandatory per-frame checklist). Next work is coding the enforcement into the tools and generators.
