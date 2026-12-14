# Story studio v2: status and remaining plan

Branch `story-studio-v2`, PR #1 into `roblox-story-studio`. Updated after round 5 and the first renders.

## Done
- Skill rewritten: writing masterclass (twist engines, escalation, planting), direction bible, authoring and camera references, director, script-critic, frame-critic and story-viewer agents.
- Engine: sky dome, bloom and grade post chain, contact shadows, interior moods, sets (bakery, home, classroom, library, street, bus stop, park), hand props (umbrella, bell, papers, gift, satchel), DSL, storyboard tool, camera solver fixes, faces that read, lamp light pools, wall pieces at the right height, sofa seats.
- Critics: C0 state, C1 plan, C3 storyboard geometry, C5 picture matches words, C6 script lint.
- Five test rounds, four directors each, working from the skill alone.
- Four films rendered (540x960, `outputs/r5-*.mp4`). Three pass the technical checks.

## Open, in order
| # | Task | Time |
|---|---|---|
| 1 | `r5-leftside` fails the motion gate (vertical wobble 1.62, limit 1.4). Find the shots with `motion_audit.py --shots`, fix the cause, re-render only those frames, re-encode. | 30 to 45 min |
| 2 | One more script round. Round-5 script critic scores were 6.3 to 7.2 (target 8, no score under 6). Four fresh directors, then script-critic, frame-critic and viewers. A story that changes needs a re-render (15 to 25 min each). | 45 to 110 min |
| 3 | Run story-viewer and a video critic on the finished films (so far only storyboard frames were viewed). | 15 min |
| 4 | Engine gaps seen in two or more stories: blank-block props (slips, flyers, phones), no text on benches or paper, a hamster that does not read as one, crowd wides with tiny people, no door that opens, stiff arm poses. | open-ended |
| 5 | Listen to the audio. The agent cannot hear it, so voice, music and sound effects are only measured. | user |
| 6 | Share the reference videos (see `skills/roblox-story-studio/references/reference-videos.md`) to tune pacing and look. | user |
| 7 | Review and merge PR #1. Copy `.claude/agents/` and `CLAUDE.md` into `~/.claude/` so every session uses them. | user |

## Known limits
- Original frames, voice and audio files are not in git (3 GB). Rebuild with `build_story.mjs`, `storyboard.mjs`, `render_film.mjs`, `audio.mjs`, `encode.mjs`.
- Render at most 4 workers; 7 times out loading the page.
- `outputs/` holds re-encoded copies (CRF 25) of the films.

Full defect list with owners: [REMAINING_FIXES.md](REMAINING_FIXES.md).
