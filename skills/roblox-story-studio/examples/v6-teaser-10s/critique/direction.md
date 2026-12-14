# Direction sheet: Nine O'Clock (Part 1 teaser)

9 shots, keyframes every 0.5 s. Acts resolved: 10. Columns: body = stance / body pose; arms by nearest named pose (anim/poses.json); look = head target within 35 deg.

## b0s0: 0.00-1.53 s, frames 0-45, wide / low / normal lens

Purpose: frame 1: a tall figure in a top hat under the far lamp, holding a lantern. Why: frame 1: a tall figure in a top hat under the far lamp, holding a lantern. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0.00 | lamplighter | stand | down | down | standing | me | sleepy | arm hold_out | lantern (handR) | face sleepy, arm hold_out | hold |
| 0.50 | lamplighter | stand | down | hold_out | standing | me | sleepy | arm hold_out | lantern (handR) | face sleepy, arm hold_out | hold |
| 1.00 | lamplighter | stand | down | hold_out | standing | me | sleepy | - | lantern (handR) | settled after arm hold_out | hold |
| 1.50 | lamplighter | stand | down | hold_out | standing | me | sleepy | - | lantern (handR) | settled after arm hold_out | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 0.00 | snap zoom | 0.00-0.40 | 20 % | outCubic | 0 % | wide | frame 1: a tall figure in a top hat under the far lamp, holding a lantern | lantern held by lamplighter (24.6, -7.4) |
| 0.50 | snap zoom | 0.00-0.40 | 20 % | outCubic | 100 % | wide | frame 1: a tall figure in a top hat under the far lamp, holding a lantern | lantern held by lamplighter (24.6, -7.4) |
| 1.00 | snap zoom | 0.00-0.40 | 20 % | outCubic | 100 % | wide | frame 1: a tall figure in a top hat under the far lamp, holding a lantern | lantern held by lamplighter (24.6, -7.4) |
| 1.50 | snap zoom | 0.00-0.40 | 20 % | outCubic | 100 % | wide | frame 1: a tall figure in a top hat under the far lamp, holding a lantern | lantern held by lamplighter (24.6, -7.4) |

- C12 NO_NEXT: lamplighter's act list ends at 0.90 s, before the shot ends at 1.53 s, and no hold is declared: give lamplighter a next act or write "hold"

**cut to b0s1: wide -> full; n/a (no two characters in both shots); UNMOTIVATED**

## b0s1: 1.53-2.07 s, frames 46-61, full / ground / normal lens

Purpose: he looks down the street: the lamp above him flickers. Why: he looks down the street: the lamp above him flickers. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1.53 | lamplighter | stand | down | hold_out | standing | me | sleepy | - | lantern (handR) | settled after arm hold_out | hold |
| 2.03 | lamplighter | stand | down | hold_out | standing | me | sleepy | - | lantern (handR) | settled after arm hold_out | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 1.53 | push | 0.00-0.53 | 3.2 % | smootherstep | 0 % | full | he looks down the street: the lamp above him flickers | lantern held by lamplighter (24.6, -7.4) |
| 2.03 | push | 0.00-0.53 | 3.2 % | smootherstep | 94 % | full | he looks down the street: the lamp above him flickers | lantern held by lamplighter (24.6, -7.4) |

- C12 MOVE_TOO_SHORT: push runs 0.53 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)
- C12 NO_NEXT: lamplighter's act list ends at 0.90 s, before the shot ends at 2.07 s, and no hold is declared: give lamplighter a next act or write "hold"

**cut to b0s2: full -> landmark; n/a (no two characters in both shots); motivated by sfx thud, sfx stinger**

## b0s2: 2.07-3.17 s, frames 62-94, landmark / low / normal lens

