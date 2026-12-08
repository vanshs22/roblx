# Producer playbook (blockcine engine)

How to take one idea to a finished Short that beats the references. Numbers come from six measured reference videos, the v3.8 and
blocky-3d packages, and two rendered examples (`examples/taller-v3`, comedy; `examples/night-lamps`, horror). Gates are information:
a defended exception is fine, an undefended one is a bug.

## 1. Stages and stops

| # | Stage | You produce | Command | Stop for the person |
|---|---|---|---|---|
| 1 | Titles | 10 premises you can SEE, top 3 marked | | yes |
| 2 | Script | `beats.json` (job-tagged lines) | `python3 tools/script_check.py beats.json` | yes |
| 3 | Voice | `voice/` with word timing | `node engine/tools/voice.mjs` (via build) | sample clip |
| 4 | Cast | `bible.json`: cast `height_m`, facts, props, `profile` | | no |
| 5 | Plan | `scene.json`: blocking, actions, shots (each with a `purpose`) | `node engine/tools/build_story.mjs <dir>` | no |
| 6 | Pre-render review | storyboard table, C1 to C4 pass, preview sheets read | `node engine/tools/review.mjs <dir>` | **yes: say "start" before any render** |
| 7 | Render | frames | `render_film.mjs ... --from N --to M` in foreground slices | no |
| 8 | Encode | mp4 + loudness/motion/freeze checks | `audio.mjs`, then `encode.mjs` | no |
| 9 | Independent critic | report with scores and MAJOR list | fresh sub-agent, pixels only | no |
| 10 | Fix loop | repeat 5 to 9 until zero verified MAJOR | | |

Set building (part of stage 5): pick or build each place's set with `references/set-realism.md` (real parts, sizes, layout, blocky
style). C9 SET_COMPLETE and SET_LAYOUT check it on build; tag `scene.worlds.<id>.place` when the set name does not say the place.

The old order put the only video stop after a 30 minute render. Stop 6 is the new gate: the person and a critic see the storyboard
before any frame is drawn.

Write `STATUS.md` in the package after every stage: stage done, what is next, open defects. End every reply with a "Next:" line.
Never overwrite a finished render: write `<name>-v2.mp4`.

## 2. Story rules ("In this town...")
- Hook of at most 20 words (about 4 s) that states the rule and a cost. Frame 1 already shows the threat or the odd thing.
- Beat jobs in order: hook, rule, cost, love, want, crisis, tries (2 to 3, rising), push, turn, payoff, answer, button.
- Design the reframe first (what the viewer wrongly believes), then plant two clues before it. Strong characters fail first.
- Payoff at 53 to 81 % of the story (median 70). The last line adds a fact and calls back to the hook; it never repeats it.
- Show the loser of a payoff. Keep a counting or chant line that returns changed.
- Every number, height, event is a fact `F#` in the bible, measured by C2 and shown whole in a shot (`shows`).

## 3. Camera grammar by story function
| Function | Shot | Length | Move |
|---|---|---|---|
| Hook | the odd thing on a person, 2 to 3 changes in 3 s | 0.8 to 1.5 | snap in on the odd detail |
| New place | wide on the place word | 1.2 to 2 | slow push |
| "Everyone / nobody" | longest wide (flag `crowd`) | 1.5 to 2 | still or push |
| List of three | one cut per item, each tighter | 0.7 to 1.2 | cut |
| Reaction | separate close-up with a new face | 0.8 to 1.5 | push 3 to 5 % |
| Proof insert | the thing, once, never repeated | 0.6 to 1.5 | cut or snap |
| Payoff | longest hold plus its proof (up to 7 s only for the final reveal) | 2 to 7 | push |
| Dread | one held shot, light low | 1.5 to 3 | very slow push |
| Scare | held calm, then a sudden cut + snap + flash + stinger | 0.5 to 1.5 | snap 0.2 over 0.3 s |
| Fall / run | still wide camera or follow, squash landing | 1 to 2 | follow |
| Anger / power | low angle, closer as it climbs | | push |
Rules: cuts per 10 s 7 to 12 (horror 5 to 10); mean shot about 1.1 to 1.5 s (horror up to 1.9); no shot under 0.6 s unless a planned
flash; every place arrival opens on a wide; never three same-size shots in a row; every shot has a move (the engine adds a 3.5 %
auto push; `move:false` disables it). **No camera roll.** One 4 degree roll on a hit peak is the most any style may use. Fix an
empty bottom third by lowering the camera, not by cutting wider.

## 4. Acting and animation (convert studs to metres, u = height / 5.2)
- Idle sway always on; fades out during IK reach. Blink 0.1 to 0.12 s.
- Emotes in the engine: shock, recoil, cheer, hop, laugh, nod, shake_head, point, think, proud, facepalm, wave, tremble, cower,
  freeze, gulp, sob, knock. Give the narrator a different body pose per beat; a held arms-out idle was marked MAJOR.
