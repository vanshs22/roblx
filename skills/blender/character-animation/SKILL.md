---
name: character-animation
description: Clip playback, per-actor NLA pin, rigid-limb pose correction and grounding. Use for any motion.
---

# character-animation

**Purpose.** Correct, grounded motion for blocky characters.

**Invoke when.** Any shot with moving characters.

## Required inputs
actor clip (UAL), phase/peak, arms_down.

## Workflow
1. `render_scene` pins each actor clip frame with an NLA strip (frame_set is global).
2. `rbx_char.arms_down` swings rigid limbs toward hanging, then lifts the rig so the lowest foot touches the floor (pose-and-placement aware, only pushes up so jumps keep air).
3. `peak_frame` finds the extension frame by measurement.

## Technical constraints
- Floor = root z; recomputed every call (no stale height).

## Reusable modules
- `renderers/blender/rbx_char.py`
- `renderers/blender/render_scene.py`

## Expected outputs
posed rig per frame.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `grounding`, `animation`
- tests: `tests/blender/test_grounding.py`, `tests/blender/test_generalization.py`

## Common failure modes
- Crouching clips bury soles (lift fixes).

## Quality acceptance
- No foot below floor in any clip; locomotion feet within 12 cm of floor.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: animation: check first/last/extreme frames
