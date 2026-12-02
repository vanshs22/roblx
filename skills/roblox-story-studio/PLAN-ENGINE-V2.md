# Plan: Story Engine v2 (for the implementer)

Written 2026-12-01 by the planning pass. The implementer builds it phase by phase, in order, and does not start a phase until
the previous phase's acceptance test passes. Every "must" below is a test, not a wish.

---

## 0. Why v1 failed (diagnosis, with root causes)

The last video (`examples/taller/output/story5-59s-720p-30fps.mp4`) passed every numeric gate and was still wrong. That proves
the gates measured the wrong things. What a viewer saw, and why:

| What the viewer saw | Root cause |
|---|---|
| "The baker is nine feet tall" but he is as tall as everyone | v3.8 ignores `look.scale` for any cast member built from an outfit (`lib/blocky/director.js` line 332 builds `Classic()` from the outfit with only hair, face and name). Every outfit character is scale 1. Nothing checked that a stated fact was visible. |
| "The wind stole the crown" with no wind | The engine has no wind. The crown simply disappears (`gone: true`). Nothing checked that a stated event was shown. |
| "It landed on the statue, forty feet up" with no tall statue | `world:park` seeds one landmark; this seed made a gazebo. The plan was written for a place that did not exist. |
| Characters half out of the frame; group shots too tight | The camera fits only the people listed in `who`. Other people standing at the place are drawn but not framed, so they appear cut at the edges. Nothing measured who is visible. |
| Glitchy moves, wrong poses, tilt, constant drift | The engine guesses acting from verbs and adds a random zoom, slide and 4-8 degree tilt to every shot. Patched in v1, but the engine is still a black box we cannot fully control. |
| "Shot up like a rocket and grabbed the crown" 40 ft up, but he only jumps | The rocket sequence lifts him 11 studs and he stays small. Grabbing something 12 m up needs his hand at 12 m at that frame. No physical-logic check. |
| Story average | Story written to fit an engine's limits, then checked only for word counts and phrases. No critic asked "is this logical, surprising, and earned?" |

**Conclusion:** we cannot get "no errored shot" by patching v3.8. We need an engine where every decision is explicit data,
every frame is computed from that data, and every frame is measured exactly (not guessed from pixels).

---

## 1. Decision: build our own engine ("blockcine")

- **Plain three.js + headless Chrome (puppeteer) + ffmpeg.** All MIT/BSD/LGPL, already working in this sandbox (v1 proved the
  browser path). No Remotion (company licence, and video rendering fails on this glibc). No v3.8 code copied (its face pack and
  models carry their own licences, and its code is the black box we are leaving).
- **Our own characters, faces, outfits and sets**, in the blocky avatar style, never Roblox's assets or logos. Environment props
  only from **CC0** sources (Kenney, Quaternius, Poly Haven HDRIs and textures, CC0 items on Poly Pizza), each logged in
  `assets/LICENSES.json` with source URL and licence. Anything not CC0 is refused by the asset loader.
- **Deterministic:** every frame is a pure function of (timeline, frame number). Any frame can be re-rendered alone; any shot can be
  re-rendered without the others.
- **Measured, not guessed:** the renderer writes per-frame telemetry (camera pose, every character's screen box, visible fraction
  from an object-ID pass, face-to-camera angle, head height in metres, hand positions, prop positions). The critics read numbers.
- v3.8 stays installed only as a reference to read, never as a dependency.

---

## 2. What the references teach (study notes, not rules)

Source: `tools/watch_sheet.py` (one frame per shot with the words spoken in it, plus a 0-10 s hook microscope; the
"claude-watch" method) on the six videos in `reference-skills/videos/` (sheets in `videos/watch/<id>/`). The implementer must
finish this study for all six before Phase 7 (section 11, P0.2).

**Every shot shows the exact noun or verb being spoken.** VTJL (17.5 M views): "everyone's on stilts" -> people on stilts;
"Grandma shops by zip line" -> Grandma on a zip line; "the mailman delivers by fishing rod" -> a mailman on stilts dangling a
letter into a mailbox; "the soccer game started three days ago" -> top-down pitch, scoreboard 0:0; "whoever steps on it gets taken"
-> a no-stepping sign; "the giant sighed" -> the hill itself has a face. Nothing is told that is not shown.

