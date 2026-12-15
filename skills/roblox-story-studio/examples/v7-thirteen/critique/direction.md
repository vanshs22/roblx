# Direction sheet: Thirteen (Part 1)

24 shots, keyframes every 0.5 s. Acts resolved: 36. Columns: body = stance / body pose; arms by nearest named pose (anim/poses.json); look = head target within 35 deg.

## b0s0: 0.00-0.93 s, frames 0-27, face / eye / normal lens

Purpose: cold open: the black-eyed boy stares straight at us for one second. Why: cold open: the black-eyed boy stares straight at us for one second. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0.00 | boy | stand | down | down | standing | juno | grin | - | - | face grin | face neutral @0.5 s |
| 0.50 | boy | stand | down | down | standing | juno | grin | - | - | face grin, face neutral | face smile @15.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 0.00 | push | 0.00-0.93 | 3.5 % | smootherstep | 0 % | face | cold open: the black-eyed boy stares straight at us for one second | - |
| 0.50 | push | 0.00-0.93 | 3.5 % | smootherstep | 54 % | face | cold open: the black-eyed boy stares straight at us for one second | - |

- C12 MOVE_TOO_SHORT: push runs 0.93 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b0s1: face -> medium; n/a (no two characters in both shots); motivated by sfx thud**

## b0s1: 0.93-2.87 s, frames 28-85, medium / low / normal lens

Purpose: seen from behind, the two of us small under the clock tower looming over the square. Why: seen from behind, the two of us small under the clock tower looming over the square. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0.93 | me | stand / between (near look_up) | down | down | standing | boy (up) | worried | - | - | settled after lookat | face worried @5.8 s |
| 0.93 | juno | stand / look_up | down | down | standing | boy (up) | scared | - | - | settled after lookat | face scared @5.8 s |
| 1.43 | me | stand / between (near look_up) | down | down | standing | boy (up) | worried | - | - | settled after lookat | face worried @5.8 s |
| 1.43 | juno | stand / look_up | down | down | standing | boy (up) | scared | - | - | settled after lookat | face scared @5.8 s |
| 1.93 | me | stand / between (near look_up) | down | down | standing | boy (up) | worried | - | - | settled after lookat | face worried @5.8 s |
| 1.93 | juno | stand / look_up | down | down | standing | boy (up) | scared | - | - | settled after lookat | face scared @5.8 s |
| 2.43 | me | stand / between (near look_up) | down | down | standing | boy (up) | worried | - | - | settled after lookat | face worried @5.8 s |
| 2.43 | juno | stand / look_up | down | down | standing | boy (up) | scared | - | - | settled after lookat | face scared @5.8 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 0.93 | push | 0.00-1.93 | 5.0 % | smootherstep | 0 % | medium | seen from behind, the two of us small under the clock tower looming over the squ | - |
| 1.43 | push | 0.00-1.93 | 5.0 % | smootherstep | 26 % | medium | seen from behind, the two of us small under the clock tower looming over the squ | - |
| 1.93 | push | 0.00-1.93 | 5.0 % | smootherstep | 52 % | medium | seen from behind, the two of us small under the clock tower looming over the squ | - |
| 2.43 | push | 0.00-1.93 | 5.0 % | smootherstep | 78 % | medium | seen from behind, the two of us small under the clock tower looming over the squ | - |

**cut to b0s2: medium -> landmark; n/a (no two characters in both shots); UNMOTIVATED**

## b0s2: 2.87-3.40 s, frames 86-101, landmark / low / normal lens

Purpose: the town clock, a glowing face at ten o clock. Why: the town clock, a glowing face at ten o clock. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2.87 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 2.87 | snap zoom | 0.00-0.35 | 22 % | outCubic | 0 % | landmark | the town clock, a glowing face at ten o clock | - |
| 3.37 | snap zoom | 0.00-0.35 | 22 % | outCubic | 100 % | landmark | the town clock, a glowing face at ten o clock | - |

