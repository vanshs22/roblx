---
name: storyboard-generation
description: Produce a per-shot storyboard (id, times, shot type, camera, character positions/facing/actions/expressions, dialogue, props, background, focus, transition) and drawn panels from the real baked world.
---

# storyboard-generation

**Purpose.** Produce a per-shot storyboard (id, times, shot type, camera, character positions/facing/actions/expressions, dialogue, props, background, focus, transition) and drawn panels from the real baked world.

**Invoke when.** The production pipeline reaches this stage (`scenes/produce2.py`); it is called automatically, and can be run alone with the entry functions below.

## Required inputs
baked film + performance + planned shots + evaluated cameras.

## Workflow
1. `rbx_storyboard.panels` records every field for each shot at its mid frame from the persistent world.
2. `rbx_storyboard.draw_panel` projects characters, props, set items and a top-down staging map through the real camera; `sheet` tiles them to `storyboard_sheet.jpg`.
3. Read the sheet: is each shot about something? are both people in frame when they touch? is the camera on the right side?

## Technical constraints
- Panels are clay/diagram quality on purpose: they check staging and framing, not look.
- Frames come from `film.json` cameras, so they match what will render.

## Reusable modules
- `renderers/blender/rbx_storyboard.py`

Entry functions (verified by tests/pipeline/test_skills_v2.py): `rbx_storyboard.panels`, `rbx_storyboard.draw_panel`, `rbx_storyboard.sheet`

## Expected outputs
storyboard.json, storyboard/<shot>.png, storyboard_sheet.jpg.

## Validation
- tests/pipeline/test_storyboard_gate.py (required fields, 270x480 panel)
- Tests: `tests/pipeline/test_storyboard_gate.py`

## Common failure modes
- Panels generated from a stale plan: always rebuild with `--stage storyboard`.

## Quality acceptance
- every field present; a person can follow the story from the sheet alone.

## Blender compatibility
Blender 5.3.1 (renders, rig, materials); the pure-python parts run anywhere with numpy + Pillow. Headless CPU needs `render.compositor_device = "CPU"` (the 5.x default is GPU and segfaults without a GL device).

## Source workflows
- EL4CTEO/blender-skills (blender-animation: contact/passing/push-off, channelbag API for 5.x actions; blender-camera-framing; blender-environment-kits)
- arjun988/blender-skills (animation walk/combat phase timing, camera-move-library, set-dressing density map and story clusters, qa-review)
- InvincibleXray/blender-3d-asset (8-layer procedural build order for sets)
- docs/FINAL_VIDEO_FAILURE_AUDIT.md (the defects this skill exists to prevent)
