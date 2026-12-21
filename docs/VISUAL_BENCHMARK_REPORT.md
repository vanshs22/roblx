# Visual benchmark (Phase 8) - ITT engine, project `bench1`
Regenerate: `python3 -I skills/itt-story-studio/generators/phases.py <engine>` then
`python3 -I skills/itt-story-studio/tools/gate.py <engine>/render <engine>/bench1 <name> --stills 0.6 1.6 ... 15.6`.
Stills at 1080x1920 full quality. Final run: engine gate pass, 16/16. References: the user's 8 reference reels (one frame at 3 s each), compared by eye.
The gate measures framing, focus, contrast and colour. It does NOT judge likeness to the reference.

| test | first result | root cause | fix | retest (by eye) |
|---|---|---|---|---|
| all town shots | faces and clothes muddy, far darker than reference | `golden` sun sits behind the old_town houses | default `noon` | much brighter |
| face, hair | blocked: head cut, flat colour, grey whites; hair crossed by caption | engine `face` framing too tight for a big head | explicit camera, fov 24 | pass; face is still a simple decal |
| clothing | blocked: contrast, colour | dark light, dull blue | noon, stronger hoodie | pass; folds barely visible |
| walk, run | blocked: colour | grey street | `golden` | passes the numbers but the face is DARK: worse than noon |
| golden | face soft, figures dim | camera far, backlight | fov 30 | passes; still dim |
| talk, interaction, action | dull brown jacket | palette | green jacket | pass |
| side, rear, urban, env, night, interior | no block after light change | - | - | pass |

## Gaps against the reference (not fixed)
- Reference characters have stronger rim light, expressive open mouths and one-off effects (fire, glow, rays). Ours have none.
- Reference sets are denser at head height; our street has a lot of empty paving in the lower third.
- Walk/run/golden need a fill light in the engine (`render/src/light.ts`), not a time-of-day swap.
