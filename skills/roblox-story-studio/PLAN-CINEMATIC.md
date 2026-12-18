# Plan: cinematic story videos (draft for approval)

Status: FINAL (after reference study, `references/cinematic-refs.md`). Build order is section 5; Phase 0 is done. Decisions made: compositor = A (Remotion, section 4), extend the existing files (not six new ones). `lemo-opuscar` found at lemomo-ai/lemo-opuscar. Waiting only on the reference videos; then this becomes the final plan and the build starts at Phase 1.
The external skills below were cloned into a scratch folder and read as untrusted text. No script from them was run.
Rules are paraphrased, not copied, in keeping with the skill's copy guard.

## 0. What the three reference videos changed (see `references/cinematic-refs.md`)

The refs are a night mystery (7.2 cuts per 10 s), a calm ocean story (5.8) and a face-driven dialogue sketch (5.6, 40 percent of shots
under 1 s). They disagree on purpose, so the plan's numeric rules become **per-profile defaults reported as warnings**:
- New profiles in `data/profiles.json`: `mystery_night`, `epic_calm`, `dialogue`. Each sets cuts per 10 s, shot-size budget, caption preset, length limit (up to about 180 s) and `ending: accelerate | hold`.
- Removed as a hard rule: "face close-ups at most 12 percent" (the dialogue ref is mostly faces) and "shots never get longer toward the climax" (two of three refs hold the ending). Both are profile hints.
- Added: place, detail, person rhythm; life-per-frame count; face-expression track plus reaction shots for dialogue; scale-reference shots flagged `scale: true`; weather and sky shifts inside one story; three caption presets.
- Still hard (they are physical errors, not taste): feet through floor, hands not touching held things, seat height, named object not shown, scale errors, view blocked.

## 1. What already exists (so we extend it, not rebuild it)

The pasted "plan-first" system and the repo's blockcine engine describe almost the same pipeline under different names.

| Pasted plan | Already in the repo | Status |
|---|---|---|
| story.json (true fact, invented frame, beats, nouns) | `bible.json` (facts ledger `F#`, cast `height_m`, landmarks) and `beats.json` (jobs: hook, rule, cost, want, crisis, tries, turn, payoff, button); `tools/script_check.py` | exists. Only gap: a `nouns` list that must be framed within 3 frames of its word (C2 checks `shows` per fact, not per spoken noun) |
| world.json (real scale, seats, landmark, hero prop, 10+ living things) | `bible.json` landmarks with `height_m`; `engine/sets`; `engine/src/props.js`, `envkit.js` | partial. No seat-height check, no "10 alive things" check, no `why` per object |
| scenes.json (time of day, 3 layers, key light, palette of 5 hues) | `MOODS` in `engine/src/world.js`; tone targets in playbook section 7 | partial. No 3-layer (foreground, action, landmark) rule, no palette-meaning rule |
| acting.json (blocking, faces, gaze, contacts, pace) | `scene.json` blocking and actions; C0 state critic (posture, hide, teleport, through_geometry); emote library; `face.js` | partial. Missing: foot-slide check (2 cm per frame), pace from distance, gaze track, hand-contact timing, anticipation and settle, R6 limb-bend push |
| shots.json (intent, size, angle, move, land on word) | `scene.json` shots with `purpose`; `camera.js` solver; `compile_camera.js`; playbook section 3 "camera grammar by story function" | partial. The pasted intent table is nearly the playbook table. Missing: intent-to-camera defaults in code, 180-degree rule, screen direction, angle motive, rhythm-toward-climax |
| cards.json, captions | caption rules in playbook section 5; `hud.js`, `fxrender.js` | partial. No card system with enter-from-depth and exit-past-lens, no counters |
| plan lint (section 8 tables) | C0 state, C1 plan (cuts, effects, solo share), C2 logic (facts), C3 storyboard (solver, framing), C4 `review.mjs`, C7 `video_qa.mjs`; thresholds in `data/profiles.json` `plan_gate` | about 60 percent exists. See gap list in section 3 |
| STOP before render | playbook stage 6: "say start before any render" | exists |
| Reference-video measurement | `tools/analyze_video.py`, `watch_sheet.py`, `motion_audit.py`, `video_audit.py`; `references/reference-videos.md` (6 videos) | exists |

