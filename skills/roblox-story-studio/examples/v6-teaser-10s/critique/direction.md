# Direction sheet: Nine O'Clock (Part 1 teaser)

8 shots, keyframes every 0.5 s. Acts resolved: 12. Columns: body = stance / body pose; arms by nearest named pose (anim/poses.json); look = head target within 35 deg.

## b0s0: 0.00-1.53 s, frames 0-45, wide / low / normal lens

Purpose: frame 1: a tall figure in a top hat under the far lamp, holding a lantern. Why: frame 1: a tall figure in a top hat under the far lamp, holding a lantern. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0.00 | lamplighter | stand | down | down | standing | me | sleepy | arm hold_out | lantern (handR) | face sleepy, arm hold_out | walk @3.1 s |
| 0.00 | me | stand | down | down | standing | ahead | worried | - | - | idle | face worried @3.1 s |
| 0.00 | juno | stand | down | down | standing | ahead | scared | - | - | idle | face scared @3.1 s |
| 0.50 | lamplighter | stand | down | hold_out | standing | me | sleepy | arm hold_out | lantern (handR) | face sleepy, arm hold_out | walk @3.1 s |
| 0.50 | me | stand | down | down | standing | ahead | worried | - | - | idle | face worried @3.1 s |
| 0.50 | juno | stand | down | down | standing | ahead | scared | - | - | idle | face scared @3.1 s |
| 1.00 | lamplighter | stand | down | hold_out | standing | me | sleepy | - | lantern (handR) | settled after arm hold_out | walk @3.1 s |
| 1.00 | me | stand | down | down | standing | ahead | worried | - | - | idle | face worried @3.1 s |
| 1.00 | juno | stand | down | down | standing | ahead | scared | - | - | idle | face scared @3.1 s |
| 1.50 | lamplighter | stand | down | hold_out | standing | me | sleepy | - | lantern (handR) | settled after arm hold_out | walk @3.1 s |
| 1.50 | me | stand | down | down | standing | ahead | worried | - | - | idle | face worried @3.1 s |
| 1.50 | juno | stand | down | down | standing | ahead | scared | - | - | idle | face scared @3.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 0.00 | snap zoom | 0.00-0.40 | 20 % | outCubic | 0 % | wide | frame 1: a tall figure in a top hat under the far lamp, holding a lantern | lantern held by lamplighter (24.6, -7.4) |
| 0.50 | snap zoom | 0.00-0.40 | 20 % | outCubic | 100 % | wide | frame 1: a tall figure in a top hat under the far lamp, holding a lantern | lantern held by lamplighter (24.6, -7.4) |
| 1.00 | snap zoom | 0.00-0.40 | 20 % | outCubic | 100 % | wide | frame 1: a tall figure in a top hat under the far lamp, holding a lantern | lantern held by lamplighter (24.6, -7.4) |
| 1.50 | snap zoom | 0.00-0.40 | 20 % | outCubic | 100 % | wide | frame 1: a tall figure in a top hat under the far lamp, holding a lantern | lantern held by lamplighter (24.6, -7.4) |

**cut to b0s1: wide -> full; n/a (no two characters in both shots); UNMOTIVATED**

## b0s1: 1.53-2.07 s, frames 46-61, full / ground / normal lens

Purpose: he looks down the street: the lamp above him flickers. Why: he looks down the street: the lamp above him flickers. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1.53 | lamplighter | stand | down | hold_out | standing | me | sleepy | - | lantern (handR) | settled after arm hold_out | walk @3.1 s |
| 2.03 | lamplighter | stand | down | hold_out | standing | me | sleepy | - | lantern (handR) | settled after arm hold_out | walk @3.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 1.53 | push | 0.00-0.53 | 3.2 % | smootherstep | 0 % | full | he looks down the street: the lamp above him flickers | lantern held by lamplighter (24.6, -7.4) |
| 2.03 | push | 0.00-0.53 | 3.2 % | smootherstep | 94 % | full | he looks down the street: the lamp above him flickers | lantern held by lamplighter (24.6, -7.4) |

- C12 MOVE_TOO_SHORT: push runs 0.53 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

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

**cut to b1s0: landmark -> full; n/a (no two characters in both shots); motivated by me face worried, juno face scared, me lookat, juno lookat, lamplighter walk, cut on lamplighter's walk, new beat (new line)**

## b1s0: 3.17-5.40 s, frames 95-161, full / low / normal lens

