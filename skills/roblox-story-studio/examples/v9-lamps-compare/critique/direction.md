# Direction sheet: Lamps (comparison story)

13 shots, keyframes every 0.5 s. Acts resolved: 19. Columns: body = stance / body pose; arms by nearest named pose (anim/poses.json); look = head target within 35 deg.

## b0s0: 0.00-0.83 s, frames 0-24, medium / low / normal lens

Purpose: Pip, every night, lifts a taper to the lamp. Why: Pip, every night, lifts a taper to the lamp. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0.00 | pip | stand | down | down | standing | camera | happy | keyed arm/body motion | - | face happy, lookat | arm up @0.9 s |
| 0.50 | pip | stand / between (near look_up) | down | down | standing | ahead (up) | happy | - | - | face happy, lookat | arm up @0.9 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 0.00 | push | 0.00-0.83 | 5.0 % | smootherstep | 0 % | medium | Pip, every night, lifts a taper to the lamp | - |
| 0.50 | push | 0.00-0.83 | 5.0 % | smootherstep | 60 % | medium | Pip, every night, lifts a taper to the lamp | - |

- C12 MOVE_TOO_SHORT: push runs 0.83 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b0s1: medium -> landmark; n/a (no two characters in both shots); motivated by pip arm up, sfx pop**

## b0s1: 0.83-1.27 s, frames 25-37, landmark / low / normal lens

Purpose: the lamp flares alight and its warm pool spreads on the cobbles. Why: the lamp flares alight and its warm pool spreads on the cobbles. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0.83 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 0.83 | arc | 0.00-0.43 | 2.2 deg | smootherstep | 0 % | landmark | the lamp flares alight and its warm pool spreads on the cobbles | - |

- C12 MOVE_TOO_SHORT: arc runs 0.43 s, under 1.2 s for arc_orbit: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b0s2: landmark -> medium; n/a (no two characters in both shots); motivated by sfx pop**

## b0s2: 1.27-2.30 s, frames 38-68, medium / low / normal lens

Purpose: both watch the lit lamps. Why: both watch the lit lamps. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1.27 | pip | stand / between (near look_up) | down | up | standing | ahead (up) | happy | arm up | - | arm up | arm down @2.3 s |
| 1.27 | nana | stand | down | down | standing | camera | smile | - | - | settled after face smile | face smile @4.5 s |
| 1.77 | pip | stand / between (near look_up) | down | up | standing | ahead (up) | happy | arm up | - | arm up | arm down @2.3 s |
| 1.77 | nana | stand | down | down | standing | camera | smile | - | - | settled after face smile | face smile @4.5 s |
| 2.27 | pip | stand / between (near look_up) | down | up | standing | ahead (up) | happy | keyed arm/body motion | - | settled after arm up | arm down @2.3 s |
| 2.27 | nana | stand | down | down | standing | camera | smile | - | - | settled after face smile | face smile @4.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 1.27 | push | 0.00-1.03 | 3.5 % | smootherstep | 0 % | medium | both watch the lit lamps | - |
| 1.77 | push | 0.00-1.03 | 3.5 % | smootherstep | 48 % | medium | both watch the lit lamps | - |
| 2.27 | push | 0.00-1.03 | 3.5 % | smootherstep | 97 % | medium | both watch the lit lamps | - |

**cut to b1s0: medium -> landmark; n/a (no two characters in both shots); motivated by pip arm down, pip face happy, sfx pop, new beat (new line)**

## b1s0: 2.30-2.77 s, frames 69-82, landmark / low / normal lens

Purpose: lamp after lamp lights down the street. Why: lamp after lamp lights down the street. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2.30 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 2.30 | push | 0.00-0.47 | 2.8 % | smootherstep | 0 % | landmark | lamp after lamp lights down the street | - |

- C12 MOVE_TOO_SHORT: push runs 0.47 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b1s1: landmark -> full; n/a (no two characters in both shots); motivated by sfx pop**

## b1s1: 2.77-4.47 s, frames 83-133, full / low / normal lens

Purpose: Pip walks the line of lit lamps. Why: Pip walks the line of lit lamps. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2.77 | pip | stand / between (near look_up) | down | down | standing | ahead (up) | happy | arm down | - | arm down, face happy | face smug @6.8 s |
| 3.27 | pip | stand / between (near look_up) | down | down | standing | ahead (up) | happy | - | - | settled after face happy | face smug @6.8 s |
| 3.77 | pip | stand / between (near look_up) | down | down | standing | ahead (up) | happy | - | - | settled after face happy | face smug @6.8 s |
| 4.27 | pip | stand / between (near look_up) | down | down | standing | ahead (up) | happy | - | - | settled after face happy | face smug @6.8 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 2.77 | push | 0.00-1.70 | 3.5 % | smootherstep | 0 % | full | Pip walks the line of lit lamps | - |
| 3.27 | push | 0.00-1.70 | 3.5 % | smootherstep | 29 % | full | Pip walks the line of lit lamps | - |
| 3.77 | push | 0.00-1.70 | 3.5 % | smootherstep | 59 % | full | Pip walks the line of lit lamps | - |
| 4.27 | push | 0.00-1.70 | 3.5 % | smootherstep | 88 % | full | Pip walks the line of lit lamps | - |

