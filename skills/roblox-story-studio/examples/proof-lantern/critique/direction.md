# Direction sheet: The Last Lantern

32 shots, keyframes every 0.5 s. Acts resolved: 50. Columns: body = stance / body pose; arms by nearest named pose (anim/poses.json); look = head target within 35 deg.

## b0s0: 0.00-2.37 s, frames 0-70, full / eye / normal lens

Purpose: frame 1: a girl holds a lit lantern in broad daylight (the odd thing). Why: snap onto the odd detail: a lantern burning in daylight. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0.00 | tess | stand | down | down | standing | camera | smile | - | lantern (handR) | face smile | emote proud @0.3 s |
| 0.50 | tess | stand / proud | down | lap | standing | camera | proud | emote proud | lantern (handR) | face smile, emote proud | arm hold_out @2.4 s |
| 1.00 | tess | stand / proud | down | hand_on_chest | standing | camera | proud | emote proud | lantern (handR) | emote proud | arm hold_out @2.4 s |
| 1.50 | tess | stand / proud | down | hand_on_chest | standing | camera | proud | emote proud | lantern (handR) | emote proud | arm hold_out @2.4 s |
| 2.00 | tess | stand | down | down | standing | camera | proud | - | lantern (handR) | settled after emote proud | arm hold_out @2.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 0.00 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | full | snap onto the odd detail: a lantern burning in daylight | lantern held by tess (-9.2, -6.6) lit |
| 0.50 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | full | snap onto the odd detail: a lantern burning in daylight | lantern held by tess (-9.2, -6.6) lit |
| 1.00 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | full | snap onto the odd detail: a lantern burning in daylight | lantern held by tess (-9.2, -6.6) lit |
| 1.50 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | full | snap onto the odd detail: a lantern burning in daylight | lantern held by tess (-9.2, -6.6) lit |
| 2.00 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | full | snap onto the odd detail: a lantern burning in daylight | lantern held by tess (-9.2, -6.6) lit |

**cut to b0s1: full -> medium; n/a (no two characters in both shots); motivated by tess arm hold_out, sfx sparkle**

## b0s1: 2.37-3.83 s, frames 71-114, medium / eye / normal lens

Purpose: detail insert: she lifts the small glass lantern up by her face. Why: detail insert: she lifts the small glass lantern up by her face. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2.37 | tess | stand | down | down | standing | camera | proud | keyed arm/body motion | lantern (handR) | settled after emote proud | arm hold_out @2.4 s |
| 2.87 | tess | stand | down | hold_out | standing | camera | proud | arm hold_out | lantern (handR) | arm hold_out | emote nod @2.9 s |
| 3.37 | tess | stand | down | hold_out | standing | camera | proud | emote nod | lantern (handR) | emote nod | arm relaxed @3.9 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 2.37 | push | 0.00-1.47 | 3.5 % | smootherstep | 0 % | medium | detail insert: she lifts the small glass lantern up by her face | lantern held by tess (-9.2, -6.6) lit |
| 2.87 | push | 0.00-1.47 | 3.5 % | smootherstep | 34 % | medium | detail insert: she lifts the small glass lantern up by her face | lantern held by tess (-9.2, -6.6) lit |
| 3.37 | push | 0.00-1.47 | 3.5 % | smootherstep | 68 % | medium | detail insert: she lifts the small glass lantern up by her face | lantern held by tess (-9.2, -6.6) lit |

**cut to b0s2: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by tess arm relaxed**

## b0s2: 3.83-4.37 s, frames 115-130, medium / eye / normal lens

Purpose: she glances at the sky: the whole family must be home. Why: she glances at the sky: the whole family must be home. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3.83 | tess | stand | down | hold_out | standing | ahead | proud | keyed arm/body motion | lantern (handR) | settled after emote nod | arm relaxed @3.9 s |
| 4.33 | tess | stand | down | relaxed | standing | ottie | proud | arm relaxed | lantern (handR) | arm relaxed | walk @4.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 3.83 | push | 0.00-0.53 | 3.2 % | smootherstep | 0 % | medium | she glances at the sky: the whole family must be home | lantern held by tess (-9.2, -6.6) lit |
| 4.33 | push | 0.00-0.53 | 3.2 % | smootherstep | 94 % | medium | she glances at the sky: the whole family must be home | lantern held by tess (-9.2, -6.6) lit |

- C12 MOVE_TOO_SHORT: push runs 0.53 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b0s3: medium -> wide; n/a (no two characters in both shots); motivated by tess walk, keeper emote wave**

## b0s3: 4.37-5.97 s, frames 131-178, wide / eye / normal lens

Purpose: behind her the lamp keeper waves her on. Why: behind her the lamp keeper waves her on. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 4.37 | keeper | stand | down | down | standing | tess | happy | keyed arm/body motion | - | idle | emote wave @4.4 s |
| 4.37 | tess | stand | down | relaxed | standing | ottie | proud | arm relaxed | lantern (handR) | arm relaxed | walk @4.4 s |
| 4.87 | keeper | stand | down | wave_up | standing | tess | happy | emote wave | - | emote wave | face smile @5.9 s |
| 4.87 | tess | stand | swing (walk) | swing (walk) | walking 2.8 steps/s | ottie | proud | - | lantern (handR) | walk to (-7.6, -6.6) | lookat @5.9 s |
| 5.37 | keeper | stand | down | wave_up | standing | tess | happy | emote wave | - | emote wave | face smile @5.9 s |
| 5.37 | tess | stand | swing (walk) | swing (walk) | walking 2.8 steps/s | ottie | proud | - | lantern (handR) | walk to (-7.6, -6.6) | lookat @5.9 s |
| 5.87 | keeper | stand | down | wave_up | standing | ottie | happy | keyed arm/body motion | - | settled after emote wave | face smile @5.9 s |
| 5.87 | tess | stand | down | relaxed | standing | ottie | proud | keyed arm/body motion | lantern (handR) | settled after walk | lookat @5.9 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 4.37 | arc | 0.00-1.60 | 7.0 deg | smootherstep | 0 % | wide | behind her the lamp keeper waves her on | lantern held by tess (-9.2, -6.6) lit |
| 4.87 | arc | 0.00-1.60 | 7.0 deg | smootherstep | 31 % | wide | behind her the lamp keeper waves her on | lantern held by tess (-8.8, -6.6) lit |
| 5.37 | arc | 0.00-1.60 | 7.0 deg | smootherstep | 63 % | wide | behind her the lamp keeper waves her on | lantern held by tess (-8.1, -6.6) lit |
| 5.87 | arc | 0.00-1.60 | 7.0 deg | smootherstep | 94 % | wide | behind her the lamp keeper waves her on | lantern held by tess (-7.6, -6.6) lit |

