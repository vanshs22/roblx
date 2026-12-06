# Report: cinematic-skills (AustinZ21) vs our blockcine camera stack

Source read: `skills/shot-director/SKILL.md` and all 7 files in its `references/` (foundations, moves, instructions, templates, cheat-sheets, time-and-space, review, depth-renderer), `skills/still-to-film/SKILL.md`, its `references/pipeline.md` and `pitfalls.md`. Scripts only skimmed (`flash_check.py`, `contact_sheet.py` headers). Commit `0e5b3fe`.
Ours read: `engine/src/camera.js` (all), `director.js` (all), `compile_camera.js`, the camera and shot parts of `compile.js` (l. 70-100), `critics/c1_plan.mjs`, `critics/c3_storyboard.mjs`, `skills/roblox-story-studio/SKILL.md`, `references/shot-and-look.md`, `story-director.md`, `producer-playbook.md` section 3, `data/profiles.json` `plan_gate`. Nothing under `/projects/sandbox/roblx` was modified. I did not run the engine; statements about behaviour come from reading code and are marked "(read, not run)" where it matters.

**License and attribution.** `LICENSE` is MIT, (c) 2026 AustinZ21. `NOTICE.md` says the move vocabulary, six-layer structure, prompt templates and choose-by-feeling / choose-by-scene sheets follow Adrian Punk's two-part guide on AI video camera movement (x.com/AdrianPunk115, status 2104172387575222768 and 2104523576020017575), rewritten from scratch; the time-and-space chapter, review format and depth-renderer mapping are original to the repo. Our section 3 is a paraphrase in our own terms; keep the credit line in it. `still-to-film` notes also credit Mr Tactical (Blender route, delivery notes) and aicreataro (footage-as-light); we use none of that.

What does **not** transfer: the AI-video prompt templates (Sora/Veo wording, clip-length trimming), the depth-parallax still renderer, Blender/ffmpeg pitfalls. What transfers from `still-to-film`: animatic before polish, contact sheets as the agent's way of "watching", a flash scan, "the agent cannot watch or hear, say so", notes in physical timed language, frame 0 is the cover. We already do most of these (C4 `review.mjs`, `strip.sh`, playbook section 8).

---

## 1. The repo's camera-grammar model, in our words

### 1.1 Workflow it prescribes
1. Brief and clocks: story in one sentence, target feeling, duration, tempo. Three clocks: story time (how long it takes in the world), screen time (how long we watch), rhythm (how often the picture changes).
2. Structure: beats, which sequences keep which screen direction, where geography is established, where the one held stillness goes.
3. Shot list: every shot written in six layers, one main move (two at most, joined by a trigger), a start frame, an end frame, holds.
4. Choose moves from the feeling or the scene's job, never because they look impressive.
5. Write the instruction in the six-item form (below).
6. Review before generating and after every result; notes in the same vocabulary (shot, timestamp, move, direction, start to end, speed, what stays still).

Shot-list columns: `# | in | beat/purpose | size, angle, lens | subject action | move (type, direction, speed) | start to end frame | holds | sound/cut cue | dur`. Purpose answers "what does the viewer learn or feel that they did not before; if nothing, cut".

### 1.2 Six layers of a shot
Subject and action; shot size; angle and height; lens and focus; camera move; pace and limits. Before any move, answer three questions: what do we look at, where do we stand, how do we approach. Then add blocking (where the subject stands and moves) or camera and subject drift together. Four checks per shot: why does the subject move, why does the camera move, what does the move reveal, is it better still.

### 1.3 Vocabulary (22 moves) and what each means

