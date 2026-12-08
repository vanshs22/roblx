# Direction sheet: The Stuck Locker

32 shots, keyframes every 0.5 s. Acts resolved: 49. Columns: body = stance / body pose; arms by nearest named pose (anim/poses.json); look = head target within 35 deg.

## b0s0: 0.00-1.50 s, frames 0-44, medium / eye / normal lens

Purpose: frame 1: a boy in a striped sweater yanks a red locker that will not budge. Why: snap onto the fight with the locker. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0.00 | kai | stand | down | down | standing | ahead | angry | - | book (handL) | face angry, reach | emote shake_head @2.3 s |
| 0.50 | kai | stand | down | reach (IK target) | standing | ahead | angry | - | book (handL) | face angry, reach | emote shake_head @2.3 s |
| 1.00 | kai | stand | down | down | standing | ahead | angry | - | book (handL) | settled after reach | emote shake_head @2.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 0.00 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | medium | snap onto the fight with the locker | book held by kai (-1.0, -2.0) |
| 0.50 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | medium | snap onto the fight with the locker | book held by kai (-1.0, -2.0) |
| 1.00 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | medium | snap onto the fight with the locker | book held by kai (-1.0, -2.0) |

**cut to b0s1: medium -> wide; n/a (no two characters in both shots); motivated by sfx thud, sfx hit**

## b0s1: 1.50-3.57 s, frames 45-106, wide / eye / normal lens

Purpose: new place: a bright school hallway, a wall of red lockers. Why: wide: the long row of red lockers and one new kid. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1.50 | kai | stand | down | down | standing | ahead | angry | - | book (handL) | settled after reach | emote shake_head @2.3 s |
| 2.00 | kai | stand | down | down | standing | ahead | angry | - | book (handL) | settled after reach | emote shake_head @2.3 s |
| 2.50 | kai | stand | down | down | standing | ahead | angry | emote shake_head | book (handL) | emote shake_head | lookat @3.5 s |
| 3.00 | kai | stand | down | down | standing | ahead | angry | emote shake_head | book (handL) | emote shake_head | lookat @3.5 s |
| 3.50 | kai | stand | down | down | standing | ahead | angry | keyed arm/body motion | book (handL) | settled after emote shake_head | lookat @3.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 1.50 | arc | 0.00-2.07 | 7.0 deg | smootherstep | 0 % | wide | wide: the long row of red lockers and one new kid | book held by kai (-1.0, -2.0) |
| 2.00 | arc | 0.00-2.07 | 7.0 deg | smootherstep | 24 % | wide | wide: the long row of red lockers and one new kid | book held by kai (-1.0, -2.0) |
| 2.50 | arc | 0.00-2.07 | 7.0 deg | smootherstep | 48 % | wide | wide: the long row of red lockers and one new kid | book held by kai (-1.0, -2.0) |
| 3.00 | arc | 0.00-2.07 | 7.0 deg | smootherstep | 73 % | wide | wide: the long row of red lockers and one new kid | book held by kai (-1.0, -2.0) |
| 3.50 | arc | 0.00-2.07 | 7.0 deg | smootherstep | 97 % | wide | wide: the long row of red lockers and one new kid | book held by kai (-1.0, -2.0) |

**cut to b1s0: same size class (wide): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by kai lookat, kai face worried, new beat (new line)**

## b1s0: 3.57-4.73 s, frames 107-141, wide / eye / normal lens

Purpose: the long row of red lockers, every one the same. Why: slow push: the wall of lockers he does not know. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3.57 | kai | stand | down | down | standing | ahead | angry | keyed arm/body motion | book (handL) | lookat, face worried | emote shake_head @4.8 s |
| 4.07 | kai | stand / between (near turn_head) | down | down | standing | ahead | worried | - | book (handL) | lookat, face worried | emote shake_head @4.8 s |
| 4.57 | kai | stand / between (near turn_head) | down | down | standing | ahead | worried | - | book (handL) | settled after face worried | emote shake_head @4.8 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 3.57 | push | 0.00-1.17 | 5.0 % | smootherstep | 0 % | wide | slow push: the wall of lockers he does not know | book held by kai (-1.0, -2.0) |
| 4.07 | push | 0.00-1.17 | 5.0 % | smootherstep | 43 % | wide | slow push: the wall of lockers he does not know | book held by kai (-1.0, -2.0) |
| 4.57 | push | 0.00-1.17 | 5.0 % | smootherstep | 86 % | wide | slow push: the wall of lockers he does not know | book held by kai (-1.0, -2.0) |

**cut to b1s1: wide -> face; n/a (no two characters in both shots); motivated by kai emote shake_head**

## b1s1: 4.73-6.63 s, frames 142-198, face / eye / normal lens

Purpose: he shakes his head. Why: he shakes his head. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 4.73 | kai | stand / between (near turn_head) | down | down | standing | camera | worried | keyed arm/body motion | book (handL) | settled after face worried | emote shake_head @4.8 s |
| 5.23 | kai | stand / turn_head | down | down | standing | camera | worried | emote shake_head | book (handL) | emote shake_head | lookat @6.2 s |
| 5.73 | kai | stand / between (near turn_head) | down | down | standing | camera | worried | - | book (handL) | settled after emote shake_head | lookat @6.2 s |
| 6.23 | kai | stand / between (near turn_head) | down | down | standing | camera | worried | keyed arm/body motion | book (handL) | lookat | emote gulp @6.7 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 4.73 | push | 0.00-1.90 | 3.5 % | smootherstep | 0 % | face | he shakes his head | book held by kai (-1.0, -2.0) |
| 5.23 | push | 0.00-1.90 | 3.5 % | smootherstep | 26 % | face | he shakes his head | book held by kai (-1.0, -2.0) |
| 5.73 | push | 0.00-1.90 | 3.5 % | smootherstep | 53 % | face | he shakes his head | book held by kai (-1.0, -2.0) |
| 6.23 | push | 0.00-1.90 | 3.5 % | smootherstep | 79 % | face | he shakes his head | book held by kai (-1.0, -2.0) |

