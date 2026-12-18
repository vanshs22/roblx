---
name: character-accessories
description: Parametric accessories: glasses, headphones, backpack, caps, duck hood/pendant, scarf, headband, bow, tie, beanie, earrings. Use when adding props to a character.
---

# character-accessories

**Purpose.** Identity-defining accessories from one dispatcher.

**Invoke when.** A look lists `accessories`.

## Required inputs
look.accessories [...] + colour keys (scarf_color, band_color, bow_color, tie_color, cap_color, pom_color, ear_color, duck).

## Workflow
1. `rbx_acc.apply(C, P, look, hc, hw, hh, hd, U, tz1, acc)` builds the accessory scaled to the (possibly resized) head and parents it to the right bone; returns False for legacy accessories handled in rbx_char.

## Technical constraints
- Head-attached accessories use head dimensions (hw,hh,hd), never hard-coded sizes.

## Reusable modules
- `renderers/blender/rbx_acc.py`

## Expected outputs
meshes parented to Head/Spine.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `hair`, `clothing`
- tests: `tests/blender/test_cast.py`, `tests/blender/test_generalization.py`

## Common failure modes
- Accessory buried by hair (generator avoids cap/beanie with voluminous hair).

## Quality acceptance
- Duck hood: hood+beak+eyes+pendant present.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- arjun988/blender-skills: character-artist: silhouette-defining props
