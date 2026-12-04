# Plan templates (fill these in before any frame is rendered)

Each stage below has an author prompt, the file it produces, and the critic that must pass before the next stage. Render only after
C1, C2, C3 and C4 pass and you have read the storyboard and the preview sheets yourself.

## Stage 1. Story (`beats.json`)

Author prompt: "Write a 55-75 s town-rule short. One sentence that can be SEEN is the premise. List the beats, each with a `job`:
`hook` (rule happening to a person, first sentence at most 22 words) -> `rule` -> `cost` (how the town copes) -> `want` (narrator and flaw) ->
`love` (one specific person) -> `crisis` -> `stakes` -> `try` x3 or more, each more absurd than the last -> `push` -> `turn` (the flaw becomes
the tool) -> `payoff` (the big visual) -> `answer` -> `button` (a callback joke in 16 words or less). Lines are 2-5 s of speech. No banned phrases."

```json
{ "id": "try2", "job": "try", "line": "The baker reached. Nothing." }
```
Critic C1 (story half): required jobs present, 3+ tries, first and last sentence length, banned phrases, 2+ peaks including `turn` and `payoff`.

## Stage 2. Facts (`bible.json`)

One fact per stated number, height, event. Each has a `check` the engine can measure and a `show` (who must be whole on screen, for how long).
Critic C2 measures and confirms a shot shows it.

## Stage 3. Edit plan (`scene.json`: shots, devices, effects)

Author prompt: "For every beat write the shots as an editor would. One shot per idea, 0.8-1.6 s, never over 2.6 s unless `hold: true` on an
emotional peak. Show ONLY the person the line is about. A shot lists exactly the characters it shows (everyone else is hidden); two or three
characters only for a comparison, a relationship or a flagged `crowd: true`. Put a camera device on every peak."

| Device | How to write it | Use it for |
|---|---|---|
| hard cut | next shot, new subject | the default, one idea per shot |
| punch-in | same subject, tighter size (`crop: true` for a face) | a feeling lands |
| snap zoom | `move: {kind:'snap', amount:0.2, dur:0.35}` | a number, a reveal, a line of dialogue |
| slow push | `move: {kind:'push', amount:0.05}` | a feeling being held |
| grow | `move: {kind:'grow'}` | a character growing |
| flash | `{act:'flash', at:'w:word'}` (shot `fx` list or beat `do`) | an impact, a landing |
| shake | `{act:'shake', amp:0.012}` | a hit, a rumble (never above 0.02) |
| speed lines | `{act:'speedlines'}` | a launch, a rocket |
| vignette | `{act:'vignette'}` | a serious line, the turn |
| emote | `{act:'emote', kind:'shock\|cheer\|laugh\|hop\|recoil\|point\|think\|proud\|facepalm\|wave\|nod\|shake_head'}` | the person DOES something in the shot |

```json
{ "subjects": ["me"], "size": "face", "crop": true, "at": "w:Juno", "move": { "kind": "snap", "amount": 0.2, "dur": 0.4 },
  "hold": true, "purpose": "the true line: snap onto his face as he says it" }
```
Rules the critic enforces (C1, thresholds in `data/profiles.json` `plan_gate`):
- 7-12 cuts per 10 s, mean shot 1.5 s or less, none above 2.6 s without `hold`.
- 1 snap or punch-in per 12 s, 3+ flash/shake/speed-line effects, each `peak` beat has one, no more than 0.5 effects per second.
- 55 % or more of shots show exactly one character; unflagged 3+ character shots: none.
- Every shot has a `purpose`. Every shot of 1 s or more has its first character DOING something (energy 0.35+, idle sway excluded).
- An event (sound, snap or effect) in the first 1.5 s.

## Stage 4. Read the storyboard (critic and author, together)

`critique/storyboard.md` is the shot table: time, length, who, size, move, device, effects, motion energy, caption words, purpose. Read it
like an editor: is there a change every second? is each effect on a peak? is anyone standing still? does the hook start with an event? Then
read the preview sheets from `tools/review.mjs` (C4: three real frames per shot at low resolution; it counts people actually visible and
checks heads, exposure and hidden subjects). Fix the plan, not the render.

## Stage 5. Render, mix, encode

`render_film.mjs` in slices, `audio.mjs`, `encode.mjs` (C5/C6: loudness, true peak, silent, black and frozen stretches, motion gate). Read the
final contact sheet. Say that audio could not be heard and give the measurements.
