---
name: character-design
description: Generate a distinct, art-direction-bound character identity (proportions, face, hair, outfit, accessories, palette). Use for every new character or cast.
---

# character-design

**Purpose.** One design system makes every character: no hand-built looks, no recoloured clones.

**Invoke when.** A story introduces a character, or a cast needs N distinguishable people.

## Required inputs
seed (int), optional archetype (athlete/student/casual/nerd/cool/kid), optional overrides; or an explicit look v2 dict.

## Workflow
1. `rbx_design.design(seed, archetype, **override)` samples archetype-bound vocabulary (outfit family, silhouette, hair family, accessories) from `art_direction.json`.
2. `rbx_design.distinct_roster(n)` re-rolls until every pair differs in >=3 traits incl. a silhouette trait (hair, top, bottom, accessories, height, head).
3. Scene JSON may carry `design:{seed,archetype}` instead of `look`; `render_scene.build_char` expands it via `rbx_design.resolve`, and clamps explicit looks to the art direction.

## Technical constraints
- All numeric knobs clamped by `rbx_art.clamp_look` to art-direction ranges (head scale, limb 1.0-1.14, height 0.88-1.12).
- Vocabulary is closed (`art_direction.json: vocab`); unknown tops/hair/accessories raise.
- Duck-hood designs force the yellow hoodie set (identity-critical).

## Reusable modules
- `renderers/blender/rbx_design.py`
- `renderers/blender/rbx_art.py`
- `renderers/blender/art_direction.json`

## Expected outputs
look v2 dict (JSON-serialisable), identical for the same seed.

## Validation
- validators (`renderers/blender/rbx_qa.py` / `rbx_cam.py`): `silhouette`, `face`
- tests: `tests/blender/test_skills.py`, `tests/blender/test_generalization.py`, `tests/blender/test_cast.py`

## Common failure modes
- Roster collapses to recolours (guarded by distinct_roster; test_generalization checks >=3 traits + silhouette trait).
- Cap/beanie over voluminous hair (generator drops the accessory).

## Quality acceptance
- Same seed -> same look.
- Any 6 generated characters pairwise distinct.
- Every look passes `rbx_art.clamp_look` unchanged in vocabulary.

## Blender compatibility
Blender 5.3.1 (primary); 4.2.3 LTS compatible for geometry/rig/materials/QA; EEVEE-dependent steps need 5.x + GPU, Cycles CPU works on both.

## Source workflows

- arjun988/blender-skills: character-artist: body proportions, silhouette-first design
- EL4CTEO/blender-skills: character-rigging: proportion presets