**cut to b1s0: same size class (wide): jump-cut risk unless the angle changes; same side of the keeper-tess line; motivated by keeper face smile, tess lookat, new beat (new line)**

## b1s0: 5.97-8.33 s, frames 179-249, wide / low / normal lens

Purpose: the lamp keeper, an old man with a tin can, nods down at her. Why: low angle: he is the one who sets the rule. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 5.97 | keeper | stand | down | wave_up | standing | ottie | happy | keyed arm/body motion | - | face smile | emote nod @6.9 s |
| 5.97 | tess | stand | down | relaxed | standing | ottie | proud | keyed arm/body motion | lantern (handR) | lookat | turn @6.9 s |
| 6.47 | keeper | stand | down | down | standing | ottie | smile | keyed arm/body motion | - | face smile | emote nod @6.9 s |
| 6.47 | tess | stand / between (near turn_head) | down | relaxed | standing | keeper | proud | - | lantern (handR) | lookat | turn @6.9 s |
| 6.97 | keeper | stand | down | down | standing | ottie | smile | emote nod | - | emote nod | emote point @8.4 s |
| 6.97 | tess | stand / between (near turn_head) | down | relaxed | standing | keeper | proud | - | lantern (handR) | turn | turn @8.4 s |
| 7.47 | keeper | stand | down | down | standing | ottie | smile | emote nod | - | emote nod | emote point @8.4 s |
| 7.47 | tess | stand / between (near turn_head) | down | relaxed | standing | keeper | proud | - | lantern (handR) | settled after turn | turn @8.4 s |
| 7.97 | keeper | stand | down | down | standing | ottie | smile | - | - | settled after emote nod | emote point @8.4 s |
| 7.97 | tess | stand / between (near turn_head) | down | relaxed | standing | keeper | proud | - | lantern (handR) | settled after turn | turn @8.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 5.97 | arc | 0.00-2.37 | 7.0 deg | smootherstep | 0 % | wide | low angle: he is the one who sets the rule | lantern held by tess (-7.6, -6.6) lit |
| 6.47 | arc | 0.00-2.37 | 7.0 deg | smootherstep | 21 % | wide | low angle: he is the one who sets the rule | lantern held by tess (-7.6, -6.6) lit |
| 6.97 | arc | 0.00-2.37 | 7.0 deg | smootherstep | 42 % | wide | low angle: he is the one who sets the rule | lantern held by tess (-7.6, -6.6) lit |
| 7.47 | arc | 0.00-2.37 | 7.0 deg | smootherstep | 63 % | wide | low angle: he is the one who sets the rule | lantern held by tess (-7.6, -6.6) lit |
| 7.97 | arc | 0.00-2.37 | 7.0 deg | smootherstep | 85 % | wide | low angle: he is the one who sets the rule | lantern held by tess (-7.6, -6.6) lit |

**cut to b1s1: wide -> medium; same side of the keeper-tess line; motivated by keeper emote point, tess turn**

## b1s1: 8.33-9.97 s, frames 250-298, medium / eye / normal lens

Purpose: he holds up one finger: one per family. Why: he holds up one finger: one per family. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 8.33 | keeper | stand | down | down | standing | ottie | smile | keyed arm/body motion | - | settled after emote nod | emote point @8.4 s |
| 8.33 | tess | stand / between (near turn_head) | down | relaxed | standing | keeper | proud | - | lantern (handR) | settled after turn | turn @8.4 s |
| 8.83 | keeper | stand / lean_fwd | down | point | standing | ottie | determined | emote point | - | emote point | body look_up @16.2 s |
| 8.83 | tess | stand / between (near turn_head) | down | relaxed | standing | ahead | proud | - | lantern (handR) | settled after turn | emote gulp @10.0 s |
| 9.33 | keeper | stand / lean_fwd | down | point | standing | ottie | determined | emote point | - | emote point | body look_up @16.2 s |
| 9.33 | tess | stand / between (near turn_head) | down | relaxed | standing | ahead | proud | - | lantern (handR) | settled after turn | emote gulp @10.0 s |
| 9.83 | keeper | stand | down | relaxed | standing | ottie | determined | keyed arm/body motion | - | settled after emote point | body look_up @16.2 s |
| 9.83 | tess | stand / between (near turn_head) | down | relaxed | standing | ahead | proud | - | lantern (handR) | settled after turn | emote gulp @10.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 8.33 | push | 0.00-1.63 | 3.5 % | smootherstep | 0 % | medium | he holds up one finger: one per family | lantern held by tess (-7.6, -6.6) lit |
| 8.83 | push | 0.00-1.63 | 3.5 % | smootherstep | 31 % | medium | he holds up one finger: one per family | lantern held by tess (-7.6, -6.6) lit |
| 9.33 | push | 0.00-1.63 | 3.5 % | smootherstep | 61 % | medium | he holds up one finger: one per family | lantern held by tess (-7.6, -6.6) lit |
| 9.83 | push | 0.00-1.63 | 3.5 % | smootherstep | 92 % | medium | he holds up one finger: one per family | lantern held by tess (-7.6, -6.6) lit |

**cut to b1s2: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by tess emote gulp**

## b1s2: 9.97-11.50 s, frames 299-344, medium / eye / normal lens

Purpose: Tess looks where he points: the sun is low. Why: Tess looks where he points: the sun is low. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 9.97 | tess | stand / between (near turn_head) | down | relaxed | standing | camera | proud | keyed arm/body motion | lantern (handR) | settled after turn | emote gulp @10.0 s |
| 10.47 | tess | stand / between (near turn_head) | down | relaxed | standing | camera | worried | emote gulp | lantern (handR) | emote gulp | walk @12.1 s |
| 10.97 | tess | stand / between (near turn_head) | down | relaxed | standing | camera | worried | - | lantern (handR) | settled after emote gulp | walk @12.1 s |
| 11.47 | tess | stand / between (near turn_head) | down | relaxed | standing | camera | worried | - | lantern (handR) | settled after emote gulp | walk @12.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 9.97 | push | 0.00-1.53 | 3.5 % | smootherstep | 0 % | medium | Tess looks where he points: the sun is low | lantern held by tess (-7.6, -6.6) lit |
| 10.47 | push | 0.00-1.53 | 3.5 % | smootherstep | 33 % | medium | Tess looks where he points: the sun is low | lantern held by tess (-7.6, -6.6) lit |
| 10.97 | push | 0.00-1.53 | 3.5 % | smootherstep | 65 % | medium | Tess looks where he points: the sun is low | lantern held by tess (-7.6, -6.6) lit |
| 11.47 | push | 0.00-1.53 | 3.5 % | smootherstep | 98 % | medium | Tess looks where he points: the sun is low | lantern held by tess (-7.6, -6.6) lit |

