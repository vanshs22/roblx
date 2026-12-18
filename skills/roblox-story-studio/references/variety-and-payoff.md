# Variety, hook and payoff (C17, blocks the build)

Written after two independent reviewers watched the first full render of v7 "Thirteen" (28 s, GPU) and found faults that every earlier critic passed. Each rule below is enforced by `engine/critics/c17_variety.mjs` and is general: it applies to any story.

| Rule | Tier | What it measures | What to do |
|---|---|---|---|
| `subject_run` | ERROR | More than 2 shots in a row on the same subject set. v7 had 5 clock shots in a row (0.5-6 s). | Cut to a character, a reaction or another object between returns to the same thing. |
| `subject_share` | ERROR | One non-character subject on screen for more than 25 % of the film. v7: the clock, 28 %. | Show the object's effect on people instead of the object again. |
| `near_duplicate` | WARN | Two adjacent shots with the same subjects, size and angle: the viewer sees no cut. | Change size, angle or subject, or merge them into one shot with a move. |
| `hook_no_character` | WARN | No character is the subject of any shot in the first 3 s. | Open on a face or a threat in progress. The references open on a face with a clear expression. |
| `state_no_change` | ERROR | A state word (red, dark, dead, bright, glowing, burst) is spoken and no `tint`, `lamp` or `door` act overlaps it (-0.3 to +0.6 s). | Add `{act:'tint', mat:'clock_glow', color:[1,0.1,0.08], at:'w:red'}` so the object itself changes. |
| `state_screen_only` | WARN | Only a full-frame `wash` or `flash` marks the change. A pink frame over a white clock does not read as "the clock turned red". | Tint the object; keep the wash as a second layer. |
| `dead_air` | ERROR above 6 s, WARN above 4 s | No lamp, tint, door, shake, flash, wash, effect or walk for that long. Cutting between shots is not an event; the picture itself must do something. | Add the event the narration names (a lamp dies on "dark", the square shakes on "struck"), or cut the stretch. |
| `no_people_run` | WARN above 3 s | Consecutive shots with no character in them (a clock, a lamp, an empty street). | Show who is looking at it. |
| `threat_absent` | ERROR above 10 s, WARN above 7 s | `bible.threat` (a character id) is not the subject of any shot for that long. Every viewer who stayed on v7 was held by the black-eyed double; everyone who left did so while it was off screen. | Put the threat back: a shape at a window, a hand, a reflection. |
| `state_no_change_door` | WARN | A door word with no door act nearby. | Fine for "nobody ever opened it"; if the door opens now, add `{act:'door'}`. |

## Acting and reveals (review findings, enforced by the authoring checklist)

- A pointing gesture must aim at its target: `{act:'reach', who, side:'R', target:'clock', at:'w:pointed'}` takes a landmark id and raises the arm toward it. The fixed `arm ... 'point'` pose sticks out sideways and points at nothing.
- A comparison reveal ("he wore my hoodie", "he had my face") needs both parties in one frame for at least 1 s, then a reaction shot of the witness within 1 s.
- Hold a pose no longer than 1.5 s without a visible change (expression, gesture, camera move). Two identical adjacent seconds in a contact sheet are a defect.
- A cliffhanger's picture must be on screen for the last 1.5 s: the new threat doing something, not a warning about something already seen.
- Captions must not sit on the named subject. Move the caption lane, not the subject.

## Lessons from the second v7 render review (generic)

Two independent reviewers watched the render and measured it against the references. These rules came out of it, and each is either enforced by a critic or listed under "not yet enforced".

