# Reference comparison: Rocket Day vs four reference videos

Image: `docs/showcase/reference_vs_ours.jpg` (rows 1-4: references `11015330`, `74a293da`, `a69c1be1`, `e9f31388`; row 5: Rocket Day; four frames each, sampled evenly).
Numbers come from `rbx_video_qa` run on each file (`/projects/sandbox/_tools/work/ref_stats.json` during the session). Judgements marked "seen" come from looking at frames.

## Measured

| | 11015330 | 74a293da | a69c1be1 | e9f31388 | Rocket Day |
|---|---|---|---|---|---|
| Duration | 177 s | 94 s | 112 s | 60 s | 57.8 s |
| Cuts per minute (detector) | 106 | 59 | 42 | 131 | 66 (33 planned shots/min; detector over-counts) |
| Median shot | 0.58 s | 1.0 s | 1.08 s | 0.08 s | about 1.4 s |
| Loudness | -14.1 LUFS | -14.1 | -14.2 | -14.0 | -16.2 |
| True peak | -0.3 dBTP | -0.8 | 0.0 | -0.4 | -2.6 |
| Duplicate frames | not measured | not measured | not measured | not measured | 1.7% |

The "median shot" for Rocket Day is the median of detector shot lengths excluding the 0.04 s fragments, so treat it as approximate.

## Seen, by category

| Category | References | Rocket Day | Gap |
|---|---|---|---|
| Character design | Detailed hair (strands, volume), clothing with texture, a distinct silhouette per character | Block bodies with flat colour clothing, simple hair caps. Hair artefacts remain | Large |
| Facial acting | Close faces with eyebrows, open mouths, anger, shock; faces fill the frame in many shots | Faces are small; expressions subtle | Large |
| Body mechanics | Dynamic poses, bent limbs, impact reactions | Arms stiff, no elbow or knee bend. Walk/run contact is fixed; sprint still slides 0.38 | Large |
| Environment | Distinct locations (arena, library, street court, ocean, town) with dense dressing | One park/event field, clean and readable, sparse | Large |
| Lighting | Dramatic: dusk, storm, glow, backlight, volumetric | Flat bright daylight | Large |
| Camera | Close, low, tilted, whip moves, punch-ins | Planned and validated shots, mostly medium/wide, no tilt | Large |
| Storytelling | Hook, escalation, payoff, often narrated | Clear 3-act: hook line, snatch, chase, recovery, launch. Every beat readable without audio | Small to medium |
| Editing | 42-131 cuts/min | about 33 shots/min | Medium |
| Captions | Large bold word-by-word, colour accent | Word highlight, face-safe lanes. Comparable in function | Small |
| Audio | -14 LUFS, expressive voices, strong music | -16 LUFS, flat TTS voices, ducked music. Not human-checked | Medium |
| VFX | Auras, energy, shockwaves, particles | None | Large |
| Continuity | Consistent | World persists, props attached, no teleports. 4 lens-blocked moments | Small |

## What improved over the old trophy video
Duplicate frames 40.8% to 1.7%. Dialogue offset up to 0.98 s down to 0 s in the mix. Captions no longer sit on faces. Every character has a talk animation. A visible story object. A written, gated story and a storyboard/animatic approved before render.

## Honest conclusion
Rocket Day demonstrates the process (story, gates, persistent world, sync, QA). It does not match the references' visual quality and should not be presented as doing so. `docs/SKILL_FIXES_NEEDED.md` lists the changes that would close the gap, in priority order.