Decision for the user: keep the current files (`bible`, `beats`, `scene`) and add the missing fields to them. Splitting into six new
files would duplicate a working schema and break the four example stories. This plan assumes "extend".

## 2. The external skills (opened and read)

All of these cloned fine except one. Licences are MIT or similar on the ones checked; verify each LICENSE file before adopting any text.

| Repo | What it is, in practice | Adopt | Plug into | Skip |
|---|---|---|---|---|
| AustinZ21/cinematic-skills, `shot-director` | Shot planning: six layers per shot (subject and action, size, angle and height, lens and focus, move, pace and limits), 22 named camera moves, cheat sheets by feeling and by scene task, a failure checklist, and "time and space" rules (screen direction, converging timelines, rhythm, a scale reference in every wide shot). It targets generative video prompts as well as HyperFrames and Remotion plans | The six-layer shot row; "one main move per shot, a static shot makes the next move hit harder"; the failure list (too many moves, subject and camera fighting, handheld as random shake, moves with no start and end); scale reference in wide shots | `scene.json` shot schema, C3 storyboard, a new C8 "shot director" lint, the stop-and-read shot list | Prompt templates for Sora, Veo and Kling (we do not use generators); depth-renderer and still-to-film (we have a real 3D scene) |
| nateherkai/herk-edit-kit | `MOTION_PHILOSOPHY.md` (11 laws plus GSAP easing and timing guide plus a pre-flight list), STORYTELLING-WORKBOOK, EDITING-PLAYBOOK, SHORT-FORM, style library of DESIGN.md files | The 11 laws as a card and motion-graphics checklist (one idea per beat, camera never sleeps, motion blur on transitions, symbolic palette, hold the hero shot, timelines must fill their slots); the short-form doc; the storytelling workbook for hook and beat questions | Section 6 of this plan (cards and motion graphics), playbook section 2, a new "preflight" list | The black-and-chrome fintech look itself (it is one reference spot, not a law for story shorts); its brand-specific style folders |
| bangtutorial/bang-motion (Indonesian) | "Not a slideshow" laws, transition and emphasis lists, explainer structure, HTML + CSS + GSAP + Three.js, render to mp4 | The anti-slideshow checks and the transition and emphasis catalogues, after translating them; explainer structure for "card" scenes | Cards and transitions (phase 5), C1 transition-variety rule | Its After Effects bridge route |
| mromidev/claude-animated-shorts (`cartoon-3d-short`) | The whole Shorts pipeline in three.js inside Remotion: idea, script, voice, word timing, sound, loudness. It is a worked example of three.js in Remotion | Its pipeline order and its word-timing, SFX and loudness handling as a cross-check on ours; proof that three.js inside Remotion works | Compositor decision in section 4 | Its style, characters and the private channel material it studies. We never copy that |
| iart-ai/motion-skills | 56 motion skills in 19 packs, a showcase page, tools. No SKILL.md files at the repo root, so each pack has to be opened separately | Kinetic type, data animation and lower-third packs, only if cards need them | Phase 5 | Whole-repo install. Open one pack at a time |
| Beerwerd/ricks-clips-checker | Measures a video against ten reference Shorts: shot length, dissolves, camera motion, light, colour, detail, held frames, loudness, narration pace, plus 183 style patterns by measure or by looking | The method: one reference set, the same measurements, a plain-words diff. We already have `analyze_video.py`; this adds the "compare to references" report and the idea of checking patterns by stills | A new C9 "compare to the reference videos you supply" using your references instead of its ten | Its reference set and its style patterns (they describe another channel) |
| remotion-dev/skills | Official Remotion rules: captions, multimedia, render, studio, and so on | Only if the compositor choice is Remotion | Section 4 option A | Everything otherwise |
| CloudAI-X/threejs-skills | 13 three.js skills (lighting, materials, post-processing, animation, performance, R3F) | Already indexed in `references/upstream-index.md`. Load per task: lighting for key and rim, animation for limb bend and settle, performance for slow renders | Look and acting phases | Duplicate indexing |
| vercel-labs/skills (`find-skills`) | Installs other skills. The `find-skills` skill is already in this session | Nothing to build. Use it only to discover more skills later | none | |
| heygen-com/hyperframes | NOT in your list but it is the repo behind "hyperframes". It renders HTML to video by seeking a paused GSAP timeline frame by frame, with a registry of effects and a Remotion-to-HyperFrames converter that also covers Three.js and canvas. Contract: every timed element has a start and duration; one paused timeline per composition; no `Date.now`, unseeded random or timers; length comes from the root duration. Its CLI sends a usage note to HeyGen unless the person says no, so ask the user before ever running it | The determinism contract (it matches our own rule that a frame is a pure function of its frame number); the registry of cards and transitions as a menu of ideas | Section 4 option B | Running its CLI without consent |
| lemomo-ai/lemo-opuscar (found; MIT) | 99 code-made film styles, each a `STYLE.md` prompt plus a demo. `DIRECTOR.md` is a director method (judge in this order: sound, rhythm, camera, directing). `TECHNIQUE.md` describes one timeline as the single source of truth feeding picture, voice, music, foley and subtitles, with loudness at -14 LUFS. Closest looks to ours: `brick-toy`, `hd-2d`, `lowpoly-island`, `white-model`, `kino-montage`, `microgame` | Look reference only: how a style prompt is written (essence, what it is not, palette, camera, sound); the director order of judgement; one-timeline principle. We keep our own Roblox look | Phase 0 look notes, Phase 5 (title cards and transitions as style menu) | Its demos' scripts and any brand names; its Python and voice toolchain; the 99 styles themselves |
| Stupi9/snx-style-skills | Not in your list but found while looking and directly on topic. Three skills for Roblox-look "In this town" shorts: `snx-style`, `snx-style-camera-movement` (cuts on the word, dolly-ins, crash pushes, whips, automatic camera check) and `snx-style-3d-bugs-check` (arms in walls, kids in trees, people walking through cars, cameras behind fences, wrong clocks). Measures 20 viral shorts, but renders in Blender | The 3D-bug checklist as extra C0 and C3 rules (our engine already has through-geometry and view-blocked); the camera-move vocabulary and its self-check | C0, C3 | Blender rendering and its reference numbers (our six references are measured separately) |