**cut to b2s0: medium -> wide; n/a (no two characters in both shots); motivated by new beat (new line)**

## b2s0: 11.50-13.30 s, frames 345-398, wide / high / normal lens

Purpose: scale: one small girl and a long row of tall houses. Why: high and far: the street is long and she is small. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 11.50 | tess | stand / between (near turn_head) | down | relaxed | standing | camera | worried | - | lantern (handR) | settled after emote gulp | walk @12.1 s |
| 12.00 | tess | stand / between (near turn_head) | down | relaxed | standing | camera | worried | - | lantern (handR) | settled after emote gulp | walk @12.1 s |
| 12.50 | tess | stand / between (near turn_head) | swing (walk) | swing (walk) | walking 3.5 steps/s | camera | worried | - | lantern (handR) | walk to (-4.0, -6.6) | face worried @14.1 s |
| 13.00 | tess | stand / between (near turn_head) | swing (walk) | swing (walk) | walking 3.5 steps/s | camera | worried | - | lantern (handR) | walk to (-4.0, -6.6) | face worried @14.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 11.50 | arc | 0.00-1.80 | 7.0 deg | smootherstep | 0 % | wide | high and far: the street is long and she is small | lantern held by tess (-7.6, -6.6) lit |
| 12.00 | arc | 0.00-1.80 | 7.0 deg | smootherstep | 28 % | wide | high and far: the street is long and she is small | lantern held by tess (-7.6, -6.6) lit |
| 12.50 | arc | 0.00-1.80 | 7.0 deg | smootherstep | 56 % | wide | high and far: the street is long and she is small | lantern held by tess (-7.3, -6.6) lit |
| 13.00 | arc | 0.00-1.80 | 7.0 deg | smootherstep | 83 % | wide | high and far: the street is long and she is small | lantern held by tess (-6.3, -6.6) lit |

**cut to b2s1: wide -> landmark; n/a (no two characters in both shots); motivated by cut on tess's walk**

## b2s1: 13.30-14.03 s, frames 399-420, landmark / eye / normal lens

Purpose: her house, the last one at the far end. Why: her house, the last one at the far end. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 13.30 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 13.30 | arc | 0.00-0.73 | 3.7 deg | smootherstep | 0 % | landmark | her house, the last one at the far end | lantern held by tess (-5.8, -6.6) lit |
| 13.80 | arc | 0.00-0.73 | 3.7 deg | smootherstep | 68 % | landmark | her house, the last one at the far end | lantern held by tess (-4.8, -6.6) lit |

- C12 MOVE_TOO_SHORT: arc runs 0.73 s, under 1.2 s for arc_orbit: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b2s2: landmark -> face; n/a (no two characters in both shots); motivated by tess face worried, cut on tess's walk**

## b2s2: 14.03-16.20 s, frames 421-485, face / eye / normal lens

Purpose: she bites her lip: that is a long way. Why: slow push: the distance sinks in. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 14.03 | tess | stand / between (near turn_head) | swing (walk) | swing (walk) | walking 3.5 steps/s | camera | worried | - | lantern (handR) | walk to (-4.0, -6.6) | face worried @14.1 s |
| 14.53 | tess | stand / between (near turn_head) | down | relaxed | standing | camera | worried | - | lantern (handR) | face worried | face shock @17.0 s |
| 15.03 | tess | stand / between (near turn_head) | down | relaxed | standing | camera | worried | - | lantern (handR) | settled after face worried | face shock @17.0 s |
| 15.53 | tess | stand / between (near turn_head) | down | relaxed | standing | camera | worried | - | lantern (handR) | settled after face worried | face shock @17.0 s |
| 16.03 | tess | stand / between (near turn_head) | down | relaxed | standing | camera | worried | - | lantern (handR) | settled after face worried | face shock @17.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 14.03 | push | 0.00-2.17 | 5.0 % | smootherstep | 0 % | face | slow push: the distance sinks in | lantern held by tess (-4.4, -6.6) lit |
| 14.53 | push | 0.00-2.17 | 5.0 % | smootherstep | 23 % | face | slow push: the distance sinks in | lantern held by tess (-4.0, -6.6) lit |
| 15.03 | push | 0.00-2.17 | 5.0 % | smootherstep | 46 % | face | slow push: the distance sinks in | lantern held by tess (-4.0, -6.6) lit |
| 15.53 | push | 0.00-2.17 | 5.0 % | smootherstep | 69 % | face | slow push: the distance sinks in | lantern held by tess (-4.0, -6.6) lit |
| 16.03 | push | 0.00-2.17 | 5.0 % | smootherstep | 92 % | face | slow push: the distance sinks in | lantern held by tess (-4.0, -6.6) lit |

**cut to b3s0: face -> medium; n/a (no two characters in both shots); motivated by keeper body look_up, new beat (new line)**

## b3s0: 16.20-17.13 s, frames 486-513, medium / eye / normal lens

Purpose: the keeper squints at the setting sun. Why: the keeper squints at the setting sun. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 16.20 | keeper | stand | down | down | standing | ottie | determined | keyed arm/body motion | - | body look_up | hold |
| 16.70 | keeper | stand / look_up | down | down | standing | ottie (up) | determined | - | - | body look_up | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 16.20 | push | 0.00-0.93 | 3.5 % | smootherstep | 0 % | medium | the keeper squints at the setting sun | lantern held by tess (-4.0, -6.6) lit |
| 16.70 | push | 0.00-0.93 | 3.5 % | smootherstep | 54 % | medium | the keeper squints at the setting sun | lantern held by tess (-4.0, -6.6) lit |

- C12 MOVE_TOO_SHORT: push runs 0.93 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b3s1: medium -> face; n/a (no two characters in both shots); motivated by tess face shock, tess emote freeze, sfx sparkle**

## b3s1: 17.13-18.53 s, frames 514-555, face / eye / normal lens

