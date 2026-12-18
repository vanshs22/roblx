# Direction sheet: Night Lamps, Part 1

18 shots, keyframes every 0.5 s. Acts resolved: 23. Columns: body = stance / body pose; arms by nearest named pose (anim/poses.json); look = head target within 35 deg.

## b0s0: 0.00-1.10 s, frames 0-32, wide / low / normal lens

Purpose: frame 1: a tall dark figure under the far lamp, which flickers. Why: frame 1: a tall dark figure under the far lamp, which flickers. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0.00 | lamplighter | stand | down | down | standing | me | sleepy | arm hold_out | lantern (handR), hat (head) | face sleepy, arm hold_out | hold |
| 0.50 | lamplighter | stand | down | hold_out | standing | me | sleepy | arm hold_out | lantern (handR), hat (head) | face sleepy, arm hold_out | hold |
| 1.00 | lamplighter | stand | down | hold_out | standing | me | sleepy | - | lantern (handR), hat (head) | settled after arm hold_out | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 0.00 | snap zoom | 0.00-0.40 | 20 % | outCubic | 0 % | wide | frame 1: a tall dark figure under the far lamp, which flickers | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 0.50 | snap zoom | 0.00-0.40 | 20 % | outCubic | 100 % | wide | frame 1: a tall dark figure under the far lamp, which flickers | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 1.00 | snap zoom | 0.00-0.40 | 20 % | outCubic | 100 % | wide | frame 1: a tall dark figure under the far lamp, which flickers | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |

- C12 NO_NEXT: lamplighter's act list ends at 0.90 s, before the shot ends at 1.10 s, and no hold is declared: give lamplighter a next act or write "hold"

**cut to b0s1: wide -> landmark; n/a (no two characters in both shots); UNMOTIVATED**

## b0s1: 1.10-3.10 s, frames 33-92, landmark / low / normal lens

Purpose: the row of streetlights. Why: the row of streetlights. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1.10 | juno | stand | down | down | standing | camera | worried | - | - | settled after face worried | emote gulp @3.7 s |
| 1.10 | me | stand | down | down | standing | camera | scared | - | - | idle | emote freeze @4.2 s |
| 1.60 | juno | stand | down | down | standing | camera | worried | - | - | settled after face worried | emote gulp @3.7 s |
| 1.60 | me | stand | down | down | standing | camera | scared | - | - | idle | emote freeze @4.2 s |
| 2.10 | juno | stand | down | down | standing | camera | worried | - | - | settled after face worried | emote gulp @3.7 s |
| 2.10 | me | stand | down | down | standing | camera | scared | - | - | idle | emote freeze @4.2 s |
| 2.60 | juno | stand | down | down | standing | camera | worried | - | - | settled after face worried | emote gulp @3.7 s |
| 2.60 | me | stand | down | down | standing | camera | scared | - | - | idle | emote freeze @4.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 1.10 | arc | 0.00-2.00 | 7.0 deg | smootherstep | 0 % | landmark | the row of streetlights | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 1.60 | arc | 0.00-2.00 | 7.0 deg | smootherstep | 25 % | landmark | the row of streetlights | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 2.10 | arc | 0.00-2.00 | 7.0 deg | smootherstep | 50 % | landmark | the row of streetlights | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 2.60 | arc | 0.00-2.00 | 7.0 deg | smootherstep | 75 % | landmark | the row of streetlights | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |

**cut to b0s2: landmark -> full; n/a (no two characters in both shots); UNMOTIVATED**

## b0s2: 3.10-6.23 s, frames 93-186, full / eye / normal lens

