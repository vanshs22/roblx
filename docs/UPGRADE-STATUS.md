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
| 6 Characters, animation | partly | Animal kit (hamster, dog, cat) as props. Idle sway and gestures already existed. v10: hard-bevel box limbs and hands (palm, knuckles, thumb, cuffs, belt, soles), one frozen palette per character, 16 new faces, blob shadows. Not done: foot IK, sit/stand snap, T-pose arms, FACE_CLIP. |
| 7 Captions, audio | done | captions held to the measured 61-78 % band, yellow/orange key words, -15 LUFS with true-peak limiter. |
| 8 Prove it | partly | 2 films (not 4), see below. |

## Films (720x1280, 30 fps, q=1, software GL, about 21 min per film on 8 CPU cores)
| film | genre / profile | length | look | final gates |
|---|---|---|---|---|
| `examples/v5-night-lamps-p1/output/night-lamps-p1.mp4` | horror, reel_short, series Part 1 | 36.4 s | teal_night, wet street, GLB props | C0-C3, C13-C15 pass; C5/C6 pass (-15.4 LUFS, TP -1.3, motion gate); band gate PASS |
| `examples/v5-red-car/output/red-car.mp4` | comedy, reel_short | 37.0 s | day_clean | same; -15.7 LUFS; band gate PASS |

Both were derived from existing stories (`derive.mjs` in each folder), not written new. Voice lines are the originals. A single independent reviewer per film (not the 10-viewer panel) said "post after fixes" for both.

