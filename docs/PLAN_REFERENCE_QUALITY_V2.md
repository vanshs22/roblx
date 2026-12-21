# Plan v2: reference-level quality, with story direction and the "critical failure" milestone merged in

Supersedes the phase list in `docs/PLAN_REFERENCE_QUALITY.md` (keep that file for the measured comparison). Sources merged: the "REBUILD STORYTELLING, DIRECTION, ANIMATION AND ENVIRONMENT" milestone, `docs/SKILL_FIXES_NEEDED.md`, `docs/FINAL_VIDEO_FAILURE_AUDIT.md`, `docs/REFERENCE_COMPARISON.md`, and the cut-sheet comparison of reference `11015330` vs Rocket Day.

## 1. Where that milestone stands today (checked against the repo, not run)
| Milestone section | State | Evidence in repo | What is still open |
|---|---|---|---|
| 2 Failure audit | DONE for the trophy video | `docs/FINAL_VIDEO_FAILURE_AUDIT.md` (42 table lines, root causes, tests) | not repeated for Rocket Day against the other 10 references |
| 3 Story + screenplay system | PARTIAL | `rbx_story.py`, `rbx_screenplay.py` (validator rejects dialogue without staging) | one premise template (`object_recovery`); no narrator/second-person mode; no stake-escalation ladder |
| 4 Storyboard + animatic gate | DONE | `rbx_storyboard.py`, `produce2.py --stage storyboard/animatic`; render refuses without approval | gates do not measure cut rate or shot-scale mix |
| 5 Animation + acting | PARTIAL | `rbx_perform.py`, `rbx_bake.py`, foot-plant test (walk 0.19, jog 0.04, sprint 0.38 slide) | stiff block limbs, flat faces, no fight/guard poses, no anticipation/follow-through on impacts |
| 6 Cinematography | PARTIAL | `rbx_cine.py` plan/validate, clearance + occlusion checks | no dutch/low/high grammar, no punch-in/whip, about 33 shots/min vs refs 42-131 |
| 7 Environments | PARTIAL | 40 kits, `event_field` upgraded | sparse dressing, blob trees, flat daylight |
| 8 Continuity | DONE (basic) | `rbx_continuity.py`, persistent world, props attached | no 180-degree axis check for fast cuts |
| 9 Skills | DONE | 43 skills in `skills/blender/INDEX.json` incl. all 15 named in the milestone | skills do not yet encode the direction rules in section 2 below |
| 10 Audio + subtitles | PARTIAL | `rbx_audio2.py`, `rbx_subs.py`, sync/ASR gates | flat TTS, -16 LUFS (refs -14), no human listening sign-off |
| 11 Full-video gate | PARTIAL | `rbx_video_qa.py` | no look/cut-rate/face-scale gates; visual review is manual |
| 12 Benchmark story | DONE once (Rocket Day) | `docs/deliverables/rocket_day_final.mp4` | only one story; only one premise |
| 13 Reference comparison | DONE | `docs/REFERENCE_COMPARISON.md` | needs numbers from the new metrics harness |
| 15 Source ZIP | DONE | `dist/roblox-story-studio-pipeline-src.zip` | rebuild after each phase |

Conclusion: the process scaffolding the milestone asks for exists. What is missing is the content quality it was meant to produce, and the milestone's best idea, direction that says what each frame shows and when, is only half encoded.

## 2. Story direction spec: what to show, and when
The reference films are not "dialogue plus shots". Each second has a job. Encode this as data (a **direction timeline**) that `rbx_screenplay.py` emits and `rbx_cine.py` must satisfy; the storyboard gate fails any film that violates it.

