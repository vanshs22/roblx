# Production pipeline v2 (gated)

Entry point: `scenes/produce2.py`. Each stage writes files into the output folder and logs the skills it used to `skills_invoked.json`.

```
export RBX_FFMPEG=/path/to/ffmpeg BLENDER=/path/to/blender PY=python3   # PY needs numpy + pillow (+ piper-tts, faster-whisper for voice/ASR)
T="Rocket Day: a girl's homemade rocket gets snatched by a rival before the launch"
$PY scenes/produce2.py "$T" OUT --stage plan        # story -> screenplay -> site layout -> timing -> voices -> performance -> cinematography -> continuity
$PY scenes/produce2.py "$T" OUT --stage storyboard  # storyboard sheet + validator review (storyboard_review.json)
$PY scenes/produce2.py "$T" OUT --stage animatic    # low-cost animatic video + visibility/overfill review (animatic_review.json)
$PY scenes/produce2.py "$T" OUT --stage render --frames 0:352 --spp 8 --threads 2 --blender $BLENDER   # refuses unless both reviews are approved; run several ranges in parallel
$PY scenes/produce2.py "$T" OUT --stage audio       # voice + music + ambience + SFX, ducking, limiter, loudness
$PY scenes/produce2.py "$T" OUT --stage subs        # word-timed captions with face-safe lanes
$PY scenes/produce2.py "$T" OUT --stage encode      # frames + captions + mix -> final.mp4
$PY scenes/produce2.py "$T" OUT --stage qa          # final_qa.json
```
Defaults: seed 3, cast Maya,Bruno,Leo, site `event_field`, time of day `sunny`, 540x960, 24 fps.

## Stages and gates
| Stage | Module | Blocks the next stage when |
|---|---|---|
| Story, screenplay | `rbx_story`, `rbx_screenplay` | Schema or beat rules fail (hook, objective, obstacle, confrontation, resolution, visible object) |
| Site layout | `rbx_sitelayout` | Marks collide or unreachable |
| Timing, voice | `rbx_timing`, `rbx_voice` | Lines overlap or exceed the length target |
| Performance, bake | `rbx_perform`, `rbx_bake` | Foot slide, teleport, missing talk action, steps before contact |
| Cinematography, continuity | `rbx_cine`, `rbx_continuity` | Subject too small, face angle, lens occlusion, camera speed, 180-degree and prop continuity |
| Storyboard, animatic | `rbx_storyboard` | Reviewer finds a rule failure; render refuses to start |
| Render | `render_film.py` (Blender, Cycles CPU) | n/a |
| Audio, subtitles | `rbx_audio2`, `rbx_subs` | Loudness, true peak, clipping, caption/face overlap |
| Final QA | `rbx_video_qa` | Any false flag in `verdict_automated` (duplicate frames, flat frames, loudness, true peak, clipping, ASR WER, sync, captions, blocked lens, gates) |

The automated verdict does not replace looking at the video and listening to it (`docs/FINAL_VIDEO_QA.md`).

## Tests
`PY=python3 BLENDER=/path/to/blender RBX_FFMPEG=/path/to/ffmpeg sh tests/run_all.sh`
Nine suites: seven under `tests/pipeline/`, `tests/blender/test_skills.py`, `tests/blender/test_motion_footplant.py` (needs Blender).

## Environment notes
- Blender 5.x: use the channelbag API for actions. Headless GPU compositor segfaults; the renderer sets `compositor_device = 'CPU'`.
- Render cost on CPU: about 3.5 s/frame effective with 4 workers x 2 threads, plus about 4 min setup per worker. 1388 frames took four foreground chunks of <= 30 minutes.
- Old `renderers/blender/render_scene.py` is kept as legacy.
