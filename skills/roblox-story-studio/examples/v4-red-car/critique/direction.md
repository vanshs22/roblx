# Direction sheet: The Red Car

28 shots, keyframes every 0.5 s. Acts resolved: 54. Columns: body = stance / body pose; arms by nearest named pose (anim/poses.json); look = head target within 35 deg.

## b0s0: 0.00-1.40 s, frames 0-41, face / eye / normal lens

Purpose: frame 1: a kid gasps on a sunny street. Why: snap onto her gasp: the problem in the first second. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0.00 | rae | stand | down | down | standing | pru | shock | emote shock | - | emote shock | walk @1.1 s |
| 0.50 | rae | stand / stagger | up | up | standing | pru | shock | emote shock | - | emote shock | walk @1.1 s |
| 1.00 | rae | stand | down | down | standing | pru | shock | keyed arm/body motion | - | settled after emote shock | walk @1.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 0.00 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | face | snap onto her gasp: the problem in the first second | lunchbox held by sam (5.8, -1.4) |
| 0.50 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap onto her gasp: the problem in the first second | lunchbox held by sam (5.8, -1.4) |
| 1.00 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap onto her gasp: the problem in the first second | lunchbox held by sam (5.8, -1.4) |

**cut to b0s1: face -> medium; n/a (no two characters in both shots); motivated by rae walk, rae emote point, sam emote wave, sfx hit, cut on rae's walk**

## b0s1: 1.40-2.37 s, frames 42-70, medium / eye / normal lens

Purpose: she points down the street at Dad. Why: she points down the street at Dad. Move: follow.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1.40 | rae | stand / lean_fwd | swing (walk) | swing (walk) | walking 3.8 steps/s | pru | determined | emote point | - | walk to (-12.4, -6.2) | face worried @2.5 s |
| 1.90 | rae | stand / lean_fwd | swing (walk) | swing (walk) | walking 3.8 steps/s | pru | determined | emote point | - | walk to (-12.4, -6.2) | face worried @2.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 1.40 | follow | 0.00-0.97 | tracks subject | tracks subject | 0 % | medium | she points down the street at Dad | lunchbox held by sam (5.8, -1.4) |
| 1.90 | follow | 0.00-0.97 | tracks subject | tracks subject | 52 % | medium | she points down the street at Dad | lunchbox held by sam (5.8, -1.4) |

- C12 MOVE_TOO_SHORT: follow runs 0.97 s, under 1 s for pan_follow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b0s2: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by rae face worried, cut on rae's walk**

## b0s2: 2.37-4.33 s, frames 71-129, medium / eye / normal lens

Purpose: Dad waves by his red car, her lunchbox in his hand. Why: Dad waves by his red car, her lunchbox in his hand. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2.37 | sam | stand | down | wave_up | standing | rae | happy | emote wave | lunchbox (handL) | emote wave | opendoor @4.3 s |
| 2.87 | sam | stand | down | wave_up | standing | rae | happy | - | lunchbox (handL) | settled after emote wave | opendoor @4.3 s |
| 3.37 | sam | stand | down | shrug | standing | rae | happy | keyed arm/body motion | lunchbox (handL) | settled after emote wave | opendoor @4.3 s |
| 3.87 | sam | stand | down | down | standing | rae | happy | - | lunchbox (handL) | settled after emote wave | opendoor @4.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 2.37 | push | 0.00-1.97 | 3.5 % | smootherstep | 0 % | medium | Dad waves by his red car, her lunchbox in his hand | lunchbox held by sam (5.8, -1.4) |
| 2.87 | push | 0.00-1.97 | 3.5 % | smootherstep | 25 % | medium | Dad waves by his red car, her lunchbox in his hand | lunchbox held by sam (5.8, -1.4) |
| 3.37 | push | 0.00-1.97 | 3.5 % | smootherstep | 51 % | medium | Dad waves by his red car, her lunchbox in his hand | lunchbox held by sam (5.8, -1.4) |
| 3.87 | push | 0.00-1.97 | 3.5 % | smootherstep | 76 % | medium | Dad waves by his red car, her lunchbox in his hand | lunchbox held by sam (5.8, -1.4) |

**cut to b1s0: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by sam opendoor, rae walk, cut on rae's walk, new beat (new line)**

## b1s0: 4.33-5.87 s, frames 130-175, medium / eye / normal lens

