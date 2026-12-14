---
name: roblox-story-studio
description: Use when asked to make, direct, improve or review a short vertical animated story video (blocky 3D characters, narrator voice, word captions) from an idea or a topic. Covers the script and its hook, characters, costumes, emotions and gestures, places, camera, lighting, storyboard frames, and rendering. Also use when a story video looks flat, confusing, off-script, or the picture does not match the words.
---

# Roblox Story Studio

One idea in, one finished 9:16 story out. The script comes first. The picture must say what the words say. Every shot has a reason. Critics find the defects; the skill is fixed so they cannot come back.

**Core principle:** if a story is wrong, find which layer owns the mistake (script, direction, engine, skill) and fix it there. A mistake that appears in two stories is the skill's fault.

## Setup (once per machine, then once per shell)
```
sh skills/roblox-story-studio/tools/bootstrap.sh      # node deps, headless Chrome, ffmpeg, CC0 assets, self-test; prints READY
. .tools/env.sh
```
Voice needs internet (Edge TTS). The engine is three.js in headless Chrome with software WebGL: about 1 s per 540x960 frame, 2 s at 720x1280.
Never ask for a key in chat. Never publish. Original work only: no lines, jokes, names or characters from a reference video; no brands, game names or real people; nobody is hurt on screen.

## The stages (each has a file to read first and a file it produces)
| # | Stage | Read first | Produces | Gate |
|---|---|---|---|---|
| 1 | Brief and ideas | `references/writing-masterclass.md` sections 1 to 3 | 5 premises with hook, rule, twist, why original; one chosen | person picks, or "just make it": take your best |
| 2 | Script | `references/writing-masterclass.md` | `beats.json` lines; `node engine/critics/c6_script.mjs <dir>` passes (the director agent runs this); the producer (lead session) runs the independent script critic agent, score >= 8 | C6 pass |
| 3 | Story card | `references/direction-bible.md`, `templates/storycard.md` | cast with costume reasons, places with reasons, per-beat feeling, gesture, background, shots with reasons | card complete |
| 4 | Build | `references/authoring.md`, `references/camera-and-sets.md` | `story.mjs` (DSL) -> bible, beats, scene; `build_story.mjs` passes C6, C5, C0, C1, C3, C2 | all pass |
| 5 | Storyboard frames | `references/critics.md` | `node engine/tools/storyboard.mjs <dir>`: real frame per shot; the author reads every sheet and fixes up to 4 rounds; then the independent frame critic and viewers | **STOP before render: show the sheets, wait for "start"** (the 4 fix rounds happen before the stop) |
| 6 | Render | `references/authoring.md` section 1 | `review.mjs`, `render_film.mjs`, `audio.mjs`, `encode.mjs`, `video_qa.mjs` | mp4 + QA numbers |
| 7 | Review | `references/critics.md` | video critic, viewers, fixes; `lessons` back into the skill | MAJOR list empty |

Do not skip 2 and 3: a good picture of a flat script is a flat video, and a rich script with a lazy card gives generic frames.

## What good looks like
- **Hook** in the first sentence: a strange fact about a person, 20 words at most, an event inside 1.5 s, the strange thing on screen in frame 1.
- **A twist you can see**, planted twice, that re-explains the hook, and a last line that adds a new fact and echoes a hook word.
- **Characters** each with a role, a want, a costume that says why, a silhouette nobody else has, and a face + gesture + posture on every beat.
- **Places** that are what the line says (park means park), dressed in foreground, middle and background, with the named object in frame.
- **Camera** with a reason per shot: establish, then change size every cut, one subject when the line is about one, insert for proof, hold the payoff. No roll.
- **Light** chosen by mood (day, golden, dusk, night, horror, interior) and changed only on a story turn. The engine supplies sky, depth, shadow, bloom and grade.

## Hard rules
1. The engine draws every frame; never substitute another tool for a preview. If it fails, report the exact error.
2. Gates are stops: show the thing, ask, wait. Exception: "just make it" skips the choices, never the critics.
3. Every claim comes from a file you read or a number a script printed. You cannot hear audio; say so, and report loudness numbers and where the sounds are.
4. One render at a time per machine unless the person asks for parallel slices; check the log; resume, do not restart.
5. Fix the story, not the critic. A critic you silence needs a written reason in the story card.
6. Sort every defect with `references/critics.md` section 3 before you fix it.

## Files
| File | Read it when |
|---|---|
| `references/writing-masterclass.md` | writing the hook, rule, twist, lines; the script critic rubric |
| `references/direction-bible.md` | casting, costumes, faces, gestures, sets, dressing, camera, light |
| `references/authoring.md` | every DSL call, anchors, props, gesture and voice rules, pacing table, message-to-fix table |
| `references/camera-and-sets.md` | what the camera solver demands, camera lanes, landmark ids, marks and moods per set |
| `references/critics.md` | code critics, independent critics, sorting defects, the improvement loop |
| `references/character-state.md` | character state: postures, hiding, running, what C0 enforces and what the engine cannot do |
| `references/producer-playbook.md` | pacing numbers, sound targets, retention facts, pitfalls from reference videos |
| `references/reference-videos.md` | what six viral videos do (study, never copy) |
| `references/emotion-and-gesture.md`, `shot-and-look.md`, `character-bible.md`, `story-craft.md` | older detail notes; direction-bible and writing-masterclass win where they differ |
| `references/legacy-v38-flow.md` | only for the old v3.8 renderer |
| `templates/` | `storycard.md`, `story.mjs` starter (`node engine/tools/new_story.mjs <dir>` copies them) |
| `agents/` | prompts for story-director, script-critic, frame-critic, story-viewer (also in `.claude/agents/`) |
| `data/places.json`, `data/profiles.json` | words the literal critic knows, pacing numbers |
| `engine/tools/lookdev.sh` | after any change to lights, sky, sets or grade: contact sheet of every set and mood |
