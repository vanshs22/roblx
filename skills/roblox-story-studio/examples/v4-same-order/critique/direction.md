# Direction sheet: The Same Order

34 shots, keyframes every 0.5 s. Acts resolved: 66. Columns: body = stance / body pose; arms by nearest named pose (anim/poses.json); look = head target within 35 deg.

## b0s0: 0.00-1.23 s, frames 0-36, medium / eye / normal lens

Purpose: frame 1: the door chimes and the barista waves before he is even in. Why: snap onto her ready smile. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0.00 | mina | stand | down | down | standing | dev | happy | emote wave | - | face smile, emote wave | lookat @1.3 s |
| 0.50 | mina | stand | down | wave_up | standing | dev | happy | emote wave | - | face smile, emote wave | lookat @1.3 s |
| 1.00 | mina | stand | down | wave_up | standing | dev | happy | emote wave | - | emote wave | lookat @1.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 0.00 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | medium | snap onto her ready smile | cup placed (0.9, 1.1, -3.3) |
| 0.50 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | medium | snap onto her ready smile | cup placed (0.9, 1.1, -3.3) |
| 1.00 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | medium | snap onto her ready smile | cup placed (0.9, 1.1, -3.3) |

**cut to b0s1: medium -> wide; n/a (no two characters in both shots); motivated by dev walk, mina lookat**

## b0s1: 1.23-2.30 s, frames 37-68, wide / eye / normal lens

Purpose: new place: a warm cafe, rain light on the window, Dev walks in. Why: high wide: the whole cafe and its window. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1.23 | dev | stand | down | down | standing | camera | smile | - | - | settled after face smile | walk @1.3 s |
| 1.73 | dev | stand | swing (walk) | swing (walk) | walking 2.8 steps/s | camera | smile | - | - | walk to (3.4, -1.5) | walk @5.7 s |
| 2.23 | dev | stand | swing (walk) | swing (walk) | walking 2.8 steps/s | camera | smile | - | - | walk to (3.4, -1.5) | walk @5.7 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 1.23 | push | 0.00-1.07 | 4.0 % | smootherstep | 0 % | wide | high wide: the whole cafe and its window | cup placed (0.9, 1.1, -3.3) |
| 1.73 | push | 0.00-1.07 | 4.0 % | smootherstep | 47 % | wide | high wide: the whole cafe and its window | cup placed (0.9, 1.1, -3.3) |
| 2.23 | push | 0.00-1.07 | 4.0 % | smootherstep | 94 % | wide | high wide: the whole cafe and its window | cup placed (0.9, 1.1, -3.3) |

**cut to b0s2: wide -> medium; n/a (no two characters in both shots); motivated by mina emote proud, cut on dev's walk**

## b0s2: 2.30-3.73 s, frames 69-111, medium / eye / normal lens

Purpose: she puffs up: she knows what he orders. Why: she puffs up: she knows what he orders. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2.30 | mina | stand / between (near turn_head) | down | down | standing | camera | happy | keyed arm/body motion | - | settled after lookat | emote proud @2.3 s |
| 2.80 | mina | stand / proud | down | clutch | standing | dev | proud | emote proud | - | emote proud | face shock @3.8 s |
| 3.30 | mina | stand / proud | down | clutch | standing | dev | proud | keyed arm/body motion | - | settled after emote proud | face shock @3.8 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 2.30 | push | 0.00-1.43 | 3.5 % | smootherstep | 0 % | medium | she puffs up: she knows what he orders | cup placed (0.9, 1.1, -3.3) |
| 2.80 | push | 0.00-1.43 | 3.5 % | smootherstep | 35 % | medium | she puffs up: she knows what he orders | cup placed (0.9, 1.1, -3.3) |
| 3.30 | push | 0.00-1.43 | 3.5 % | smootherstep | 70 % | medium | she puffs up: she knows what he orders | cup placed (0.9, 1.1, -3.3) |

**cut to b0s3: medium -> face; n/a (no two characters in both shots); motivated by mina face shock, mina emote freeze, cut on dev's walk**

## b0s3: 3.73-5.67 s, frames 112-169, face / eye / normal lens

Purpose: her smile stops: except today. Why: snap: the hook question. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3.73 | mina | stand | down | down | standing | dev | proud | keyed arm/body motion | - | settled after emote proud | face shock @3.8 s |
| 4.23 | mina | stand / lean_back | stop | stop | standing | dev | shock | emote freeze | - | face shock, emote freeze | face happy @5.7 s |
| 4.73 | mina | stand | down | down | standing | dev | shock | keyed arm/body motion | - | settled after emote freeze | face happy @5.7 s |
| 5.23 | mina | stand | down | down | standing | dev | shock | - | - | settled after emote freeze | face happy @5.7 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 3.73 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | face | snap: the hook question | cup placed (0.9, 1.1, -3.3) |
| 4.23 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: the hook question | cup placed (0.9, 1.1, -3.3) |
| 4.73 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: the hook question | cup placed (0.9, 1.1, -3.3) |
| 5.23 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: the hook question | cup placed (0.9, 1.1, -3.3) |

**cut to b1s0: face -> full; n/a (no two characters in both shots); motivated by mina face happy, dev walk, mina event cup, cut on dev's walk, new beat (new line)**

## b1s0: 5.67-7.13 s, frames 170-213, full / eye / normal lens

Purpose: she turns and lifts his cup off the counter. Why: she turns and lifts his cup off the counter. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 5.67 | mina | stand | down | down | standing | dev | shock | event cup | - | face happy, event cup | turn @7.5 s |
| 6.17 | mina | stand / lean_fwd | down | reach (IK target) | standing | cup | happy | event cup | - | face happy, event cup | turn @7.5 s |
| 6.67 | mina | stand / lean_fwd | down | reach (IK target) | standing | ahead | happy | - | cup (handR) | settled after event cup | turn @7.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 5.67 | push | 0.00-1.47 | 3.5 % | smootherstep | 0 % | full | she turns and lifts his cup off the counter | cup placed (0.9, 1.1, -3.3) |
| 6.17 | push | 0.00-1.47 | 3.5 % | smootherstep | 34 % | full | she turns and lifts his cup off the counter | cup placed (0.9, 1.1, -3.3) |
| 6.67 | push | 0.00-1.47 | 3.5 % | smootherstep | 68 % | full | she turns and lifts his cup off the counter | cup held by mina (0.8, -2.6) |

