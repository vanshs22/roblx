# Handoff, 2026-12-26 (safe tool enforcement helper added)

## What we were doing
Making `itt-story-studio` produce directed cinematic vertical shorts from the skill alone.

## Done
- Full camera grammar, materials, animation notes, and mandatory per-frame production checklist integrated into `SKILL.md`.
- Acceptance test story: `stories/acceptance_test.json`.
- **Safe tool enforcement helper**: `tools/director_rules.py`.
  - Loads `camera_grammar.json`, `materials.json`, and `animation_notes.json`.
  - Provides `suggest_camera()`, `material_note()`, `animation_note()`, and `production_note()`.
  - Does not change existing behavior until called. Can be imported by `attention.py` or `tell.py` without risk of breaking current logic.
- Story-level frozen-pair side-angle rule documented.

## How to use the helper (safe integration)
In `attention.py` or `tell.py`, when a picture has no explicit camera or when building notes:
```python
from director_rules import suggest_camera, production_note
cam, intent = suggest_camera(beat_type, is_frozen=is_frozen_pair)
note = production_note(beat_type, is_frozen=is_frozen_pair)
```
Then prefer `cam` or attach `note`. Existing functions stay untouched until this is deliberately wired in.

## Still required
1. Wire the helper into `attention.py` / `tell.py` at the points where cameras are chosen (after testing).
2. Character tier assets (layered hair, expanded cloak, mouth shapes, springs).
3. Remaining gates (face-brightness, pose-drift, fist-occlusion, hit-stop).
4. Colab proof run, fresh-engine equality check, human soundtrack listen.

## To continue
Engine external. Unzip + `npm ci --ignore-scripts`, then `tools/make.py`.
Test with `stories/acceptance_test.json`.
Never weaken a check.

The skill now has both the full guidance and a safe, non-breaking helper for tool enforcement.
