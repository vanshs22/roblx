# Blender skills architecture

Goal: improvements live in **reusable modules driven by configuration**, never in per-character or per-shot edits.

```
art_direction.json  ──►  rbx_art (clamp)  ──►  rbx_design (identity)  ──►  rbx_char / rbx_hair / rbx_cloth / rbx_acc  (build)
        │                                                                          │
        ├────────────► rbx_cam (framing) ──► render_scene.py (assembly, lights, render) ◄── rbx_kits / rbx_env / rbx_nature (worlds)
        └────────────► rbx_qa (validators, run per shot with QA=1)            rbx_anim (gestures, turns)
```

| Layer | Module | Skill(s) |
|---|---|---|
| Art direction (single source) | `renderers/blender/art_direction.json`, `rbx_art.py` | all |
| Identity | `rbx_design.py` | character-design |
| Body / rig | `rbx_char.py`, `roblox_rig.py` | stylized-character-modeling, character-rigging |
| Face | `rbx_char.face/set_face` | character-face-modeling |
| Hair | `rbx_hair.py` | stylized-hair-modeling |
| Clothing | `rbx_cloth.py` | clothing-and-garment-modeling, pbr-materials |
| Accessories | `rbx_acc.py` | character-accessories |
| Motion | `rbx_char.arms_down`, `rbx_anim.py`, UAL clips | character-animation, character-interactions |
| Environments | `rbx_kits.py`, `rbx_env.py`, `rbx_nature.py` | environment-modeling, procedural-vegetation, sky-and-atmosphere, props-and-asset-creation |
| Camera / light / render | `rbx_cam.py`, `render_scene.py` | camera-cinematography, cinematic-lighting, scene-assembly, blender-rendering |
| QA | `rbx_qa.py`, `tests/blender/*` | visual-quality-assurance |

Skills live in `skills/blender/<name>/SKILL.md` (generated from one table by `skills/blender/build_skills.py`; index in `INDEX.json`).
A skill is accepted only if `tests/blender/test_skills.py` finds all sections, real modules, real validator functions and real tests, **and** the Blender tests pass.

## Status per workflow (documented vs implemented vs used)

| Workflow | Documented | Implemented | Used by production engine |
|---|---|---|---|
| Design generator / roster distinctness | yes | `rbx_design` | yes (`render_scene.build_char` -> `resolve`) |
| Art-direction clamp | yes | `rbx_art` | yes (same path) |
| Hair/clothing/face/body builders | yes | yes | yes |
| Procedural gestures, turn | yes | `rbx_anim` + `arms_down(pose=)` | yes (`actor.gesture`, `actor.yaw_end`) |
| Camera framing | yes | `rbx_cam` | scene generators (`scenes/gen_generalization.py`); `render_scene` consumes the resulting camera |
| Validators | yes | `rbx_qa` | yes, `QA=1` per shot -> `qa_report.json` |
| EL4CTEO `qa_check` | external | called by `rbx_qa.clothing` | yes (needs `BLENDER_QA_DIR`, else skipped with no finding) |
| Shape keys, toon shader, hair cards, cloth sim, geometry nodes | external | no | no (see Integration doc for reasons) |
| mcp-for-blender | external | no | no (GUI-only server) |
