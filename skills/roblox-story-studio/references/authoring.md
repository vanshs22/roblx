# Authoring: from story card to storyboard frames

All paths are relative to the repo root (the folder holding `engine/` and `skills/`). Set up once per machine: `sh skills/roblox-story-studio/tools/bootstrap.sh`,
then in every shell `. .tools/env.sh`. A story lives in its own folder, for example `stories/clock-tower/`.

## 1. The commands, in order

```
node engine/tools/new_story.mjs stories/<name>         # story card + starter story.mjs
# 1 write the script and the card (writing-masterclass.md, direction-bible.md)
node engine/critics/c6_script.mjs stories/<name>       # only after beats.json exists (story.mjs writes it)
# 2 write story.mjs with the DSL, then:
node stories/<name>/story.mjs                          # writes bible.json, beats.json, scene.json
node engine/tools/build_story.mjs stories/<name>       # C6 script, voice, C5 literal, C0 state, C1 plan, camera solve, C3 geometry, C2 facts
node engine/tools/storyboard.mjs stories/<name>        # one real frame per shot: storyboard/sheet-N.png (annotated) and clean-N.png (frames only)
# 3 LOOK at storyboard/sheet-*.png, fix, rebuild. When the storyboard is right and the person says "start":
node engine/tools/review.mjs stories/<name>            # C4: three real frames per shot, people counted, exposure checked
node engine/tools/render_film.mjs stories/<name> --w 720 --h 1280 --workers 4   # frames (resumable)
node engine/tools/audio.mjs stories/<name>; node engine/tools/encode.mjs stories/<name>; node engine/tools/video_qa.mjs stories/<name>
```
`build_story.mjs` stops at the first failing critic and says why. `--skip-script`, `--skip-literal`, `--skip-state`, `--skip-plan` exist for experiments only:
a defended exception is fine, an undefended one is a bug. Voice needs internet (Edge TTS). A render at 540x960 takes about 1 s per frame; 720x1280 about 2 s.
Run builds and renders in the foreground with a timeout, in slices of about 600 frames (`--from`, `--to`); never leave a render unobserved.

## 2. The DSL (`engine/tools/dsl.mjs`)

```js
import { Story, face, em, arm, body, stance, walk, turn, look, speak, fx, sfx, bed, flash, shake, vig, fade, badge, lamp, door, prop, ev, S, shot } from '<repo>/engine/tools/dsl.mjs';
const st = new Story(dir, { title, profile, voice, cast, props, facts });
const park = st.world('park', 'playground', 'day');
st.beat({ job, line, pad, lead, world, place, ir, do: [...], shots: [...], peak, mood, newWorld });
st.write();
```
- **Anchors** (the `at` argument): `'start'`, `'end'`, `'w:word'` (first spoken word that matches, case-insensitive, punctuation ignored), `'w:word#2'` (second one),
  `'t:3.2'` (seconds into the beat). A `w:` word that is not in the line is a build error naming it.
- **place**: `{ id: 'markName' | { at: 'markName' | [x,z], rotY, face: 'toward:other', face_expr, pose } }`. A character may only move between beats inside the same world by a `walk`.
  Marks are listed per set in `engine/sets/<set>.json` (`marks`) and in direction-bible.md.