**cut to b1s1: same size class (full): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by dev emote nod, dev face happy**

## b1s1: 7.13-8.20 s, frames 214-245, full / eye / normal lens

Purpose: Dev reaches the counter and nods: the usual. Why: Dev reaches the counter and nods: the usual. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 7.13 | dev | stand | down | down | standing | camera | smile | keyed arm/body motion | - | settled after walk | emote nod @7.2 s |
| 7.63 | dev | stand | down | down | standing | camera | happy | emote nod | - | emote nod, face happy | emote nod @14.0 s |
| 8.13 | dev | stand | down | down | standing | camera | happy | - | - | settled after face happy | emote nod @14.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 7.13 | push | 0.00-1.07 | 3.5 % | smootherstep | 0 % | full | Dev reaches the counter and nods: the usual | cup held by mina (0.8, -2.6) |
| 7.63 | push | 0.00-1.07 | 3.5 % | smootherstep | 47 % | full | Dev reaches the counter and nods: the usual | cup held by mina (0.8, -2.6) |
| 8.13 | push | 0.00-1.07 | 3.5 % | smootherstep | 94 % | full | Dev reaches the counter and nods: the usual | cup held by mina (0.8, -2.6) |

**cut to b1s2: full -> medium; n/a (no two characters in both shots); motivated by mina arm hold_out, sfx sparkle**

## b1s2: 8.20-9.60 s, frames 246-287, medium / eye / normal lens

Purpose: detail insert: the cocoa cup in her hand. Why: detail insert: the cocoa cup in her hand. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 8.20 | mina | stand | down | hold_out | standing | camera | happy | - | cup (handR) | settled after turn | arm hold_out @8.3 s |
| 8.70 | mina | stand | down | hold_out | standing | camera | happy | arm hold_out | cup (handR) | arm hold_out | emote hop @9.0 s |
| 9.20 | mina | stand / crouch | moving (near out) | moving (near hold_out) | airborne | camera | happy | emote hop | cup (handR) | emote hop | emote nod @9.7 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 8.20 | push | 0.00-1.40 | 5.0 % | smootherstep | 0 % | medium | detail insert: the cocoa cup in her hand | cup held by mina (0.8, -2.6) |
| 8.70 | push | 0.00-1.40 | 5.0 % | smootherstep | 36 % | medium | detail insert: the cocoa cup in her hand | cup held by mina (0.8, -2.6) |
| 9.20 | push | 0.00-1.40 | 5.0 % | smootherstep | 71 % | medium | detail insert: the cocoa cup in her hand | cup held by mina (0.8, -2.6) |

**cut to b1s3: medium -> face; n/a (no two characters in both shots); motivated by mina emote nod, mina face smile, sfx thud**

## b1s3: 9.60-11.17 s, frames 288-334, face / eye / normal lens

Purpose: she nods back, cup ready. Why: snap: her nod lands. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 9.60 | mina | stand | up | up | standing | ahead | happy | keyed arm/body motion | cup (handR) | settled after emote hop | emote nod @9.7 s |
| 10.10 | mina | stand | down | down | standing | ahead | smile | emote nod | cup (handR) | emote nod, face smile | emote gulp @11.5 s |
| 10.60 | mina | stand | down | down | standing | ahead | smile | - | cup (handR) | settled after face smile | emote gulp @11.5 s |
| 11.10 | mina | stand | down | down | standing | ahead | smile | - | cup (handR) | settled after face smile | emote gulp @11.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 9.60 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | face | snap: her nod lands | cup held by mina (0.8, -2.6) |
| 10.10 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: her nod lands | cup held by mina (0.8, -2.6) |
| 10.60 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: her nod lands | cup held by mina (0.8, -2.6) |
| 11.10 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: her nod lands | cup held by mina (0.8, -2.6) |

**cut to b2s0: same size class (face): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by mina emote gulp, mina face worried, new beat (new line)**

## b2s0: 11.17-12.23 s, frames 335-366, face / eye / normal lens

Purpose: she sniffs: she has a cold (clue). Why: she sniffs: she has a cold (clue). Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 11.17 | mina | stand | down | down | standing | ahead | smile | - | cup (handR) | settled after face smile | emote gulp @11.5 s |
| 11.67 | mina | stand | down | down | standing | ahead | worried | emote gulp | cup (handR) | emote gulp, face worried | emote proud @13.2 s |
| 12.17 | mina | stand | down | down | standing | ahead | worried | emote gulp | cup (handR) | emote gulp, face worried | emote proud @13.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 11.17 | push | 0.00-1.07 | 3.5 % | smootherstep | 0 % | face | she sniffs: she has a cold (clue) | cup held by mina (0.8, -2.6) |
| 11.67 | push | 0.00-1.07 | 3.5 % | smootherstep | 47 % | face | she sniffs: she has a cold (clue) | cup held by mina (0.8, -2.6) |
| 12.17 | push | 0.00-1.07 | 3.5 % | smootherstep | 94 % | face | she sniffs: she has a cold (clue) | cup held by mina (0.8, -2.6) |

**cut to b2s1: face -> medium; n/a (no two characters in both shots); UNMOTIVATED**

## b2s1: 12.23-13.97 s, frames 367-418, medium / eye / normal lens

