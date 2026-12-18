---
name: environmental-props-and-set-dressing
description: Prop catalog (benches, hydrants, lamps, desks, beds, stalls, banners, hoops, vans...) and the Dresser that places props by tag, free space, actor paths and camera corridors. Use to fill any set.
---

# environmental-props-and-set-dressing

**Purpose.** Dressing is deterministic and story-aware: nothing blocks the action.

**Invoke when.** After a kit shell exists.

## Required inputs
Dresser(x, region), prop name or tag, count.

## Workflow
1. `rbx_props.CATALOG[name]=(builder, footprint, tags)`; `prop` decorator builds at origin then moves.
2. `rbx_dress.Dresser.place/line/cluster/fill` check keep-outs: `loc.paths` (actor motion) and `loc.cams` (camera positions).
3. `render_scene` fills `loc.cams` and `loc.paths` from the shots before building.

## Technical constraints
- Props never inside actor paths or within 1.6 m of a camera.
- Every prop has a footprint.

## Reusable modules
- `renderers/blender/rbx_props.py`
- `renderers/blender/rbx_dress.py`
- `renderers/blender/rbx_clear.py`

## Expected outputs
placed prop objects.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `camera_clearance`, `set_density`
- tests: `tests/blender/test_skills.py`, `tests/blender/test_environment.py`

## Common failure modes
- Van blocking the camera (fixed by clearance).

## Quality acceptance
- No prop intersects a camera ray.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- arjun988/blender-skills: prop-artist
