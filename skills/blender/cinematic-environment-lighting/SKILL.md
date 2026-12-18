---
name: cinematic-environment-lighting
description: Sun/key/fill/rim and interior area lights per time of day, with window glow and shadow softness. Use for every location.
---

# cinematic-environment-lighting

**Purpose.** Consistent lighting readable at 540x960.

**Invoke when.** Every location.

## Required inputs
time_of_day, interior/exterior.

## Workflow
1. Exterior: sun + sky from `build_world`.
2. Interior: `rbx_rooms.shell` adds area lights + window emission.
3. Check luminance spread in QA.

## Technical constraints
- No black frames, no blown frames.

## Reusable modules
- `renderers/blender/rbx_rooms.py`
- `renderers/blender/render_scene.py`

## Expected outputs
lights.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `composition`, `scene_render_frames`
- tests: `tests/blender/test_skills.py`, `tests/blender/test_environment.py`

## Common failure modes
- Interior too dark (QA luminance).

## Quality acceptance
- Mean luma 0.15-0.85.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: cinematic-lighting
