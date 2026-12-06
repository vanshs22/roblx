# Status handoff (session end)

## Done and pushed
- Env kit (houses, hinged doors, bakery, alley, park), event director, acting primitives, pad/lead voice, night-lamps-v3 (107 s).
- Round 1 independent critic: REVISE 4/10 (night-lamps-v3/critique/independent_round1.md). Fixes for it are in.
- Reference study of 7 skills/repos: reports in docs/report_*.md (kit, giga_blocky, cinematic, mote_b3d).
- Ported: face key light + brighter dark moods, C3 no_character gate, place shots anchored on people, sound captions (KNOCK/RATTLE/CREAAK), last caption held through pauses, arc/rise camera moves, C1 size_run/no_establish, C7 finished-video QA (tools/video_qa.mjs), makeLoaf prop, `warm` profile.

## NOT done
1. night-lamps-v3 gates pass (C0, C2, C3) but frames are NOT re-rendered with the latest code. The mp4 in output/ is the older render. Re-render: render_film.mjs in 640-frame slices, then audio.mjs, encode.mjs, tools/video_qa.mjs.
2. examples/warm-loaf (new topic test): story + generator written, build FAILS C3. Bench collider (world.js P.bench, 1 m high) hides characters. Fix: lower bench collider h to ~0.5 and mark cover:true on shots that sit behind it; fix C1 static_subject (b9s2, b10s0) and moving_share. Then render, critic.
3. Round 2 independent critic on the new mp4 (not run).
4. Not ported yet: post chain (bloom, DOF), face detail (lashes, blush, brows), mouth from voice loudness, procedural materials, action library, SFX pack, whip-pan blur, finished-video scorer thresholds, screen-direction rule (see docs/report_cinematic.md items 1-2).
5. Visual-storytelling critic as code (C7 only measures luma/captions), regression test p10_env, storyboard table, director-tests render, docs (SKILL.md, story-director.md, PRODUCTION-PIPELINE-V2.md before/after).
6. Known: tests/run.mjs spike test needs PUPPETEER_EXECUTABLE_PATH; lamplighter bow/turn at the end only checked by gates, not by eye.
