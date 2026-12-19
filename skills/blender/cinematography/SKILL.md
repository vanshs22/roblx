---
name: cinematography
description: Story-aware coverage planner and camera evaluator: establishing, tracking, over-the-shoulder, inserts, reactions, follow, group, payoff wide; motivated moves; occlusion, face-visibility and screen-direction rules.
---

# cinematography

**Purpose.** Story-aware coverage planner and camera evaluator: establishing, tracking, over-the-shoulder, inserts, reactions, follow, group, payoff wide; motivated moves; occlusion, face-visibility and screen-direction rules.

**Invoke when.** The production pipeline reaches this stage (`scenes/produce2.py`); it is called automatically, and can be run alone with the entry functions below.

## Required inputs
performance beats (t0, t1, camera requirement, items with event times), the baked world (per-frame positions, yaw, props) and the site layout (dressing for occlusion and collision).

## Workflow
1. `rbx_cine.plan` builds attention intervals (key action > speech > movement), cuts on events, splits long shots, adds witness reactions and the launch pay-off.
2. `evaluate_all` runs the camera operator (spring lag, handheld shake, impact bumps), collision, azimuth selection by occlusion score, orbit rate limit, final smoothing.
3. `validate` rejects: cropped heads, faces low in frame (caption band), cameras in trees, trunks/poles/bodies in front of faces, back of head, a body through the lens, chase screen-direction flips, repeated shots, low variety.

## Technical constraints
- Camera follows the smoothed facing (never film the back of a speaking head).
- One scene side (180 degree rule); one tracking side per beat.

## Reusable modules
- `renderers/blender/rbx_cine.py`
- `renderers/blender/rbx_cam.py`

Entry functions (verified by tests/pipeline/test_skills_v2.py): `rbx_cine.plan`, `rbx_cine.evaluate_all`, `rbx_cine.validate`

## Expected outputs
shots[] (id, t0, t1, f0, f1, type, subjects, rig, move, purpose, transition) and one camera per frame {pos, target, lens, roll, dof} written into film.json.

## Validation
- tests/pipeline/test_cine_continuity.py (7 negative controls)
- Tests: `tests/pipeline/test_cine_continuity.py`

## Common failure modes
- Validator rules that never run (a silent failed patch hid three rules in this project: always assert patches apply).
- Close-ups behind a character.

## Quality acceptance
- validate returns []; animatic shows the subject in every shot.

## Blender compatibility
Blender 5.3.1 (renders, rig, materials); the pure-python parts run anywhere with numpy + Pillow. Headless CPU needs `render.compositor_device = "CPU"` (the 5.x default is GPU and segfaults without a GL device).

## Source workflows
- EL4CTEO/blender-skills (blender-animation: contact/passing/push-off, channelbag API for 5.x actions; blender-camera-framing; blender-environment-kits)
- arjun988/blender-skills (animation walk/combat phase timing, camera-move-library, set-dressing density map and story clusters, qa-review)
- InvincibleXray/blender-3d-asset (8-layer procedural build order for sets)
- docs/FINAL_VIDEO_FAILURE_AUDIT.md (the defects this skill exists to prevent)