Purpose: a child looks up at the lamp, afraid. Why: a child looks up at the lamp, afraid. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3.10 | juno | stand | down | down | standing | camera | worried | - | - | settled after face worried | emote gulp @3.7 s |
| 3.60 | juno | stand | down | down | standing | camera | worried | keyed arm/body motion | - | settled after face worried | emote gulp @3.7 s |
| 4.10 | juno | stand | down | down | standing | camera | worried | emote gulp | - | emote gulp | face worried @15.2 s |
| 4.60 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 5.10 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 5.60 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 6.10 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 3.10 | push | 0.00-3.13 | 3.5 % | smootherstep | 0 % | full | a child looks up at the lamp, afraid | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 3.60 | push | 0.00-3.13 | 3.5 % | smootherstep | 16 % | full | a child looks up at the lamp, afraid | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 4.10 | push | 0.00-3.13 | 3.5 % | smootherstep | 32 % | full | a child looks up at the lamp, afraid | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 4.60 | push | 0.00-3.13 | 3.5 % | smootherstep | 48 % | full | a child looks up at the lamp, afraid | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 5.10 | push | 0.00-3.13 | 3.5 % | smootherstep | 64 % | full | a child looks up at the lamp, afraid | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 5.60 | push | 0.00-3.13 | 3.5 % | smootherstep | 80 % | full | a child looks up at the lamp, afraid | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 6.10 | push | 0.00-3.13 | 3.5 % | smootherstep | 96 % | full | a child looks up at the lamp, afraid | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |

- C12 MOVE_UNDECIDED: 3.1 s shot with an auto push and no declared hold: decide the move (camera_moves.json) or write "hold": "<why>"
- C12 BODY_FROZEN: juno holds one pose (stand/down/down/standing) with no gesture for 10.3 s from 4.75 s while speaking or listening (limit 3 s): add an emote, a shift, a look

**cut to b1s0: full -> wide; n/a (no two characters in both shots); motivated by me emote think, sfx pop, new beat (new line)**

## b1s0: 6.23-8.00 s, frames 187-239, wide / eye / normal lens

Purpose: nine o'clock: two small kids on an empty street. Why: nine o'clock: two small kids on an empty street. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 6.23 | me | stand | down | down | standing | ahead | scared | emote think | - | emote think | face smile @19.1 s |
| 6.23 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 6.73 | me | stand / tilt | down | on_chin | standing | camera | thinking | emote think | - | emote think | face smile @19.1 s |
| 6.73 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 7.23 | me | stand / tilt | down | on_chin | standing | camera | thinking | emote think | - | emote think | face smile @19.1 s |
| 7.23 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 7.73 | me | stand | down | down | standing | camera | thinking | keyed arm/body motion | - | settled after emote think | face smile @19.1 s |
| 7.73 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 6.23 | arc | 0.00-1.77 | 7.0 deg | smootherstep | 0 % | wide | nine o'clock: two small kids on an empty street | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 6.73 | arc | 0.00-1.77 | 7.0 deg | smootherstep | 28 % | wide | nine o'clock: two small kids on an empty street | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 7.23 | arc | 0.00-1.77 | 7.0 deg | smootherstep | 57 % | wide | nine o'clock: two small kids on an empty street | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 7.73 | arc | 0.00-1.77 | 7.0 deg | smootherstep | 85 % | wide | nine o'clock: two small kids on an empty street | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |

**cut to b1s1: wide -> landmark; same side of the me-juno line; UNMOTIVATED**

## b1s1: 8.00-9.40 s, frames 240-281, landmark / low / normal lens

Purpose: the first lamp goes dark. Why: the first lamp goes dark. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 8.00 | me | stand | down | down | standing | camera | thinking | keyed arm/body motion | - | settled after emote think | face smile @19.1 s |
| 8.00 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 8.50 | me | stand | down | down | standing | camera | thinking | - | - | settled after emote think | face smile @19.1 s |
| 8.50 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 9.00 | me | stand | down | down | standing | camera | thinking | - | - | settled after emote think | face smile @19.1 s |
| 9.00 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 8.00 | arc | 0.00-1.40 | 7.0 deg | smootherstep | 0 % | landmark | the first lamp goes dark | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 8.50 | arc | 0.00-1.40 | 7.0 deg | smootherstep | 36 % | landmark | the first lamp goes dark | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 9.00 | arc | 0.00-1.40 | 7.0 deg | smootherstep | 71 % | landmark | the first lamp goes dark | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |

