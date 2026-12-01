# Reference skill analysis (Roblox-style story shorts)

Written 2026-12-01 after reading the docs of all 9 packages. Read next to `README` of each folder.
Sources are paths under `/projects/sandbox/reference-skills/`. "Not read" items are listed at the bottom.

## 1. Inventory

| Folder | What it is | Stack | Worth taking |
|---|---|---|---|
| `roblox-shorts-v3.8/` | Most complete Roblox-look skill. Family comedy, town rule, scary, school, chant. | three.js + own render.mjs (Node), Fish/ElevenLabs/free voice | Characters, shot-plan schema, playbook, plan checks, face pack, SFX plan |
| `roblox-engine/extracted/roblox-remotion/` | "Roblox Shorts Director": one Python story file -> MP4. Has 5 reference MP4s in `references/` and 3 rendered outputs in `out/`. | Remotion + react-three-fiber, Kokoro TTS (local), Python | R6 character constructor (`src/characters/look.ts`), hair system, hard rule checks |
| `in-this-town/` | "In This Town" 2-min story, 12 beats, `story.json` + `shots.json` | three.js + HyperFrames | Data-driven shots keyed to spoken words, audit tool, `look.py` contact sheet |
| `blocky-3d-story-video/` | 9-stage pipeline with approval gates, QA score vs a target video, `lessons.md` self-improvement. Has a user SFX pack (`extra-sounds/`). | Remotion + three.js, Python | Gates, measured script style, script checker, QA scoring, lessons loop |
| `blocky-shorts/` | Look rules as numbers, premium lighting pass, pitfalls from 7 test rounds | Remotion + three.js | Measured style numbers, light/rim recipe, pitfalls list |
| `ls-studio-plugins/Vox-Style-Animation` | Paper-collage explainer | Remotion | Voice-first pipeline, word-timed headlines (not the look) |
| `ls-studio-plugins/2D-Vintage-Animation` | Flat 2D cartoon in 3D world | three.js | Per-frame pure functions, PLAN.md per shot, sheet check before render |
| `ls-studio-plugins/2D-Modern-Animation` | Stick figures; needs another plugin | n/a | Nothing for Roblox look |
| `ls-studio-plugins/Voxstyle documentary` | Dossier documentary pack with MASTER-PROMPT and 5 sub-skills | Remotion | Multi-skill split (style, pipeline, voice-sync, script, toolkit) |
| `blocky-3d-story-video/.../extra-sounds/` | 11 SFX wavs (rain, fire, thunder, crowd...) | wav | Reusable sound layers |

Each Roblox-relevant package solves a different half. v3.8 is the best base. Roblox-engine has the best character constructor code. blocky-3d has the best process. blocky-shorts has the best numbers for light.

## 2. Characters: what makes them look high quality

Best practices, in order of how much they matter:

