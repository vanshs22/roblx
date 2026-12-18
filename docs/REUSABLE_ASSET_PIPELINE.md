# Reusable asset pipeline

1. **Design**: `rbx_design.design(seed, archetype, **override)` or `distinct_roster(n)`; store `{design:{seed,archetype}}` in scene JSON (or a full look v2).
2. **Build**: `render_scene.build_char` clamps to art direction and builds via `rbx_char` (+ hair, cloth, acc). No per-character code.
3. **Place**: root at z=0 then scaled/moved; grounding is recomputed from the posed rig every frame.
4. **Act**: UAL clips + `gesture` / `yaw_end` (rbx_anim).
5. **Frame**: `rbx_cam.frame(pos, yaw, shot, height, side)` -> camera dict; `rbx_cam.check` before rendering.
6. **World**: `kit` preset + `time_of_day` + `layer` (8 stages); seeds vary lots and trees.
7. **QA**: `QA=1 blender -b -P renderers/blender/render_scene.py -- scene.json out CYCLES 16 --stills` -> `out/qa_report.json`.
8. **Register**: assets in `asset_registry/registry.json` (`node asset_registry/validate_assets.mjs`); cast looks in `asset_registry/cast_final.json`.

Example: `python3 scenes/gen_generalization.py` builds 6 never-seen characters in 6 different kits/lighting conditions with no manual edits.
