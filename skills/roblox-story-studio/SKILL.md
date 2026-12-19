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

## Newer pipeline (v2): use this for Blender-rendered films
`scenes/produce2.py` replaces the old director for 3D Blender output: gated story, screenplay, persistent world, cinematography, storyboard and animatic approval before render, audio/subtitle checks and full-video QA. Commands: `../../docs/PRODUCTION_PIPELINE_V2.md`. Known quality gap vs the reference videos and the fix list: `../../docs/REFERENCE_COMPARISON.md`, `../../docs/SKILL_FIXES_NEEDED.md`. The 15 v2 skills are under `../blender/`.

## Start here: story director (character state)
Before writing `scene.json`, read `references/story-director.md`: the IR, the action library (run, hide, peek, persistent stance), the
cover and camera rules and the C0 state critic. Characters hold a posture until an explicit `stance`; a line that says "hid" or "ran"
must have a `hide` or a run in the same beat, or the build stops. Audit, results and limits: `../../docs/STORY-DIRECTOR-CHANGES.md`.
Regression example: `examples/night-lamps-v2/` (hide behind crates), compare `examples/night-lamps/` (before).

## Start here: producer playbook
Read `references/producer-playbook.md` first. It holds the stage table with stops (including the pre-render "start" stop), story rules,
camera grammar by story function, acting and sound numbers, look numbers, the independent-critic loop and a message-to-fix table.
Check a script with `python3 tools/script_check.py beats.json`. Worked examples: `examples/taller-v3/` (comedy profile) and
`examples/night-lamps/` (horror profile: `bible.profile:'horror'`, lamps as story objects, dark score, rim light). Everything below
from "How the engine is used" to "Post" is the older v3.8 flow: use it only when the blockcine engine cannot do the job.

## Blockcine pipeline (engine v2, supersedes the v3.8 renderer rules below)

Pipeline: `bible.json` (facts ledger, cast with `height_m`, landmarks) → `beats.json` (lines) → voice → `scene.json` (blocking, actions, shots) → `node engine/tools/build_story.mjs <dir>` (compiles; runs the C2 logic and C3 storyboard critics; refuses to continue on failure) → stills review → `engine/tools/render_film.mjs` → `engine/tools/audio.mjs` → ffmpeg encode → motion audit + loudness + contact-sheet review. A worked example is `examples/taller-v2/`.

**Plan before render (new, blocks the render).** `build_story.mjs` now runs C1 first: story rubric, edit plan and action density, on the compiled plan, before the slow camera solver. It writes `critique/storyboard.md` (the shot table to read) and stops on errors. Then C2/C3, then `engine/tools/review.mjs` (C4: three real frames per shot, counts visible people, checks heads and exposure) and you read its preview sheets. Only then render. Prompts, device table and thresholds: `references/plan-templates.md`; thresholds: `data/profiles.json` `plan_gate`. Taller v2 passed every old gate and was still dull (5.4 cuts/10 s, no zooms or effects, 41 % of shots with 2+ people); C1 would have failed it with 24 errors. The v3 example is `examples/taller-v3/` (8.8 cuts/10 s, 85 % solo shots, 6 snap zooms, 10 effects).

Direction rules: a shot shows exactly the characters in its `subjects` (everyone else is hidden for that shot; `solo:false` keeps real bystanders); the person a line is about is alone in the frame; every shot of a second or more has its subject doing something (`emote`, gesture, walk, hop); effects (flash, shake, speed lines, vignette, snap zoom) go on peaks and are planned, not sprinkled.

**Word plan (new, blocks the build).** Before shots are written, declare `bible.hero`: for every spoken noun the viewer must picture, the subject that is on screen when the word is said (`references/word-plan.md`). Generate the shots with `heroShots()` from `engine/tools/wordplan.mjs`. C16 measures, on the compiled timeline, that the subject is in the shot running on the word, fills enough of the frame (person 40 %, face 20 %, landmark 18 %, prop 15 % of the frame height) and that the shot starts within 0.25 s of the word. A failing row is an ERROR; a spoken character, landmark or prop name with no row is a WARN. Never narrate a thing the picture does not show at that moment.