| Move | What changes on screen | Feeling | Use it for | Trap |
|---|---|---|---|---|
| Static / locked | nothing; the world moves | calm, objective, makes the next move hit harder | performance, dialogue, symmetry | tripod is not static if the head turns |
| Pan | camera turns in place, horizontally | curiosity, waiting | reveal from known to hidden, follow lateral action | needs start subject and stop subject |
| Whip pan | pan so fast it smears | sudden, comic, surprise | snap to a reaction, hide a cut | "fast" alone gives aimless shake |
| Tilt | camera turns vertically in place | awe, scale | height, boots to face | not the same as rising level |
| Zoom | lens changes, space does not | unnatural, retro, comic emphasis | detail, crash zoom | not a substitute for walking in |
| Rack focus | focus moves between depth planes | key information arrives late | link two things in one shot | needs two different depths |
| Push in | camera really moves toward subject | intimacy, tension, realisation | a decision, a discovery | give start and end size |
| Pull out | camera moves back, space grows | loneliness, loss, truth revealed | end of scene, isolation | must stop on the space around them |
| Truck | whole camera slides sideways | free, shared journey | walking, depth via foreground | pan turns, truck moves |
| Pedestal | whole camera rises or sinks, lens level | clearing an obstacle | rise over cover, see someone stand | not a tilt |
| Tracking | camera travels with a subject (behind, side, leading) | presence, continuity | chase, walk-and-talk | say side and distance |
| Orbit | camera circles the subject | pressure, standoff, relationship | confrontation, object shape | quarter or half arc only |
| Handheld | breathing and footstep texture | documentary, raw | arguments, chases | texture, not direction; restrained |
| Gimbal | smooth glide with inertia | accompanied, immersive | entrances, corridors | "perfectly still" kills the sense of walking |
| Crane / jib | arc: rise, back off, tilt down | release, scale of place | opening, ending, ceremony | changes distance, unlike pedestal |
| Drone | route through the air | geography, journey | establishing | altitude, speed, target needed |
| POV | camera at the character's eyes, hands in frame | immersion, discovery | finding a clue | never the hero's own face |
| FPV | fast flight along a drawn route | speed, freedom | transitions | cap the bank |
| Barrel roll | horizon rotates | unease (10-20 deg), fall (180) | vertigo, dreams | Dutch angle tilts once and holds |
| Dolly zoom | camera one way, lens the other; subject size fixed, background warps | shock, danger closing in | one realisation | needs a centred subject and deep corridor |
| Long take | no cut, time and space continuous | relentless | real-time tension | needs both routes drawn first |
| Combined move | two staged moves with a trigger | introductions, climax | entrances | two main moves at most |

Look-alike pairs to keep apart: pan/truck, tilt/pedestal, zoom/dolly, handheld/gimbal, crane/pedestal, POV/FPV, roll/Dutch, dolly zoom/zoom, long take/slow motion.

### 1.4 Choose by feeling (starting points)
Calm: static. Tender: slow push, stop on the beat. Tense: slow push or small orbit (pick one). Lonely: slow pull out ending on the surrounding space. Curious or suspense: pan, tilt, rack focus, with the hidden thing named first. Surprise or comic: whip pan or crash zoom, settle at once. Together or journey: track or truck. Awe: tilt up, pedestal up. Vertigo: roll. Shock: dolly zoom. No escape: long take. "Tense" is too vague; ask where it comes from: a decision (slow push), danger off-screen (pan toward it), two people tightening (small orbit), a detail suddenly mattering (rack focus or fast push).
Fast path: performance strong enough, static. Something changes inside the character, push in. Surroundings change what they mean, pull out. New information off-frame, pan or tilt. New information in frame, rack focus. Crossing space, track. Need three dimensions, orbit. Detail bigger, zoom.
Drill: same scene three times (static, slow push, slow pull) with nothing else changed.

### 1.5 Instruction format (the "six things" and choreography)
Every move names: name, direction, speed, object (who it follows or centres), start and end frame, stability and limits (what must not change: subject size, focal length, height). A move without an end runs until the clip ends. Multi-move shots: main move, secondary move, trigger (a subject action or a place), holds. Staged long take: stage 1, trigger, stage 2, trigger, end framing. Short shots carry at most two main moves. Write the subject's blocking too. Clips shorter than the model minimum: let the move finish early and trim on the beat.

