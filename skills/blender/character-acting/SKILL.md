---
name: character-acting
description: Emotion-driven performance: face expression pair + body language (lean, head, idle arms, tempo, stance), gaze, blinks and lip-sync from the voice envelope.
---

# character-acting

**Purpose.** Emotion-driven performance: face expression pair + body language (lean, head, idle arms, tempo, stance), gaze, blinks and lip-sync from the voice envelope.

**Invoke when.** The production pipeline reaches this stage (`scenes/produce2.py`); it is called automatically, and can be run alone with the entry functions below.

## Required inputs
emotion keys per character (scene start/end, line emotion, `emote` verbs); voice envelope.

## Workflow
1. `rbx_actions.ACTING` defines each emotion (face, lean, head pitch, arm idle pose, tempo, stance).
2. `rbx_bake.bake` blends emotions over 0.3 s, adds idle sway/breath, gesture from speech energy, gaze from emotion (sad looks down, scared darts).
3. `rbx_motion.set_face2` blends expression A->B, scales eyebrows/mouth, drives mouth shape from the envelope and blinks.

## Technical constraints
- Facial parts are modelled meshes in rbx_char (EXPR table); add a new emotion to both ACTING and EXPR.
- Expressions are exaggerated (x1.55) for portrait scale.

## Reusable modules
- `renderers/blender/rbx_actions.py`
- `renderers/blender/rbx_bake.py`
- `renderers/blender/rbx_motion.py`
- `renderers/blender/rbx_char.py`

Entry functions (verified by tests/pipeline/test_skills_v2.py): `rbx_bake.biz_pose`, `rbx_motion.set_face2`

## Expected outputs
per-frame emo[a,b,w], mouth, gaze, head, arms.

## Validation
- tests/pipeline/test_perform_bake.py (mouth moves while speaking, closed when silent, idle arms procedural)
- Tests: `tests/pipeline/test_perform_bake.py`

## Common failure modes
- Neutral face during an emotional line (check close-ups).
- Mouth driven by frame parity instead of audio (the old pipeline bug).

## Quality acceptance
- close-up stills show a readable expression for sad / scared / happy / determined; mouths follow speech.

## Blender compatibility
Blender 5.3.1 (renders, rig, materials); the pure-python parts run anywhere with numpy + Pillow. Headless CPU needs `render.compositor_device = "CPU"` (the 5.x default is GPU and segfaults without a GL device).

## Source workflows
- EL4CTEO/blender-skills (blender-animation: contact/passing/push-off, channelbag API for 5.x actions; blender-camera-framing; blender-environment-kits)
- arjun988/blender-skills (animation walk/combat phase timing, camera-move-library, set-dressing density map and story clusters, qa-review)
- InvincibleXray/blender-3d-asset (8-layer procedural build order for sets)
- docs/FINAL_VIDEO_FAILURE_AUDIT.md (the defects this skill exists to prevent)
