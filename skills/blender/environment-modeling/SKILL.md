---
name: environment-modeling
description: Staged (8-layer) procedural environments and reusable kits: school, residential, urban, shops, interior, park, sports, fantasy. Use for any location.
---

# environment-modeling

**Purpose.** Every location built to the same layered, varied standard.

**Invoke when.** New location or kit.

## Required inputs
location {kit, time_of_day, layer(1-8), seed}.

## Workflow
1. Stages: 1 blockout, 2 model, 3 colour, 4 texture, 5 materials, 6 sky, 7 sun, 8 air; `rbx_kits.Ctx.m()` gates materials by stage.
2. Kits: `@kit` builders in `rbx_kits.py`; `rbx_env.build` dispatches; per-lot seeded variation (`Ctx.r/pick`) prevents identical buildings.
3. Foreground/midground/background populated by construction.

## Technical constraints
- Facades face -Y, cameras look along +Y.
- Build only the needed kit (`gen_kits.only`).

## Reusable modules
- `renderers/blender/rbx_kits.py`
- `renderers/blender/rbx_env.py`

## Expected outputs
mesh collections + registry entry.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `environment`
- tests: `tests/blender/test_generalization.py`

## Common failure modes
- Identical buildings repeated (seeded variation).
- Tree keep-outs ignore camera (fixed).

## Quality acceptance
- environment validator: 3 populated layers, sky, ground, tree variety.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- InvincibleXray/blender-3d-asset: 8-stage layered workflow (workflow only, no code copied)
- EL4CTEO/blender-skills: environment-kits
