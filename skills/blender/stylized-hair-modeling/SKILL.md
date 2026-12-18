---
name: stylized-hair-modeling
description: Layered lens-ribbon hair with volume, lock variation and per-style silhouettes. Use for any hairstyle.
---

# stylized-hair-modeling

**Purpose.** Same validated hair workflow for every character.

**Invoke when.** Any character with hair; new hairstyle.

## Required inputs
look.hair {style, color}; head dimensions.

## Workflow
1. `rbx_hair` fits locks to a superellipsoid head: underlayer, top layer (narrower staggered locks), temple bridge, fringe, side locks, flyaways, style extras (curly/bun/ponytail/buzz).
2. Lock width/droop/curl jitter seeded per character; normals recalculated; SUBSURF 1.
3. Hair material: roughness 0.55, sheen, no plastic gloss.

## Technical constraints
- Hair is one mesh; never below crown; stays attached through bone parenting (no head intersection in motion).
- Hair-roughness inside art direction range.

## Reusable modules
- `renderers/blender/rbx_hair.py`

## Expected outputs
hair mesh parented to Head.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `hair`, `materials`
- tests: `tests/blender/test_rbx_char.py`, `tests/blender/test_generalization.py`, `tests/blender/qa_character.py`

## Common failure modes
- Inside-out lock islands (normals recalculated).
- Cap over tall hair (design drops cap).
- Bald-looking short styles: volume check requires hair >= head width except buzz.

## Quality acceptance
- Hair centred, reaches crown, has volume.
- Front/side/back inspected at full resolution.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: hair-grooming: stylized-mesh option, taper
- arjun988/blender-skills: stylized-style: chunky clumps
