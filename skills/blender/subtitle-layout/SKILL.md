---
name: subtitle-layout
description: Word-timed captions in the reference style, placed in a lane that never covers a head box (projected from the real cameras), max two lines, safe margins, highlight of the spoken word.
---

# subtitle-layout

**Purpose.** Word-timed captions in the reference style, placed in a lane that never covers a head box (projected from the real cameras), max two lines, safe margins, highlight of the spoken word.

**Invoke when.** The production pipeline reaches this stage (`scenes/produce2.py`); it is called automatically, and can be run alone with the entry functions below.

## Required inputs
film.speech (id, who, text, t0), voice durations, evaluated per-frame cameras and character positions (for head boxes), optional Whisper word times per line.

## Workflow
1. `rbx_subs.cues` times words (Whisper per-line when available).
2. `layout` tries lanes lowest-first at full size then 82 % size; `check` re-tests every frame of every cue.
3. Encoder composites overlays with PIL (no libass dependency).

## Technical constraints
- Font: Lilita One with 11 % outline; max 20 chars per line.
- If no lane fits, change the camera, not the rule.

## Reusable modules
- `renderers/blender/rbx_subs.py`

Entry functions (verified by tests/pipeline/test_skills_v2.py): `rbx_subs.cues`, `rbx_subs.layout`, `rbx_subs.check`

## Expected outputs
captions.json (cues with words[(word,t0,t1)], lines, lane, scale, lane_ok, problems), captions.srt and RGBA overlay frames composited by the encoder.

## Validation
- tests/pipeline/test_audio_subs_qa.py (face overlap and over-long line negative controls)
- Tests: `tests/pipeline/test_audio_subs_qa.py`

## Common failure modes
- Fixed margin burn-in (old pipeline put captions at 41 % height over faces).

## Quality acceptance
- check returns [] for every cue.

## Blender compatibility
Blender 5.3.1 (renders, rig, materials); the pure-python parts run anywhere with numpy + Pillow. Headless CPU needs `render.compositor_device = "CPU"` (the 5.x default is GPU and segfaults without a GL device).

## Source workflows
- EL4CTEO/blender-skills (blender-animation: contact/passing/push-off, channelbag API for 5.x actions; blender-camera-framing; blender-environment-kits)
- arjun988/blender-skills (animation walk/combat phase timing, camera-move-library, set-dressing density map and story clusters, qa-review)
- InvincibleXray/blender-3d-asset (8-layer procedural build order for sets)
- docs/FINAL_VIDEO_FAILURE_AUDIT.md (the defects this skill exists to prevent)
