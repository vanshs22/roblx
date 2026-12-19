---
name: audio-direction
description: Everything audible is tied to the timeline: per-character TTS delivery, foley from clip-phase foot contacts and action events, ambience, stage-based music, sidechain ducking, true-peak limiting and measured loudness.
---

# audio-direction

**Purpose.** Everything audible is tied to the timeline: per-character TTS delivery, foley from clip-phase foot contacts and action events, ambience, stage-based music, sidechain ducking, true-peak limiting and measured loudness.

**Invoke when.** The production pipeline reaches this stage (`scenes/produce2.py`); it is called automatically, and can be run alone with the entry functions below.

## Required inputs
film events (step, impact, snatch, throw, catch, thud, launch, crowd cues), per-line voice wavs with durations, film scenes/beats (for music cues) and per-frame cameras (for stereo pan).

## Workflow
1. `rbx_voice.build` (voice, speed, pitch, gain by emotion).
2. `rbx_audio2.mix`: dialogue + foley + ambience + music; duck music 70 % under speech; look-ahead limiter; loudness to -16 LUFS by the real ebur128 meter; loop until true peak <= -1.2 dBTP.
3. Verify with `rbx_video_qa.audio_report`, ASR and `line_sync` on the final file.

## Technical constraints
- No audible QA from the agent: report signal measurements + ASR, and say a person must listen.
- ffmpeg is required for the K-weighted meter.

## Reusable modules
- `renderers/blender/rbx_audio2.py`
- `renderers/blender/rbx_voice.py`
- `renderers/blender/rbx_video_qa.py`

Entry functions (verified by tests/pipeline/test_skills_v2.py): `rbx_audio2.mix`, `rbx_voice.build`

## Expected outputs
mix.wav (44.1 kHz stereo, 16-bit) and audio_mix.json: integrated LUFS, true peak dBTP, dialogue-versus-music balance, speech seconds.

## Validation
- tests/pipeline/test_audio_subs_qa.py (peak, loudness, ducking, clipping/gaps, line_sync with a 0.5 s negative control)
- Tests: `tests/pipeline/test_audio_subs_qa.py`

## Common failure modes
- Sample-peak limiting only (true peak overshoots by ~1.6 dB).
- Voices at the wrong sample rate (half-speed speech).

## Quality acceptance
- -16 +-1 LUFS, <= -1 dBTP, 0 clipped samples, dialogue offset 0.00 s.

## Blender compatibility
Blender 5.3.1 (renders, rig, materials); the pure-python parts run anywhere with numpy + Pillow. Headless CPU needs `render.compositor_device = "CPU"` (the 5.x default is GPU and segfaults without a GL device).

## Source workflows
- EL4CTEO/blender-skills (blender-animation: contact/passing/push-off, channelbag API for 5.x actions; blender-camera-framing; blender-environment-kits)
- arjun988/blender-skills (animation walk/combat phase timing, camera-move-library, set-dressing density map and story clusters, qa-review)
- InvincibleXray/blender-3d-asset (8-layer procedural build order for sets)
- docs/FINAL_VIDEO_FAILURE_AUDIT.md (the defects this skill exists to prevent)
