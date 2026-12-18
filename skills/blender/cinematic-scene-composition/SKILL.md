---
name: cinematic-scene-composition
description: Camera director: shot grammar, framing, coverage. Use for every shot list.
---

# cinematic-scene-composition

**Purpose.** No empty wides, no repeated angles, no cropped heads, no cameras facing walls.

**Invoke when.** Planning or auditing shots.

## Required inputs
actors, positions, heights.

## Workflow
1. `rbx_camdir.toward_cam/establish/two_shot/group/dirty_single/low_angle/track/cutaway` build cameras.
2. `rbx_camdir.validate` checks look direction, cropping, caption band, repetition, variety.

## Technical constraints
- Camera look direction within 62 deg of +Y.
- Faces stay above the 14% caption band.
- >=3 shot types per 5 shots; at least one close/reaction per scene.

## Reusable modules
- `renderers/blender/rbx_camdir.py`
- `renderers/blender/rbx_cam.py`

## Expected outputs
camera dicts.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `camera_clearance`, `composition`, `shot_variety`
- tests: `tests/blender/test_skills.py`, `tests/blender/test_director.py`

## Common failure modes
- Repeated centred framing.

## Quality acceptance
- validate() empty on every director plan.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- arjun988/blender-skills: cinematography