Treat all of the above as inspiration. Nothing is installed into the skill until a phase below says so and the user agrees.

## 3. Gap list (the real work)

Plan-side checks to add or tighten, each with a fixture that must fail:

1. NOUNS: a noun in `nouns` is framed within 3 frames of its spoken word. Fixture: noun spoken, shot elsewhere.
2. SCALE: object more than 10 percent off its real size without a `why`. Fixture: a 3 m chair.
3. SEAT: seat height outside 0.40 to 0.50 m. Fixture: sit on a 0.2 m rock.
4. LAYERS: every wide shot has a foreground, an action and a landmark layer. Fixture: a wide shot of a bare floor.
5. LIFE: fewer than 10 moving or alive things in a scene. Fixture: an empty plaza.
6. PALETTE: more than 5 hues, or a hue with no stated meaning.
7. AXIS and SCREENDIR: camera crosses the line between two speakers, or a walker flips screen direction across a cut.
8. MOTIVE: a low or high angle, a push, or an orbit with no matching `why`.
9. RHYTHM: shots get longer toward the turn. Fixture: shot lengths 1, 1.5, 2, 3 into the payoff.
10. SHOT-SIZE BUDGET: face close-ups above 12 percent of runtime, or wide, place and prop shots under 40 percent.
11. FOOT-SLIDE: planted foot moves more than 2 cm per frame. Needs telemetry already written by the renderer.
12. GAIT PACE: walking pace implied by blocking is outside 0.8 to 2.2 of the rig's gait. Fixture: a 20 m walk in 1 s.
13. CONTACT TIMING: hand reaches a held object over about 0.2 s. Existing IK handles reach; the check is new.
14. CARD rules: 1 to 3 s, at most 5 title words and 3 text lines, never across a cut, never overlapping.
15. TRANSITION variety: at least two kinds in a video and one with depth.