- C12 BODY_FROZEN: me holds one pose (stand/down/down/standing) with no gesture for 7.0 s from 8.25 s while speaking or listening (limit 3 s): add an emote, a shift, a look

**cut to b1s2: same size class (landmark): jump-cut risk unless the angle changes; same side of the me-juno line; UNMOTIVATED**

## b1s2: 9.40-10.73 s, frames 282-321, landmark / low / normal lens

Purpose: then the next. Why: then the next. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 9.40 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 9.40 | me | stand | down | down | standing | ahead | thinking | - | - | settled after emote think | face smile @19.1 s |
| 9.90 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 9.90 | me | stand | down | down | standing | ahead | thinking | - | - | settled after emote think | face smile @19.1 s |
| 10.40 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 10.40 | me | stand | down | down | standing | camera | thinking | - | - | settled after emote think | face smile @19.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 9.40 | arc | 0.00-1.33 | 6.7 deg | smootherstep | 0 % | landmark | then the next | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 9.90 | arc | 0.00-1.33 | 6.7 deg | smootherstep | 38 % | landmark | then the next | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 10.40 | arc | 0.00-1.33 | 6.7 deg | smootherstep | 75 % | landmark | then the next | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |

**cut to b1s3: same size class (landmark): jump-cut risk unless the angle changes; same side of the juno-me line; motivated by sfx thud**

## b1s3: 10.73-12.20 s, frames 322-365, landmark / low / normal lens

Purpose: then the next. Why: then the next. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 10.73 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 10.73 | me | stand | down | down | standing | camera | thinking | - | - | settled after emote think | face smile @19.1 s |
| 11.23 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 11.23 | me | stand | down | down | standing | camera | thinking | - | - | settled after emote think | face smile @19.1 s |
| 11.73 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 11.73 | me | stand | down | down | standing | camera | thinking | - | - | settled after emote think | face smile @19.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 10.73 | arc | 0.00-1.47 | 7.0 deg | smootherstep | 0 % | landmark | then the next | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 11.23 | arc | 0.00-1.47 | 7.0 deg | smootherstep | 34 % | landmark | then the next | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 11.73 | arc | 0.00-1.47 | 7.0 deg | smootherstep | 68 % | landmark | then the next | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |

**cut to b2s0: same size class (landmark): jump-cut risk unless the angle changes; same side of the juno-me line; motivated by sfx pop, sfx creak, new beat (new line)**

## b2s0: 12.20-15.10 s, frames 366-452, landmark / eye / normal lens

Purpose: a door shuts and its lock turns: every door in town. Why: a door shuts and its lock turns: every door in town. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 12.20 | juno | stand | down | down | standing | ahead | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 12.20 | me | stand | down | down | standing | ahead | thinking | - | - | settled after emote think | face smile @19.1 s |
| 12.70 | juno | stand | down | down | standing | ahead | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 12.70 | me | stand | down | down | standing | ahead | thinking | - | - | settled after emote think | face smile @19.1 s |
| 13.20 | juno | stand | down | down | standing | ahead | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 13.20 | me | stand | down | down | standing | ahead | thinking | - | - | settled after emote think | face smile @19.1 s |
| 13.70 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 13.70 | me | stand | down | down | standing | ahead | thinking | - | - | settled after emote think | face smile @19.1 s |
| 14.20 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 14.20 | me | stand | down | down | standing | ahead | thinking | - | - | settled after emote think | face smile @19.1 s |
| 14.70 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | face worried @15.2 s |
| 14.70 | me | stand | down | down | standing | camera | thinking | - | - | settled after emote think | face smile @19.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 12.20 | arc | 0.00-2.90 | 7.0 deg | smootherstep | 0 % | landmark | a door shuts and its lock turns: every door in town | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 12.70 | arc | 0.00-2.90 | 7.0 deg | smootherstep | 17 % | landmark | a door shuts and its lock turns: every door in town | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 13.20 | arc | 0.00-2.90 | 7.0 deg | smootherstep | 34 % | landmark | a door shuts and its lock turns: every door in town | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 13.70 | arc | 0.00-2.90 | 7.0 deg | smootherstep | 52 % | landmark | a door shuts and its lock turns: every door in town | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 14.20 | arc | 0.00-2.90 | 7.0 deg | smootherstep | 69 % | landmark | a door shuts and its lock turns: every door in town | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 14.70 | arc | 0.00-2.90 | 7.0 deg | smootherstep | 86 % | landmark | a door shuts and its lock turns: every door in town | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |

