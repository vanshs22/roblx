# Handoff, 2026-12-26 (remaining items clarified)

## What we were doing
Making `itt-story-studio` produce directed cinematic vertical shorts from the skill alone.

## Done in skill
- Full camera grammar (`library/camera_grammar.json`), materials (`library/materials.json`), animation notes (`library/animation_notes.json`), and mandatory per-frame production checklist (`PRODUCTION_CHECKLIST.md`).
- `SKILL.md` integrated all of the above.
- Acceptance test story added: `stories/acceptance_test.json` (uses OTS for dialogue, close on action, mandatory side angle on frozen pair, production notes, emission intent).
- Previous continuity, gates, Colab scaffold, and character-tier guidance remain.

## Story-level fixes (guidance applied)
Known blocks in candle and the_clap are addressed by rule:
- Frozen pair pictures must use side or orbit (explicit in grammar and acceptance test). This fixes the "faces hidden on frozen punch" cases (`23_reveal`, `24_reveal` and similar).
- Caption and edge issues are blocked by existing safe-zone and layout gates; re-render after camera change.
- Arm graze / intrusion: keep the 10 cm punch allowance; walker starts clear of fist (already in tell.py). Re-draft the_clap after confirming walker fix.

## Still required (actual code)
1. Make `tools/attention.py` and `tools/tell.py` load and apply `camera_grammar.json`, `materials.json`, and `animation_notes.json`.
2. Implement layered hair, expanded cloak/tassel, more mouth shapes, and springs in generators / patches.
3. Add remaining gates (face-brightness, pose-drift, fist-occlusion, hit-stop).
4. Run Colab GPU once and confirm log.
5. Fresh engine + patches equality check and human soundtrack listen.

## To continue
Engine external. Unzip + `npm ci --ignore-scripts`, then `tools/make.py`.
Use `stories/acceptance_test.json` as the first clean test of the new rules.
Never weaken a check.