Purpose: Dad opens the red car door. Why: the door opening: he is leaving. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 4.33 | sam | stand | down | down | standing | rae | happy | - | lunchbox (handL) | opendoor | face smile @5.2 s |
| 4.83 | sam | stand | down | reach (IK target) | standing | rae | determined | - | lunchbox (handL) | opendoor | face smile @5.2 s |
| 5.33 | sam | stand | down | reach (IK target) | standing | rae | smile | - | lunchbox (handL) | face smile | emote nod @7.6 s |
| 5.83 | sam | stand | down | down | standing | rae | smile | - | lunchbox (handL) | face smile | emote nod @7.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 4.33 | push | 0.00-1.53 | 3.5 % | smootherstep | 0 % | medium | the door opening: he is leaving | lunchbox held by sam (5.8, -1.4) |
| 4.83 | push | 0.00-1.53 | 3.5 % | smootherstep | 33 % | medium | the door opening: he is leaving | lunchbox held by sam (5.8, -1.4) |
| 5.33 | push | 0.00-1.53 | 3.5 % | smootherstep | 65 % | medium | the door opening: he is leaving | lunchbox held by sam (5.8, -1.4) |
| 5.83 | push | 0.00-1.53 | 3.5 % | smootherstep | 98 % | medium | the door opening: he is leaving | lunchbox held by sam (5.8, -1.4) |

**cut to b1s1: medium -> landmark; n/a (no two characters in both shots); UNMOTIVATED**

## b1s1: 5.87-7.43 s, frames 176-222, landmark / eye / normal lens

Purpose: insert: the traffic light, red for now. Why: insert: the traffic light, red for now. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 5.87 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 5.87 | arc | 0.00-1.57 | 7.0 deg | smootherstep | 0 % | landmark | insert: the traffic light, red for now | lunchbox held by sam (5.8, -1.4) |
| 6.37 | arc | 0.00-1.57 | 7.0 deg | smootherstep | 32 % | landmark | insert: the traffic light, red for now | lunchbox held by sam (5.8, -1.4) |
| 6.87 | arc | 0.00-1.57 | 7.0 deg | smootherstep | 64 % | landmark | insert: the traffic light, red for now | lunchbox held by sam (5.8, -1.4) |
| 7.37 | arc | 0.00-1.57 | 7.0 deg | smootherstep | 96 % | landmark | insert: the traffic light, red for now | lunchbox held by sam (5.8, -1.4) |

**cut to b1s2: landmark -> medium; n/a (no two characters in both shots); motivated by sam emote nod**

## b1s2: 7.43-9.10 s, frames 223-272, medium / eye / normal lens

Purpose: Rae walks faster, eyes on the light. Why: Rae walks faster, eyes on the light. Move: follow.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 7.43 | rae | stand | down | down | standing | pru | worried | - | - | face worried | walk @9.1 s |
| 7.93 | rae | stand | down | down | standing | pru | worried | - | - | settled after face worried | walk @9.1 s |
| 8.43 | rae | stand | down | down | standing | pru | worried | - | - | settled after face worried | walk @9.1 s |
| 8.93 | rae | stand | down | down | standing | pru | worried | - | - | settled after face worried | walk @9.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 7.43 | follow | 0.00-1.67 | tracks subject | tracks subject | 0 % | medium | Rae walks faster, eyes on the light | lunchbox held by sam (5.8, -1.4) |
| 7.93 | follow | 0.00-1.67 | tracks subject | tracks subject | 30 % | medium | Rae walks faster, eyes on the light | lunchbox held by sam (5.8, -1.4) |
| 8.43 | follow | 0.00-1.67 | tracks subject | tracks subject | 60 % | medium | Rae walks faster, eyes on the light | lunchbox held by sam (5.8, -1.4) |
| 8.93 | follow | 0.00-1.67 | tracks subject | tracks subject | 90 % | medium | Rae walks faster, eyes on the light | lunchbox held by sam (5.8, -1.4) |

**cut to b2s0: medium -> wide; n/a (no two characters in both shots); motivated by rae walk, rae face determined, cut on rae's walk, new beat (new line)**

## b2s0: 9.10-10.53 s, frames 273-315, wide / eye / normal lens

Purpose: she runs down the sunny sidewalk. Why: she runs down the sunny sidewalk. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 9.10 | rae | stand / lean_fwd | swing (walk) | swing (walk) | running 5.3 steps/s | camera | worried | - | - | run to (-3.4, -6.2) | emote shock @12.4 s |
| 9.60 | rae | stand / between (near lean_fwd) | swing (walk) | swing (walk) | running 5.3 steps/s | sam | determined | - | - | run to (-3.4, -6.2) | emote shock @12.4 s |
| 10.10 | rae | stand / between (near lean_fwd) | swing (walk) | swing (walk) | running 5.3 steps/s | pru | determined | - | - | run to (-3.4, -6.2) | emote shock @12.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 9.10 | arc | 0.00-1.43 | 7.0 deg | smootherstep | 0 % | wide | she runs down the sunny sidewalk | lunchbox held by sam (5.8, -1.4) |
| 9.60 | arc | 0.00-1.43 | 7.0 deg | smootherstep | 35 % | wide | she runs down the sunny sidewalk | lunchbox held by sam (5.8, -1.4) |
| 10.10 | arc | 0.00-1.43 | 7.0 deg | smootherstep | 70 % | wide | she runs down the sunny sidewalk | lunchbox held by sam (5.8, -1.4) |