Purpose: he walks toward the kids under the dying lamps, tall in the dark. Why: he walks toward the kids under the dying lamps, tall in the dark. Move: follow.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3.17 | lamplighter | stand | swing (walk) | swing (walk) | walking 4.1 steps/s | me | sleepy | - | lantern (handR) | walk to (14.5, -7.4) | walk @6.6 s |
| 3.67 | lamplighter | stand / between (near stand) | swing (walk) | swing (walk) | walking 4.1 steps/s | me | sleepy | - | lantern (handR) | walk to (14.5, -7.4) | walk @6.6 s |
| 4.17 | lamplighter | stand / between (near stand) | swing (walk) | swing (walk) | walking 4.1 steps/s | me | sleepy | - | lantern (handR) | walk to (14.5, -7.4) | walk @6.6 s |
| 4.67 | lamplighter | stand / between (near stand) | swing (walk) | swing (walk) | walking 4.1 steps/s | me | sleepy | - | lantern (handR) | walk to (14.5, -7.4) | walk @6.6 s |
| 5.17 | lamplighter | stand / between (near stand) | swing (walk) | swing (walk) | walking 4.1 steps/s | me | sleepy | - | lantern (handR) | walk to (14.5, -7.4) | walk @6.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 3.17 | follow | 0.00-2.23 | tracks subject | tracks subject | 0 % | full | he walks toward the kids under the dying lamps, tall in the dark | lantern held by lamplighter (24.6, -7.4) |
| 3.67 | follow | 0.00-2.23 | tracks subject | tracks subject | 22 % | full | he walks toward the kids under the dying lamps, tall in the dark | lantern held by lamplighter (23.5, -7.4) |
| 4.17 | follow | 0.00-2.23 | tracks subject | tracks subject | 45 % | full | he walks toward the kids under the dying lamps, tall in the dark | lantern held by lamplighter (21.7, -7.4) |
| 4.67 | follow | 0.00-2.23 | tracks subject | tracks subject | 67 % | full | he walks toward the kids under the dying lamps, tall in the dark | lantern held by lamplighter (19.9, -7.4) |
| 5.17 | follow | 0.00-2.23 | tracks subject | tracks subject | 90 % | full | he walks toward the kids under the dying lamps, tall in the dark | lantern held by lamplighter (18.1, -7.4) |

**cut to b1s1: full -> wide; n/a (no two characters in both shots); motivated by sfx thud, sfx stinger, cut on lamplighter's walk**

## b1s1: 5.40-6.60 s, frames 162-197, wide / ground / normal lens

Purpose: two small kids on an empty street as the lamps go out. Why: two small kids on an empty street as the lamps go out. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 5.40 | me | stand / between (near turn_head) | down | down | standing | lamplighter | worried | - | - | settled after lookat | emote gulp @8.3 s |
| 5.40 | juno | stand / between (near turn_head) | down | down | standing | lamplighter | scared | - | - | settled after lookat | arm point @6.6 s |
| 5.90 | me | stand / between (near turn_head) | down | down | standing | lamplighter | worried | - | - | settled after lookat | emote gulp @8.3 s |
| 5.90 | juno | stand / between (near turn_head) | down | down | standing | lamplighter | scared | - | - | settled after lookat | arm point @6.6 s |
| 6.40 | me | stand / between (near turn_head) | down | down | standing | lamplighter | worried | - | - | settled after lookat | emote gulp @8.3 s |
| 6.40 | juno | stand / between (near turn_head) | down | down | standing | lamplighter | scared | - | - | settled after lookat | arm point @6.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 5.40 | arc | 0.00-1.20 | 6.0 deg | smootherstep | 0 % | wide | two small kids on an empty street as the lamps go out | lantern held by lamplighter (17.2, -7.4) |
| 5.90 | arc | 0.00-1.20 | 6.0 deg | smootherstep | 42 % | wide | two small kids on an empty street as the lamps go out | lantern held by lamplighter (15.4, -7.4) |
| 6.40 | arc | 0.00-1.20 | 6.0 deg | smootherstep | 83 % | wide | two small kids on an empty street as the lamps go out | lantern held by lamplighter (14.5, -7.4) |

- C12 MOVE_TOO_SHORT: arc runs 1.20 s, under 1.2 s for arc_orbit: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b2s0: wide -> face; n/a (no two characters in both shots); motivated by lamplighter walk, juno arm point, juno face scared, cut on lamplighter's walk, new beat (new line)**

## b2s0: 6.60-8.30 s, frames 198-248, face / eye / normal lens