**Variety, hook and payoff (new, blocks the build).** C17 fails a cut list with more than 2 shots in a row on one subject, one object on screen for over 25 % of the film, or a state word ("turned red", "went dark") with no `tint`, `lamp` or `door` act on the object. It warns on a hook with no character in the first 3 s and on two adjacent shots that are the same picture. Point at things with `{act:'reach', target:<landmark id>}`, not the fixed `point` arm pose. See `references/variety-and-payoff.md`.

Logic rules (the critics enforce them; do not work around them):
1. **Every claim is a measured fact.** Each stated height, speed, number or event is a fact `F#` in the bible with a check, and at least one shot lists it in `shows`. C2 measures it in the compiled timeline and confirms a shot shows it whole. A stated height is a `height_m`, never a guess.
2. **Landmarks come from the bible** (`height_m`, `plinth_m`). Never random. If the text says a statue, wind, crown or door, it is on screen.
3. **Wind** mentioned in the text must be visible (particles on at least 10 per frame) for the whole event. **Cause and effect** (wind carries the crown) is checked by direction and time.
4. **No teleports.** Someone who is somewhere else gets a walk. Nobody changes place inside a shot.
5. **Growth** (a compliment adds inches) goes through the growth rule, runs fast, and ends inside its own shot.
6. **Nobody is cut by the frame.** Close-ups crop people, so `face` and `medium` are turned into full-body shots unless the shot sets `crop: true`. Bystanders are whole or fully out of frame; a person hidden behind a set piece or another character is rejected.
7. **People must be readable.** The biggest person in a shot is at least 25 % of the frame height (wide shots 10 %). A portrait frame is narrow: two people side by side must stand under about 1 m apart, or the shot is `wide`. Single shots need neighbours at least 2 m away, or list the neighbour in `subjects`.
8. **Captions** are placed away from heads automatically; a caption on a face fails C3.
9. Read the contact sheets yourself (C4/C7) after the render: heights readable, wind visible, whole bodies, faces right, badges legible. You cannot hear audio; say so and give the loudness numbers and where the sounds are.