**cut to b2s1: wide -> full; n/a (no two characters in both shots); motivated by cut on rae's walk**

## b2s1: 10.53-12.10 s, frames 316-362, full / eye / normal lens

Purpose: arms pumping, as fast as she can. Why: arms pumping, as fast as she can. Move: follow.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 10.53 | rae | stand / between (near lean_fwd) | swing (walk) | swing (walk) | running 5.3 steps/s | sam | determined | - | - | run to (-3.4, -6.2) | emote shock @12.4 s |
| 11.03 | rae | stand / lean_fwd | swing (walk) | swing (walk) | running 5.3 steps/s | sam | determined | - | - | run to (-3.4, -6.2) | emote shock @12.4 s |
| 11.53 | rae | stand / between (near lean_fwd) | swing (walk) | swing (walk) | running 5.3 steps/s | camera | determined | - | - | run to (-3.4, -6.2) | emote shock @12.4 s |
| 12.03 | rae | stand | down | down | standing | camera | determined | - | - | settled after face determined | emote shock @12.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 10.53 | follow | 0.00-1.57 | tracks subject | tracks subject | 0 % | full | arms pumping, as fast as she can | lunchbox held by sam (5.8, -1.4) |
| 11.03 | follow | 0.00-1.57 | tracks subject | tracks subject | 32 % | full | arms pumping, as fast as she can | lunchbox held by sam (5.8, -1.4) |
| 11.53 | follow | 0.00-1.57 | tracks subject | tracks subject | 64 % | full | arms pumping, as fast as she can | lunchbox held by sam (5.8, -1.4) |
| 12.03 | follow | 0.00-1.57 | tracks subject | tracks subject | 96 % | full | arms pumping, as fast as she can | lunchbox held by sam (5.8, -1.4) |

**cut to b3s0: same size class (full): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by pru walk, pru face happy, cut on pru's walk, new beat (new line)**

## b3s0: 12.10-13.10 s, frames 363-392, full / eye / normal lens

Purpose: Pru steps out of the bakery, all smiles. Why: Pru steps out of the bakery, all smiles. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 12.10 | pru | stand | swing (walk) | swing (walk) | walking 2.8 steps/s | camera | happy | - | - | walk to (-2.0, -6.4) | emote wave @14.1 s |
| 12.60 | pru | stand | swing (walk) | swing (walk) | walking 2.8 steps/s | camera | happy | - | - | walk to (-2.0, -6.4) | emote wave @14.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 12.10 | push | 0.00-1.00 | 3.5 % | smootherstep | 0 % | full | Pru steps out of the bakery, all smiles | lunchbox held by sam (5.8, -1.4) |
| 12.60 | push | 0.00-1.00 | 3.5 % | smootherstep | 50 % | full | Pru steps out of the bakery, all smiles | lunchbox held by sam (5.8, -1.4) |

**cut to b3s1: full -> face; n/a (no two characters in both shots); motivated by cut on pru's walk**

## b3s1: 13.10-14.17 s, frames 393-424, face / eye / normal lens

Purpose: Rae skids: not now. Why: snap: the obstacle. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 13.10 | rae | stand | cheer | cheer | standing | camera | shock | keyed arm/body motion | - | settled after emote shock | emote gulp @14.1 s |
| 13.60 | rae | stand | down | down | standing | pru | shock | keyed arm/body motion | - | settled after emote shock | emote gulp @14.1 s |
| 14.10 | rae | stand | down | down | standing | pru | shock | emote gulp | - | emote gulp | walk @15.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 13.10 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | face | snap: the obstacle | lunchbox held by sam (5.8, -1.4) |
| 13.60 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: the obstacle | lunchbox held by sam (5.8, -1.4) |
| 14.10 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: the obstacle | lunchbox held by sam (5.8, -1.4) |

**cut to b3s2: face -> wide; n/a (no two characters in both shots); motivated by pru emote wave, rae emote gulp**

## b3s2: 14.17-15.30 s, frames 425-458, wide / eye / normal lens

