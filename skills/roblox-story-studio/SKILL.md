---
name: roblox-story-studio
description: Use when someone wants a vertical Roblox-style story Short ("In this town..." rule story, family comedy, horror or reversal mystery, chant, school drama, or their own script) built from blocky avatars in a 3D game world, with voice, word captions, music and sound effects, and rendered locally. Runs in approved stages (ideas, script, voice, cast, shot plan, stills, render, review) on top of the roblox-shorts v3.8 engine, with measured pacing profiles from viral reference videos, a copy guard, shot-plan checks and a lessons file that improves every video. Also use to analyse a reference video frame by frame.
---

# Roblox Story Studio

One idea in, one finished 9:16 Short out. It combines the best parts of nine reference skills and six measured viral videos:

| Taken from | What we use |
|---|---|
| roblox-shorts v3.8 | The engine (three.js, 49-face pack, ~60 cast presets, procedural worlds and rooms, plan-scene, plan checks, SFX plan, voice routes) |
| roblox-engine (Remotion) | Typed character constructor, actor-spacing and shot-length rules |
| blocky-3d-story-video | Approval gates, script checker, QA review, `lessons.md` loop |
| blocky-shorts | Light recipe (key, fill, rim, bloom, haze), framing numbers |
| in-this-town | Shots anchored to spoken words, audit mindset |
| 6 reference videos | Pacing profiles, caption colour logic, hooks, endings (`references/reference-videos.md`) |
| remotion / three.js skills | Routed on demand (`references/upstream-index.md`) |

The person only makes choices. You run every command and write every file. Explain in plain words; show code only if asked. Never ask for a key in chat.

## Hard rules

1. **The engine makes every picture.** Only the v3.8 `render.mjs` draws frames. If it fails, report the exact error; never substitute another tool for a preview.
2. **Read `studio/lessons.md` at the start of every session.** It overrides this file where they differ.
3. **Gates are stops.** At a STOP, show the thing, ask, wait. "Just make it": pick your top idea and default voice, stop only at the stills.
4. **Original work only.** Never reuse a line, joke, name or character from a reference video or from the engine's example scripts. `studio_check.py script` refuses any 5-word run that matches them. No game, platform or brand names in the script, captions, signs or title card (hashtags in the post text are the person's call).
5. **Kid-safe.** Danger is weather, heights, dark woods, a shadow. Nobody is shown hurt; horror ends on a line, not on gore.
6. **One render at a time, through `studio/tools/render.sh`.** It clears a stale render lock, starts the render with the right environment and writes a log. Check the log every 2 minutes and tell the person the latest progress line. If the log says `WAIT: another render is running`, the lock is stale: run render.sh again, do not start more renders.
7. **Every claim comes from a file you looked at or a number a script printed.** You cannot hear audio: say so, and say which sounds are where.

## Setup (first time)

```
sh tools/setup_workspace.sh <workspace> [path/to/roblox-shorts/template]
. <workspace>/studio.env          # before every render command (HOME, browser wrapper)
sh tools/fetch_upstream.sh        # optional: remotion + three.js skills for reference
```
The engine is not bundled (its face pack and models carry their own licences): install the `roblox-shorts` skill, then point setup at its `template/` folder. Setup also fixes the two things that stop a headless browser in containers (read-only HOME, root without `--no-sandbox`). It prints `READY.` when a test picture renders.

## The flow

| # | Step | The person gets | Stop |
|---|---|---|---|
| 1 | Brief | kind and length chosen | yes |
| 2 | Ideas | 10 ideas, top 3 marked | yes |
| 3 | Script | script, word count, check results | yes |
| 4 | Voice | one sample clip | yes |
| 5 | Cast and world | character list with silhouettes, places | no |
| 6 | Shot plan | plan table passes both checks | no |
| 7 | Stills | contact sheet of every shot | yes |
| 8 | Render | the MP4 | yes |
| 9 | Review and post | notes, title, description, hashtags, 2 thumbnails | no |

### 1. Brief
Ask once, as a numbered list: **kind** (1 town rule, 2 family comedy, 3 horror or mystery, 4 reversal/ironic twist, 5 chant, 6 own script) and **length** (7 s loop-bait, 15, 30, 45, 60, 90, 120 s). The pair picks the pace profile in `data/profiles.json`: `comedy`, `town_short` (up to 45 s), `town_long`. Write `kind` to `story.json`. Look goes in `story.json` under **`taste`** (`{ "theme": "sunny", "look": { saturation, contrast, warmth, brightness, bloom, bounce, sun } }`), never a top-level `look` key: the engine ignores it. Measured values per reference style are in `data/profiles.json` `taste_look`.

### 2. Ideas (STOP)
Read `references/story-craft.md`. Show 10 ideas as a table: premise line, what we see on screen, hero's flaw or role, the twist, last line, which ending type. At least 3 different kinds of visible effect (grow, glow, vanish, float, money, weather). Mark your top 3. A script the person brings is voiced word for word; suggest at most 3 changes and make none without a yes.

