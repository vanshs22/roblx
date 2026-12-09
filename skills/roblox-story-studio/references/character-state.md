# Story Director: from narration to physically correct animation

Use this before writing `scene.json`. It is the contract between the story and the engine. Everything below is implemented in
`engine/` and checked by `engine/critics/c0_state.mjs`; nothing here is a label that only changes a text field.

## 1. Stage order (extends producer-playbook.md section 1)
Script -> **Story Director (this file)** -> voice -> `bible.json` -> `scene.json` -> `build_story.mjs` (C0 state, C1 plan, camera solve,
C3 geometry, C2 facts) -> `review.mjs` (C4 real frames) -> read the preview sheet yourself -> "start" -> render -> encode -> independent critic.

## 2. The structured story representation (IR)
There is one IR: the package files. The renderer reads only these, never the prose.
| IR part | File | Contents |
|---|---|---|
| Characters | `bible.json` `cast` | id, `height_m`, `look` (outfit, hairModel). The same entry is used in every shot, so appearance cannot drift. |
| Facts | `bible.json` `facts` | every number or event the narration states, each measured by C2 |
| Props | `bible.json` `props` | lantern, hat, crown: size and the socket that carries it (props follow their carrier and hide with it) |
| Locations | `scene.json` `worlds` + `engine/sets/*.json` | set, mood, origin. Cover and obstacles are `pieces` with collider ids. |
| Sequences | `scene.json` `beats[]` | one per narration line. Fields below. |

A beat (sequence) carries:
`world`, `place` (start positions), `do[]` (timed actions), `shots[]` (camera), and the director fields:
- `ir`: `{loc, purpose, chars, transition, not_literal?}`. `not_literal:["walking"]` marks a figurative verb ("what walks in the dark").
- `expect`: end state per character, `{me:{pose:'crouch', near:[x,z,radius]}}`. C0 compares it with the animation at the beat end.
- `peak`, `mood`, `newWorld`.

Write the IR by answering, for every line: who is where at the start; what each character physically does (verb list below);
what each feels (face + body); what object they use; where each ends; why the camera is where it is.

## 3. Action library (all real animation, all validated)
| Group | Actions | How |
|---|---|---|
| Move | `walk {run?:true, speed}`, `turn {to:'toward:id'|rad}`, `hide`, `peek` | planted-foot walk/run cycle (`anim.js planWalk`); a run uses a longer stride, chest lean 0.3 rad, 1.8x arm swing |
| Posture | `stance {pose: stand, crouch, deep_crouch, kneel, sit}` | **persistent state** in `compile.js` (`stOf`). Every later pose and emote is merged with it (`bp()`), so a gesture cannot stand a crouching character up. `walk` and `jump` while not standing are refused at compile time. |
| Hide | `hide {behind:<collider id>, from:[x,z]\|mark, offset, facing, stance}` | computes the spot on the line from the threat through the cover, one body clear of it, runs there, turns, crouches, and starts a fear tremble/scan. Recorded in `tl.hides` for C0. |
| Body poses | `body {pose}`: lean_fwd, lean_back, slouch, bow, look_up, look_down, look_back, listen, flinch, peek_L/R, cower, stagger | `anim/poses.json`, merged with the current stance |
| Emotes | shock, recoil, cheer, hop, laugh, nod, shake_head, point, think, proud, facepalm, wave, tremble, cower, freeze, gulp, sob, knock | `compile.js emote()` |
| Interaction | `reach`, `arm {pose}`, `prop {parent}` | IK reach, arm poses, props carried by sockets |
| Face | `face {v}` | 49-face pack blends |
| Light/FX | `lamp`, `flash`, `shake`, `speedlines`, `vignette`, `fade`, `sfx`, `bed` | |

Not implemented (do not promise them): sprint with a flight phase, knee-bent crouch (legs are rigid), sit/lie/fall clips, hug, handshake,
door open/close, pick-up/hand-over animation, running up stairs, crowd extras. See `docs/STORY-DIRECTOR-CHANGES.md` for the list.

## 4. Narration verbs must be shown (C0 `narration_unshown`)
C0 reads each line and errors if a visible verb has no matching action in the same beat:
hid/hide/crouch -> `hide` or `stance`; ran/run -> `walk {run:true}`; knock -> `emote knock`; heard/listen/footsteps -> `peek`,
`freeze`, `listen`, `flinch` or `look_back`; walk -> `walk`; squeezed/held -> `arm` or `emote hold`; tipped/waved -> `arm salute|wave_up`.
Figurative uses are declared, not hidden: `ir.not_literal`.

## 5. Environment rules
- Every named place and object in the line is a piece in the set (door, crates, stall, lamp). Add a piece instead of reusing a backdrop.
  Example: `engine/sets/street_night.json` = street + a row of crates (`id:'flower_crates'`, height 0.74 m) beside the flower shop.
- Cover must be lower than the hider's head and higher than the waist: about 0.7 to 0.8 m for a 1.1 to 1.5 m child. Taller cover hides the
  head the camera needs; shorter cover hides nothing. C0 measures the hidden share (needs at least 45 %).
- Keep movers inside camera lanes: the camera cannot stand where a collider is. Shots that look at hiders over cover set `cover:true`
  (the solver then accepts a mostly covered body and skips the head-ray occlusion test). Use `profile:true` for side-on runs and
  `back:true` only when the camera really belongs behind the character.
- A character may not stand inside a collider (C0 `through_geometry`) or jump more than 0.5 m in one frame (`teleport`).

## 6. Camera rule of thumb for hide and chase
Wide on the run (profile), cut to a medium on the drop, close-ups over the cover (`cover:true`), cutaway to the threat's sound source
(a lamp dying) instead of showing the threat, then the reveal as a snap. Never show the threat before the reveal.

## 7. What C0 checks (and the fix for each message)
| Message | Fix |
|---|---|
| `posture_reset` | a clip changed hips or pelvis while a stance was active: do not key `pelvisY`/hips directly, use `stance` |
| `hide_not_crouched` | the hide spans a shot where the character was not crouched: check the order of `stance stand` |
| `hide_not_concealed` | cover too low, spot not behind it, or threat point wrong: change `from`, `offset` or the crate height |
| `teleport` | two walks overlap, or a place changed inside one world: sequence the walks, give them time |
| `through_geometry` | a walk crosses a collider: add a via-leg (two walks) or move the spot |
| `narration_unshown` | add the action or set `ir.not_literal` |
| `ir_end_state` | the plan says the character ends somewhere else than the animation: fix `expect` or the actions |
| `ir_missing` (warn) | add the `ir` block |