Purpose: Pru waves hello, right in her way. Why: Pru waves hello, right in her way. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 14.17 | pru | stand | down | down | standing | camera | happy | emote wave | - | emote wave | walk @17.4 s |
| 14.17 | rae | stand | down | down | standing | pru | worried | emote gulp | - | emote gulp | walk @15.3 s |
| 14.67 | pru | stand | down | wave_up | standing | camera | happy | emote wave | - | emote wave | walk @17.4 s |
| 14.67 | rae | stand | down | down | standing | pru | worried | emote gulp | - | emote gulp | walk @15.3 s |
| 15.17 | pru | stand | down | wave_up | standing | camera | happy | keyed arm/body motion | - | settled after emote wave | walk @17.4 s |
| 15.17 | rae | stand | down | down | standing | camera | worried | - | - | settled after emote gulp | walk @15.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 14.17 | arc | 0.00-1.13 | 5.7 deg | smootherstep | 0 % | wide | Pru waves hello, right in her way | lunchbox held by sam (5.8, -1.4) |
| 14.67 | arc | 0.00-1.13 | 5.7 deg | smootherstep | 44 % | wide | Pru waves hello, right in her way | lunchbox held by sam (5.8, -1.4) |
| 15.17 | arc | 0.00-1.13 | 5.7 deg | smootherstep | 88 % | wide | Pru waves hello, right in her way | lunchbox held by sam (5.8, -1.4) |

- C12 MOVE_TOO_SHORT: arc runs 1.13 s, under 1.2 s for arc_orbit: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b4s0: wide -> medium; n/a (no two characters in both shots); motivated by rae walk, cut on rae's walk, new beat (new line)**

## b4s0: 15.30-16.60 s, frames 459-497, medium / eye / normal lens

Purpose: Rae ducks left to get past. Why: Rae ducks left to get past. Move: follow.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 15.30 | rae | stand | swing (walk) | swing (walk) | walking 3.8 steps/s | camera | worried | - | - | walk to (-3.0, -5.0) | emote point @16.2 s |
| 15.80 | rae | stand | swing (walk) | swing (walk) | walking 3.8 steps/s | camera | worried | - | - | walk to (-3.0, -5.0) | emote point @16.2 s |
| 16.30 | rae | stand / kneel | swing (walk) | swing (walk) | walking 3.8 steps/s | camera | worried | emote point | - | walk to (-3.0, -5.0) | face angry @18.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 15.30 | follow | 0.00-1.30 | tracks subject | tracks subject | 0 % | medium | Rae ducks left to get past | lunchbox held by sam (5.8, -1.4) |
| 15.80 | follow | 0.00-1.30 | tracks subject | tracks subject | 38 % | medium | Rae ducks left to get past | lunchbox held by sam (5.8, -1.4) |
| 16.30 | follow | 0.00-1.30 | tracks subject | tracks subject | 77 % | medium | Rae ducks left to get past | lunchbox held by sam (5.8, -1.4) |

**cut to b4s1: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); UNMOTIVATED**

## b4s1: 16.60-17.97 s, frames 498-538, medium / eye / normal lens

Purpose: Pru steps left too, chatting away. Why: Pru steps left too, chatting away. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 16.60 | pru | stand | down | down | standing | rae | happy | - | - | settled after emote wave | walk @17.4 s |
| 17.10 | pru | stand | down | down | standing | rae | happy | - | - | settled after emote wave | walk @17.4 s |
| 17.60 | pru | stand | swing (walk) | swing (walk) | walking 3.0 steps/s | camera | happy | - | - | walk to (-1.9, -5.2) | emote laugh @18.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 16.60 | push | 0.00-1.37 | 3.5 % | smootherstep | 0 % | medium | Pru steps left too, chatting away | lunchbox held by sam (5.8, -1.4) |
| 17.10 | push | 0.00-1.37 | 3.5 % | smootherstep | 37 % | medium | Pru steps left too, chatting away | lunchbox held by sam (5.8, -1.4) |
| 17.60 | push | 0.00-1.37 | 3.5 % | smootherstep | 73 % | medium | Pru steps left too, chatting away | lunchbox held by sam (5.8, -1.4) |

**cut to b4s2: medium -> full; n/a (no two characters in both shots); motivated by pru emote laugh, rae face angry, rae emote shake_head, cut on pru's walk**

## b4s2: 17.97-19.40 s, frames 539-581, full / eye / normal lens

Purpose: blocked again. Why: blocked again. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 17.97 | rae | stand | down | down | standing | camera | determined | keyed arm/body motion | - | settled after emote point | face angry @18.1 s |
| 17.97 | pru | stand | swing (walk) | swing (walk) | walking 3.0 steps/s | camera | happy | - | - | walk to (-1.9, -5.2) | emote laugh @18.1 s |
| 18.47 | rae | stand | down | down | standing | ahead | angry | emote shake_head | - | face angry, emote shake_head | emote freeze @19.4 s |
| 18.47 | pru | stand / lean_back | down | down | standing | ahead | laugh | emote laugh | - | emote laugh | emote laugh @22.0 s |
| 18.97 | rae | stand | down | down | standing | camera | angry | - | - | settled after emote shake_head | emote freeze @19.4 s |
| 18.97 | pru | stand / lean_back | down | down | standing | ahead | laugh | keyed arm/body motion | - | settled after emote laugh | emote laugh @22.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 17.97 | push | 0.00-1.43 | 3.5 % | smootherstep | 0 % | full | blocked again | lunchbox held by sam (5.8, -1.4) |
| 18.47 | push | 0.00-1.43 | 3.5 % | smootherstep | 35 % | full | blocked again | lunchbox held by sam (5.8, -1.4) |
| 18.97 | push | 0.00-1.43 | 3.5 % | smootherstep | 70 % | full | blocked again | lunchbox held by sam (5.8, -1.4) |