- C12 FACE_UNDIRECTED: kai keeps the face worried for 4.3 s from 4.75 s in face/medium shots (limit 4 s): add a face change on a word

**cut to b1s2: face -> medium; n/a (no two characters in both shots); motivated by kai emote gulp**

## b1s2: 6.63-7.90 s, frames 199-236, medium / eye / normal lens

Purpose: he swallows: where do you hit it?. Why: he swallows: where do you hit it?. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 6.63 | kai | stand / between (near stand) | down | down | standing | ahead | worried | keyed arm/body motion | book (handL) | lookat | emote gulp @6.7 s |
| 7.13 | kai | stand / between (near stand) | down | down | standing | ahead | worried | emote gulp | book (handL) | emote gulp | arm hold_out @7.9 s |
| 7.63 | kai | stand / between (near stand) | down | down | standing | ahead | worried | - | book (handL) | settled after emote gulp | arm hold_out @7.9 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 6.63 | push | 0.00-1.27 | 3.5 % | smootherstep | 0 % | medium | he swallows: where do you hit it? | book held by kai (-1.0, -2.0) |
| 7.13 | push | 0.00-1.27 | 3.5 % | smootherstep | 39 % | medium | he swallows: where do you hit it? | book held by kai (-1.0, -2.0) |
| 7.63 | push | 0.00-1.27 | 3.5 % | smootherstep | 79 % | medium | he swallows: where do you hit it? | book held by kai (-1.0, -2.0) |

**cut to b2s0: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by kai arm hold_out, sfx pop, sfx tick, new beat (new line)**

## b2s0: 7.90-8.93 s, frames 237-267, medium / eye / normal lens

Purpose: detail insert: his math book, held up. Why: detail insert: his math book, held up. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 7.90 | kai | stand / between (near stand) | down | down | standing | ahead | worried | arm hold_out | book (handL) | arm hold_out | face determined @8.8 s |
| 8.40 | kai | stand / between (near stand) | hold_out | down | standing | ahead | worried | arm hold_out | book (handL) | arm hold_out | face determined @8.8 s |
| 8.90 | kai | stand / between (near stand) | hold_out | down | standing | ahead | determined | keyed arm/body motion | book (handL) | face determined | emote nod @9.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 7.90 | push | 0.00-1.03 | 3.5 % | smootherstep | 0 % | medium | detail insert: his math book, held up | book held by kai (-1.0, -2.0) |
| 8.40 | push | 0.00-1.03 | 3.5 % | smootherstep | 48 % | medium | detail insert: his math book, held up | book held by kai (-1.0, -2.0) |
| 8.90 | push | 0.00-1.03 | 3.5 % | smootherstep | 97 % | medium | detail insert: his math book, held up | book held by kai (-1.0, -2.0) |

**cut to b2s1: medium -> face; n/a (no two characters in both shots); motivated by kai face determined, kai emote nod**

## b2s1: 8.93-9.73 s, frames 268-291, face / eye / normal lens

Purpose: he sets his jaw. Why: he sets his jaw. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 8.93 | kai | stand / between (near stand) | hold_out | down | standing | ahead | determined | keyed arm/body motion | book (handL) | face determined | emote nod @9.0 s |
| 9.43 | kai | stand / between (near stand) | hold_out | down | standing | ahead | determined | emote nod | book (handL) | face determined, emote nod | emote proud @9.8 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 8.93 | push | 0.00-0.80 | 4.8 % | smootherstep | 0 % | face | he sets his jaw | book held by kai (-1.0, -2.0) |
| 9.43 | push | 0.00-0.80 | 4.8 % | smootherstep | 62 % | face | he sets his jaw | book held by kai (-1.0, -2.0) |

- C12 MOVE_TOO_SHORT: push runs 0.80 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b2s2: face -> full; n/a (no two characters in both shots); motivated by kai emote proud**

## b2s2: 9.73-10.97 s, frames 292-328, full / eye / normal lens

Purpose: two minutes to the bell. Why: two minutes to the bell. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 9.73 | kai | stand / between (near stand) | hold_out | down | standing | ahead | determined | keyed arm/body motion | book (handL) | settled after emote nod | emote proud @9.8 s |
| 10.23 | kai | stand / proud | hold_out | clutch | standing | ahead | proud | emote proud | book (handL) | emote proud | face determined @10.9 s |
| 10.73 | kai | stand | hold_out | down | standing | ahead | proud | keyed arm/body motion | book (handL) | settled after emote proud | face determined @10.9 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 9.73 | push | 0.00-1.23 | 3.5 % | smootherstep | 0 % | full | two minutes to the bell | book held by kai (-1.0, -2.0) |
| 10.23 | push | 0.00-1.23 | 3.5 % | smootherstep | 41 % | full | two minutes to the bell | book held by kai (-1.0, -2.0) |
| 10.73 | push | 0.00-1.23 | 3.5 % | smootherstep | 81 % | full | two minutes to the bell | book held by kai (-1.0, -2.0) |

