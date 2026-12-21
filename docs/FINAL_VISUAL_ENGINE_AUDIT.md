# FINAL VISUAL ENGINE AUDIT (Phase 0)

Date: 2026-12-21. Branch `claude/pro-engine-upgrade`. Authority: Blender 5.3.1.

## Evidence inspected
- Reference: 14 mp4s (720x1280, 30 fps, 51-177 s). Measured: new shot every ~1 s (42-131 cuts/min), mean luminance 0.33, 21% dark pixels, saturation 0.47, -14 LUFS. Visual cut sheet: `docs/showcase/ref_cutsheet_11015330.jpg` (also `reference_vs_ours.jpg` via `tools/look_compare.py`).
- Current: Rocket Day film, 59 shots, 57.4 s, 1378 frames. Keyframe sheet `docs/showcase/directed_keyframes_v1.jpg`; Kiro's original in `docs/showcase/ours_cutsheet_rocketday.jpg`. Graded keyframe metrics: mean 0.544, dark 0.006, sat 0.485, contrast 0.561.
- Not done in this audit: no full-resolution re-render of the directed film; audio not listened to; only 4-5 of 14 references viewed as frames (all 14 measured numerically).

## What the reference does (frame evidence)
Night alley city; brick wall, neon signage, wet-looking floor; hair is layered, swept, with colour streaks and a fringe over the face; faces have eyebrows, clenched teeth, mouths open; clothing has zip, ribbing, cuffs, stripes; fights have contact poses, fists in the lens, impact sparks, camera tilt; shot is almost always a close or low/high angle; text pops word-by-word.

## What ours shows
Bright daytime park; sky blue and flat; trees are blobs; ground is flat; characters stand arms-out in a T-like stance; faces are small dots on a blank block; hair is a single dark cap; clothing is a coloured box; set is sparse; every frame is lit the same way. Camera variety is now good (close, low, dutch) but it frames weak content.

## Failures

| ID | Failure | Reference evidence | Current evidence | Root cause | Source file | Skill | Fix | Required test | Acceptance |
|----|---------|-------------------|------------------|-----------|-------------|-------|-----|---------------|-----------|
| F1 | Flat daylight, no mood | mean lum 0.33, 21% dark | mean 0.54, 0.6% dark | one sun + sky for every shot; grade only tweaks gamma | `render_film.py` lighting, `rbx_look.py` | blender-lighting presets | Phase 5 presets (night, blue hour, golden, overcast, interior, fantasy) with key/fill/rim + volumetrics; story chooses preset | render same scene x 8 presets, compare histogram + visual sheet | night preset mean lum <= 0.40 and >= 12% dark px AND frames judged readable by eye |
| F2 | Faces blank | brows, teeth, open mouth, squint | 2 dots + sometimes mouth; nothing reads at close-up | `rbx_char.py` EXPR drives few params; face is texture-less geometry | `rbx_char.py`, `rbx_design.py` | character-face | Phase 3 face rebuild (brows, eyelids, pupils, mouth shapes, teeth, cheeks); 10 emotions | face test sheet per cast member, 10 emotions at close-up | each emotion distinguishable in a blind sheet review |
| F3 | Hair is a cap | layered strands, fringe, streaks, volume | one dark shell | `rbx_hair.py` has few families | `rbx_hair.py` | character-hair | Phase 3 families (layered, spiky, swept, fringe, ponytail, braids, curly, buns, long, short, messy) with layered cards | hair sheet front/side/back/3-4 | each family reads at silhouette; no clipping |
| F4 | Clothing is a box | zip, rib, cuffs, stripes, pockets | coloured block, a few stripes | clothing is colour only | `rbx_design.py`, `rbx_char.py` | character-clothing | Phase 3 layered garments w/ thickness, seams, collar, pocket, zip | clothing sheet | each of 8 casts has >= 4 visible garment details at MCU |
| F5 | Stiff pose, arms out | contact poses, weight, follow-through | arms outstretched in most frames, no weight | idle/hold poses authored as symmetrical; props held in static place | `rbx_perform.py`, `rbx_motion.py`, `rbx_actions.py` | animation | Phase 6 action library + IK foot planting | 10 s interaction test, frame review | no T-pose-like frame; feet planted; anticipation visible |
| F6 | Set is sparse, trees are blobs | dense facade, signs, props, depth layers | few prop tents, sphere trees, flat plane | `rbx_nature.py`, `rbx_world.py` use primitives; no kits | `rbx_nature.py`, `rbx_world.py`, `rbx_rooms.py` | environment | Phase 4 kits (>= 4 distinct) with facade variation, real trees, 3 depth layers | 6-direction render per kit | no sphere trees; each kit passes 6 views |
| F7 | No impact language | sparks, motion lines, hit-stop | 2 impact events only | story templates are not action-heavy | `rbx_story.py`, `rbx_screenplay.py` | story | Phase 9 story w/ >= 3 beats of action | story audit | >= 1 impact per 8 s |
| F8 | Lens blocked by NPC / body | never | one earlier pink-blur frame | no blocked-lens check | `rbx_cine.py` | camera QA | add frame-blocked lens check (raycast / occupancy) | unit test w/ NPC in front | validator rejects shot |
| F9 | Post stack weak | bloom, rays, DOF, colour correction | grade exists in numpy at encode only | grade applied outside Blender; no sun rays, no atmosphere | `rbx_look.py`, `produce2.py` | render settings | Phase 5: compositor glare, volumetrics, filmic look inside Blender | render with/without, side by side | visible bloom + haze in night preset |
| F10 | Audio unverified | -14 LUFS, SFX on cuts | measured loudness only | never listened | `rbx_audio2.py` | audio | human listen step in final | listening log | recorded in final report |
| F11 | Metrics-only acceptance | n/a | previous passes used mean lum / dark % | thresholds can be passed with bad frames | tests | QA | Phase 8 benchmark lab compares to reference frames visually | `VISUAL_BENCHMARK_REPORT.md` | every row has a visual verdict |

## Priorities (order of work)
1. Phase 2/3 (art direction + character quality) - biggest gap in close-ups, which are now >= 55% of shots.
2. Phase 5 (lighting) - cheapest big change in mood.
3. Phase 4 (environment kits).
4. Phase 6 (animation).
5. Phase 8 benchmark, then Phase 9 story.

## Known risks
- CPU render ~5 s/frame at 0.6 scale; full-res benchmark of 15 shots is feasible on CPU, whole film needs GPU (RTX 3060 ~56 min for 608 frames at 24 spp, 540x960). Benchmark CPU and GPU separately.
- A user-visible check is required for each phase; code existing is not completion.