- **ir** (the director's note): `{ loc, purpose, chars, not_literal: ['word', ...] }`. `not_literal` exempts figures of speech from C0 (verbs) and C5 (places, objects, time, feelings).
- **pad / lead**: seconds of silence after / before the words in this beat. Use `pad` 0.6 to 1.2 before a turn, and `lead` when the picture should act before the voice.

Acting calls (each returns an action; put them in `do: []`):
| Call | Meaning |
|---|---|
| `face(who, v, at)` | one of: neutral happy smile grin laugh sad cry worried scared shock surprise angry annoyed smug proud embarrassed confused thinking sleepy bored disgust sly determined love |
| `em(kind, who, at, {dur, side, face})` | shock recoil cheer hop laugh nod shake_head point think proud facepalm wave tremble cower freeze gulp sob knock |
| `arm(who, 'L'\|'R'\|'both', pose, at)` | down relaxed out up reach_up forward hold_out stop wave_up fist_up shrug flex hand_on_head scratch_head hand_on_chest hand_on_hip on_mouth on_cheek on_chin cover_face salute clutch hold_belly behind_back point cheer |
| `body(who, pose, at, dur)` | stand slouch proud lean_fwd lean_back bow look_up look_down tilt turn_head stagger look_back listen flinch peek_L peek_R cower (and the stances below) |
| `stance(who, pose, at, {dur, face})` | stand crouch deep_crouch kneel sit. Persistent: later gestures keep it. `walk`/`jump` refuse unless standing |
| `walk(who, to, at, {run, speed, spill})` | `to` is a mark name or `[x,z]`; default speed 1.4 m/s (run 2.8). The walk must finish inside the beat or the build says so |
| `turn(who, to, at)` | radians or `'toward:id'` |
| `look(who, target, at, {dur})` | head (and body if far to the side) turns to a character, a landmark id or a door |
| `speak(who, fromWord, toWord)` | mouth moves on these words (only for their own on-screen speech) |
| `ev(kind, {...})` | `run_to {who, to, via, run}`, `knock_door {who, door, then:'open'\|'locked', n}`, `hide_behind {who, cover, from}`, `hear`, `search`, `pickup`, `open_door`. Each also writes its own shots; pass `shots:false` to suppress |
World and effects: `fx('hearts'\|'sparkle'\|'poof'\|'wind', at, {...})`, `sfx(kind, at, gain)` (thump heartbeat stinger creak whoosh hit pop thud thunder drip hiss lock sparkle poof gust),
`bed('drone'\|'heartbeat', at, dur)`, `flash(at,{dur,alpha})`, `shake(at,{dur,amp})`, `vig(at,{dur,alpha})`, `fade('end',{dur})`, `badge(label, value, at)` (on-screen stat), `lamp(i, 0..1, at)`, `door(id, angle, at)`.
Posture, walking, hiding and speaking are checked by C0; read `character-state.md` for its rules (it lists what is NOT implemented).

Shots: `S(subjects, size, at, purpose, opts)` or the named presets in `shot.*` (establish, master, medium, closeup, punch, reaction, hero, small, ots, profile, insert, track, reveal).
subjects are character ids and landmark ids (`clocktower`, `school`, `lamp0`, `hoop_w`, any `id:` you gave a piece, any door id). Options: `crop`, `hold`, `cover`, `insert`, `profile`,
`back`, `crowd`, `foreground:[ids]`, `shows:['F1']`, `newPlace`, `lens`, `angle:'low'|'high'`, `move:{kind:'push'|'pull'|'snap'|'slide'|'arc'|'rise', amount, dur}` or `move:false`.
Every shot has a `purpose` that says why it exists. Shots are at least 0.45 s apart; a beat needs at least one.

**Small facts from round 2.** `wear` takes strings or `['bow', '#f2c230']` pairs (kind, colour); a bare `cap` is red and `beanie` is blue, so check the hat against the hero's top. A `w:word` anchor must be a word in that beat's own line (a repeat needs `w:word#2` only if the line says it twice). `crowd:true` only allows 3+ people; extras show up only if named in `foreground`. A shot of a person facing a desk or counter from the far side puts the desk in front of the lens: the solver now rejects it, so use `profile:true`, `cover:true` or a different side. `ir.not_literal` lists words that are not meant literally ("grew", "sat"); add ordinary verbs there when C5 objects.

**Round-3 additions.**
- `props: { umb: { kind: 'umbrella_open', size_m: 1.0, color: '#f2c230', start: {...} } }`: `color` recolours umbrella, umbrella_open and balloon. C5 now reads the prop `kind`, so one prop of kind umbrella satisfies the word "umbrella".
- Sitting: every bench piece gets a mark `bench_0`, `bench_1`, ... (in the order of the `bench` pieces in `engine/sets/<set>.json`). `place: { ames: 'bench_3' }` plus `stance(who, 'sit')` seats the person on it facing the way the bench faces. A person on a piece is never counted as hidden by that piece.
- A clock shows the story's time: `st.world('yard', 'schoolyard', 'day', { clocktower: { time: [8, 5] } })`. Wall clocks are pieces with id `clock` in `home_in`, `classroom` and `library`: `{ clock: { time: [3, 0] } }`.
- `schoolyard` has a gate (id `gate`, mark `gate`): `shot.establish('gate', ...)`, `walk(who, 'gate')`.
- `sfx('bell')` rings a brass hand bell (about 1.3 s). `sfx('ding')` is a single bright note.
- `rowAt(ids, [x0, z0], [x1, z1])` stands extras in a shallow staggered row, so nobody hides anybody (use it instead of `crowdAt` when the camera is on one side). `extras(..., { avoid: ['#e8531f'] })` keeps the extras' tops away from the hero colours.
- Not available yet: rain, a wristwatch or cane, hugging, a book held over the mouth. Do not promise them in the script.

### Crowds ("every kid", "the whole town")
`const X = extras('kid', 6, { seed: 7 })` makes unnamed background people (spread `...X.cast` into `cast`). In the beat, `place: { ...crowdAt(X.ids, [x, z], { r: 3 }), ...named }` stands them in an arc around a point (an extra is nudged out of a bin or bench; named people are not). Show them in a shot with `crowd: true, foreground: X.ids`; any shot that does not list them hides them. Read the sheet: move the centre if an extra lands in a bad spot. Two or three named people plus 5 to 8 extras reads as a crowd.

## 3. Facts and props (only when the story states a number)
`bible.facts`: `{ id:'F1', claim, check:'height'|'taller'|'lamp_state'|..., args, show:{subjects, min_frames} }`; C2 measures the claim in the compiled timeline and demands a shot that shows it.
Skip facts for stories that state no measurable number. Props live in `bible.props` (`new Story(dir, { props })`): `{ box1: { kind: 'box', size_m: 0.4, start: { char: 'maya', socket: 'handR' } } }`. `kind` defaults to the id.
Built-in kinds (`PROP_KINDS`): lunchbox bag box cookie letter key phone balloon book cup flashlight bus crown lantern hat (top hat) loaf. An unknown kind is a build error that lists them.
- A prop with **no `start`** is invisible until its first `prop()` call. `start: { world: [x, y, z] }` puts it on the ground or a shelf from t=0 (world point, y up).
- Move it in a beat with `prop('box1', { char: 'maya', socket: 'handR' }, 'w:grabs')` (hand, `handL`, `head`) or `prop('box1', [x, y, z], 'w:drops')`. A prop not declared in `props` is an error.
- `ev('pickup', { who, prop })` bends, reaches, and parents the prop to the hand. The `bus` follows its path with its nose forward.
- Anything else the story needs (an oven, a sign, a crowd) is a set piece, not a prop. If the set lacks it, ask the engine maintainer; do not draw it around the problem.

## 4. Message to fix
| Message | Fix |
|---|---|
| `C6 hook_long / hook_throat / hook_flat` | rewrite the first sentence: <= 20 words, a strange fact, no "so/hey/today/have you ever" |
| `C6 missing_job` | beats.json must contain hook, turn, payoff, button (and rule, want, crisis, try x3 for C1) |
| `C5 place_mismatch` | the line names a place the set is not: change the set, the line, or `ir.not_literal` |
| `C5 object_missing` | the line names an object the set lacks: add the piece in `engine/sets` or `gen_sets.mjs`, or drop the word |
| `C5 time_mismatch` | change the mood or the word ("night" needs `night`/`horror`) |
| `C5 emotion_unshown` | add `face(who, 'scared', 'w:word')` or an emote on the word |
| `C5 named_not_shown` | put the named person in a shot's `subjects` in that beat |
| `C0 narration_unshown` | add the action, or `ir.not_literal:['verb']` |
| `C1 static_subject` | give the subject a gesture, face change or walk inside that shot |
| `C1 cut_rate / mean_shot / long_shot` | more shots per beat; shots of 0.8 to 2.6 s; `hold:true` only for the payoff |
| `C1 no_fx / no_punch / peak_unmarked` | `flash`/`shake`/`vig` and a `shot.punch`/`snap` on the turn and the payoff; mark them `peak:true` |
| `C3 no_character` | open the shot on a person, or make it an `insert:true` of at most 1 s |
| `C3 solver: X is N % hidden behind Y` | move the person off the collider, change the size or angle, or `cover:true` |
| `C3 outside every camera lane` | shorten the walk, or add a lane in the set (`lanes`) |
| `compile: word "x" not in "line"` | the `w:` anchor is not in the line: fix the word |
| `compile: ... would teleport` | add a `walk`, or change world |
| `beat N ("line..."), action X who at W: ...` | the error names the beat, line and action: fix that call |
| `this gesture starts X s before the previous one on the same joint ends` | see section 5, gestures |
| `mood "x" would be ignored inside world` | a light change is a new world or `newWorld:true` (camera-and-sets.md, Moods) |
| `unknown prop kind` / `prop ... not declared` | pick a kind from the list in section 3, declare the prop in `props` |

## 5. Rules the build enforces that are easy to miss
**Gestures.** Each arm (`arm`), the head (`body` with a head pose) and the body pose is a joint. Two actions on one joint may not overlap by more than 0.35 s; give the second one a later word (`w:`) or drop one.
An emote (`em`) uses both arms for about 0.9 s and then returns the arms to `down`, so put the next `arm` pose after it ends. Hold a pose by setting it once; it persists until changed.
`look` is permanent until the next `look` or `turn`; to look forward again, `look(who, '<other id>')` (a plain id; `look` does not take `toward:`) or `turn(who, 'toward:<other>')`.
`stance` persists across gestures and walks refuse to start while crouched. Stance returns to `stand` when the story cuts to another world. `stance sit` exists; check the frame, it is the least tested pose.
**Voice.** The voice is cached in `voice/`. The cache key is a hash of the lines and the voice settings, so changing a line re-voices automatically; `build_story.mjs --revoice` forces it. Voice needs internet.
Default voice `en-US-AvaNeural`, rate `+8`; set `voice: { name, rate, pitch }` in `new Story` to change it.
**Wardrobe.** C5 `wardrobe_collision`: two cast members whose top colours are within 70 RGB of each other in the same story cannot be told apart; change one top, not the threshold. Each cast `name` must be unique, also across costumes.
**Time words.** C5 knows words such as night, morning, noon, sunset; it does not know clock times ("three o'clock"). For a clock time put a time word in the line too ("three in the morning, at night") or use `ir.not_literal`.
**Anchors.** `w:word` matches a whole spoken word, case-insensitive, punctuation ignored; "Pine Street" is two words (`w:Pine`). `w:word#2` is the second time it is spoken. Time `t:1.2` is seconds into the beat.
**Events.** `hide_behind { who, cover, from, via }`: cover ids are `<set piece id>_crates` and `<id>_bins` (see the set file); `from` and `via` are set-local x,z waypoints.

## 6. Pacing: one table (C1 reads `data/profiles.json` `plan_gate`)
Set `profile` in `new Story`. It picks the C1 gate: `comedy` for fast jokes, `warm` for calm daylight town stories (most "In this town" stories), `horror` for dread.
| | comedy | warm | horror |
|---|---|---|---|
| cuts per 10 s | 7 to 12 | 5 to 10 | 5 to 10 |
| mean shot, at most | 1.5 s | 1.95 s | 1.9 s |
| longest shot without `hold` | 2.6 s | 3.6 s | 3.4 s |
| `hold:true` shot, at most | 4 s | 5 s | 6 s |
| snap or punch-in shots, at least | floor(duration / 12) x 1 | floor(duration / 12) x 0.6 | floor(duration / 12) x 0.6 |
| flash / shake / speed-line effects, at least | 3 | 2 | 2 |
| shots with one person, at least | 55 % | 40 % | 50 % |
| failed tries (jobs `try`), at least | 3 | 2 | 3 |
Snap/punch is a **minimum**, not a limit. Spoken pace is about 150 to 170 words a minute with the default voice (the old "215" figure is for the reference videos): a 60 s story is 140 to 170 words, a 30 s story 70 to 90.
The hook is at most 20 words. C3 `read_time` warns when a caption is on screen too briefly; C1 `cut_rate` wants more cuts. When they collide, keep the shot long enough to read the words (the warning prints the seconds it wants) and add cuts elsewhere (inserts, reactions).
Two script-critic rules conflict with good craft; know the exceptions: C6 `hook_no_person` warns when the first three sentences have no person; a hook that is a rule about a place ("In this town, the clock is eight minutes fast") is fine if a person is named by sentence 3;
C6 `no_callback` wants repeated words, but a twist can plant one unexplained clue the viewer does not notice (a blue slipper); a warning is acceptable if the story card names the planted clue. C1 `static_subject` conflicts with deadpan acting: give a deadpan person a small action (blink, shift, glance) instead of stillness.

## Round-4 additions
- **Sofa seats.** A `sofa` piece with an `id` registers marks `<id>_L`, `<id>_R`, `<id>_M` (left, right, middle as the camera at +z sees them; L is the lower x). In `home_in` the sofa id is `sofa`: `place: { dad: 'sofa_L' }` plus `stance('dad','sit','start')`. The two cushions are different shades, so "the left cushion" shows. Benches use `bench_0`, `bench_1`... in piece order. Seated characters are exempt from the collider check.
- **Blackboard text.** The classroom board has id `board`: `st.world('c','classroom','interior_day',{ board:{ text:'PAGE 40' } })`. Short text only (about 8 letters fit a line).
- **More hand props.** `papers` (a flat stack of sheets, `size_m` is the long side, `color` tints the top sheet), `gift` (wrapped present with a bow, `color` = paper), `bag` (a satchel, `color` = body). All take `size_m` 0.3 to 0.5 in hand.
- **Wide shots are for the place, not for acting.** A person in a wide is about 10% of the frame height, and a crowd of extras is a smudge. Put the feeling or the act in a `medium`/`face` shot of the same beat and use the wide to say where we are, who is nearby, or how many.
- **A person with a rule to obey faces the thing, so the camera sees their back.** If the story needs both faces and the thing (a statue, a sofa cushion), place the camera side with `side:+1|-1` and angle the person about 45° off the thing; do not use `look()` for a far target (it turns the whole body).
- **A shot with `back:true` gets no automatic arc.**
- **Props live at world coordinates plus the world's origin offset.** Each `st.world(...)` gets its own origin (500 m apart). A prop placed by `[x,y,z]` in a second world needs the same offset; prefer parenting the prop to a character socket.
- **A person in `place` who is not in `foreground` or a shot subject is not drawn in that shot.** Name them in the shot.
- **Lamps and other timed effects:** the storyboard draws the first frame of each shot. A lamp that lights at 0.9 s is dark in the picture. Start the shot after the change, or add a second shot.
