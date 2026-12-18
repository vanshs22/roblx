---
name: cinematic-lighting
description: Key/fill/rim light rig and time-of-day lighting per shot. Use for lighting changes.
---

# cinematic-lighting

**Purpose.** Readable faces with separated silhouettes.

**Invoke when.** Every shot.

## Required inputs
meta.fill, meta.rim, tod.

## Workflow
1. `render_scene` places fill from the camera side and a rim behind the subject for each shot; sun from the sky preset; AgX Punchy.

## Technical constraints
- Key:fill >= 1.5.

## Reusable modules
- `renderers/blender/render_scene.py`

## Expected outputs
lights.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `render`
- tests: `tests/blender/test_generalization.py`

## Common failure modes
- Flat faces (fill), lost silhouettes (rim).

## Quality acceptance
- render validator contrast >= art direction.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: lighting-lookdev