**cut to b2s0: full -> face; n/a (no two characters in both shots); motivated by nana face smile, new beat (new line)**

## b2s0: 4.47-5.57 s, frames 134-166, face / eye / normal lens

Purpose: Nana says it keeps the dark away. Why: Nana says it keeps the dark away. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 4.47 | nana | stand | down | down | standing | camera | smile | - | - | face smile | arm hand_on_chest @5.3 s |
| 4.97 | nana | stand | down | down | standing | camera | smile | - | - | face smile | arm hand_on_chest @5.3 s |
| 5.47 | nana | stand | down | lap | standing | camera | smile | arm hand_on_chest | - | arm hand_on_chest | face determined @5.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 4.47 | push | 0.00-1.10 | 3.5 % | smootherstep | 0 % | face | Nana says it keeps the dark away | - |
| 4.97 | push | 0.00-1.10 | 3.5 % | smootherstep | 45 % | face | Nana says it keeps the dark away | - |
| 5.47 | push | 0.00-1.10 | 3.5 % | smootherstep | 91 % | face | Nana says it keeps the dark away | - |

**cut to b2s1: face -> medium; n/a (no two characters in both shots); motivated by nana face determined, nana arm down, sfx hit**

## b2s1: 5.57-6.80 s, frames 167-203, medium / low / normal lens

Purpose: the dark beyond the last lamp: a pale shape stands very still at the edge of the light. Why: the dark beyond the last lamp: a pale shape stands very still at the edge of the light. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 5.57 | shade | stand | down | down | standing | nana | smile | - | - | idle | face smile @11.1 s |
| 6.07 | shade | stand | down | down | standing | nana | smile | - | - | idle | face smile @11.1 s |
| 6.57 | shade | stand | down | down | standing | nana | smile | - | - | idle | face smile @11.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 5.57 | push | 0.00-1.23 | 3.5 % | smootherstep | 0 % | medium | the dark beyond the last lamp: a pale shape stands very still at the edge of the | - |
| 6.07 | push | 0.00-1.23 | 3.5 % | smootherstep | 41 % | medium | the dark beyond the last lamp: a pale shape stands very still at the edge of the | - |
| 6.57 | push | 0.00-1.23 | 3.5 % | smootherstep | 81 % | medium | the dark beyond the last lamp: a pale shape stands very still at the edge of the | - |

**cut to b3s0: medium -> face; n/a (no two characters in both shots); motivated by pip face smug, new beat (new line)**

## b3s0: 6.80-7.67 s, frames 204-229, face / eye / normal lens

Purpose: I thought she was joking: Pip smirks. Why: I thought she was joking: Pip smirks. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 6.80 | pip | stand / between (near look_up) | down | down | standing | ahead (up) | happy | - | - | face smug | arm shrug @7.7 s |
| 7.30 | pip | stand / between (near look_up) | down | down | standing | ahead (up) | smug | - | - | face smug | arm shrug @7.7 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 6.80 | push | 0.00-0.87 | 3.5 % | smootherstep | 0 % | face | I thought she was joking: Pip smirks | - |
| 7.30 | push | 0.00-0.87 | 3.5 % | smootherstep | 58 % | face | I thought she was joking: Pip smirks | - |

- C12 MOVE_TOO_SHORT: push runs 0.87 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b3s1: face -> medium; n/a (no two characters in both shots); motivated by pip arm shrug**

## b3s1: 7.67-8.93 s, frames 230-267, medium / low / normal lens

Purpose: Nana does not smile. Why: Nana does not smile. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 7.67 | pip | stand / between (near look_up) | down | down | standing | ahead (up) | smug | - | - | face smug | arm shrug @7.7 s |
| 7.67 | nana | stand | down | down | standing | camera | determined | - | - | settled after arm down | face worried @9.5 s |
| 8.17 | pip | stand / between (near look_up) | down | shrug | standing | ahead (up) | smug | arm shrug | - | arm shrug | face worried @9.0 s |
| 8.17 | nana | stand | down | down | standing | camera | determined | - | - | settled after arm down | face worried @9.5 s |
| 8.67 | pip | stand / between (near look_up) | down | shrug | standing | ahead (up) | smug | - | - | settled after arm shrug | face worried @9.0 s |
| 8.67 | nana | stand | down | down | standing | camera | determined | - | - | settled after arm down | face worried @9.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 7.67 | push | 0.00-1.27 | 3.5 % | smootherstep | 0 % | medium | Nana does not smile | - |
| 8.17 | push | 0.00-1.27 | 3.5 % | smootherstep | 39 % | medium | Nana does not smile | - |
| 8.67 | push | 0.00-1.27 | 3.5 % | smootherstep | 79 % | medium | Nana does not smile | - |