**cut to b3s0: same size class (full): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by kai face determined, kai reach, sfx rattle, new beat (new line)**

## b3s0: 10.97-11.77 s, frames 329-352, full / eye / normal lens

Purpose: he grips the handle and pulls. Why: he grips the handle and pulls. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 10.97 | kai | stand | hold_out | down | standing | ahead | proud | keyed arm/body motion | book (handL) | face determined, reach | emote tremble @11.8 s |
| 11.47 | kai | stand | hold_out | reach (IK target) | standing | ahead | determined | - | book (handL) | face determined, reach | emote tremble @11.8 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 10.97 | push | 0.00-0.80 | 3.5 % | smootherstep | 0 % | full | he grips the handle and pulls | book held by kai (-1.0, -2.0) |
| 11.47 | push | 0.00-0.80 | 3.5 % | smootherstep | 63 % | full | he grips the handle and pulls | book held by kai (-1.0, -2.0) |

- C12 MOVE_TOO_SHORT: push runs 0.80 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b3s1: full -> face; n/a (no two characters in both shots); motivated by kai emote tremble**

## b3s1: 11.77-13.40 s, frames 353-401, face / eye / normal lens

Purpose: he strains: nothing. Why: he strains: nothing. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 11.77 | kai | stand | hold_out | reach (IK target) | standing | ahead | determined | keyed arm/body motion | book (handL) | face determined, reach | emote tremble @11.8 s |
| 12.27 | kai | stand / cower | hold_out | reach (IK target) | standing | ahead (down) | scared | emote tremble | book (handL) | emote tremble | emote shock @14.3 s |
| 12.77 | kai | stand / cower | hold_out | down | standing | ahead (down) | scared | - | book (handL) | settled after emote tremble | emote shock @14.3 s |
| 13.27 | kai | stand | hold_out | down | standing | ahead | scared | keyed arm/body motion | book (handL) | settled after emote tremble | emote shock @14.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 11.77 | push | 0.00-1.63 | 5.0 % | smootherstep | 0 % | face | he strains: nothing | book held by kai (-1.0, -2.0) |
| 12.27 | push | 0.00-1.63 | 5.0 % | smootherstep | 31 % | face | he strains: nothing | book held by kai (-1.0, -2.0) |
| 12.77 | push | 0.00-1.63 | 5.0 % | smootherstep | 61 % | face | he strains: nothing | book held by kai (-1.0, -2.0) |
| 13.27 | push | 0.00-1.63 | 5.0 % | smootherstep | 92 % | face | he strains: nothing | book held by kai (-1.0, -2.0) |

**cut to b4s0: face -> medium; n/a (no two characters in both shots); motivated by zoe walk, zoe face neutral, cut on zoe's walk, new beat (new line)**

## b4s0: 13.40-14.23 s, frames 402-426, medium / eye / normal lens

Purpose: the book slips out of his arm. Why: the book slips out of his arm. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 13.40 | kai | stand | hold_out | down | standing | ahead | scared | - | book (handL) | settled after emote tremble | emote shock @14.3 s |
| 13.90 | kai | stand | hold_out | down | standing | ahead | scared | - | - | settled after emote tremble | emote shock @14.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 13.40 | push | 0.00-0.83 | 3.5 % | smootherstep | 0 % | medium | the book slips out of his arm | book held by kai (-1.0, -2.0) |
| 13.90 | push | 0.00-0.83 | 3.5 % | smootherstep | 60 % | medium | the book slips out of his arm | book placed (-0.6, 0.1, -1.8) |

- C12 MOVE_TOO_SHORT: push runs 0.83 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b4s1: medium -> face; n/a (no two characters in both shots); motivated by kai emote shock, sfx thud, sfx hit, sfx pop, cut on zoe's walk**

## b4s1: 14.23-14.93 s, frames 427-447, face / eye / normal lens

Purpose: it slaps the floor: his eyes go wide. Why: snap: the drop. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 14.23 | kai | stand | hold_out | down | standing | ahead | scared | keyed arm/body motion | - | settled after emote tremble | emote shock @14.3 s |
| 14.73 | kai | stand / stagger | up | up | standing | ahead | shock | emote shock | - | emote shock | lookat @15.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 14.23 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | face | snap: the drop | book placed (-0.6, 0.1, -1.8) |
| 14.73 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: the drop | book placed (-0.6, 0.1, -1.8) |

**cut to b4s2: face -> wide; n/a (no two characters in both shots); motivated by cut on zoe's walk**

## b4s2: 14.93-15.53 s, frames 448-465, wide / eye / normal lens

Purpose: right as a girl in black walks up. Why: right as a girl in black walks up. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 14.93 | kai | stand / stagger | up | up | standing | ahead | shock | emote shock | - | emote shock | lookat @15.6 s |
| 14.93 | zoe | stand | swing (walk) | swing (walk) | walking 3.7 steps/s | book | neutral | - | - | walk to (1.2, -1.4) | lookat @18.1 s |
| 15.43 | kai | stand | relaxed | relaxed | standing | ahead | shock | keyed arm/body motion | - | settled after emote shock | lookat @15.6 s |
| 15.43 | zoe | stand | swing (walk) | swing (walk) | walking 3.7 steps/s | book | neutral | - | - | walk to (1.2, -1.4) | lookat @18.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 14.93 | arc | 0.00-0.60 | 3.0 deg | smootherstep | 0 % | wide | right as a girl in black walks up | book placed (-0.6, 0.1, -1.8) |
| 15.43 | arc | 0.00-0.60 | 3.0 deg | smootherstep | 83 % | wide | right as a girl in black walks up | book placed (-0.6, 0.1, -1.8) |