**cut to b5s0: full -> landmark; n/a (no two characters in both shots); motivated by rae emote freeze, sfx heartbeat, new beat (new line)**

## b5s0: 19.40-20.53 s, frames 582-615, landmark / eye / normal lens

Purpose: insert: the traffic light flips to amber. Why: push on the light: the clock is running. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 19.40 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 19.40 | push | 0.00-1.13 | 5.0 % | smootherstep | 0 % | landmark | push on the light: the clock is running | lunchbox held by sam (5.8, -1.4) |
| 19.90 | push | 0.00-1.13 | 5.0 % | smootherstep | 44 % | landmark | push on the light: the clock is running | lunchbox held by sam (5.8, -1.4) |
| 20.40 | push | 0.00-1.13 | 5.0 % | smootherstep | 88 % | landmark | push on the light: the clock is running | lunchbox held by sam (5.8, -1.4) |

**cut to b5s1: landmark -> face; n/a (no two characters in both shots); UNMOTIVATED**

## b5s1: 20.53-21.73 s, frames 616-651, face / eye / normal lens

Purpose: her eyes go wide. Why: her eyes go wide. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 20.53 | rae | stand / cower | down | down | standing | camera (down) | scared | emote tremble | - | emote tremble | emote wave @21.7 s |
| 21.03 | rae | stand / cower | down | down | standing | camera (down) | scared | emote tremble | - | emote tremble | emote wave @21.7 s |
| 21.53 | rae | stand / cower | down | down | standing | camera (down) | scared | keyed arm/body motion | - | settled after emote tremble | emote wave @21.7 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 20.53 | push | 0.00-1.20 | 3.5 % | smootherstep | 0 % | face | her eyes go wide | lunchbox held by sam (5.8, -1.4) |
| 21.03 | push | 0.00-1.20 | 3.5 % | smootherstep | 42 % | face | her eyes go wide | lunchbox held by sam (5.8, -1.4) |
| 21.53 | push | 0.00-1.20 | 3.5 % | smootherstep | 83 % | face | her eyes go wide | lunchbox held by sam (5.8, -1.4) |

**cut to b6s0: face -> medium; n/a (no two characters in both shots); motivated by rae emote wave, new beat (new line)**

## b6s0: 21.73-22.73 s, frames 652-681, medium / eye / normal lens

Purpose: she yells and waves. Why: she yells and waves. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 21.73 | rae | stand / kneel | down | down | standing | camera | scared | emote wave | - | emote wave | face shock @22.5 s |
| 22.23 | rae | stand | down | wave_up | standing | camera | happy | emote wave | - | emote wave | face shock @22.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 21.73 | push | 0.00-1.00 | 3.5 % | smootherstep | 0 % | medium | she yells and waves | lunchbox held by sam (5.8, -1.4) |
| 22.23 | push | 0.00-1.00 | 3.5 % | smootherstep | 50 % | medium | she yells and waves | lunchbox held by sam (5.8, -1.4) |

**cut to b6s1: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by rae face shock**

## b6s1: 22.73-23.80 s, frames 682-713, medium / eye / normal lens

Purpose: Dad shuts the car door: he did not hear. Why: the door closes on her. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 22.73 | sam | stand / between (near stand) | down | down | standing | ahead | thinking | - | lunchbox (handL) | settled after face thinking | emote nod @23.2 s |
| 23.23 | sam | stand / between (near stand) | down | down | standing | ahead | thinking | emote nod | lunchbox (handL) | emote nod | closedoor @23.4 s |
| 23.73 | sam | stand / between (near look_down) | down | down | standing | ahead | thinking | emote nod | lunchbox (handL) | emote nod, closedoor | opendoor @28.9 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 22.73 | push | 0.00-1.07 | 3.5 % | smootherstep | 0 % | medium | the door closes on her | lunchbox held by sam (5.8, -1.4) |
| 23.23 | push | 0.00-1.07 | 3.5 % | smootherstep | 47 % | medium | the door closes on her | lunchbox held by sam (5.8, -1.4) |
| 23.73 | push | 0.00-1.07 | 3.5 % | smootherstep | 94 % | medium | the door closes on her | lunchbox held by sam (5.8, -1.4) |

**cut to b6s2: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by sfx thud**

## b6s2: 23.80-24.93 s, frames 714-747, medium / eye / normal lens