- **Release a gesture.** An arm pose that points or reaches (`forward`, `out`, `up`, `point`, `cheer`...) stays until the next `arm` act. Left alone it reads as a T-pose for the rest of the film. C12 `ARM_STUCK_OUT` warns at 3 s. Put an `{act:'arm', pose:'down'}` on the word that ends the gesture, and keep the two keys at least 0.5 s apart (the compiler rejects overlapping gesture keys).
- **A lit dial is not a lamp.** A clock face at lamp intensity clips to a white disc and the numerals vanish. The engine caps `clock_glow` at 0.55 of the glow level. After a `tint` burst, add a second `tint` back to the resting colour, because a tint holds its colour until another one replaces it.
- **Put the colour change on the word before the colour.** `tint` at `w:turned`, not `w:red`, so the object is already red when "red" is spoken and stays visible after the cut.
- **A hook from behind beats a hook from the front.** Two characters seen from behind (`back:true`, `wide`, `low`) with the threat looming in front of them put the anomaly in the first frame. A medium shot of faces has the tower behind the lens.
- **Over-the-shoulder two-shots need `back:true`, and the first subject is the shoulder.** Without it the solver wants every face toward the camera and rejects the shot. Keep the subjects within about 8 m of each other, or the shot cannot be solved: block the characters near the thing they react to.
- **A two-shot cannot replace a hero shot.** C16 rejected a merged shot where the boy was 12 % of the frame height on the word "boy". The tight shot stays, and the two-shot comes after it.
- **Cut an insert with a face, not a foreground.** `foreground:['me']` does not put a character in a tall landmark shot. C3 `long_insert` (over 1.8 s) is fixed by cutting to a reaction face in the middle of the insert.
- **Emotes that move the root slide the feet.** `tremble` and `cower` fail C10 `FOOT_SLIDE`. Use `nod`, `gulp` or an arm pose for a body that must not frozen-hold.
- **Faces:** `scared` reads as a smile with an open mouth on the girl rig at close range. Use `worried` for a whisper.

Not yet enforced: a face-and-pose change per beat, a caption that never covers the named subject, one resting material per prop per scene, and a depth-of-field setting by shot size.

- **Scroll panel result on v7 (first render of the fixed cut):** three of four viewers left at 8-10 s. The stretch from 4.3 to 9.6 s had five shots (clock, chapel, clock, face, face) and no event: nothing moved, nothing changed, and "it struck thirteen" restated the hook. The fix was world events on the narration (the bells shake the square and flicker lamps, a lamp dies as the boy appears) plus a cut to a second face. C17 `dead_air` now fails any stretch over 6 s. The 4 s and 6 s limits come from this panel, not from a measurement of the reference videos, so treat them as a starting point and re-derive them from the references when time allows.
- **Lamp indices:** only the first six lit lamps get a light (`lamp` act `i` 0-5). A `lamp` act with a higher index silently does nothing. Use `i:'all'` with a level for a blackout.

## Where the skill stands after the v7 and v8 reviews (honest)

- **v7 "Thirteen"** went through five scroll-panel rounds of 4 viewers. Round 1 (old cut): 3 of 4 left at 8-10 s. After the fixes: round 2 left at 9-11 s (1 stayed), round 3 left at 9-13 s (1 stayed), round 4 left at 8-13 s (1 stayed), round 5 left by 9 s (0 stayed). The panel gate needs a median scroll point of 60 % of the video, so v7 does not pass. What held viewers every time was the black-eyed double in the doorway; what lost them was seconds 4-13.
- **v8 "The Echo Tower"** (new topic, written to the fixed rules, 33.5 s) passes every critic C0-C3 and C8-C17 and every output gate (bands, loudness, video_qa). Panel of 4: 0 stayed, left at 11, 14, 17 and 21 s (confusing x3, pace x1). A visual critic scored it about the same as v7 in every category (characters 4/7, backgrounds 4/8, lighting 4/8, materials 3/8, grade 5/8, camera 3/7, story 4/8). The critics are necessary but not sufficient: a story can pass all of them and still lose viewers.
- **What the panel keeps asking for, which no critic enforces yet:** (1) captions that split a sentence into one or two words ("THEN EVERY" / "DARK") over a shot with nothing in it; (2) the premise explained in the first sentence, not implied; (3) a reaction shot where the line names an action ("started walking" shows a face, not a stride); (4) the payoff character not shown before the line that introduces them; (5) final seconds held on one frame.
- **Not fixed:** characters (flat comic faces, glossy sleeves, A-poses), materials, a monotone navy grade, no haze or depth layers, no real shadows. The visual scores did not move between v7 and v8, because the engine did not change between them.
- **Caveat on the panel:** the viewers see 1 fps contact sheets, so shakes, lamp flickers and short pushes are mostly invisible to them. Some "nothing happens" verdicts are real and some are sampling; a panel that watches the video at 3 fps would be fairer.

## FEAT-003: ported from the Drive skill, what is enforced and what is not (honest)
Technique only; no assets were copied from the third-party skill. Evidence is the v9 compare sheets (`/projects/sandbox/cmp2/out/sheet_ours.png` vs `sheet_theirs.png`) and the stills made while building this.