**Scale is always shown against something.** Stilts are taller than houses; the mayor stands on "the tallest stilts of all" in a
low angle beside the clock tower; a tiny kid stands under tall stilts. A size claim gets a comparison shot: the thing next to a
known-size thing, from low.

**Shot length follows content, from 0.6 s to 4.8 s.** VTJL shot 3 holds 4.8 s across three spoken habits because the picture
itself moves (the zip line travels). Short shots (0.6-1.0 s) are reactions and punch words ("Oh no", "Come down"). Reveals and
new places get 1.5-2.9 s. The ending slows down.

**One setup, many framings.** lMlI (4.3 M) films the chained hero at the stone six times: medium, closer, extreme close-up,
from the side, then the monster in the same space. Same place, same light, the framing tightens as the dread grows.

**Characters are either whole or deliberately cropped.** Medium shots show the head with room above it and the body to the waist.
The only cropped people are deliberate foreground shoulders in over-the-shoulder shots. No one is half-in by accident.

**Light carries mood and depth.** Sunset sky for the vote, night with torches and fog in the forest, soft daylight with long
grass in the stilt town. Foreground grass or a bench, the subject, then trees, hills and sky behind: three depth layers in
almost every shot.

**The hook is the rule happening in shot 1**, said in under 3 seconds, and the last line is either a callback joke ("99 years to
go"), a reversal ("the beast recognised him") or an open question.

P0.2 done: all six references studied (annotated tables in `references/annotated/`, patterns in `references/grammar.md`). New patterns beyond the above: refrain frames, abstract nouns as legible props, scale by a small figure placed low in a huge frame, macro inserts.

Measured ranges (from `video_audit.py` and `motion_audit.py`): 5.5-10 cuts per 10 s; mean shot 1.0-1.8 s; camera snap
(fastest single-frame zoom) p90 2.8-11.7 %; picture roll near zero except deliberate moments; no jump cuts. Use these to sanity-check
a finished film, never to decide a cut.

---

## 3. Architecture

```
story.md ──► bible.json ──► beats.json ──► scene.json ──► timeline.json ──► frames + telemetry ──► video.mp4
  (writer)    (facts,        (story critic) (director:     (compiler:        (renderer)              (encoder, audio,
               cast, world)                  shots, acting,  every keyframe,                           captions)
                                             camera intents) solved cameras)
   ▲  story critic  ▲ logic critic   ▲ storyboard critic (geometry, before any pixel)  ▲ frame / motion / audio / viewer critics
```

Each arrow is a deterministic program except the writer and the director, which are the model's work. Every file is JSON (except
`story.md`), versioned in the story folder, and validated against a JSON Schema in `engine/schemas/`.

### 3.1 Units and scale (fixes the baker)
- **Metres everywhere.** An adult is 1.75 m, a child 1.15-1.35 m, a toddler 0.9 m. A blocky body has fixed proportions
  (section 5.1), so a character's height is one number: `height_m`.
- Every size the story states becomes a number in `bible.json` (9 ft = 2.74 m; 40 ft = 12.19 m; 20 ft = 6.10 m).
- The logic critic measures heights in telemetry and fails a shot if a stated height is off by more than 5 %.