### 2.1 Time budget for a 45-60 s film (template, tuned from the refs)
| Time | Beat | Must show | Shot grammar |
|---|---|---|---|
| 0.0-2.5 s | Hook | the stake and the object, before any setup (narrator line or action already in motion) | ECU on object or face, then a punch-in; no establishing wide first |
| 2.5-8 s | Who + where | hero, rival, place, in one glance | one wide (at most), then MCU on each character with their want visible in body language |
| 8-20 s | Want vs obstacle | the object, who holds it, who wants it | shot/reverse-shot, insert on hands/object, reaction shots; a cut every 0.6-1.2 s |
| 20-35 s | Escalation (2 steps) | each step is bigger: demand, then grab/chase | low-angle on aggressor, high-angle on victim, tracking/whip during chase, dutch tilt on tension |
| 35-48 s | Climax | the physical confrontation with cause and effect | anticipation shot, impact punch-in with FX, reaction, consequence; 0.5-0.9 s shots |
| 48-58 s | Resolution | the object's final state, the emotion, a last image | slower shots (1.2-2 s), wide + MCU payoff, then hold |

### 2.2 Visual-proof rule (every line and every beat)
- Every dialogue line needs an action beat in the same or adjacent shot: the line "Give me the trophy" requires, in order, (1) insert of the trophy, (2) speaker demanding (hand out, lean in), (3) holder protecting (turn away, clutch), (4) both reactions, (5) the consequence. The validator already rejects lines with no staging; extend it to require the **object shown within 1 s** of any line that names it.
- Every emotion needs a face shot and a body cue (fear: shrink, step back, wide eyes; anger: lean forward, V-brows, clenched fist). No emotion carried by captions alone.
- Every action has three parts with set timing: **anticipation (0.2-0.4 s) -> action/impact (0.1-0.2 s) -> reaction/follow-through (0.4-0.8 s)**; FX and SFX fire on the impact frame; the camera punches in for 3 frames on impact.
- A cut must have a reason: new information, a reaction, a change of scale, or a motivated move. Two consecutive shots of the same character at the same scale and angle are rejected.

### 2.3 Shot card (schema each shot must fill; extends the current shot dict in `rbx_cine.plan`)
`id, t0, t1, beat, intensity(1-5), purpose(info|reaction|action|reveal|transition), type, scale(ecu|cu|mcu|med|wide), angle(low|eye|high), roll(deg), subject, focus_target, camera_move(static|push|pull|track|whip|punch_in), actors[{who,pose,expression+intensity,gaze,action,phase(anticipation|impact|follow)}], props[{id,holder,state}], fx[{kind,frame}], sfx[{kind,frame}], caption{words,t}, transition(cut|whip|match|dissolve), continuity{screen_dir, light_dir, prop_state}`. Validators read these fields instead of re-deriving intent.

### 2.4 Pacing rules by intensity
Shot length = f(intensity): 1 -> 1.5-2.2 s, 2 -> 1.0-1.6 s, 3 -> 0.8-1.2 s, 4 -> 0.6-0.9 s, 5 -> 0.4-0.7 s. Close-up share >= 55% overall, >= 70% in beats 4-5. Wides only at location changes and the final payoff. At most one held shot > 2 s except the ending.

### 2.5 Story generation changes
Premise templates (competition, rescue, betrayal, underdog/power-up, transformation, mystery) each with a fixed escalation ladder (stakes rise every <= 15 s). Narrator mode (second person, 2.6-3.4 words/s, ASR-measured from the refs first). Hook line within 2.5 s. Per-beat `intensity` and `purpose` tags produced by the screenplay step, not guessed later by the camera planner.