- C12 MOVE_UNDECIDED: 2.9 s shot with an auto arc and no declared hold: decide the move (camera_moves.json) or write "hold": "<why>"

**cut to b2s1: landmark -> full; n/a (no two characters in both shots); motivated by juno face worried, juno emote gulp**

## b2s1: 15.10-16.53 s, frames 453-495, full / eye / normal lens

Purpose: she looks along the empty street, afraid. Why: she looks along the empty street, afraid. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 15.10 | juno | stand | down | down | standing | camera | worried | keyed arm/body motion | - | settled after emote gulp | face worried @15.2 s |
| 15.60 | juno | stand | down | down | standing | camera | worried | emote gulp | - | face worried, emote gulp | emote shock @16.6 s |
| 16.10 | juno | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | emote shock @16.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 15.10 | push | 0.00-1.43 | 3.5 % | smootherstep | 0 % | full | she looks along the empty street, afraid | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 15.60 | push | 0.00-1.43 | 3.5 % | smootherstep | 35 % | full | she looks along the empty street, afraid | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 16.10 | push | 0.00-1.43 | 3.5 % | smootherstep | 70 % | full | she looks along the empty street, afraid | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |

**cut to b2s2: full -> landmark; n/a (no two characters in both shots); motivated by juno emote shock, sfx pop**

## b2s2: 16.53-19.17 s, frames 496-574, landmark / low / normal lens

Purpose: what walks in the dark: a lamp flickers. Why: what walks in the dark: a lamp flickers. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 16.53 | juno | stand | down | down | standing | camera | worried | keyed arm/body motion | - | settled after emote gulp | emote shock @16.6 s |
| 16.53 | me | stand | down | down | standing | ahead | thinking | - | - | settled after emote think | face smile @19.1 s |
| 17.03 | juno | stand / stagger | up | up | standing | camera | shock | emote shock | - | emote shock | face happy @19.1 s |
| 17.03 | me | stand | down | down | standing | ahead | thinking | - | - | settled after emote think | face smile @19.1 s |
| 17.53 | juno | stand | shrug | shrug | standing | camera | shock | keyed arm/body motion | - | settled after emote shock | face happy @19.1 s |
| 17.53 | me | stand | down | down | standing | ahead | thinking | - | - | settled after emote think | face smile @19.1 s |
| 18.03 | juno | stand | down | down | standing | camera | shock | - | - | settled after emote shock | face happy @19.1 s |
| 18.03 | me | stand | down | down | standing | camera | thinking | - | - | settled after emote think | face smile @19.1 s |
| 18.53 | juno | stand | down | down | standing | camera | shock | - | - | settled after emote shock | face happy @19.1 s |
| 18.53 | me | stand | down | down | standing | camera | thinking | - | - | settled after emote think | face smile @19.1 s |
| 19.03 | juno | stand | down | down | standing | camera | shock | keyed arm/body motion | - | settled after emote shock | face happy @19.1 s |
| 19.03 | me | stand | down | down | standing | camera | thinking | - | - | settled after emote think | face smile @19.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 16.53 | arc | 0.00-2.63 | 7.0 deg | smootherstep | 0 % | landmark | what walks in the dark: a lamp flickers | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 17.03 | arc | 0.00-2.63 | 7.0 deg | smootherstep | 19 % | landmark | what walks in the dark: a lamp flickers | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 17.53 | arc | 0.00-2.63 | 7.0 deg | smootherstep | 38 % | landmark | what walks in the dark: a lamp flickers | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 18.03 | arc | 0.00-2.63 | 7.0 deg | smootherstep | 57 % | landmark | what walks in the dark: a lamp flickers | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 18.53 | arc | 0.00-2.63 | 7.0 deg | smootherstep | 76 % | landmark | what walks in the dark: a lamp flickers | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 19.03 | arc | 0.00-2.63 | 7.0 deg | smootherstep | 95 % | landmark | what walks in the dark: a lamp flickers | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |

