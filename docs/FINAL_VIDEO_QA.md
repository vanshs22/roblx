# Final video QA: "Rocket Day" (benchmark film)

File: `docs/deliverables/rocket_day_final.mp4` (57.83 s, 540x960, 24 fps, 1388 frames, 22 MB).
Story: Maya's homemade rocket is snatched by rival Bruno before the launch. Leo helps. Chase, recovery, countdown, launch.

## Verdict

**Pipeline: passes its own gates. Film: NOT equal to the four reference videos.**
It is a coherent, readable story with working physical interactions, synced captions and a clean mix. It is a large step above the old 50.5 s "trophy match" video. It does not reach the references in character appeal, close-up acting, lighting, camera energy or pacing.

A passing Python test or an MP4 existing proves nothing about quality. The statements below separate what was measured from what was seen.

## Automated results (`rocket_day_final_qa.json`)

| Check | Result | Threshold | Pass |
|---|---|---|---|
| Duplicate frames | 1.7% (old video: 40.8%) | < 5% | yes |
| Judder frames (stepped motion) | 0 | reported, no gate | n/a |
| Flat/blank frames | 2 of 1388 | <= 3 | yes |
| Frozen segments | none | reported, no gate | n/a |
| Loudness | -16.2 LUFS | -16 +- 1.5 | yes |
| True peak | -2.6 dBTP | <= -1 | yes |
| Clipped samples | 0 | 0 | yes |
| Silence gaps | none | none | yes |
| Caption check | 22 cues, 0 problems | 0 | yes |
| Mix vs planned dialogue timing | max offset 0.000 s, min correlation 0.57 | <= 0.05 s | yes |
| Fully blocked lens frames (new check) | 4 frames in 4 events | 0 | **NO** |
| Storyboard gate / animatic gate | both approved before render | required | yes |
| **ASR word error rate** | **0.072** | **<= 0.05** | **NO** |

ASR misses: "Ten minutes" (heard "minutes"), "That toy?" (dropped), "I've got it!" (partial), and the one-word countdown "Three! Two! One!" (not transcribed). The words are present in the audio plan and the captions. The gate fails because the speech model drops short, loud, isolated words. It is reported as a failure, not waived. ASR-heard line starts are within +-0.34 s of plan.

Note on sync: the 0.000 s offset compares the final mix with the planned dialogue track, so it proves the mixer placed lines where planned. The independent timing check is the ASR one above (+-0.34 s).

Cut count: the same detector run on the references gives 42, 59, 106 and 131 cuts/min. On our film it gives 64 cuts in 57.8 s (66/min). The plan has 32 shots (33/min). The detector's extra hits are real picture jumps from camera moves and the lens-blocked frames listed below, so the detector number is inflated. Our true shot rate (about 33/min) is below the slowest reference (42/min) and well below the fast ones.

## Visual inspection (agent viewed all 1388 frames as 4 contact sheets, `docs/showcase/final_frames_*.jpg`)

Works:
- The world is persistent and readable: park, stalls, pond with reflections, trees, crowd, finish banner.
- The rocket is a visible object in every beat: attached to the stand, grabbed, carried in the chase, recovered, launched.
- Story beats read without audio: greeting, pride, snatch, argument, chase, recovery, countdown, launch.
- Captions have word highlight and never cover faces.
- Walk and run have far less foot sliding than the old video (see `docs/SKILL_FIXES_NEEDED.md` for numbers).

Defects (open, not fixed):
1. Opening 0 to 2.5 s: low fly-by with a bush in the foreground and tiny characters. Weak establishing shot.
2. Frames around t014-t015 and t021-t022: Maya or Bruno shown from behind in inserts/tracking shots.
3. t023-t024 and t052-t053: a thin lamp pole splits the frame in tracking shots.
4. The group and chase wides (sh02 and similar) show characters at about 9% of frame height.
5. t027-t028: Leo's body fills the foreground.
6. t051-t052: a pink NPC fills the foreground of an over-the-shoulder shot.
7. Characters are still rigid R6-style blocks: no elbows or knees bending visibly, stiff arms.
8. Facial expressions are subtler than the references. No close-up of a face carries a scene.
9. Hair has artefacts (audit item A25), unfixed.
10. No VFX (auras, impact flashes, speed lines), no tilted/dynamic camera.
11. The launch rocket is a small speck in the final wide.
12. Sprint foot slide is 0.38 (old 0.49). Not solved.
13. Only one environment kit (`event_field`) has been upgraded.
14. **Lens blocked by scenery in 4 events (about 6 frames, 0.25 s): frames 310-311 and 337-338 (a white pillar fills the frame), 587 (black frame with a yellow edge) and 600.** Found only by scanning all 1388 frames with a flat-region detector, not by the sparse contact sheets or by any gate. That detector is now `rbx_video_qa.blocked_frames`; it flags 4 fully covered frames (311, 337, 587, 600). The camera path passes through or against solid objects. No clearance check exists.
15. Frames 627-649 (about 1 s): a wide shot where roughly half the frame is empty grey pavement with one small character. Not a blocked lens, but weak composition.
16. Lighting is flat daylight. The references use stylised dramatic light.

## Audio: not listened to
The agent cannot listen. All audio statements are signal measurements plus ASR. A person must listen before sign-off. See `docs/AUDIO_QA_REPORT.md`.

## Sign-off fields (human)
- Visual approval: ______
- Audio approval: ______