- C12 MOVE_TOO_SHORT: arc runs 0.60 s, under 1.2 s for arc_orbit: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b4s3: wide -> medium; n/a (no two characters in both shots); motivated by kai lookat, cut on zoe's walk**

## b4s3: 15.53-16.70 s, frames 466-500, medium / eye / normal lens

Purpose: she stops and looks down at the book. Why: she stops and looks down at the book. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 15.53 | zoe | stand | swing (walk) | swing (walk) | walking 3.7 steps/s | book | neutral | - | - | walk to (1.2, -1.4) | lookat @18.1 s |
| 16.03 | zoe | stand | swing (walk) | swing (walk) | walking 3.7 steps/s | ahead | neutral | - | - | walk to (1.2, -1.4) | lookat @18.1 s |
| 16.53 | zoe | stand | down | down | standing | ahead | neutral | - | - | settled after face neutral | lookat @18.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 15.53 | push | 0.00-1.17 | 3.5 % | smootherstep | 0 % | medium | she stops and looks down at the book | book placed (-0.6, 0.1, -1.8) |
| 16.03 | push | 0.00-1.17 | 3.5 % | smootherstep | 43 % | medium | she stops and looks down at the book | book placed (-0.6, 0.1, -1.8) |
| 16.53 | push | 0.00-1.17 | 3.5 % | smootherstep | 86 % | medium | she stops and looks down at the book | book placed (-0.6, 0.1, -1.8) |

**cut to b5s0: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by kai emote wave, new beat (new line)**

## b5s0: 16.70-18.00 s, frames 501-539, medium / eye / normal lens

Purpose: he waves: hi. Why: he waves: hi. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 16.70 | kai | stand / between (near stand) | down | down | standing | zoe | shock | emote wave | - | emote wave | face sad @19.4 s |
| 17.20 | kai | stand / between (near stand) | down | wave_up | standing | zoe | happy | emote wave | - | emote wave | face sad @19.4 s |
| 17.70 | kai | stand / between (near stand) | down | wave_up | standing | zoe | happy | - | - | settled after emote wave | face sad @19.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 16.70 | push | 0.00-1.30 | 3.5 % | smootherstep | 0 % | medium | he waves: hi | book placed (-0.6, 0.1, -1.8) |
| 17.20 | push | 0.00-1.30 | 3.5 % | smootherstep | 38 % | medium | he waves: hi | book placed (-0.6, 0.1, -1.8) |
| 17.70 | push | 0.00-1.30 | 3.5 % | smootherstep | 77 % | medium | he waves: hi | book placed (-0.6, 0.1, -1.8) |

**cut to b5s1: medium -> face; n/a (no two characters in both shots); motivated by zoe lookat, zoe face worried**

## b5s1: 18.00-19.37 s, frames 540-580, face / eye / normal lens

Purpose: she hesitates. Why: she hesitates. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 18.00 | zoe | stand | down | down | standing | ahead | neutral | keyed arm/body motion | - | settled after face neutral | lookat @18.1 s |
| 18.50 | zoe | stand / between (near turn_head) | down | down | standing | kai | worried | keyed arm/body motion | - | lookat, face worried | walk @18.8 s |
| 19.00 | zoe | stand / between (near turn_head) | swing (walk) | swing (walk) | walking 4.3 steps/s | ahead | worried | - | - | walk to (-2.6, -1.2) | walk @24.9 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 18.00 | push | 0.00-1.37 | 3.5 % | smootherstep | 0 % | face | she hesitates | book placed (-0.6, 0.1, -1.8) |
| 18.50 | push | 0.00-1.37 | 3.5 % | smootherstep | 37 % | face | she hesitates | book placed (-0.6, 0.1, -1.8) |
| 19.00 | push | 0.00-1.37 | 3.5 % | smootherstep | 73 % | face | she hesitates | book placed (-0.6, 0.1, -1.8) |

- C12 HOLD_ACTION: "I said hi. She stopped. Then she kept walking." says kept walking but zoe stands still for 0.5 s or more from 18.00 s in this shot: says kept walking but stands still. Keep the body moving (walk, run) under the word

**cut to b5s2: face -> medium; n/a (no two characters in both shots); motivated by kai face sad, kai lookat, cut on zoe's walk**

## b5s2: 19.37-20.80 s, frames 581-623, medium / eye / normal lens

Purpose: he watches her walk away. Why: he watches her walk away. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 19.37 | kai | stand / between (near stand) | down | down | standing | zoe | happy | - | - | settled after emote wave | face sad @19.4 s |
| 19.87 | kai | stand / between (near stand) | down | down | standing | ahead | sad | - | - | face sad, lookat | reach @20.8 s |
| 20.37 | kai | stand / between (near stand) | down | down | standing | zoe | sad | - | - | settled after lookat | reach @20.8 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 19.37 | push | 0.00-1.43 | 3.5 % | smootherstep | 0 % | medium | he watches her walk away | book placed (-0.6, 0.1, -1.8) |
| 19.87 | push | 0.00-1.43 | 3.5 % | smootherstep | 35 % | medium | he watches her walk away | book placed (-0.6, 0.1, -1.8) |
| 20.37 | push | 0.00-1.43 | 3.5 % | smootherstep | 70 % | medium | he watches her walk away | book placed (-0.6, 0.1, -1.8) |