Purpose: her eyes go wide: the light is going. Why: snap: the moment she decides to run. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 17.13 | tess | stand / lean_back | lap | lap | standing | camera | shock | emote freeze | lantern (handR) | face shock, emote freeze | walk @18.5 s |
| 17.63 | tess | stand / lean_back | stop | stop | standing | camera | shock | keyed arm/body motion | lantern (handR) | face shock | walk @18.5 s |
| 18.13 | tess | stand | down | down | standing | camera | shock | keyed arm/body motion | lantern (handR) | settled after emote freeze | walk @18.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 17.13 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | face | snap: the moment she decides to run | lantern held by tess (-4.0, -6.6) lit |
| 17.63 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: the moment she decides to run | lantern held by tess (-4.0, -6.6) lit |
| 18.13 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: the moment she decides to run | lantern held by tess (-4.0, -6.6) lit |

**cut to b4s0: face -> wide; n/a (no two characters in both shots); motivated by tess walk, cut on tess's walk, new beat (new line)**

## b4s0: 18.53-20.17 s, frames 556-604, wide / eye / normal lens

Purpose: she runs the whole street with the lantern: a small girl, a long street. Why: the camera runs with her. Move: follow.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 18.53 | tess | stand / lean_fwd | swing (walk) | swing (walk) | running 4.5 steps/s | camera | shock | - | lantern (handR) | run to (1.5, -6.6) | face angry @20.2 s |
| 19.03 | tess | stand / between (near lean_fwd) | swing (walk) | swing (walk) | running 4.5 steps/s | camera | shock | - | lantern (handR) | run to (1.5, -6.6) | face angry @20.2 s |
| 19.53 | tess | stand / lean_fwd | swing (walk) | swing (walk) | running 4.5 steps/s | camera | shock | - | lantern (handR) | run to (1.5, -6.6) | face angry @20.2 s |
| 20.03 | tess | stand / between (near lean_fwd) | swing (walk) | swing (walk) | running 4.5 steps/s | camera | shock | - | lantern (handR) | run to (1.5, -6.6) | face angry @20.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 18.53 | follow | 0.00-1.63 | tracks subject | tracks subject | 0 % | wide | the camera runs with her | lantern held by tess (-4.0, -6.6) lit |
| 19.03 | follow | 0.00-1.63 | tracks subject | tracks subject | 31 % | wide | the camera runs with her | lantern held by tess (-3.1, -6.6) lit |
| 19.53 | follow | 0.00-1.63 | tracks subject | tracks subject | 61 % | wide | the camera runs with her | lantern held by tess (-1.6, -6.6) lit |
| 20.03 | follow | 0.00-1.63 | tracks subject | tracks subject | 92 % | wide | the camera runs with her | lantern held by tess (-0.1, -6.6) lit |

**cut to b4s1: wide -> full; n/a (no two characters in both shots); motivated by tess face angry, sfx poof, cut on tess's walk**

## b4s1: 20.17-22.03 s, frames 605-660, full / eye / normal lens

Purpose: she does not stop, lantern up. Why: tracking beside her as she runs. Move: follow.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 20.17 | tess | stand / between (near lean_fwd) | swing (walk) | swing (walk) | running 4.5 steps/s | camera | shock | - | lantern (handR) | run to (1.5, -6.6) | face angry @20.2 s |
| 20.67 | tess | stand / lean_fwd | swing (walk) | swing (walk) | running 4.5 steps/s | camera | angry | - | lantern (handR) | run to (1.5, -6.6) | face worried @22.0 s |
| 21.17 | tess | stand | down | down | standing | camera | angry | - | lantern (handR) | settled after face angry | face worried @22.0 s |
| 21.67 | tess | stand | down | down | standing | camera | angry | - | lantern (handR) | settled after face angry | face worried @22.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 20.17 | follow | 0.00-1.87 | tracks subject | tracks subject | 0 % | full | tracking beside her as she runs | lantern held by tess (0.3, -6.6) lit |
| 20.67 | follow | 0.00-1.87 | tracks subject | tracks subject | 27 % | full | tracking beside her as she runs | lantern held by tess (1.5, -6.6) lit |
| 21.17 | follow | 0.00-1.87 | tracks subject | tracks subject | 54 % | full | tracking beside her as she runs | lantern held by tess (1.5, -6.6) lit |
| 21.67 | follow | 0.00-1.87 | tracks subject | tracks subject | 80 % | full | tracking beside her as she runs | lantern held by tess (1.5, -6.6) lit |

**cut to b5s0: full -> wide; n/a (no two characters in both shots); motivated by ottie stance sit, ottie face sad, tess face worried, tess walk, sfx creak, sfx poof, cut on tess's walk, new beat (new line)**

## b5s0: 22.03-23.30 s, frames 661-698, wide / high / normal lens

Purpose: new place: a dark room, one small boy on a crate by the window. Why: high and slow: the small boy alone in the dark room, we look down on him. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 22.03 | ottie | sit | down | down | sitting | ahead | sad | keyed arm/body motion | - | face sad | emote nod @22.4 s |
| 22.53 | ottie | sit / look_down | lap | lap | sitting | camera | sad | emote nod | - | face sad, emote nod | body look_down @24.3 s |
| 23.03 | ottie | sit | lap | lap | sitting | camera | sad | emote nod | - | emote nod | body look_down @24.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 22.03 | push | 0.00-1.27 | 4.0 % | smootherstep | 0 % | wide | high and slow: the small boy alone in the dark room, we look down on him | lantern held by tess (3003.4, -0.3) unlit |
| 22.53 | push | 0.00-1.27 | 4.0 % | smootherstep | 39 % | wide | high and slow: the small boy alone in the dark room, we look down on him | lantern held by tess (3002.5, -0.0) unlit |
| 23.03 | push | 0.00-1.27 | 4.0 % | smootherstep | 79 % | wide | high and slow: the small boy alone in the dark room, we look down on him | lantern held by tess (3001.1, 0.5) unlit |

**cut to b5s1: wide -> medium; n/a (no two characters in both shots); motivated by cut on tess's walk**

## b5s1: 23.30-24.23 s, frames 699-726, medium / high / normal lens

Purpose: Ottie, small and still in the dark. Why: high: Tess looks down at her seated little brother. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 23.30 | ottie | sit | lap | lap | sitting | camera | sad | - | - | settled after emote nod | body look_down @24.3 s |
| 23.80 | ottie | sit | lap | lap | sitting | camera | sad | - | - | settled after emote nod | body look_down @24.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 23.30 | push | 0.00-0.93 | 3.5 % | smootherstep | 0 % | medium | high: Tess looks down at her seated little brother | lantern held by tess (3000.3, 0.7) unlit |
| 23.80 | push | 0.00-0.93 | 3.5 % | smootherstep | 54 % | medium | high: Tess looks down at her seated little brother | lantern held by tess (2999.5, 1.0) unlit |

