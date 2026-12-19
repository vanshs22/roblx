---
name: body-mechanics-animation
description: Body motion rules: anticipation, action, follow-through, weight shift, momentum, foot planting, turn-in-place before moving, phase-aligned gait crossfades, spring-driven secondary motion.
---

# body-mechanics-animation

**Purpose.** Body motion rules: anticipation, action, follow-through, weight shift, momentum, foot planting, turn-in-place before moving, phase-aligned gait crossfades, spring-driven secondary motion.

**Invoke when.** The production pipeline reaches this stage (`scenes/produce2.py`); it is called automatically, and can be run alone with the entry functions below.

## Required inputs
performance segments from rbx_perform.compile (loco, biz, emo, facing, look), renderers/blender/clip_meta.json (stance speed, cycle length, left-plant phase per clip) and character height scales.

## Workflow
1. Locomotion: `rbx_perform.profile` (accel / cruise / decel). Lean into starts, back on stops (lean from acceleration).
2. Gait: idle/walk/jog/sprint with hysteresis; crossfade aligns left-plant phase of old and new clip.
3. Business: `rbx_bake.BIZ` keyframes (u, pose) with anticipation and follow-through driven through under-damped springs (zeta 0.55).
4. Arm swing while moving is phase-locked to the legs.

## Technical constraints
- No frame interpolation, no motion blur.
- Rigid R6 limbs: arms are directions (pitch, spread), not elbows.

## Reusable modules
- `renderers/blender/rbx_bake.py`
- `renderers/blender/rbx_perform.py`
- `renderers/blender/rbx_motion.py`
- `renderers/blender/clip_meta.json`

Entry functions (verified by tests/pipeline/test_skills_v2.py): `rbx_bake.bake`, `rbx_perform.profile`

## Expected outputs
per frame: clips [[clip name, clip frame, weight]] (weights sum to 1), lean/side/twist degrees, head [pitch, yaw, roll], crouch metres, armL/armR [pitch, spread, weight], gait label and ground speed.

## Validation
- tests/pipeline/test_perform_bake.py (foot-plant, wind-up, follow-through)
- Tests: `tests/pipeline/test_perform_bake.py`

## Common failure modes
- Clip played at the render rate instead of the authoring rate (the 12 fps bug).
- Stopping instantly (no decel).

## Quality acceptance
- motion strips show wind-up and settle; no sliding on gait frames.

## Blender compatibility
Blender 5.3.1 (renders, rig, materials); the pure-python parts run anywhere with numpy + Pillow. Headless CPU needs `render.compositor_device = "CPU"` (the 5.x default is GPU and segfaults without a GL device).

## Source workflows
- EL4CTEO/blender-skills (blender-animation: contact/passing/push-off, channelbag API for 5.x actions; blender-camera-framing; blender-environment-kits)
- arjun988/blender-skills (animation walk/combat phase timing, camera-move-library, set-dressing density map and story clusters, qa-review)
- InvincibleXray/blender-3d-asset (8-layer procedural build order for sets)
- docs/FINAL_VIDEO_FAILURE_AUDIT.md (the defects this skill exists to prevent)
