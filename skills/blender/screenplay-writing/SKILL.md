---
name: screenplay-writing
description: Expand a story bible into structured scenes (id, location, time, cast, objectives, emotions, dialogue, actions, props, interactions, environment events, camera and sound requirements, duration, transition) before any Blender scene exists.
---

# screenplay-writing

**Purpose.** Expand a story bible into structured scenes (id, location, time, cast, objectives, emotions, dialogue, actions, props, interactions, environment events, camera and sound requirements, duration, transition) before any Blender scene exists.

**Invoke when.** The production pipeline reaches this stage (`scenes/produce2.py`); it is called automatically, and can be run alone with the entry functions below.

## Required inputs
story bible + site layout (marks). Action verbs come from `rbx_actions.VERBS`; timing anchors from `rbx_timing` (`l_p1.end+0.2`, `a_snatch.contact`).

## Workflow
1. `rbx_screenplay.expand(bible, layout)` writes scenes -> beats -> lines/actions/reactions/env/sfx/camera. Every line carries an intent (demand, taunt, plead, warn, confess ...).
2. Timing is relative (`at`) so the real TTS length drives the film; `rbx_timing.resolve` turns anchors into seconds.
3. Run `rbx_screenplay.validate(sp, layout)`: required fields, known verbs/marks/props, <=14 words per line, nine stages over the beats, custody of every prop.
4. Save `screenplay.json` next to the film.

## Technical constraints
- Marks (`table`, `pad`, `pond_edge` ...) come from the site layout, never raw coordinates.
- Dialogue lines are <=14 words so two caption lines suffice.
- A new verb needs an entry in rbx_actions.VERBS (kind, tags, events).

## Reusable modules
- `renderers/blender/rbx_screenplay.py`
- `renderers/blender/rbx_timing.py`
- `renderers/blender/rbx_actions.py`

Entry functions (verified by tests/pipeline/test_skills_v2.py): `rbx_screenplay.expand`, `rbx_screenplay.validate`, `rbx_timing.resolve`

## Expected outputs
screenplay.json: version, bible, props[], characters[], scenes[]; each scene has every field in rbx_screenplay.REQUIRED_SCENE_KEYS.

## Validation
- `rbx_screenplay.validate`
- tests/pipeline/test_story_screenplay.py (missing field, unknown verb, unknown mark, long line negative controls)
- Tests: `tests/pipeline/test_story_screenplay.py`

## Common failure modes
- Timing anchor refers to an id that does not exist (ValueError from rbx_timing).
- Dialogue or action written for a character who is not in the scene.
- Using a coordinate where a mark is needed.

## Quality acceptance
- validate returns []; scene durations sum to 45-60 s once TTS lengths are applied.

## Blender compatibility
Blender 5.3.1 (renders, rig, materials); the pure-python parts run anywhere with numpy + Pillow. Headless CPU needs `render.compositor_device = "CPU"` (the 5.x default is GPU and segfaults without a GL device).

## Source workflows
- EL4CTEO/blender-skills (blender-animation: contact/passing/push-off, channelbag API for 5.x actions; blender-camera-framing; blender-environment-kits)
- arjun988/blender-skills (animation walk/combat phase timing, camera-move-library, set-dressing density map and story clusters, qa-review)
- InvincibleXray/blender-3d-asset (8-layer procedural build order for sets)
- docs/FINAL_VIDEO_FAILURE_AUDIT.md (the defects this skill exists to prevent)