## 3. Fixes needed (merged and ordered by impact per effort)
| # | Fix | Module(s) | Gate | Cost |
|---|---|---|---|---|
| 1 | Metrics harness: cuts/min, median shot, shot scale, roll/pitch, luminance/dark/saturation, FX fraction, LUFS vs hand-labelled refs (`docs/ref_targets.json`) | `tools/ref_metrics.py` (extends `tools/look_compare.py`, `rbx_video_qa.py`) | targets in section 4 | CPU, free; about 1 h hand labels |
| 2 | Direction timeline + shot card + visual-proof rule + pacing rules | `rbx_screenplay.py`, `rbx_story.py`, `rbx_cine.py`, `rbx_storyboard.py` | storyboard gate fails on rule breaks | CPU, free |
| 3 | Camera grammar: ecu, insert, dutch, low/high, whip, punch-in; face-framed shot for every line (face >= 35% frame height); validators B1-B10 from `SKILL_FIXES_NEEDED.md`; 180-degree axis check | `rbx_cine.py` | cut rate, scale mix, roll/pitch fractions, blocked-lens = 0 | CPU, free |
| 4 | Lighting + grade in a real render (code exists in `rbx_look.py`, wired in `render_film.py`, untested in Blender) | `render_film.py`, `rbx_look.py` | luminance 0.28-0.40, dark 15-28%, sat 0.40-0.55, face luminance >= 0.35 | 1 keyframe per shot, CPU 8 spp |
| 5 | Expressive faces + fight/guard/anticipation poses; fix hair artefacts A25 | `rbx_char.py` EXPR, `rbx_perform.py`, `rbx_bake.py`, `rbx_hair.py` | >= 4 distinct expressions/min, every CU non-neutral, sprint slide < 0.15 | CPU stills |
| 6 | FX: impact flash, shockwave, aura, sparks, speed lines, dust | new `rbx_fx.py` | FX frames >= 15%, >= 1 per action beat | CPU clay + stills |
| 7 | Sound: -14 LUFS, whoosh/hit/riser on cut/impact frames, music duck, better narrator pace/pitch, accent-colour captions, human listening step | `rbx_audio2.py`, `rbx_subs.py` | LUFS +-1, SFX on >= 80% of impacts | CPU |
| 8 | Sets: 5 kits (arena, night street/court, school hall, library, shop) with density rule; instanced crowds; real tree/grass meshes | `rbx_world.py`, `rbx_sitebuild.py`, CC0 packs | dressed-pixel fraction in wides | needs external CC0 assets |
| 9 | More premises/cast so it generalises: 5 templates, 3 unseen stories rendered as keyframes | `rbx_story.py` | unseen stories pass the same gates | CPU |
| 10 | Format 720x1280 @ 30 fps, only after the above pass | `produce2.py --res/--fps` | 10 s GPU slice first | about 6.3 h GPU per film minute at Cycles 5.7 s/frame (about $0.45); try EEVEE |

## 4. Acceptance targets (from the references; tune once hand labels exist)
cuts/min >= 45; median shot <= 1.1 s; CU/MCU/ECU share >= 55%; |roll| >= 8 deg in >= 25% of shots; |pitch| >= 15 deg in >= 30%; mean luminance 0.28-0.40; dark pixels 15-28%; saturation 0.40-0.55; FX frames >= 15%; -14 +-1 LUFS; every named object visible within 1 s of its line; every action has anticipation/impact/follow-through frames; storyboard AND animatic approved before any final render. A human contact-sheet review remains a mandatory gate: metrics can be gamed by fast cuts on weak frames.

## 5. Order of work (cheapest first; GPU only at the end)
1. Metrics harness + hand labels. 2. Direction timeline, shot card, camera grammar (plan-only gates, then clay Workbench 270x480 on CPU, then a 1 fps sheet next to the ref sheet). 3. Look in a real keyframe render. 4. Faces/poses, then FX. 5. Sound. 6. Sets (needs assets). 7. Second and third story to prove generalisation. 8. One 10 s GPU slice, then the full film in resumable chunks of <= 30 min; always delete the rented instance.

Risks and unchecked items: metrics can be gamed (keep the human gate); fast cuts break screen direction (axis check); dark grade + x264 can band (crf <= 16, face-luminance gate); EEVEE on the rented GPU is untested; ref targets rest on hand labels from a narrow 14-video sample; asset licences need a per-kit check; not verified whether `engine/src` three.js has reusable pieces.