1. **One fixed body spec.** v3.8 `Classic`: torso 2x2x1, arms and legs 1x2x1, head 1.24 wide x 1.2 tall, character 5.2 studs tall. blocky-shorts: unit U, head 0.50-0.55 of torso width, ~4.5 heads tall, rigid limbs, no elbows or knees. Everything is a multiple of one unit. Do not mix proportions.
2. **Face is a flat decal swapped on the word.** v3.8 uses a 49-face pack (`template/faces/`, eyes + mouth + overlay layers, blink variants in `catalog.json`). in-this-town has 23 faces, blocky-3d 17. All agree: no frozen expression, change face on the word that causes it, one face per line, almost never `neutral`. Lip-sync from a mouth track (`voice/mouth.json`) or a talk toggle per spoken word.
3. **Silhouette first.** Each main character gets one accessory set and one saturated colour nobody else wears (blocky-shorts, blocky-3d, v3.8 playbook all say this). Check the colour under the night light (warm light turns yellow to orange).
4. **Printed clothes with a hint of fabric, not flat boxes.** v3.8: shirt/pants as textures on the boxes (kinds: tee, hoodie, zip, denim, suit, vest, uniform, letter, stripes, plaid, argyle, fairisle, tracksuit, graphic...), fabric folds at 0.35 strength ("flat clothes, just a hint"), glossy toy-plastic material (physical material, roughness 0.42, clearcoat 0.35). roblox-engine has `clothing.ts` (527 lines) doing the same in React.
5. **Hair is sculpted meshes.** v3.8 has `hair/*.glb` (Roblox hair by asset id) plus `rbxhair.js`; roblox-engine `HairSystem.tsx` (842 lines) with 14 styles and colour + highlight pairs. blocky-shorts: chunky separate meshes that never read wider than the head.
6. **Skin: pale peach default, toy colours allowed.** v3.8 measured the "OG channel" peach `#f5d0a9` family. Toy colours (yellow, white, grey, green, blue) are fine for variety.
7. **Presets plus seed.** v3.8 `cast(preset, {name, seed})`: ~60 presets (family, school, town, Gen Z, animal onesies, costumes). A video seed restyles top, colours, hair, accessory so no two videos have the same people, but the same name = same person within a video. `someone(seed)` makes extras from one number.
8. **Roles with a reason.** v3.8 `roles.js`: each preset has `job`, `at` (where they belong), `acts`, and a story `hook` ("gorilla dad: never speaks, always wins"; "karen: wants to see the manager"). Every cast entry needs a `why`. Extras are drawn from the people who belong at the place (`crowdFor(place)`).
9. **Recurring cast = a series.** Silent giant dad with hand-held signs, mom with the slipper, baby sibling, bully with red cap, deadpan kid narrator. One trait and one prop each (engagement-loop.md).
10. **Acting.** Nobody stands still: `idle` breathing everywhere, pop (squash) on a cut to them, anticipation + overshoot on big moves, one gesture per line on the stressed word, hold it. Falls and flights are one continuous path across cuts. Power character barely moves, wrong character climbs a face ladder (`frown`, `teeth`, `shout`, `scream`, `sweat`, `cry`).
11. **Pose API to copy:** `pose({armL, armR, legL, legR, head, torso})` in degrees; arm = [swing, out]; handy poses are listed in v3.8 api.md (hands over mouth, arms up, point, shrug).
12. **Spacing.** Actors >= 4.5 studs apart (5+ when waving). Two people side by side need 4.4 between centres in 9:16 (visible width is only ~3.3 studs at 8 studs distance).

Character gaps in the references: none has a body-shape range beyond about 6 types (normal, chubby, muscle, skinny, old, baby), no real hands, no elbow/knee bend. Fine for this look.

## 3. Story and script logic

Two families exist. The new skill should support both, chosen up front.

| | Family comedy (v3.8 shape F) | World/town-rule story (v3.8 A-E, in-this-town, blocky-3d, roblox-engine) |
|---|---|---|
| Length | 35-57 s, 160-290 words | 35 s (roblox-engine) to 2 min (in-this-town, blocky-3d) |
| Pace | 270-320 wpm, sentences 3-10 words | 188-260 wpm |
| Opening | Title restated as premise in second 1: "My brother can't feel pain." | "In this town/world, [rule]." |
| Shape | premise -> 2-3 proofs -> 3-6 escalating encounters (+ narrator roast) -> twist -> optional "Comment X" | 12 parts, see below |
| Ending | twist, punchline last | callback joke of 4-14 words, never a moral |

**Town-rule 12 beats** (consistent across v3.8 town-story.md, in-this-town story.md, blocky-3d title-script-style.md):
rule -> how it works (2-4 funny examples) -> small vs big (size law) -> how the town copes -> "and me?" (narrator's pride/flaw) -> my person (3 specific facts, 2 return later) -> crisis (number shows normal help is not enough) -> the idea -> three tries (escalating numbers, each fails) -> the true line (narrator's hidden feeling) -> the giant (rule at full power solves the danger) -> the catch (funny excess) -> the answer (loved one uses the rule too) -> callback last line.