- C12 MOVE_UNDECIDED: 2.6 s shot with an auto arc and no declared hold: decide the move (camera_moves.json) or write "hold": "<why>"

**cut to b3s0: landmark -> full; n/a (no two characters in both shots); motivated by juno face happy, juno emote nod, me face smile, new beat (new line)**

## b3s0: 19.17-21.50 s, frames 575-644, full / eye / normal lens

Purpose: Juno, seven years old, bright and small. Why: Juno, seven years old, bright and small. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 19.17 | juno | stand | down | down | standing | camera | shock | emote nod | - | face happy, emote nod | arm point @21.6 s |
| 19.67 | juno | stand / look_down | down | down | standing | camera (down) | happy | emote nod | - | face happy, emote nod | arm point @21.6 s |
| 20.17 | juno | stand | down | down | standing | camera | happy | - | - | settled after emote nod | arm point @21.6 s |
| 20.67 | juno | stand | down | down | standing | camera | happy | - | - | settled after emote nod | arm point @21.6 s |
| 21.17 | juno | stand | down | down | standing | camera | happy | - | - | settled after emote nod | arm point @21.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 19.17 | push | 0.00-2.33 | 3.5 % | smootherstep | 0 % | full | Juno, seven years old, bright and small | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 19.67 | push | 0.00-2.33 | 3.5 % | smootherstep | 21 % | full | Juno, seven years old, bright and small | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 20.17 | push | 0.00-2.33 | 3.5 % | smootherstep | 43 % | full | Juno, seven years old, bright and small | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 20.67 | push | 0.00-2.33 | 3.5 % | smootherstep | 64 % | full | Juno, seven years old, bright and small | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 21.17 | push | 0.00-2.33 | 3.5 % | smootherstep | 86 % | full | Juno, seven years old, bright and small | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |

**cut to b3s1: full -> face; n/a (no two characters in both shots); motivated by juno arm point**

## b3s1: 21.50-22.37 s, frames 645-670, face / eye / normal lens

Purpose: she counts out loud, pointing at the lamps. Why: she counts out loud, pointing at the lamps. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 21.50 | juno | stand | down | down | standing | camera | happy | keyed arm/body motion | - | settled after emote nod | arm point @21.6 s |
| 22.00 | juno | stand | down | forward | standing | camera | happy | arm point | - | arm point | emote point @24.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 21.50 | push | 0.00-0.87 | 3.5 % | smootherstep | 0 % | face | she counts out loud, pointing at the lamps | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 22.00 | push | 0.00-0.87 | 3.5 % | smootherstep | 58 % | face | she counts out loud, pointing at the lamps | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |

- C12 MOVE_TOO_SHORT: push runs 0.87 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b3s2: face -> landmark; n/a (no two characters in both shots); UNMOTIVATED**

## b3s2: 22.37-24.27 s, frames 671-727, landmark / low / normal lens