### 1.6 Time and space rules (original chapter)
Space: scale needs a ruler (a figure, a vehicle, a window next to anything huge); establish geography with one layout shot before action so later shots can be tight; hold screen direction (and the 180-degree line) until the story turns on purpose; stage in three depth layers (near, subject, world); use vertical space (tilt, pedestal, overhead) for height.
Time: decide the three clocks first; run timelines at different speeds and converge them on one beat; give a ticking clock and shorten shots toward the climax; hold longer than comfortable before a reveal; "speed is only felt against stillness". Moves in time: slow motion (once), speed ramp, time-lapse, reverse, freeze.
Story: each shot changes what the audience knows or feels; withhold then reveal (detail before context, reaction before cause); match cut across time or place; cut on sound; silence before impact.
Extra moves: vehicle mount, body mount, rotating set, insert (detail that gives a scene its clock and stakes), shot/reverse shot (same side of the line, eye lines right).
Picture: a light has a source; colour by meaning (one look for memory, another for now); symmetry, negative space, silhouette used on purpose.
Director one-liners: Kubrick symmetry; Spielberg stage in depth so one move replaces five cuts; Fincher moves only when the subject moves; Cuaron long take; Villeneuve slow and huge; Deakins one source.
Vertical 9:16: tilts, pedestals and depth carry the frame; trucks and pans read narrow; keep caption and UI zones clear. Frame 0 is the cover: never black.

### 1.7 Review checklist (their `review.md`)
Shot level: too many moves in one short shot; subject and camera fighting (decide who meets whom, state a distance); direction with no start or end; zoom mixed with push; every shot moving (a static shot holds information); gear name with no route; handheld as random shake; POV showing the hero's full body; FPV with no path; dolly zoom where the subject changes size; "one-shot" that sneaks in a cut.
Sequence level: screen direction flips; no geography; no scale reference; flat rhythm; no still moment; shots that change nothing; cuts off the beat; first frame cannot be a cover.

### 1.8 Process rules from `still-to-film` worth keeping
Animatic first, cut shots there. One look-test shot to final before the rest. Every frame a pure function of time (we already do). No unrequested flashes; scan every render. Notes must be physical and timed. Keep a list of the director's standing preferences and check each render against it. The agent cannot watch or hear: verify with frames and numbers and say so.

---

## 2. Gap table, ranked by impact on a muted viewer understanding the story

What we already have (confirmed in code): sizes `face|medium|full|wide|landmark` with solved distance and lens (`camera.js` `SIZE_TARGET`, `LENS`); angles `eye|low|high`; moves `static` (via `move:false`), `push`, `pull` (capped 6 %/s, `finish()` l. 236), `snap` (planned punch, `finish()` l. 245), `slide` (3 %/s cap, l. 250), `follow`, `grow`; `profile`, `back`, `cover`, `crop`, `foreground`, `side`, `lens`, `bias`; no roll or tilt by construction (C3 `roll`, `pitch_speed` 20 deg/s, `zoom_snap`, `jerk`); safe area and caption band; no cut-offs of bystanders (`partlyIn`), occlusion tests, face-angle limits; 0.45 s minimum shot (`compile.js` l. 92); cuts placed on spoken words (`wordT`, `LEAD`); C1 rhythm, hook, peak, punch, solo-share, action-energy rules; event director that emits establish, approach, contact, insert, reaction.

Ranking logic: what makes a viewer with the sound off lose track of who goes where, where things are, and what just happened.