### 3.2 Files
- `bible.json`: the facts. Cast (`name`, `role`, `height_m`, `palette`, `silhouette`, `outfit`, `hair`, `face_style`,
  `personality`, `want`, `flaw`), places (`name`, `kit`, `landmarks` with sizes, `time_of_day`, `mood`), props (with sizes),
  world rules (the story's rule as a function: `compliment -> height += 0.0254 m`), and the **facts ledger** (section 6).
- `beats.json`: one entry per narrated line: `text`, `intent`, `see`, `facts_shown` (ids from the ledger), `emotion`, `weight`
  (0-3: how much the viewer must feel it), `type` (hook, rule, example, setup, try, turn, payoff, callback, question).
- `scene.json`: per beat, the blocking (marks in metres), the actions on words, and the shots as **intents**
  (`size`, `subjects`, `angle`, `move`, `purpose`), not camera coordinates. The solver turns intents into cameras.
- `timeline.json`: compiled. Absolute times, every keyframe, every camera pose per frame, every effect, every sound event,
  caption timings. The renderer reads only this file.

---

## 4. Story system (fixes "average")

### 4.1 The writer's process (the model does this, in order)
1. **Ten premises**, each one sentence, each with: the visible rule, why it is funny or scary, the flaw that becomes the tool,
   the ending type. Score each on the premise rubric (4.3); keep the top three; the person picks.
2. **Beat sheet before prose.** Use the town-rule shape in `references/story-craft.md` as the default skeleton, adapted to the
   premise: hook -> how the rule works (2-3 visual examples) -> how the town copes -> the hero and his flaw -> the person he loves,
   with one specific detail -> the crisis -> three tries that escalate -> the turn -> the true act -> the payoff -> the answer ->
   callback -> open question. Each beat names the picture first, then the line.
3. **Logic pass:** list every physical claim (sizes, distances, counts, causes) and how it will be shown. If a claim cannot be
   shown honestly, change the claim. "Grabbed the crown 40 ft up" requires the hero's hand at 12 m; decide whether he grows to
   12 m, or the crown lands lower, before writing the line.
4. **Write the lines**: kid narrator, present tense for the world, past for the event; most sentences 4-9 words; one long
   sentence at most per beat; numbers as words for the voice and digits on screen; no clichés (`profiles.json` banned list).
5. **Read-aloud length:** about 200-230 words a minute. A full town story is 55-90 s. Do not cut beats to hit a length; cut lines
   that do nothing.
6. **Story critic** (4.3) and revise until it passes. Show the person the script, the beat sheet and the critic's scores.

### 4.2 What makes it not average (the craft list the critic scores against)
- A rule with **sizes** and a **cost** (bigger compliments, bigger growth; the town hides from it).
- A hero whose **flaw is specific and funny**, and the exact thing the ending needs.
- **Three tries**, each bigger and each failing for a reason we see.
- A **turn** that comes from a planted detail (Juno has waited eight years), not luck.
- A payoff that **obeys the rule's own logic** (the truest compliment makes the biggest growth).
- An **answer** that mirrors the turn (she compliments him back).
- A **callback** that reuses a picture from the first third, and an **open question** that makes people comment.
- Every line has a picture a stranger would recognise from the frame alone.

### 4.3 Story critic (rubric; each 0-5; pass = every item at least 3 and mean at least 4)
hook (rule visible on a person in the first 3 s) · clarity (a stranger can retell it from the beat pictures) · logic (every
claim in the ledger has a planned visual; no contradiction) · escalation · plant and payoff (every early detail returns) ·
surprise (the turn is not the obvious one) · emotion (one moment that is felt, with time to feel it) · ending (callback or
reversal plus a question) · originality (no 5-word run from the references; `studio_check.py script`) · voice (reads naturally aloud).
The critic writes `critique/story.json` with a score, the evidence line, and the concrete rewrite for every item under 4.

---

## 5. Characters and acting

### 5.1 Body
- Blocky body, fixed proportions in **head units** (h = head height): head 1 h, torso 2 h x 2 h x 1 h, arms 2 h long, legs 2 h,
  total about 5.2 h. `height_m` sets h. Rounded edges (bevel 3 %), toy-plastic PBR material (roughness 0.45, slight clearcoat).
- **Joints**: neck, shoulders, hips, plus a hidden wrist pivot and a hand socket per arm (for props and IK). Root at the feet.
- **Silhouette first**: each main character gets one hat or hair shape and one saturated colour nobody else wears. The bible's
  `palette` is checked against every other character (minimum colour distance in Lab: 25).

### 5.2 Faces (our own, layered canvas textures)
- Layers: brows, eyes (white, iris, pupil, highlight), lids, mouth, extras (blush, tears, sweat). 24 named expressions built from
  layer parameters, not fixed images, so they **blend** (brow angle, lid height, mouth curve interpolate over 3-4 frames).
- **Blinks** every 2.5-5 s per character (random but seeded), never during a held stare unless the plan says so.
- **Gaze**: pupils and head turn toward a target (the speaker, the thing named, the camera only when addressing the viewer).
- **Lips**: 5 visemes (rest, A, E, O, M/B/P) driven by the voice's word timings, **only** for the character who is speaking
  their own words. Narration keeps every mouth closed.

### 5.3 Acting model
- **Pose library** in `engine/anim/poses.json`: about 60 named poses as joint angles (wave, point, arms up, hands on head,
  arms crossed, shrug, think, facepalm, hug self, hold out, reach up, crouch, sit, kneel, slump, cheer...).
- **A gesture is a curve, not a snap**: anticipation (3-5 frames, opposite direction), action (6-10 frames, ease-out), overshoot
  (2-3 frames), settle, hold. Easing functions in `engine/anim/ease.js` (sine, cubic, quint, back, elastic) with presets per
  gesture type.
- **Secondary motion**: breathing (0.6 % chest scale, 3.5 s), weight shift every 4-7 s on idle characters, head micro-turns. Idle
  characters are alive but quiet.
- **Locomotion** with root motion and foot plant (feet do not slide: telemetry checks foot world positions during contact).
- **IK** for hands: holding hands, grabbing a prop, reaching a target point (two-bone analytic IK per arm). A held prop is parented
  to the hand socket; it never floats.
- **Size changes** are animated scale on the root with squash-and-stretch (anticipation squash 5 %, stretch 8 % at peak speed),
  over a planned duration. Growing from 1.2 m to 12 m is a planned event with a camera that tilts up (pitch, not roll) to keep him.
- **Acting rule**: one gesture per line on the stressed word; emotional beats use the face and a small body change, not big arms.

---

## 6. World and logic (fixes wind, statue, sizes)

### 6.1 The facts ledger (in `bible.json`)
Every claim in the script becomes a fact with a check:

| id | claim | requirement | check (telemetry) |
|---|---|---|---|
| F1 | baker is nine feet tall | baker.height_m = 2.74 | measured head-top height 2.60-2.88 m in every shot he is in |
| F2 | narrator is the shortest kid | narrator.height_m = min(cast) | true in every frame |
| F3 | every compliment, one inch taller | height animates +0.0254 m on the compliment word, with a badge | delta measured at the word |
| F4 | the wind stole the crown | wind effect on (leaves, hair and clothes sway, a gust sound); crown flies on a spline from head to statue top, spinning | wind particles visible in the shot; crown path matches |
| F5 | the statue is forty feet tall | place has a statue landmark 12.19 m tall, crown on top | landmark bbox height; shown in a low establishing shot |
| F6 | nobody could reach | mayor jump apex hand height < 12.19 m; baker reach < 12.19 m | measured apex heights |
| F7 | he shot up like a rocket and grabbed the crown | narrator scales to at least 12.5 m with hand reaching the crown at the grab word | hand world position within 0.3 m of crown at that frame |

The logic critic fails the plan before rendering if any fact has no shot that shows it, and fails the render if any check fails.

### 6.2 Places
- Built from **CC0 kits** into named sets: `street` (shops, market stalls), `park` (paths, benches, trees, a statue on a plinth, a
  fountain), `bakery` (front and interior), `classroom`, `living room`, `forest at night`. Each set is a JSON layout (pieces with
  positions in metres) plus a list of **marks** (named standing spots) and **camera lanes** (where cameras may stand without
  walls in the way).
- **Landmarks are declared, not seeded**: the story says "statue, 12.19 m" and the set builder places it. No random landmark.
- **Depth**: HDRI sky (Poly Haven CC0) for light and reflections; directional sun with cascaded shadow maps (soft, 2048 px);
  GTAO ambient occlusion; distance fog/haze; instanced grass in the foreground; a foreground element in most shots.
- **Lighting presets per mood**: day (warm sun 45 degrees, blue sky), golden (low sun, warm, long shadows, clothes exposure
  protected), dusk, night with practical lights (torches, lamps with small emissive cores and point lights), interior (window key,
  warm fill). Colour grade with a small LUT per preset.

### 6.3 Effects (each one a timeline component with telemetry)
wind (particles + sway + gust audio), sparkle burst, poof, hearts, grow/shrink, rocket trail, dust on landing, rain, fire,
thought/speech bubble, stat badge, counter, sign. Each has a start word and a duration, and reports its screen box.

---

## 7. Direction (when to show what, and how)

### 7.1 The director's job per beat (model writes `scene.json`)
For each beat: the blocking (who stands where, facing whom), the actions on words, and 1-4 shots as intents. Every shot carries
`purpose` (one sentence: what the viewer must get from it). The number of shots follows the content, never a cut rate.

### 7.2 Shot duration model (the compiler computes it; the director may override with a reason)
```
read_time   = 0.5 s + 0.35 s per new element in frame (person, prop, text line) + 1.0 s if a new place
speech_time = time of the words this shot covers
feel_time   = beat.weight x 0.8 s for shots whose purpose is a feeling
duration    = max(read_time, speech_time) + feel_time, then clamped to 0.6-6 s
```
Cuts snap to the frame 2-3 frames before a word onset (cut on the word), never inside a word. A comedy punch cuts hard on the
word and gives the reaction 0.6-1.0 s. A feeling holds, with a slow push, until the viewer has had time (weight 2-3 gives 2-4 s).

### 7.3 Camera grammar (defaults the director chooses from, by purpose)

| Purpose | Size | Angle | Move | Speed limits |
|---|---|---|---|---|
| Arrive at a place, show where everyone is | wide | eye or slightly high | static, or slow pull-back 6-10 % | ease in-out over the whole shot |
| Show a size or height (the statue, the 9 ft baker) | full or wide, both things whole | low (camera 0.6-1.0 m, looking up at most 25 degrees) | slow tilt-up from base to top (pitch only) or static | pitch at most 20 degrees/s |
| Rule example, gag, sign, prop | medium or insert | eye | static | none |
| Realisation, emotion, decision | medium to close | eye | slow push-in 5-12 % over 2-3 s | at most 6 %/s |
| Shock, sudden idea | cut to a closer size | eye | static (the cut is the shock) | one fast push (10 % in 0.3 s) at most once per film |
| Dialogue | over-the-shoulder pair or profile two-shot | eye | static or 2 % drift | 180-degree line kept |
| Group reaction, "the whole town" | wide, everyone whole | eye or high | static or slow lateral slide | slide at most 3 % of distance per second |
| Travel, chase, a flying prop | medium or wide | eye | track the subject, subject at one-third with lead room | camera speed = subject speed, smoothed |
| Growth, rocket | full, then wide | low | tilt-up and pull-back together to keep the whole body | keep the subject inside the safe frame every frame |
| Callback, ending | wide | eye | slow pull-back | ease out |

**Never**: roll, a move in every shot, two moves in one shot, a move that starts or stops without easing, a zoom used where a
cut would read better.

### 7.4 Continuity rules (checked by the storyboard critic)
180-degree line in dialogue; screen direction kept across cuts for travel; eyelines match (a character looking off-screen left is
answered by one looking right); props and states persist (a crown stays on the statue until taken); time of day persists; nobody
teleports between shots of one continuous moment.

---

## 8. Camera solver (fixes "half out of frame")

Input: a shot intent, the blocking and actions (so every subject's 3D box is known at every frame of the shot), the place's camera
lanes. Output: a camera pose per frame.

1. **Subjects** = the shot's `subjects`, plus every character standing within the view cone whose box would be partly visible.
   Rule: **every character in frame is either fully inside the safe area or fully outside the frame** (or is the deliberate
   foreground shoulder of an OTS shot, tagged `foreground`).
2. **Target framing by size** (fractions of a 9:16 frame): face: head height 22-30 % of frame height, eyes at 35-40 % from the
   top; medium: head top to waist 55-70 %; full: whole body 60-80 %; wide: union of subjects at most 80 % of width, at least 25 % of
   height. Safe area: 6 % margin left and right, 8 % top, and the caption band (62-76 % height) kept free of faces.
3. **Solve**: choose the lens (24-50 mm equivalent; 35 mm default; wider only for wides), then distance analytically from the
   size target, then position on the angle (eye, low, high) within a camera lane, then aim so the framing rules hold. Fit over the
   **union of the subject boxes across the whole shot**, so a walking or growing subject never leaves.
4. **Move**: apply the planned move as start and end poses; interpolate with quintic ease (C2 continuous). Clamp speeds.
5. **Verify every frame** (not one sample): all subjects inside the safe area, nobody partly cut, the subject's face toward the
   camera within 60 degrees (unless `back: true`), nothing between the camera and the subject's face (ray test against set pieces
   and other characters), no camera inside geometry. On failure: widen the lens, step back along the lane, change the side, then
   ask the director (write the failure into `critique/storyboard.json`).
6. Output the per-frame camera into `timeline.json`. The renderer never decides a camera.

---

## 9. Compiler, renderer, audio, captions

- **Compiler** (`engine/compile.js`): reads bible, beats, scene and the voice timing; places cuts on words (7.2); expands gestures
  into keyframes (5.3); schedules effects and sounds; runs the camera solver; writes `timeline.json` and a human-readable
  `timeline.txt`.
- **Renderer** (`engine/render.mjs`): headless Chrome with WebGL2 (GPU when present, SwiftShader fallback), renders frame n from the
  timeline only, 30 fps, 1080x1920 default (720x1280 for drafts, never a reduced frame rate). Passes: colour, object ID, depth.
  Writes `telemetry/frame-NNNNN.json` (or one JSONL per shot). Renders in shot-sized chunks; resumes; renders a single shot on
  request. Motion blur off by default (it hides jitter we need to see).
- **Post**: tone mapping (AgX or Neutral), bloom only on emissives, depth of field only on close-ups (focus on the eyes), a mild
  vignette, the LUT per mood.
- **Audio** (`engine/audio/`): the voice (Edge free voice, ElevenLabs or Fish when keys exist) with word timings; music bed the
  person owns or a generated score, ducked under speech; SFX from timeline events (each effect and action declares its sound);
  mastered to -14 LUFS, peak at most -1 dBFS.
- **Captions**: from word timings, 1-3 words, bold sans with a dark outline, key words coloured by meaning; placed in the caption
  band; the ID pass proves no face is under them.

---

## 10. The critic system (the heart of "no errored shot")

Seven critics. Each one has inputs, exact checks, a pass rule, and a fix route. All write JSON reports to `critique/`, and a
summary `critique/summary.md` that the agent shows the person.

| # | Critic | When | Input | Checks (exact unless marked) | Fix route |
|---|---|---|---|---|---|
| C1 | Story | after the script | story.md, beats.json | rubric 4.3 (model judgement, scored with evidence); originality n-grams (exact) | rewrite lines |
| C2 | Logic | after scene.json, and after render | bible ledger, scene, telemetry | every fact has a shot that shows it; every measured height, distance, contact and timing matches (6.1) | change the plan or the claim |
| C3 | Storyboard (geometry, before pixels) | after compile | timeline + a fast geometry-only simulation | framing (8.2), all-or-nothing visibility, face angle, occlusion ray tests, caption band, 180-degree rule, screen direction, continuity, prop persistence, shot duration vs read time, camera speed and acceleration limits, no roll | solver retries, then director |
| C4 | Frame (vision) | after storyboard stills (first, middle and last frame of every shot) | contact sheet with labels | the model answers per shot, yes/no with a reason: does the frame show the beat's `see`? is the subject whole and readable? any glitch (floating prop, limb through body, wrong face)? would a stranger understand it with the sound off? | re-plan that shot |
| C5 | Motion | after the video | telemetry + video | per-character jitter (direction reversals of root and joints per second, exact), foot sliding during contact (exact), pose pops (joint angle speed above limit), camera speed/acceleration, roll, zoom snaps, jump cuts; optical-flow drift as a second opinion (`motion_audit.py`) | fix keyframes or easing |
| C6 | Audio | after the mix | mix, voice, timeline | loudness, peaks, speech intelligibility (music at least 12 dB under the voice during speech), SFX within 80 ms of their event, no overlapping SFX within 180 ms | remix |
| C7 | Viewer (holistic) | last | the film's frames every 0.5 s with the transcript, and the reference sheets | the model watches as a first-time viewer: retells the story from frames alone; scores engagement, clarity, pacing feel, character appeal, and compares with the references; lists the three weakest moments with timestamps | targeted fixes, then a second viewer pass |

**Loop**: C1 until pass -> C2 (plan) until pass -> C3 until pass -> stills -> C4 until pass -> render -> C2 (measured), C5, C6 ->
fix and re-render only the failed shots -> C7. Stop after 3 rounds per shot and report what is still failing; never loop forever.

**Golden tests**: a library of small scenes with known answers (a 2.74 m baker next to a 1.75 m adult; three people in a wide; a
crown flying to a 12 m statue; a growth to 12 m; a dialogue pair across the 180-degree line). Every engine change must keep them
passing (`engine/tests/golden/`).

---

## 11. Phases for the implementer

**Status (2026-12-01):** P0-P4 done and pushed (engine in `../../engine/`, previews in `examples/engine-v2/`). P5-P8 not started.
Known gaps carried forward: GTAO and the colour-grade LUT are not built (post stack is P6); feet are rotated shin blocks, no shoe plate;
interior set is flat-lit; only park, street and bakery interior exist (classroom, living room, night forest come with the stories in P8);
no wind, particles, crown spline or sound yet (P5, P6); C1, C2, C4-C7 not built; render speed is software WebGL, about 0.5-1 fps at 720p.
Lessons from P4 (all now enforced by C3): a walk must hold its start and end positions outside its time range; a subject half hidden
behind a bench or another character is as bad as one half out of frame; follow cameras must aim at a pose-independent envelope, not the limb box.

Each phase ends with its acceptance test passing and a short report. Keep v1 working until P8 replaces it.

**P0 Reference study and spike (first)**
1. Spike: a 5 s scene (ground, sky, one blocky character waving) rendered by headless Chrome to PNG frames, encoded by ffmpeg, plus
   the ID pass and one telemetry file. Accept: identical frame twice (bit-exact), ID pass gives the character's visible fraction.
2. Study: run `tools/watch_sheet.py` on all six references; for three of them, write a shot-by-shot table in
   `references/annotated/<id>.md` (size, subjects, angle, move, purpose, hold, what word it shows). Summarise the patterns by
   beat type in `references/grammar.md`. Accept: tables complete; every pattern in section 2 confirmed or corrected.

**P1 Core: units, rig, faces, timeline**
Scene graph in metres, the blocky rig (5.1), layered faces with blends, blinks and visemes (5.2), timeline format and sampler,
easing library. Accept: golden test "baker 2.74 m beside adult 1.75 m" measures within 2 %; a face blends smile -> shock over 4
frames with no pop; a mouth moves only on a speaking line.

**P2 Acting**
Pose library, gesture curves with anticipation and overshoot, secondary motion, locomotion with foot plant, two-bone IK, prop
sockets, size-change animation. Accept: a walk of 5 m has foot slide under 2 cm per step; a grab puts the hand within 3 cm of the
prop; growth to 12 m keeps feet planted.

**P3 World kit and look**
CC0 asset ingestion with the licence manifest, three sets (street, park with a 12.19 m statue, bakery), marks and camera lanes,
HDRI, cascaded shadows, GTAO, fog, grass, mood presets, LUTs. Accept: three stills per set that a reviewer (C4) rates as having
foreground, subject and background layers and readable light; no non-CC0 asset loads.

**P4 Camera solver and storyboard critic (C3)**
Framing targets, solver, moves with speed limits, per-frame verification, fallbacks; geometry-only simulation for C3. Accept:
golden tests "three people in a wide" and "growth to 12 m" pass with everyone whole in every frame; zero roll; a deliberately
bad plan is caught with the right message.

**P5 Effects, compiler, logic critic (C2)**
Wind, sparkles, poof, hearts, badges, bubbles, rocket trail; the compiler from bible + beats + scene + voice to timeline;
the facts ledger and C2. Accept: the crown flies from head to statue top on the wind with leaves visible; C2 catches a plan that
claims "nine feet" with a 1.75 m baker.

**P6 Render, audio, captions, motion critic (C5) and audio critic (C6)**
Production renderer with chunks and resume, post stack, audio mix with ducking and event SFX, captions with the face check,
telemetry-based C5 and C6. Accept: a 20 s test scene renders at 30 fps, C5 reports zero pops and slides, C6 passes.

**P7 Story system and critics C1, C4, C7**
Writer procedure (4.1) as a skill section with prompts and examples, C1 rubric, C4 vision checklist and contact sheets, C7 viewer
pass. Accept: two new story scripts each pass C1 with mean at least 4 and the person approves one.

**P8 Acceptance films**
1. **"Taller" v2**: rewrite with the logic pass (decide the crown height and the growth), run the whole pipeline. Must pass: every
   ledger fact measured; nobody partly in frame in any frame; zero roll; no foot slide; C4 yes on every shot; C7 retells the story
   correctly from frames alone; the person watches and approves.
2. **A second, different story** (night horror, like lMlI) through the same pipeline with no engine changes. Must pass the same.
3. Update `SKILL.md` so the agent runs the new pipeline; mark v1 tools that are replaced.

---

## 12. Repository layout (target)

```
skills/roblox-story-studio/        the skill: SKILL.md, references/, critics' rubrics, lessons
engine/
  src/      rig/ faces/ anim/ world/ fx/ camera/ compile.js render.mjs telemetry.js
  schemas/  bible beats scene timeline (JSON Schema)
  critics/  story.md (rubric) logic.mjs storyboard.mjs frame.md (checklist) motion.mjs audio.mjs viewer.md
  assets/   kits/ hdri/ textures/ LICENSES.json      (only CC0; loader refuses others)
  tests/    golden/ unit/
stories/<name>/  story.md bible.json beats.json scene.json timeline.json voice/ critique/ out/
```

---

## 13. Decisions (confirmed by the person, 2026-12-01)

1. **Look: confirmed.** Original blocky characters and faces in the Roblox-like style (our own designs, not Roblox assets).
2. **GPU: later.** Build and test on software rendering here; rent a GPU (Vast.ai) once the pipeline passes P6. Keep 720x1280
   drafts at 30 fps until then.
3. **Voice: `en-US-AvaNeural` (free Edge voice), rate +15 to +20 %.** Chosen by measurement: the six reference narrators speak at a
   median pitch of 176-229 Hz and 215-250 words a minute. Ava measures 198 Hz and about 217 words a minute at +15 % (the old
   child voice, Ana, measured 296 Hz, far above every reference). Alternates in the same range: Aria 203 Hz, Jenny 182 Hz, Emma
   178 Hz. Samples to listen to: `examples/voice-samples/`. The person has the final say by ear; the studio cannot hear.
   The voice step must keep a `voice` field so ElevenLabs or Fish can replace it later with no other change.
4. **Music: "Numbers" by TEMPOREX**, identified with Shazam (`tools/voice_match.py music`) in 4 of the 6 references (the original
   and remixes/mashups at about 150 BPM). It is a commercial release (2017, all rights reserved), so the studio never downloads it.
   Two ways to use it:
   - the person adds it in the YouTube Shorts / TikTok sound picker after upload (licensed by the platform; the safe route), so the
     studio exports a **music-free master** with voice and SFX mixed for a music bed to sit under; or
   - the person supplies the file and accepts the copyright risk; the mixer loops and ducks it under the voice (-12 dB under speech).
   Until a file is supplied, renders carry no music.

## 14. Risks and open questions

1. **Render speed**: software rendering here draws about 0.5-1 frame per second at 720p, so a 60 s film takes 30-60 minutes.
2. **Shazam client**: `shazamio` is unofficial and may stop working; it is only used for reference study, never in the render path.
3. **Time**: this is a multi-week build. P0-P4 first, then a review with the person before P5.
