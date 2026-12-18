---
name: cinematic-scene-design
description: Turn a story prompt into a structured scene spec: location, time of day, kit, characters, staging, paths, props, interactions, camera sequence, audio and subtitles. Use for every new story.
---

# cinematic-scene-design

**Purpose.** One director decides everything a scene needs, deterministically, from the story text.

**Invoke when.** Any story prompt or beat list, before anything is built.

## Required inputs
Story text (or beats), seed, fps, optional target length.

## Workflow
1. `rbx_director.parse(story)` splits sentences, finds names, locations, time words, actions, emotions and quoted dialogue.
2. `rbx_director.plan(story, seed)` picks a kit per location semantically (keyword table) and varies it by hash; avoids reusing a kit; stages actors on diagonal cheated marks; emits shots through `rbx_camdir`.
3. Outputs canonical scene JSON incl. `subtitles` and `audio` (voice, sfx, music).
4. `rbx_director.audit(scene)` checks the plan before any render.

## Technical constraints
- Same story + seed -> identical scene JSON.
- Different stories select different kits; a second location never reuses a kit.
- Every new location starts with an establishing shot.
- Actors stay inside the shot region x in [-4,4], y in [1.5,6].

## Reusable modules
- `renderers/blender/rbx_director.py`
- `renderers/blender/rbx_camdir.py`

## Expected outputs
scene JSON (characters, locations, shots, subtitles, audio).

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `camera_clearance`, `shot_variety`
- tests: `tests/blender/test_skills.py`, `tests/blender/test_director.py`

## Common failure modes
- Same courtyard for every story (kit choice is semantic + hashed).
- Cameras facing set edges (look-direction rule).

## Quality acceptance
- 5 unrelated stories -> >=4 distinct kits.
- audit() clean on every generated plan.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- arjun988/blender-skills: scene-assembly: layout before detail