| Rank | Rule (from the repo) | Have it? | Where / evidence | Fix in short |
|---|---|---|---|---|
| 1 | Hold screen direction of travel across cuts | **no** (accidental, partly) | `camera.js` l. 135: profile tries yaw +75 first, `side` is ignored for profile and back (offsets are replaced after the `* side` map at l. 134). With +75 the traveller always runs right-to-left on screen (read, not run). The -75 fallback flips silently. Two people running toward each other both go right-to-left. No critic looks at it. | `intent.travel`, solver filter, `compile_camera.js` memory, C3 `screen_dir` |
| 2 | Hold the 180-degree line, shot/reverse-shot from one side | **partly** | `c3_storyboard.mjs` l. 53-54 only for shots that declare `line`; `shot.scene` is never set by `compile.js`, so the side memory spans the whole film, not a scene; the solver never uses the side | auto `line` for two-character shots, solver `lineSide`, per-world memory |
| 3 | Establish geography first, and show subject and goal in one frame | **partly (prose)** | producer-playbook s.3 and shot-and-look: "every place arrival opens on a wide"; `director.js` `knock_door`, `open_door` do it by hand; C1 never checks it, `compile.js` `newWorld` is not tied to a wide | C1 `no_establish`, `no_goal_frame` |
| 4 | Every shot must change something; vary size; no three same-size shots | **partly** | C3 `jump_cut` (l. 58) needs `I.line` on both shots and `!I.move`; every shot gets an auto push (`compile.js` l. 93), so it is effectively dead. C1 `plain_cuts` counts devices, not sizes. "Never three same size", "never two wides" exist only as prose. | C1 `size_run`, C3 `redundant_shot` ungated |
| 5 | Withhold, then reveal; reaction before cause | **partly** | `director.js` `hear` shows the face first and cuts to the source with "nothing visible yet"; playbook "never show the threat before the reveal"; nothing checks it | `ir.reveal`, C1 `reveal_early`, `reveal_no_reaction` |
| 6 | Hold longer before the reveal; shrink shot length toward the climax; one still moment | **partly** | C1 has `hold_max`, `max_shot`, `peak_unmarked`; nothing checks that the payoff shot is the longest, or that shots shorten into the turn | C1 `payoff_hold`, `build_ramp` |
| 7 | Scale needs a ruler | **partly** | C2 checks that a height fact is shown whole; C3 `too_small` only for characters; no rule that a tall landmark shot contains something of known size | C3 `scale_ref` |
| 8 | Eye line and POV: show what they see from where they look | **no** | `hear`/`search` cut to a landmark from a side picked by the solver; no POV camera; `back:true` is over-the-shoulder only | `intent.pov`, eye-line side for cutaways |
| 9 | Moves with a story job (reveal by rise or slide; dolly zoom for the realisation) | **partly** | have push, pull, snap, slide, follow, grow. Missing: pedestal rise (best 9:16 reveal for `hide_behind` and `peek`), dolly zoom, pan, orbit, rack focus. Pan, truck and orbit read narrow in 9:16 and break the solver's collider logic: skip | `move.kind:'rise'`, `move.kind:'vertigo'` |
| 10 | Frame 0 is the cover | **partly** | C1 `hook_event` (something in 1.5 s); C4 checks heads and exposure; nothing says shot 0 is a readable face | C1 `poster_frame` |
| 11 | Stage in depth (near, subject, world) | **partly** | `foreground` only exempts a bystander from the whole-or-gone rule | warn `flat_wide` (low) |
| 12 | Time moves (hit-stop, slow motion, freeze) | **no** | `freeze` is an acting pose only | a 0.2 s hold on a peak (low; engine-wide change) |
| 13 | Match cut, sound bridge | match cut **no**; cut on a word **yes** | `compile.js` l. 90-91 | skip match cut |
| 14 | One main move, sealed start/end/speed | **yes** | `finish()` caps, `smoother`, C3 jerk | none |
| 15 | Every shot has a purpose | **yes (weak)** | C1 `no_why` only tests length >= 8 | optional: reject purposes that match a size word only |
| 16 | Static first; not every shot moving | **deliberately no** | auto 3.5 % push on every shot, `move:false` opts out | keep; our playbook chose retention; `move:false` for inserts and dread |
| 17 | Roll, Dutch, handheld, tilt | **banned by design** (C3 `roll`) | | keep |
| 18 | Shot list readable for review | **partly** | `storyboardMd` has size, move, device, fx, energy, caption, why. No angle, view, travel direction, line side | add 4 columns (done with rank 1) |

### 2.1 Proposals for the top ten (function names, parameters, critic text)

Everything below is a proposal; none is implemented.

