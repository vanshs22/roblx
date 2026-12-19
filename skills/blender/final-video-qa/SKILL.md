---
name: final-video-qa
description: Measure the finished MP4: duplicate frames/judder, cut statistics, flat frames, loudness/true peak/clipping/silence, ASR word error, matched-filter dialogue sync, caption problems, gate status. A person must still watch and listen.
---

# final-video-qa

**Purpose.** Measure the finished MP4: duplicate frames/judder, cut statistics, flat frames, loudness/true peak/clipping/silence, ASR word error, matched-filter dialogue sync, caption problems, gate status. A person must still watch and listen.

**Invoke when.** The production pipeline reaches this stage (`scenes/produce2.py`); it is called automatically, and can be run alone with the entry functions below.

## Required inputs
final.mp4 (H.264 + AAC), film.json (script lines and times), the per-line voice wavs, captions.json and the two review gates.

## Workflow
1. `produce2.py --stage qa` -> `final_qa.json` with an automated verdict block.
2. Open frame sheets (tools/contact_sheet.py) and LOOK at every shot; write findings in docs/FINAL_VIDEO_QA.md.
3. A passing script is necessary, never sufficient.

## Technical constraints
- `visual_inspection` is explicitly not automated.
- Audio is never claimed as listened to by the agent.

## Reusable modules
- `renderers/blender/rbx_video_qa.py`
- `renderers/blender/rbx_storyboard.py`

Entry functions (verified by tests/pipeline/test_skills_v2.py): `rbx_video_qa.video_report`, `rbx_video_qa.line_sync`, `rbx_video_qa.asr_report`

## Expected outputs
final_qa.json (motion, color, audio, asr, line_sync, captions, gates, verdict_automated) plus a written findings document with the visual inspection.

## Validation
- tests/pipeline/test_audio_subs_qa.py (motion/cut/WER/sync negative controls)
- Tests: `tests/pipeline/test_audio_subs_qa.py`

## Common failure modes
- Windowed ASR matching mis-scored neighbouring lines (fixed with global alignment).

## Quality acceptance
- all automated flags true AND the visual inspection lists no open blocking defect.

## Blender compatibility
Blender 5.3.1 (renders, rig, materials); the pure-python parts run anywhere with numpy + Pillow. Headless CPU needs `render.compositor_device = "CPU"` (the 5.x default is GPU and segfaults without a GL device).

## Source workflows
- EL4CTEO/blender-skills (blender-animation: contact/passing/push-off, channelbag API for 5.x actions; blender-camera-framing; blender-environment-kits)
- arjun988/blender-skills (animation walk/combat phase timing, camera-move-library, set-dressing density map and story clusters, qa-review)
- InvincibleXray/blender-3d-asset (8-layer procedural build order for sets)
- docs/FINAL_VIDEO_FAILURE_AUDIT.md (the defects this skill exists to prevent)
