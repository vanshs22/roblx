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
Posture, walking, hiding and speaking are checked by C0; read `story-director.md` for its rules (it lists what is NOT implemented).

Shots: `S(subjects, size, at, purpose, opts)` or the named presets in `shot.*` (establish, master, medium, closeup, punch, reaction, hero, small, ots, profile, insert, track, reveal).
subjects are character ids and landmark ids (`clocktower`, `school`, `lamp0`, `hoop_w`, any `id:` you gave a piece, any door id). Options: `crop`, `hold`, `cover`, `insert`, `profile`,
`back`, `crowd`, `foreground:[ids]`, `shows:['F1']`, `newPlace`, `lens`, `angle:'low'|'high'`, `move:{kind:'push'|'pull'|'snap'|'slide'|'arc'|'rise', amount, dur}` or `move:false`.
Every shot has a `purpose` that says why it exists. Shots are at least 0.45 s apart; a beat needs at least one.

## 3. Facts and props (only when the story states a number)
`bible.facts`: `{ id:'F1', claim, check:'height'|'taller'|'lamp_state'|..., args, show:{subjects, min_frames} }`; C2 measures the claim in the compiled timeline and demands a shot that shows it.
Skip facts for stories that state no measurable number. Props (`bible.props`) are carried on a character socket: `{ lantern: { size_m: 0.45, start: { char:'x', socket:'handR' } } }`. Built-in props: crown, lantern, hat, loaf.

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