**Rule quality tests (v3.8):** visible thing appears; clear in 3 s; has sizes; size follows honesty; town hides from it; giant version is a rescue tool. Rules that "can't be shown" must be rewritten (shadows alive, turning to stone).

**Craft rules that repeat in 3+ packages:**
- Plant and pay off: every odd detail in the first third returns in the last third, or it is cut.
- The reframe design comes first (blocky-3d): the twist re-explains the premise, no new magic. Plant clues in the odd detail, narrator flaw, keepsake.
- The narrator's flaw is funny and is the exact tool the ending needs; the condition that makes it useful is a throwaway early ("when it's wet I stick harder").
- Strong characters fail first, visibly.
- Lists of three that escalate, one shot each, each tighter.
- Sound words as their own sentence ("Crack!" "Boom!"), one per big impact.
- Numbers as digits, round and big, one that comes back at the end.
- Kid-safe: nobody hurt on screen, no swearing, no brands, no named games or platforms in title/lines/signs (v3.8 script.md rule 1).
- Never: "little did I know", "suddenly", "that's when I learned", two sentences in a row starting with the same word.
- Sentence mix (blocky-3d measured): median 6 words, ~25% of sentences 4 words or fewer, ~9% start with "And", 0-9 quoted lines, one or two long sentences max.
- Tense: present for the world, past from the event, present again in the coda.
- Engagement loop (v3.8): premise in 2 s -> tie to viewer or "last time" -> claim then proof every second -> rival + rule of three -> deadpan line ("Ma'am, it's a house, not a chair.") -> family gag ends it -> twist -> one-word comment call that feeds part 2.
- Series: title card first 2-3 s ("PART 1"), end card last 1.5 s, `series` key keeps places.

**Tooling worth copying:** blocky-3d `script_check.py` (word count, sentence stats vs measured samples, fails on any 5-word run copied from samples via n-gram fingerprints, so copying is blocked without storing the sample text). v3.8 `taste.mjs`, `genre.mjs`, `plan-check.mjs`, `places-check.mjs` are the equivalents for plans.

## 4. Shots, camera, pace

Measured numbers by source (use as a profile switch):

| Profile | Cut every | Max shot | Push-in | Source |
|---|---|---|---|---|
| Family comedy (OG channel) | 0.8-1.0 s, ~25-34 shots per 30 s | 2.7 s | 4-6% typical, 1 in 10 punches 15%+, roll 2-9deg on 1/3 | v3.8 playbook, look.md |
| Viral town-rule | 1.0-1.7 s | 2.5 s | slow push on half the shots | v3.8 look.md table |
| Blocky world story | 1.25-1.5 s | 2.5 s | 8-11% of lens distance per second | blocky-shorts style.md |
| 2-min world story | 1.46 s mean (40 cuts/min) | 4.6 s warns | 15-25% | blocky-3d lessons |
| in-this-town | 1.5-2.5 s, 60-75 shots per 2 min | 4.6 s warns | `push` default | in-this-town shots.md |
| roblox-engine | 1.2-1.6 s avg, fails >3.5 s or <1.0 s | 3.5 s | small move on every shot | director SKILL.md |

**Shot grammar (v3.8):** `medium` default; `face` only for shock/fear/defeat; `low` for anger/power; `wide` for arriving, crowds (first shot in every new place is wide); `top`/`insert` for the thing alone; `ots` for every conversation; `two` for both side by side. One clause (~4 words) per shot; hold longer only on the payoff (1.2-2.7 s). Every shot has a verb you can see (walks, knocks, lifts, peeks, recoils); "stands and talks" is not a shot. Reaction shot 0.5-1 s after a line that hits someone. Punch word gets an insert that proves it (clock, sign, phone, note).

**Places:** new place every 2-4 lines in comedy, ~every 10 s in a 70 s story (v3.8), 5-8 s for OG long form. Each place is full (props the story names, a sign that names it, 2-6 frozen extras). Plan at least six locations for a 2-min story (blocky-3d lesson). Last line often returns to the first place. Foreground, middle, background in every shot (blocky-shorts).