Purpose: the first lamp dies. Why: the first lamp dies. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2.07 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 2.07 | arc | 0.00-1.10 | 5.5 deg | smootherstep | 0 % | landmark | the first lamp dies | lantern held by lamplighter (24.6, -7.4) |
| 2.57 | arc | 0.00-1.10 | 5.5 deg | smootherstep | 45 % | landmark | the first lamp dies | lantern held by lamplighter (24.6, -7.4) |
| 3.07 | arc | 0.00-1.10 | 5.5 deg | smootherstep | 91 % | landmark | the first lamp dies | lantern held by lamplighter (24.6, -7.4) |

- C12 MOVE_TOO_SHORT: arc runs 1.10 s, under 1.2 s for arc_orbit: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b1s0: landmark -> face; n/a (no two characters in both shots); motivated by me face worried, juno face scared, me lookat, juno lookat, new beat (new line)**

## b1s0: 3.17-4.03 s, frames 95-120, face / eye / normal lens

Purpose: he looks up at the street lamps, afraid, and counts. Why: he looks up at the street lamps, afraid, and counts. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3.17 | me | stand | down | down | standing | camera | worried | keyed arm/body motion | - | face worried, lookat | emote gulp @8.0 s |
| 3.67 | me | stand / between (near turn_head) | down | down | standing | lamplighter | worried | - | - | face worried | emote gulp @8.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 3.17 | push | 0.00-0.87 | 3.5 % | smootherstep | 0 % | face | he looks up at the street lamps, afraid, and counts | lantern held by lamplighter (24.6, -7.4) |
| 3.67 | push | 0.00-0.87 | 3.5 % | smootherstep | 58 % | face | he looks up at the street lamps, afraid, and counts | lantern held by lamplighter (24.6, -7.4) |

- C12 MOVE_TOO_SHORT: push runs 0.87 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b1s1: face -> landmark; n/a (no two characters in both shots); motivated by sfx thud**

## b1s1: 4.03-4.90 s, frames 121-146, landmark / low / normal lens

Purpose: the next lamp dies. Why: the next lamp dies. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 4.03 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 4.03 | arc | 0.00-0.87 | 4.3 deg | smootherstep | 0 % | landmark | the next lamp dies | lantern held by lamplighter (24.6, -7.4) |
| 4.53 | arc | 0.00-0.87 | 4.3 deg | smootherstep | 58 % | landmark | the next lamp dies | lantern held by lamplighter (24.6, -7.4) |

- C12 MOVE_TOO_SHORT: arc runs 0.87 s, under 1.2 s for arc_orbit: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b1s2: landmark -> wide; n/a (no two characters in both shots); motivated by sfx thud, sfx stinger**

## b1s2: 4.90-6.20 s, frames 147-185, wide / ground / normal lens

Purpose: two small kids on an empty street as the lamps go out one by one. Why: two small kids on an empty street as the lamps go out one by one. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 4.90 | me | stand / between (near turn_head) | down | down | standing | lamplighter | worried | - | - | settled after lookat | emote gulp @8.0 s |
| 4.90 | juno | stand / between (near turn_head) | down | down | standing | lamplighter | scared | - | - | settled after lookat | arm point @6.2 s |
| 5.40 | me | stand / between (near turn_head) | down | down | standing | lamplighter | worried | - | - | settled after lookat | emote gulp @8.0 s |
| 5.40 | juno | stand / between (near turn_head) | down | down | standing | lamplighter | scared | - | - | settled after lookat | arm point @6.2 s |
| 5.90 | me | stand / between (near turn_head) | down | down | standing | lamplighter | worried | - | - | settled after lookat | emote gulp @8.0 s |
| 5.90 | juno | stand / between (near turn_head) | down | down | standing | lamplighter | scared | - | - | settled after lookat | arm point @6.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 4.90 | arc | 0.00-1.30 | 6.5 deg | smootherstep | 0 % | wide | two small kids on an empty street as the lamps go out one by one | lantern held by lamplighter (24.6, -7.4) |
| 5.40 | arc | 0.00-1.30 | 6.5 deg | smootherstep | 38 % | wide | two small kids on an empty street as the lamps go out one by one | lantern held by lamplighter (24.6, -7.4) |
| 5.90 | arc | 0.00-1.30 | 6.5 deg | smootherstep | 77 % | wide | two small kids on an empty street as the lamps go out one by one | lantern held by lamplighter (24.6, -7.4) |

