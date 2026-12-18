---
name: sky-and-atmosphere
description: Sky presets (day, sunset, night...), clouds, sun/moon, haze. Use for world setup and time of day.
---

# sky-and-atmosphere

**Purpose.** Sky lighting agrees with scene lighting.

**Invoke when.** Every location.

## Required inputs
location.time_of_day, layer.

## Workflow
1. `render_scene.build_world(tod, layer)`: Nishita/multiple-scattering sky, camera-ray GRAD gradient, puffy mesh clouds (`rbx_nature.clouds`), moon at night, mist-pass haze (5.x).

## Technical constraints
- Haze via mist pass masks the sky.

## Reusable modules
- `renderers/blender/render_scene.py`
- `renderers/blender/rbx_nature.py`

## Expected outputs
world + sun + clouds.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `environment`, `render`
- tests: `tests/blender/test_generalization.py`

## Common failure modes
- Milky sky (gradient fix), black night (world lit by gradient).

## Quality acceptance
- Exposure of render within art-direction range for day/sunset/night.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: lighting-lookdev / weather-fx