**Long-form shape (v3.8 section 12):** cut rate never sags; endings slow on purpose (last 15-20 s fewer, longer shots, reveal held 5-10 s); hook 10 s, frame story, flashback, goal fails once, stakes, montage with counts (day 1, 10, 100), win with callback, new obstacle, return to present, cliffhanger.

**Frame rules (numbers):**
- Close-up: head fills ~half frame width (v3.8) or 25-45% (blocky-shorts); camera ~7.2 studs from face with 38-40 lens, aim slightly below the face; face centre at 4.45 studs x scale. Chin above 62% of frame height so captions never cover it (blocky-3d). Push on a close-up max 8%, check the LAST frame.
- Captions: lowercase, 1-2 words, ~66-71% of height, white with dark outline, key words yellow (v3.8 `keys`), counted numbers big at top. Faces out of the 60-72% band.
- Angles: vary distance, height, side every cut; never two wides in a row.
- Falls and flights: camera holds still and wide so the body crosses the frame.

**Light and look (blocky-shorts style.md, blocky-3d lessons):**
- Per shot: key sun 42-48deg from front-left, soft fill from the other side, **strong rim from behind** (intensity 4.5-5.5, ~32deg up) to separate characters. Bloom threshold ~0.7-0.8 so emissives glow. Contact shadows under feet. Mean L* 46-50, chroma 26-30. Never a grey world.
- Day needs blue sky with cumulus plus haze (fog ~0.004), or it reads flat. Night: flames small (size <= 3) or they blow out; tint characters with scene light.
- v3.8 also offers "natural" look (photo sky, muted, one lowercase caption word) for town/mystery, and "bright game look" for comedy.
- Moods as per-shot tone: `night`, `danger` (red), `memory` (black and white), `warm`, `cold`.

## 5. Audio, captions, QA, pipeline

