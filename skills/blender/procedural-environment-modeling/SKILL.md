---
name: procedural-environment-modeling
description: Build facades, buildings, rooms and sets from reusable builders: recessed windows, frames, balconies, railings, doors, stairs, roofs, rows, towers, room shells. Use for any new environment kit.
---

# procedural-environment-modeling

**Purpose.** Detail comes from builders, not hand placement; every kit reuses them.

**Invoke when.** Writing or extending a kit.

## Required inputs
kit preset name, seed, time of day, loc dict.

## Workflow
1. `rbx_arch.facade(...)` builds a storey stack with recessed windows, frames, mullions, sills, balconies, railings, awnings, signs, doors, steps and roof details in 5 styles.
2. `rbx_arch.row()` produces varied street rows; `tower`/`gate_arch` for castles.
3. `rbx_rooms.shell()` builds a cut-away room (floor, walls, skirting, ceiling, windows, lights).
4. Register a kit with `@kit` in `rbx_world.py` / `rbx_rooms.py`, add it to `asset_registry/registry.json` with `preset`.

## Technical constraints
- Batches merge boxes per material (one mesh per material) to keep builds fast.
- Facades face -Y; cameras look +Y.
- Interior rooms omit the front wall.

## Reusable modules
- `renderers/blender/rbx_arch.py`
- `renderers/blender/rbx_world.py`
- `renderers/blender/rbx_rooms.py`
- `renderers/blender/rbx_kits.py`

## Expected outputs
bpy objects list for the location.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `environment`, `set_density`
- tests: `tests/blender/test_skills.py`, `tests/blender/test_environment.py`

## Common failure modes
- Flat window panes with no recess.
- Camera inside a wall (camera_clearance).

## Quality acceptance
- All 40 kits build at stage 8 in Blender 5.3.1.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: hardsurface-modeling
- InvincibleXray/blender-3d-asset: 8-stage layering
