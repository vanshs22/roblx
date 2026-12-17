# Reference vs benchmark ("The Last Lantern" v11) — honest comparison

Evidence: side-by-side sheets from `engine/tools/visual_review.py compare` (bench `output/bench.mp4` vs the 4 references, 8 stills each). Audio not compared.

Verdict: benchmark is NOT acceptable against the references. It is an upgraded story/critic system on top of a renderer that cannot reach the reference look.

| # | Deficiency | Reference evidence | Benchmark evidence | Technical cause | Engineering fix |
|---|---|---|---|---|---|
| 1 | Characters read as flat boxes | 74a293da: knight with sculpted anisotropic hair, armour trim, brow/eye detail; 11015330: layered hoodie cloth with folds, messy hair strands | Wren/Kip/Gran: single-colour boxes, decal face, hair = low-poly cap | `classic.js` builds 6 boxes; hair is a coarse mesh; no normal/AO detail, flat Lambert-style materials | GLB character library (rigged, PBR, real hair/cloth), same identity every cut |
| 2 | No limb articulation / acting | 11015330: arms swing, fist wind-up, body leans, head turns | Mostly T-pose-ish arms, same pose across shots (frames 2.5/12.6/22.7 near identical) | rigid `rig.js`: shoulder/hip only; no elbows/knees; poses are static keyframes | Skeletal rig + clip library (idle/walk/run/jump/punch/cast/point) via GLB animation, retarget by bone name |
| 3 | Repetitive framing | refs alternate extreme wide, macro, low-angle, over-shoulder, OTS; a69c1be1 uses arena wides + tiny hero | 8 of 8 stills are chest-up frontal or small centred full-body; 4 of 8 are face close-ups | camera director picks from 6 presets weighted to faces (caption safe zone) | shot grammar with variety quota (wide ≥ 25 %), blocked-by-geometry cameras, OTS and low-angle with foreground occluders |
| 4 | Backgrounds empty / generic | 74a293da: coliseum with crowd, banners, mountains; e9f31388: underwater shoals, library interior, source-code VFX | `town_dusk`: grey road plane, few white fence boxes, blank sky; looks like a placeholder | sets are few primitives; no Sculta GLB props wired in (`layer_thin`, `blocky` warnings) | environment kits (GLB architecture, vegetation, props) with ≥ 3 depth layers; scatter + instancing |
| 5 | Lighting/material | refs: sun flare, rim light, soft shadow contact, bloom, volumetric dust | bench: flat ambient, strong washed-out "BACK" shot (clipped yellow), no contact shadows | no AO/shadow tuning, tonemap clipping, single fill | PBR + ACES, SSAO, soft shadow map, per-set light rigs, rim light, bloom threshold; exposure gate |
| 6 | VFX weak | 74a293da: dragon, fire, shockwave; e9f31388: explosion column with water splash | bench: aura = yellow glow on face; impact dust faint; speedlines centred not at hit | additive sprites only; no particle systems with volume | GPU particle emitters (dust, sparks, embers), shockwave ring mesh, decals, screen-space radial blur |
| 7 | Action choreography | 11015330: fight with energy aura + hit stagger; a69c1be1: sword swings, mass fight | bench: no real fight, one `pickup` and `run` with sliding feet | no clip library, only translate + pose swap | mocap-style clips (Mixamo-class CC0 equivalents) + IK foot lock |
| 8 | Scale / depth drama | 74a293da: giant dragon vs tiny hero; strong depth of field | bench giant Kip is a box scaled up, no DOF | no depth-of-field, fog or aerial perspective | DOF pass, fog, large-scale props, parallax layers |
| 9 | Editing | refs cut on action, whip pans, flash | bench: caption-driven cuts; fine in pace gate but visually samey | pace gate checks timing only, not variety of content | visual-variety metric in gate (see `visual_review.py` dup-shot check + new framing quota) |
| 10 | Captions | refs: lower third, 1–3 words, thick stroke | bench: matches style (this IS good) but sits on the face in close-ups | caption zone fixed at 65–72 % while faces fill that area | face-safe reframing already C3; add pixel check for caption-over-face |

What is good and kept: story system (bible/beats/scene), 20 critics, pace profiles, caption presets, aura/impact/glitch acts, deterministic render, visual review tool.

Root cause: the **renderer's asset quality ceiling** (box characters, primitive sets, no skeleton), not the story logic. Fix the renderer layer, keep the story layer.
