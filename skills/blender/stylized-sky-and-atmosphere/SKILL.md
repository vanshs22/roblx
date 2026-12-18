---
name: stylized-sky-and-atmosphere
description: Gradient sky, clouds, horizon, haze and time-of-day colour for every location. Use for each location world.
---

# stylized-sky-and-atmosphere

**Purpose.** Sky/haze per location, consistent with time of day.

**Invoke when.** Every location (render_scene builds one world per location).

## Required inputs
time_of_day, layer.

## Workflow
1. `build_world(tod, layer, comp)` builds sky + sun + haze; `render_scene` stores one world per location and swaps it on `show_location`.
2. Haze compositing applies to all locations (not only the first).

## Technical constraints
- Sky is a gradient (TEX_SKY or ramp), never flat.
- Night uses emissive windows/lamps.

## Reusable modules
- `renderers/blender/render_scene.py`
- `renderers/blender/rbx_nature.py`

## Expected outputs
world per location.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `environment`, `composition`
- tests: `tests/blender/test_skills.py`, `tests/blender/test_environment.py`

## Common failure modes
- Haze only on first location (fixed).

## Quality acceptance
- Sky fraction between 5% and 70% of the frame in wide shots.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: lighting-and-world
