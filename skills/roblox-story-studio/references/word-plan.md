# Word plan: every spoken noun gets its picture, on the word

Rule from the references: the picture for a word is on screen **while the word is said**, and it is big. In the seven reference videos "town" cuts to the town, "bunker" to the hatch, "clock strikes ten" to the clock face, "Ten zombie apocalypse" to a zombie crowd, "Pruitt goes into her" to a close-up. Cuts land every 1-3 words. A viewer never hears a thing they cannot see.

This was missing from the skill. The v6 teaser said "I watched the first lamp die" over a man in a black suit, with the lamp a speck. C0 only checked verbs, C8 only asked whether the noun was in *some* frame within a second. C16 now measures it.

## Step (between the script and the shots)

1. Voice the lines first (`build_story.mjs` does it). Read `voice/timing.json`: each word has a start time.
2. For every word the viewer must picture, write one row in `bible.hero`:

   ```json
   { "word": "lamp", "subject": "lamp4", "kind": "object", "why": "the first lamp, flickering, fills the frame" }
   ```

   | field | meaning |
   |---|---|
   | `word` | the spoken word (matches `voice/timing.json`, case and punctuation ignored); `nth` for a repeated word |
   | `subject` | a character id, a landmark id (`lamp4`, `clock`, `hatch`) or a prop id |
   | `kind` | `object` (landmark insert), `face` (close-up of a person, for a feeling), `person` (full figure), `place` (wide establishing) |
   | `part`, `min_h` | optional: which box to measure and the smallest visible height (fraction of frame) |

3. Generate the shots with `heroShots(bible.hero, { words })` from `engine/tools/wordplan.mjs`. They start on the word, show the subject alone (`insert`, `anchor:false`), and use the insert tag. Add the remaining shots (people, reactions) around them.
4. Build. **C16** fails the build (ERROR) when, for a declared row: the subject is not in the shot that is running on the word (`word_hero_missing`), it fills less of the frame than its minimum (`word_hero_small`: 40 % of frame height for a person, 20 % for a face, 18 % for a landmark's top, 15 % for a prop), or the shot starts more than 0.25 s after the word (`word_hero_late`). A spoken character, landmark or prop name with no row is a WARN (`word_hero_undeclared`).
5. Read `critique/wordshot.md`: one table row per word with the shot, visible height and lag.

## What counts as a picture-worthy word

Nouns that name a thing you can show (lamp, door, hatch, clock, town, car), names of characters, numbers and times (show the clock or the badge), and the emotion word of a beat (show the face). Abstract words get a prop: *time* is a clock, *danger* is the thing that is dangerous.

## Hero shot recipe

A hero shot is 0.5-1.2 s. The subject is alone, fills 40-70 % of the frame height (objects: 18 %+ of the frame for the lit part), the angle is low for something that looms and eye level for a face. A light, sound or flicker happens **inside** the shot on the word: a lamp that dies must visibly flicker and go dark in this shot, not in a distant wide.