### 3. Script (STOP)
Write to the profile's words-per-minute (`town_short` and `town_long` about 215, `comedy` about 295). Run:
```
python3 studio/tools/studio_check.py script story.json     # or script.txt
```
Fix every `FAIL`; read every `WARN` and fix the ones that matter. Show the script with its word count and the check lines.

### 4. Voice (STOP)
Use v3.8's `voice.mjs` routes (`check`, `sample`, `make`; Fish "Roblox rant", ElevenLabs, free voice, or the person's recording via `import`). Words per minute after `make` must land in the profile range; adjust `--speed`. Run `node mouth.mjs` after any re-voice. Skip the paid sample on "just make it".

### 5. Cast and world
Read `references/character-bible.md`. Write `cast` (every person has `name`, `preset`, `why`, and a `look` object for the exact outfit: `skin`, `scale` 0.4-1.4, `top`, `pants`, `hair`, `wear`; the hero gets one signature silhouette and a colour nobody else wears) and `places` (a new place about every 10 to 12 seconds). **Pick builds that are colourful:** `world:park`, `world:meadow`, `world:market` measured chroma 30-56; `world:plaza`, `world:city`, `world:suburb` measured 12-20 (grey). Write the story to the place's landmark, not the other way round. A size change is two cast entries swapped with a poof plus a `stat badge`.

### 6. Shot plan
Every beat gets `place` and `shots` (`on`, `frame`, `who`, `face`, `does`). One visible verb per shot. Then:
```
node plan-scene.mjs <scene>        # the engine plans camera, acting, light
node render.mjs check              # engine PLAN: lines must be empty
python3 studio/tools/studio_check.py plan story.json
```
Fix every `PLAN:` and `FAIL` line before stills. Open on a `medium` of the person the rule acts on.

### 7. Stills (STOP)
`node render.mjs stills` (about 3 per line, small). Look at the sheet: is the rule visible on a person in shot 1, is each face readable, is the place right, does each `does` show? Fix every `ISSUE` / `CLIP` line, then run `python3 studio/tools/frame_metrics.py stills --hero '<hero hex>'`: it must print no FAIL (mean chroma 26-42 for bright looks, hero colour in 30% of stills or more; `--look moody` for dusk and horror). Loop until the sheet, the engine lines and the metrics all pass. No graphics card means 60% size and about 1-2 minutes per sheet: say so.

### 8. Render (STOP)
`node render.mjs video > out/render.log 2>&1` in the background. Report the `ESTIMATE:` line and each `rendering N%`. Offer `--res 720` or `--draft` for stories over 60 s on a slow machine. Re-run the same command to resume after a timeout.

### 8b. Review the video (loop until it passes)
Run `analyze_video.py out/video.mp4 out/review` and compare shots per 10 s, mean and longest shot with the profile. Make strips of the key moments (`sh studio/tools/strip.sh out/video.mp4 <start> <secs> out/strip.jpg`) and look at them: the opening 3 s, every effect, the climax. Check loudness (`ffmpeg -af ebur128`, target -14 LUFS, peak under -1 dBFS). Fix the story, re-run `node render.mjs line <n> --res 540` for one line (about 100 s), and only then the full render. Draft first (`--res 540 --draft`), full `--res 720` last.

### 9. Review and post
Open the final sheet of the finished video (`tools/analyze_video.py out/<file>.mp4 out/review`), compare shots per 10 s and mean shot with the profile, list what to change. Write `out/post_text.txt`: title, description, hashtags, and a one-word comment call tied to the open question. Make two thumbnail stills (a face at shock or smirk plus empty space for 2 to 4 big words). Then update `studio/lessons.md` (at most 5 lessons, each naming the field or number and the evidence).

## Analysing a reference video
```
yt-dlp ... (the person's own cookies only if YouTube blocks the request; use a temp file, delete it after)
python3 studio/tools/analyze_video.py <video.mp4> <out dir> --srt <captions.srt>
```
It prints cuts per 10 s, mean/median/max shot and words per minute, and writes `sheet-N.jpg` (one frame per shot, labelled). Look at the sheets, then write the findings into `references/reference-videos.md` and add its transcript to the copy guard: `python3 tools/build_ngrams.py <dir with .srt>`.

## Files

| File | Read it when |
|---|---|
| `references/story-craft.md` | steps 2 and 3 |
| `references/character-bible.md` | step 5 |
| `references/shot-and-look.md` | steps 6 and 7 (shots, captions, light, sound) |
| `references/reference-videos.md` | any step: what the viral videos do |
| `references/upstream-index.md` | custom effects, captions in Remotion, three.js look work |
| `data/profiles.json` | the numbers the checks use |
| `template/lessons.md` | copied into every workspace; holds what the first test story taught |
| `examples/taller/story.json` | a complete original story that passes every check |
| `tests/run.sh` | after editing the checks |

## What this studio does not do (yet)
- It does not bundle or rebuild the engine; it drives v3.8.
- Remotion video rendering does not run on glibc below 2.35 (still frames do). The default engine path does not need it.
- Audio cannot be judged by the agent. Ask the person to listen.
