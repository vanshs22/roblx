---
name: blender-rendering
description: Cycles render settings, denoise, samples, CPU/GPU. Use to render or benchmark.
---

# blender-rendering

**Purpose.** Repeatable renders.

**Invoke when.** Any render.

## Required inputs
ENGINE SAMPLES mode.

## Workflow
1. `render_scene.py -- scene out CYCLES SAMPLES --stills|--frames=a:b`; ONLY=id filters; QA=1 validates.

## Technical constraints
- GPU config only after a real render completes.

## Reusable modules
- `renderers/blender/render_scene.py`

## Expected outputs
PNG frames.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `render`
- tests: `tests/blender/test_generalization.py`

## Common failure modes
- EEVEE on headless CPU.

## Quality acceptance
- render validator passes.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: rendering
