---
name: visual-quality-assurance
description: Reusable validators on real geometry, rigs, scenes and pixels (silhouette, hair, face, clothing, rig, grounding, animation, materials, environment, framing, render). Use after building anything.
---

# visual-quality-assurance

**Purpose.** Catch defects automatically on unseen assets.

**Invoke when.** Always (QA=1) and in tests.

## Required inputs
built character/scene/image.

## Workflow
1. `rbx_qa.run_character` = all character validators; `environment`, `subject_in_frame`, `render_image` per shot; `animation` per clip.
2. Findings are classified (genuine / intentional / false positive) in `tests/blender/qa_character.py`; never disable the checker.

## Technical constraints
- Validators inspect meshes/pixels, not function return codes.

## Reusable modules
- `renderers/blender/rbx_qa.py`
- `tests/blender/qa_character.py`

## Expected outputs
qa_report.json.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `silhouette`, `hair`, `face`, `clothing`, `rig`, `grounding`, `animation`, `materials`, `environment`, `framing`, `render`
- tests: `tests/blender/test_generalization.py`, `tests/blender/qa_character.py`

## Common failure modes
- Validator passes everything (negative controls in test_generalization).

## Quality acceptance
- Negative controls fail; unseen characters pass.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: asset-qa: qa_check profile render