**1. Screen direction (`travel`).**
- Signed travel of a subject in a shot: `travelSign(frames, boxesAt, id)` in `camera.js`: take the subject's world displacement `d` from first to last frame (mean of `feet`), ignore if `|d| < 0.5 m`, return `Math.sign(dot(d, camRight))` where `camRight` is `camFrame(...).r` of the middle frame. Works for static and `follow` shots alike.
- New optional intent field `travel: +1|-1` (screen right is +1). In `solveOnce` and `followPath`, after a candidate passes validation, `if (intent.travel && travelSign(...) !== intent.travel) { tried.push('screen direction'); continue; }`. The offset lists already contain both sides, so the solver finds the other side by itself.
- Memory in `compile_camera.js`: `dirMem[world+':'+id] = { wdir, sign, t }`. Before solving shot k, compute the subject's world heading `wd`; if the same character travelled in the same world within the last 8 s and `dot(wd, mem.wdir) > 0.5`, set `intent.travel = mem.sign`; if `< -0.5` (turned back), set `-mem.sign` (same side of the path, so the camera stays put in the world); perpendicular legs set no constraint. `intent.dirFlip:true` clears memory (a planned reversal). After a solve, write memory.
- Two characters approaching each other: `director.js` `run_to`/`knock_door` pass `travel` implicitly through the memory; for meetings add to the event `ev.meet:[a,b]`, forcing `travel: +1` for a and `-1` for b.
- Also fix `camera.js` l. 135-136: map the profile and back offset lists through `* (intent.side || 1)`. Today `side:-1` is silently ignored there.
- C3 rule `screen_dir` (error), independent of the solver: same computation on the written cameras, for consecutive shots with the same subject, same world, gap under 8 s.
  Text: `"<id> runs <left|right> in <prev> but <right|left> in <this>: keep the camera on one side of the path (set side, or dirFlip:true if the turn is the point)"`.

**2. 180-degree line by default.**
- In `compile_camera.js`, derive `intent.line` when a shot has exactly two characters in `subjects` (or `intent.talk:[a,b]` for singles that belong to one exchange). Keep `lineSide[world+':'+a+'|'+b]`.
- `solveOnce`: candidate filter with the same cross-product formula as `c3_storyboard.mjs` l. 54, computed at the pose, `intent.lineSide`.
- Fix the C3 memory key to include `shot.world` (use `world` since `scene` is never filled in).
  Text: `"camera crosses the <a>-<b> line (shot <x> was on the other side): the two would swap places on screen"`.

**3. Geography first (`C1`).**
- `no_establish` (error): for each entry of `tl.worlds`, the first shot at or after `world.t0` must have size `wide` or `landmark`. Exempt shot 0 when it is the planned hook (`device:'snap'` or first shot with `hook:true`).
  Text: `"first shot in <place> is <size>: open on a wide or landmark so the viewer knows where this is"`.
- `no_goal_frame` (warn): for each beat with `ir.goal` (an id) some shot before the beat's end must list both a character and the goal in `subjects`, or show the goal as `landmark` right after the character's wide. Existing events already do this; the rule keeps hand-written beats honest.
- `wide_run` (error): two consecutive `wide|landmark` shots with the same subjects and no size change in between (playbook already forbids "two wides in a row").

**4. Redundant shot and size run.**
- C1 `size_run` (warn, error at 4): `SZ` class with wide and landmark merged; three in a row with no fx in between.
  Text: `"shots <a>, <b>, <c> are all <size>: step tighter or wider (list of three: each tighter)"`.
- C3 `redundant_shot` (error): remove the `I.line && prev.intent.line` and `!I.move` conditions in `jump_cut`; trigger when subjects, size, angle, profile, back are all equal to the previous shot and no fx and no new `newPlace`.
  Text: `"<id> repeats <prev> (same subject, size, angle, view): it shows nothing new; merge, change size by 2 steps, or change the subject"`.

**5. Reveal order.**
- New beat IR field `ir.reveal: <id>` (a character, prop or landmark that must stay hidden until the beat).
- C1 `reveal_early` (error): no shot before the beat's first shot lists the id in `subjects`.
- C1 `reveal_no_reaction` (warn): the shot before the reveal shot is a character at `face` or `medium` with `crop:true` (a reaction) or a `hold:true` shot. Text: `"<id> is revealed with no reaction or held beat before it: show who sees it first"`.

**6. Payoff hold and ramp.**
- C1 `payoff_hold` (error): the longest shot inside the `payoff` beat is >= `G.payoff_hold_s` (2.0) and not shorter than the film mean x 1.3.
- C1 `build_ramp` (warn): the mean length of shots in the two beats before `turn` is <= 0.9 x the film mean (time speeds up into the climax).
- C1 `stillness` (warn): at least one `hold:true` shot with low energy exists in the 4 s before the first `peak`.
  Texts: `"payoff beat: longest shot is <x> s; hold the reveal at least <y> s"`, `"shots before the turn are not getting shorter: the viewer does not feel it coming"`.