**cut to b6s0: medium -> full; n/a (no two characters in both shots); motivated by kai reach, sfx thud, new beat (new line)**

## b6s0: 20.80-21.90 s, frames 624-656, full / eye / normal lens

Purpose: he bangs the locker high with his fist: nothing. Why: he bangs the locker high with his fist: nothing. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 20.80 | kai | stand / between (near stand) | down | down | standing | zoe | sad | - | - | reach | walk @22.0 s |
| 21.30 | kai | stand / between (near stand) | down | reach (IK target) | standing | zoe | sad | - | - | reach | walk @22.0 s |
| 21.80 | kai | stand / between (near stand) | down | down | standing | camera | sad | - | - | settled after reach | walk @22.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 20.80 | push | 0.00-1.10 | 3.5 % | smootherstep | 0 % | full | he bangs the locker high with his fist: nothing | book placed (-0.6, 0.1, -1.8) |
| 21.30 | push | 0.00-1.10 | 3.5 % | smootherstep | 45 % | full | he bangs the locker high with his fist: nothing | book placed (-0.6, 0.1, -1.8) |
| 21.80 | push | 0.00-1.10 | 3.5 % | smootherstep | 91 % | full | he bangs the locker high with his fist: nothing | book placed (-0.6, 0.1, -1.8) |

**cut to b6s1: full -> wide; n/a (no two characters in both shots); motivated by kai walk**

## b6s1: 21.90-23.63 s, frames 657-708, wide / eye / normal lens

Purpose: he walks to the bench under the clock. Why: he walks to the bench under the clock. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 21.90 | kai | stand / between (near stand) | down | down | standing | book | sad | - | - | settled after reach | walk @22.0 s |
| 22.40 | kai | stand / between (near stand) | swing (walk) | swing (walk) | walking 3.7 steps/s | camera | sad | - | - | walk to (2.2, -2.3) | stance sit @23.7 s |
| 22.90 | kai | stand / between (near stand) | swing (walk) | swing (walk) | walking 3.7 steps/s | ahead | sad | - | - | walk to (2.2, -2.3) | stance sit @23.7 s |
| 23.40 | kai | stand / between (near stand) | swing (walk) | swing (walk) | walking 3.7 steps/s | ahead | sad | - | - | walk to (2.2, -2.3) | stance sit @23.7 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 21.90 | arc | 0.00-1.73 | 7.0 deg | smootherstep | 0 % | wide | he walks to the bench under the clock | book placed (-0.6, 0.1, -1.8) |
| 22.40 | arc | 0.00-1.73 | 7.0 deg | smootherstep | 29 % | wide | he walks to the bench under the clock | book placed (-0.6, 0.1, -1.8) |
| 22.90 | arc | 0.00-1.73 | 7.0 deg | smootherstep | 58 % | wide | he walks to the bench under the clock | book placed (-0.6, 0.1, -1.8) |
| 23.40 | arc | 0.00-1.73 | 7.0 deg | smootherstep | 87 % | wide | he walks to the bench under the clock | book placed (-0.6, 0.1, -1.8) |

**cut to b6s2: wide -> medium; n/a (no two characters in both shots); motivated by kai stance sit**

## b6s2: 23.63-24.97 s, frames 709-748, medium / eye / normal lens

Purpose: he sits, head down: one minute left. Why: he sits, head down: one minute left. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 23.63 | kai | stand / between (near stand) | down | down | standing | camera | sad | keyed arm/body motion | - | settled after face sad | stance sit @23.7 s |
| 24.13 | kai | sit | lap | lap | sitting | ahead | sad | keyed arm/body motion | - | settled after stance sit | lookat @24.9 s |
| 24.63 | kai | sit | lap | lap | sitting | ahead | sad | - | - | settled after stance sit | lookat @24.9 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 23.63 | push | 0.00-1.33 | 5.0 % | smootherstep | 0 % | medium | he sits, head down: one minute left | book placed (-0.6, 0.1, -1.8) |
| 24.13 | push | 0.00-1.33 | 5.0 % | smootherstep | 37 % | medium | he sits, head down: one minute left | book placed (-0.6, 0.1, -1.8) |
| 24.63 | push | 0.00-1.33 | 5.0 % | smootherstep | 75 % | medium | he sits, head down: one minute left | book placed (-0.6, 0.1, -1.8) |

**cut to b7s0: medium -> full; n/a (no two characters in both shots); motivated by zoe walk, zoe face determined, kai lookat, cut on zoe's walk, new beat (new line)**

## b7s0: 24.97-27.13 s, frames 749-813, full / eye / normal lens