**cut to b4s0: medium -> face; n/a (no two characters in both shots); motivated by pip face worried, new beat (new line)**

## b4s0: 8.93-9.47 s, frames 268-283, face / eye / normal lens

Purpose: Pip turns, worried. Why: Pip turns, worried. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 8.93 | pip | stand / between (near look_up) | down | shrug | standing | ahead (up) | smug | - | - | settled after arm shrug | face worried @9.0 s |
| 9.43 | pip | stand / between (near look_up) | down | shrug | standing | ahead (up) | worried | - | - | face worried | face scared @11.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 8.93 | push | 0.00-0.53 | 3.2 % | smootherstep | 0 % | face | Pip turns, worried | - |
| 9.43 | push | 0.00-0.53 | 3.2 % | smootherstep | 94 % | face | Pip turns, worried | - |

- C12 MOVE_TOO_SHORT: push runs 0.53 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b4s1: face -> landmark; n/a (no two characters in both shots); motivated by nana face worried**

## b4s1: 9.47-11.10 s, frames 284-332, landmark / low / normal lens

Purpose: one lamp flickers and goes out. Why: one lamp flickers and goes out. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 9.47 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 9.47 | arc | 0.00-1.63 | 7.0 deg | smootherstep | 0 % | landmark | one lamp flickers and goes out | - |
| 9.97 | arc | 0.00-1.63 | 7.0 deg | smootherstep | 31 % | landmark | one lamp flickers and goes out | - |
| 10.47 | arc | 0.00-1.63 | 7.0 deg | smootherstep | 61 % | landmark | one lamp flickers and goes out | - |
| 10.97 | arc | 0.00-1.63 | 7.0 deg | smootherstep | 92 % | landmark | one lamp flickers and goes out | - |

**cut to b5s0: landmark -> full; n/a (no two characters in both shots); motivated by shade face smile, nana face scared, new beat (new line)**

## b5s0: 11.10-12.20 s, frames 333-365, full / low / normal lens

Purpose: something in the dark: a pale figure with black eyes, just beyond the dead lamp. Why: something in the dark: a pale figure with black eyes, just beyond the dead lamp. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 11.10 | shade | stand | down | down | standing | nana | smile | - | - | face smile | emote nod @11.5 s |
| 11.60 | shade | stand | down | down | standing | nana | smile | emote nod | - | face smile, emote nod | face neutral @12.3 s |
| 12.10 | shade | stand | down | down | standing | nana | smile | emote nod | - | emote nod | face neutral @12.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 11.10 | push | 0.00-1.10 | 6.0 % | smootherstep | 0 % | full | something in the dark: a pale figure with black eyes, just beyond the dead lamp | - |
| 11.60 | push | 0.00-1.10 | 6.0 % | smootherstep | 45 % | full | something in the dark: a pale figure with black eyes, just beyond the dead lamp | - |
| 12.10 | push | 0.00-1.10 | 6.0 % | smootherstep | 91 % | full | something in the dark: a pale figure with black eyes, just beyond the dead lamp | - |

**cut to b5s1: full -> face; n/a (no two characters in both shots); motivated by shade face neutral, sfx stinger, sfx hit**

## b5s1: 12.20-14.27 s, frames 366-427, face / eye / normal lens

Purpose: it said thank you. Why: it said thank you. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 12.20 | shade | stand | down | down | standing | nana | smile | emote nod | - | emote nod | face neutral @12.3 s |
| 12.70 | shade | stand | down | down | standing | nana | neutral | - | - | face neutral | hold |
| 13.20 | shade | stand | down | down | standing | nana | neutral | - | - | settled after face neutral | hold |
| 13.70 | shade | stand | down | down | standing | nana | neutral | - | - | settled after face neutral | hold |
| 14.20 | shade | stand | down | down | standing | nana | neutral | - | - | settled after face neutral | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 12.20 | push | 0.00-2.07 | 8.0 % | smootherstep | 0 % | face | it said thank you | - |
| 12.70 | push | 0.00-2.07 | 8.0 % | smootherstep | 24 % | face | it said thank you | - |
| 13.20 | push | 0.00-2.07 | 8.0 % | smootherstep | 48 % | face | it said thank you | - |
| 13.70 | push | 0.00-2.07 | 8.0 % | smootherstep | 73 % | face | it said thank you | - |
| 14.20 | push | 0.00-2.07 | 8.0 % | smootherstep | 97 % | face | it said thank you | - |

- C12 NO_NEXT: shade's act list ends at 13.16 s, before the shot ends at 14.27 s, and no hold is declared: give shade a next act or write "hold"

**end of film**