- C12 ZOOM_UNMOTIVATED: snap zoom at 2.87 s with no sfx, flash or emote within 0.3 s (the compiler's own whoosh does not count): put it on a beat

**cut to b0s3: landmark -> face; n/a (no two characters in both shots); motivated by sfx hit**

## b0s3: 3.40-4.47 s, frames 102-133, face / eye / normal lens

Purpose: twelve: my worried face looking up at the clock. Why: twelve: my worried face looking up at the clock. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3.40 | me | stand / between (near look_up) | down | down | standing | boy (up) | worried | - | - | settled after lookat | face worried @5.8 s |
| 3.90 | me | stand / between (near look_up) | down | down | standing | boy (up) | worried | - | - | settled after lookat | face worried @5.8 s |
| 4.40 | me | stand / between (near look_up) | down | down | standing | boy (up) | worried | - | - | settled after lookat | face worried @5.8 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 3.40 | push | 0.00-1.07 | 3.5 % | smootherstep | 0 % | face | twelve: my worried face looking up at the clock | - |
| 3.90 | push | 0.00-1.07 | 3.5 % | smootherstep | 47 % | face | twelve: my worried face looking up at the clock | - |
| 4.40 | push | 0.00-1.07 | 3.5 % | smootherstep | 94 % | face | twelve: my worried face looking up at the clock | - |

**cut to b0s4: face -> wide; n/a (no two characters in both shots); motivated by sfx stinger, sfx hit, flash**

## b0s4: 4.47-5.80 s, frames 134-173, wide / ground / normal lens

Purpose: thirteen: the clock face bursts bright with a flash. Why: thirteen: the clock face bursts bright with a flash. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 4.47 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 4.47 | push | 0.00-1.33 | 8.0 % | smootherstep | 0 % | wide | thirteen: the clock face bursts bright with a flash | - |
| 4.97 | push | 0.00-1.33 | 8.0 % | smootherstep | 38 % | wide | thirteen: the clock face bursts bright with a flash | - |
| 5.47 | push | 0.00-1.33 | 8.0 % | smootherstep | 75 % | wide | thirteen: the clock face bursts bright with a flash | - |

**cut to b1s0: same size class (wide): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by me face worried, juno face scared, me lookat, juno lookat, new beat (new line)**

## b1s0: 5.80-6.70 s, frames 174-200, wide / low / normal lens

Purpose: the whole chapel and tower under a cloudy night sky. Why: the whole chapel and tower under a cloudy night sky. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 5.80 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 5.80 | push | 0.00-0.90 | 5.0 % | smootherstep | 0 % | wide | the whole chapel and tower under a cloudy night sky | - |
| 6.30 | push | 0.00-0.90 | 5.0 % | smootherstep | 56 % | wide | the whole chapel and tower under a cloudy night sky | - |

- C12 MOVE_TOO_SHORT: push runs 0.90 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b1s1: wide -> medium; n/a (no two characters in both shots); motivated by sfx hit**

## b1s1: 6.70-8.23 s, frames 201-246, medium / low / normal lens

Purpose: it struck thirteen: the two of us flinch as the square shakes. Why: it struck thirteen: the two of us flinch as the square shakes. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 6.70 | me | stand / between (near look_up) | down | down | standing | boy (up) | worried | - | - | face worried, lookat | face worried @8.2 s |
| 6.70 | juno | stand / look_up | down | down | standing | boy (up) | scared | - | - | face scared, lookat | face scared @8.2 s |
| 7.20 | me | stand / between (near look_up) | down | down | standing | boy (up) | worried | - | - | settled after lookat | face worried @8.2 s |
| 7.20 | juno | stand / look_up | down | down | standing | boy (up) | scared | - | - | settled after lookat | face scared @8.2 s |
| 7.70 | me | stand / between (near look_up) | down | down | standing | boy (up) | worried | - | - | settled after lookat | face worried @8.2 s |
| 7.70 | juno | stand / look_up | down | down | standing | boy (up) | scared | - | - | settled after lookat | face scared @8.2 s |
| 8.20 | me | stand / between (near look_up) | down | down | standing | boy (up) | worried | - | - | settled after lookat | face worried @8.2 s |
| 8.20 | juno | stand / look_up | down | down | standing | boy (up) | scared | - | - | settled after lookat | face scared @8.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 6.70 | push | 0.00-1.53 | 6.0 % | smootherstep | 0 % | medium | it struck thirteen: the two of us flinch as the square shakes | - |
| 7.20 | push | 0.00-1.53 | 6.0 % | smootherstep | 33 % | medium | it struck thirteen: the two of us flinch as the square shakes | - |
| 7.70 | push | 0.00-1.53 | 6.0 % | smootherstep | 65 % | medium | it struck thirteen: the two of us flinch as the square shakes | - |
| 8.20 | push | 0.00-1.53 | 6.0 % | smootherstep | 98 % | medium | it struck thirteen: the two of us flinch as the square shakes | - |

**cut to b2s0: medium -> landmark; n/a (no two characters in both shots); motivated by juno face scared, me face worried, new beat (new line)**

## b2s0: 8.23-9.87 s, frames 247-295, landmark / low / normal lens

Purpose: every lamp flickers and goes dark. Why: every lamp flickers and goes dark. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 8.23 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 8.23 | arc | 0.00-1.63 | 7.0 deg | smootherstep | 0 % | landmark | every lamp flickers and goes dark | - |
| 8.73 | arc | 0.00-1.63 | 7.0 deg | smootherstep | 31 % | landmark | every lamp flickers and goes dark | - |
| 9.23 | arc | 0.00-1.63 | 7.0 deg | smootherstep | 61 % | landmark | every lamp flickers and goes dark | - |
| 9.73 | arc | 0.00-1.63 | 7.0 deg | smootherstep | 92 % | landmark | every lamp flickers and goes dark | - |

**cut to b2s1: landmark -> face; n/a (no two characters in both shots); motivated by me emote gulp**

## b2s1: 9.87-11.27 s, frames 296-337, face / eye / normal lens

Purpose: Juno, scared, clings to my sleeve. Why: Juno, scared, clings to my sleeve. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 9.87 | juno | stand / look_up | down | down | standing | boy (up) | scared | - | - | settled after face scared | face scared @14.0 s |
| 10.37 | juno | stand / look_up | down | down | standing | boy (up) | scared | - | - | settled after face scared | face scared @14.0 s |
| 10.87 | juno | stand / look_up | down | down | standing | boy (up) | scared | - | - | settled after face scared | face scared @14.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 9.87 | push | 0.00-1.40 | 3.5 % | smootherstep | 0 % | face | Juno, scared, clings to my sleeve | - |
| 10.37 | push | 0.00-1.40 | 3.5 % | smootherstep | 36 % | face | Juno, scared, clings to my sleeve | - |
| 10.87 | push | 0.00-1.40 | 3.5 % | smootherstep | 71 % | face | Juno, scared, clings to my sleeve | - |

**cut to b3s0: face -> wide; n/a (no two characters in both shots); motivated by new beat (new line)**

## b3s0: 11.27-12.00 s, frames 338-359, wide / low / normal lens

Purpose: the chapel under the dead lamps. Why: the chapel under the dead lamps. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 11.27 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 11.27 | arc | 0.00-0.73 | 3.7 deg | smootherstep | 0 % | wide | the chapel under the dead lamps | - |
| 11.77 | arc | 0.00-0.73 | 3.7 deg | smootherstep | 68 % | wide | the chapel under the dead lamps | - |

- C12 MOVE_TOO_SHORT: arc runs 0.73 s, under 1.2 s for arc_orbit: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b3s1: wide -> medium; n/a (no two characters in both shots); motivated by sfx creak, sfx hit, sfx stinger, flash**

## b3s1: 12.00-13.20 s, frames 360-395, medium / low / normal lens

Purpose: the chapel door creaks open, warm light spilling out. Why: the chapel door creaks open, warm light spilling out. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 12.00 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 12.00 | push | 0.00-1.20 | 7.0 % | smootherstep | 0 % | medium | the chapel door creaks open, warm light spilling out | - |
| 12.50 | push | 0.00-1.20 | 7.0 % | smootherstep | 42 % | medium | the chapel door creaks open, warm light spilling out | - |
| 13.00 | push | 0.00-1.20 | 7.0 % | smootherstep | 83 % | medium | the chapel door creaks open, warm light spilling out | - |

**cut to b3s2: medium -> face; n/a (no two characters in both shots); motivated by me face scared**

## b3s2: 13.20-13.97 s, frames 396-418, face / eye / normal lens

Purpose: nobody ever opened that door: my scared face. Why: nobody ever opened that door: my scared face. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 13.20 | me | stand / between (near look_up) | down | down | standing | boy (up) | worried | - | - | settled after arm down | face scared @13.2 s |
| 13.70 | me | stand / between (near look_up) | down | down | standing | boy (up) | scared | - | - | face scared | face scared @15.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 13.20 | push | 0.00-0.77 | 3.5 % | smootherstep | 0 % | face | nobody ever opened that door: my scared face | - |
| 13.70 | push | 0.00-0.77 | 3.5 % | smootherstep | 65 % | face | nobody ever opened that door: my scared face | - |

- C12 MOVE_TOO_SHORT: push runs 0.77 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b3s3: same size class (face): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by juno face scared, juno emote gulp, juno face shock**

## b3s3: 13.97-15.43 s, frames 419-462, face / eye / normal lens

Purpose: opened that door: Juno hides behind me, eyes wide. Why: opened that door: Juno hides behind me, eyes wide. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 13.97 | juno | stand / look_up | down | down | standing | boy (up) | scared | keyed arm/body motion | - | settled after face scared | face scared @14.0 s |
| 14.47 | juno | stand / look_up | down | down | standing | boy (up) | shock | emote gulp | - | face scared, emote gulp, face shock | face worried @23.8 s |
| 14.97 | juno | stand / look_up | down | down | standing | boy (up) | shock | - | - | face shock | face worried @23.8 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 13.97 | push | 0.00-1.47 | 3.5 % | smootherstep | 0 % | face | opened that door: Juno hides behind me, eyes wide | - |
| 14.47 | push | 0.00-1.47 | 3.5 % | smootherstep | 34 % | face | opened that door: Juno hides behind me, eyes wide | - |
| 14.97 | push | 0.00-1.47 | 3.5 % | smootherstep | 68 % | face | opened that door: Juno hides behind me, eyes wide | - |

**cut to b4s0: face -> full; n/a (no two characters in both shots); motivated by boy face smile, boy arm down, me face scared, sfx stinger, new beat (new line)**

## b4s0: 15.43-16.20 s, frames 463-485, full / low / normal lens

Purpose: a boy stands in the lit chapel doorway. Why: a boy stands in the lit chapel doorway. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 15.43 | boy | stand | down | down | standing | juno | neutral | arm down | - | face smile, arm down | lookat @16.2 s |
| 15.93 | boy | stand | down | down | standing | juno | smile | arm down | - | face smile, arm down | lookat @16.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 15.43 | push | 0.00-0.77 | 4.6 % | smootherstep | 0 % | full | a boy stands in the lit chapel doorway | - |
| 15.93 | push | 0.00-0.77 | 4.6 % | smootherstep | 65 % | full | a boy stands in the lit chapel doorway | - |

- C12 MOVE_TOO_SHORT: push runs 0.77 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b4s1: full -> wide; n/a (no two characters in both shots); motivated by boy lookat, me emote gulp, sfx thud**

## b4s1: 16.20-17.33 s, frames 486-519, wide / ots / normal lens

Purpose: two-shot: over my shoulder, the boy small and still in the glowing doorway. Why: two-shot: over my shoulder, the boy small and still in the glowing doorway. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 16.20 | me | stand / between (near look_up) | down | down | standing | boy (up) | scared | keyed arm/body motion | - | face scared | emote gulp @16.2 s |
| 16.20 | boy | stand | down | down | standing | camera | smile | arm down | - | face smile, arm down | lookat @16.2 s |
| 16.70 | me | stand / between (near look_up) | down | down | standing | boy (up) | worried | emote gulp | - | emote gulp | face scared @19.8 s |
| 16.70 | boy | stand / between (near stand) | down | down | standing | me | smile | keyed arm/body motion | - | lookat | face grin @16.7 s |
| 17.20 | me | stand / between (near look_up) | down | down | standing | boy (up) | worried | - | - | settled after emote gulp | face scared @19.8 s |
| 17.20 | boy | stand / between (near look_down) | down | down | standing | me (down) | grin | emote nod | - | face grin, emote nod | face neutral @18.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 16.20 | snap zoom | 0.00-0.35 | 20 % | outCubic | 0 % | wide | two-shot: over my shoulder, the boy small and still in the glowing doorway | - |
| 16.70 | snap zoom | 0.00-0.35 | 20 % | outCubic | 100 % | wide | two-shot: over my shoulder, the boy small and still in the glowing doorway | - |
| 17.20 | snap zoom | 0.00-0.35 | 20 % | outCubic | 100 % | wide | two-shot: over my shoulder, the boy small and still in the glowing doorway | - |

**cut to b4s2: wide -> medium; n/a (no two characters in both shots); UNMOTIVATED**

## b4s2: 17.33-18.23 s, frames 520-546, medium / eye / normal lens

Purpose: he wore my yellow hoodie, my beanie too. Why: he wore my yellow hoodie, my beanie too. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 17.33 | boy | stand / between (near stand) | down | down | standing | me | grin | emote nod | - | face grin, emote nod | face neutral @18.3 s |
| 17.83 | boy | stand / between (near stand) | down | down | standing | me | grin | - | - | settled after emote nod | face neutral @18.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 17.33 | push | 0.00-0.90 | 3.5 % | smootherstep | 0 % | medium | he wore my yellow hoodie, my beanie too | - |
| 17.83 | push | 0.00-0.90 | 3.5 % | smootherstep | 56 % | medium | he wore my yellow hoodie, my beanie too | - |

- C12 MOVE_TOO_SHORT: push runs 0.90 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b4s3: medium -> face; n/a (no two characters in both shots); motivated by boy face neutral, boy arm hand_on_chest, sfx hit**

## b4s3: 18.23-19.77 s, frames 547-592, face / eye / normal lens

Purpose: his eyes were black: the pale face stares straight at us. Why: his eyes were black: the pale face stares straight at us. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 18.23 | boy | stand / between (near stand) | down | down | standing | me | grin | keyed arm/body motion | - | settled after emote nod | face neutral @18.3 s |
| 18.73 | boy | stand / between (near stand) | down | hand_on_chest | standing | me | neutral | arm hand_on_chest | - | face neutral, arm hand_on_chest | face grin @19.8 s |
| 19.23 | boy | stand / between (near stand) | down | hand_on_chest | standing | me | neutral | - | - | settled after arm hand_on_chest | face grin @19.8 s |
| 19.73 | boy | stand / between (near stand) | down | hand_on_chest | standing | me | neutral | - | - | settled after arm hand_on_chest | face grin @19.8 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 18.23 | push | 0.00-1.53 | 9.2 % | smootherstep | 0 % | face | his eyes were black: the pale face stares straight at us | - |
| 18.73 | push | 0.00-1.53 | 9.2 % | smootherstep | 33 % | face | his eyes were black: the pale face stares straight at us | - |
| 19.23 | push | 0.00-1.53 | 9.2 % | smootherstep | 65 % | face | his eyes were black: the pale face stares straight at us | - |
| 19.73 | push | 0.00-1.53 | 9.2 % | smootherstep | 98 % | face | his eyes were black: the pale face stares straight at us | - |

**cut to b5s0: same size class (face): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by boy face grin, me face scared, new beat (new line)**

## b5s0: 19.77-21.13 s, frames 593-633, face / eye / normal lens

Purpose: he had my face: my own face, frozen, as I see it on him. Why: he had my face: my own face, frozen, as I see it on him. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 19.77 | me | stand / between (near look_up) | down | down | standing | boy (up) | worried | - | - | face scared | emote shake_head @21.2 s |
| 20.27 | me | stand / between (near look_up) | down | down | standing | boy (up) | scared | - | - | face scared | emote shake_head @21.2 s |
| 20.77 | me | stand / between (near look_up) | down | down | standing | boy (up) | scared | - | - | settled after face scared | emote shake_head @21.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 19.77 | push | 0.00-1.37 | 3.5 % | smootherstep | 0 % | face | he had my face: my own face, frozen, as I see it on him | - |
| 20.27 | push | 0.00-1.37 | 3.5 % | smootherstep | 37 % | face | he had my face: my own face, frozen, as I see it on him | - |
| 20.77 | push | 0.00-1.37 | 3.5 % | smootherstep | 73 % | face | he had my face: my own face, frozen, as I see it on him | - |

**cut to b5s1: face -> wide; n/a (no two characters in both shots); motivated by me emote shake_head**

## b5s1: 21.13-22.70 s, frames 634-680, wide / ots / normal lens

Purpose: he smiled at me and pointed up at the clock, seen over my shoulder. Why: he smiled at me and pointed up at the clock, seen over my shoulder. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 21.13 | me | stand / between (near look_up) | down | down | standing | boy (up) | scared | keyed arm/body motion | - | settled after face scared | emote shake_head @21.2 s |
| 21.13 | boy | stand / between (near stand) | down | hand_on_chest | standing | me | grin | - | - | settled after face grin | reach @22.1 s |
| 21.63 | me | stand / look_up | down | down | standing | boy (up) | scared | emote shake_head | - | emote shake_head | face scared @23.8 s |
| 21.63 | boy | stand / between (near stand) | down | hand_on_chest | standing | me | grin | - | - | settled after face grin | reach @22.1 s |
| 22.13 | me | stand / between (near look_up) | down | down | standing | boy (up) | scared | - | - | settled after emote shake_head | face scared @23.8 s |
| 22.13 | boy | stand / between (near stand) | down | hand_on_chest | standing | me | grin | - | - | settled after face grin | reach @22.1 s |
| 22.63 | me | stand / between (near look_up) | down | down | standing | boy (up) | scared | - | - | settled after emote shake_head | face scared @23.8 s |
| 22.63 | boy | stand / between (near stand) | down | reach (IK target) | standing | me | grin | - | - | reach | face grin @23.8 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 21.13 | push | 0.00-1.57 | 5.0 % | smootherstep | 0 % | wide | he smiled at me and pointed up at the clock, seen over my shoulder | - |
| 21.63 | push | 0.00-1.57 | 5.0 % | smootherstep | 32 % | wide | he smiled at me and pointed up at the clock, seen over my shoulder | - |
| 22.13 | push | 0.00-1.57 | 5.0 % | smootherstep | 64 % | wide | he smiled at me and pointed up at the clock, seen over my shoulder | - |
| 22.63 | push | 0.00-1.57 | 5.0 % | smootherstep | 96 % | wide | he smiled at me and pointed up at the clock, seen over my shoulder | - |

**cut to b5s2: wide -> landmark; n/a (no two characters in both shots); UNMOTIVATED**

## b5s2: 22.70-23.77 s, frames 681-712, landmark / low / normal lens

Purpose: the clock he points at. Why: the clock he points at. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 22.70 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 22.70 | arc | 0.00-1.07 | 5.3 deg | smootherstep | 0 % | landmark | the clock he points at | - |
| 23.20 | arc | 0.00-1.07 | 5.3 deg | smootherstep | 47 % | landmark | the clock he points at | - |
| 23.70 | arc | 0.00-1.07 | 5.3 deg | smootherstep | 94 % | landmark | the clock he points at | - |

- C12 MOVE_TOO_SHORT: arc runs 1.07 s, under 1.2 s for arc_orbit: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b6s0: landmark -> wide; n/a (no two characters in both shots); motivated by juno face worried, me face scared, boy face grin, new beat (new line)**

## b6s0: 23.77-25.27 s, frames 713-757, wide / ground / normal lens

Purpose: the clock turns red. Why: the clock turns red. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 23.77 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 23.77 | push | 0.00-1.50 | 6.0 % | smootherstep | 0 % | wide | the clock turns red | - |
| 24.27 | push | 0.00-1.50 | 6.0 % | smootherstep | 33 % | wide | the clock turns red | - |
| 24.77 | push | 0.00-1.50 | 6.0 % | smootherstep | 67 % | wide | the clock turns red | - |

**cut to b6s1: wide -> full; n/a (no two characters in both shots); UNMOTIVATED**

## b6s1: 25.27-26.90 s, frames 758-806, full / low / normal lens

Purpose: the boy steps toward us, grinning in the red light. Why: the boy steps toward us, grinning in the red light. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 25.27 | boy | stand / between (near stand) | down | reach (IK target) | standing | me | grin | - | - | settled after face grin | walk @25.7 s |
| 25.77 | boy | stand / between (near stand) | swing (walk) | swing (walk) | walking 2.2 steps/s | me | grin | - | - | walk to (0.5, -15.6) | hold |
| 26.27 | boy | stand / between (near stand) | swing (walk) | swing (walk) | walking 2.2 steps/s | me | grin | - | - | walk to (0.5, -15.6) | hold |
| 26.77 | boy | stand / between (near stand) | swing (walk) | swing (walk) | walking 2.2 steps/s | me | grin | - | - | walk to (0.5, -15.6) | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 25.27 | push | 0.00-1.63 | 6.0 % | smootherstep | 0 % | full | the boy steps toward us, grinning in the red light | - |
| 25.77 | push | 0.00-1.63 | 6.0 % | smootherstep | 31 % | full | the boy steps toward us, grinning in the red light | - |
| 26.27 | push | 0.00-1.63 | 6.0 % | smootherstep | 61 % | full | the boy steps toward us, grinning in the red light | - |
| 26.77 | push | 0.00-1.63 | 6.0 % | smootherstep | 92 % | full | the boy steps toward us, grinning in the red light | - |

**cut to b6s2: full -> face; n/a (no two characters in both shots); motivated by cut on boy's walk**

## b6s2: 26.90-27.87 s, frames 807-835, face / eye / normal lens

Purpose: Juno whispers, eyes huge. Why: Juno whispers, eyes huge. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 26.90 | juno | stand / look_up | down | down | standing | camera (up) | worried | - | - | settled after face worried | hold |
| 27.40 | juno | stand / look_up | down | down | standing | camera (up) | worried | - | - | settled after face worried | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 26.90 | push | 0.00-0.97 | 3.5 % | smootherstep | 0 % | face | Juno whispers, eyes huge | - |
| 27.40 | push | 0.00-0.97 | 3.5 % | smootherstep | 52 % | face | Juno whispers, eyes huge | - |

- C12 MOVE_TOO_SHORT: push runs 0.97 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)
- C12 NO_NEXT: juno's act list ends at 24.66 s, before the shot ends at 27.87 s, and no hold is declared: give juno a next act or write "hold"