- C12 MOVE_TOO_SHORT: push runs 0.93 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b5s2: medium -> full; n/a (no two characters in both shots); motivated by ottie body look_down**

## b5s2: 24.23-26.30 s, frames 727-788, full / eye / normal lens

Purpose: Tess comes in, out of breath, the lantern lighting her face, Ottie on his crate. Why: Tess comes in, out of breath, the lantern lighting her face, Ottie on his crate. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 24.23 | tess | stand | down | down | standing | camera | worried | - | lantern (handR) | settled after turn | walk @26.3 s |
| 24.23 | ottie | sit | lap | lap | sitting | camera | sad | keyed arm/body motion | - | settled after emote nod | body look_down @24.3 s |
| 24.73 | tess | stand | down | down | standing | camera | worried | - | lantern (handR) | settled after turn | walk @26.3 s |
| 24.73 | ottie | sit / look_down | lap | lap | sitting | camera (down) | sad | keyed arm/body motion | - | body look_down | body look_up @26.3 s |
| 25.23 | tess | stand | down | down | standing | camera | worried | - | lantern (handR) | settled after turn | walk @26.3 s |
| 25.23 | ottie | sit / look_down | lap | lap | sitting | camera (down) | sad | - | - | settled after body look_down | body look_up @26.3 s |
| 25.73 | tess | stand | down | down | standing | camera | worried | - | lantern (handR) | settled after turn | walk @26.3 s |
| 25.73 | ottie | sit / look_down | lap | lap | sitting | camera (down) | sad | - | - | settled after body look_down | body look_up @26.3 s |
| 26.23 | tess | stand | down | down | standing | ahead | worried | - | lantern (handR) | settled after turn | walk @26.3 s |
| 26.23 | ottie | sit / look_down | lap | lap | sitting | camera (down) | sad | keyed arm/body motion | - | settled after body look_down | body look_up @26.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 24.23 | push | 0.00-2.07 | 3.5 % | smootherstep | 0 % | full | Tess comes in, out of breath, the lantern lighting her face, Ottie on his crate | lantern held by tess (2999.5, 1.0) unlit |
| 24.73 | push | 0.00-2.07 | 3.5 % | smootherstep | 24 % | full | Tess comes in, out of breath, the lantern lighting her face, Ottie on his crate | lantern held by tess (2999.5, 1.0) unlit |
| 25.23 | push | 0.00-2.07 | 3.5 % | smootherstep | 48 % | full | Tess comes in, out of breath, the lantern lighting her face, Ottie on his crate | lantern held by tess (2999.5, 1.0) unlit |
| 25.73 | push | 0.00-2.07 | 3.5 % | smootherstep | 73 % | full | Tess comes in, out of breath, the lantern lighting her face, Ottie on his crate | lantern held by tess (2999.5, 1.0) unlit |
| 26.23 | push | 0.00-2.07 | 3.5 % | smootherstep | 97 % | full | Tess comes in, out of breath, the lantern lighting her face, Ottie on his crate | lantern held by tess (2999.5, 1.0) unlit |

**cut to b6s0: full -> wide; n/a (no two characters in both shots); motivated by tess walk, tess face worried, ottie body look_up, cut on tess's walk, new beat (new line)**

## b6s0: 26.30-27.63 s, frames 789-828, wide / high / normal lens

Purpose: he looks up as she crosses past him to the counter. Why: high and wide: the dark room around the small boy. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 26.30 | ottie | sit / look_down | lap | lap | sitting | camera (down) | sad | keyed arm/body motion | - | body look_up | emote gulp @27.7 s |
| 26.80 | ottie | sit / look_up | lap | lap | sitting | camera (up) | sad | - | - | body look_up | emote gulp @27.7 s |
| 27.30 | ottie | sit / look_up | lap | lap | sitting | camera (up) | sad | - | - | settled after body look_up | emote gulp @27.7 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 26.30 | arc | 0.00-1.33 | 6.7 deg | smootherstep | 0 % | wide | high and wide: the dark room around the small boy | lantern held by tess (2999.5, 1.0) unlit |
| 26.80 | arc | 0.00-1.33 | 6.7 deg | smootherstep | 38 % | wide | high and wide: the dark room around the small boy | lantern held by tess (3000.2, 0.7) unlit |
| 27.30 | arc | 0.00-1.33 | 6.7 deg | smootherstep | 75 % | wide | high and wide: the dark room around the small boy | lantern held by tess (3001.2, 0.3) unlit |

**cut to b6s1: wide -> face; n/a (no two characters in both shots); motivated by ottie emote gulp, cut on tess's walk**

## b6s1: 27.63-29.20 s, frames 829-875, face / high / normal lens

Purpose: he swallows, eyes on the window. Why: high slow push: what she believes about him, seen from her height. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 27.63 | ottie | sit / look_up | lap | lap | sitting | camera (up) | sad | keyed arm/body motion | - | settled after body look_up | emote gulp @27.7 s |
| 28.13 | ottie | sit / look_up | lap | lap | sitting | camera (up) | worried | emote gulp | - | emote gulp | emote shock @31.5 s |
| 28.63 | ottie | sit / look_up | lap | lap | sitting | camera (up) | worried | - | - | settled after emote gulp | emote shock @31.5 s |
| 29.13 | ottie | sit / look_up | lap | lap | sitting | camera (up) | worried | - | - | settled after emote gulp | emote shock @31.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 27.63 | push | 0.00-1.57 | 5.0 % | smootherstep | 0 % | face | high slow push: what she believes about him, seen from her height | lantern held by tess (3001.9, -0.1) unlit |
| 28.13 | push | 0.00-1.57 | 5.0 % | smootherstep | 32 % | face | high slow push: what she believes about him, seen from her height | lantern held by tess (3003.0, -0.5) unlit |
| 28.63 | push | 0.00-1.57 | 5.0 % | smootherstep | 64 % | face | high slow push: what she believes about him, seen from her height | lantern held by tess (3003.6, -0.8) unlit |
| 29.13 | push | 0.00-1.57 | 5.0 % | smootherstep | 96 % | face | high slow push: what she believes about him, seen from her height | lantern held by tess (3003.6, -0.8) unlit |

**cut to b7s0: face -> medium; n/a (no two characters in both shots); motivated by tess emote nod, tess reach, new beat (new line)**

