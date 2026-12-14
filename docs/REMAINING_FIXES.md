# Remaining fixes (rounds 3 to 5)

Owner key: **engine** = code in `engine/`, **skill** = docs or critic rules in `skills/` and `engine/critics/`, **director** = story-level, not a systemic fix. A defect seen in two or more independent stories is an engine or skill defect (see `references/critics.md` section 3).

Order inside each group is by damage to the finished picture.

## A. Release blockers
| Fix | Owner | Notes |
|---|---|---|
| `r5-leftside` motion gate: vertical wobble 1.62 vs limit 1.4 | engine | No follow shots in this film, so the cause is elsewhere. Run `motion_audit.py --shots`, find the shots, then re-render only those frames. |
| Script critic average below 8 (6.3 to 7.2) | skill, director | One more director round using the round-4 and round-5 lessons in `writing-masterclass.md`. |
| Nobody has heard the audio | user | Voice (Edge TTS), music and effects are only measured. |

## B. Picture: engine
1. **Props are blank blocks.** Slips, flyers, phones, keys, chalk, fingers do not read. Needs shaped models, and text on paper and benches (bench number, slip, register).
2. **Hamster and other animals do not read.** No animal rig; ears read as horns. Needs a small-animal body or a head prop kit.
3. **Crowd wides.** People are 10 to 12 % of frame height; extras in wides are tiny and cannot act (clap, tick, hand over). Needs a crowd framing mode and a minimum on-screen size for the acting subject.
4. **Doors do not open.** No door open/close or enter/leave; no porch or doorbell in `home_in`. A girl who rings and enters cannot be shown from outside.
5. **Arm poses are stiff blocks** (`hold_out`, `hand_on_chest`, `hold_belly`, `on_cheek`). Kneel and crouch read as sitting or bowing. Missing: book over mouth, hug, sleeping, facepalm, hand over object. `arm('out')` stays a T-pose; `em('shock')` and `em('cower')` can leave arms raised.
6. **Sitting down and standing up snap.** No transition animation; a seat mark inside a collider needs a walk-out first.
7. **Held lights do not light.** `lantern` and `flashlight` props are geometry only (street lamps are real lights).
8. **Face still weak:** `confused` is the same as `worried`, `disgust` is close to `frown`.
9. **Wide shots in rooms:** ceiling and lamp still blow out in some wides (the ceiling was darkened once); floor fills 35 to 45 % of portrait frames.
10. **Caption band** sits over torsos and knees; solver does not frame subjects above it.
11. **Camera lanes:** library `back` lane starts at y 0.8; yard lane starts at z 6 so people at the tower foot fail close shots; low angles of a short subject (under about 1 m) are impossible in the classroom lane; no view along a lamp row on the street.
12. **Set geometry:** library desk hides the librarian; `table_a`/`table_b` block shots; counter hides people in `bakery_in`; playground fence at z -10 is outside the lanes; bakery bloom washes out the end still; costume cannot change between worlds; `hat` is a top hat; `cap` and `beanie` read as flat bands.
13. **Small:** `body slouch` bends the `old` body double; `em gulp` forces the worried face; `shot.ots` does not show the shoulder; `look` at a landmark turns the body away; `slide` on a walking subject fails `subject_cut` while the `track` preset uses `slide`; the solver silently reduces push amounts.

## C. Checks and tools
| Fix | Owner |
|---|---|
| C1 `static_subject` counts only the first subject and forces gestures; C1 wants short shots while C3 `read_time` wants long ones (0.4 to 0.6 s shots result) | skill |
| C3 `too_small` fails follow shots and a medium of two people more than 1.5 m apart | skill |
| C5 does not know clock times or "Monday" as a time word | skill |
| C6 `ir.not_literal` rejects ordinary verbs (listened, waits, set) | skill |
| Gesture overlap errors show only on the next build; compile reports only the first over-long walk | engine |
| Two walks in one beat need about 0.5 s spacing; a second walk starting at the first one's end is dropped silently | engine |
| `w:` anchors must be words in that beat's line (`w:tower#2` fails if the word appears once) | skill (docs) |
| `storyboard.mjs` logs 404 "Failed to load resource" and writes a `b6s4`-style recut frame without saying so | engine |
| Storyboard draws only each shot's first frame; changes inside a shot (a lamp lighting, a crown moving) never show | engine |
| Render workers above 4 time out loading the page | engine |
| `stinger` sfx unverified; sheet numbering is out of beat order | engine |
| Add `repeat_shot` and proof-object-in-frame checks to C3 (frame critic asked for both) | skill |

## D. Docs
- Which way the `street` camera faces (characters facing +z face the camera; a bus-stop scene at rotY pi failed C3 in six shots).
- Props use world coordinates plus the world origin offset (500 m); props placed in a second world need re-placing.
- A person in `place` but not in `foreground` or the subjects is invisible.
- Reconcile pacing profile names (`comedy | warm | horror` in the docs against `comedy | town_short | town_long` in `data/profiles.json`).
- Re-check landmark ids and lane boxes in `camera-and-sets.md` against the sets.

## E. Needs you
- Reference videos (to tune pacing and look).
- Listen to the audio.
- Review and merge PR #1; copy `.claude/agents/` and `CLAUDE.md` into `~/.claude/`.