Purpose: she walks back and picks the book up. Why: she walks back and picks the book up. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 24.97 | zoe | stand / between (near turn_head) | swing (walk) | swing (walk) | walking 4.2 steps/s | ahead | worried | - | - | walk to (-0.3, -1.6) | event book @26.5 s |
| 25.47 | zoe | stand / between (near turn_head) | swing (walk) | swing (walk) | walking 4.2 steps/s | ahead | determined | - | - | walk to (-0.3, -1.6) | event book @26.5 s |
| 25.97 | zoe | stand / between (near turn_head) | swing (walk) | swing (walk) | walking 4.2 steps/s | kai | determined | - | - | walk to (-0.3, -1.6) | event book @26.5 s |
| 26.47 | zoe | stand / between (near turn_head) | down | down | standing | kai | determined | - | - | settled after face determined | event book @26.5 s |
| 26.97 | zoe | stand / lean_fwd | reach (IK target) | down | standing | book | determined | event book | - | event book | reach @27.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 24.97 | push | 0.00-2.17 | 3.5 % | smootherstep | 0 % | full | she walks back and picks the book up | book placed (-0.6, 0.1, -1.8) |
| 25.47 | push | 0.00-2.17 | 3.5 % | smootherstep | 23 % | full | she walks back and picks the book up | book placed (-0.6, 0.1, -1.8) |
| 25.97 | push | 0.00-2.17 | 3.5 % | smootherstep | 46 % | full | she walks back and picks the book up | book placed (-0.6, 0.1, -1.8) |
| 26.47 | push | 0.00-2.17 | 3.5 % | smootherstep | 69 % | full | she walks back and picks the book up | book placed (-0.6, 0.1, -1.8) |
| 26.97 | push | 0.00-2.17 | 3.5 % | smootherstep | 92 % | full | she walks back and picks the book up | book placed (-0.6, 0.1, -1.8) |

**cut to b7s1: full -> medium; n/a (no two characters in both shots); motivated by zoe reach, sfx thud, sfx hit**

## b7s1: 27.13-29.67 s, frames 814-889, medium / eye / normal lens

Purpose: she hits the locker once, low. Why: snap: the hit. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 27.13 | zoe | stand / lean_fwd | reach (IK target) | down | standing | book | determined | event book | - | event book | reach @27.2 s |
| 27.63 | zoe | stand / lean_fwd | down | reach (IK target) | standing | camera | determined | keyed arm/body motion | book (handL) | reach | emote nod @30.6 s |
| 28.13 | zoe | stand | hold_out | down | standing | camera | determined | keyed arm/body motion | book (handL) | settled after reach | emote nod @30.6 s |
| 28.63 | zoe | stand | hold_out | down | standing | camera | determined | - | book (handL) | settled after reach | emote nod @30.6 s |
| 29.13 | zoe | stand | hold_out | down | standing | camera | determined | - | book (handL) | settled after reach | emote nod @30.6 s |
| 29.63 | zoe | stand | hold_out | down | standing | camera | determined | - | book (handL) | settled after reach | emote nod @30.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 27.13 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | medium | snap: the hit | book placed (-0.6, 0.1, -1.8) |
| 27.63 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | medium | snap: the hit | book held by zoe (-0.3, -1.6) |
| 28.13 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | medium | snap: the hit | book held by zoe (-0.3, -1.6) |
| 28.63 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | medium | snap: the hit | book held by zoe (-0.3, -1.6) |
| 29.13 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | medium | snap: the hit | book held by zoe (-0.3, -1.6) |
| 29.63 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | medium | snap: the hit | book held by zoe (-0.3, -1.6) |

**cut to b8s0: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by kai emote shock, sfx creak, sfx hit, sfx sparkle, sfx pop, flash, new beat (new line)**

## b8s0: 29.67-30.57 s, frames 890-916, medium / eye / normal lens

Purpose: he looks up: the locker is open. Why: he looks up: the locker is open. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 29.67 | kai | sit / between (near stand) | lap | lap | sitting | zoe | sad | emote shock | - | emote shock | face happy @33.4 s |
| 30.17 | kai | sit / stagger | up | up | sitting | zoe | shock | emote shock | - | emote shock | face happy @33.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 29.67 | push | 0.00-0.90 | 3.5 % | smootherstep | 0 % | medium | he looks up: the locker is open | book held by zoe (-0.3, -1.6) |
| 30.17 | push | 0.00-0.90 | 3.5 % | smootherstep | 56 % | medium | he looks up: the locker is open | book held by zoe (-0.3, -1.6) |

- C12 MOVE_TOO_SHORT: push runs 0.90 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b8s1: medium -> face; n/a (no two characters in both shots); motivated by zoe emote nod**

## b8s1: 30.57-31.83 s, frames 917-954, face / eye / normal lens

Purpose: she says it plainly. Why: she says it plainly. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 30.57 | zoe | stand | hold_out | down | standing | camera | determined | keyed arm/body motion | book (handL) | settled after reach | emote nod @30.6 s |
| 31.07 | zoe | stand | hold_out | down | standing | camera | determined | emote nod | book (handL) | emote nod | face smile @31.9 s |
| 31.57 | zoe | stand | hold_out | down | standing | camera | determined | - | book (handL) | settled after emote nod | face smile @31.9 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 30.57 | push | 0.00-1.27 | 3.5 % | smootherstep | 0 % | face | she says it plainly | book held by zoe (-0.3, -1.6) |
| 31.07 | push | 0.00-1.27 | 3.5 % | smootherstep | 40 % | face | she says it plainly | book held by zoe (-0.3, -1.6) |
| 31.57 | push | 0.00-1.27 | 3.5 % | smootherstep | 79 % | face | she says it plainly | book held by zoe (-0.3, -1.6) |