## b7s0: 29.20-30.27 s, frames 876-907, medium / eye / normal lens

Purpose: she lifts the lantern toward the counter. Why: she lifts the lantern toward the counter. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 29.20 | tess | stand | down | down | standing | ahead | worried | emote nod | lantern (handR) | emote nod | reach @29.5 s |
| 29.70 | tess | stand / look_down | down | reach (IK target) | standing | ahead (down) | worried | emote nod | lantern (handR) | emote nod, reach | emote point @30.3 s |
| 30.20 | tess | stand | down | reach (IK target) | standing | ahead | worried | keyed arm/body motion | - | reach | emote point @30.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 29.20 | push | 0.00-1.07 | 3.5 % | smootherstep | 0 % | medium | she lifts the lantern toward the counter | lantern held by tess (3003.6, -0.8) unlit |
| 29.70 | push | 0.00-1.07 | 3.5 % | smootherstep | 47 % | medium | she lifts the lantern toward the counter | lantern held by tess (3003.6, -0.8) unlit |
| 30.20 | push | 0.00-1.07 | 3.5 % | smootherstep | 94 % | medium | she lifts the lantern toward the counter | lantern placed (3002.9, 1.1, -0.8) unlit |

**cut to b7s1: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by tess emote point**

## b7s1: 30.27-31.50 s, frames 908-944, medium / eye / normal lens

Purpose: detail insert: the lantern set down on the counter. Why: detail insert: the lantern set down on the counter. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 30.27 | tess | stand | down | reach (IK target) | standing | ahead | worried | keyed arm/body motion | - | reach | emote point @30.3 s |
| 30.77 | tess | stand / lean_fwd | point | down | standing | ahead | determined | emote point | - | emote point | face smile @31.5 s |
| 31.27 | tess | stand / lean_fwd | forward | down | standing | ahead | determined | keyed arm/body motion | - | settled after emote point | face smile @31.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 30.27 | push | 0.00-1.23 | 3.5 % | smootherstep | 0 % | medium | detail insert: the lantern set down on the counter | lantern placed (3002.9, 1.1, -0.8) unlit |
| 30.77 | push | 0.00-1.23 | 3.5 % | smootherstep | 41 % | medium | detail insert: the lantern set down on the counter | lantern placed (3002.9, 1.1, -0.8) unlit |
| 31.27 | push | 0.00-1.23 | 3.5 % | smootherstep | 81 % | medium | detail insert: the lantern set down on the counter | lantern placed (3002.9, 1.1, -0.8) unlit |

**cut to b7s2: medium -> face; n/a (no two characters in both shots); motivated by tess face smile, ottie emote shock, sfx pop, sfx hit, sfx sparkle, sfx poof, flash**

## b7s2: 31.50-33.10 s, frames 945-992, face / high / normal lens

Purpose: the room fills with warm light on his face. Why: high snap: the light comes on over his upturned face. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 31.50 | ottie | sit / look_up | lap | lap | sitting | camera (up) | worried | keyed arm/body motion | - | settled after emote gulp | emote shock @31.5 s |
| 32.00 | ottie | sit / stagger | up | up | sitting | camera | shock | emote shock | - | emote shock | face sad @33.1 s |
| 32.50 | ottie | sit / stagger | up | up | sitting | camera | shock | keyed arm/body motion | - | settled after emote shock | face sad @33.1 s |
| 33.00 | ottie | sit | down | down | sitting | camera | shock | keyed arm/body motion | - | settled after emote shock | face sad @33.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 31.50 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | face | high snap: the light comes on over his upturned face | lantern placed (3002.9, 1.1, -0.8) unlit |
| 32.00 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | high snap: the light comes on over his upturned face | lantern placed (3002.9, 1.1, -0.8) lit |
| 32.50 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | high snap: the light comes on over his upturned face | lantern placed (3002.9, 1.1, -0.8) lit |
| 33.00 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | high snap: the light comes on over his upturned face | lantern placed (3002.9, 1.1, -0.8) lit |

**cut to b8s0: face -> medium; n/a (no two characters in both shots); motivated by ottie face sad, sfx sparkle, new beat (new line)**

## b8s0: 33.10-35.10 s, frames 993-1052, medium / high / normal lens

Purpose: he shakes his head: not the dark. Why: high: her view of him on the bench. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 33.10 | ottie | sit | down | down | sitting | camera | shock | keyed arm/body motion | - | face sad | emote shake_head @34.3 s |
| 33.60 | ottie | sit | down | down | sitting | camera | sad | - | - | face sad | emote shake_head @34.3 s |
| 34.10 | ottie | sit | down | down | sitting | camera | sad | - | - | settled after face sad | emote shake_head @34.3 s |
| 34.60 | ottie | sit / between (near stand) | down | down | sitting | ahead | sad | emote shake_head | - | emote shake_head | emote nod @39.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 33.10 | push | 0.00-2.00 | 3.5 % | smootherstep | 0 % | medium | high: her view of him on the bench | lantern placed (3002.9, 1.1, -0.8) lit |
| 33.60 | push | 0.00-2.00 | 3.5 % | smootherstep | 25 % | medium | high: her view of him on the bench | lantern placed (3002.9, 1.1, -0.8) lit |
| 34.10 | push | 0.00-2.00 | 3.5 % | smootherstep | 50 % | medium | high: her view of him on the bench | lantern placed (3002.9, 1.1, -0.8) lit |
| 34.60 | push | 0.00-2.00 | 3.5 % | smootherstep | 75 % | medium | high: her view of him on the bench | lantern placed (3002.9, 1.1, -0.8) lit |

**cut to b8s1: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by tess emote think**

## b8s1: 35.10-36.57 s, frames 1053-1096, medium / eye / normal lens

Purpose: she waits for the rest, the lantern beside her. Why: she waits for the rest, the lantern beside her. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 35.10 | tess | stand | down | down | standing | camera | smile | keyed arm/body motion | - | settled after face smile | emote think @35.1 s |
| 35.60 | tess | stand / tilt | down | on_chin | standing | camera | thinking | emote think | - | emote think | face shock @36.6 s |
| 36.10 | tess | stand / tilt | down | on_mouth | standing | camera | thinking | keyed arm/body motion | - | settled after emote think | face shock @36.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 35.10 | push | 0.00-1.47 | 3.5 % | smootherstep | 0 % | medium | she waits for the rest, the lantern beside her | lantern placed (3002.9, 1.1, -0.8) lit |
| 35.60 | push | 0.00-1.47 | 3.5 % | smootherstep | 34 % | medium | she waits for the rest, the lantern beside her | lantern placed (3002.9, 1.1, -0.8) lit |
| 36.10 | push | 0.00-1.47 | 3.5 % | smootherstep | 68 % | medium | she waits for the rest, the lantern beside her | lantern placed (3002.9, 1.1, -0.8) lit |

