---
name: character-interactions
description: Procedural gestures and turns for actions missing from the clip set: block, point, carry, give/receive, wave, cheer, fall, guard, shrug, shortest-arc turn.
---

# character-interactions

**Purpose.** Multi-character acting beyond stock clips.

**Invoke when.** Scene actor has `gesture` or `yaw_end`.

## Required inputs
actor.gesture (name), actor.yaw_end (deg).

## Workflow
1. `rbx_anim.GESTURES` maps gesture -> {side:(pitch,spread)}; `render_scene` passes it to `arms_down(pose=...)`.
2. `rbx_anim.yaw_at` interpolates turns by shortest arc with ease.

## Technical constraints
- Pitch 0 hang, 90 forward, 180 overhead; body clip comes from CLIPS.

## Reusable modules
- `renderers/blender/rbx_anim.py`
- `renderers/blender/rbx_char.py`

## Expected outputs
arm directions on rigid limbs.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `animation`
- tests: `tests/blender/test_generalization.py`, `tests/blender/test_skills.py`

## Common failure modes
- Arm crossing torso on guard (spread param).

## Quality acceptance
- Arm direction measured equals commanded pitch within 8 deg.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: animation: extremes
- arjun988/blender-skills: animation principles
