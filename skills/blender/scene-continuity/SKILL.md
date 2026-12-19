---
name: scene-continuity
description: Persistent-world validator: no teleports, no overlapping bodies, nothing walks through blockers, contact is physically possible, props always exist and follow their holder, time of day consistent, emotions change only with a cause.
---

# scene-continuity

**Purpose.** Persistent-world validator: no teleports, no overlapping bodies, nothing walks through blockers, contact is physically possible, props always exist and follow their holder, time of day consistent, emotions change only with a cause.

**Invoke when.** The production pipeline reaches this stage (`scenes/produce2.py`); it is called automatically, and can be run alone with the entry functions below.

## Required inputs
performance dict, baked film (per-frame chars, props, events), site layout and the screenplay (for prop custody).

## Workflow
1. `rbx_continuity.validate` runs on the baked arrays (what the audience sees).
2. Fix by changing marks or adding a `step_to`, never by relaxing the check.

## Technical constraints
- Character collision radii (CHAR_BLOCK) are smaller than camera clearance radii (BLOCK).

## Reusable modules
- `renderers/blender/rbx_continuity.py`
- `renderers/blender/rbx_cine.py`

Entry functions (verified by tests/pipeline/test_skills_v2.py): `rbx_continuity.validate`

## Expected outputs
list of problems with the character, time or distance (for example "snatch at 17.2s: bruno and maya are 3.3 m apart"); an empty list means the world is continuous.

## Validation
- tests/pipeline/test_cine_continuity.py (teleport, overlap, vanishing prop, 6 m snatch, time-of-day negative controls)
- Tests: `tests/pipeline/test_cine_continuity.py`

## Common failure modes
- Two characters sent to one mark (found: Maya and Leo at catch_f).

## Quality acceptance
- validate returns [].

## Blender compatibility
Blender 5.3.1 (renders, rig, materials); the pure-python parts run anywhere with numpy + Pillow. Headless CPU needs `render.compositor_device = "CPU"` (the 5.x default is GPU and segfaults without a GL device).

## Source workflows
- EL4CTEO/blender-skills (blender-animation: contact/passing/push-off, channelbag API for 5.x actions; blender-camera-framing; blender-environment-kits)
- arjun988/blender-skills (animation walk/combat phase timing, camera-move-library, set-dressing density map and story clusters, qa-review)
- InvincibleXray/blender-3d-asset (8-layer procedural build order for sets)
- docs/FINAL_VIDEO_FAILURE_AUDIT.md (the defects this skill exists to prevent)