Purpose: the lamps she counts. Why: the lamps she counts. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 22.37 | juno | stand | down | point | standing | camera | happy | arm point | - | arm point | emote point @24.3 s |
| 22.37 | me | stand | down | down | standing | ahead | smile | - | - | settled after face smile | stance sit @24.2 s |
| 22.87 | juno | stand | down | point | standing | camera | happy | - | - | settled after arm point | emote point @24.3 s |
| 22.87 | me | stand | down | down | standing | ahead | smile | - | - | settled after face smile | stance sit @24.2 s |
| 23.37 | juno | stand | down | point | standing | camera | happy | - | - | settled after arm point | emote point @24.3 s |
| 23.37 | me | stand | down | down | standing | camera | smile | - | - | settled after face smile | stance sit @24.2 s |
| 23.87 | juno | stand | down | point | standing | camera | happy | - | - | settled after arm point | emote point @24.3 s |
| 23.87 | me | stand | down | down | standing | camera | smile | - | - | settled after face smile | stance sit @24.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 22.37 | arc | 0.00-1.90 | 7.0 deg | smootherstep | 0 % | landmark | the lamps she counts | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 22.87 | arc | 0.00-1.90 | 7.0 deg | smootherstep | 26 % | landmark | the lamps she counts | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 23.37 | arc | 0.00-1.90 | 7.0 deg | smootherstep | 53 % | landmark | the lamps she counts | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 23.87 | arc | 0.00-1.90 | 7.0 deg | smootherstep | 79 % | landmark | the lamps she counts | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |

**cut to b4s0: landmark -> wide; CROSSES the juno-me line; motivated by me stance sit, me face smile, me arm shrug, juno emote point, new beat (new line)**

## b4s0: 24.27-25.37 s, frames 728-760, wide / eye / normal lens

Purpose: the park at dusk: he sits on the bench by the pond, she tugs him to go. Why: the park at dusk: he sits on the bench by the pond, she tugs him to go. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 24.27 | me | sit | down | down | sitting | ahead | smile | arm shrug, arm shrug | - | face smile, arm shrug, arm shrug | emote shake_head @25.4 s |
| 24.27 | juno | stand | down | point | standing | lamplighter | happy | keyed arm/body motion | - | settled after arm point | emote point @24.3 s |
| 24.77 | me | sit | shrug | shrug | sitting | ahead | smile | arm shrug, arm shrug | - | face smile, arm shrug, arm shrug | emote shake_head @25.4 s |
| 24.77 | juno | stand / lean_fwd | down | point | standing | lamplighter | worried | emote point | - | emote point | face annoyed @26.0 s |
| 25.27 | me | sit | shrug | shrug | sitting | ahead | smile | keyed arm/body motion | - | settled after arm shrug | emote shake_head @25.4 s |
| 25.27 | juno | stand / lean_fwd | down | point | standing | lamplighter | worried | emote point | - | emote point | face annoyed @26.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 24.27 | arc | 0.00-1.10 | 5.5 deg | smootherstep | 0 % | wide | the park at dusk: he sits on the bench by the pond, she tugs him to go | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 24.77 | arc | 0.00-1.10 | 5.5 deg | smootherstep | 45 % | wide | the park at dusk: he sits on the bench by the pond, she tugs him to go | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 25.27 | arc | 0.00-1.10 | 5.5 deg | smootherstep | 91 % | wide | the park at dusk: he sits on the bench by the pond, she tugs him to go | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |

- C12 MOVE_TOO_SHORT: arc runs 1.10 s, under 1.2 s for arc_orbit: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b4s1: wide -> full; n/a (no two characters in both shots); motivated by me emote shake_head**

## b4s1: 25.37-27.27 s, frames 761-817, full / eye / normal lens

Purpose: five more minutes, he shrugs. Why: five more minutes, he shrugs. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 25.37 | me | sit | shrug | shrug | sitting | camera | smile | keyed arm/body motion | - | settled after arm shrug | emote shake_head @25.4 s |
| 25.87 | me | sit / between (near turn_head) | shrug | shrug | sitting | camera | smile | emote shake_head | - | emote shake_head | face sad @27.3 s |
| 26.37 | me | sit | shrug | shrug | sitting | camera | smile | - | - | settled after emote shake_head | face sad @27.3 s |
| 26.87 | me | sit | shrug | shrug | sitting | camera | smile | - | - | settled after emote shake_head | face sad @27.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 25.37 | push | 0.00-1.90 | 3.5 % | smootherstep | 0 % | full | five more minutes, he shrugs | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 25.87 | push | 0.00-1.90 | 3.5 % | smootherstep | 26 % | full | five more minutes, he shrugs | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 26.37 | push | 0.00-1.90 | 3.5 % | smootherstep | 53 % | full | five more minutes, he shrugs | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 26.87 | push | 0.00-1.90 | 3.5 % | smootherstep | 79 % | full | five more minutes, he shrugs | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |

