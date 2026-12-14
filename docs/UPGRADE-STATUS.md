# Reference-driven upgrade: status (branch kiro/reference-driven-engine)

Plan: the 9-phase plan from the 7 videos in `reference-videos/`. What is done, what is measured, what is not.

| Phase | State | Where |
|---|---|---|
| 0 Reference bands, profiles | done | `data/reference-bands.json`, `tools/ref_bands.py` (build, measure, gate). Coarse scene 0.30 reproduces your cuts files; a fine 0.15 pass gives the real holds (2.9-6.0 s, not 12-15 s). reel_short has n=1 reference, so its pacing band borrows all 7. |
| 1 Critic redesign | done | `engine/critics/rules.mjs` (ERROR/WARN/INFO, pace bands, tags, one waiver, score), `references/critic-tiers.md`. Dead C3 teleport check fixed. |
| 2 Script and story engine | done | `critics/c13_script.mjs` (voice, hook time, structure order, cliffhanger, Part/end card), HUD `tag` and `endcard`. |
| 3 Cinematic grammar | done | shot library (`data/shot_library.json`), dutch roll (max 8 deg), whip blur, red wash, one-point framing, beat-timed push, `critics/c14_grammar.mjs`. Diegetic UI = existing badges. |
| 4 Set realism | partly | 8 Sculta props, `P.glb` set piece, wet ground + lamp light pools, layer tags + `critics/c15_set.mjs`, floor-share telemetry + `tools/set_review.mjs`. Not done: a per-set pass that fills every existing set with the 3 layers; the 25 % floor cap is measured, not enforced. |
| 5 Look, colour, effects | done | `src/post.js`: DOF, bloom, height-fog layer, light shafts, lift/gamma/gain grade, vignette, grain; presets teal_night, warm_amber, cold_horror, day_clean. `bible.look` turns it on. |
| 6 Characters, animation | minimal | Animal kit (hamster, dog, cat) as props. Idle sway and gestures already existed. Not done: foot IK, sit/stand snap, T-pose arms, FACE_CLIP. |
| 7 Captions, audio | done | captions held to the measured 61-78 % band, yellow/orange key words, -15 LUFS with true-peak limiter. |
| 8 Prove it | partly | 2 films (not 4), see below. |

## Films (720x1280, 30 fps, q=1, software GL, about 21 min per film on 8 CPU cores)
| film | genre / profile | length | look | final gates |
|---|---|---|---|---|
| `examples/v5-night-lamps-p1/output/night-lamps-p1.mp4` | horror, reel_short, series Part 1 | 36.4 s | teal_night, wet street, GLB props | C0-C3, C13-C15 pass; C5/C6 pass (-15.4 LUFS, TP -1.3, motion gate); band gate PASS |
| `examples/v5-red-car/output/red-car.mp4` | comedy, reel_short | 37.0 s | day_clean | same; -15.7 LUFS; band gate PASS |

Both were derived from existing stories (`derive.mjs` in each folder), not written new. Voice lines are the originals. A single independent reviewer per film (not the 10-viewer panel) said "post after fixes" for both.

## Known limits
- Textured outfit, face-pack and hair assets (`assets/chars`, from the v3.8 workspace) are not in the repo, so characters are built from colours, body type, hair style and wearables. Faces are the plain procedural ones.
- Renders are q=1 (no thin-lens DOF or motion blur; the post chain's screen-space DOF stands in). q>=8 or 1080x1920 takes hours on CPU.
- The four "bad Kiro films" (hamster, left-side) are not in the repo; `tests/phase1_negative.test.mjs` uses mutated fixtures instead.