Purpose: Juno grips his hand, eyes on the dark. Why: Juno grips his hand, eyes on the dark. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 6.60 | juno | stand / between (near turn_head) | down | down | standing | lamplighter | scared | arm point | - | arm point, face scared | hold |
| 7.10 | juno | stand / between (near turn_head) | down | point | standing | lamplighter | scared | arm point | - | arm point, face scared | hold |
| 7.60 | juno | stand / between (near turn_head) | down | point | standing | lamplighter | scared | - | - | settled after face scared | hold |
| 8.10 | juno | stand / between (near turn_head) | down | point | standing | lamplighter | scared | - | - | settled after face scared | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 6.60 | push | 0.00-1.70 | 3.5 % | smootherstep | 0 % | face | Juno grips his hand, eyes on the dark | lantern held by lamplighter (14.5, -7.4) |
| 7.10 | push | 0.00-1.70 | 3.5 % | smootherstep | 29 % | face | Juno grips his hand, eyes on the dark | lantern held by lamplighter (13.2, -7.4) |
| 7.60 | push | 0.00-1.70 | 3.5 % | smootherstep | 59 % | face | Juno grips his hand, eyes on the dark | lantern held by lamplighter (11.1, -7.4) |
| 8.10 | push | 0.00-1.70 | 3.5 % | smootherstep | 88 % | face | Juno grips his hand, eyes on the dark | lantern held by lamplighter (9.0, -7.4) |

- C12 NO_NEXT: juno's act list ends at 7.48 s, before the shot ends at 8.30 s, and no hold is declared: give juno a next act or write "hold"

**cut to b2s1: same size class (face): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by me emote gulp, me face scared, cut on lamplighter's walk**

## b2s1: 8.30-8.90 s, frames 249-266, face / eye / normal lens

Purpose: he freezes: he knows what is behind them. Why: he freezes: he knows what is behind them. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 8.30 | me | stand / between (near turn_head) | down | down | standing | camera | worried | keyed arm/body motion | - | settled after lookat | emote gulp @8.3 s |
| 8.80 | me | stand / between (near turn_head) | down | down | standing | camera | scared | emote gulp | - | emote gulp, face scared | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 8.30 | push | 0.00-0.60 | 3.5 % | smootherstep | 0 % | face | he freezes: he knows what is behind them | lantern held by lamplighter (8.1, -7.4) |
| 8.80 | push | 0.00-0.60 | 3.5 % | smootherstep | 83 % | face | he freezes: he knows what is behind them | lantern held by lamplighter (6.0, -7.4) |

- C12 MOVE_TOO_SHORT: push runs 0.60 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b2s2: face -> full; n/a (no two characters in both shots); motivated by sfx thud, sfx stinger, cut on lamplighter's walk**

## b2s2: 8.90-10.57 s, frames 267-316, full / low / normal lens

Purpose: the last lamp goes out, the lamplighter looms right behind them. Why: the last lamp goes out, the lamplighter looms right behind them. Move: push (auto, not directed); hold: true.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 8.90 | lamplighter | stand / between (near stand) | swing (walk) | swing (walk) | walking 4.7 steps/s | juno | sleepy | - | lantern (handR) | walk to (1.0, -7.4) | hold |
| 9.40 | lamplighter | stand | swing (walk) | swing (walk) | walking 4.7 steps/s | me | sleepy | - | lantern (handR) | walk to (1.0, -7.4) | hold |
| 9.90 | lamplighter | stand / between (near stand) | swing (walk) | swing (walk) | walking 4.7 steps/s | me | sleepy | - | lantern (handR) | walk to (1.0, -7.4) | hold |
| 10.40 | lamplighter | stand | down | hold_out | standing | me | sleepy | - | lantern (handR) | settled after walk | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 8.90 | push | 0.00-1.67 | 3.0 % | smootherstep | 0 % | full | the last lamp goes out, the lamplighter looms right behind them | lantern held by lamplighter (5.6, -7.4) |
| 9.40 | push | 0.00-1.67 | 3.0 % | smootherstep | 30 % | full | the last lamp goes out, the lamplighter looms right behind them | lantern held by lamplighter (3.5, -7.4) |
| 9.90 | push | 0.00-1.67 | 3.0 % | smootherstep | 60 % | full | the last lamp goes out, the lamplighter looms right behind them | lantern held by lamplighter (1.5, -7.4) |
| 10.40 | push | 0.00-1.67 | 3.0 % | smootherstep | 90 % | full | the last lamp goes out, the lamplighter looms right behind them | lantern held by lamplighter (1.0, -7.4) |

**end of film**