## Known limits
- Textured outfit, face-pack and hair assets (`assets/chars`, from the v3.8 workspace) are not in the repo, so characters are built from colours, body type, hair style and wearables. Faces are procedural (v10 added 16 expressions, still flat comic faces, not the v3.8 face pack).
- Renders are q=1 (no thin-lens DOF or motion blur; the post chain's screen-space DOF stands in). q>=8 or 1080x1920 takes hours on CPU.
- The four "bad Kiro films" (hamster, left-side) are not in the repo; `tests/phase1_negative.test.mjs` uses mutated fixtures instead.

## v6 10 s teaser ("Nine O'Clock", Part 1): status 2026-12-14

File: `skills/roblox-story-studio/examples/v6-teaser-10s/output/teaser-10s.mp4` (720x1280, 10.6 s, 30 fps, CPU render at q=4).

Passed (measured): critics C0-C3 and C8-C15 (C1 94, C13 100, C14 98, C15 100), video QA, loudness -15.8 LUFS, reference band gate with `--teaser` (only the 15-60 s length band is waived; cuts/10 s 5.7, median shot 1.53 s, longest hold 2.2 s), full engine test suite exit 0.

Not passed:
- **Scroll panel (simulated viewers).** Four rounds, each stopped after wave 1 (4 of 10 viewers) because all four scrolled by 3-5 s. Round 4 tags: no-stakes, boring-visual x3. Findings across rounds: the lamp dying is a tiny far flicker, the kids do not appear until about 5 s, and the lamplighter looks static (the follow camera keeps him at the same screen position, so his walk does not read on a still sheet). The full 10-viewer moderator run (`scroll_moderator.mjs --strict`) has NOT been run. The panel sees a 2 fps contact sheet and a text timeline, not motion or sound, so it under-reads movement; treat it as a rehearsal.
- **Floor share** is about 34 % of frame on average (target 25 %); worst on the lamplighter follow shot and the last shot (about 52 %).
- Characters have procedural faces only (v3.8 assets missing; v10 added more expressions), foot slide 2-3 cm at 3.4 s (WARN), lamp-only and wide shots read small.

## v7 "Thirteen" and v8 "The Echo Tower" (GPU renders): status 2026-12-15

Files: `skills/roblox-story-studio/examples/v7-thirteen/output/v7-thirteen.mp4` (30.0 s) and `skills/roblox-story-studio/examples/v8-echo-tower/output/v8-echo-tower.mp4` (33.5 s, a new topic). Both 720x1280, 30 fps, rendered with `GL_BACKEND=gpu` on a throwaway Vast.ai instance (RTX A2000 or similar, 37-63 s per film) by `/projects/sandbox/vast_render.sh`, which deletes its instance on exit.

Passed (measured): critics C0-C3 and C8-C17 with no `--skip-*`; reference band gate (`--profile reel_short`: v7 6.0 cuts/10 s, v8 5.7); loudness -15.7 / -15.9 LUFS; video_qa (caption coverage 98.6 % / 98.8 %).

Not passed:
- **Scroll panel.** v7: five rounds of 4 viewers, 0-1 stayed each time (round 5: all left by 9 s). v8: 4 of 4 left (11, 14, 17, 21 s). The gate needs a median scroll point of 60 % of the video. The full 10-viewer panel was never run, because each round failed in wave 1.
- **Visual quality against the references.** A reviewer scored v8 at about the same as v7 in every category (characters 4/7, backgrounds 4/8, lighting 4/8, materials 3/8, grade 5/8, camera 3/7, story 4/8). Not at reference parity.

New in the engine and skill this round: `tint` act (named material to a colour), `reach` to a landmark id, critic C17 (`subject_run`, `subject_share`, `near_duplicate`, `hook_no_character`, `state_no_change`, `dead_air`, `no_people_run`, `threat_absent`), C12 `ARM_STUCK_OUT`, `voidEyes` faces, a clock dial cap, a cold open through beat `lead`, an expanded night street set. Lessons are in `references/variety-and-payoff.md`.

Known gaps at v7/v8 (the missing action-verb critic was closed by C18 in v9/v10): flat comic faces and glossy sleeves, monotone navy grade, no haze or real shadows, caption chunks that split sentences, panel viewers only see 1 fps sheets.

## Blender path (FEAT-004 draft notes)

- Worked: Blender 4.2.3 runs headless in the sandbox (needed extra shared libs). `build_set.py` exports 4 original GLB set pieces (lamp row, townhouse, watchtower, market stall) that pass `glb_check.mjs`; set `street_blender.json` loads in the engine.
- Not done or not proven: no hero still of the new pieces in a story shot, no Cycles plate render (no GPU, no instance launched), blender-mcp not exercised (no display), the Blender install in `onstart3.sh` was exercised only by the v10 GPU run (installed, not used to render). Look is flat low-poly with vertex AO only.
- blender-mcp is GPL-3.0; only its README was read. See `skills/roblox-story-studio/references/blender-path.md`.

## v10 "Ember Street" same-story comparison, ours vs the Drive skill (Remotion), 2026-12

Story: 29.9 s, five locations (lamp row at dusk, market with Blender GLB pieces, bakery, lamp row at night, the row again after a cut), narration generated once with `tools/voice.mjs` (en-US-AvaNeural, +6 %, -2 Hz) and reused: the same wav and word times drive both builds. Files: `skills/roblox-story-studio/examples/v10-ember-street/` (story, `output/v10-ember-street.mp4`, `output/sheet_ours.png`, `output/sheet_theirs.png`, `remotion_equivalent/` with the generator for the Remotion project, which lives outside the repo at `/projects/sandbox/blocky-studio/projects/ember-street`). Outputs: `/projects/sandbox/cmp3/out/ours.mp4` (720x1280, 30.1 s), `theirs.mp4` (720x960, 29.6 s, the Drive skill's native size), `sheet_ours.png`, `sheet_theirs.png`.

GPU run (one throwaway Vast instance, RTX 2060, label `kiro-compare-<epoch>`, script `skills/roblox-story-studio/tools/gpu/vast_compare3.sh`, setup `tools/gpu/onstart3.sh`; both secret-free, the API key and ssh key are read from `$SEC` outside the repo): ours `GL_BACKEND=gpu` 49 s render (16 chunks, 4 workers, q 4); theirs Remotion `--gl=angle-egl` 81 s (concurrency 2). Blender 4.2.3 installed on the box by `onstart3.sh` (the Blender step now runs in the background after `setup_done`); it was not used for rendering, the GLBs were exported in the sandbox.

Measured on our film: critics C0-C3 and C8-C17 pass with no `--skip-*` (C18 see below: it fails after the evidence fix) (C1 92, C13 100, C14 100, C15 lamp_row 88 / street_blender 100 / bakery_in 64 with warnings); C10 foot slide warn 2.4 cm; ref_bands gate `--profile reel_short` PASS (6.3 cuts/10 s, median 1.37 s, longest hold 2.6 s); video_qa pass (caption coverage 98.9 %); loudness -15.6 LUFS (theirs -20.7 LUFS); `node tests/run.mjs` and `tests/c17.test.mjs` exit 0.

What improved against v9 and the earlier compare (judged from the two contact sheets, not by a viewer panel):
- Blocky hard-edged limbs and hands, palette-locked outfits, readable expressions (laugh, deadpan, void eyes on "thank you"). The v9 critic failures (arm on "away", void eyes on "thank") are fixed in v10: arm on "keeps"/"away" and void face on "thank" are real picture evidence. The first C18 run reported "8 of 8 shown", but part of that was ambient embers counting as proof of a light verb; that loophole is closed (embers no longer count for lamps/lights/lit). **Re-run on the v10 timeline with the stricter C18: FAIL, 1 error.** "lit" at 8.99 s (shot b2s2) has no `lamp`, flame or burst event within -0.3..+0.8 s; "lamps" at 2.16 s passes on a real lamp event. 7 verbs are shown with evidence, 1 is not. The story and the rendered mp4 were not changed to hide it: the film still shows ambient embers there. Fix when v10 is next edited: add a `lamp` act at `w:lit` (a lamp lighting), then re-render. `critique/c18.json` in the v10 folder holds the failing result.
- Real location changes with a grade arc: magenta dusk, afternoon, warm amber, ember red. The payoff character is only on screen after "stranger".
- Ours is louder and balanced (-15.6 vs -20.7 LUFS) and has 21 shots against 11.

Where theirs is still better or equal:
- Their fire-bowl street, ember haze and grade read more cinematic in the establishing shots. Their face and torso close-ups are bolder (big eyes, heavy brows).
- Their characters are cheaper but more saturated, and the film needed no critic iteration.

Not improved or failing:
- Market sky is black above the horizon in `street_blender` (the set renders without a sky dome at that world offset; only shots that look down avoid it). The market camera lane forces a road-heavy view, so the two-shot was replaced by Nana medium shots.
- The "stranger" (`shade`) is the same outfit as Pip with a pale skin, which reads as Pip with a flat face in the night shots. It appears through a cut to a new world (`row3`) to avoid a teleport error, which is a workaround.
- The theirs `shade` skin override did not take (same skin as Pip), (cause not investigated).
- C1 warns story_escalation and no_loop; C8 has 24 warnings (LAYERS, LIFE below 10 things per world); bakery_in C15 is 64.
- No scroll panel was run on v10. The critics pass, which earlier proved necessary but not sufficient.
- lamp_row had no real lamps (the lamp-row posts are decor); v10 added 6 `lamp` pieces to `sets/lamp_row.json` so lamp acts light something. `street_blender` watchtower was moved out of the BOOKS shop footprint.

Instance deletion check: first attempt (`66186430`) was orphaned when my shell was killed, deleted through the API; a second (`66188116`) was deleted by the script trap when a debug run was interrupted; the final run used `66192663` and the trap deleted it (`{"success": true}`). After the run the instance list through the API is empty; no instance created by this feature remains. Only ids and labels are recorded here, never the key. The two foreign RTX 3060 instances (66094035, 66096157) were not touched and did not appear in this key's list.

## Comparison inputs that are not in the repo

- The Remotion side (`blocky-studio`, the Drive skill) is not in this repo. `remotion_equivalent/` holds the generator (`gen_project.py`), cast, script and word times used to build its project; `output/sheet_theirs.png` is the only committed artefact of that render. `theirs.mp4` was pulled to `/projects/sandbox/cmp3/out/theirs.mp4` and is not committed (size). Ours is `output/v10-ember-street.mp4`.
- `vast_compare3.sh` needs `$SEC` (API key `vast_key_new`, ssh pair `vast_ed25519`), `$STUDIO` (blocky-studio) and `$OUT`, all outside the repo, see its header. It deletes only the instance it created, or an `EXISTING` id whose label starts with `kiro-compare-`; ids 66094035 and 66096157 are refused. `StrictHostKeyChecking=no` is used because the box is throwaway.
- Binary size: the 20 MB mp4, 40 voice mp3s and four GLBs are committed as plain files. Git LFS was not adopted (no LFS config in the repo, and it would change clone behaviour for everyone); `tests/blender_glb.test.mjs` now validates the GLBs and the `street_blender` set so a bad export fails in the test run.