**cut to b8s2: face -> medium; n/a (no two characters in both shots); motivated by zoe face smile, zoe emote point**

## b8s2: 31.83-33.33 s, frames 955-999, medium / eye / normal lens

Purpose: she smiles: they all stick. Why: she smiles: they all stick. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 31.83 | zoe | stand | hold_out | down | standing | camera | determined | keyed arm/body motion | book (handL) | settled after emote nod | face smile @31.9 s |
| 32.33 | zoe | stand / lean_fwd | hold_out | forward | standing | camera | determined | emote point | book (handL) | face smile, emote point | walk @35.2 s |
| 32.83 | zoe | stand / lean_fwd | hold_out | point | standing | camera | determined | emote point | book (handL) | emote point | walk @35.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 31.83 | push | 0.00-1.50 | 3.5 % | smootherstep | 0 % | medium | she smiles: they all stick | book held by zoe (-0.3, -1.6) |
| 32.33 | push | 0.00-1.50 | 3.5 % | smootherstep | 33 % | medium | she smiles: they all stick | book held by zoe (-0.3, -1.6) |
| 32.83 | push | 0.00-1.50 | 3.5 % | smootherstep | 67 % | medium | she smiles: they all stick | book held by zoe (-0.3, -1.6) |

**cut to b8s3: medium -> face; n/a (no two characters in both shots); motivated by kai face happy, kai emote laugh**

## b8s3: 33.33-35.20 s, frames 1000-1055, face / eye / normal lens

Purpose: he grins: now he knows where. Why: he grins: now he knows where. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 33.33 | kai | sit | down | down | sitting | zoe | shock | keyed arm/body motion | - | settled after emote shock | face happy @33.4 s |
| 33.83 | kai | sit / lean_back | down | down | sitting | zoe | laugh | emote laugh | - | face happy, emote laugh | lookat @35.2 s |
| 34.33 | kai | sit / lean_back | down | down | sitting | zoe | laugh | keyed arm/body motion | - | settled after emote laugh | lookat @35.2 s |
| 34.83 | kai | sit | down | down | sitting | zoe | laugh | - | - | settled after emote laugh | lookat @35.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 33.33 | push | 0.00-1.87 | 5.0 % | smootherstep | 0 % | face | he grins: now he knows where | book held by zoe (-0.3, -1.6) |
| 33.83 | push | 0.00-1.87 | 5.0 % | smootherstep | 27 % | face | he grins: now he knows where | book held by zoe (-0.3, -1.6) |
| 34.33 | push | 0.00-1.87 | 5.0 % | smootherstep | 54 % | face | he grins: now he knows where | book held by zoe (-0.3, -1.6) |
| 34.83 | push | 0.00-1.87 | 5.0 % | smootherstep | 80 % | face | he grins: now he knows where | book held by zoe (-0.3, -1.6) |

**cut to b9s0: face -> full; n/a (no two characters in both shots); motivated by zoe walk, kai lookat, sfx ding, sfx pop, cut on zoe's walk, new beat (new line)**

## b9s0: 35.20-35.63 s, frames 1056-1068, full / eye / normal lens

Purpose: she brings the book to him on the bench as the bell rings. Why: she brings the book to him on the bench as the bell rings. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 35.20 | kai | sit | down | down | sitting | zoe | laugh | keyed arm/body motion | - | lookat | emote nod @35.7 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 35.20 | push | 0.00-0.43 | 2.6 % | smootherstep | 0 % | full | she brings the book to him on the bench as the bell rings | book held by zoe (-0.3, -1.6) |

- C12 MOVE_TOO_SHORT: push runs 0.43 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b9s1: full -> medium; n/a (no two characters in both shots); motivated by kai emote nod, sfx ding, sfx pop, cut on zoe's walk**

## b9s1: 35.63-36.27 s, frames 1069-1087, medium / eye / normal lens

Purpose: the bell rings: she holds the book out. Why: the bell rings: she holds the book out. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 35.63 | zoe | stand | swing (walk) | swing (walk) | walking 4.0 steps/s | kai | determined | - | book (handL) | walk to (1.0, -1.9) | arm hold_out @36.3 s |
| 36.13 | zoe | stand | hold_out | down | standing | kai | determined | - | book (handL) | settled after walk | arm hold_out @36.3 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 35.63 | push | 0.00-0.63 | 3.5 % | smootherstep | 0 % | medium | the bell rings: she holds the book out | book held by zoe (0.6, -1.8) |
| 36.13 | push | 0.00-0.63 | 3.5 % | smootherstep | 79 % | medium | the bell rings: she holds the book out | book held by zoe (1.0, -1.9) |

- C12 MOVE_TOO_SHORT: push runs 0.63 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b9s2: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by zoe arm hold_out, kai face happy, kai arm hold_out**

## b9s2: 36.27-38.20 s, frames 1088-1145, medium / eye / normal lens

