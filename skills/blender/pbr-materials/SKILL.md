---
name: pbr-materials
description: Principled materials with sRGB->linear colour, bounded roughness, subsurface skin, sheen cloth, noise/bump variation. Use for any material.
---

# pbr-materials

**Purpose.** One material response for the house look.

**Invoke when.** Any new material.

## Required inputs
sRGB colour, roughness, coat, sheen.

## Workflow
1. `rbx_char.mat` converts sRGB, sets roughness/coat/sheen; `vary` adds noise colour breakup; skin gets subsurface.

## Technical constraints
- Base colour 0.01-0.95 linear; roughness 0.15-0.95.

## Reusable modules
- `renderers/blender/rbx_char.py`
- `renderers/blender/rbx_cloth.py`

## Expected outputs
materials.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `materials`
- tests: `tests/blender/test_generalization.py`

## Common failure modes
- Pure white/black albedo.

## Quality acceptance
- materials validator empty for every character.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: pbr-materials
