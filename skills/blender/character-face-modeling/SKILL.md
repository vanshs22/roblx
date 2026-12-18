---
name: character-face-modeling
description: Modelled ink face (eyes, brows, mouth, lids, tears) with 15 expressions, blinking, speech and gaze. Use for faces and expressions.
---

# character-face-modeling

**Purpose.** Readable acting at every distance without shape keys.

**Invoke when.** Face changes, new expressions, dialogue.

## Required inputs
look: eyes (classic/anime/dot), eye_gap, eye_s, brow_t, mouth_w; emotion; talk flag; gaze.

## Workflow
1. `rbx_char.face` builds eyes/brows/mouth sets per expression (all hidden alternatives stay hidden).
2. `set_face(rb, emotion, frame, talk, blink_seed, look_dir)` drives visibility/transform per frame: blink every ~3.5 s (also while talking), mouth cycling, eye tracking.

## Technical constraints
- Features embedded 2-4 mm into the face plane (no z-fight, no floating).
- Exactly one mouth visible at any time.

## Reusable modules
- `renderers/blender/rbx_char.py`

## Expected outputs
face parts + EXPR table (15).

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `face`
- tests: `tests/blender/test_rbx_char.py`, `tests/blender/qa_character.py`

## Common failure modes
- Brows sloping wrong way (tested).
- Hidden expression geometry flagged by QA (classified, excluded per expression).

## Quality acceptance
- Eyes symmetric and at 35-80% head height.
- All 15 expressions render distinct.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: facial-shapekeys: ARKit/viseme vocabulary, blink controller (implemented as modelled pieces)
- arjun988/blender-skills: character-artist: facial-topology proportions
