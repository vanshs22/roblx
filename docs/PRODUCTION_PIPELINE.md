# Production pipeline (story prompt -> finished video)

```
story text
 -> understanding      rbx_director.parse        names, locations, time words, actions, emotions, quoted dialogue
 -> scene planning     rbx_director.plan         kit per location (keyword table, hashed variety), staging marks, paths, props keep-outs
 -> environment        asset_registry/registry.json  env.rbx_<preset> -> rbx_kits.KITS[preset] (rbx_world / rbx_rooms / rbx_arch / rbx_props / rbx_dress / rbx_tex)
 -> characters         rbx_design (seeded, roster rules)  -> rbx_char / rbx_hair / rbx_cloth / rbx_acc
 -> animation          rbx_anim (UAL clips + gestures + velocity paths)
 -> camera             rbx_camdir (grammar + validator), render_scene.clear_camera (collision)
 -> lighting / sky     render_scene.build_world per location, haze per location, rbx_rooms.shell lights
 -> rendering          render_scene.py (Cycles CPU or GPU, resumable frames, retry, progress.json)
 -> audio + subtitles  rbx_audio (piper TTS, synth sfx, ambience, mood music, ducking), SRT
 -> QA                 rbx_qa (character) + rbx_scene_qa (frames/sequence/geometry) ; human inspection of real frames
 -> final video        scenes/produce.py encode (minterpolate to 24 fps, burned subtitles, mux)
```

Skills (skills/blender/*) map 1:1 to these modules; `skills/blender/INDEX.json` lists modules, validators and tests per skill.

## Commands
```
python3 scenes/produce.py scenes/stories/trophy_match.txt out/trophy --seed 7 --spp 12            # all stages, CPU
python3 scenes/produce.py ... --gpu                                                                # Cycles GPU (falls back to CPU if no device)
python3 scenes/produce.py ... --stage render --frames 0:120                                        # partial / resumable render
python3 scenes/produce.py ... --stage qa
```
Resume: rerun the same command; finished frames (> 500 bytes) are skipped, failed frames are retried 3x and listed in `frames/progress.json`.
GPU box: `JOB_SCRIPT=blender_job.sh STORY=<scene.json> skills/roblox-story-studio/tools/gpu/relay_render.sh <scene.json> <name> <spp>` (branch must be pushed).
TTS voices (offline): `pip install piper-tts`; voices en_US-{ryan,amy,lessac}-medium + en_GB-alan-medium from huggingface.co/rhasspy/piper-voices into `assets_cache/piper/`.

## Tests
```
python3 tests/blender/test_skills.py ; python3 tests/blender/test_environment.py ; python3 tests/blender/test_director.py
blender -b -P tests/blender/test_cast.py ; ... test_generalization.py ; test_grounding.py ; test_rbx_char.py   (5.3.1 and 4.2.3)
node asset_registry/validate_assets.mjs
```
Python tests prove validators and planners; they do NOT prove visual quality. Visual quality is judged on rendered frames (contact sheets in poc/blender/out/).