- C12 BODY_FROZEN: me holds one pose (sit/shrug/shrug/sitting) with no gesture for 3.3 s from 26.50 s while speaking or listening (limit 3 s): add an emote, a shift, a look

**cut to b4s2: full -> face; n/a (no two characters in both shots); motivated by me face sad**

## b4s2: 27.27-31.90 s, frames 818-956, face / eye / normal lens

Purpose: that was my mistake: the guilt. Why: that was my mistake: the guilt. Move: push (auto, not directed); hold: true.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 27.27 | me | sit | shrug | shrug | sitting | camera | smile | - | - | settled after emote shake_head | face sad @27.3 s |
| 27.77 | me | sit | shrug | shrug | sitting | camera | sad | - | - | face sad | stance stand @31.9 s |
| 28.27 | me | sit | shrug | shrug | sitting | camera | sad | - | - | settled after face sad | stance stand @31.9 s |
| 28.77 | me | sit | shrug | shrug | sitting | camera | sad | - | - | settled after face sad | stance stand @31.9 s |
| 29.27 | me | sit | shrug | shrug | sitting | camera | sad | - | - | settled after face sad | stance stand @31.9 s |
| 29.77 | me | sit | shrug | shrug | sitting | camera | sad | - | - | settled after face sad | stance stand @31.9 s |
| 30.27 | me | sit | shrug | shrug | sitting | camera | sad | - | - | settled after face sad | stance stand @31.9 s |
| 30.77 | me | sit | shrug | shrug | sitting | camera | sad | - | - | settled after face sad | stance stand @31.9 s |
| 31.27 | me | sit | shrug | shrug | sitting | camera | sad | - | - | settled after face sad | stance stand @31.9 s |
| 31.77 | me | sit | shrug | shrug | sitting | camera | sad | - | - | settled after face sad | stance stand @31.9 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 27.27 | push | 0.00-4.63 | 3.0 % | smootherstep | 0 % | face | that was my mistake: the guilt | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 27.77 | push | 0.00-4.63 | 3.0 % | smootherstep | 11 % | face | that was my mistake: the guilt | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 28.27 | push | 0.00-4.63 | 3.0 % | smootherstep | 22 % | face | that was my mistake: the guilt | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 28.77 | push | 0.00-4.63 | 3.0 % | smootherstep | 32 % | face | that was my mistake: the guilt | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 29.27 | push | 0.00-4.63 | 3.0 % | smootherstep | 43 % | face | that was my mistake: the guilt | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 29.77 | push | 0.00-4.63 | 3.0 % | smootherstep | 54 % | face | that was my mistake: the guilt | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 30.27 | push | 0.00-4.63 | 3.0 % | smootherstep | 65 % | face | that was my mistake: the guilt | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 30.77 | push | 0.00-4.63 | 3.0 % | smootherstep | 76 % | face | that was my mistake: the guilt | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 31.27 | push | 0.00-4.63 | 3.0 % | smootherstep | 86 % | face | that was my mistake: the guilt | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 31.77 | push | 0.00-4.63 | 3.0 % | smootherstep | 97 % | face | that was my mistake: the guilt | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |

- C12 MOVE_TOO_LONG: push runs 4.63 s, over 4 s for push_in_slow: cut sooner or split the move
- C12 FACE_UNDIRECTED: me keeps the face sad for 4.5 s from 27.50 s in face/medium shots (limit 4 s): add a face change on a word

**cut to b5s0: face -> landmark; n/a (no two characters in both shots); motivated by me stance stand, new beat (new line)**

