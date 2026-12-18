---
name: environment-art-direction
description: Palette, material and density rules per environment category (urban, school, residential, commercial, sports, fantasy). Use before building or restyling any set.
---

# environment-art-direction

**Purpose.** Every environment matches the reference look: stylized, flat-colour-with-texture, readable depth, no generic blue floors.

**Invoke when.** Starting any new kit or changing how a category looks.

## Required inputs
Environment category, time of day.

## Workflow
1. Read `docs/REFERENCE_SCENE_ART_DIRECTION.md` and `art_direction.json: environment_looks` for the category palette.
2. Pick ground, facade and trim materials from `rbx_tex` / `rbx_arch` palettes (never a single flat colour for a floor).
3. Check readable depth: foreground, midground, background layers.

## Technical constraints
- Floors/ground use a textured material (asphalt, concrete, pavers, grass, court, wood, tile, dirt, stone), never plain blue.
- Sports courts carry markings.
- Colour accents limited to signage, awnings, banners, props.

## Reusable modules
- `renderers/blender/art_direction.json`
- `renderers/blender/rbx_tex.py`
- `renderers/blender/rbx_arch.py`

## Expected outputs
category palette + material choices.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `environment`, `ground_material`
- tests: `tests/blender/test_skills.py`, `tests/blender/test_environment.py`

## Common failure modes
- Flat generic floor (ground_material validator).

## Quality acceptance
- Ground material is textured on every kit.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- EL4CTEO/blender-skills: pbr-materials: procedural surface recipes
