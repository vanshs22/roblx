---
name: procedural-vegetation-and-landscaping
description: Trees (oak, pine, poplar, blossom, bush), hedges, grass, flower beds, rocks, mushrooms, forests and terrain. Use for any outdoor environment.
---

# procedural-vegetation-and-landscaping

**Purpose.** Natural elements look like the reference from several angles.

**Invoke when.** Any exterior or fantasy kit.

## Required inputs
species, position, scale, seed.

## Workflow
1. `rbx_nature.tree()` builds species with distinct silhouettes; `rbx_kits.tree_at` places them.
2. `rbx_world.fantasy_forest`, `garden`, `mountain` compose them with rocks/mushrooms.
3. Check from 3 camera angles in the scene QA.

## Technical constraints
- No two trees in a row identical (scale/seed jitter).
- Trees stay out of camera and actor corridors (dresser keep-outs + `rbx_clear`).

## Reusable modules
- `renderers/blender/rbx_nature.py`
- `renderers/blender/rbx_world.py`
- `renderers/blender/rbx_dress.py`

## Expected outputs
tree/bush/rock objects.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `environment`
- tests: `tests/blender/test_skills.py`, `tests/blender/test_environment.py`

## Common failure modes
- Lollipop trees: tested with multi-angle render.

## Quality acceptance
- >=3 species silhouettes distinct.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- arjun988/blender-skills: landscape-artist