## b5s0: 31.90-33.63 s, frames 957-1008, landmark / low / normal lens

Purpose: the first lamp goes out: tonight it is real. Why: the first lamp goes out: tonight it is real. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 31.90 | me | stand | shrug | shrug | standing | camera | sad | stance stand | - | stance stand | emote freeze @33.7 s |
| 31.90 | juno | stand | down | down | standing | camera | annoyed | - | - | settled after face annoyed | hold |
| 32.40 | me | stand | shrug | shrug | standing | camera | sad | - | - | settled after stance stand | emote freeze @33.7 s |
| 32.40 | juno | stand | down | down | standing | camera | annoyed | - | - | settled after face annoyed | hold |
| 32.90 | me | stand | shrug | shrug | standing | camera | sad | - | - | settled after stance stand | emote freeze @33.7 s |
| 32.90 | juno | stand | down | down | standing | camera | annoyed | - | - | settled after face annoyed | hold |
| 33.40 | me | stand | shrug | shrug | standing | camera | sad | - | - | settled after stance stand | emote freeze @33.7 s |
| 33.40 | juno | stand | down | down | standing | camera | annoyed | - | - | settled after face annoyed | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 31.90 | snap zoom | 0.00-0.30 | 18 % | outCubic | 0 % | landmark | the first lamp goes out: tonight it is real | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 32.40 | snap zoom | 0.00-0.30 | 18 % | outCubic | 100 % | landmark | the first lamp goes out: tonight it is real | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 32.90 | snap zoom | 0.00-0.30 | 18 % | outCubic | 100 % | landmark | the first lamp goes out: tonight it is real | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 33.40 | snap zoom | 0.00-0.30 | 18 % | outCubic | 100 % | landmark | the first lamp goes out: tonight it is real | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |

- C12 NO_NEXT: juno's act list ends at 26.93 s, before the shot ends at 33.63 s, and no hold is declared: give juno a next act or write "hold"

**cut to b5s1: landmark -> full; n/a (no two characters in both shots); motivated by me emote freeze**

## b5s1: 33.63-36.43 s, frames 1009-1092, full / eye / normal lens

Purpose: four streets from home: he stands frozen on the long street. Why: four streets from home: he stands frozen on the long street. Move: push (auto, not directed); hold: true.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 33.63 | me | stand | shrug | shrug | standing | ahead | sad | keyed arm/body motion | - | settled after stance stand | emote freeze @33.7 s |
| 34.13 | me | stand / lean_back | stop | stop | standing | ahead | scared | emote freeze | - | emote freeze | hold |
| 34.63 | me | stand / lean_back | stop | stop | standing | ahead | scared | emote freeze | - | emote freeze | hold |
| 35.13 | me | stand | down | down | standing | ahead | scared | keyed arm/body motion | - | settled after emote freeze | hold |
| 35.63 | me | stand | down | down | standing | ahead | scared | - | - | settled after emote freeze | hold |
| 36.13 | me | stand | down | down | standing | ahead | scared | - | - | settled after emote freeze | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 33.63 | push | 0.00-2.80 | 3.0 % | smootherstep | 0 % | full | four streets from home: he stands frozen on the long street | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 34.13 | push | 0.00-2.80 | 3.0 % | smootherstep | 18 % | full | four streets from home: he stands frozen on the long street | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 34.63 | push | 0.00-2.80 | 3.0 % | smootherstep | 36 % | full | four streets from home: he stands frozen on the long street | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 35.13 | push | 0.00-2.80 | 3.0 % | smootherstep | 54 % | full | four streets from home: he stands frozen on the long street | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 35.63 | push | 0.00-2.80 | 3.0 % | smootherstep | 71 % | full | four streets from home: he stands frozen on the long street | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |
| 36.13 | push | 0.00-2.80 | 3.0 % | smootherstep | 89 % | full | four streets from home: he stands frozen on the long street | lantern held by lamplighter (26.0, -7.4); hat held by lamplighter (26.0, -7.4) |

**end of film**