## FEAT-003 additions (backgrounds, grade arc, action verbs)
- **Set `lamp_row`** (`engine/sets/lamp_row.json`): a 90 m street with 32 flame lamps and haze planes, moods `dusk_town` or `nocturne`. New piece kind `lamprow` in `engine/src/world.js`; flame size is clamped to 3.
- **Embers:** `{act:'fx', kind:'embers', dur, centre, half, count}` is a looping moving effect for long shots (`engine/src/effects.js`).
- **Grade arc:** give a beat a `grade` in `beats.json` (`magenta_dusk`, `ember_red`, `teal_night`, `warm_amber`, `cold_horror`, `day_haze`, ...). `tl.grades` blends the looks between beat midpoints, so a film can go from magenta dusk to ember red. Without `grade` the single `bible.look` applies as before.
- **Shadows:** every character gets a contact blob and a long soft cast blob (blobs, not a shadow map).
- **Critic C18** (`engine/critics/c18_actionverb.mjs`, runs in `build_story.mjs`, skip with `--skip-verbs` only for diagnosis): ACTION_VERB_SHOWN, PAYOFF_BEFORE_INTRO (`bible.payoffs`), SHOT_NO_MOTION_FX (warn). Ambient embers do not count as evidence for light verbs (needs a `lamp`, flame or burst event). A noun use ("the lamps", "far away") is waived per beat with `bible.verb_waivers = [{word, t?, shot?}]`. With no voice timing C18 prints SKIPPED, not PASS. Details and what is still not enforced: `references/variety-and-payoff.md`, section FEAT-003.
- **Captions** are phrase chunks of up to 4 words; a lone non-key word no longer becomes its own caption inside a sentence.
- **Caption styles**: `bible.caption_style` = `phrase` (default), `oneword` (one bigger word per card, on its word) or `caps_dialogue` (a character's `speak` words in caps with no key colour, narration in script case with key colour). Key-word roles: `bible.caption_roles {danger:[words], emotion:[words]}` colour those words orange `#FF8A1E` / pink `#FF6FAE`, other keys yellow `#FFD21F`; override with `bible.caption_colors {default, danger, emotion}`.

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
sh tools/setup_workspace.sh <workspace> [path/to/roblox-shorts/template]   # also applies tools/patch_engine.py
. <workspace>/studio.env          # before every render command (HOME, browser wrapper)
sh tools/fetch_upstream.sh        # optional: remotion + three.js skills for reference
```
The engine is not bundled (its face pack and models carry their own licences): install the `roblox-shorts` skill, then point setup at its `template/` folder. Setup also fixes the two things that stop a headless browser in containers (read-only HOME, root without `--no-sandbox`). It prints `READY.` when a test picture renders.

## How the engine is used: plan first, frames second, video last

Every story is **directed** (`"directed": true`). The engine then adds nothing of its own: no guessed gestures, no extra
cutaways, no mouth flaps on narration, no camera swings. You plan every shot (camera, frame, subject, one face per person, a named
gesture, props, sounds), the engine draws exactly that, and the audits check the result. Build the plan with a script
(`examples/taller/plan_taller.py` is the pattern) and let `tools/plan_timing.py` place each cut on a spoken word from the real
voice timing. `references/emotion-and-gesture.md` says which face, gesture, frame and camera fit each feeling.

## The director's method (read `references/director-method.md` before step 2)

A film, not a list of cuts. Write the story first (premise you can SEE, a hook on a person in the first seconds, a want and a flaw
the ending turns into the tool, 12 beats, a callback gag and a follow-up hook; length follows the beats, about 55-80 s for a full
town story). Then direct every line with an `intent`, a `see` and, for every shot, a `why`. Hold a feeling as long as it needs;
cut when the viewer has understood. The reference videos are evidence of what works, not a rulebook: pace, camera movement and shot
length follow the story. The camera moves only when the plan says so (`dolly`), and never tilts. Characters are picked from the 102
textured outfits with pinned hair; the background gets depth from `taste.look` (`ambient`, `blur`).

## The flow

| # | Step | The person gets | Stop |
|---|---|---|---|
| 1 | Brief | kind and length chosen | yes |
| 2 | Ideas | 10 ideas, top 3 marked | yes |
| 3 | Script | script, word count, check results | yes |
| 4 | Voice | one sample clip | yes |
| 5 | Cast and world | character list with silhouettes, places | no |
| 6 | Directed plan | one shot list per line, cuts placed on words | no |
| 7 | Frames | storyboard stills, plan-sheet, frame checks | yes |
| 8 | Video | 720p portrait at 30 fps | yes |
| 9 | Audits | video, motion and frame audits, strips watched | no |
| 10 | Post | title, description, hashtags, 2 thumbnails | no |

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

### 6. Directed plan
Write the plan as a script (`S(camera, frame, subject, who, face, act, at, talk, has, sfx)` per shot; see `plan_taller.py`). Then:
```
python3 plan_<story>.py story.json voice/timing.json     # places each cut on a word, relaxes faces held over 1.8 s
node plan-scene.mjs <scene> --force                      # engine notes: read every line, fix what matters in one pass
python3 studio/tools/studio_check.py plan story.json --seconds <voice seconds>
```
Lines over about 4 s are split into two beats (same narration). Change `story.json` only through the plan script.

### 7. Frames (STOP)
```
node render.mjs stills                                   # about 3 minutes; no ISSUE / CLIP / PLAN lines allowed
python3 studio/tools/frame_check.py story.json stills --sheet stills/plan-sheet.jpg
python3 studio/tools/frame_metrics.py stills --hero '<hero hex>'
```
Look at `plan-sheet.jpg` (every still with its subject, camera, frame, face, gesture and cut word) as a viewer who never read the
script: does each frame show its line? Is the subject readable, whole and facing us? Is a prop left over from an earlier shot?
Fix the plan, not the video. Most fixes happen here.

### 8. Video (STOP)
`node render.mjs video --res 720` (portrait 720x1280, 30 fps; about 30 minutes for 60 s here, drawn in 10 s chunks so a killed render resumes). Run it in the background and poll the log; a single tool call is limited to 30 minutes. Never use `--draft` for a video you will audit:
it halves the frame rate and looks choppy. After a plan edit only the changed lines are redrawn.

### 9. Audits
```
python3 studio/tools/video_audit.py out/video.mp4 --gate      # cuts, motion, captions, audio, loudness
python3 studio/tools/motion_audit.py out/video.mp4 --gate      # camera smoothness, zoom snaps, wobble, drift, jump cuts, fps
sh studio/tools/strip.sh out/video.mp4 <start> 1.6 out/strip.jpg   # watch every effect, climax and cut as 10 fps strips
```
The gates are calibrated on the six references and are information, not law: a calm camera or a long hold is a choice, so only
extremes fail (a frozen film, a camera that snaps or wobbles, roll over a few degrees, under 24 fps). They cannot see a wrong prop,
a wrong face, a hidden character or a blank close-up, so the strips and the plan sheet are part of the audit: look at them.

### Review loop (until it passes)
Run `analyze_video.py out/video.mp4 out/review` and compare shots per 10 s, mean and longest shot with the profile. Make strips of the key moments (`sh studio/tools/strip.sh out/video.mp4 <start> <secs> out/strip.jpg`) and look at them: the opening 3 s, every effect, the climax. Check loudness (`ffmpeg -af ebur128`, target -14 LUFS, peak under -1 dBFS). Fix the story, re-run `node render.mjs line <n> --res 540` for one line (about 100 s), and only then the full render. Draft first (`--res 540 --draft`), full `--res 720` last.

### 10. Post
Open the final sheet of the finished video (`tools/analyze_video.py out/<file>.mp4 out/review`), compare shots per 10 s and mean shot with the profile, list what to change. Write `out/post_text.txt`: title, description, hashtags, and a one-word comment call tied to the open question. Make two thumbnail stills (a face at shock or smirk plus empty space for 2 to 4 big words). Then update `studio/lessons.md` (at most 5 lessons, each naming the field or number and the evidence).

## Analysing a reference video
```
yt-dlp ... (the person's own cookies only if YouTube blocks the request; use a temp file, delete it after)
python3 studio/tools/analyze_video.py <video.mp4> <out dir> --srt <captions.srt>
```
It prints cuts per 10 s, mean/median/max shot and words per minute, and writes `sheet-N.jpg` (one frame per shot, labelled). Look at the sheets, then write the findings into `references/reference-videos.md` and add its transcript to the copy guard: `python3 tools/build_ngrams.py <dir with .srt>`.

## Files

- `references/word-plan.md`: every spoken noun gets its picture on the word (`bible.hero`, C16, `engine/tools/wordplan.mjs`).
- `references/variety-and-payoff.md`: C17 rules (subject runs and share, hook, state changes shown on the object), acting and reveal rules from the first full-render review.

| File | Read it when |
|---|---|
| `references/story-craft.md` | steps 2 and 3 |
| `references/character-bible.md` | step 5 |
| `references/shot-and-look.md` | steps 6 and 7 (shots, captions, light, sound) |
| `references/emotion-and-gesture.md` | step 6: faces, gestures, lips, camera per feeling |
| `references/reference-videos.md` | any step: what the viral videos do |
| `references/upstream-index.md` | custom effects, captions in Remotion, three.js look work |
| `references/3d-craft.md` | steps 6 and 7: why frames look flat, light, lens, weight, sub-frame quality |
| `references/scroll-test.md` | before render and after: ten simulated viewers, drop-off, fixes (`engine/tools/scroll_timeline.mjs`, `scroll_moderator.mjs`) |
| `references/set-realism.md` | step 5 and any set you build or edit: real parts, sizes and layout per place type, engine gaps (C9 SET_COMPLETE, SET_LAYOUT) |
| `data/profiles.json` | the numbers the checks use |
| `template/lessons.md` | copied into every workspace; holds what the first test story taught |
| `examples/taller/story.json` | a complete original story that passes every check |
| `tests/run.sh` | after editing the checks |

## What this studio does not do (yet)
- It does not bundle or rebuild the engine; it drives v3.8.
- Remotion video rendering does not run on glibc below 2.35 (still frames do). The default engine path does not need it.
- Audio cannot be judged by the agent. Ask the person to listen.