Purpose: proud: she holds the cup out. Why: proud: she holds the cup out. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 12.23 | mina | stand | down | down | standing | camera | worried | emote gulp | cup (handR) | emote gulp, face worried | emote proud @13.2 s |
| 12.73 | mina | stand | down | down | standing | camera | worried | - | cup (handR) | settled after face worried | emote proud @13.2 s |
| 13.23 | mina | stand | down | down | standing | camera | worried | emote proud | cup (handR) | emote proud, face smile | emote shock @17.6 s |
| 13.73 | mina | stand / proud | hand_on_chest | down | standing | camera | smile | emote proud | cup (handR) | emote proud, face smile | emote shock @17.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 12.23 | push | 0.00-1.73 | 5.0 % | smootherstep | 0 % | medium | proud: she holds the cup out | cup held by mina (0.8, -2.6) |
| 12.73 | push | 0.00-1.73 | 5.0 % | smootherstep | 29 % | medium | proud: she holds the cup out | cup held by mina (0.8, -2.6) |
| 13.23 | push | 0.00-1.73 | 5.0 % | smootherstep | 58 % | medium | proud: she holds the cup out | cup held by mina (0.8, -2.6) |
| 13.73 | push | 0.00-1.73 | 5.0 % | smootherstep | 87 % | medium | proud: she holds the cup out | cup held by mina (0.8, -2.6) |

**cut to b2s2: medium -> full; n/a (no two characters in both shots); motivated by dev emote nod, dev face happy, sfx pop**

## b2s2: 13.97-16.13 s, frames 419-483, full / eye / normal lens

Purpose: five seconds: Dev nods, impressed. Why: five seconds: Dev nods, impressed. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 13.97 | dev | stand | down | down | standing | camera | happy | keyed arm/body motion | - | settled after face happy | emote nod @14.0 s |
| 14.47 | dev | stand | down | down | standing | camera | happy | emote nod | - | emote nod, face happy | emote point @16.1 s |
| 14.97 | dev | stand | down | down | standing | camera | happy | - | - | settled after face happy | emote point @16.1 s |
| 15.47 | dev | stand | down | down | standing | camera | happy | - | - | settled after face happy | emote point @16.1 s |
| 15.97 | dev | stand | down | down | standing | camera | happy | - | - | settled after face happy | emote point @16.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 13.97 | push | 0.00-2.17 | 3.5 % | smootherstep | 0 % | full | five seconds: Dev nods, impressed | cup held by mina (0.8, -2.6) |
| 14.47 | push | 0.00-2.17 | 3.5 % | smootherstep | 23 % | full | five seconds: Dev nods, impressed | cup held by mina (0.8, -2.6) |
| 14.97 | push | 0.00-2.17 | 3.5 % | smootherstep | 46 % | full | five seconds: Dev nods, impressed | cup held by mina (0.8, -2.6) |
| 15.47 | push | 0.00-2.17 | 3.5 % | smootherstep | 69 % | full | five seconds: Dev nods, impressed | cup held by mina (0.8, -2.6) |
| 15.97 | push | 0.00-2.17 | 3.5 % | smootherstep | 92 % | full | five seconds: Dev nods, impressed | cup held by mina (0.8, -2.6) |

**cut to b3s0: full -> medium; n/a (no two characters in both shots); motivated by dev emote point, new beat (new line)**

## b3s0: 16.13-17.53 s, frames 484-525, medium / low / normal lens

Purpose: he points up at the menu. Why: he points up at the menu. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 16.13 | dev | stand | down | down | standing | camera | happy | emote point | - | emote point | emote think @27.4 s |
| 16.63 | dev | stand / lean_fwd | down | point | standing | camera | smile | emote point | - | emote point | emote think @27.4 s |
| 17.13 | dev | stand / lean_fwd | down | point | standing | camera | smile | emote point | - | emote point | emote think @27.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 16.13 | push | 0.00-1.40 | 3.5 % | smootherstep | 0 % | medium | he points up at the menu | cup held by mina (0.8, -2.6) |
| 16.63 | push | 0.00-1.40 | 3.5 % | smootherstep | 36 % | medium | he points up at the menu | cup held by mina (0.8, -2.6) |
| 17.13 | push | 0.00-1.40 | 3.5 % | smootherstep | 71 % | medium | he points up at the menu | cup held by mina (0.8, -2.6) |

**cut to b3s1: medium -> face; n/a (no two characters in both shots); motivated by mina emote shock, sfx pop, sfx hit, flash**

## b3s1: 17.53-19.03 s, frames 526-570, face / eye / normal lens

Purpose: lemon tea? her eyes go wide. Why: snap: the order changed. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 17.53 | mina | stand | down | down | standing | ahead | smile | keyed arm/body motion | cup (handR) | settled after face smile | emote shock @17.6 s |
| 18.03 | mina | stand / stagger | up | up | standing | ahead | shock | emote shock | cup (handR) | emote shock | emote think @19.0 s |
| 18.53 | mina | stand / stagger | up | up | standing | ahead | shock | keyed arm/body motion | cup (handR) | settled after emote shock | emote think @19.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 17.53 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | face | snap: the order changed | cup held by mina (0.8, -2.6) |
| 18.03 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: the order changed | cup held by mina (0.8, -2.6) |
| 18.53 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: the order changed | cup held by mina (0.8, -2.6) |

**cut to b4s0: face -> medium; n/a (no two characters in both shots); motivated by mina emote think, new beat (new line)**

## b4s0: 19.03-20.13 s, frames 571-603, medium / eye / normal lens

Purpose: try 1: she thinks hard, cup still in hand. Why: try 1: she thinks hard, cup still in hand. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 19.03 | mina | stand | down | down | standing | camera | shock | emote think | cup (handR) | emote think | turn @20.2 s |
| 19.53 | mina | stand / tilt | down | on_chin | standing | camera | thinking | emote think | cup (handR) | emote think | turn @20.2 s |
| 20.03 | mina | stand / tilt | down | on_chin | standing | camera | thinking | keyed arm/body motion | cup (handR) | settled after emote think | turn @20.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 19.03 | push | 0.00-1.10 | 3.5 % | smootherstep | 0 % | medium | try 1: she thinks hard, cup still in hand | cup held by mina (0.8, -2.6) |
| 19.53 | push | 0.00-1.10 | 3.5 % | smootherstep | 45 % | medium | try 1: she thinks hard, cup still in hand | cup held by mina (0.8, -2.6) |
| 20.03 | push | 0.00-1.10 | 3.5 % | smootherstep | 91 % | medium | try 1: she thinks hard, cup still in hand | cup held by mina (0.8, -2.6) |

