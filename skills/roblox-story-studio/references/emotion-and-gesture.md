# Emotion, gesture, lips and camera (what to plan, shot by shot)

Learned from the first three test videos (glitchy poses, wrong faces, lips moving on silent beats, camera swinging round).
Directed mode (`"directed": true`) is how all of it is controlled: the engine adds nothing the plan does not say.

## The rules
1. **One face per person per shot, chosen for the line's feeling.** A face holds at most 1.8 s; relax an intense face on a word (`plan_timing.py` does it). Names the engine has: neutral smile smirk frown sad angry determined oh talk scream shout scared freezing cry happy sleep grin cute wink love cool worried teeth dizzy epic laugh squint bored tongue stare star spiral fang shy xd shock sweat tear shine mad blank hungry confused sideeye nervous peek.
2. **Avoid faces that read wrongly at phone size:** `epic` (reads as a squint), `dizzy` outside a real knock, `blank` (looks broken), `squint`/`xd` for anything but laughing.
3. **Lips move only when someone speaks on screen.** Narration over a face keeps the mouth still. Put `"talk": "<name>"` only on a shot where that person says their own words (a quoted line). `talk: ""` for nobody.
4. **One gesture per line, on the stressed word, named, never guessed.** In directed mode people without an `act` hold their style's idle, so a still character is intended. Give the gesture that matches the face:

| Feeling | Face | Gesture (`act` pose) | Frame |
|---|---|---|---|
| Admiration, love | love, shine, cute | adore_chin, hug_self, cute_lean | medium, face on a small character |
| Pride, win | grin, happy | tada, arms_up, hands_on_hips | low, medium |
| Shock, panic | shock, scream, scared | shock, hands_on_head, arms_up | medium; face only on a small character |
| Defeat, shame | sad, shy | slump, hug_self, shrug | low |
| Thinking, doubt | stare, worried, confused | think, shrug | medium |
| Cool, bored | cool, smirk, bored | arms_crossed, hands_on_hips | medium |
| Accusing, rant | angry, mad | point_accuse, rant_fist | low |
| Offering, giving | smile, happy | give, hold_up | medium, two |
| Greeting, cheering | happy, grin | wave, arms_up | wide |

5. **Words that look like poses are not poses.** "hides his face" made the character collapse on the floor, "walks" made him walk on the spot. Name the gesture (`hug_self`, `hands_on_head`) and add the verb to `unseen` if it is only in the voice.
6. **Physical moves are sequences.** Jumps, falls, rockets: define `sequences` (`rise`, `drop`, `slide`, `tilt`, with `ease` snap/quick/smooth) and call `{"seq": "rocket"}`. Built in: jump slap knocked_back turn_around look_back sneak.
7. **Props are removed when done.** A `heart`/`crown` stays on the character in every later shot until a shot says `"gone": true`.
8. **Camera is chosen, not guessed.** `camera: front` is the default, `low` only for power, anger, and a rocket; `two`/`over` for conversations; `wide` when arriving. Never `top` for action. Never change the camera side inside a line unless the plan cuts there. In `taste`: `camera: { shake: 0, push: 0.7, low: 0 }` (no handheld sway, a slow push-in on every shot).
9. **Size changes need space.** A small character must be framed `medium` or `face`; a 1.4x character must never get `face` (blank block). Put the tall and the small in one `two` shot before the change.

## The plan builder
`examples/taller/plan_taller.py` is the pattern: one `S(camera, frame, subject, who, face, act, at, talk, has, sfx)` call per shot, `at` is the fraction of the line where the shot starts, and `plan_timing.py` converts it to a spoken word using the real voice timing, keeps shots 0.65 s apart and 0.45 s from the end, and relaxes faces held over 1.8 s.
