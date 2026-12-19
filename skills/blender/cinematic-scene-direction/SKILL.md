---
name: cinematic-scene-direction
description: Compile the screenplay with real voice lengths into ONE persistent performance timeline (positions, gaits, facing, business, emotions, prop custody) so every shot is a camera on the same world.
---

# cinematic-scene-direction

**Purpose.** Compile the screenplay with real voice lengths into ONE persistent performance timeline (positions, gaits, facing, business, emotions, prop custody) so every shot is a camera on the same world.

**Invoke when.** The production pipeline reaches this stage (`scenes/produce2.py`); it is called automatically, and can be run alone with the entry functions below.

## Required inputs
screenplay, site layout, voice durations {line_id: {dur, env}}.

## Workflow
1. `rbx_voice.build` synthesises each line (per-character voice and delivery) and records duration + 100 Hz envelope.
2. `rbx_perform.compile` resolves timing, schedules locomotion with trapezoid speed profiles, auto-faces speakers and listeners, records prop holders and flights.
3. `rbx_bake.bake` samples it at 24 fps native (no interpolation).
4. Shots never place, hide or re-pose anybody.

## Technical constraints
- Walk 0.95, run 2.0, sprint 2.9 m/s at height scale 1.
- Clip playback rate = ground speed / measured stance speed (`clip_meta.json`, regenerate with tools/measure_clip_meta.py).
- Characters exist for the whole film.

## Reusable modules
- `renderers/blender/rbx_perform.py`
- `renderers/blender/rbx_bake.py`
- `renderers/blender/rbx_voice.py`
- `renderers/blender/rbx_timing.py`

Entry functions (verified by tests/pipeline/test_skills_v2.py): `rbx_perform.compile`, `rbx_bake.bake`, `rbx_voice.build`

## Expected outputs
performance dict + baked film: per-frame pos, yaw, clip blend, lean/twist/head, arms (pitch, spread, weight), emotion pair, mouth, gaze, props, events, NPC tracks.

## Validation
- tests/pipeline/test_perform_bake.py (speed, foot-plant, blend weights, determinism)
- rbx_continuity.validate
- Tests: `tests/pipeline/test_perform_bake.py`

## Common failure modes
- Using a different clip rate than speed/stance (feet slide).
- Beat durations guessed instead of using TTS lengths (desync).

## Quality acceptance
- tests pass; foot-plant error under 12 % on 95 % of gait frames.

## Blender compatibility
Blender 5.3.1 (renders, rig, materials); the pure-python parts run anywhere with numpy + Pillow. Headless CPU needs `render.compositor_device = "CPU"` (the 5.x default is GPU and segfaults without a GL device).

## Source workflows
- EL4CTEO/blender-skills (blender-animation: contact/passing/push-off, channelbag API for 5.x actions; blender-camera-framing; blender-environment-kits)
- arjun988/blender-skills (animation walk/combat phase timing, camera-move-library, set-dressing density map and story clusters, qa-review)
- InvincibleXray/blender-3d-asset (8-layer procedural build order for sets)
- docs/FINAL_VIDEO_FAILURE_AUDIT.md (the defects this skill exists to prevent)