**cut to b4s1: medium -> full; n/a (no two characters in both shots); motivated by mina turn**

## b4s1: 20.13-21.10 s, frames 604-632, full / eye / normal lens

Purpose: she spins to the counter: tea, yes. Why: she spins to the counter: tea, yes. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 20.13 | mina | stand | down | on_mouth | standing | camera | thinking | keyed arm/body motion | cup (handR) | settled after emote think | turn @20.2 s |
| 20.63 | mina | stand | down | down | standing | ahead | thinking | keyed arm/body motion | cup (handR) | settled after turn | turn @20.7 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 20.13 | push | 0.00-0.97 | 5.0 % | smootherstep | 0 % | full | she spins to the counter: tea, yes | cup held by mina (0.8, -2.6) |
| 20.63 | push | 0.00-0.97 | 5.0 % | smootherstep | 52 % | full | she spins to the counter: tea, yes | cup held by mina (0.8, -2.6) |

- C12 MOVE_TOO_SHORT: push runs 0.97 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b4s2: full -> medium; n/a (no two characters in both shots); motivated by mina face worried**

## b4s2: 21.10-22.80 s, frames 633-683, medium / eye / normal lens

Purpose: back to him: lemons?. Why: back to him: lemons?. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 21.10 | mina | stand | down | down | standing | camera | thinking | - | cup (handR) | settled after turn | face worried @21.2 s |
| 21.60 | mina | stand / between (near stand) | down | down | standing | camera | worried | emote shake_head | cup (handR) | face worried, emote shake_head | emote tremble @22.8 s |
| 22.10 | mina | stand / between (near stand) | down | down | standing | camera | worried | emote shake_head | cup (handR) | emote shake_head | emote tremble @22.8 s |
| 22.60 | mina | stand | down | down | standing | camera | worried | - | cup (handR) | settled after emote shake_head | emote tremble @22.8 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 21.10 | push | 0.00-1.70 | 3.5 % | smootherstep | 0 % | medium | back to him: lemons? | cup held by mina (0.8, -2.6) |
| 21.60 | push | 0.00-1.70 | 3.5 % | smootherstep | 29 % | medium | back to him: lemons? | cup held by mina (0.8, -2.6) |
| 22.10 | push | 0.00-1.70 | 3.5 % | smootherstep | 59 % | medium | back to him: lemons? | cup held by mina (0.8, -2.6) |
| 22.60 | push | 0.00-1.70 | 3.5 % | smootherstep | 88 % | medium | back to him: lemons? | cup held by mina (0.8, -2.6) |

**cut to b5s0: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by mina emote tremble, sfx pop, sfx heartbeat, new beat (new line)**

## b5s0: 22.80-24.33 s, frames 684-729, medium / eye / normal lens

Purpose: try 2: three seconds, her hands shake. Why: try 2: three seconds, her hands shake. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 22.80 | mina | stand | down | down | standing | camera | worried | emote tremble | cup (handR) | emote tremble | turn @24.4 s |
| 23.30 | mina | stand / cower | down | down | standing | camera (down) | scared | emote tremble | cup (handR) | emote tremble | turn @24.4 s |
| 23.80 | mina | stand / cower | down | down | standing | camera (down) | scared | keyed arm/body motion | cup (handR) | settled after emote tremble | turn @24.4 s |
| 24.30 | mina | stand | down | down | standing | camera | scared | keyed arm/body motion | cup (handR) | settled after emote tremble | turn @24.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 22.80 | push | 0.00-1.53 | 5.0 % | smootherstep | 0 % | medium | try 2: three seconds, her hands shake | cup held by mina (0.8, -2.6) |
| 23.30 | push | 0.00-1.53 | 5.0 % | smootherstep | 33 % | medium | try 2: three seconds, her hands shake | cup held by mina (0.8, -2.6) |
| 23.80 | push | 0.00-1.53 | 5.0 % | smootherstep | 65 % | medium | try 2: three seconds, her hands shake | cup held by mina (0.8, -2.6) |
| 24.30 | push | 0.00-1.53 | 5.0 % | smootherstep | 98 % | medium | try 2: three seconds, her hands shake | cup held by mina (0.8, -2.6) |

**cut to b5s1: medium -> full; n/a (no two characters in both shots); motivated by mina turn, mina stance crouch**

## b5s1: 24.33-25.63 s, frames 730-768, full / eye / normal lens

Purpose: she ducks under the counter. Why: she ducks under the counter. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 24.33 | mina | stand | down | down | standing | camera | scared | keyed arm/body motion | cup (handR) | settled after emote tremble | turn @24.4 s |
| 24.83 | mina | crouch / crouch | down | down | crouching | ahead | scared | - | cup (handR) | settled after stance crouch | stance stand @25.3 s |
| 25.33 | mina | crouch / crouch | down | down | crouching | ahead | scared | keyed arm/body motion | cup (handR) | settled after stance crouch | stance stand @25.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 24.33 | push | 0.00-1.30 | 3.5 % | smootherstep | 0 % | full | she ducks under the counter | cup held by mina (0.8, -2.6) |
| 24.83 | push | 0.00-1.30 | 3.5 % | smootherstep | 38 % | full | she ducks under the counter | cup held by mina (0.8, -2.6) |
| 25.33 | push | 0.00-1.30 | 3.5 % | smootherstep | 77 % | full | she ducks under the counter | cup held by mina (0.8, -2.6) |

**cut to b5s2: full -> medium; n/a (no two characters in both shots); motivated by mina stance stand, mina turn, mina face worried**

