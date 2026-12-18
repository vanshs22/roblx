---
name: camera-cinematography
description: Character-aware camera framing: shot type -> position, target, lens, DOF; framing validator. Use for every shot.
---

# camera-cinematography

**Purpose.** Every shot framed by the same rules.

**Invoke when.** Generating or checking any camera.

## Required inputs
actor pos, yaw, height scale, shot type (wide/medium/close/ots), side angle.

## Workflow
1. `rbx_cam.frame` solves distance from lens and the fraction of the body to show; DOF = subject distance.
2. `rbx_cam.check` projects head/feet through the camera and reports cropping.
3. `rbx_qa.subject_in_frame` repeats the check on the real scene camera and real mesh.

## Technical constraints
- Sensor 36 mm on the long side.

## Reusable modules
- `renderers/blender/rbx_cam.py`
- `renderers/blender/rbx_qa.py`

## Expected outputs
camera dict.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `framing`
- tests: `tests/blender/test_skills.py`, `tests/blender/test_generalization.py`

## Common failure modes
- Head cropped on tall characters (height-aware).

## Quality acceptance
- No framing problems for any height scale.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: camera-framing