| Lesson | Where it lives now | Enforced? | Evidence |
|---|---|---|---|
| Verbs need a picture (flame on "lamps", raised arm on "keeps away", laugh on "joking", void eyes on "thank you") | `critics/c18_actionverb.mjs` ACTION_VERB_SHOWN (lexicon `VERBS`, extend with `bible.verbs`) | ERROR | `tests/c18.test.mjs` fails the plain picture and passes the gesture. Run on the existing v9 timeline it reports "away" (arm down) and "thank" (normal eyes): the v9 faults, caught. |
| Do not show the payoff before the set-up | C18 PAYOFF_BEFORE_INTRO, `bible.payoffs = [{subject, intro, payoff}]` | ERROR, only for rows the story declares | tests: shown at 3 s but introduced at 4 s fails, intro said at 2 s passes, payoff word before intro word fails, unspoken intro fails |
| A moving effect or crowd in every shot over 1.5 s | C18 SHOT_NO_MOTION_FX | WARN (an author can have a quiet shot) | v9: 1 static shot flagged. New `embers` effect (`{act:'fx', kind:'embers'}`) loops for its whole window |
| One grade for the whole film is flat | `tl.grades` from `beats[i].grade` (preset name or look object), `gradeAt` in `src/post.js`, new looks `magenta_dusk`, `ember_red`, `day_haze` | by test, not by critic | `tests/grade_arc.test.mjs`: mean RGB of a test chart differs between first and last beat (sum diff > 0.12, ember R-B 0.20 vs magenta 0.00) and the arc never jumps more than 0.02 per 50 ms |
| Long perspective street with many lit lamps, haze | `sets/lamp_row.json`, piece `lamprow` (32 lamps, flame sprites, additive pools, 7 haze planes) | C15 scores the set | stills: 16 lamps per side recede into an orange haze; a test asserts >= 10 lamps and the 90 m recession |
| Flames size 3 or less at night | `FLAME_MAX` in `src/world.js` clamps `lamprow.flame` | clamped | test passes `flame: 9` and checks it is clamped |
| Cast shadows | blob contact shadow plus a long soft shadow along the key direction under every character (`src/rig.js`) | visual only | still: dark blobs under both characters on the wet cobbles. These are blobs, not a shadow map: they do not fall on steps or walls, and they ignore the real lamp positions |
| Captions as whole phrases | `captionChunks` in `src/compile.js` joins a lone non-key word to the sentence chunk before it (max 4 words); `tests/captions.test.mjs` updated (the old test expected "red lamp" / "glows") | by test | stops and key words still get their own caption |
| Cuts about 1.5 s, push-ins 15-25 %, last frame of a close-up holds the whole head, 6+ locations | authoring guidance only | NOT enforced | C1 reports mean shot, but no critic caps a push at 25 % or checks the last frame of a close-up. `heroShots` still defaults to a 5 % push. Sets for different locations exist (`lamp_row`, `town_square_night`, `park_golden`, `bakery_in`, `cafe_in`) but no critic counts locations. |

What did not improve: the pose variety (front-on standing) is a story-writing problem and still has no critic; the blob shadows are a cheat; none of this has been judged by a viewer panel yet, only by stills and tests. The grade arc has only been proven on the CPU mirror (`gradeRGB`), not measured on rendered frames.

## Lessons from the v10 same-story comparison (generic)
- Plan the stage for the set's camera lanes before writing shots: in `street_blender` the cameras live on the road, so characters standing 6 m back on the pavement give a frame that is mostly asphalt; stand them at the kerb (z about -4.5) and use medium shots. In `bakery_in` the camera lane is the front strip only, so put both characters in front of the counter.
- A character that must be hidden until its intro word can be placed in a fresh world (same set, new origin) at the beat that introduces it; this avoids teleport errors and keeps `PAYOFF_BEFORE_INTRO` clean.
- A turn-in-place plus walk start slides the feet (11 cm in one frame on v10). Face the character down the walk before the beat, or drop the walk and show the verb with an arm and the lamps.
- Story jobs the C1 critic requires are `hook, rule, want, crisis, turn, payoff, button`, with the payoff and the turn marked as peaks; 21 shots in 30 s (6.7 cuts/10 s) sits inside the reel_short band, 27 does not.
- Lamp acts only light `lamp` pieces (first six); a `lamprow` post is decor. Add `lamp` pieces if a story needs a lamp that goes out.
- Not enforced and still open: a sky in `street_blender`, stranger design distinct from the narrator, viewer-panel testing.
