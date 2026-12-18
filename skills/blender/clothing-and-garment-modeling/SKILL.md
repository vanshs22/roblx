---
name: clothing-and-garment-modeling
description: Garments with thickness, seams, stitching, collars, cuffs, pockets, zippers, folds and fabric shaders. Use for any top/bottom/shoe.
---

# clothing-and-garment-modeling

**Purpose.** Consistent garment construction and cloth shading.

**Invoke when.** New garment type or clothing change.

## Required inputs
look: top, bottom, shirt/sleeve/accent/pants/shoes colours, sleeve_stripes, pant_stripes, belt.

## Workflow
1. `rbx_cloth.torso/arm/leg` add layered trim (rib hem, zipper teeth, stitches, welt pockets, collar, hood, drawstrings, cuffs, sneaker soles/laces).
2. `rbx_cloth.fabric` shader: weave/rib bump, masked fold bands, roughness breakup, dye variation.
3. `rbx_cloth.join` applies bevel then merges trim into the limb block so trim cannot detach in animation.

## Technical constraints
- Offsets 1-2 mm embedded or >=1 mm apart: no coplanar faces.
- Garments parent to the limb block (rig deformation = rigid).

## Reusable modules
- `renderers/blender/rbx_cloth.py`

## Expected outputs
joined garment meshes with fabric materials.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `clothing`, `materials`
- tests: `tests/blender/qa_character.py`, `tests/blender/test_rbx_char.py`

## Common failure modes
- Z-fighting at soles/dashes (fixed by embedding).
- Bevel not applied before join (tri blow-up).

## Quality acceptance
- qa_check: 0 unclassified findings.
- Cuffs/hem/zipper stay attached through walk/run.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: clothing: offset layers, thickness
- EL4CTEO/blender-skills: pbr-materials: fabric sheen/roughness
