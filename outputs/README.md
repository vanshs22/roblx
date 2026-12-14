# Test films from the story-studio v2 loop (round 5)

Four 540x960 "In this town..." films made by four directors who had only the skill. Files here are re-encoded copies (H.264, CRF 25) of `stories/r5-*/output/video.mp4`.

| File | Length | Technical checks |
|---|---|---|
| r5-benches.mp4 | 60 s | pass |
| r5-doorbell.mp4 | 63 s | pass |
| r5-hamster.mp4 | 58 s | pass |
| r5-leftside.mp4 | 72 s | loudness, peak, black and frozen pass; motion gate fails (vertical wobble 1.62, limit 1.4) |

Script critic scores for these stories were 6.3 to 7.2 (target 8). Nobody has listened to the audio. Story sources (`story.mjs`, `storycard.md`, `beats.json`, `critique/`) are in `stories/`.
