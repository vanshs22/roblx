---
name: visual-storytelling
description: Gate that every important dialogue line has a visible action or reaction, objects named in dialogue are on screen, and fear has body language and a noticing character.
---

# visual-storytelling

**Purpose.** Gate that every important dialogue line has a visible action or reaction, objects named in dialogue are on screen, and fear has body language and a noticing character.

**Invoke when.** The production pipeline reaches this stage (`scenes/produce2.py`); it is called automatically, and can be run alone with the entry functions below.

## Required inputs
screenplay dict (`rbx_screenplay.expand` output: scenes -> beats -> lines with `intent`, actions, reactions) plus the site layout; for the baked check also the performance and film produced by rbx_perform / rbx_bake.

## Workflow
1. `INTENT_RULES` maps each line intent to the verbs that show it for the speaker or the listener (demand -> reach/snatch/pull; plead -> plead/slump/step; warn -> point/block ...).
2. `rbx_screenplay.validate` calls `_stage_line` for every line and rejects: unstaged dialogue, fear without body language, a frightened line with nobody to notice it, an object named in dialogue but absent from the scene, two talking-head beats in a row.
3. `rbx_storyboard.review` repeats the check on the baked timeline (`story.every_line_has_physical_business`, `story.key_actions_visible_in_frame`, `story.central_object_visible`).

## Technical constraints
- Subtitles never substitute for action: if a line names an event, the event must be visible.
- The rule table is data: add verbs to INTENT_RULES rather than weakening a check.

## Reusable modules
- `renderers/blender/rbx_screenplay.py`
- `renderers/blender/rbx_storyboard.py`

Entry functions (verified by tests/pipeline/test_skills_v2.py): `rbx_screenplay.validate`, `rbx_storyboard.review`

## Expected outputs
list of human-readable problems (strings naming the beat, line id and the verbs that are missing); an empty list means every line is staged. The baked review adds story.* checks to storyboard_review.json.

## Validation
- negative control: a `demand` beat with its actions removed is rejected
- tests/pipeline/test_story_screenplay.py
- tests/pipeline/test_storyboard_gate.py
- Tests: `tests/pipeline/test_story_screenplay.py`, `tests/pipeline/test_storyboard_gate.py`

## Common failure modes
- Dialogue over characters standing still (rejected as `dialogue without visual staging`).
- Reaction missing: the listener never looks or reacts.

## Quality acceptance
- validate returns [] and the review gate reports every contact action visible with both participants in frame.

## Blender compatibility
Blender 5.3.1 (renders, rig, materials); the pure-python parts run anywhere with numpy + Pillow. Headless CPU needs `render.compositor_device = "CPU"` (the 5.x default is GPU and segfaults without a GL device).

## Source workflows
- EL4CTEO/blender-skills (blender-animation: contact/passing/push-off, channelbag API for 5.x actions; blender-camera-framing; blender-environment-kits)
- arjun988/blender-skills (animation walk/combat phase timing, camera-move-library, set-dressing density map and story clusters, qa-review)
- InvincibleXray/blender-3d-asset (8-layer procedural build order for sets)
- docs/FINAL_VIDEO_FAILURE_AUDIT.md (the defects this skill exists to prevent)
