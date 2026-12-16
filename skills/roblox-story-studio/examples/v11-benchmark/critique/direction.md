# Direction sheet: The Last Lantern, Part 1 (v11 benchmark)

33 shots, keyframes every 0.5 s. Acts resolved: 40. Columns: body = stance / body pose; arms by nearest named pose (anim/poses.json); look = head target within 35 deg.

## b0s0: 0.00-1.33 s, frames 0-39, wide / low / normal lens

Purpose: the whole street at dusk, wind tearing at the trees, Wren small on the sidewalk. Why: the whole street at dusk, wind tearing at the trees, Wren small on the sidewalk. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0.00 | wren | stand | down | down | standing | gran | worried | - | - | face worried | face scared @1.5 s |
| 0.50 | wren | stand | down | down | standing | gran | worried | - | - | face worried | face scared @1.5 s |
| 1.00 | wren | stand | down | down | standing | gran | worried | - | - | settled after face worried | face scared @1.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 0.00 | arc | 0.00-1.33 | 6.7 deg | smootherstep | 0 % | wide | the whole street at dusk, wind tearing at the trees, Wren small on the sidewalk | lantern held by gran (-5.6, -6.6) lit |
| 0.50 | arc | 0.00-1.33 | 6.7 deg | smootherstep | 38 % | wide | the whole street at dusk, wind tearing at the trees, Wren small on the sidewalk | lantern held by gran (-5.6, -6.6) lit |
| 1.00 | arc | 0.00-1.33 | 6.7 deg | smootherstep | 75 % | wide | the whole street at dusk, wind tearing at the trees, Wren small on the sidewalk | lantern held by gran (-5.6, -6.6) lit |

**cut to b0s1: wide -> face; n/a (no two characters in both shots); motivated by wren face scared**

## b0s1: 1.33-3.10 s, frames 40-92, face / eye / normal lens

Purpose: Wren looks up at the storm, scared. Why: Wren looks up at the storm, scared. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1.33 | wren | stand | down | down | standing | gran | worried | - | - | settled after face worried | face scared @1.5 s |
| 1.83 | wren | stand | down | down | standing | gran | scared | - | - | face scared | face gasp @4.2 s |
| 2.33 | wren | stand | down | down | standing | gran | scared | - | - | face scared | face gasp @4.2 s |
| 2.83 | wren | stand | down | down | standing | gran | scared | - | - | settled after face scared | face gasp @4.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 1.33 | snap zoom | 0.00-0.25 | 15 % | outCubic | 0 % | face | Wren looks up at the storm, scared | lantern held by gran (-5.6, -6.6) lit |
| 1.83 | snap zoom | 0.00-0.25 | 15 % | outCubic | 100 % | face | Wren looks up at the storm, scared | lantern held by gran (-5.6, -6.6) lit |
| 2.33 | snap zoom | 0.00-0.25 | 15 % | outCubic | 100 % | face | Wren looks up at the storm, scared | lantern held by gran (-5.6, -6.6) lit |
| 2.83 | snap zoom | 0.00-0.25 | 15 % | outCubic | 100 % | face | Wren looks up at the storm, scared | lantern held by gran (-5.6, -6.6) lit |

