---
name: scene-assembly
description: Canonical scene JSON -> Blender scene (characters, locations, shots, lights, cameras). Use for composing scenes.
---

# scene-assembly

**Purpose.** One adapter for every story.

**Invoke when.** Always.

## Required inputs
scene JSON (version 1).

## Workflow
1. `node scene_schema/validate.mjs`; `render_scene.py` builds characters (`design` or `look`), locations, then per-shot poses/cameras.

## Technical constraints
- Schema: scene_schema/*.json.

## Reusable modules
- `renderers/blender/render_scene.py`
- `scene_schema/validate.mjs`

## Expected outputs
frames.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `environment`, `framing`
- tests: `tests/blender/test_generalization.py`

## Common failure modes
- Unknown vocab (validator).

## Quality acceptance
- Scene renders without edits.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: scene-setup
- ahujasid/mcp-for-blender: scene inspection ideas
