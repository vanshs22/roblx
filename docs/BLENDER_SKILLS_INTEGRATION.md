# Blender skills integration

## Repositories inspected
| Repo | Licence | Used |
|---|---|---|
| EL4CTEO/blender-skills (28 skills) | MIT | facial-shapekeys, character-rigging, clothing, hair-grooming, pbr-materials, lighting-lookdev, camera-framing, animation, environment-kits, asset-qa (script executed), scene-setup, hardsurface, rendering |
| arjun988/blender-skills (~90 prose skills) | MIT | character-artist, chibi/cartoon/stylized style numbers (silhouette, proportion, chunky shapes) |
| ahujasid/mcp-for-blender | MIT | not in pipeline: needs the GUI addon + open socket (no auth) |
| InvincibleXray/blender-3d-asset | MIT | 8-stage layered scene workflow (workflow only; Windows-specific code not copied) |

## Integrated (code runs in production)
- asset-qa `qa_check` -> `rbx_qa.clothing`; `tests/blender/qa_character.py` (classified findings).
- hair-grooming "stylized mesh" -> `rbx_hair`; clothing offset layers -> `rbx_cloth`; pbr-materials ranges -> `art_direction.json: material` + `rbx_qa.materials`.
- camera-framing safe areas -> `rbx_cam.check`, `rbx_qa.subject_in_frame`.
- animation extreme-frame checking -> `render_scene.peak_frame`, `rbx_qa.animation`.
- 8-stage layering -> `rbx_kits.Ctx.m`, `render_scene.build_world`.

## Adapted
- Facial shape keys -> modelled expression sets (our head has no face topology).
- Character-artist proportions -> `art_direction.json: character` ranges.
- Layer workflow -> per-lot seeded variation instead of config-driven lots.

## Not used (and why)
Toon/outline shader (reference look is semi-gloss plastic), hair cards (need alpha atlases), cloth sim/sculpt/retopo/UV/bake/geometry-nodes (procedural blocky assets; CPU budget), Grease Pencil / action slots (need 4.3+ APIs we do not rely on), Roblox export cages (never exported), mcp-for-blender (see above).

## How the engine invokes each skill
`render_scene.build_char` -> `rbx_design.resolve` (design/clamp) -> `rbx_char.build` (-> hair, cloth, acc) ; per shot `rbx_anim.pose_for/yaw_at`, `rbx_char.arms_down`, fill/rim lights, camera from scene JSON (made by `rbx_cam.frame`); `QA=1` -> `qa_shot` -> `rbx_qa.run_character/environment/subject_in_frame/render_image`.

## Tests proving each workflow
`tests/blender/test_skills.py` (static + design + camera, plain python), `test_generalization.py` (unseen characters + validators + negative controls + unseen environments), `test_cast.py`, `test_rbx_char.py`, `test_grounding.py`, `qa_character.py`.