- C12 ZOOM_UNMOTIVATED: snap zoom at 1.33 s with no sfx, flash or emote within 0.3 s (the compiler's own whoosh does not count): put it on a beat

**cut to b1s0: face -> full; n/a (no two characters in both shots); motivated by sfx gust, new beat (new line)**

## b1s0: 3.10-3.90 s, frames 93-116, full / low / normal lens

Purpose: Gran, the old lamp keeper, under the street lamps as the wind rises. Why: Gran, the old lamp keeper, under the street lamps as the wind rises. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3.10 | gran | stand | down | down | standing | wren | determined | - | lantern (handR) | idle | face determined @5.6 s |
| 3.60 | gran | stand | down | down | standing | wren | determined | - | lantern (handR) | idle | face determined @5.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 3.10 | push | 0.00-0.80 | 3.5 % | smootherstep | 0 % | full | Gran, the old lamp keeper, under the street lamps as the wind rises | lantern held by gran (-5.6, -6.6) lit |
| 3.60 | push | 0.00-0.80 | 3.5 % | smootherstep | 63 % | full | Gran, the old lamp keeper, under the street lamps as the wind rises | lantern held by gran (-5.6, -6.6) lit |

- C12 MOVE_TOO_SHORT: push runs 0.80 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b1s1: full -> medium; n/a (no two characters in both shots); UNMOTIVATED**

## b1s1: 3.90-5.67 s, frames 117-169, medium / eye / normal lens

Purpose: the lamps behind her go dark; Wren gasps. Why: the lamps behind her go dark; Wren gasps. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3.90 | wren | stand | down | down | standing | gran | scared | - | - | settled after face scared | face gasp @4.2 s |
| 4.40 | wren | stand | down | down | standing | gran | gasp | - | - | face gasp | face neutral @6.6 s |
| 4.90 | wren | stand | down | down | standing | gran | gasp | - | - | face gasp | face neutral @6.6 s |
| 5.40 | wren | stand | down | down | standing | gran | gasp | - | - | settled after face gasp | face neutral @6.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 3.90 | push | 0.00-1.77 | 10.0 % | smootherstep | 0 % | medium | the lamps behind her go dark; Wren gasps | lantern held by gran (-5.6, -6.6) lit |
| 4.40 | push | 0.00-1.77 | 10.0 % | smootherstep | 28 % | medium | the lamps behind her go dark; Wren gasps | lantern held by gran (-5.6, -6.6) lit |
| 4.90 | push | 0.00-1.77 | 10.0 % | smootherstep | 57 % | medium | the lamps behind her go dark; Wren gasps | lantern held by gran (-5.6, -6.6) lit |
| 5.40 | push | 0.00-1.77 | 10.0 % | smootherstep | 85 % | medium | the lamps behind her go dark; Wren gasps | lantern held by gran (-5.6, -6.6) lit |

**cut to b2s0: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by gran face determined, gran arm hold_out, sfx gust, new beat (new line)**

## b2s0: 5.67-6.53 s, frames 170-195, medium / low / normal lens

Purpose: Gran holds out the last glowing lantern. Why: Gran holds out the last glowing lantern. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 5.67 | gran | stand | down | down | standing | wren | determined | arm hold_out | lantern (handR) | face determined, arm hold_out | arm down @9.5 s |
| 6.17 | gran | stand | down | hold_out | standing | wren | determined | arm hold_out | lantern (handR) | face determined, arm hold_out | arm down @9.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 5.67 | push | 0.00-0.87 | 3.5 % | smootherstep | 0 % | medium | Gran holds out the last glowing lantern | lantern held by gran (-5.6, -6.6) lit |
| 6.17 | push | 0.00-0.87 | 3.5 % | smootherstep | 58 % | medium | Gran holds out the last glowing lantern | lantern held by gran (-5.6, -6.6) lit |

- C12 MOVE_TOO_SHORT: push runs 0.87 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b2s1: medium -> face; n/a (no two characters in both shots); motivated by wren face neutral**

## b2s1: 6.53-6.97 s, frames 196-208, face / eye / normal lens

Purpose: Wren stares at the lantern. Why: Wren stares at the lantern. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 6.53 | wren | stand | down | down | standing | gran | gasp | - | - | settled after face gasp | face neutral @6.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 6.53 | push | 0.00-0.43 | 2.6 % | smootherstep | 0 % | face | Wren stares at the lantern | lantern held by gran (-5.6, -6.6) lit |

- C12 MOVE_TOO_SHORT: push runs 0.43 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b2s2: face -> medium; n/a (no two characters in both shots); UNMOTIVATED**

## b2s2: 6.97-8.43 s, frames 209-252, medium / eye / normal lens

Purpose: the lantern glows in Gran's hand. Why: the lantern glows in Gran's hand. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 6.97 | gran | stand | down | hold_out | standing | wren | determined | - | lantern (handR) | settled after arm hold_out | arm down @9.5 s |
| 7.47 | gran | stand | down | hold_out | standing | wren | determined | - | lantern (handR) | settled after arm hold_out | arm down @9.5 s |
| 7.97 | gran | stand | down | hold_out | standing | wren | determined | - | lantern (handR) | settled after arm hold_out | arm down @9.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 6.97 | push | 0.00-1.47 | 3.5 % | smootherstep | 0 % | medium | the lantern glows in Gran's hand | lantern held by gran (-5.6, -6.6) lit |
| 7.47 | push | 0.00-1.47 | 3.5 % | smootherstep | 34 % | medium | the lantern glows in Gran's hand | lantern held by gran (-5.6, -6.6) lit |
| 7.97 | push | 0.00-1.47 | 3.5 % | smootherstep | 68 % | medium | the lantern glows in Gran's hand | lantern held by gran (-5.6, -6.6) lit |

**cut to b3s0: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by wren face determined, wren pickup lantern, sfx gust, new beat (new line)**

## b3s0: 8.43-9.33 s, frames 253-279, medium / eye / normal lens

Purpose: Wren grabs the lantern from Gran. Why: Wren grabs the lantern from Gran. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 8.43 | wren | stand | down | down | standing | gran | neutral | - | - | face determined | pickup lantern @8.5 s |
| 8.93 | wren | stand / lean_fwd | down | reach (IK target) | standing | ahead | determined | pickup lantern | - | face determined, pickup lantern | walk @10.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 8.43 | push | 0.00-0.90 | 3.5 % | smootherstep | 0 % | medium | Wren grabs the lantern from Gran | lantern held by gran (-5.6, -6.6) lit |
| 8.93 | push | 0.00-0.90 | 3.5 % | smootherstep | 56 % | medium | Wren grabs the lantern from Gran | lantern held by gran (-5.6, -6.6) lit |

- C12 MOVE_TOO_SHORT: push runs 0.90 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b3s1: medium -> face; n/a (no two characters in both shots); motivated by gran arm down**

## b3s1: 9.33-9.77 s, frames 280-292, face / eye / normal lens

Purpose: Gran nods: go. Why: Gran nods: go. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 9.33 | gran | stand | down | hold_out | standing | wren | determined | - | lantern (handR) | settled after arm hold_out | arm down @9.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 9.33 | push | 0.00-0.43 | 2.6 % | smootherstep | 0 % | face | Gran nods: go | lantern held by gran (-5.6, -6.6) lit |

- C12 MOVE_TOO_SHORT: push runs 0.43 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b3s2: same size class (face): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by gran arm down, wren walk**

## b3s2: 9.77-11.37 s, frames 293-340, face / eye / normal lens

Purpose: Wren bolts, the lantern swinging by her face. Why: Wren bolts, the lantern swinging by her face. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 9.77 | wren | stand / lean_fwd | down | down | standing | kip | determined | keyed arm/body motion | lantern (handR) | settled after pickup lantern | walk @10.0 s |
| 10.27 | wren | stand / between (near lean_fwd) | swing (walk) | swing (walk) | running 4.4 steps/s | kip | determined | - | lantern (handR) | run to (-3.4, -6.6) | face determined @11.3 s |
| 10.77 | wren | stand / between (near lean_fwd) | swing (walk) | swing (walk) | running 4.4 steps/s | kip | determined | - | lantern (handR) | run to (-3.4, -6.6) | face determined @11.3 s |
| 11.27 | wren | stand / lean_fwd | swing (walk) | swing (walk) | running 4.4 steps/s | kip | determined | - | lantern (handR) | run to (-3.4, -6.6) | face determined @11.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 9.77 | push | 0.00-1.60 | 3.5 % | smootherstep | 0 % | face | Wren bolts, the lantern swinging by her face | lantern held by wren (-6.5, -6.6) lit |
| 10.27 | push | 0.00-1.60 | 3.5 % | smootherstep | 31 % | face | Wren bolts, the lantern swinging by her face | lantern held by wren (-6.1, -6.6) lit |
| 10.77 | push | 0.00-1.60 | 3.5 % | smootherstep | 63 % | face | Wren bolts, the lantern swinging by her face | lantern held by wren (-4.6, -6.6) lit |
| 11.27 | push | 0.00-1.60 | 3.5 % | smootherstep | 94 % | face | Wren bolts, the lantern swinging by her face | lantern held by wren (-3.4, -6.6) lit |

**cut to b4s0: face -> wide; n/a (no two characters in both shots); motivated by wren face determined, wren walk, sfx gust, cut on wren's walk, new beat (new line)**

## b4s0: 11.37-11.80 s, frames 341-353, wide / eye / normal lens

Purpose: Wren runs the length of the street, the storm sky behind her. Why: Wren runs the length of the street, the storm sky behind her. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 11.37 | wren | stand / lean_fwd | swing (walk) | swing (walk) | running 4.4 steps/s | kip | determined | - | lantern (handR) | run to (3.6, -6.6) | face shock @14.8 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 11.37 | arc | 0.00-0.43 | 2.2 deg | smootherstep | 0 % | wide | Wren runs the length of the street, the storm sky behind her | lantern held by wren (-3.4, -6.6) lit |

- C12 MOVE_TOO_SHORT: arc runs 0.43 s, under 1.2 s for arc_orbit: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b4s1: wide -> medium; n/a (no two characters in both shots); motivated by kip walk, cut on wren's walk**

## b4s1: 11.80-14.40 s, frames 354-431, medium / eye / normal lens

Purpose: Gran watches her run off into the wind. Why: Gran watches her run off into the wind. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 11.80 | gran | stand | down | down | standing | camera | determined | - | - | settled after arm down | hold |
| 12.30 | gran | stand | down | down | standing | camera | determined | - | - | settled after arm down | hold |
| 12.80 | gran | stand | down | down | standing | camera | determined | - | - | settled after arm down | hold |
| 13.30 | gran | stand | down | down | standing | camera | determined | - | - | settled after arm down | hold |
| 13.80 | gran | stand | down | down | standing | camera | determined | - | - | settled after arm down | hold |
| 14.30 | gran | stand | down | down | standing | camera | determined | - | - | settled after arm down | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 11.80 | push | 0.00-2.60 | 3.5 % | smootherstep | 0 % | medium | Gran watches her run off into the wind | lantern held by wren (-2.6, -6.6) lit |
| 12.30 | push | 0.00-2.60 | 3.5 % | smootherstep | 19 % | medium | Gran watches her run off into the wind | lantern held by wren (-1.1, -6.6) lit |
| 12.80 | push | 0.00-2.60 | 3.5 % | smootherstep | 38 % | medium | Gran watches her run off into the wind | lantern held by wren (0.4, -6.6) lit |
| 13.30 | push | 0.00-2.60 | 3.5 % | smootherstep | 58 % | medium | Gran watches her run off into the wind | lantern held by wren (1.9, -6.6) lit |
| 13.80 | push | 0.00-2.60 | 3.5 % | smootherstep | 77 % | medium | Gran watches her run off into the wind | lantern held by wren (3.3, -6.6) lit |
| 14.30 | push | 0.00-2.60 | 3.5 % | smootherstep | 96 % | medium | Gran watches her run off into the wind | lantern held by wren (3.6, -6.6) lit |

- C12 MOVE_UNDECIDED: 2.6 s shot with an auto push and no declared hold: decide the move (camera_moves.json) or write "hold": "<why>"
- C12 NO_NEXT: gran's act list ends at 10.44 s, before the shot ends at 14.40 s, and no hold is declared: give gran a next act or write "hold"

**cut to b5s0: medium -> face; n/a (no two characters in both shots); motivated by kip face smirk, sfx gust, sfx stinger, new beat (new line)**

## b5s0: 14.40-15.17 s, frames 432-454, face / low / normal lens

Purpose: Kip steps out of the alley, hand up: stop. Why: Kip steps out of the alley, hand up: stop. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 14.40 | kip | stand | down | down | standing | camera | smirk | - | - | face smirk | arm stop @14.8 s |
| 14.90 | kip | stand | down | down | standing | camera | smirk | arm stop | - | face smirk, arm stop | face evil_grin @16.9 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 14.40 | push | 0.00-0.77 | 3.5 % | smootherstep | 0 % | face | Kip steps out of the alley, hand up: stop | lantern held by wren (3.6, -6.6) lit |
| 14.90 | push | 0.00-0.77 | 3.5 % | smootherstep | 65 % | face | Kip steps out of the alley, hand up: stop | lantern held by wren (3.6, -6.6) lit |

- C12 MOVE_TOO_SHORT: push runs 0.77 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b5s1: face -> medium; n/a (no two characters in both shots); UNMOTIVATED**

## b5s1: 15.17-16.90 s, frames 455-506, medium / eye / normal lens

Purpose: Wren skids to a stop. Why: Wren skids to a stop. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 15.17 | wren | stand | down | hold_out | standing | kip | shock | - | lantern (handR) | face shock | face angry @17.9 s |
| 15.67 | wren | stand | down | hold_out | standing | kip | shock | - | lantern (handR) | face shock | face angry @17.9 s |
| 16.17 | wren | stand | down | hold_out | standing | kip | shock | - | lantern (handR) | settled after face shock | face angry @17.9 s |
| 16.67 | wren | stand | down | hold_out | standing | kip | shock | - | lantern (handR) | settled after face shock | face angry @17.9 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 15.17 | push | 0.00-1.73 | 3.5 % | smootherstep | 0 % | medium | Wren skids to a stop | lantern held by wren (3.6, -6.6) lit |
| 15.67 | push | 0.00-1.73 | 3.5 % | smootherstep | 29 % | medium | Wren skids to a stop | lantern held by wren (3.6, -6.6) lit |
| 16.17 | push | 0.00-1.73 | 3.5 % | smootherstep | 58 % | medium | Wren skids to a stop | lantern held by wren (3.6, -6.6) lit |
| 16.67 | push | 0.00-1.73 | 3.5 % | smootherstep | 87 % | medium | Wren skids to a stop | lantern held by wren (3.6, -6.6) lit |

**cut to b6s0: medium -> face; n/a (no two characters in both shots); motivated by kip face evil_grin, sfx gust, new beat (new line)**

## b6s0: 16.90-17.87 s, frames 507-535, face / eye / normal lens

Purpose: Kip grins. Why: Kip grins. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 16.90 | kip | stand | down | stop | standing | camera | smirk | - | - | face evil_grin | face scared @20.6 s |
| 17.40 | kip | stand | down | stop | standing | camera | evil_grin | - | - | face evil_grin | face scared @20.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 16.90 | push | 0.00-0.97 | 5.8 % | smootherstep | 0 % | face | Kip grins | lantern held by wren (3.6, -6.6) lit |
| 17.40 | push | 0.00-0.97 | 5.8 % | smootherstep | 52 % | face | Kip grins | lantern held by wren (3.6, -6.6) lit |

- C12 MOVE_TOO_SHORT: push runs 0.97 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b6s1: face -> full; n/a (no two characters in both shots); motivated by wren face angry**

## b6s1: 17.87-19.53 s, frames 536-585, full / ots / normal lens

Purpose: over Wren's shoulder: Kip between her and the park. Why: over Wren's shoulder: Kip between her and the park. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 17.87 | wren | stand | down | hold_out | standing | kip | shock | - | lantern (handR) | settled after face shock | face angry @17.9 s |
| 17.87 | kip | stand | down | stop | standing | ahead | evil_grin | - | - | settled after face evil_grin | face scared @20.6 s |
| 18.37 | wren | stand | down | hold_out | standing | kip | angry | - | lantern (handR) | face angry | face shock @19.5 s |
| 18.37 | kip | stand | down | stop | standing | ahead | evil_grin | - | - | settled after face evil_grin | face scared @20.6 s |
| 18.87 | wren | stand | down | hold_out | standing | kip | angry | - | lantern (handR) | settled after face angry | face shock @19.5 s |
| 18.87 | kip | stand | down | stop | standing | ahead | evil_grin | - | - | settled after face evil_grin | face scared @20.6 s |
| 19.37 | wren | stand | down | hold_out | standing | kip | angry | - | lantern (handR) | settled after face angry | face shock @19.5 s |
| 19.37 | kip | stand | down | stop | standing | ahead | evil_grin | - | - | settled after face evil_grin | face scared @20.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 17.87 | push | 0.00-1.67 | 3.5 % | smootherstep | 0 % | full | over Wren's shoulder: Kip between her and the park | lantern held by wren (3.6, -6.6) lit |
| 18.37 | push | 0.00-1.67 | 3.5 % | smootherstep | 30 % | full | over Wren's shoulder: Kip between her and the park | lantern held by wren (3.6, -6.6) lit |
| 18.87 | push | 0.00-1.67 | 3.5 % | smootherstep | 60 % | full | over Wren's shoulder: Kip between her and the park | lantern held by wren (3.6, -6.6) lit |
| 19.37 | push | 0.00-1.67 | 3.5 % | smootherstep | 90 % | full | over Wren's shoulder: Kip between her and the park | lantern held by wren (3.6, -6.6) lit |

**cut to b7s0: full -> medium; n/a (no two characters in both shots); motivated by wren face shock, sfx gust, new beat (new line)**

## b7s0: 19.53-20.47 s, frames 586-613, medium / eye / normal lens

Purpose: the lantern in Wren's hand. Why: the lantern in Wren's hand. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 19.53 | wren | stand | down | hold_out | standing | kip | angry | - | lantern (handR) | face shock | aura @20.6 s |
| 20.03 | wren | stand | down | hold_out | standing | kip | shock | - | lantern (handR) | face shock | aura @20.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 19.53 | push | 0.00-0.93 | 3.5 % | smootherstep | 0 % | medium | the lantern in Wren's hand | lantern held by wren (3.6, -6.6) lit |
| 20.03 | push | 0.00-0.93 | 3.5 % | smootherstep | 54 % | medium | the lantern in Wren's hand | lantern held by wren (3.6, -6.6) lit |

- C12 MOVE_TOO_SHORT: push runs 0.93 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b7s1: medium -> face; n/a (no two characters in both shots); motivated by wren aura, wren face determined, kip face scared, sfx sparkle, sfx rise, sfx hit, flash**

## b7s1: 20.47-20.93 s, frames 614-627, face / eye / normal lens

Purpose: Kip flinches from the light. Why: Kip flinches from the light. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 20.47 | kip | stand | down | stop | standing | camera | evil_grin | - | - | settled after face evil_grin | face scared @20.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 20.47 | push | 0.00-0.47 | 2.8 % | smootherstep | 0 % | face | Kip flinches from the light | lantern held by wren (3.6, -6.6) lit |

- C12 MOVE_TOO_SHORT: push runs 0.47 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b7s2: face -> full; n/a (no two characters in both shots); UNMOTIVATED**

## b7s2: 20.93-22.57 s, frames 628-676, full / low / normal lens

Purpose: gold light bursts out and wraps Wren in an aura. Why: gold light bursts out and wraps Wren in an aura. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 20.93 | wren | stand | down | hold_out | standing | kip | determined | - | lantern (handR) | aura, face determined | face determined @22.6 s |
| 21.43 | wren | stand | down | hold_out | standing | kip | determined | - | lantern (handR) | aura, face determined | face determined @22.6 s |
| 21.93 | wren | stand | down | hold_out | standing | kip | determined | - | lantern (handR) | settled after face determined | face determined @22.6 s |
| 22.43 | wren | stand | down | hold_out | standing | kip | determined | - | lantern (handR) | settled after face determined | face determined @22.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 20.93 | snap zoom | 0.00-0.25 | 18 % | outCubic | 0 % | full | gold light bursts out and wraps Wren in an aura | lantern held by wren (3.6, -6.6) lit |
| 21.43 | snap zoom | 0.00-0.25 | 18 % | outCubic | 100 % | full | gold light bursts out and wraps Wren in an aura | lantern held by wren (3.6, -6.6) lit |
| 21.93 | snap zoom | 0.00-0.25 | 18 % | outCubic | 100 % | full | gold light bursts out and wraps Wren in an aura | lantern held by wren (3.6, -6.6) lit |
| 22.43 | snap zoom | 0.00-0.25 | 18 % | outCubic | 100 % | full | gold light bursts out and wraps Wren in an aura | lantern held by wren (3.6, -6.6) lit |

- C12 ZOOM_UNMOTIVATED: snap zoom at 20.93 s with no sfx, flash or emote within 0.3 s (the compiler's own whoosh does not count): put it on a beat

**cut to b8s0: full -> medium; n/a (no two characters in both shots); motivated by kip face angry, wren face determined, new beat (new line)**

## b8s0: 22.57-23.60 s, frames 677-707, medium / low / normal lens

Purpose: anticipation: Kip pulls his fist back. Why: anticipation: Kip pulls his fist back. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 22.57 | kip | stand | down | stop | standing | camera | scared | - | - | face angry | arm up @22.9 s |
| 23.07 | kip | stand | down | stop | standing | camera | angry | arm up | - | face angry, arm up | arm hold_out @23.7 s |
| 23.57 | kip | stand | down | up | standing | camera | angry | arm up | - | arm up | arm hold_out @23.7 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 22.57 | push | 0.00-1.03 | 3.5 % | smootherstep | 0 % | medium | anticipation: Kip pulls his fist back | lantern held by wren (3.6, -6.6) lit |
| 23.07 | push | 0.00-1.03 | 3.5 % | smootherstep | 48 % | medium | anticipation: Kip pulls his fist back | lantern held by wren (3.6, -6.6) lit |
| 23.57 | push | 0.00-1.03 | 3.5 % | smootherstep | 97 % | medium | anticipation: Kip pulls his fist back | lantern held by wren (3.6, -6.6) lit |

**cut to b8s1: medium -> face; n/a (no two characters in both shots); motivated by kip arm hold_out**

## b8s1: 23.60-25.27 s, frames 708-757, face / eye / normal lens

Purpose: Wren sees it coming. Why: Wren sees it coming. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 23.60 | wren | stand | down | hold_out | standing | kip | determined | - | lantern (handR) | settled after face determined | face angry @25.3 s |
| 24.10 | wren | stand | down | hold_out | standing | kip | determined | - | lantern (handR) | settled after face determined | face angry @25.3 s |
| 24.60 | wren | stand | down | hold_out | standing | kip | determined | - | lantern (handR) | settled after face determined | face angry @25.3 s |
| 25.10 | wren | stand | down | hold_out | standing | kip | determined | - | lantern (handR) | settled after face determined | face angry @25.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 23.60 | snap zoom | 0.00-0.25 | 15 % | outCubic | 0 % | face | Wren sees it coming | lantern held by wren (3.6, -6.6) lit |
| 24.10 | snap zoom | 0.00-0.25 | 15 % | outCubic | 100 % | face | Wren sees it coming | lantern held by wren (3.6, -6.6) lit |
| 24.60 | snap zoom | 0.00-0.25 | 15 % | outCubic | 100 % | face | Wren sees it coming | lantern held by wren (3.6, -6.6) lit |
| 25.10 | snap zoom | 0.00-0.25 | 15 % | outCubic | 100 % | face | Wren sees it coming | lantern held by wren (3.6, -6.6) lit |

**cut to b9s0: face -> full; n/a (no two characters in both shots); motivated by wren face angry, new beat (new line)**

## b9s0: 25.27-25.73 s, frames 758-771, full / eye / normal lens

Purpose: action: Wren lunges at Kip. Why: action: Wren lunges at Kip. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 25.27 | wren | stand | down | hold_out | standing | kip | determined | - | lantern (handR) | face angry | arm hold_out @25.6 s |
| 25.27 | kip | stand | down | hold_out | standing | ahead | angry | - | - | settled after arm hold_out | emote recoil @25.8 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 25.27 | push | 0.00-0.47 | 2.8 % | smootherstep | 0 % | full | action: Wren lunges at Kip | lantern held by wren (3.6, -6.6) lit |

- C12 MOVE_TOO_SHORT: push runs 0.47 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b9s1: full -> medium; n/a (no two characters in both shots); motivated by wren arm hold_out, kip emote recoil, kip face shock, sfx hit**

## b9s1: 25.73-26.47 s, frames 772-793, medium / eye / normal lens

Purpose: impact: dust bursts off Kip. Why: impact: dust bursts off Kip. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 25.73 | kip | stand | down | hold_out | standing | camera | angry | keyed arm/body motion | - | settled after arm hold_out | emote recoil @25.8 s |
| 26.23 | kip | stand / lean_back | stop | stop | standing | camera | shock | emote recoil | - | emote recoil, face shock | face smirk @31.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 25.73 | snap zoom | 0.00-0.25 | 20 % | outCubic | 0 % | medium | impact: dust bursts off Kip | lantern held by wren (3.6, -6.6) lit |
| 26.23 | snap zoom | 0.00-0.25 | 20 % | outCubic | 100 % | medium | impact: dust bursts off Kip | lantern held by wren (3.6, -6.6) lit |

**cut to b9s2: medium -> face; n/a (no two characters in both shots); UNMOTIVATED**

## b9s2: 26.47-28.53 s, frames 794-855, face / eye / normal lens

Purpose: reaction: Kip staggers back, stunned. Why: reaction: Kip staggers back, stunned. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 26.47 | kip | stand / lean_back | stop | stop | standing | camera | shock | emote recoil | - | emote recoil, face shock | face smirk @31.6 s |
| 26.97 | kip | stand | relaxed | relaxed | standing | camera | shock | keyed arm/body motion | - | settled after face shock | face smirk @31.6 s |
| 27.47 | kip | stand | down | down | standing | camera | shock | - | - | settled after face shock | face smirk @31.6 s |
| 27.97 | kip | stand | down | down | standing | camera | shock | - | - | settled after face shock | face smirk @31.6 s |
| 28.47 | kip | stand | down | down | standing | camera | shock | - | - | settled after face shock | face smirk @31.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 26.47 | push | 0.00-2.07 | 3.5 % | smootherstep | 0 % | face | reaction: Kip staggers back, stunned | lantern held by wren (3.6, -6.6) lit |
| 26.97 | push | 0.00-2.07 | 3.5 % | smootherstep | 24 % | face | reaction: Kip staggers back, stunned | lantern held by wren (3.6, -6.6) lit |
| 27.47 | push | 0.00-2.07 | 3.5 % | smootherstep | 48 % | face | reaction: Kip staggers back, stunned | lantern held by wren (3.6, -6.6) lit |
| 27.97 | push | 0.00-2.07 | 3.5 % | smootherstep | 73 % | face | reaction: Kip staggers back, stunned | lantern held by wren (3.6, -6.6) lit |
| 28.47 | push | 0.00-2.07 | 3.5 % | smootherstep | 97 % | face | reaction: Kip staggers back, stunned | lantern held by wren (3.6, -6.6) lit |

**cut to b10s0: face -> wide; n/a (no two characters in both shots); motivated by wren face happy, wren walk, wren aura, sfx rise, cut on wren's walk, new beat (new line)**

## b10s0: 28.53-29.80 s, frames 856-893, wide / eye / normal lens

Purpose: the park in warm golden light; Wren runs in, glowing. Why: the park in warm golden light; Wren runs in, glowing. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 28.53 | wren | stand / lean_fwd | swing (walk) | swing (walk) | running 4.1 steps/s | kip | angry | - | lantern (handR) | run to (2997.0, 1.2) | face worried @32.1 s |
| 29.03 | wren | stand / between (near lean_fwd) | swing (walk) | swing (walk) | running 4.1 steps/s | kip | happy | - | lantern (handR) | run to (2997.0, 1.2) | face worried @32.1 s |
| 29.53 | wren | stand / between (near lean_fwd) | swing (walk) | swing (walk) | running 4.1 steps/s | kip | happy | - | lantern (handR) | run to (2997.0, 1.2) | face worried @32.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 28.53 | push | 0.00-1.27 | 6.0 % | smootherstep | 0 % | wide | the park in warm golden light; Wren runs in, glowing | lantern held by wren (2993.0, 1.2) lit |
| 29.03 | push | 0.00-1.27 | 6.0 % | smootherstep | 39 % | wide | the park in warm golden light; Wren runs in, glowing | lantern held by wren (2993.8, 1.2) lit |
| 29.53 | push | 0.00-1.27 | 6.0 % | smootherstep | 79 % | wide | the park in warm golden light; Wren runs in, glowing | lantern held by wren (2995.1, 1.2) lit |

**cut to b10s1: wide -> face; n/a (no two characters in both shots); motivated by cut on wren's walk**

## b10s1: 29.80-31.60 s, frames 894-947, face / eye / normal lens

Purpose: Wren smiles: she made it. Why: Wren smiles: she made it. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 29.80 | wren | stand / between (near lean_fwd) | swing (walk) | swing (walk) | running 4.1 steps/s | kip | happy | - | lantern (handR) | run to (2997.0, 1.2) | face worried @32.1 s |
| 30.30 | wren | stand / between (near lean_fwd) | swing (walk) | swing (walk) | running 4.1 steps/s | kip | happy | - | lantern (handR) | run to (2997.0, 1.2) | face worried @32.1 s |
| 30.80 | wren | stand | hold_out | hold_out | standing | kip | happy | - | lantern (handR) | settled after aura | face worried @32.1 s |
| 31.30 | wren | stand | hold_out | hold_out | standing | kip | happy | - | lantern (handR) | settled after aura | face worried @32.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 29.80 | push | 0.00-1.80 | 3.5 % | smootherstep | 0 % | face | Wren smiles: she made it | lantern held by wren (2995.8, 1.2) lit |
| 30.30 | push | 0.00-1.80 | 3.5 % | smootherstep | 28 % | face | Wren smiles: she made it | lantern held by wren (2996.9, 1.2) lit |
| 30.80 | push | 0.00-1.80 | 3.5 % | smootherstep | 56 % | face | Wren smiles: she made it | lantern held by wren (2997.0, 1.2) lit |
| 31.30 | push | 0.00-1.80 | 3.5 % | smootherstep | 83 % | face | Wren smiles: she made it | lantern held by wren (2997.0, 1.2) lit |

**cut to b11s0: face -> full; n/a (no two characters in both shots); motivated by kip face smirk, new beat (new line)**

## b11s0: 31.60-32.07 s, frames 948-961, full / low / normal lens

Purpose: Kip is waiting on the path. Why: Kip is waiting on the path. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 31.60 | kip | stand | down | down | standing | wren | shock | - | - | face smirk | face evil_grin @34.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 31.60 | push | 0.00-0.47 | 2.8 % | smootherstep | 0 % | full | Kip is waiting on the path | lantern held by wren (2997.0, 1.2) lit |

- C12 MOVE_TOO_SHORT: push runs 0.47 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b11s1: full -> face; n/a (no two characters in both shots); motivated by wren face worried**

## b11s1: 32.07-34.23 s, frames 962-1026, face / eye / normal lens

Purpose: Wren's smile drops. Why: Wren's smile drops. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 32.07 | wren | stand | hold_out | hold_out | standing | kip | happy | - | lantern (handR) | settled after aura | face worried @32.1 s |
| 32.57 | wren | stand | hold_out | hold_out | standing | kip | worried | - | lantern (handR) | face worried | face terror @34.7 s |
| 33.07 | wren | stand | hold_out | hold_out | standing | kip | worried | - | lantern (handR) | settled after face worried | face terror @34.7 s |
| 33.57 | wren | stand | hold_out | hold_out | standing | kip | worried | - | lantern (handR) | settled after face worried | face terror @34.7 s |
| 34.07 | wren | stand | hold_out | hold_out | standing | kip | worried | - | lantern (handR) | settled after face worried | face terror @34.7 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 32.07 | push | 0.00-2.17 | 3.5 % | smootherstep | 0 % | face | Wren's smile drops | lantern held by wren (2997.0, 1.2) lit |
| 32.57 | push | 0.00-2.17 | 3.5 % | smootherstep | 23 % | face | Wren's smile drops | lantern held by wren (2997.0, 1.2) lit |
| 33.07 | push | 0.00-2.17 | 3.5 % | smootherstep | 46 % | face | Wren's smile drops | lantern held by wren (2997.0, 1.2) lit |
| 33.57 | push | 0.00-2.17 | 3.5 % | smootherstep | 69 % | face | Wren's smile drops | lantern held by wren (2997.0, 1.2) lit |
| 34.07 | push | 0.00-2.17 | 3.5 % | smootherstep | 92 % | face | Wren's smile drops | lantern held by wren (2997.0, 1.2) lit |

**cut to b12s0: face -> medium; n/a (no two characters in both shots); motivated by kip face evil_grin, sfx gust, new beat (new line)**

## b12s0: 34.23-34.70 s, frames 1027-1040, medium / eye / normal lens

Purpose: Kip begins to swell. Why: Kip begins to swell. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 34.23 | kip | stand | down | down | standing | wren | smirk | - | - | face evil_grin | grow @34.7 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 34.23 | push | 0.00-0.47 | 2.8 % | smootherstep | 0 % | medium | Kip begins to swell | lantern held by wren (2997.0, 1.2) lit |

- C12 MOVE_TOO_SHORT: push runs 0.47 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b12s1: medium -> full; n/a (no two characters in both shots); motivated by kip grow, wren face terror, sfx rise, sfx hit**

## b12s1: 34.70-35.37 s, frames 1041-1060, full / low / normal lens

Purpose: low angle at his feet: Kip towers into the sky. Why: low angle at his feet: Kip towers into the sky. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 34.70 | kip | stand | down | down | standing | wren | evil_grin | grow | - | face evil_grin, grow | face evil_grin @37.6 s |
| 35.20 | kip | stand | down | down | standing | wren | evil_grin | grow | - | grow | face evil_grin @37.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 34.70 | push | 0.00-0.67 | 3.5 % | smootherstep | 0 % | full | low angle at his feet: Kip towers into the sky | lantern held by wren (2997.0, 1.2) lit |
| 35.20 | push | 0.00-0.67 | 3.5 % | smootherstep | 75 % | full | low angle at his feet: Kip towers into the sky | lantern held by wren (2997.0, 1.2) lit |

- C12 MOVE_TOO_SHORT: push runs 0.67 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b12s2: full -> face; n/a (no two characters in both shots); motivated by sfx hit**

## b12s2: 35.37-37.60 s, frames 1061-1127, face / high / normal lens

Purpose: Wren stares up in terror. Why: Wren stares up in terror. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 35.37 | wren | stand | hold_out | hold_out | standing | kip | terror | - | lantern (handR) | face terror | face terror @37.6 s |
| 35.87 | wren | stand | hold_out | hold_out | standing | kip | terror | - | lantern (handR) | settled after face terror | face terror @37.6 s |
| 36.37 | wren | stand | hold_out | hold_out | standing | kip | terror | - | lantern (handR) | settled after face terror | face terror @37.6 s |
| 36.87 | wren | stand | hold_out | hold_out | standing | kip | terror | - | lantern (handR) | settled after face terror | face terror @37.6 s |
| 37.37 | wren | stand | hold_out | hold_out | standing | kip | terror | - | lantern (handR) | settled after face terror | face terror @37.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 35.37 | push | 0.00-2.23 | 3.5 % | smootherstep | 0 % | face | Wren stares up in terror | lantern held by wren (2997.0, 1.2) lit |
| 35.87 | push | 0.00-2.23 | 3.5 % | smootherstep | 22 % | face | Wren stares up in terror | lantern held by wren (2997.0, 1.2) lit |
| 36.37 | push | 0.00-2.23 | 3.5 % | smootherstep | 45 % | face | Wren stares up in terror | lantern held by wren (2997.0, 1.2) lit |
| 36.87 | push | 0.00-2.23 | 3.5 % | smootherstep | 67 % | face | Wren stares up in terror | lantern held by wren (2997.0, 1.2) lit |
| 37.37 | push | 0.00-2.23 | 3.5 % | smootherstep | 90 % | face | Wren stares up in terror | lantern held by wren (2997.0, 1.2) lit |

**cut to b13s0: face -> wide; n/a (no two characters in both shots); motivated by kip face evil_grin, wren face terror, sfx gust, new beat (new line)**

## b13s0: 37.60-38.13 s, frames 1128-1143, wide / low / normal lens

Purpose: the giant fills the sky over the park. Why: the giant fills the sky over the park. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 37.60 | kip | stand | down | down | standing | wren | evil_grin | - | - | face evil_grin | hold |
| 38.10 | kip | stand | down | down | standing | wren | evil_grin | - | - | face evil_grin | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 37.60 | arc | 0.00-0.53 | 2.7 deg | smootherstep | 0 % | wide | the giant fills the sky over the park | lantern held by wren (2997.0, 1.2) lit |
| 38.10 | arc | 0.00-0.53 | 2.7 deg | smootherstep | 94 % | wide | the giant fills the sky over the park | lantern held by wren (2997.0, 1.2) lit |

- C12 MOVE_TOO_SHORT: arc runs 0.53 s, under 1.2 s for arc_orbit: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b13s1: wide -> face; n/a (no two characters in both shots); motivated by sfx stinger, sfx hit, flash**

## b13s1: 38.13-40.33 s, frames 1144-1209, face / low / normal lens

Purpose: the giant grins down: he was the storm. Why: the giant grins down: he was the storm. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 38.13 | kip | stand | down | down | standing | wren | evil_grin | - | - | face evil_grin | hold |
| 38.63 | kip | stand | down | down | standing | wren | evil_grin | - | - | settled after face evil_grin | hold |
| 39.13 | kip | stand | down | down | standing | wren | evil_grin | - | - | settled after face evil_grin | hold |
| 39.63 | kip | stand | down | down | standing | wren | evil_grin | - | - | settled after face evil_grin | hold |
| 40.13 | kip | stand | down | down | standing | wren | evil_grin | - | - | settled after face evil_grin | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 38.13 | snap zoom | 0.00-0.25 | 15 % | outCubic | 0 % | face | the giant grins down: he was the storm | lantern held by wren (2997.0, 1.2) lit |
| 38.63 | snap zoom | 0.00-0.25 | 15 % | outCubic | 100 % | face | the giant grins down: he was the storm | lantern held by wren (2997.0, 1.2) lit |
| 39.13 | snap zoom | 0.00-0.25 | 15 % | outCubic | 100 % | face | the giant grins down: he was the storm | lantern held by wren (2997.0, 1.2) lit |
| 39.63 | snap zoom | 0.00-0.25 | 15 % | outCubic | 100 % | face | the giant grins down: he was the storm | lantern held by wren (2997.0, 1.2) lit |
| 40.13 | snap zoom | 0.00-0.25 | 15 % | outCubic | 100 % | face | the giant grins down: he was the storm | lantern held by wren (2997.0, 1.2) lit |

- C12 NO_NEXT: kip's act list ends at 38.47 s, before the shot ends at 40.33 s, and no hold is declared: give kip a next act or write "hold"

**end of film**
