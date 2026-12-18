# Scroll test: ten simulated viewers before you render, and after

Adapted from tryscouty/scouty-skills `scroll-test` (read 2026-12-08). A rehearsal, not a forecast: the viewers are simulated, so say so in every report. It finds weak moments a real feed is likely to punish; it does not predict views.

## When
1. **Pre-render (cheap, required):** after `build_story` passes C0-C12, on the shot timeline and script. A failing hook costs nothing to fix here.
2. **Post-render (required before "done"):** on the finished video's frames (one every 0.5 s in a contact sheet) plus the same timeline.
3. **After posting:** compare where real viewers left with where the panel left; keep the viewer profiles that matched, replace the ones that did not.

## Steps
1. `cd engine && node tools/scroll_timeline.mjs <storyDir>` writes `critique/scroll/timeline.md` (second, what is said, what is on screen, effects) and `roster.json` (3 ideal viewers aged 10-14, 3 nearby, 2 casual, 1 skeptic, 1 fan). Edit the roster to fit the niche; keep the spread: do not cast ten ideal viewers.
2. **Each viewer watches alone.** Start ten subagents at the same time (max 4 at once: run in waves of 4). Each gets ONLY the timeline (post-render: also the contact sheet) and its own profile line, never the other reports, never real numbers. Prompt:
   > You are viewer {id}: {who}. You just saw the previous video in your feed. Watch this video second by second from the timeline. You are not kind. Reply with JSON only: {"id":{id},"kind":"{kind}","scroll_s":<second you would scroll, or null if you stay to the end>,"moment":"<the exact words or picture at that moment>","why":"<one honest line in your own voice>","tag":"<one of: slow-hook, unclear-who, unclear-what, no-stakes, boring-visual, confusing-cut, caption-hard, too-long, cringe, no-payoff>","would_keep":"<what would have kept you five more seconds>"}
   Save each reply as `critique/scroll/viewer-{id}.json`.
3. `node tools/scroll_moderator.mjs <storyDir> --strict` counts: gone by second 3 and 10, stayed, median scroll second, reasons grouped (3 or more viewers with the same tag = a finding, fewer = a note), writes `scroll.md` and `scroll.json`, and fails the gate in `data/profiles.json` `scroll_gate` (at most 3 of 10 gone by second 3, median scroll at least 60 % of the video, at least 3 stay).
4. The moderator (you) turns each finding into a fix, with the line rewritten, and a rewritten first 5 seconds if the hook is the finding. Then rebuild and re-run the panel: a fix is not done until the panel passes.

## Tag to fix
| tag | fix lives in |
|---|---|
| slow-hook / no-stakes | first 3 s: something moves, the odd thing is visible, the question is asked (story-craft.md, reference-videos.md) |
| unclear-who / unclear-what | wide + detail + person sequence, name on screen, the place shown (director-method.md, C8 NAMED_IN_FRAME) |
| boring-visual | shot length, push/zoom, effects, a new thing every 2 s (camera_moves.json, C1 plain_cuts) |
| confusing-cut | axis, size jump, continuity (C8 AXIS, C11) |
| caption-hard | caption colour, chunking, position (captions rules) |
| too-long / no-payoff | cut the middle, end on the payoff frame (profiles.json length_s, ending) |
| cringe | line rewrite; banned phrases (profiles.json) |

## Keep it blind
If real numbers for this video exist, viewers never see them. Report the panel first, then set the real numbers beside it, and say whether the run was blind.