Purpose: Pru keeps chatting. Why: Pru keeps chatting. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 23.80 | pru | stand | down | wave_up | standing | camera | happy | emote wave | - | emote wave | emote shock @25.4 s |
| 24.30 | pru | stand | down | wave_up | standing | camera | happy | keyed arm/body motion | - | settled after emote wave | emote shock @25.4 s |
| 24.80 | pru | stand | down | wave_up | standing | camera | happy | keyed arm/body motion | - | settled after emote wave | emote shock @25.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 23.80 | push | 0.00-1.13 | 3.5 % | smootherstep | 0 % | medium | Pru keeps chatting | lunchbox held by sam (5.8, -1.4) |
| 24.30 | push | 0.00-1.13 | 3.5 % | smootherstep | 44 % | medium | Pru keeps chatting | lunchbox held by sam (5.8, -1.4) |
| 24.80 | push | 0.00-1.13 | 3.5 % | smootherstep | 88 % | medium | Pru keeps chatting | lunchbox held by sam (5.8, -1.4) |

**cut to b7s0: medium -> full; n/a (no two characters in both shots); motivated by rae stance crouch, sfx poof, new beat (new line)**

## b7s0: 24.93-26.03 s, frames 748-780, full / eye / normal lens

Purpose: she ducks under Pru's arm. Why: she ducks under Pru's arm. Move: follow.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 24.93 | rae | crouch | down | down | crouching | ahead | shock | stance crouch | - | stance crouch | stance stand @25.7 s |
| 25.43 | rae | crouch / crouch | down | down | crouching | ahead | shock | - | - | settled after stance crouch | stance stand @25.7 s |
| 25.93 | rae | stand / between (near lean_fwd) | swing (walk) | swing (walk) | running 5.8 steps/s | sam | shock | stance stand | - | run to (3.0, -2.2) | walk @28.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 24.93 | follow | 0.00-1.10 | tracks subject | tracks subject | 0 % | full | she ducks under Pru's arm | lunchbox held by sam (5.8, -1.4) |
| 25.43 | follow | 0.00-1.10 | tracks subject | tracks subject | 45 % | full | she ducks under Pru's arm | lunchbox held by sam (5.8, -1.4) |
| 25.93 | follow | 0.00-1.10 | tracks subject | tracks subject | 91 % | full | she ducks under Pru's arm | lunchbox held by sam (5.8, -1.4) |

**cut to b7s1: full -> medium; n/a (no two characters in both shots); motivated by rae stance stand, rae walk, pru turn, cut on rae's walk**

## b7s1: 26.03-27.23 s, frames 781-816, medium / eye / normal lens

Purpose: Pru spins round: where did she go?. Why: Pru spins round: where did she go?. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 26.03 | pru | stand / stagger | up | up | standing | camera | shock | emote shock | - | emote shock | turn @26.2 s |
| 26.53 | pru | stand | down | down | standing | sam | shock | - | - | settled after turn | walk @26.7 s |
| 27.03 | pru | stand | swing (walk) | swing (walk) | walking 2.8 steps/s | sam | shock | - | - | walk to (-1.2, -4.9) | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 26.03 | push | 0.00-1.20 | 3.5 % | smootherstep | 0 % | medium | Pru spins round: where did she go? | lunchbox held by sam (5.8, -1.4) |
| 26.53 | push | 0.00-1.20 | 3.5 % | smootherstep | 42 % | medium | Pru spins round: where did she go? | lunchbox held by sam (5.8, -1.4) |
| 27.03 | push | 0.00-1.20 | 3.5 % | smootherstep | 83 % | medium | Pru spins round: where did she go? | lunchbox held by sam (5.8, -1.4) |

- C12 HOLD_ACTION: "So I ducked under Pru's arm and ran for the car." says ran but pru stands still for 0.5 s or more from 26.03 s in this shot: says ran but stands still. Keep the body moving (walk, run) under the word

**cut to b7s2: medium -> wide; n/a (no two characters in both shots); motivated by cut on rae's walk, cut on pru's walk**

## b7s2: 27.23-28.47 s, frames 817-853, wide / eye / normal lens

Purpose: Rae sprints for the red car. Why: the camera races with her. Move: follow.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 27.23 | rae | stand / between (near lean_fwd) | swing (walk) | swing (walk) | running 5.8 steps/s | sam | shock | - | - | run to (3.0, -2.2) | walk @28.4 s |
| 27.73 | rae | stand / between (near lean_fwd) | swing (walk) | swing (walk) | running 5.8 steps/s | sam | shock | - | - | run to (3.0, -2.2) | walk @28.4 s |
| 28.23 | rae | stand | down | down | standing | sam | shock | - | - | settled after walk | walk @28.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 27.23 | follow | 0.00-1.23 | tracks subject | tracks subject | 0 % | wide | the camera races with her | lunchbox held by sam (5.8, -1.4) |
| 27.73 | follow | 0.00-1.23 | tracks subject | tracks subject | 41 % | wide | the camera races with her | lunchbox held by sam (5.8, -1.4) |
| 28.23 | follow | 0.00-1.23 | tracks subject | tracks subject | 81 % | wide | the camera races with her | lunchbox held by sam (5.8, -1.4) |

