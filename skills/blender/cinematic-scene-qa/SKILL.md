---
name: cinematic-scene-qa
description: Evaluate real rendered images and real geometry: camera clearance ray-casts, sky/empty-space/colour/edge metrics, black/missing/flicker frame checks, shot variety. Use after every render.
---

# cinematic-scene-qa

**Purpose.** Catch bad scenes automatically with proof from pixels.

**Invoke when.** Always after rendering; negative tests prove the checks fire.

## Required inputs
rendered PNG/frames + scene JSON.

## Workflow
1. `rbx_scene_qa.camera_clearance` ray-casts camera->actor in Blender.
2. `rbx_scene_qa.composition` measures the PNG (empty space, dominant colour, edge density, sky fraction).
3. `rbx_scene_qa.scene_render_frames` detects black, missing and flickering frames.
4. `tests/blender/test_environment.py` feeds deliberately bad scenes and images.

## Technical constraints
- Python tests alone never prove visual quality: inspect renders.

## Reusable modules
- `renderers/blender/rbx_scene_qa.py`
- `renderers/blender/rbx_qa.py`

## Expected outputs
qa_report.json per shot.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `camera_clearance`, `composition`, `scene_render_frames`, `shot_variety`, `continuity`, `set_density`, `ground_material`
- tests: `tests/blender/test_skills.py`, `tests/blender/test_environment.py`

## Common failure modes
- Silent skips (now explicit PASS/FAIL/BLOCKED).

## Quality acceptance
- Every negative test is detected.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: blender-asset-qa
