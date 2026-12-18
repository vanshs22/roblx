---
name: procedural-vegetation
description: Organic trees (oak, blossom, poplar, pine, bush) with bent trunks, branches and displaced foliage clusters. Use for any tree/bush.
---

# procedural-vegetation

**Purpose.** Distinct silhouettes, never stacked spheres.

**Invoke when.** Park, street, school grounds, fantasy.

## Required inputs
species, seed, height.

## Workflow
1. `rbx_nature` builds trunk curve, branches, foliage clusters (displaced, per-cluster colour variation).

## Technical constraints
- Instances share nothing: seed per tree.

## Reusable modules
- `renderers/blender/rbx_nature.py`

## Expected outputs
tree meshes.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `environment`
- tests: `tests/blender/test_generalization.py`

## Common failure modes
- Sphere-ish foliage (displacement + cluster scatter).

## Quality acceptance
- >=3 distinct silhouettes per park scene.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: geometry-nodes/scatter (not used: Python mesh instead)
