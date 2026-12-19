---
name: physical-interactions
description: Real object custody and contact: pickup, hold, give/receive, snatch, throw (flight), catch, drop, place, push/pull, react, fall. The object is attached, released and transferred at animation events.
---

# physical-interactions

**Purpose.** Real object custody and contact: pickup, hold, give/receive, snatch, throw (flight), catch, drop, place, push/pull, react, fall. The object is attached, released and transferred at animation events.

**Invoke when.** The production pipeline reaches this stage (`scenes/produce2.py`); it is called automatically, and can be run alone with the entry functions below.

## Required inputs
verbs with prop/target; event fractions from rbx_actions.VERBS[verb][events].

## Workflow
1. `rbx_perform._schedule` turns each verb into business segments + custody events (`attach`, `release`, `receive`, `contact`, `land`).
2. Prop state per frame: held (both hands / one hand) -> flight (parabola to the catcher) -> held -> world -> launch.
3. `rbx_continuity.validate` checks reach (<=1.35 m for snatch/give), catch distance and custody.
4. `render_film.place_props` attaches the 3D prop to the real arm blocks each frame.

## Technical constraints
- A prop cannot be used by someone who does not hold it (rbx_screenplay.custody).
- Contact verbs need physical proximity: add a `step_to` first.

## Reusable modules
- `renderers/blender/rbx_perform.py`
- `renderers/blender/rbx_bake.py`
- `renderers/blender/rbx_prop3d.py`
- `renderers/blender/rbx_continuity.py`
- `renderers/blender/render_film.py`

Entry functions (verified by tests/pipeline/test_skills_v2.py): `rbx_perform._schedule`, `rbx_continuity.validate`

## Expected outputs
film.props[pid]{mode, who, hand, pos, rot}; events (snatch, throw, catch, impact, thud, launch).

## Validation
- tests/pipeline/test_cine_continuity.py (contact distance, prop vanish negative controls)
- tests/pipeline/test_perform_bake.py (flight ends at catcher)
- Tests: `tests/pipeline/test_cine_continuity.py`, `tests/pipeline/test_perform_bake.py`

## Common failure modes
- Hands touch across 4 m (found in the first benchmark pass).
- Prop teleports between holders.

## Quality acceptance
- the object is visible and attached at every contact event; flight ends in the catcher's hands.

## Blender compatibility
Blender 5.3.1 (renders, rig, materials); the pure-python parts run anywhere with numpy + Pillow. Headless CPU needs `render.compositor_device = "CPU"` (the 5.x default is GPU and segfaults without a GL device).

## Source workflows
- EL4CTEO/blender-skills (blender-animation: contact/passing/push-off, channelbag API for 5.x actions; blender-camera-framing; blender-environment-kits)
- arjun988/blender-skills (animation walk/combat phase timing, camera-move-library, set-dressing density map and story clusters, qa-review)
- InvincibleXray/blender-3d-asset (8-layer procedural build order for sets)
- docs/FINAL_VIDEO_FAILURE_AUDIT.md (the defects this skill exists to prevent)
