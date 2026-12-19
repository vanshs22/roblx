> **Superseded for the Blender pipeline by pipeline v2.** See `docs/PRODUCTION_PIPELINE_V2.md`, `docs/FINAL_VIDEO_QA.md` and `docs/SKILL_FIXES_NEEDED.md`. The text below describes the old trophy-video pipeline.

# Handoff: what is done, what is left, what to fix

Branch `claude/pro-engine-upgrade`. Repro: `docs/PRODUCTION_PIPELINE.md`.

## Done (verified)
- Parts 1-9, 12 (docs, 29 skills, 40 environment kits, registry, director, camera director, QA, generalization stills).
- Part 10 video: `docs/deliverables/trophy_match_final.mp4` (50.5 s, 540x960, 24 fps interpolated from 12). Contact sheet + SRT + mix included.
- Part 11 GPU: Vast RTX 3060 12 GB, OptiX, 24 spp, 540x960, 608 frames. Run 1: 3363 s, peak VRAM 1133 MiB, ~5.7 s/frame, ~$0.07/h => ~$0.07 per run. Run 2 (re-render after lost mp4) ~55 min. Local CPU ~20 s/frame (16 spp) => >=3.4 h (estimate only).
- Tests passing on Blender 5.3.1: test_skills, test_environment, test_director, test_cast, test_generalization; registry validate.

## NOT done / unchecked
1. Video QA by eye is only a 15-tile contact sheet; full playback not reviewed frame by frame.
2. Audio (piper voice, synth sfx, music, ducking) was generated and muxed but NOT listened to or checked for sync/levels. Redo or re-check.
3. Tests not run on Blender 4.2.3. test_rbx_char, test_grounding, qa_character, node scene_schema tests not rerun after latest edits.
4. Part 11 report doc `docs/RENDER_PERFORMANCE_REPORT.md` not written (numbers above are the source).
5. Part 9 side-by-side reference comparison doc not written.
6. Final git hashes / full regression table not compiled.

## Visual fixes needed (seen in contact sheet)
- minterpolate (12->24 fps) smears fast motion (green arms/body smear in run shots). Fix: render 24 fps natively (2x cost) or use plain frame duplication / blend instead of mci.
- Establishing shots are empty (no dressing/people); add crowd/props.
- Caption band overlaps character faces ("You can do it, Rex!" over head): keep subject out of bottom caption band / lift subject.
- Hair artifacts (spiky/messy cap hair at close-up; dark hair clump on red-hoodie character).
- Pink/salmon shirts and blue hair recur across stories; castle kit flat tan/dark; kitchen looks like classroom; tracking shots crop subject sides; eye-symmetry QA over-flags (calibration).
- Court location turns teal/blue: check colour grade vs "golden hour" look.
- Only 3 locations require stronger visual change between them.

## Pipeline notes for the next AI
- GPU: `skills/roblox-story-studio/tools/gpu/relay_render.sh` (Vast, HTTPS-only relay via container log). Vast log fetch fails above ~5000-line tail: send results in <=3000-line bursts (already fixed in blender_job.sh/send_job.sh). Rebooting an instance re-runs the original onstart (blender_job.sh from GitHub); /root persists.
- Always delete rented instances. Vast key is proxy-injected (`Authorization: Bearer proxy-injected`).
- Audio: `python3 scenes/produce.py scenes/stories/trophy_match.txt out/trophy --scene scenes/stories/trophy_match.scene.json --stage audio --fps 12` (needs piper voices in assets_cache/piper).
- Mux: ffmpeg minterpolate + subtitles burn (see `scenes/produce.py` encode stage); recommended to drop minterpolate.
