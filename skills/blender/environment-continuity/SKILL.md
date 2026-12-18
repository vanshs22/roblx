---
name: environment-continuity
description: Keep a location identical across cuts (kit, seed, time of day, dressing) and actors consistent between shots. Use when one location appears more than once.
---

# environment-continuity

**Purpose.** Same place looks the same every time.

**Invoke when.** Multi-shot scenes.

## Required inputs
scene JSON.

## Workflow
1. Locations are built once, shots reference them by id.
2. `rbx_scene_qa.continuity` checks kit/seed/tod stability, actor position jumps between shots at the same location.

## Technical constraints
- No teleporting actors within a location unless a cut moves them with a vel path.

## Reusable modules
- `renderers/blender/rbx_scene_qa.py`
- `renderers/blender/render_scene.py`

## Expected outputs
continuity report.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `continuity`
- tests: `tests/blender/test_skills.py`, `tests/blender/test_environment.py`

## Common failure modes
- Actor jumps across the set between shots.

## Quality acceptance
- continuity() clean on the final story.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: scene-assembly
