---
name: animatic-generation
description: Review gate before the final render: storyboard checks + a clay render of the real timeline with per-character flat colours, measured on pixels, with temporary audio.
---

# animatic-generation

**Purpose.** Review gate before the final render: storyboard checks + a clay render of the real timeline with per-character flat colours, measured on pixels, with temporary audio.

**Invoke when.** The production pipeline reaches this stage (`scenes/produce2.py`); it is called automatically, and can be run alone with the entry functions below.

## Required inputs
film.json written by the plan stage (baked chars, props, cameras, layout), a Blender 5.x binary (--blender), ffmpeg (--ffmpeg), and an APPROVED storyboard_review.json.

## Workflow
1. `produce2.py --stage storyboard` must be APPROVED (story clarity, shot continuity, character continuity, action readability, progression, timing, variety, empty shots).
2. `--stage animatic` renders every 4th frame at half size in clay (`render_film.py --animatic`): red/blue/green characters, yellow props.
3. `analyse_animatic` counts pixels: subject visible in >=70 % of its frames, no flat/blocked frame, nobody fills >62 % of the frame; builds `animatic.mp4` with dialogue and impact ticks.
4. Final render refuses to start unless both reviews say approved.

## Technical constraints
- Animatic is 1 spp, no denoise: noisy on purpose.
- Re-run after ANY change to cameras or timing.

## Reusable modules
- `renderers/blender/rbx_storyboard.py`
- `renderers/blender/render_film.py`

Entry functions (verified by tests/pipeline/test_skills_v2.py): `rbx_storyboard.review`

## Expected outputs
storyboard_review.json and animatic_review.json (checks{name:{ok,value,need}}, approved, failed[]), animatic_visibility.json (per-shot visible share and screen area per character), animatic_frames/*.png and animatic.mp4 with temporary audio.

## Validation
- tests/pipeline/test_storyboard_gate.py (approve + negative controls)
- pixel gates in scenes/produce2.py analyse_animatic
- Tests: `tests/pipeline/test_storyboard_gate.py`

## Common failure modes
- Approving on numbers without looking at the clay frames (view them).
- Skipping the re-run after a camera change.

## Quality acceptance
- both review files approved and the contact sheet of clay frames shows the story beat in every shot.

## Blender compatibility
Blender 5.3.1 (renders, rig, materials); the pure-python parts run anywhere with numpy + Pillow. Headless CPU needs `render.compositor_device = "CPU"` (the 5.x default is GPU and segfaults without a GL device).

## Source workflows
- EL4CTEO/blender-skills (blender-animation: contact/passing/push-off, channelbag API for 5.x actions; blender-camera-framing; blender-environment-kits)
- arjun988/blender-skills (animation walk/combat phase timing, camera-move-library, set-dressing density map and story clusters, qa-review)
- InvincibleXray/blender-3d-asset (8-layer procedural build order for sets)
- docs/FINAL_VIDEO_FAILURE_AUDIT.md (the defects this skill exists to prevent)
