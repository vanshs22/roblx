# Production rebuild tracker
States: NOT STARTED / IN PROGRESS / IMPLEMENTED / TESTED / VISUALLY VERIFIED / BLOCKED

| Phase | Item | State | Evidence |
|---|---|---|---|
| 0 | Baseline audit | IMPLEMENTED | `docs/report_ref_vs_bench.md`, `docs/architecture_recommendation.md` (full gap/inventory docs NOT STARTED) |
| 1 | Scene schema + validator | TESTED | `scene_schema/validate.test.mjs` 7 pass; negative gates in tests |
| 1 | Blender adapter | VISUALLY VERIFIED (8.5 s PoC) | `poc/blender/out/poc_street.mp4`, 204 frames Cycles CPU 10spp 540x960 ≈ 50 min (~15 s/frame) |
| 1 | Three.js adapter from canonical scene | NOT STARTED | old engine still uses bible/beats/scene.json |
| 2 | Asset sources tested | IMPLEMENTED | Quaternius CC0 via itch.io download flow works (`asset_registry/fetch_itch.sh`); Kenney/Poly Pizza/GitHub org = 403 here |
| 2 | Registry + validator | TESTED | `asset_registry/validate_assets.mjs` (missing texture negative gate verified) |
| 3 | Character library | AWAITING APPROVAL | v2 Roblox-proportioned procedural characters (`renderers/blender/rbx_char.py`): re-proportioned UAL rig, modelled face (15 expressions, blink, gaze, talk), 10 hair styles, layered clothing + accessories; 4-character cast `asset_registry/cast_v2.json`; showcase `poc/blender/out/char_showcase_sheet.jpg` + `char_showcase_film.mp4`; tests `tests/blender/test_rbx_char.py` PASS. Gaps: no printed clothing textures, hair clumps coarser than reference. Story benchmark blocked until approval. |
| 3 | Full animation list | IN PROGRESS | 36 clips from UAL1 retarget 65/65 bones; missing: wave, point, cry, laugh, celebrate, block, dodge, pull, drop |
| 4 | Acting/interaction engine | NOT STARTED | only clip playback + linear root motion |
| 5 | Environment kits | IN PROGRESS | city street from 153-piece CC0 kit; others NOT STARTED |
| 6 | Camera director | TESTED + VISUALLY VERIFIED (v2 sheet) | `scene_schema/director.mjs`, 6 tests (framing, OTS, wide fit, tracking, collision clamp, repeat-warning); shot types: close/medium/ots/two/wide/establishing/low/reaction/track |
| 7 | VFX | IN PROGRESS | impact flash+ring+sparks in Blender adapter (frame-timed `fx`), seen in v2 sheet; no fire/smoke/rain |
| 8 | Audio/subtitles | NOT STARTED for Blender path | old engine has them |
| 9 | GPU rendering | BLOCKED | no GPU here; SSH to Vast blocked; user must run on own machine |
| 10 | Quality gate | partial (old `visual_review.py`) | |
| 11 | Benchmark | NOT STARTED | |