## b5s2: 25.63-27.37 s, frames 769-820, medium / eye / normal lens

Purpose: she pops up: no lemons. Why: snap: empty hands. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 25.63 | mina | stand | down | down | standing | camera | scared | keyed arm/body motion | cup (handR) | settled after turn | face worried @25.7 s |
| 26.13 | mina | stand / turn_head | down | down | standing | dev | worried | emote shake_head | cup (handR) | face worried, emote shake_head | emote gulp @28.8 s |
| 26.63 | mina | stand | down | down | standing | camera | worried | emote shake_head | cup (handR) | emote shake_head | emote gulp @28.8 s |
| 27.13 | mina | stand | down | down | standing | camera | worried | - | cup (handR) | settled after emote shake_head | emote gulp @28.8 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 25.63 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | medium | snap: empty hands | cup held by mina (0.8, -2.6) |
| 26.13 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | medium | snap: empty hands | cup held by mina (0.8, -2.6) |
| 26.63 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | medium | snap: empty hands | cup held by mina (0.8, -2.6) |
| 27.13 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | medium | snap: empty hands | cup held by mina (0.8, -2.6) |

**cut to b6s0: medium -> full; n/a (no two characters in both shots); motivated by dev emote think, dev face smile, sfx pop, new beat (new line)**

## b6s0: 27.37-28.73 s, frames 821-861, full / eye / normal lens

Purpose: two seconds: he waits, patient. Why: two seconds: he waits, patient. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 27.37 | dev | stand | down | down | standing | camera | smile | emote think | - | emote think, face smile | emote recoil @30.0 s |
| 27.87 | dev | stand / tilt | down | on_chin | standing | camera | smile | emote think | - | emote think, face smile | emote recoil @30.0 s |
| 28.37 | dev | stand / tilt | down | on_chin | standing | camera | smile | keyed arm/body motion | - | settled after face smile | emote recoil @30.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 27.37 | push | 0.00-1.37 | 3.5 % | smootherstep | 0 % | full | two seconds: he waits, patient | cup held by mina (0.8, -2.6) |
| 27.87 | push | 0.00-1.37 | 3.5 % | smootherstep | 37 % | full | two seconds: he waits, patient | cup held by mina (0.8, -2.6) |
| 28.37 | push | 0.00-1.37 | 3.5 % | smootherstep | 73 % | full | two seconds: he waits, patient | cup held by mina (0.8, -2.6) |

**cut to b6s1: full -> face; n/a (no two characters in both shots); motivated by mina emote gulp, mina face worried**

## b6s1: 28.73-29.93 s, frames 862-897, face / eye / normal lens

Purpose: try 3: she tries to say sorry. Why: try 3: she tries to say sorry. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 28.73 | mina | stand | down | down | standing | ahead | worried | keyed arm/body motion | cup (handR) | settled after emote shake_head | emote gulp @28.8 s |
| 29.23 | mina | stand | down | down | standing | ahead | worried | emote gulp | cup (handR) | emote gulp, face worried | emote nod @29.3 s |
| 29.73 | mina | stand | down | down | standing | ahead | worried | emote nod | cup (handR) | emote nod | emote cower @30.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 28.73 | push | 0.00-1.20 | 5.0 % | smootherstep | 0 % | face | try 3: she tries to say sorry | cup held by mina (0.8, -2.6) |
| 29.23 | push | 0.00-1.20 | 5.0 % | smootherstep | 42 % | face | try 3: she tries to say sorry | cup held by mina (0.8, -2.6) |
| 29.73 | push | 0.00-1.20 | 5.0 % | smootherstep | 83 % | face | try 3: she tries to say sorry | cup held by mina (0.8, -2.6) |

**cut to b6s2: face -> wide; n/a (no two characters in both shots); motivated by mina emote cower, dev emote recoil, sfx poof, sfx hit, flash**

## b6s2: 29.93-31.37 s, frames 898-940, wide / eye / normal lens

Purpose: she sneezes right at him; he leans back. Why: she sneezes right at him; he leans back. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 29.93 | mina | stand | down | down | standing | camera | worried | emote nod | cup (handR) | emote nod | emote cower @30.0 s |
| 29.93 | dev | stand | down | down | standing | ahead | smile | keyed arm/body motion | - | settled after face smile | emote recoil @30.0 s |
| 30.43 | mina | stand / cower | cover_face | cover_face | standing | camera (down) | scared | emote cower | cup (handR) | emote cower | face scared @31.4 s |
| 30.43 | dev | stand / lean_back | stop | stop | standing | ahead | scared | emote recoil | - | emote recoil | arm hold_out @32.5 s |
| 30.93 | mina | stand | relaxed | relaxed | standing | camera | scared | keyed arm/body motion | cup (handR) | settled after emote cower | face scared @31.4 s |
| 30.93 | dev | stand | relaxed | relaxed | standing | ahead | scared | keyed arm/body motion | - | settled after emote recoil | arm hold_out @32.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 29.93 | arc | 0.00-1.43 | 7.0 deg | smootherstep | 0 % | wide | she sneezes right at him; he leans back | cup held by mina (0.8, -2.6) |
| 30.43 | arc | 0.00-1.43 | 7.0 deg | smootherstep | 35 % | wide | she sneezes right at him; he leans back | cup held by mina (0.8, -2.6) |
| 30.93 | arc | 0.00-1.43 | 7.0 deg | smootherstep | 70 % | wide | she sneezes right at him; he leans back | cup held by mina (0.8, -2.6) |

**cut to b7s0: wide -> face; n/a (no two characters in both shots); motivated by mina face scared, mina emote shock, sfx pop, new beat (new line)**

## b7s0: 31.37-32.33 s, frames 941-969, face / eye / normal lens

