# Plan: from "0 faults" to a film that looks right

Written after the review of King, Street Thief and Same Cake. The checks said 0 faults; the viewer saw glitching hands,
a wrong sword, cameras too close, scenes in the wrong place and a story that does not hold. So the checks come first.

| # | What the viewer saw | Real cause | Fix | Done when |
|---|---|---|---|---|
| 1 | Hands glitch | The audit follows where a hand is, never how fast it turns, whether it shakes, or whether the arm is inside the body | Measure turning, shaking and arm-in-body; then smooth the arm solver and keep elbows out of the body | New checks fail on today's films and pass after the fix |
| 2 | Sword held wrong | The blade is built along the forearm: when he points, it points at his own face | Blade across the fist; at the belt unless there is a fight | Sword stills: rest, walk, point, strike |
| 3 | Camera too close | Close is the default; talk and tension go to chest and face | Default is waist to whole body; a face shot only for the 2 or 3 biggest feelings | Head under 30% of picture height except in those shots |
| 4 | Wrong places | There is no throne room and no castle gate, so the king stood in a meadow and the guard at an inn | Build both; every person has places where they belong; the lint refuses the rest | King only in the throne room, guard at the gate or beside the king |
| 5 | Story does not hold | Beats have a `because`, but nobody says how people get from one place to the next, or why Mia has the duck | Every scene change needs a `how`: who goes, why, and we see them leave or arrive | Readable from the pictures with the sound off |
| 6 | Not smooth | Walks start and stop at once, turns are linear | Ease starts, stops and turns | No step in speed above the limit |

**The rule of this plan: fix the skill, never the run.** A defect becomes a rule in a tool, an item in the library, or a check
that refuses. No story sheet is tuned by hand to hide a weakness of the skill. The three old films are only the "before".

| Goes into | What |
|---|---|
| Engine patches | smooth arms, elbows out of the body, blade across the fist, eased walking |
| `library/places` | throne room, castle gate, and for every place who belongs there |
| `library/outfits.json` | sword at the belt; `direct.py` draws it only when a scene has a fight |
| `library/story_shapes.json` | ready story skeletons with the reason for every scene change, so that any AI writes a sequence and not a list |
| `story.py` | refuses: a person in a place where they do not belong, a scene change without `how`, a thing nobody was given |
| `attention.py` | distance rules: waist to whole body by default, a budget for faces |
| `motion.mjs`, `video_qa.py` | the new checks, each with a sabotaged run that must fail |

**Proof.** Three topics the skill has never seen (a castle, a school, a street), written from the guide alone and compiled
without touching any tool in between. They pass when hands, places, distance and story hold in the stills and in the moving draft.

Order: 1 checks, 2 hands and sword, 3 places, 4 camera, 5 story shapes and lint, 6 three new topics as stills, 7 moving drafts, 8 look at every second, fix the skill, repeat, 9 HD.

## Example of a sequence that holds (goes into the guide)
1. **Throne room.** The king throws a golden cup at a rich man. "Boring! Next!"
2. **Mia's home, that evening.** Grandpa gives her a small box. "He lost this when we were boys. Take it to him."
3. **Castle gate, morning.** The guard bars the way. "Only gold gets in." She ducks past him, through the gate.
4. **Throne room.** She runs in, the guard after her. "Another box?" He lifts it to throw it. "Open it!"
5. **Throne room.** He opens it: his toy duck. Nobody moves. "Who kept this?" "My grandpa. Your best friend."
6. **Throne room, later.** Grandpa stands in the door. The king comes down to him. "The present he wanted was a friend."

# Second plan (22 December): from "clear" to "worth watching"

Measured on four 20-25 s drafts: of 42 shots none was a face, one was close, half were the same full body picture; stories had 7 steps in 20 s, no danger said aloud, no choice.

| What | Done in |
|---|---|
| short story rules: question, danger, cost | `story.py`, `STORY_SHEET.md` |
| shot sizes, moves, angles; shot list per beat; "flat" warning | `attention.py`, `direct.py` |
| close shots clear of arms and boxes, face first | `attention.py` `face_on` |
| one real voice per person | `library/voices.json`, `direct.py` |
| light for the face, lens stays in the room, softer mouths, lower captions | engine patches |
| gifts and meetings open to the lens | `play.py` |
| open: `workshop_man` and `king_presents` still follow the old story recipe | |