- **Voice first, picture follows.** Every package locks voice, gets word timings (forced alignment or Whisper), and anchors each shot to a spoken word ("on": "yelling", or `at` phrase). Never re-time the voice.
- **Voice options seen:** Fish Audio "Roblox rant" kid voice (the viral one, needs credit or hand download with `voice.mjs import`), ElevenLabs, Kokoro local (`af_heart`, speed 1.18, closest measured match: ~200 Hz, 5.8 syll/s), Edge neural "Andrew" (free). Fish gives no word times so alignment comes from ElevenLabs forced alignment.
- **Mix:** music ~0.02-0.12 under voice, ducked more while talking, drop out before the reveal, SFX under voice, master -14 LUFS with -1 dBFS limiter.
- **SFX logic (v3.8 look.md):** sound comes from what is logged on screen, not placed by hand. New place = whoosh. Character pop-in = soft click. Big number = slam. Story moments from `does` verbs (boom/crash -> hit, appears -> pop). Two sounds closer than 0.18 s keep the stronger. Never typing clicks or cartoon foley, never louder than voice. Output `out/sfx-plan.json` for review. Recorded real sounds beat synth (blocky-3d lesson: 17 -> 120 sounds, rain/fire/crowd layers).
- **Plan checks before render (v3.8):** `render.mjs check` prints `PLAN:` lines for too few shots, idle shots, one place, all close-ups, no wide; the video is refused until fixed. The planned characters must really appear on screen. Same idea in roblox-engine (`SPACING`, `SHOTS`, `SCENES`) and in-this-town `audit.mjs` (faces out of frame, hidden behind a wall, under captions, people inside each other, camera inside a building).
- **Stills before video:** ~3 stills per line at small size, contact sheet, look at every frame. One render at a time. Resumable render in 10 s chunks.
- **Gates (blocky-3d, v3.8):** ideas -> script -> voice -> sample -> plan/cast sheets -> stills -> render. Stop at each. A "just make it" mode that stops only at the look.
- **QA scoring (blocky-3d `qa_score.py`):** measured score vs a target profile (colour, detail, camera motion, cut rate, arc) plus a visual review by a fresh reviewer. Scores vary ~4 points run to run, so compare item by item. A `lessons.md` file is read at the start of every video and updated after (max 5 per video, each naming file/field/number and evidence, moved to "Built in" when put into the engine).
- **Determinism:** every frame is a pure function of the frame number (blocky-shorts, 2D vintage). Allows partial renders, resume, stills of any frame.
- **Setup:** one-command setup that checks Node/Python/ffmpeg and downloads browser (v3.8 `setup.mjs`, plugins' `doctor.py`). Keep the user informed every 5 min on long renders.

## 6. Engine comparison (for the plan)

| Concern | v3.8 | roblox-engine | in-this-town | blocky-shorts / blocky-3d |
|---|---|---|---|---|
| Authoring file | `story.json` only (scene code generated) | one Python file | `story.json` + `shots.json` | `story.json` / plan_src.py |
| Who decides camera/staging | Engine (rules + playbook) | Author via helpers | Engine solver (fits subjects, avoids walls) | Author, with numeric checks |
| Verb-to-action | `does` text mapped to gestures/loops | Keyframes `kf()` | `do` enum (40) | clips |
| Places | procedural worlds, building rooms, 55 kits | 12 fixed town locations | 22 fixed places | 9 sets / custom |
| Renderer | own Node + headless browser | Remotion | HyperFrames | Remotion |

Direction: v3.8's "you write only story.json, the engine plans camera and acting" is the least error-prone for an LLM-driven skill. in-this-town's `at: <spoken phrase>` anchoring and the audit tool are worth adding. roblox-engine's typed character constructor is the cleanest spec for characters.

## 7. Licence and safety notes

- v3.8 face pack: "used with permission". Polyfork / Shuriken models: free in videos, never share the model files. Roblox hair `.glb` by asset id: do not redistribute.
- Remotion is not MIT: free for individuals and teams of 3 or fewer, otherwise a company licence.
- Never name a game, platform or brand in titles, lines, signs. Original stories only; do not reuse any example script (v3.8 `examples.md`, `town-story-examples.md`, blocky-3d samples).
- `roblox-engine/references/*.mp4` are other creators' videos (Bed Wars, Full Moon, Keep Walking, Shadow Tag, The Three Tokens): private analysis only.

## 8. Not read (be honest about coverage)

Skimmed or not opened: v3.8 `api.md` after line 168 (living world, chant sync, kits, moves), `examples.md`, `town-story-examples.md`, `DIRECTING.md` body; `lib/blocky/*.js` beyond headers of `classic.js`, `faces.js`, `cast.js`, `roles.js`; roblox-engine `R6Character.tsx`, `HairSystem.tsx`, `clothing.ts`, `schema.ts`, `make_short.py`, `scene.py`, `audio.py`; blocky-shorts `pitfalls.md`, `render.md`, `scripts.md`, engine source; blocky-3d `qa-and-learning.md`, `story-format.md`, `long-story-example.py`; in-this-town `checks.md`, `voice.md`, tools; 2D Modern, Voxstyle documentary MASTER-PROMPT and sub-skills; the 5 reference MP4s and 3 rendered MP4s (not watched, no frames extracted yet).

## 9. Next: videos and plan

Waiting for the user's reference videos. Frame-by-frame method (cheap): `ffmpeg` scene-detect for cut times, one frame per shot into a contact sheet, plus a full-res frame at the start/middle/end of 3-4 chosen shots; log per video: cut list, shot sizes, angle, face per line, caption style, place changes, SFX moments, camera motion. Already available to analyse now: `roblox-engine/extracted/roblox-remotion/references/*.mp4`.

Questions to settle before planning the new skill:
1. Target stack: reuse v3.8 engine (needs Node + browser), or rebuild on Remotion?
2. Which story families: comedy only, town-rule only, or both?
3. Voice route: Fish "Roblox rant", ElevenLabs, or Kokoro local?
4. Should the skill stay Roblox-authentic (classic avatars, face pack) or original blocky characters (safer licence)?
