---
name: environment-art-direction
description: Site layout + builder: named marks, purposeful dressing with a reason, background people, story clusters, density map, lane keep-outs, 360-degree coverage, ground never a flat colour.
---

# environment-art-direction

**Purpose.** Site layout + builder: named marks, purposeful dressing with a reason, background people, story clusters, density map, lane keep-outs, 360-degree coverage, ground never a flat colour.

**Invoke when.** The production pipeline reaches this stage (`scenes/produce2.py`); it is called automatically, and can be run alone with the entry functions below.

## Required inputs
site id (`event_field` today), seed; story cluster list and marks come from the layout itself; Blender 5.x for rbx_sitebuild.

## Workflow
1. `rbx_sitelayout.layout(site, seed)` returns marks, paths, dressing (each with `why`), npcs, clusters.
2. `check_layout` rejects items on marks/paths, <60 items, <14 kinds, <8 background people, empty compass sectors, clusters without a story beat.
3. `rbx_sitebuild.build` instantiates every kind (instanced trees, merged fences, pond with reflections, banner text, hills and town ring).

## Technical constraints
- Hero zone detailed, path clear, mid supporting clusters, background silhouettes (arjun988/blender-skills set-dressing).
- Trees keep a 4.5 m camera corridor beside action lanes.

## Reusable modules
- `renderers/blender/rbx_sitelayout.py`
- `renderers/blender/rbx_sitebuild.py`
- `renderers/blender/rbx_prop3d.py`
- `renderers/blender/rbx_nature.py`
- `renderers/blender/rbx_kits.py`

Entry functions (verified by tests/pipeline/test_skills_v2.py): `rbx_sitelayout.layout`, `rbx_sitelayout.check_layout`

## Expected outputs
layout dict (marks, paths, dressing[{kind,x,y,yaw,scale,why}], npcs[{role,why,clip}], clusters, dressed_arcs) and, in Blender, ~1,300 objects with world-space procedural materials.

## Validation
- rbx_sitelayout.check_layout
- tests/pipeline/test_story_screenplay.py (layout check)
- Tests: `tests/pipeline/test_story_screenplay.py`

## Common failure modes
- Coplanar ground layers render black in Cycles: use strictly increasing heights.
- One site only: other kits still use the older kit builders.

## Quality acceptance
- check_layout []; stills from 8 angles show a populated set.

## Blender compatibility
Blender 5.3.1 (renders, rig, materials); the pure-python parts run anywhere with numpy + Pillow. Headless CPU needs `render.compositor_device = "CPU"` (the 5.x default is GPU and segfaults without a GL device).

## Source workflows
- EL4CTEO/blender-skills (blender-animation: contact/passing/push-off, channelbag API for 5.x actions; blender-camera-framing; blender-environment-kits)
- arjun988/blender-skills (animation walk/combat phase timing, camera-move-library, set-dressing density map and story clusters, qa-review)
- InvincibleXray/blender-3d-asset (8-layer procedural build order for sets)
- docs/FINAL_VIDEO_FAILURE_AUDIT.md (the defects this skill exists to prevent)

Kit-level guidance from v1 is kept in LEGACY_v1.md.
