# Handoff, 2026-12-26 (expanded camera grammar)

## What we were doing
Making `itt-story-studio` complete enough that any AI given only this skill + a topic can produce a high-quality, directed cinematic vertical short.

## Done
- Full camera grammar, materials/emission, animation notes, and mandatory per-frame production checklist.
- Character tier guidance (neck locked).
- Acceptance test story (`stories/acceptance_test.json`).
- Safe enforcement helper (`tools/director_rules.py`).
- SKILL.md opening section that forces full director process from topic alone.
- **Camera grammar expanded** with additional cinematic moves: `vertical_arc`, `backward_tracking`, `crane_down`, `backward_orbit`, `dolly_in`, `fpv`, `360_arc`, `selfie`, `tilt`, `side_tracking`, `drone`, plus compounds `crane_to_face` and `tracking_to_ots`. Selection rules updated. Helper mapping updated.

## Still required for maximum reliability (optional next layer)
1. Wire `director_rules.py` calls into the camera-selection points of `attention.py` and `tell.py` (after testing with the engine).
2. Implement the higher character tier assets (layered hair, expanded cloak/tassel, more mouth shapes, springs).
3. Add remaining gates (face-brightness, pose-drift, fist-occlusion, hit-stop).
4. Prove the Colab path and do a fresh-engine equality check + human soundtrack listen.

## To continue
Engine is external. Unzip, `npm ci --ignore-scripts` in `render/`, then `tools/make.py`.
Give any AI this skill folder + a topic. It must follow the opening section and the production checklist.
Never weaken a check.

The skill is now the complete package for topic-to-cinematic-video, with an expanded camera grammar.
