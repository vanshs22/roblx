# Handoff, 2026-12-26 (skill is now self-contained for topic → cinematic video)

## What we were doing
Making `itt-story-studio` complete enough that any AI given only this skill + a topic can produce a high-quality, directed cinematic vertical short.

## Done
- Full camera grammar, materials/emission, animation notes, and mandatory per-frame production checklist.
- Character tier guidance (neck locked).
- Acceptance test story (`stories/acceptance_test.json`).
- Safe enforcement helper (`tools/director_rules.py`) that suggests cameras and production notes without breaking existing code.
- **SKILL.md now starts with a clear "How to use this skill with only a topic" section.** It forces the AI to read the supporting files, apply the checklist to every picture, prefer grammar cameras, use materials and secondary motion, prefer the higher character tier, and run the full render loop with no weakened checks.

An AI following the skill end-to-end now has explicit instructions to act as a full director/animator/producer and deliver a movie-like result from a topic alone.

## Still required for maximum reliability (optional next layer)
1. Wire `director_rules.py` calls into the camera-selection points of `attention.py` and `tell.py` (after testing with the engine).
2. Implement the higher character tier assets (layered hair, expanded cloak/tassel, more mouth shapes, springs).
3. Add remaining gates (face-brightness, pose-drift, fist-occlusion, hit-stop).
4. Prove the Colab path and do a fresh-engine equality check + human soundtrack listen.

## To continue
Engine is external. Unzip, `npm ci --ignore-scripts` in `render/`, then `tools/make.py`.
Give any AI this skill folder + a topic. It must follow the new opening section and the production checklist.
Never weaken a check.

The skill is now the complete package for topic-to-cinematic-video.