Purpose: she panics. Why: she panics. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 31.37 | mina | stand | down | down | standing | ahead | scared | emote shock | cup (handR) | face scared, emote shock | arm hold_out @32.4 s |
| 31.87 | mina | stand / stagger | up | up | standing | ahead | shock | keyed arm/body motion | cup (handR) | face scared | arm hold_out @32.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 31.37 | push | 0.00-0.97 | 3.5 % | smootherstep | 0 % | face | she panics | cup held by mina (0.8, -2.6) |
| 31.87 | push | 0.00-0.97 | 3.5 % | smootherstep | 52 % | face | she panics | cup held by mina (0.8, -2.6) |

- C12 MOVE_TOO_SHORT: push runs 0.97 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b7s1: face -> wide; n/a (no two characters in both shots); motivated by mina arm hold_out, dev arm hold_out**

## b7s1: 32.33-33.47 s, frames 970-1003, wide / eye / normal lens

Purpose: she pushes the cocoa across to him. Why: snap: the wrong drink, handed over. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 32.33 | mina | stand | down | down | standing | camera | shock | keyed arm/body motion | cup (handR) | settled after emote shock | arm hold_out @32.4 s |
| 32.33 | dev | stand | down | down | standing | ahead | scared | - | - | settled after emote recoil | arm hold_out @32.5 s |
| 32.83 | mina | stand | down | hold_out | standing | camera | shock | arm hold_out | - | arm hold_out | emote facepalm @33.5 s |
| 32.83 | dev | stand | down | hold_out | standing | ahead | scared | arm hold_out | cup (handR) | arm hold_out | emote laugh @34.9 s |
| 33.33 | mina | stand | down | hold_out | standing | camera | shock | - | - | settled after arm hold_out | emote facepalm @33.5 s |
| 33.33 | dev | stand | down | hold_out | standing | ahead | scared | arm hold_out | cup (handR) | arm hold_out | emote laugh @34.9 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 32.33 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | wide | snap: the wrong drink, handed over | cup held by mina (0.8, -2.6) |
| 32.83 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | wide | snap: the wrong drink, handed over | cup held by dev (1.7, -1.6) |
| 33.33 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | wide | snap: the wrong drink, handed over | cup held by dev (1.7, -1.6) |

**cut to b7s2: wide -> medium; n/a (no two characters in both shots); motivated by mina emote facepalm**

## b7s2: 33.47-34.90 s, frames 1004-1046, medium / eye / normal lens

Purpose: she covers her face: the cocoa, anyway. Why: she covers her face: the cocoa, anyway. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 33.47 | mina | stand | down | hold_out | standing | camera | shock | keyed arm/body motion | - | settled after arm hold_out | emote facepalm @33.5 s |
| 33.97 | mina | stand / slouch | down | cover_face | standing | camera | annoyed | emote facepalm | - | emote facepalm | face shock @34.9 s |
| 34.47 | mina | stand / slouch | down | cover_face | standing | camera | annoyed | emote facepalm | - | emote facepalm | face shock @34.9 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 33.47 | push | 0.00-1.43 | 3.5 % | smootherstep | 0 % | medium | she covers her face: the cocoa, anyway | cup held by dev (1.7, -1.6) |
| 33.97 | push | 0.00-1.43 | 3.5 % | smootherstep | 35 % | medium | she covers her face: the cocoa, anyway | cup held by dev (1.7, -1.6) |
| 34.47 | push | 0.00-1.43 | 3.5 % | smootherstep | 70 % | medium | she covers her face: the cocoa, anyway | cup held by dev (1.7, -1.6) |

**cut to b8s0: medium -> full; n/a (no two characters in both shots); motivated by dev emote laugh, mina face shock, new beat (new line)**

## b8s0: 34.90-36.27 s, frames 1047-1087, full / eye / normal lens

Purpose: two-shot: he laughs, cup in hand, she stares. Why: two-shot: he laughs, cup in hand, she stares. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 34.90 | dev | stand | down | hold_out | standing | camera | scared | emote laugh | cup (handR) | emote laugh | emote point @36.3 s |
| 34.90 | mina | stand | down | down | standing | ahead | annoyed | keyed arm/body motion | - | face shock | emote nod @37.6 s |
| 35.40 | dev | stand / lean_back | down | hold_out | standing | camera | laugh | emote laugh | cup (handR) | emote laugh | emote point @36.3 s |
| 35.40 | mina | stand | down | down | standing | ahead | shock | - | - | face shock | emote nod @37.6 s |
| 35.90 | dev | stand / lean_back | down | hold_out | standing | camera | laugh | emote laugh | cup (handR) | emote laugh | emote point @36.3 s |
| 35.90 | mina | stand | down | down | standing | ahead | shock | - | - | settled after face shock | emote nod @37.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 34.90 | push | 0.00-1.37 | 3.5 % | smootherstep | 0 % | full | two-shot: he laughs, cup in hand, she stares | cup held by dev (1.7, -1.6) |
| 35.40 | push | 0.00-1.37 | 3.5 % | smootherstep | 37 % | full | two-shot: he laughs, cup in hand, she stares | cup held by dev (1.7, -1.6) |
| 35.90 | push | 0.00-1.37 | 3.5 % | smootherstep | 73 % | full | two-shot: he laughs, cup in hand, she stares | cup held by dev (1.7, -1.6) |

**cut to b8s1: full -> face; n/a (no two characters in both shots); motivated by dev emote point**

## b8s1: 36.27-37.60 s, frames 1088-1127, face / eye / normal lens

Purpose: the tea was for you. Why: snap: the reframe. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 36.27 | dev | stand | down | hold_out | standing | camera | laugh | keyed arm/body motion | cup (handR) | settled after emote laugh | emote point @36.3 s |
| 36.77 | dev | stand / lean_fwd | forward | hold_out | standing | camera | happy | emote point | cup (handR) | emote point | walk @38.3 s |
| 37.27 | dev | stand / lean_fwd | point | hold_out | standing | camera | happy | emote point | cup (handR) | emote point | walk @38.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 36.27 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | face | snap: the reframe | cup held by dev (1.7, -1.6) |
| 36.77 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: the reframe | cup held by dev (1.7, -1.6) |
| 37.27 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: the reframe | cup held by dev (1.7, -1.6) |