Purpose: he takes his book back. Why: he takes his book back. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 36.27 | kai | sit / between (near stand) | down | down | sitting | zoe | laugh | keyed arm/body motion | - | settled after emote nod | face happy @36.3 s |
| 36.77 | kai | sit / between (near stand) | down | hold_out | sitting | zoe | happy | arm hold_out | book (handR) | face happy, arm hold_out | face smile @38.2 s |
| 37.27 | kai | sit / between (near stand) | down | hold_out | sitting | zoe | happy | - | book (handR) | settled after arm hold_out | face smile @38.2 s |
| 37.77 | kai | sit / between (near stand) | down | hold_out | sitting | zoe | happy | - | book (handR) | settled after arm hold_out | face smile @38.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 36.27 | push | 0.00-1.93 | 3.5 % | smootherstep | 0 % | medium | he takes his book back | book held by zoe (1.0, -1.9) |
| 36.77 | push | 0.00-1.93 | 3.5 % | smootherstep | 26 % | medium | he takes his book back | book held by kai (2.2, -2.6) |
| 37.27 | push | 0.00-1.93 | 3.5 % | smootherstep | 52 % | medium | he takes his book back | book held by kai (2.2, -2.6) |
| 37.77 | push | 0.00-1.93 | 3.5 % | smootherstep | 78 % | medium | he takes his book back | book held by kai (2.2, -2.6) |

**cut to b10s0: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by zoe emote nod, kai face smile, new beat (new line)**

## b10s0: 38.20-39.63 s, frames 1146-1188, medium / eye / normal lens

Purpose: she nods and turns to go. Why: she nods and turns to go. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 38.20 | zoe | stand | hold_out | down | standing | kai | determined | emote nod | - | emote nod | hold |
| 38.70 | zoe | stand / look_down | hold_out | down | standing | kai (down) | determined | emote nod | - | emote nod | hold |
| 39.20 | zoe | stand | hold_out | down | standing | kai | determined | - | - | settled after emote nod | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 38.20 | push | 0.00-1.43 | 3.5 % | smootherstep | 0 % | medium | she nods and turns to go | book held by kai (2.2, -2.6) |
| 38.70 | push | 0.00-1.43 | 3.5 % | smootherstep | 35 % | medium | she nods and turns to go | book held by kai (2.2, -2.6) |
| 39.20 | push | 0.00-1.43 | 3.5 % | smootherstep | 70 % | medium | she nods and turns to go | book held by kai (2.2, -2.6) |

- C12 NO_NEXT: zoe's act list ends at 39.08 s, before the shot ends at 39.63 s, and no hold is declared: give zoe a next act or write "hold"

**cut to b10s1: medium -> face; n/a (no two characters in both shots); motivated by kai emote proud**

## b10s1: 39.63-40.53 s, frames 1189-1215, face / eye / normal lens

Purpose: he grins: one locker. Why: he grins: one locker. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 39.63 | kai | sit / between (near stand) | down | hold_out | sitting | zoe | smile | keyed arm/body motion | book (handR) | settled after face smile | emote proud @39.7 s |
| 40.13 | kai | sit / proud | down | hand_on_chest | sitting | zoe | proud | emote proud | book (handR) | emote proud | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 39.63 | push | 0.00-0.90 | 3.5 % | smootherstep | 0 % | face | he grins: one locker | book held by kai (2.2, -2.6) |
| 40.13 | push | 0.00-0.90 | 3.5 % | smootherstep | 56 % | face | he grins: one locker | book held by kai (2.2, -2.6) |

- C12 MOVE_TOO_SHORT: push runs 0.90 s, under 1 s for push_in_slow: it reads as a bump, not a move (hold it, or lengthen the shot)

**cut to b10s2: face -> wide; n/a (no two characters in both shots); motivated by sfx pop**

## b10s2: 40.53-42.20 s, frames 1216-1265, wide / eye / normal lens

Purpose: closing two-shot: Kai on the bench, Zoe beside him, the red lockers behind. Why: closing two-shot: Kai on the bench, Zoe beside him, the red lockers behind. Move: arc (auto, not directed); hold: true.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 40.53 | kai | sit / proud | down | hand_on_chest | sitting | zoe | proud | emote proud | book (handR) | emote proud | hold |
| 40.53 | zoe | stand | hold_out | down | standing | kai | determined | - | - | settled after emote nod | hold |
| 41.03 | kai | sit | down | down | sitting | zoe | proud | keyed arm/body motion | book (handR) | settled after emote proud | hold |
| 41.03 | zoe | stand | hold_out | down | standing | kai | determined | - | - | settled after emote nod | hold |
| 41.53 | kai | sit | down | down | sitting | zoe | proud | - | book (handR) | settled after emote proud | hold |
| 41.53 | zoe | stand | hold_out | down | standing | kai | determined | - | - | settled after emote nod | hold |
| 42.03 | kai | sit | down | down | sitting | zoe | proud | - | book (handR) | settled after emote proud | hold |
| 42.03 | zoe | stand | hold_out | down | standing | kai | determined | - | - | settled after emote nod | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 40.53 | arc | 0.00-1.67 | 7.0 deg | smootherstep | 0 % | wide | closing two-shot: Kai on the bench, Zoe beside him, the red lockers behind | book held by kai (2.2, -2.6) |
| 41.03 | arc | 0.00-1.67 | 7.0 deg | smootherstep | 30 % | wide | closing two-shot: Kai on the bench, Zoe beside him, the red lockers behind | book held by kai (2.2, -2.6) |
| 41.53 | arc | 0.00-1.67 | 7.0 deg | smootherstep | 60 % | wide | closing two-shot: Kai on the bench, Zoe beside him, the red lockers behind | book held by kai (2.2, -2.6) |
| 42.03 | arc | 0.00-1.67 | 7.0 deg | smootherstep | 90 % | wide | closing two-shot: Kai on the bench, Zoe beside him, the red lockers behind | book held by kai (2.2, -2.6) |

**end of film**