**cut to b2s0: wide -> face; n/a (no two characters in both shots); motivated by juno arm point, juno face scared, new beat (new line)**

## b2s0: 6.20-7.90 s, frames 186-236, face / eye / normal lens

Purpose: Juno grips his hand, eyes on the dark. Why: Juno grips his hand, eyes on the dark. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 6.20 | juno | stand / between (near turn_head) | down | down | standing | lamplighter | scared | arm point | - | arm point, face scared | hold |
| 6.70 | juno | stand / between (near turn_head) | down | point | standing | lamplighter | scared | arm point | - | arm point, face scared | hold |
| 7.20 | juno | stand / between (near turn_head) | down | point | standing | lamplighter | scared | - | - | settled after face scared | hold |
| 7.70 | juno | stand / between (near turn_head) | down | point | standing | lamplighter | scared | - | - | settled after face scared | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 6.20 | push | 0.00-1.70 | 3.5 % | smootherstep | 0 % | face | Juno grips his hand, eyes on the dark | lantern held by lamplighter (24.6, -7.4) |
| 6.70 | push | 0.00-1.70 | 3.5 % | smootherstep | 29 % | face | Juno grips his hand, eyes on the dark | lantern held by lamplighter (24.6, -7.4) |
| 7.20 | push | 0.00-1.70 | 3.5 % | smootherstep | 59 % | face | Juno grips his hand, eyes on the dark | lantern held by lamplighter (24.6, -7.4) |
| 7.70 | push | 0.00-1.70 | 3.5 % | smootherstep | 88 % | face | Juno grips his hand, eyes on the dark | lantern held by lamplighter (24.6, -7.4) |

- C12 NO_NEXT: juno's act list ends at 7.10 s, before the shot ends at 7.90 s, and no hold is declared: give juno a next act or write "hold"

**cut to b2s1: same size class (face): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by me emote gulp, me face scared**

## b2s1: 7.90-8.50 s, frames 237-254, face / eye / normal lens

Purpose: he freezes: he knows what is behind them. Why: he freezes: he knows what is behind them. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 7.90 | me | stand / between (near turn_head) | down | down | standing | camera | worried | keyed arm/body motion | - | settled after lookat | emote gulp @8.0 s |
| 8.40 | me | stand / between (near turn_head) | down | down | standing | camera | scared | emote gulp | - | emote gulp, face scared | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 7.90 | push | 0.00-0.60 | 3.5 % | smootherstep | 0 % | face | he freezes: he knows what is behind them | lantern held by lamplighter (24.6, -7.4) |
| 8.40 | push | 0.00-0.60 | 3.5 % | smootherstep | 83 % | face | he freezes: he knows what is behind them | lantern held by lamplighter (24.6, -7.4) |

- C12 MOVE_TOO_SHORT: push runs 0.60 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b2s2: face -> landmark; n/a (no two characters in both shots); motivated by sfx thud, sfx stinger**

## b2s2: 8.50-10.20 s, frames 255-305, landmark / low / normal lens

Purpose: the lamp above them goes out. Why: the lamp above them goes out. Move: arc (auto, not directed); hold: true.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 8.50 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 8.50 | arc | 0.00-1.70 | 7.0 deg | smootherstep | 0 % | landmark | the lamp above them goes out | lantern held by lamplighter (24.6, -7.4) |
| 9.00 | arc | 0.00-1.70 | 7.0 deg | smootherstep | 29 % | landmark | the lamp above them goes out | lantern held by lamplighter (24.6, -7.4) |
| 9.50 | arc | 0.00-1.70 | 7.0 deg | smootherstep | 59 % | landmark | the lamp above them goes out | lantern held by lamplighter (24.6, -7.4) |
| 10.00 | arc | 0.00-1.70 | 7.0 deg | smootherstep | 88 % | landmark | the lamp above them goes out | lantern held by lamplighter (24.6, -7.4) |

**end of film**