**cut to b8s2: same size class (face): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by mina emote nod**

## b8s2: 37.60-38.63 s, frames 1128-1158, face / eye / normal lens

Purpose: she gets it: he heard her cold. Why: she gets it: he heard her cold. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 37.60 | mina | stand | down | down | standing | ahead | shock | keyed arm/body motion | - | settled after face shock | emote nod @37.6 s |
| 38.10 | mina | stand / look_down | down | down | standing | ahead | shock | emote nod | - | emote nod | face happy @38.3 s |
| 38.60 | mina | stand | down | down | standing | dev | happy | keyed arm/body motion | - | face happy | emote proud @38.7 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 37.60 | push | 0.00-1.03 | 5.0 % | smootherstep | 0 % | face | she gets it: he heard her cold | cup held by dev (1.7, -1.6) |
| 38.10 | push | 0.00-1.03 | 5.0 % | smootherstep | 48 % | face | she gets it: he heard her cold | cup held by dev (1.7, -1.6) |
| 38.60 | push | 0.00-1.03 | 5.0 % | smootherstep | 97 % | face | she gets it: he heard her cold | cup held by dev (1.4, -1.6) |

**cut to b8s3: face -> medium; n/a (no two characters in both shots); motivated by mina emote proud, cut on dev's walk**

## b8s3: 38.63-40.07 s, frames 1159-1201, medium / eye / normal lens

Purpose: she melts, hand on her heart. Why: she melts, hand on her heart. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 38.63 | mina | stand | down | down | standing | camera | happy | keyed arm/body motion | - | face happy | emote proud @38.7 s |
| 39.13 | mina | stand / proud | down | clutch | standing | camera | proud | emote proud | - | face happy, emote proud | walk @40.0 s |
| 39.63 | mina | stand | down | clutch | standing | camera | proud | keyed arm/body motion | - | settled after emote proud | walk @40.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 38.63 | push | 0.00-1.43 | 3.5 % | smootherstep | 0 % | medium | she melts, hand on her heart | cup held by dev (1.3, -1.6) |
| 39.13 | push | 0.00-1.43 | 3.5 % | smootherstep | 35 % | medium | she melts, hand on her heart | cup held by dev (0.1, -1.6) |
| 39.63 | push | 0.00-1.43 | 3.5 % | smootherstep | 70 % | medium | she melts, hand on her heart | cup held by dev (-1.1, -1.5) |

**cut to b9s0: medium -> full; n/a (no two characters in both shots); motivated by mina walk, cut on dev's walk, cut on mina's walk, new beat (new line)**

## b9s0: 40.07-41.73 s, frames 1202-1251, full / eye / normal lens

Purpose: he reaches the table by the rainy window and sits. Why: from behind: we follow him to the window seat. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 40.07 | dev | stand | swing (walk) | swing (walk) | walking 4.1 steps/s | ahead | happy | - | cup (handR) | walk to (-3.4, -1.4) | stance sit @41.0 s |
| 40.57 | dev | stand | swing (walk) | swing (walk) | walking 4.1 steps/s | ahead | happy | - | cup (handR) | walk to (-3.4, -1.4) | stance sit @41.0 s |
| 41.07 | dev | sit | down | hold_out | sitting | ahead | happy | stance sit | cup (handR) | stance sit, face happy | emote nod @42.0 s |
| 41.57 | dev | sit | lap | lap | sitting | ahead | happy | keyed arm/body motion | cup (handR) | face happy | emote nod @42.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 40.07 | push | 0.00-1.67 | 3.5 % | smootherstep | 0 % | full | from behind: we follow him to the window seat | cup held by dev (-2.2, -1.5) |
| 40.57 | push | 0.00-1.67 | 3.5 % | smootherstep | 30 % | full | from behind: we follow him to the window seat | cup held by dev (-3.3, -1.5) |
| 41.07 | push | 0.00-1.67 | 3.5 % | smootherstep | 60 % | full | from behind: we follow him to the window seat | cup held by dev (-3.4, -1.4) |
| 41.57 | push | 0.00-1.67 | 3.5 % | smootherstep | 90 % | full | from behind: we follow him to the window seat | cup held by dev (-3.4, -0.9) |

**cut to b9s1: same size class (full): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by cut on mina's walk**

## b9s1: 41.73-43.37 s, frames 1252-1300, full / eye / normal lens

Purpose: he sits by the window, she stands beside him. Why: he sits by the window, she stands beside him. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 41.73 | dev | sit | lap | lap | sitting | camera | happy | - | cup (handR) | face happy | emote nod @42.0 s |
| 41.73 | mina | stand | swing (walk) | swing (walk) | walking 3.8 steps/s | dev | proud | - | - | walk to (-2.6, -0.9) | face happy @42.0 s |
| 42.23 | dev | sit / look_down | lap | lap | sitting | camera (down) | happy | emote nod | cup (handR) | emote nod | emote nod @44.9 s |
| 42.23 | mina | stand | down | down | standing | dev | happy | - | - | face happy | turn @42.3 s |
| 42.73 | dev | sit | lap | lap | sitting | camera | happy | emote nod | cup (handR) | emote nod | emote nod @44.9 s |
| 42.73 | mina | stand | down | down | standing | camera | happy | - | - | face happy | emote proud @43.4 s |
| 43.23 | dev | sit | lap | lap | sitting | camera | happy | - | cup (handR) | settled after emote nod | emote nod @44.9 s |
| 43.23 | mina | stand | down | down | standing | camera | happy | keyed arm/body motion | - | settled after turn | emote proud @43.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 41.73 | push | 0.00-1.63 | 5.0 % | smootherstep | 0 % | full | he sits by the window, she stands beside him | cup held by dev (-3.4, -0.9) |
| 42.23 | push | 0.00-1.63 | 5.0 % | smootherstep | 31 % | full | he sits by the window, she stands beside him | cup held by dev (-3.4, -0.9) |
| 42.73 | push | 0.00-1.63 | 5.0 % | smootherstep | 61 % | full | he sits by the window, she stands beside him | cup held by dev (-3.4, -0.9) |
| 43.23 | push | 0.00-1.63 | 5.0 % | smootherstep | 92 % | full | he sits by the window, she stands beside him | cup held by dev (-3.4, -0.9) |