**cut to b8s0: wide -> medium; n/a (no two characters in both shots); motivated by rae walk, cut on rae's walk, new beat (new line)**

## b8s0: 28.47-29.97 s, frames 854-898, medium / eye / normal lens

Purpose: Dad opens the door again. Why: over his shoulder as he opens the door, then he turns to her. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 28.47 | sam | stand / between (near stand) | down | down | standing | ahead | thinking | - | lunchbox (handL) | settled after closedoor | opendoor @28.9 s |
| 28.97 | sam | stand / between (near stand) | down | reach (IK target) | standing | ahead | determined | - | lunchbox (handL) | opendoor | turn @29.6 s |
| 29.47 | sam | stand / between (near stand) | down | reach (IK target) | standing | ahead | determined | - | lunchbox (handL) | opendoor | turn @29.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 28.47 | push | 0.00-1.50 | 3.5 % | smootherstep | 0 % | medium | over his shoulder as he opens the door, then he turns to her | lunchbox held by sam (5.8, -1.4) |
| 28.97 | push | 0.00-1.50 | 3.5 % | smootherstep | 33 % | medium | over his shoulder as he opens the door, then he turns to her | lunchbox held by sam (5.8, -1.4) |
| 29.47 | push | 0.00-1.50 | 3.5 % | smootherstep | 67 % | medium | over his shoulder as he opens the door, then he turns to her | lunchbox held by sam (5.8, -1.4) |

**cut to b8s1: medium -> full; n/a (no two characters in both shots); motivated by sam reach, rae reach, sam face smile, rae face happy, sfx hit, flash**

## b8s1: 29.97-31.10 s, frames 899-932, full / eye / normal lens

Purpose: insert: the lunchbox passes from his hand to hers. Why: snap on the hand-over: the prize. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 29.97 | rae | stand | down | reach (IK target) | standing | ahead | shock | - | - | reach | face happy @30.2 s |
| 29.97 | sam | stand / between (near stand) | reach (IK target) | reach (IK target) | standing | rae | smile | - | lunchbox (handL) | reach, face smile | turn @32.1 s |
| 30.47 | rae | stand | down | reach (IK target) | standing | ahead | happy | - | lunchbox (handR) | reach, face happy | walk @31.2 s |
| 30.47 | sam | stand / between (near stand) | reach (IK target) | down | standing | rae | smile | - | - | reach, face smile | turn @32.1 s |
| 30.97 | rae | stand | down | reach (IK target) | standing | ahead | happy | - | lunchbox (handR) | face happy | walk @31.2 s |
| 30.97 | sam | stand / between (near stand) | reach (IK target) | down | standing | rae | smile | - | - | settled after face smile | turn @32.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 29.97 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | full | snap on the hand-over: the prize | lunchbox held by sam (5.8, -1.4) |
| 30.47 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | full | snap on the hand-over: the prize | lunchbox held by rae (4.7, -1.0) |
| 30.97 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | full | snap on the hand-over: the prize | lunchbox held by rae (4.7, -1.0) |

**cut to b8s2: full -> face; n/a (no two characters in both shots); motivated by rae walk**

## b8s2: 31.10-32.10 s, frames 933-962, face / eye / normal lens

Purpose: she has it. Why: she has it. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 31.10 | rae | stand | down | reach (IK target) | standing | camera | happy | - | lunchbox (handR) | face happy | walk @31.2 s |
| 31.60 | rae | stand | swing (walk) | swing (walk) | walking 3.6 steps/s | camera | happy | - | lunchbox (handR) | walk to (4.2, -0.4) | turn @32.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 31.10 | push | 0.00-1.00 | 3.5 % | smootherstep | 0 % | face | she has it | lunchbox held by rae (4.7, -1.0) |
| 31.60 | push | 0.00-1.00 | 3.5 % | smootherstep | 50 % | face | she has it | lunchbox held by rae (4.4, -0.7) |

**cut to b9s0: face -> medium; n/a (no two characters in both shots); motivated by rae turn, sam turn, rae emote proud, new beat (new line)**

## b9s0: 32.10-33.17 s, frames 963-994, medium / eye / normal lens

