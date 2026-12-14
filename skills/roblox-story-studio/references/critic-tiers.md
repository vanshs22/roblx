# Critic tiers, pace profiles, purpose tags, waivers

Why: one global set of numbers (C1 demanded at least 7 cuts per 10 s, a 1.9 s mean shot and 3.4 s holds) failed night-lamps-v3 with 6 ERRORs, yet 6 of the 7 reference videos cut slower than 7 per 10 s. Style numbers now come from the references and only warn.

## Tiers (`engine/critics/rules.mjs`)
| Tier | Meaning | Blocks the build | Examples |
|---|---|---|---|
| ERROR | always wrong | yes | story jobs missing, banned cliche, shot with no purpose, a hold above 12 s, teleport over 1 m in one frame, face turned away, subject too small in a close shot, caption on a face, invalid waiver |
| WARN | style number | no, costs 2 score points each (max 30) | cut rate, median shot, hold above the pace band, shot-size run, effects, solo share, pop (a 15-100 cm step in one frame), read time |
| INFO | taste | no | no loop word, untagged shots, "waiver used" |

A profile can override one rule's tier with `plan_gate.profiles.<genre>.severity: { "rule": "error" }`.

## Pace profiles (`data/reference-bands.json`, built by `tools/ref_bands.py build reference-videos`)
`reel_short` (under 60 s), `episode`, `mystery_calm` (slower, longer holds). Set `"pace"` in `bible.json`; if absent, under 60 s means `reel_short`, otherwise `episode`. `bible.profile` stays the genre (comedy, horror, warm, ...). The pace band overrides the genre block for cut rate, median shot, hold and length.
C1 compares its cut rate with the FINE band (every cut counted: a plan knows all of them). `ref_bands.py gate` compares finished videos with the COARSE band (scene score 0.30, the method behind the supplied `cuts_<id>.txt`).

## Purpose tags
Optional `tag` on each shot in `scene.json`: `hook rule example consequence twist reveal dread reaction payoff establish insert button`.
- `reveal`, `dread`: a still subject is allowed, and the hold limit is x1.5.
- `reaction`: still subject allowed; must be a face or medium shot under 2.6 s.
- `hook`: must start within 3 s. `payoff`: must start after 55 % of the film.
- `hook reaction insert button`: not judged on read time. `establish reveal dread` and any wide shot: `too_small` is a WARN under 4 %, not an ERROR.

## Waivers
`bible.json`: `"waivers": [{ "rule": "static_subject", "reason": "the lamplighter stands still while the lamps die" }]`.
One rule per story, reason of at least 6 words. The findings move to `waived` and are printed as `WAIVED`; each waived finding costs 10 points. More than one waiver, a short reason or an unknown rule is an ERROR.

## Score
`100 - 20 per ERROR - 2 per WARN (max 30) - 10 per waived finding`. Printed by `build_story.mjs` and stored in `critique/c1.json`.

## Gates
- References: `node engine/tools/ref_c1.mjs` (same pacing rules as C1) and `python skills/roblox-story-studio/tools/ref_bands.py gate reference-videos/*.mp4`. The bands are built from these 7 videos, so passing is expected, not independent evidence.
- Negative: `engine/tests/phase1_negative.test.mjs` breaks a solved story three ways (teleport, face turned away, tiny subject) and each must still ERROR; `engine/tests/c1_tiers.test.mjs` covers tiers, tags and waivers.
