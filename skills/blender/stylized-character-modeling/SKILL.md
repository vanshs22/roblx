---
name: stylized-character-modeling
description: Build the blocky R6 stylized body: bevelled rigid limbs, torso, head superellipsoid, retargetable rig proportions. Use when changing body construction.
---

# stylized-character-modeling

**Purpose.** Consistent chunky Roblox silhouette with one rigid block per limb.

**Invoke when.** Any change to body parts, proportions or bevels; every character build.

## Required inputs
armature (UAL 65-bone import), look v2, root empty.

## Workflow
1. `rbx_char.reproportion` rescales bones keeping directions so UAL clips retarget by rotation.
2. `rbx_char.build` makes head, torso, one `zoned_box` per limb (clothing zones painted along the block), parents each to a bone.
3. Bevel via `_finish` (art direction `bevel_m` 0.012), smooth shading with angle limit.

## Technical constraints
- Absolute world heights: build with root at z=0, move root afterwards.
- One block per limb; trim is joined into it (`rbx_cloth.join`).
- Root scale (`look.height`) is the only height control.

## Reusable modules
- `renderers/blender/rbx_char.py`

## Expected outputs
dict(parts, arms, legs, base_z, face...) with all meshes parented to bones.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `silhouette`, `rig`, `grounding`
- tests: `tests/blender/test_rbx_char.py`, `tests/blender/test_grounding.py`, `tests/blender/test_cast.py`

## Common failure modes
- Limbs built at raised root (hover): build at z=0.
- Slimmer-than-torso limbs open gaps: limb scale >=1.0.

## Quality acceptance
- Feet on floor +-2 cm in every clip.
- Head/body ratio inside art direction.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: hardsurface-modeling: bevel + angle limit
- arjun988/blender-skills: chibi/cartoon shape language