**cut to b10s0: full -> medium; n/a (no two characters in both shots); motivated by mina emote proud, new beat (new line)**

## b10s0: 43.37-44.90 s, frames 1301-1346, medium / eye / normal lens

Purpose: tomorrow, both ready. Why: tomorrow, both ready. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 43.37 | mina | stand | down | down | standing | camera | happy | emote proud | - | emote proud | hold |
| 43.87 | mina | stand / proud | down | hand_on_chest | standing | camera | proud | emote proud | - | emote proud | hold |
| 44.37 | mina | stand / proud | down | hand_on_chest | standing | camera | proud | keyed arm/body motion | - | settled after emote proud | hold |
| 44.87 | mina | stand | down | down | standing | camera | proud | - | - | settled after emote proud | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 43.37 | push | 0.00-1.53 | 3.5 % | smootherstep | 0 % | medium | tomorrow, both ready | cup held by dev (-3.4, -0.9) |
| 43.87 | push | 0.00-1.53 | 3.5 % | smootherstep | 33 % | medium | tomorrow, both ready | cup held by dev (-3.4, -0.9) |
| 44.37 | push | 0.00-1.53 | 3.5 % | smootherstep | 65 % | medium | tomorrow, both ready | cup held by dev (-3.4, -0.9) |
| 44.87 | push | 0.00-1.53 | 3.5 % | smootherstep | 98 % | medium | tomorrow, both ready | cup held by dev (-3.4, -0.9) |

- C12 NO_NEXT: mina's act list ends at 44.36 s, before the shot ends at 44.90 s, and no hold is declared: give mina a next act or write "hold"

**cut to b10s1: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by dev emote nod, dev face happy**

## b10s1: 44.90-46.00 s, frames 1347-1379, medium / eye / normal lens

Purpose: he nods: both his orders. Why: he nods: both his orders. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 44.90 | dev | sit | lap | lap | sitting | camera | happy | keyed arm/body motion | cup (handR) | settled after emote nod | emote nod @44.9 s |
| 45.40 | dev | sit / look_down | lap | lap | sitting | camera | happy | emote nod | cup (handR) | emote nod, face happy | hold |
| 45.90 | dev | sit | lap | lap | sitting | camera | happy | - | cup (handR) | settled after face happy | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 44.90 | push | 0.00-1.10 | 5.0 % | smootherstep | 0 % | medium | he nods: both his orders | cup held by dev (-3.4, -0.9) |
| 45.40 | push | 0.00-1.10 | 5.0 % | smootherstep | 45 % | medium | he nods: both his orders | cup held by dev (-3.4, -0.9) |
| 45.90 | push | 0.00-1.10 | 5.0 % | smootherstep | 91 % | medium | he nods: both his orders | cup held by dev (-3.4, -0.9) |

- C12 NO_NEXT: dev's act list ends at 45.84 s, before the shot ends at 46.00 s, and no hold is declared: give dev a next act or write "hold"

**cut to b10s2: medium -> wide; n/a (no two characters in both shots); motivated by sfx pop**

## b10s2: 46.00-48.13 s, frames 1380-1443, wide / eye / normal lens

Purpose: closing two-shot: the two of them by the rainy window, before the door closes. Why: closing two-shot: the two of them by the rainy window, before the door closes. Move: arc (auto, not directed); hold: true.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 46.00 | dev | sit | lap | lap | sitting | camera | happy | - | cup (handR) | settled after face happy | hold |
| 46.00 | mina | stand | down | down | standing | camera | proud | - | - | settled after emote proud | hold |
| 46.50 | dev | sit | lap | lap | sitting | camera | happy | - | cup (handR) | settled after face happy | hold |
| 46.50 | mina | stand | down | down | standing | camera | proud | - | - | settled after emote proud | hold |
| 47.00 | dev | sit | lap | lap | sitting | camera | happy | - | cup (handR) | settled after face happy | hold |
| 47.00 | mina | stand | down | down | standing | camera | proud | - | - | settled after emote proud | hold |
| 47.50 | dev | sit | lap | lap | sitting | camera | happy | - | cup (handR) | settled after face happy | hold |
| 47.50 | mina | stand | down | down | standing | camera | proud | - | - | settled after emote proud | hold |
| 48.00 | dev | sit | lap | lap | sitting | camera | happy | - | cup (handR) | settled after face happy | hold |
| 48.00 | mina | stand | down | down | standing | camera | proud | - | - | settled after emote proud | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 46.00 | arc | 0.00-2.13 | 7.0 deg | smootherstep | 0 % | wide | closing two-shot: the two of them by the rainy window, before the door closes | cup held by dev (-3.4, -0.9) |
| 46.50 | arc | 0.00-2.13 | 7.0 deg | smootherstep | 23 % | wide | closing two-shot: the two of them by the rainy window, before the door closes | cup held by dev (-3.4, -0.9) |
| 47.00 | arc | 0.00-2.13 | 7.0 deg | smootherstep | 47 % | wide | closing two-shot: the two of them by the rainy window, before the door closes | cup held by dev (-3.4, -0.9) |
| 47.50 | arc | 0.00-2.13 | 7.0 deg | smootherstep | 70 % | wide | closing two-shot: the two of them by the rainy window, before the door closes | cup held by dev (-3.4, -0.9) |
| 48.00 | arc | 0.00-2.13 | 7.0 deg | smootherstep | 94 % | wide | closing two-shot: the two of them by the rainy window, before the door closes | cup held by dev (-3.4, -0.9) |

**end of film**