**cut to b6s3: face -> medium; n/a (no two characters in both shots); motivated by cut on boy's walk**

## b6s3: 27.87-29.60 s, frames 836-887, medium / low / normal lens

Purpose: the boy keeps walking toward us, grinning in the red light. Why: the boy keeps walking toward us, grinning in the red light. Move: push (auto, not directed); hold: true.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 27.87 | boy | stand / between (near stand) | swing (walk) | swing (walk) | walking 2.2 steps/s | juno | grin | - | - | walk to (0.5, -15.6) | hold |
| 28.37 | boy | stand / between (near stand) | swing (walk) | swing (walk) | walking 2.2 steps/s | juno | grin | - | - | walk to (0.5, -15.6) | hold |
| 28.87 | boy | stand / between (near stand) | swing (walk) | swing (walk) | walking 2.2 steps/s | juno | grin | - | - | walk to (0.5, -15.6) | hold |
| 29.37 | boy | stand / between (near stand) | swing (walk) | swing (walk) | walking 2.2 steps/s | juno | grin | - | - | walk to (0.5, -15.6) | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 27.87 | push | 0.00-1.73 | 3.0 % | smootherstep | 0 % | medium | the boy keeps walking toward us, grinning in the red light | - |
| 28.37 | push | 0.00-1.73 | 3.0 % | smootherstep | 29 % | medium | the boy keeps walking toward us, grinning in the red light | - |
| 28.87 | push | 0.00-1.73 | 3.0 % | smootherstep | 58 % | medium | the boy keeps walking toward us, grinning in the red light | - |
| 29.37 | push | 0.00-1.73 | 3.0 % | smootherstep | 87 % | medium | the boy keeps walking toward us, grinning in the red light | - |

**end of film**
