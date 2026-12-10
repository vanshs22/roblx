# Critics: how a story gets checked, and who fixes what

Three layers. The cheap ones run on every build. The independent ones are fresh agents who see only the artefact.

## 1. Code critics (run by `engine/tools/build_story.mjs`, no judgement, no cost)
| Critic | Looks at | Stops the build when |
|---|---|---|
| C6 script | `beats.json` | hook over 20 words, throat-clearing, flat hook, missing job, a moral |
| C5 literal | bible, beats, scene, set files, `data/places.json` | the line names a place, object, time or feeling the plan does not show; a named person is off screen |
| C0 state | the compiled timeline | a narrated verb has no action, a posture resets, a teleport, a hide that does not hide |
| C1 plan | the compiled timeline | pacing, cut rate, static subjects, missing peaks and effects, crowd shots, empty first frame |
| C3 storyboard | the solved cameras | a person cut by the frame, hidden, too small, camera outside its lane |
| C2 facts | stated numbers | a stated height, count or order is not measured and shown |
| C4 review (`review.mjs`) | real frames | wrong people count, head cut, exposure |

## 2. Independent critics (fresh agent, sees only what a viewer sees)
Prompts are in `agents/`. Dispatch each with a clean context: give it the file paths and nothing else (no chat history, no author notes).
| Agent | Sees | Returns |
|---|---|---|
| `script-critic` | `beats.json` only | scores for the 10 rubric lines in writing-masterclass.md section 8, MAJOR list with rewritten lines |
| `frame-critic` | `storyboard/sheet-*.png` (annotated), `storycard.md` | per shot: does the frame show the line? costume, face, gesture, place, camera, light; MAJOR list sorted into **script**, **direction** or **engine** |
| `story-viewer` x 4 personas | `storyboard/clean-*.png` and the narration text, nothing else | what they think happened, where they got lost, what they felt, would they share, 0 to 10 for hook, clarity, emotion, look |
| `video-critic` | contact strips of the rendered mp4 plus loudness numbers | the same rubric on the finished film |
Reviewer noise is about 4 points: act on a MAJOR only after you have looked at the frame yourself, and when two reviewers agree.

## 3. Sorting a defect: script, direction, engine or skill
Every defect belongs to exactly one owner. Fix it there, never downstream.
| Symptom in the frames | Owner | Fix |
|---|---|---|
| The line is unfilmable, flat, or the twist is not planted | **script** | rewrite the line; re-run C6 and the script critic |
| The line is good, the place/costume/face/gesture is wrong or generic | **direction** (the story author) | fix the card and `story.mjs` |
| The author followed the skill and the result is still wrong | **skill** | the skill is missing a rule, a vocabulary entry, a template or a critic check: patch the skill file and add a critic check if it can be measured |
| The engine draws it badly (flat light, blank sky, hidden face, bad solve) | **engine** | patch `engine/src` or the set, then re-render `sh engine/tools/lookdev.sh` |
A defect seen in two or more independent story runs is a skill or engine defect, whatever the authors did. Write the fix as a rule with a number or a name
(a vocabulary list, a threshold, a template), and where possible as a check in `c5_literal.mjs` / `c6_script.mjs` / `c1_plan.mjs`, so the next author cannot repeat it.

## 4. The improvement loop (run it every time the skill changes)
1. Dispatch 4 fresh agents, each with only the skill and one topic (see `agents/story-director.md`). Each returns script, card, DSL, storyboard frames.
2. Read every sheet yourself. List defects per shot. Sort them with section 3.
3. Run `script-critic` and `frame-critic` on each; run the viewer panel on each clean sheet.
4. Patch the skill/engine for defects that repeat. Do not patch for a single author's slip.
5. Re-run step 1 with new topics. Stop when all four pass the code critics on the first or second build and the average critic score is 8 or more with no MAJOR.
6. Render the 4 videos in parallel slices, extract strips, run `video-critic` and the viewers again, and patch what they find.