Purpose: she holds up the lunchbox. Why: she holds up the lunchbox. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 32.10 | rae | stand | down | down | standing | ahead | happy | keyed arm/body motion | lunchbox (handR) | turn | emote proud @32.2 s |
| 32.60 | rae | stand / proud | down | clutch | standing | camera | proud | emote proud | lunchbox (handR) | emote proud | emote laugh @33.8 s |
| 33.10 | rae | stand / proud | down | hand_on_chest | standing | camera | proud | emote proud | lunchbox (handR) | emote proud | emote laugh @33.8 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 32.10 | push | 0.00-1.07 | 3.5 % | smootherstep | 0 % | medium | she holds up the lunchbox | lunchbox held by rae (4.2, -0.4) |
| 32.60 | push | 0.00-1.07 | 3.5 % | smootherstep | 47 % | medium | she holds up the lunchbox | lunchbox held by rae (4.2, -0.4) |
| 33.10 | push | 0.00-1.07 | 3.5 % | smootherstep | 94 % | medium | she holds up the lunchbox | lunchbox held by rae (4.2, -0.4) |

**cut to b9s1: medium -> landmark; n/a (no two characters in both shots); UNMOTIVATED**

## b9s1: 33.17-34.47 s, frames 995-1033, landmark / eye / normal lens

Purpose: insert: the light flips to green. Why: insert: the light flips to green. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 33.17 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 33.17 | arc | 0.00-1.30 | 6.5 deg | smootherstep | 0 % | landmark | insert: the light flips to green | lunchbox held by rae (4.2, -0.4) |
| 33.67 | arc | 0.00-1.30 | 6.5 deg | smootherstep | 38 % | landmark | insert: the light flips to green | lunchbox held by rae (4.2, -0.4) |
| 34.17 | arc | 0.00-1.30 | 6.5 deg | smootherstep | 77 % | landmark | insert: the light flips to green | lunchbox held by rae (4.2, -0.4) |

**cut to b9s2: landmark -> wide; n/a (no two characters in both shots); UNMOTIVATED**

## b9s2: 34.47-37.03 s, frames 1034-1110, wide / eye / normal lens

Purpose: closing two-shot: Rae and Dad by the red car, lunchbox safe. Why: closing two-shot: Rae and Dad by the red car, lunchbox safe. Move: arc (auto, not directed); hold: true.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 34.47 | rae | stand / lean_back | down | down | standing | camera | laugh | emote laugh | lunchbox (handR) | emote laugh | hold |
| 34.47 | sam | stand / lean_back | down | down | standing | rae | laugh | emote laugh | - | emote laugh | hold |
| 34.97 | rae | stand / lean_back | down | down | standing | camera | laugh | emote laugh | lunchbox (handR) | emote laugh | hold |
| 34.97 | sam | stand | down | down | standing | rae | laugh | keyed arm/body motion | - | settled after emote laugh | hold |
| 35.47 | rae | stand | down | down | standing | camera | laugh | keyed arm/body motion | lunchbox (handR) | settled after emote laugh | hold |
| 35.47 | sam | stand | down | down | standing | rae | laugh | - | - | settled after emote laugh | hold |
| 35.97 | rae | stand | down | down | standing | camera | laugh | - | lunchbox (handR) | settled after emote laugh | hold |
| 35.97 | sam | stand | down | down | standing | rae | laugh | - | - | settled after emote laugh | hold |
| 36.47 | rae | stand | down | down | standing | camera | laugh | - | lunchbox (handR) | settled after emote laugh | hold |
| 36.47 | sam | stand | down | down | standing | rae | laugh | - | - | settled after emote laugh | hold |
| 36.97 | rae | stand | down | down | standing | camera | laugh | - | lunchbox (handR) | settled after emote laugh | hold |
| 36.97 | sam | stand | down | down | standing | rae | laugh | - | - | settled after emote laugh | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 34.47 | arc | 0.00-2.57 | 7.0 deg | smootherstep | 0 % | wide | closing two-shot: Rae and Dad by the red car, lunchbox safe | lunchbox held by rae (4.2, -0.4) |
| 34.97 | arc | 0.00-2.57 | 7.0 deg | smootherstep | 19 % | wide | closing two-shot: Rae and Dad by the red car, lunchbox safe | lunchbox held by rae (4.2, -0.4) |
| 35.47 | arc | 0.00-2.57 | 7.0 deg | smootherstep | 39 % | wide | closing two-shot: Rae and Dad by the red car, lunchbox safe | lunchbox held by rae (4.2, -0.4) |
| 35.97 | arc | 0.00-2.57 | 7.0 deg | smootherstep | 58 % | wide | closing two-shot: Rae and Dad by the red car, lunchbox safe | lunchbox held by rae (4.2, -0.4) |
| 36.47 | arc | 0.00-2.57 | 7.0 deg | smootherstep | 78 % | wide | closing two-shot: Rae and Dad by the red car, lunchbox safe | lunchbox held by rae (4.2, -0.4) |
| 36.97 | arc | 0.00-2.57 | 7.0 deg | smootherstep | 97 % | wide | closing two-shot: Rae and Dad by the red car, lunchbox safe | lunchbox held by rae (4.2, -0.4) |

**end of film**