Everything else in the pasted check tables already exists as C0 to C4 or C7.

## 4. The decision that is yours

Today the engine draws every frame itself: three.js in headless Chrome, then `render_film.mjs`, then ffmpeg. The skill has a hard rule
"the engine makes every picture". Adding Remotion or HyperFrames means changing that rule. Two honest options:

A. Three.js frames into Remotion. Remotion owns the timeline, captions, cards and transitions as React; three.js draws the 3D layer
   (via `@remotion/three` or an image sequence). Pros: official skills exist, strong caption tooling, `cartoon-3d-short` proves it.
   Cons: licence (free only for individuals and teams up to 3, per our upstream notes), and video rendering failed in this container
   (glibc), so final renders would have to run on your machine or Colab.

B. Keep our renderer for the 3D layer and add a HyperFrames-style overlay layer: HTML + GSAP cards, captions and transitions rendered
   as a transparent layer by seeking a paused timeline, then composited in ffmpeg. Pros: free, deterministic, runs headless Chrome like
   we already do, no licence limit, works in this container. Cons: we write the overlay code; HyperFrames' own CLI sends usage notes.

Constraint for both: GSAP must be paused and seeked by frame divided by fps. Never wall-clock time. Without that the "frame is a pure
function of its frame number" rule breaks and the existing audits become meaningless.

My recommendation: B, because it keeps determinism, works here and avoids the licence. Pick A if you want Remotion's caption and
studio tooling more than the free licence.

Whichever you pick, we must rewrite SKILL.md hard rule 1 and add a lesson to the lessons file at the same time.

## 5. Phases (build order; each new check ships with a failing fixture; run `node engine/tests/run.mjs` after each)

Phase 0 DONE: reference notes, profiles chosen.

Phase 1 (build now): (a) `profiles.json`: add `mystery_night`, `epic_calm`, `dialogue`, and make C1 read length, shot-size budget and ending hint from the profile. (b) New critic `engine/critics/c8_direct.mjs` with checks MOTIVE, AXIS, SCREENDIR, SIZE-BUDGET (per profile), RHYTHM (hint), LAYERS, LIFE, DETAIL-INSERT (place, detail, person), wired into `build_story.mjs` after C3. (c) shot fields `intent`, `angle`, `lens`, `land`, `why`, `scale` accepted and defaulted so old stories still load. Fixture per check.

Phase 2: world and acting checks from the gap list (SCALE, SEAT, PALETTE, FOOT-SLIDE, GAIT PACE, CONTACT TIMING) using `tl` and telemetry, each with a failing fixture.

Phase 3: NOUNS binding (a named object is framed within 3 frames of its word), plus the `nouns` field in `bible.json`.

Phase 4 (compositor A, Remotion): a `remotion/` workspace with one composition that shows our three.js frames as an image sequence, plus one card and one transition. Proof here: `remotion still` with `--gl=swangle` renders the same frame twice with the same hash. Video render runs on the user's machine or Colab; the plan ships a `render.sh` for it and says so.

Phase 5: cards, transitions, caption presets (`punch`, `soft`, `sketch`) in the Remotion layer, driven by word timings.

Phase 6: C9, compare a render with the user's reference videos using `analyze_video.py` stats (cuts, mean shot by third, caption density) and report differences in plain words.

Phase 7: proof story, 30 to 60 s, original, in one profile. Hand edits become fixes to the skill. Independent critic round.