**7. Scale reference (C3 `scale_ref`, warn).** For `landmark` or `wide` shots whose landmark `height_m` >= 2.5 m, at least one character's `full` box must be inside the frame (use the same `screenBox` test as the whole-or-gone rule). Text: `"<landmark> is <h> m tall but no character is in frame: nothing to measure it against; add one to subjects or foreground"`.

**8. POV and eye line.**
- `intent.pov: <id>` branch at the top of `solveShot`: pos = head centre + forward 0.05 m, target = head centre + facing x 8 m, lens 35 mm, hide that character from the frame. Use it in `director.js` `search` (per spot) and `hear` (the source cutaway, replacing the solver-chosen side). Validate with `insideGeometry`, `pitchLimits` only.
- Eye-line rule for cutaways: a source landmark cutaway must be framed from the side the character looks toward (compare the sign of the face's screen x in the previous shot). C3 `eyeline` (warn): `"<who> looks <left|right> on screen but the cutaway to <target> is built from the other side"`.

**9. Two new moves in `finish()`.**
- `move.kind:'rise'` (pedestal): `to = k => ({ ...pose, pos: [x, y + amount*k, z] })` with target fixed on the subject head, `amount` m, `dur`; cap the pitch change under the 18 deg/s limit already used in `followPath`. For `hide_behind` and `peek`: start behind the cover, rise over it. Vertical reads well in 9:16.
- `move.kind:'vertigo'` (dolly zoom, at most one per film): `pos1 = A + dirv * dist * s`, `fov1 = 2*atan(tan(fov0/2)/s)`, both interpolated with `smoother`; `s` in 1.15..1.4. C3 `zoom_snap` limit (30 deg/s) still applies. C1 `vertigo_budget` (error above 1): "one dolly zoom per film, on the realisation."
- Skip pan, orbit, rack focus: in portrait they read narrow and the solver's collider and bystander logic assumes a mostly fixed aim.

**10. Poster frame (C1 `poster_frame`, warn).** Shot 0: at least one character in `subjects`, size not `landmark`, no `back`, face visible (the same `faceLimit` test C3 uses). Text: `"shot 0 is the cover: show a face doing the odd thing, not a back or a landmark"`.

Smaller: add columns `angle, view, travel, line` to `storyboardMd` so the reviewer sees direction without opening C3; add C3 `flat_wide` warn (no `foreground` and no collider piece within 40 % of the subject distance in `wide`).

---

## 3. Ready-to-paste: `references/camera-grammar.md` for `roblox-story-studio`

Marks: **[checked]** a critic enforces it today; **[advisory]** documented here, not yet checked (see section 2 for the proposed rule). Delete the second mark once the rule exists.

````markdown
# Camera grammar (our intent fields)

Use with `producer-playbook.md` section 3 (camera by story function) and the C1/C3 messages. A muted viewer must follow who, where, what changed.
Adapted from the shot-director skill in AustinZ21/cinematic-skills (MIT) and its source guide by Adrian Punk (@AdrianPunk115); rewritten for our engine.

## 1. Before every shot (3 questions)
1. What do we look at? `subjects`.  2. Where do we stand? `size`, `angle`, `profile`/`back`.  3. How do we approach? `move`.
Write `purpose` as what the viewer learns or feels that they did not know one shot ago. If you cannot, cut the shot. [checked: length only]
Describe what the character does (acting `do[]`) as well as the camera, or both drift.

## 2. Size = how close the viewer stands
| size | viewer sees | feeling | use |
|---|---|---|---|
| `landmark` | a place or object with its height, door, statue | here is the world | arrival, the thing the line is about; put a person near it for scale |
| `wide` | whole bodies plus ground | distance, geography, the group | arrival, runs, where is the threat, where is safety |
| `full` | one whole body | what they do | action, gesture, hide, pick-up |
| `medium` | upper body (needs `crop:true`, else becomes `full`) | talk, reaction | a line, a decision |
| `face` | head (needs `crop:true`) | shock, fear, defeat, a lie | one per big emotion; cap 40 % of shots |
Step the size when you cut: wide, then full, then face for a build; never three of the same size in a row, never two wides in a row. [advisory]

## 3. Angle and view
- `angle:'eye'` is neutral, honest. `low` is power, anger, a looming thing. `high` is small, lost, seen from above (also hides a crowd).
- No roll, no tilt, no Dutch angle (the camera always keeps world-up). Fix an empty bottom third by lowering the camera, not by cutting wider. [checked]
- `profile:true`: side-on, best for motion across the frame (runs, walks). `back:true`: over the shoulder, shows where they are going; the face is not required. Front (default): faces must be within 60 degrees (second subject 95) of the camera. [checked]
- `cover:true`: shooting hiders over cover; accepts a mostly hidden body.

## 4. Moves (one per shot, sealed)
| move | looks like | means | when |
|---|---|---|---|
| auto push 3.5 % (default) | the viewer drifts closer | attention, life | every normal shot |
| `{kind:'push',amount}` | clear step in (max 6 %/s) | realisation, tension, tenderness | before a decision, dread (very slow) |
| `{kind:'pull',amount}` | back away | loneliness, truth, an ending | end of a scene; finish on the space around them |
| `{kind:'snap',amount,dur,delay,out}` | planned punch in (or out) | the beat lands | peaks only; at least one per 12 s |
| `{kind:'slide',amount}` | tiny sideways drift | parallax, life | wide shots with a set piece in front |
| `{kind:'follow'}` | camera travels with the subject | presence, speed | a run or walk longer than 1.5 s; keep lanes clear |
| `{kind:'grow'}` | camera rises with a growth | amazement | only for `growth` events |
| `move:false` | locked | calm, cold, an insert | inserts, the held beat, the scare's calm part |
A move with no story job is decoration. State where it ends (the amount or the size); "push in" alone is not a plan.
Never zoom. Our camera moves, the lens does not. Do not stack a snap and a push in one shot.
Pan, orbit, whip pan and rack focus are not available: portrait frames make them read narrow. Use a cut to a new size or angle instead.

## 5. Choose by feeling
| feeling | size, angle, move |
|---|---|
| calm, cold, funny deadpan | `wide`/`full`, eye, `move:false` or auto push |
| tender, honest | `face` or `medium`, eye, push 3-5 % |
| tense, dread | `full`, slightly low, very slow push, hold up to 3 s |
| scare | calm hold, then cut to a closer size with `snap` and a planned effect |
| lonely, lost, goodbye | `wide`, high, pull out |
| anger, power | `low`, push, each cut closer |
| surprise, comic | `snap` on the reaction, face with a new expression |
| chase, run | `wide` + `profile` or `follow`; keep one direction (section 7) |
| awe, scale | `landmark` low with a person in frame; `grow` for growth |
| secret, sneaking | `back` or `cover`, `wide`, hold; cut away to the source instead of showing the threat |

## 6. Writing one shot (our version of "six things")
Name = `move.kind`; direction = `profile`/`back`/`side`; speed = `amount`, `dur`; object = `subjects`; start and end = `size` plus `amount`; limits = what stays fixed (lens, world-up). Add `hold:true` and a `purpose` that names the change.
```json
{ "at": "knocked", "subjects": ["ben","green_door"], "size": "full", "angle": "eye", "back": true,
  "move": {"kind":"push","amount":0.04}, "purpose": "he knocks: the viewer sees the door he is afraid of" }
{ "at": "silence", "subjects": ["ben"], "size": "face", "crop": true, "profile": true, "hold": true, "move": false,
  "purpose": "he listens: face drops, no sound, the viewer waits with him" }
```
Review notes use the same words: shot id, time, move, direction, start to end, what stays still. Example: `b4s2 7.1-8.4 s: push 4 % too slow; snap on the reveal; door stays centred.`

## 7. Space rules
1. **Geography first.** Every new place opens on a `wide` or `landmark` (one beat), then go tight. Show the character and the goal or threat in one frame once before the action. [advisory]
2. **Scale needs a ruler.** A tall landmark or a wide shot gets a person, a door or a crate next to it, or the viewer reads it small. [advisory]
3. **Screen direction.** If a character runs or walks toward screen left in one shot, they travel left in the next, until they turn back or the story changes place. Two characters who meet travel in opposite screen directions. Check `side` and `profile` when a run is cut in legs. [advisory; `profile` is stable by default but `side` is ignored for profile and back]
4. **180-degree line.** Between two talking or facing characters, keep the camera on one side for the whole exchange: shot A, reverse shot B, both from the same side. Declare `line:[a,b]` on every shot of the exchange. [checked when declared]
5. **Eye line.** If someone looks left, what they look at is on the left of the next shot. Cut to the source from the side they look toward.
6. **Depth.** Wide shots have a near object, the subject, and the world behind. Use `foreground` for a deliberate near object.
7. **Bystanders** are whole or gone; nobody is sliced by the frame; the biggest person is at least 25 % of the frame height (wide 10 %). [checked]

## 8. Time rules
1. **Three clocks.** Story time (what the line says happens), screen time (how long we look), rhythm (how often it changes). Rhythm numbers are in `profiles.json`: cuts per 10 s, mean and longest shot.
2. **A shot needs time to read.** About 0.5 s plus 0.35 s per new element, plus 1 s for a new place. Minimum shot 0.45 s (engine, clamps starts); 0.6 s is playbook prose. The read-time warning (C3 `read_time`) is checked.
3. **Hold before the reveal.** The payoff is the longest shot (2 to 7 s). Let the shot sit one beat before the cut. [advisory]
4. **Shorten toward the climax.** The shots before the turn get shorter, then the payoff holds. [advisory]
5. **One still moment.** A held, near-silent shot (`hold:true`, `move:false`) before the peak. [advisory]
6. **Withhold, then reveal.** Show the reaction before the cause; the threat appears only on the reveal beat. The `hear` event shows the face, then the source with nothing in it. [advisory]
7. **Cut on a word or a sound.** Cuts sit on spoken words (engine does this); a sound can lead the cut by two frames.
8. **Emphasis.** Peaks get a snap, a flash, a shake or speed lines; effects on every beat mean nothing (max 0.5 per second). [checked]

## 9. Review checklist (read the storyboard table and the contact sheet)
Per shot:
- [ ] Purpose names what changed; cut it if nothing did.
- [ ] One move, with an end; no move fights the subject's motion.
- [ ] Subject whole, readable (25 % of height), face within limit, nothing hiding it.
- [ ] The subject is doing something (`energy` >= 0.35) unless `hold:true`.
- [ ] Caption band is clear of heads.
Per sequence:
- [ ] The place is established before the action; scale is visible.
- [ ] Screen direction and the 180-degree line hold across cuts.
- [ ] Sizes vary: no three alike, no two wides in a row.
- [ ] The reveal is preceded by a reaction or a hold; the threat is not shown early.
- [ ] Rhythm: shorter toward the turn, longest at the payoff, one still beat.
- [ ] Frame 0 is a readable face doing the odd thing, never black.
- [ ] Every claim in the line is in some shot, whole (C2 `shows`).
Agent limits: you cannot watch or hear; check frames, the storyboard table and numbers, and say so.

## 10. Common failures and fixes
| Symptom | Fix |
|---|---|
| runner goes left, then right after a cut | same `side`, or `back`/`profile` consistently; `dirFlip` only when the story turns |
| two people swap sides in a dialogue | `line:[a,b]` on every shot of the exchange |
| viewer asks "where is this" | open on `wide` or `landmark`, then cut in |
| tall thing reads small | add a person or crate to `subjects` |
| the scare is expected | remove the early threat shot; add a held calm shot before the snap |
| every shot feels the same | change size by two steps or change the angle; use an insert |
| a move "looks nice" but means nothing | `move:false`, or give it a purpose and an end |
````

(The block above is 111 lines, under the 250-line limit.)

---

## 4. Risks and what was not checked
- I did not run the engine, the tests or any critic; behaviour claims (for example that profile at +75 always runs right-to-left on screen, and that `side` is ignored for profile and back) come from reading `camera.js` l. 134-136 and a hand derivation of the camera right vector. Verify with one fixture before building rank 1.
- `shot.scene` appears never to be set in `compile.js` (the shot object at l. 93 has `beat`, `world`, not `scene`); if it is set elsewhere, the C3 line memory comment in rank 2 changes.
- The section 3 doc marks several rules **[advisory]**: telling the producer to follow rules no critic enforces is safe only until a model reads them as enforced; remove the marks as the critics land.
- Thresholds in the proposals (2.0 s payoff hold, 8 s direction memory, 2.5 m scale landmark, 0.9 ramp ratio) are my guesses, not calibrated on the six reference videos.