**cut to b8s2: medium -> face; n/a (no two characters in both shots); motivated by tess face shock**

## b8s2: 36.57-37.13 s, frames 1097-1113, face / eye / normal lens

Purpose: she freezes: he was scared for her. Why: snap: the reframe lands on her. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 36.57 | tess | stand | down | down | standing | camera | thinking | keyed arm/body motion | - | settled after emote think | face shock @36.6 s |
| 37.07 | tess | stand | down | down | standing | camera | shock | - | - | face shock | face happy @39.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 36.57 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | face | snap: the reframe lands on her | lantern placed (3002.9, 1.1, -0.8) lit |
| 37.07 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: the reframe lands on her | lantern placed (3002.9, 1.1, -0.8) lit |

- C12 ZOOM_UNMOTIVATED: snap zoom at 36.57 s with no sfx, flash or emote within 0.3 s (the compiler's own whoosh does not count): put it on a beat

**cut to b8s3: same size class (face): jump-cut risk unless the angle changes; n/a (no two characters in both shots); UNMOTIVATED**

## b8s3: 37.13-39.27 s, frames 1114-1177, face / high / normal lens

Purpose: he looks up at her. Why: high slow push: he looks up at her, the true line held. Move: push; hold: true.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 37.13 | ottie | sit | down | down | sitting | camera | sad | - | - | settled after emote shake_head | emote nod @39.3 s |
| 37.63 | ottie | sit | down | down | sitting | camera | sad | - | - | settled after emote shake_head | emote nod @39.3 s |
| 38.13 | ottie | sit | down | down | sitting | camera | sad | - | - | settled after emote shake_head | emote nod @39.3 s |
| 38.63 | ottie | sit | down | down | sitting | camera | sad | - | - | settled after emote shake_head | emote nod @39.3 s |
| 39.13 | ottie | sit | down | down | sitting | camera | sad | keyed arm/body motion | - | settled after emote shake_head | emote nod @39.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 37.13 | push | 0.00-2.13 | 5.0 % | smootherstep | 0 % | face | high slow push: he looks up at her, the true line held | lantern placed (3002.9, 1.1, -0.8) lit |
| 37.63 | push | 0.00-2.13 | 5.0 % | smootherstep | 23 % | face | high slow push: he looks up at her, the true line held | lantern placed (3002.9, 1.1, -0.8) lit |
| 38.13 | push | 0.00-2.13 | 5.0 % | smootherstep | 47 % | face | high slow push: he looks up at her, the true line held | lantern placed (3002.9, 1.1, -0.8) lit |
| 38.63 | push | 0.00-2.13 | 5.0 % | smootherstep | 70 % | face | high slow push: he looks up at her, the true line held | lantern placed (3002.9, 1.1, -0.8) lit |
| 39.13 | push | 0.00-2.13 | 5.0 % | smootherstep | 94 % | face | high slow push: he looks up at her, the true line held | lantern placed (3002.9, 1.1, -0.8) lit |

**cut to b9s0: face -> wide; n/a (no two characters in both shots); motivated by tess face happy, ottie emote nod, sfx poof, new beat (new line)**

## b9s0: 39.27-41.20 s, frames 1178-1235, wide / high / normal lens

Purpose: Ottie by the lit window, the room warm now. Why: high and wide: the same room as the dark opening, now warm. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 39.27 | ottie | sit | down | down | sitting | camera | sad | emote nod | - | emote nod | face happy @41.9 s |
| 39.77 | ottie | sit / look_down | down | down | sitting | camera (down) | sad | emote nod | - | emote nod | face happy @41.9 s |
| 40.27 | ottie | sit | down | down | sitting | camera | sad | - | - | settled after emote nod | face happy @41.9 s |
| 40.77 | ottie | sit | down | down | sitting | camera | sad | - | - | settled after emote nod | face happy @41.9 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 39.27 | arc | 0.00-1.93 | 7.0 deg | smootherstep | 0 % | wide | high and wide: the same room as the dark opening, now warm | lantern placed (3002.9, 1.1, -0.8) lit |
| 39.77 | arc | 0.00-1.93 | 7.0 deg | smootherstep | 26 % | wide | high and wide: the same room as the dark opening, now warm | lantern placed (3002.9, 1.1, -0.8) lit |
| 40.27 | arc | 0.00-1.93 | 7.0 deg | smootherstep | 52 % | wide | high and wide: the same room as the dark opening, now warm | lantern placed (3002.9, 1.1, -0.8) lit |
| 40.77 | arc | 0.00-1.93 | 7.0 deg | smootherstep | 78 % | wide | high and wide: the same room as the dark opening, now warm | lantern placed (3002.9, 1.1, -0.8) lit |

**cut to b9s1: wide -> medium; n/a (no two characters in both shots); motivated by tess emote proud**

## b9s1: 41.20-41.80 s, frames 1236-1253, medium / eye / normal lens

Purpose: she smiles by the lantern: last again, and that is fine. Why: she smiles by the lantern: last again, and that is fine. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 41.20 | tess | stand | down | down | standing | camera | happy | keyed arm/body motion | - | settled after face happy | emote proud @41.3 s |
| 41.70 | tess | stand / proud | down | clutch | standing | camera | proud | emote proud | - | emote proud | emote nod @44.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 41.20 | push | 0.00-0.60 | 3.5 % | smootherstep | 0 % | medium | she smiles by the lantern: last again, and that is fine | lantern placed (3002.9, 1.1, -0.8) lit |
| 41.70 | push | 0.00-0.60 | 3.5 % | smootherstep | 83 % | medium | she smiles by the lantern: last again, and that is fine | lantern placed (3002.9, 1.1, -0.8) lit |

- C12 MOVE_TOO_SHORT: push runs 0.60 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b9s2: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by ottie face happy, ottie emote laugh, sfx pop**

## b9s2: 41.80-43.40 s, frames 1254-1301, medium / high / normal lens

Purpose: Ottie laughs in the lantern light. Why: high: from her height, his face in the lantern light. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 41.80 | ottie | sit | down | down | sitting | camera | sad | keyed arm/body motion | - | settled after emote nod | face happy @41.9 s |
| 42.30 | ottie | sit / lean_back | down | down | sitting | camera | laugh | emote laugh | - | face happy, emote laugh | face happy @43.4 s |
| 42.80 | ottie | sit / lean_back | down | down | sitting | camera | laugh | emote laugh | - | emote laugh | face happy @43.4 s |
| 43.30 | ottie | sit | down | down | sitting | camera | laugh | - | - | settled after emote laugh | face happy @43.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 41.80 | push | 0.00-1.60 | 3.5 % | smootherstep | 0 % | medium | high: from her height, his face in the lantern light | lantern placed (3002.9, 1.1, -0.8) lit |
| 42.30 | push | 0.00-1.60 | 3.5 % | smootherstep | 31 % | medium | high: from her height, his face in the lantern light | lantern placed (3002.9, 1.1, -0.8) lit |
| 42.80 | push | 0.00-1.60 | 3.5 % | smootherstep | 62 % | medium | high: from her height, his face in the lantern light | lantern placed (3002.9, 1.1, -0.8) lit |
| 43.30 | push | 0.00-1.60 | 3.5 % | smootherstep | 94 % | medium | high: from her height, his face in the lantern light | lantern placed (3002.9, 1.1, -0.8) lit |

**cut to b10s0: medium -> wide; n/a (no two characters in both shots); motivated by ottie face happy, sfx sparkle, new beat (new line)**

## b10s0: 43.40-45.73 s, frames 1302-1371, wide / eye / normal lens

Purpose: she smiles, the lit lantern glowing on the counter beside her. Why: she smiles, the lit lantern glowing on the counter beside her. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 43.40 | tess | stand | down | down | standing | camera | proud | - | - | settled after emote proud | emote nod @44.5 s |
| 43.90 | tess | stand | down | down | standing | camera | proud | - | - | settled after emote proud | emote nod @44.5 s |
| 44.40 | tess | stand | down | down | standing | camera | proud | keyed arm/body motion | - | settled after emote proud | emote nod @44.5 s |
| 44.90 | tess | stand | down | down | standing | camera | proud | emote nod | - | emote nod | hold |
| 45.40 | tess | stand | down | down | standing | camera | proud | - | - | settled after emote nod | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 43.40 | arc | 0.00-2.33 | 7.0 deg | smootherstep | 0 % | wide | she smiles, the lit lantern glowing on the counter beside her | lantern placed (3002.9, 1.1, -0.8) lit |
| 43.90 | arc | 0.00-2.33 | 7.0 deg | smootherstep | 21 % | wide | she smiles, the lit lantern glowing on the counter beside her | lantern placed (3002.9, 1.1, -0.8) lit |
| 44.40 | arc | 0.00-2.33 | 7.0 deg | smootherstep | 43 % | wide | she smiles, the lit lantern glowing on the counter beside her | lantern placed (3002.9, 1.1, -0.8) lit |
| 44.90 | arc | 0.00-2.33 | 7.0 deg | smootherstep | 64 % | wide | she smiles, the lit lantern glowing on the counter beside her | lantern placed (3002.9, 1.1, -0.8) lit |
| 45.40 | arc | 0.00-2.33 | 7.0 deg | smootherstep | 86 % | wide | she smiles, the lit lantern glowing on the counter beside her | lantern placed (3002.9, 1.1, -0.8) lit |

- C12 NO_NEXT: tess's act list ends at 45.25 s, before the shot ends at 45.73 s, and no hold is declared: give tess a next act or write "hold"

**cut to b10s1: wide -> medium; n/a (no two characters in both shots); motivated by ottie emote nod**

## b10s1: 45.73-47.07 s, frames 1372-1411, medium / high / normal lens

Purpose: Ottie nods: not for the dark. Why: high push: the new rule, said quietly to the small boy. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 45.73 | ottie | sit | down | down | sitting | camera | happy | keyed arm/body motion | - | settled after face happy | emote nod @45.8 s |
| 46.23 | ottie | sit | down | down | sitting | camera | happy | emote nod | - | emote nod | hold |
| 46.73 | ottie | sit | down | down | sitting | camera | happy | - | - | settled after emote nod | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 45.73 | push | 0.00-1.33 | 5.0 % | smootherstep | 0 % | medium | high push: the new rule, said quietly to the small boy | lantern placed (3002.9, 1.1, -0.8) lit |
| 46.23 | push | 0.00-1.33 | 5.0 % | smootherstep | 37 % | medium | high push: the new rule, said quietly to the small boy | lantern placed (3002.9, 1.1, -0.8) lit |
| 46.73 | push | 0.00-1.33 | 5.0 % | smootherstep | 75 % | medium | high push: the new rule, said quietly to the small boy | lantern placed (3002.9, 1.1, -0.8) lit |

- C12 NO_NEXT: ottie's act list ends at 46.70 s, before the shot ends at 47.07 s, and no hold is declared: give ottie a next act or write "hold"

**cut to b10s2: medium -> wide; n/a (no two characters in both shots); UNMOTIVATED**

## b10s2: 47.07-49.00 s, frames 1412-1469, wide / high / normal lens

Purpose: the lit window: everyone is home. Why: high closing two-shot: the lit room holds them both. Move: arc (auto, not directed); hold: true.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 47.07 | ottie | sit | down | down | sitting | camera | happy | - | - | settled after emote nod | hold |
| 47.57 | ottie | sit | down | down | sitting | camera | happy | - | - | settled after emote nod | hold |
| 48.07 | ottie | sit | down | down | sitting | camera | happy | - | - | settled after emote nod | hold |
| 48.57 | ottie | sit | down | down | sitting | camera | happy | - | - | settled after emote nod | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 47.07 | arc | 0.00-1.93 | 7.0 deg | smootherstep | 0 % | wide | high closing two-shot: the lit room holds them both | lantern placed (3002.9, 1.1, -0.8) lit |
| 47.57 | arc | 0.00-1.93 | 7.0 deg | smootherstep | 26 % | wide | high closing two-shot: the lit room holds them both | lantern placed (3002.9, 1.1, -0.8) lit |
| 48.07 | arc | 0.00-1.93 | 7.0 deg | smootherstep | 52 % | wide | high closing two-shot: the lit room holds them both | lantern placed (3002.9, 1.1, -0.8) lit |
| 48.57 | arc | 0.00-1.93 | 7.0 deg | smootherstep | 78 % | wide | high closing two-shot: the lit room holds them both | lantern placed (3002.9, 1.1, -0.8) lit |

**end of film**