### Build status (verified by re-running tests)
- Phase 0 done. Phase 1 done: profiles `mystery_night`/`epic_calm`/`dialogue`, `engine/critics/c8_direct.mjs`, shot fields angle/lens/land/why/scale.
- Phase 2 and 3 done: `c9_world.mjs` (SCALE, SEAT, PALETTE, NOUNS) and `c10_motion.mjs` (FOOT_SLIDE, GAIT_PACE, CONTACT). Real finding: C10 reports 41 foot-slide warnings on taller-v3 (rig has no foot IK).
- Phase 4 and 5 done in `remotion/`: Film composition, caption presets, cards, transitions, `lintCards`; stills deterministic. Never run: `render.sh` (full video, needs the user's machine or Colab), `dissolve4`/`flash` stills, calendar and document cards.
- Phase 6 done: `tools/compare_refs.py` plus test.
- Open: foot IK in the rig (changes the look of every old story: needs a decision), wiring engine frames into `Film` as the image sequence, Phase 7 proof story.

## 5b. Phase 8: continuity and "nothing looks wrong" (added after the first contact sheet)

The user's list: angle changes must not change the shape, size, position, number or colour of any object or person, and every scene
and frame must relate to the story. Each word maps to a mechanism in this engine and to a check.

| Failure class | Mechanism found | Check (new) |
|---|---|---|
| Number: someone in frame vanishes on another angle | the engine hides every character not in a shot's `subjects`; `cover:true` may hide set pieces | PRESENCE: a hidden character or set piece whose solved camera projection falls inside the frame is flagged |
| Position: props jump | the lantern jumps about 2.3 m from Tess's hand to the counter | PROP_TELEPORT: a prop moving more than a few cm in a frame while not in a hand; PROP_STATE: owner or `lit` change with no action behind it |
| Colour: a person changes colour or goes dark | Tess's skin and face go brown and unreadable in the night room; hook shot blown out | FACE_LIGHT (luma floor on the head from the C4 object-ID pass), LIGHT_JUMP (L* change between consecutive shots in one world with no lamp event), CLIP (share of blown whites); lamp-aware exposure band |
| Shape: expression adds an object | `proud` mapped to `cool`, which draws sunglasses (fixed: `proud` is `smile`) | ACCESSORY test: no `FACE_OF` target carries glasses or hats; accessories come only from bible `wear` |
| Size: a shot is not the size written | compile.js silently turns a `face`/`medium` shot without `crop` into `full`; solver targets and the FACE_READ critic disagree | SIZE_DOWNGRADE finding; FACE_READ reads `SIZE_TARGET` and covers full shots |
| Relevance: the picture does not belong to the story | street backdrop shows palazzo facades behind a blocky town | rubric item; pick a plain or blocky backdrop |

New instruments: a per-shot ledger in `storyboard.md` (every character position and visibility, every prop owner/position/`lit`, every face, lamp level), a 3-frames-per-shot sheet and a cut-pair sheet (last frame of shot A beside first frame of shot B), because continuity breaks live at cuts.
Order: A (timeline checks and ledger, `engine/critics/c11_continuity.mjs`) and B (`review.mjs` checks and sheets) in parallel; then C (fix the story until both are clean); then a no-render rebuild of all 7 examples; then a fresh pixel-only reviewer and a full-size look at every MAJOR. The rubric goes into `producer-playbook.md` stage 6. "Approved" means rubric clean, or the remaining warnings are listed.

## 6. Risks

- Render budget: this container cannot render video through Remotion. Final renders may have to run on your machine.
- Reference videos are study material. We copy measurements and method only, never a script, joke, name or shot. The copy guard
  (`data/ref_ngrams.json`) must be rebuilt with the new references.
- Reviewer noise is about 4 points on a 10-point scale, so a single critic score is not proof.
- Audio cannot be heard here; report loudness numbers only.
- Scope: this is eight phases. I would not start Phase 4 before Phase 1 to 3 give a better storyboard, because most of the earlier
  "dull" results came from the plan, not the compositor.

## 7. Decisions and what is left

1. Compositor: A, Remotion. Consequence: final video renders run on the user's machine or Colab (Remotion video render failed in this container); stills and checks run here. Remotion licence applies (free for individuals and teams up to 3). Phase 4 must prove a stills-only path works here.
2. Files: extend `bible.json`, `beats.json`, `scene.json`. No new six-file set.
3. `lemo-opuscar`: found, section 2.
4. Open: the reference videos. When they arrive: Phase 0 notes, then the final plan, then build.
