---
name: story-development
description: Turn a topic into a story bible: nine-stage structure, 3+ characters with motivation/fear/relationships/arc, one visible central object. Use before any scene is written.
---

# story-development

**Purpose.** Turn a topic into a story bible: nine-stage structure, 3+ characters with motivation/fear/relationships/arc, one visible central object. Use before any scene is written.

**Invoke when.** The production pipeline reaches this stage (`scenes/produce2.py`); it is called automatically, and can be run alone with the entry functions below.

## Required inputs
topic string; optional cast names, location id, time of day, seed. Example: "Rocket Day: a girl's homemade rocket gets snatched by a rival before the launch".

## Workflow
1. `rbx_story.develop(topic, seed, cast=...)` picks a premise (object_recovery today) and fills slots: protagonist (wants + fears), antagonist (wants collide), ally (arc from anxious to brave), the central object, the event and the nine stages with intensity targets.
2. `rbx_story.check_bible(bible)` must return []: nine stages in order, climax is the intensity peak, every character arc changes, relationships point at real ids, object has an owner.
3. Hand the bible to `screenplay-writing`. Never skip the check: a story without a want/fear/arc becomes a list of shots (docs/FINAL_VIDEO_FAILURE_AUDIT.md #28).

## Technical constraints
- Deterministic for (topic, seed).
- Only the `object_recovery` premise is implemented; new premises are added to `rbx_story.PREMISES` with a template function and must pass check_bible.
- Names must differ in initial letter (caption readability).

## Reusable modules
- `renderers/blender/rbx_story.py`

Entry functions (verified by tests/pipeline/test_skills_v2.py): `rbx_story.develop`, `rbx_story.check_bible`

## Expected outputs
bible dict: title, logline, theme, location, time_of_day, object{id,name,prop,owner,meaning}, characters[{id,role,personality,motivation,fear,relationships,arc,voice}], stages[{stage,goal,who,emotion,intensity,object_state}].

## Validation
- `rbx_story.check_bible` (structure, arcs, climax peak)
- tests/pipeline/test_story_screenplay.py (positive + 3 negative controls)
- Tests: `tests/pipeline/test_story_screenplay.py`

## Common failure modes
- Stage list shortened or reordered (reject).
- Protagonist and antagonist want the same thing (no conflict).
- Climax intensity below an earlier stage.

## Quality acceptance
- check_bible returns []; a reader can state each character's want, fear and change in one sentence each.

## Blender compatibility
Blender 5.3.1 (renders, rig, materials); the pure-python parts run anywhere with numpy + Pillow. Headless CPU needs `render.compositor_device = "CPU"` (the 5.x default is GPU and segfaults without a GL device).

## Source workflows
- EL4CTEO/blender-skills (blender-animation: contact/passing/push-off, channelbag API for 5.x actions; blender-camera-framing; blender-environment-kits)
- arjun988/blender-skills (animation walk/combat phase timing, camera-move-library, set-dressing density map and story clusters, qa-review)
- InvincibleXray/blender-3d-asset (8-layer procedural build order for sets)
- docs/FINAL_VIDEO_FAILURE_AUDIT.md (the defects this skill exists to prevent)