- Numbers: tremble 7 Hz at 0.035; shock hop 0.4 over 0.28 s; laugh bob 0.07 x |sin 11t|; sob 0.03 at 3.5 Hz; run period 14 frames,
  hips +-55 degrees, torso lean 28 degrees; panting bob 0.08 x sin 9t; impact shake 0.5 degrees decaying 0.75 per frame.
- Easing: snap bezier (0.2, 0.9, 0.3, 1); overshoot backOut (0.3, 1.5, 0.5, 1); settle exp(-frames/4).
- Missing in the engine (known gaps): overlap and follow-through on arms, arcs on head turns, run and tumble clips.

## 5. Captions and voice
- 1 to 3 words per chunk, Lilita, 0.105 W, stroke 0.24, key word coloured; a chunk ends at a clause and never on a function word.
- Voice: Edge Ava, rate +8 %, pitch -6 Hz for horror. Pauses 0.3 s, 0.5 to 0.8 s at a beat change; tail after the last word 1.0 s.
- First word at 0.0 s. Face never under the caption band (y 1090 to 1330 of 1920).

## 6. Sound
- One SFX per visible event, about one per 4 s. Whoosh 7 dB under the voice peak, plain cut tick -19 dB, music about 16 dB under voice.
- Synth kinds: thump, heartbeat, stinger, creak, whoosh, hit, pop, thud; CC0 wavs in `engine/assets/sfx/` (drip, thunder, hiss).
- Beds: `drone`, `heartbeat` (60 to 110 bpm ramp). The score ducks to 4 % around any stinger or thunder of gain 0.6 or more.
- Targets: -14 LUFS, true peak under -1 dBFS. You cannot hear audio: report measurements only and say so.

## 7. Look
- Mood table in `engine/src/world.js` (`MOODS`). Each mood has a rim light behind the subject. Horror: sun 0.9, hemi 0.55, fog 9 to 60,
  `dim:0.55` darkens the world as lamps die. Light the dark figure: a lantern point light 16 at 12 m; a black outfit with no fill
  reads as a silhouette (MAJOR).
- Tone targets: L* mean 46 to 50, p95 82 to 86, chroma 26 to 30. Grade the coda late afternoon.

## 8. The critic loop
1. Build, then read `critique/storyboard.md` and the preview sheets yourself.
2. After encode, launch a fresh sub-agent that sees only the mp4 path and the rubric (hook, story, camera/cutting, animation,
   look/light, captions, sound, ending, 0 to 10; MAJOR/MINOR with timestamp and file to fix). Reviewer noise is about 4 points.
3. Verify each MAJOR on full frames before fixing. Stop when none is left. A high measured score with a low visual score is gaming.

## 8b. Scroll test (required, twice)
Run `references/scroll-test.md`: ten simulated viewers on the timeline before the render and on the frames after it. Gate: `scroll_gate` in profiles.json. The panel is a rehearsal, not a forecast; say so.

## 9. Message to fix (build and review output)
| Message | Meaning | Fix |
|---|---|---|
| `C0 narration_unshown` | a visible verb in the line has no action | add the action or `ir.not_literal` (see story-director.md) |
| `C0 posture_reset` / `hide_not_concealed` / `teleport` / `through_geometry` | a character state error | see story-director.md section 7 |
| `C1 plain_cuts: N plain cuts in a row` | no size change, push or effect | vary size, add `snap`, `push` or an `fx` |
| `C1 first_sentence_words` | hook too long | cut to 20 words |
| `C1 unflagged_crowd` | 3+ people in a shot | `crowd:true` or fewer `subjects` |
| `C9 SET_COMPLETE` / `SET_LAYOUT` | the set misses a part a real place has, or props overlap, block a door or leave the room | add or move pieces (set-realism.md); `--strict-world` makes them errors |
| `C3 solver: X blocks the view of Y` | a set piece is between camera and subject | move the subject, or change shot size or angle |
| `C3 bystander Z partly in frame` | a shot's `full` frames only `subjects[0]` | use `wide` for two, or a single subject |
| `C3 outside every camera lane` | camera would leave the street | shorten walks, keep movers close, drop `follow` |
| `compile: word "x" not in "line"` | an action anchors on a word that was rewritten | retarget `w:word` in the generator |
| `C4 headroom` | head touches the top | small `crop` or lower subject; a warning only |
| `C4 subject_hidden` | object-ID pass sees under 60 % of someone | change angle or hide the bystander |
| encode `black frames` | a fade; only allowed in the last 0.5 s | |

## 10. Retention (why these numbers)
About 71 % of viewers decide in 3 s and a 3 s hold is the gate: put the rule and a person in the first 3 s. A loop ending (last line
echoes the hook with a new fact) lifts average % viewed above 100. Ask one comment question tied to the open rule.

## 11. Pitfalls from the references
Grep one changed line after every patch. Never prompt the aligner. A one-frame flash is a defect unless planned. Bloom capped at 0.35
with many flames. Derive SFX from on-screen effects. A shot mostly empty sky is at most 0.65 s. Never keep a hold over 4 s except the
final reveal. Never copy lines, jokes or names from the references.
