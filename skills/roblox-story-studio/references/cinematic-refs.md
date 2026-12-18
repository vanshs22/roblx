# Cinematic reference notes (three videos, studied as method, not as rules)

Made with `tools/analyze_video.py` (cuts, shot lengths, one frame per shot). All three are 720x1280, 30 fps. They are study material:
copy measurements and method only, never a script, joke, name, character or shot. Numbers describe what these three do; they are
profile defaults and warnings, not laws. Each one teaches a different thing, which is the point.

| Ref | Length | Cuts per 10 s | Mean / median / max shot | Under 1 s | What it is |
|---|---|---|---|---|---|
| R1 town mystery (night, wet street) | 174 s | 7.2 | 1.37 / 1.3 / 4.0 | 24 % | Rule-town story. Long for a Short, held up by constant variety |
| R2 ocean narrator (whale, boat, memory) | 171 s | 5.8 | 1.71 / 1.47 / 7.3 | 22 % | Gentle epic. Calmer cutting, a few long holds, scale and place do the work |
| R3 dialogue comedy (beach road, couple) | 51 s | 5.6 | 1.72 / 1.61 / 4.2 | 40 % | Face-driven sketch. Two to three people, expression is the engine |

## R1: town mystery
- Opens on the town square from far away, then drops to floor level on a fallen person. Wide establishes, then the camera lives low.
- Strong "place then detail" rhythm: clock tower, clock face, door, lantern, a hand or a face. Detail inserts are the glue between wides.
- Practical lights (porch lamps, a lantern) plus a wet reflective street give depth at night without a big set. Teal sky, warm windows.
- A single odd figure (blank white block head, a smile) is framed from below and from far, never explained by a face change.
- Captions: two words at a time, bold uppercase, the key word in yellow. Placed mid-frame in the lower half.
- Lesson: the cast is small but the world is always full (fallen people on every porch, hedges, mailboxes). Life per frame is high.

## R2: ocean narrator
- Soft, slow open: one small whale in a huge blue emptiness. Scale is the opening idea.
- A memory scene is cut into the present: warm sunny day on a small boat, then rain and dark sky, then back. Weather and sky colour carry the mood change.
- Distinct "rooms": the open sea, a pier with a kid, a boat deck, a corridor of numbered cards (a memory archive), a beach, a harbour. Each has one clear landmark.
- Big characters are close and filling the frame in emotional beats (the whale's worried face); the people are tiny in wide boat shots.
- Captions: one word at a time, lowercase white, soft shadow. Much quieter than R1. A caption style is part of the mood.
- Lesson: a long story can run on 5 to 6 cuts per 10 s if each shot is a different place or size. No need to hit 7 to 12 everywhere.

## R3: dialogue comedy
- Almost all medium to close shots on two or three people. The face fills the frame, and the expression changes on nearly every cut.
- Big expression range: smirk, shock, disbelief, laugh, glare. Each line gets a reaction shot from the other person.
- One continuity prop (a roadside sign) sits in many frames so the place stays readable even in tight shots.
- A very short shot on a bare background (sea, building, road) with the caption still running: a beat of air between lines.
- Captions: one to three words, lowercase, key word yellow, centred.
- Lesson: the "face close-ups under 12 %" budget in the pasted plan is wrong for this genre. Budgets must come from the profile.

## What this changes in the plan
1. Shot-size, cut-rate and caption-style numbers become per-profile defaults with warnings, not errors. New profiles: `mystery_night`, `epic_calm`, `dialogue`.
2. Length: allow up to about 180 s. The 30 to 60 s rule becomes a profile field.
3. Add `detail inserts` (place -> detail -> person) as a recognised pattern in the shot director, and a `life` count per scene.
4. Face expressions are a first-class track (R3): the acting plan's `faces` track and a reaction-shot pattern in dialogue scenes.
5. Weather and sky as mood transitions inside one story (R2): scenes may change `time` and `weather` at a cut; a `mood_shift` is reported, not blocked.
6. Caption presets: `punch` (R1: two words, uppercase, yellow key word), `soft` (R2: one word, lowercase white), `sketch` (R3).
7. Scale-reference shots (R2 whale in empty sea, R1 tower from afar) count as `establish` and are exempt from the "subject must be 25 percent of frame" rule when flagged `scale: true`.
8. Measured: mean shot length by third (first / middle / last). R1 1.42 / 1.41 / 1.28 (speeds up). R2 1.56 / 1.75 / 1.81 and R3 1.36 / 1.56 / 2.23 (slow down into the payoff). So "shots never get longer toward the climax" is wrong as a rule: R2 and R3 hold the ending. RHYTHM becomes a profile hint (`ending: accelerate | hold`), reported, not enforced.

## Comparing a render with the references (`tools/compare_refs.py`)
`python3 tools/compare_refs.py <video.mp4> --refs a.mp4 b.mp4 ... [--out dir]` writes `compare.md` and `compare.json`.
- Measures each video the same way: duration, shots, cuts per 10 s, mean / median / longest shot, share of shots under 1 s,
  mean shot by third and the `ending` signature (last third vs the first two: `accelerate`, `hold` or `steady`, 5 percent band),
  share of shots with camera motion, mean L* brightness and chroma, loudness in LUFS (skipped when there is no audio).
- Cuts come from `analyze_video.py` (same 0.22 scene threshold), so the numbers match its `analysis.json`.
- A plain sentence appears only for a metric more than 15 percent outside the reference min-max.
- The references are different styles. The range is a guide, not a target: a sentence is a question to ask, not a failure.
- Test: `python3 tools/test_compare_refs.py` (synthetic colour clips, about 10 s).
