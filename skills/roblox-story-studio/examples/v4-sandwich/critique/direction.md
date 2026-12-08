# Direction sheet: The Sandwich Case

31 shots, keyframes every 0.5 s. Acts resolved: 46. Columns: body = stance / body pose; arms by nearest named pose (anim/poses.json); look = head target within 35 deg.

## b0s0: 0.00-1.33 s, frames 0-39, face / eye / normal lens

Purpose: frame 1: a kid in a big yellow raincoat gasps at an empty picnic table. Why: snap onto his gasp: the case opens in the first second. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0.00 | ben | stand | down | down | standing | camera | shock | emote shock | - | emote shock | emote point @2.1 s |
| 0.50 | ben | stand / stagger | up | up | standing | camera | shock | emote shock | - | emote shock | emote point @2.1 s |
| 1.00 | ben | stand | down | down | standing | camera | shock | keyed arm/body motion | - | settled after emote shock | emote point @2.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 0.00 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | face | snap onto his gasp: the case opens in the first second | loaf placed (2.9, 0.1, 4.3) |
| 0.50 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap onto his gasp: the case opens in the first second | loaf placed (2.9, 0.1, 4.3) |
| 1.00 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap onto his gasp: the case opens in the first second | loaf placed (2.9, 0.1, 4.3) |

**cut to b0s1: face -> medium; n/a (no two characters in both shots); UNMOTIVATED**

## b0s1: 1.33-2.73 s, frames 40-81, medium / eye / normal lens

Purpose: only crumbs where the sandwich was; he points at the low sun. Why: only crumbs where the sandwich was; he points at the low sun. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1.33 | ben | stand | down | down | standing | camera | shock | - | - | settled after emote shock | emote point @2.1 s |
| 1.83 | ben | stand | down | down | standing | camera | shock | - | - | settled after emote shock | emote point @2.1 s |
| 2.33 | ben | stand / lean_fwd | lap | down | standing | camera | determined | emote point | - | emote point | face angry @2.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 1.33 | push | 0.00-1.40 | 3.5 % | smootherstep | 0 % | medium | only crumbs where the sandwich was; he points at the low sun | loaf placed (2.9, 0.1, 4.3) |
| 1.83 | push | 0.00-1.40 | 3.5 % | smootherstep | 36 % | medium | only crumbs where the sandwich was; he points at the low sun | loaf placed (2.9, 0.1, 4.3) |
| 2.33 | push | 0.00-1.40 | 3.5 % | smootherstep | 71 % | medium | only crumbs where the sandwich was; he points at the low sun | loaf placed (2.9, 0.1, 4.3) |

**cut to b0s2: medium -> wide; n/a (no two characters in both shots); motivated by ben face angry, lia emote wave**

## b0s2: 2.73-4.27 s, frames 82-127, wide / high / normal lens

Purpose: new place: the park at sunset, a grandpa on the bench, the sun low. Why: high wide: the whole park and the low sun. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2.73 | ben | stand / lean_fwd | point | down | standing | camera | angry | emote point | - | emote point, face angry | emote proud @4.3 s |
| 2.73 | gus | sit | lap | lap | sitting | ahead | smile | emote nod | - | emote nod | emote nod @15.5 s |
| 3.23 | ben | stand / kneel | forward | down | standing | camera | angry | keyed arm/body motion | - | face angry | emote proud @4.3 s |
| 3.23 | gus | sit | lap | lap | sitting | ahead | smile | - | - | settled after emote nod | emote nod @15.5 s |
| 3.73 | ben | stand | down | down | standing | camera | angry | keyed arm/body motion | - | settled after face angry | emote proud @4.3 s |
| 3.73 | gus | sit | lap | lap | sitting | ahead | smile | - | - | settled after emote nod | emote nod @15.5 s |
| 4.23 | ben | stand | down | down | standing | camera | angry | keyed arm/body motion | - | settled after face angry | emote proud @4.3 s |
| 4.23 | gus | sit | lap | lap | sitting | ahead | smile | - | - | settled after emote nod | emote nod @15.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 2.73 | arc | 0.00-1.53 | 7.0 deg | smootherstep | 0 % | wide | high wide: the whole park and the low sun | loaf placed (2.9, 0.1, 4.3) |
| 3.23 | arc | 0.00-1.53 | 7.0 deg | smootherstep | 33 % | wide | high wide: the whole park and the low sun | loaf placed (2.9, 0.1, 4.3) |
| 3.73 | arc | 0.00-1.53 | 7.0 deg | smootherstep | 65 % | wide | high wide: the whole park and the low sun | loaf placed (2.9, 0.1, 4.3) |
| 4.23 | arc | 0.00-1.53 | 7.0 deg | smootherstep | 98 % | wide | high wide: the whole park and the low sun | loaf placed (2.9, 0.1, 4.3) |

**cut to b1s0: wide -> full; n/a (no two characters in both shots); motivated by ben emote proud, ben face smile, new beat (new line)**

## b1s0: 4.27-5.50 s, frames 128-164, full / low / normal lens

Purpose: Ben, park detective, chest out in his raincoat. Why: low: he takes himself very seriously. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 4.27 | ben | stand | down | down | standing | camera | angry | emote proud | - | emote proud, face smile | emote nod @6.4 s |
| 4.77 | ben | stand / proud | down | hand_on_chest | standing | camera | smile | emote proud | - | emote proud, face smile | emote nod @6.4 s |
| 5.27 | ben | stand / proud | down | hand_on_chest | standing | camera | smile | keyed arm/body motion | - | settled after face smile | emote nod @6.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 4.27 | push | 0.00-1.23 | 3.5 % | smootherstep | 0 % | full | low: he takes himself very seriously | loaf placed (2.9, 0.1, 4.3) |
| 4.77 | push | 0.00-1.23 | 3.5 % | smootherstep | 41 % | full | low: he takes himself very seriously | loaf placed (2.9, 0.1, 4.3) |
| 5.27 | push | 0.00-1.23 | 3.5 % | smootherstep | 81 % | full | low: he takes himself very seriously | loaf placed (2.9, 0.1, 4.3) |

**cut to b1s1: full -> face; n/a (no two characters in both shots); UNMOTIVATED**

## b1s1: 5.50-6.80 s, frames 165-203, face / eye / normal lens

Purpose: he nods: detective. Why: he nods: detective. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 5.50 | ben | stand | down | relaxed | standing | camera | smile | keyed arm/body motion | - | settled after face smile | emote nod @6.4 s |
| 6.00 | ben | stand | down | down | standing | camera | smile | - | - | settled after face smile | emote nod @6.4 s |
| 6.50 | ben | stand / look_down | down | down | standing | camera (down) | smile | emote nod | - | emote nod | emote point @7.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 5.50 | push | 0.00-1.30 | 3.5 % | smootherstep | 0 % | face | he nods: detective | loaf placed (2.9, 0.1, 4.3) |
| 6.00 | push | 0.00-1.30 | 3.5 % | smootherstep | 38 % | face | he nods: detective | loaf placed (2.9, 0.1, 4.3) |
| 6.50 | push | 0.00-1.30 | 3.5 % | smootherstep | 77 % | face | he nods: detective | loaf placed (2.9, 0.1, 4.3) |

**cut to b1s2: face -> medium; n/a (no two characters in both shots); UNMOTIVATED**

## b1s2: 6.80-8.10 s, frames 204-242, medium / eye / normal lens

Purpose: he points at the park lamp: the deadline. Why: he points at the park lamp: the deadline. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 6.80 | ben | stand | down | down | standing | camera | smile | emote nod | - | emote nod | emote point @7.5 s |
| 7.30 | ben | stand | down | down | standing | camera | smile | - | - | settled after emote nod | emote point @7.5 s |
| 7.80 | ben | stand / lean_fwd | down | forward | standing | camera | determined | emote point | - | emote point | walk @9.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 6.80 | push | 0.00-1.30 | 3.5 % | smootherstep | 0 % | medium | he points at the park lamp: the deadline | loaf placed (2.9, 0.1, 4.3) |
| 7.30 | push | 0.00-1.30 | 3.5 % | smootherstep | 38 % | medium | he points at the park lamp: the deadline | loaf placed (2.9, 0.1, 4.3) |
| 7.80 | push | 0.00-1.30 | 3.5 % | smootherstep | 77 % | medium | he points at the park lamp: the deadline | loaf placed (2.9, 0.1, 4.3) |

**cut to b1s3: medium -> landmark; n/a (no two characters in both shots); UNMOTIVATED**

## b1s3: 8.10-9.50 s, frames 243-284, landmark / eye / normal lens

Purpose: the park lamp, still dark. Why: the park lamp, still dark. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 8.10 | (no character) | - | - | - | - | - | - | - | - | - | - |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 8.10 | arc | 0.00-1.40 | 7.0 deg | smootherstep | 0 % | landmark | the park lamp, still dark | loaf placed (2.9, 0.1, 4.3) |
| 8.60 | arc | 0.00-1.40 | 7.0 deg | smootherstep | 36 % | landmark | the park lamp, still dark | loaf placed (2.9, 0.1, 4.3) |
| 9.10 | arc | 0.00-1.40 | 7.0 deg | smootherstep | 71 % | landmark | the park lamp, still dark | loaf placed (2.9, 0.1, 4.3) |

**cut to b2s0: landmark -> wide; n/a (no two characters in both shots); motivated by ben walk, ben body look_down, ben face thinking, new beat (new line)**

## b2s0: 9.50-11.23 s, frames 285-336, wide / eye / normal lens

Purpose: he walks the crumb trail, nose down. Why: the camera walks with him. Move: follow.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 9.50 | ben | stand | swing (walk) | swing (walk) | walking 3.6 steps/s | gus | determined | - | - | walk to (-1.0, 3.7) | emote point @11.7 s |
| 10.00 | ben | stand / look_down | swing (walk) | swing (walk) | walking 3.6 steps/s | gus (down) | thinking | - | - | walk to (-1.0, 3.7) | emote point @11.7 s |
| 10.50 | ben | stand / look_down | swing (walk) | swing (walk) | walking 3.6 steps/s | camera (down) | thinking | - | - | walk to (-1.0, 3.7) | emote point @11.7 s |
| 11.00 | ben | stand / look_down | swing (walk) | swing (walk) | walking 3.6 steps/s | camera (down) | thinking | - | - | walk to (-1.0, 3.7) | emote point @11.7 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 9.50 | follow | 0.00-1.73 | tracks subject | tracks subject | 0 % | wide | the camera walks with him | loaf placed (2.9, 0.1, 4.3) |
| 10.00 | follow | 0.00-1.73 | tracks subject | tracks subject | 29 % | wide | the camera walks with him | loaf placed (2.9, 0.1, 4.3) |
| 10.50 | follow | 0.00-1.73 | tracks subject | tracks subject | 58 % | wide | the camera walks with him | loaf placed (2.9, 0.1, 4.3) |
| 11.00 | follow | 0.00-1.73 | tracks subject | tracks subject | 87 % | wide | the camera walks with him | loaf placed (2.9, 0.1, 4.3) |

**cut to b2s1: wide -> full; n/a (no two characters in both shots); motivated by cut on ben's walk**

## b2s1: 11.23-13.07 s, frames 337-391, full / eye / normal lens

Purpose: the crumbs lead to the bench. Why: the crumbs lead to the bench. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 11.23 | ben | stand / look_down | swing (walk) | swing (walk) | walking 3.6 steps/s | camera (down) | thinking | - | - | walk to (-1.0, 3.7) | emote point @11.7 s |
| 11.73 | ben | stand / look_down | down | down | standing | camera (down) | thinking | emote point | - | emote point | turn @13.1 s |
| 12.23 | ben | stand / lean_fwd | down | point | standing | camera | determined | emote point | - | emote point | turn @13.1 s |
| 12.73 | ben | stand / lean_fwd | down | point | standing | camera | determined | keyed arm/body motion | - | settled after emote point | turn @13.1 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 11.23 | push | 0.00-1.83 | 3.5 % | smootherstep | 0 % | full | the crumbs lead to the bench | loaf placed (2.9, 0.1, 4.3) |
| 11.73 | push | 0.00-1.83 | 3.5 % | smootherstep | 27 % | full | the crumbs lead to the bench | loaf placed (2.9, 0.1, 4.3) |
| 12.23 | push | 0.00-1.83 | 3.5 % | smootherstep | 55 % | full | the crumbs lead to the bench | loaf placed (2.9, 0.1, 4.3) |
| 12.73 | push | 0.00-1.83 | 3.5 % | smootherstep | 82 % | full | the crumbs lead to the bench | loaf placed (2.9, 0.1, 4.3) |

**cut to b3s0: full -> medium; n/a (no two characters in both shots); motivated by ben turn, new beat (new line)**

## b3s0: 13.07-14.40 s, frames 392-431, medium / eye / normal lens

Purpose: Ben turns on his first suspect. Why: Ben turns on his first suspect. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 13.07 | ben | stand | down | down | standing | camera | determined | keyed arm/body motion | - | turn | emote point @14.8 s |
| 13.57 | ben | stand | down | down | standing | gus | determined | - | - | settled after turn | emote point @14.8 s |
| 14.07 | ben | stand | down | down | standing | gus | determined | - | - | settled after turn | emote point @14.8 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 13.07 | push | 0.00-1.33 | 3.5 % | smootherstep | 0 % | medium | Ben turns on his first suspect | loaf placed (2.9, 0.1, 4.3) |
| 13.57 | push | 0.00-1.33 | 3.5 % | smootherstep | 38 % | medium | Ben turns on his first suspect | loaf placed (2.9, 0.1, 4.3) |
| 14.07 | push | 0.00-1.33 | 3.5 % | smootherstep | 75 % | medium | Ben turns on his first suspect | loaf placed (2.9, 0.1, 4.3) |

**cut to b3s1: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); UNMOTIVATED**

## b3s1: 14.40-15.90 s, frames 432-476, medium / high / normal lens

Purpose: Grandpa Gus on the bench, the low sun behind him. Why: high: Ben looks down at the seated grandpa. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 14.40 | gus | sit | lap | lap | sitting | ben | smile | - | - | settled after emote nod | emote nod @15.5 s |
| 14.90 | gus | sit | lap | lap | sitting | ben | smile | - | - | settled after emote nod | emote nod @15.5 s |
| 15.40 | gus | sit | lap | lap | sitting | ben | smile | keyed arm/body motion | - | settled after emote nod | emote nod @15.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 14.40 | push | 0.00-1.50 | 3.5 % | smootherstep | 0 % | medium | high: Ben looks down at the seated grandpa | loaf placed (2.9, 0.1, 4.3) |
| 14.90 | push | 0.00-1.50 | 3.5 % | smootherstep | 33 % | medium | high: Ben looks down at the seated grandpa | loaf placed (2.9, 0.1, 4.3) |
| 15.40 | push | 0.00-1.50 | 3.5 % | smootherstep | 67 % | medium | high: Ben looks down at the seated grandpa | loaf placed (2.9, 0.1, 4.3) |

- C12 FACE_UNDIRECTED: gus keeps the face smile for 4.8 s from 14.50 s in face/medium shots (limit 4 s): add a face change on a word

**cut to b3s2: medium -> face; n/a (no two characters in both shots); UNMOTIVATED**

## b3s2: 15.90-17.50 s, frames 477-524, face / high / normal lens

Purpose: he holds up his tea. Why: snap: the suspect. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 15.90 | gus | sit / proud | lap | lap | sitting | ben | smile | emote nod | - | emote nod | face smile @16.3 s |
| 16.40 | gus | sit | lap | lap | sitting | ben | smile | emote nod, arm hold_out | - | emote nod, face smile, arm hold_out | emote shake_head @17.5 s |
| 16.90 | gus | sit | lap | hold_out | sitting | ben | smile | arm hold_out | - | face smile, arm hold_out | emote shake_head @17.5 s |
| 17.40 | gus | sit | lap | hold_out | sitting | ben | smile | keyed arm/body motion | - | settled after arm hold_out | emote shake_head @17.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 15.90 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | face | snap: the suspect | loaf placed (2.9, 0.1, 4.3) |
| 16.40 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: the suspect | loaf placed (2.9, 0.1, 4.3) |
| 16.90 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: the suspect | loaf placed (2.9, 0.1, 4.3) |
| 17.40 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: the suspect | loaf placed (2.9, 0.1, 4.3) |

- C12 ZOOM_UNMOTIVATED: snap zoom at 15.90 s with no sfx, flash or emote within 0.3 s (the compiler's own whoosh does not count): put it on a beat

**cut to b4s0: same size class (face): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by gus emote shake_head, new beat (new line)**

## b4s0: 17.50-19.03 s, frames 525-570, face / high / normal lens

Purpose: he shakes his head, smiling. Why: he shakes his head, smiling. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 17.50 | gus | sit | lap | hold_out | sitting | ben | smile | emote shake_head | - | emote shake_head | face happy @19.5 s |
| 18.00 | gus | sit / turn_head | lap | hold_out | sitting | camera | smile | emote shake_head | - | emote shake_head | face happy @19.5 s |
| 18.50 | gus | sit | lap | hold_out | sitting | ben | smile | - | - | settled after emote shake_head | face happy @19.5 s |
| 19.00 | gus | sit | lap | hold_out | sitting | ben | smile | - | - | settled after emote shake_head | face happy @19.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 17.50 | push | 0.00-1.53 | 3.5 % | smootherstep | 0 % | face | he shakes his head, smiling | loaf placed (2.9, 0.1, 4.3) |
| 18.00 | push | 0.00-1.53 | 3.5 % | smootherstep | 33 % | face | he shakes his head, smiling | loaf placed (2.9, 0.1, 4.3) |
| 18.50 | push | 0.00-1.53 | 3.5 % | smootherstep | 65 % | face | he shakes his head, smiling | loaf placed (2.9, 0.1, 4.3) |
| 19.00 | push | 0.00-1.53 | 3.5 % | smootherstep | 98 % | face | he shakes his head, smiling | loaf placed (2.9, 0.1, 4.3) |

**cut to b4s1: same size class (face): jump-cut risk unless the angle changes; n/a (no two characters in both shots); UNMOTIVATED**

## b4s1: 19.03-20.70 s, frames 571-620, face / eye / normal lens

Purpose: Ben strokes his chin: soup. Hm.. Why: Ben strokes his chin: soup. Hm.. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 19.03 | ben | stand | down | down | standing | gus | determined | - | - | settled after emote point | emote think @19.5 s |
| 19.53 | ben | stand | down | down | standing | gus | determined | emote think | - | emote think | walk @20.7 s |
| 20.03 | ben | stand / tilt | down | on_chin | standing | gus | thinking | emote think | - | emote think | walk @20.7 s |
| 20.53 | ben | stand / tilt | down | on_chin | standing | camera | thinking | emote think | - | emote think | walk @20.7 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 19.03 | push | 0.00-1.67 | 5.0 % | smootherstep | 0 % | face | Ben strokes his chin: soup. Hm. | loaf placed (2.9, 0.1, 4.3) |
| 19.53 | push | 0.00-1.67 | 5.0 % | smootherstep | 30 % | face | Ben strokes his chin: soup. Hm. | loaf placed (2.9, 0.1, 4.3) |
| 20.03 | push | 0.00-1.67 | 5.0 % | smootherstep | 60 % | face | Ben strokes his chin: soup. Hm. | loaf placed (2.9, 0.1, 4.3) |
| 20.53 | push | 0.00-1.67 | 5.0 % | smootherstep | 90 % | face | Ben strokes his chin: soup. Hm. | loaf placed (2.9, 0.1, 4.3) |

**cut to b5s0: face -> wide; n/a (no two characters in both shots); motivated by ben walk, lia lookat, new beat (new line)**

## b5s0: 20.70-21.87 s, frames 621-655, wide / eye / normal lens

Purpose: he marches over to the girl with the dog. Why: he marches over to the girl with the dog. Move: follow.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 20.70 | ben | stand / tilt | swing (walk) | swing (walk) | walking 4.2 steps/s | loaf | thinking | - | - | walk to (1.4, 4.4) | emote point @23.6 s |
| 21.20 | ben | stand | swing (walk) | swing (walk) | walking 4.2 steps/s | loaf | thinking | - | - | walk to (1.4, 4.4) | emote point @23.6 s |
| 21.70 | ben | stand | swing (walk) | swing (walk) | walking 4.2 steps/s | loaf | thinking | - | - | walk to (1.4, 4.4) | emote point @23.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 20.70 | follow | 0.00-1.17 | tracks subject | tracks subject | 0 % | wide | he marches over to the girl with the dog | loaf placed (2.9, 0.1, 4.3) |
| 21.20 | follow | 0.00-1.17 | tracks subject | tracks subject | 43 % | wide | he marches over to the girl with the dog | loaf placed (2.9, 0.1, 4.3) |
| 21.70 | follow | 0.00-1.17 | tracks subject | tracks subject | 86 % | wide | he marches over to the girl with the dog | loaf placed (2.9, 0.1, 4.3) |

**cut to b5s1: wide -> medium; n/a (no two characters in both shots); motivated by lia emote wave, cut on ben's walk**

## b5s1: 21.87-23.10 s, frames 656-692, medium / eye / normal lens

Purpose: Lia waves, all innocent. Why: Lia waves, all innocent. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 21.87 | lia | stand / turn_head | down | down | standing | ben | happy | - | - | settled after lookat | emote wave @22.1 s |
| 22.37 | lia | stand / turn_head | down | out | standing | ben | happy | emote wave | - | emote wave | emote tremble @24.2 s |
| 22.87 | lia | stand / turn_head | down | wave_up | standing | ben | happy | emote wave | - | emote wave | emote tremble @24.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 21.87 | push | 0.00-1.23 | 3.5 % | smootherstep | 0 % | medium | Lia waves, all innocent | loaf placed (2.9, 0.1, 4.3) |
| 22.37 | push | 0.00-1.23 | 3.5 % | smootherstep | 41 % | medium | Lia waves, all innocent | loaf placed (2.9, 0.1, 4.3) |
| 22.87 | push | 0.00-1.23 | 3.5 % | smootherstep | 81 % | medium | Lia waves, all innocent | loaf placed (2.9, 0.1, 4.3) |

**cut to b5s2: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); UNMOTIVATED**

## b5s2: 23.10-24.30 s, frames 693-728, medium / eye / normal lens

Purpose: he points: a sandwich wrapper. Why: he points: a sandwich wrapper. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 23.10 | ben | stand | down | down | standing | loaf | thinking | - | - | settled after walk | emote point @23.6 s |
| 23.60 | ben | stand | down | down | standing | loaf | thinking | emote point | - | emote point | body look_up @25.6 s |
| 24.10 | ben | stand / lean_fwd | down | point | standing | loaf | determined | emote point | - | emote point | body look_up @25.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 23.10 | push | 0.00-1.20 | 3.5 % | smootherstep | 0 % | medium | he points: a sandwich wrapper | loaf placed (2.9, 0.1, 4.3) |
| 23.60 | push | 0.00-1.20 | 3.5 % | smootherstep | 42 % | medium | he points: a sandwich wrapper | loaf placed (2.9, 0.1, 4.3) |
| 24.10 | push | 0.00-1.20 | 3.5 % | smootherstep | 83 % | medium | he points: a sandwich wrapper | loaf placed (2.9, 0.1, 4.3) |

**cut to b5s3: medium -> face; n/a (no two characters in both shots); motivated by lia emote tremble, lia face worried**

## b5s3: 24.30-25.57 s, frames 729-766, face / eye / normal lens

Purpose: Lia gulps: it is in her pocket. Why: snap: suspect two looks guilty. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 24.30 | lia | stand / cower | down | down | standing | camera (down) | worried | emote tremble | - | emote tremble, face worried | turn @25.6 s |
| 24.80 | lia | stand / cower | down | down | standing | gus (down) | worried | emote tremble | - | emote tremble, face worried | turn @25.6 s |
| 25.30 | lia | stand / cower | down | down | standing | gus (down) | worried | emote tremble | - | emote tremble | turn @25.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 24.30 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | face | snap: suspect two looks guilty | loaf placed (2.9, 0.1, 4.3) |
| 24.80 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: suspect two looks guilty | loaf placed (2.9, 0.1, 4.3) |
| 25.30 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: suspect two looks guilty | loaf placed (2.9, 0.1, 4.3) |

**cut to b6s0: same size class (face): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by ben body look_up, lia turn, ben face worried, sfx heartbeat, new beat (new line)**

## b6s0: 25.57-26.77 s, frames 767-802, face / eye / normal lens

Purpose: the sun is almost gone: his eyes on the sky. Why: slow push: time is running out. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 25.57 | ben | stand | down | down | standing | loaf | determined | keyed arm/body motion | - | body look_up, face worried | emote tremble @26.6 s |
| 26.07 | ben | stand / look_up | down | down | standing | loaf (up) | worried | - | - | body look_up, face worried | emote tremble @26.6 s |
| 26.57 | ben | stand / look_up | down | down | standing | loaf (up) | worried | keyed arm/body motion | - | settled after face worried | emote tremble @26.6 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 25.57 | push | 0.00-1.20 | 5.0 % | smootherstep | 0 % | face | slow push: time is running out | loaf placed (2.9, 0.1, 4.3) |
| 26.07 | push | 0.00-1.20 | 5.0 % | smootherstep | 42 % | face | slow push: time is running out | loaf placed (2.9, 0.1, 4.3) |
| 26.57 | push | 0.00-1.20 | 5.0 % | smootherstep | 83 % | face | slow push: time is running out | loaf placed (2.9, 0.1, 4.3) |

**cut to b6s1: face -> medium; n/a (no two characters in both shots); motivated by ben emote tremble**

## b6s1: 26.77-28.00 s, frames 803-839, medium / eye / normal lens

Purpose: he trembles. Why: he trembles. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 26.77 | ben | stand / crouch | down | down | standing | loaf | scared | emote tremble | - | emote tremble | turn @29.4 s |
| 27.27 | ben | stand / cower | down | down | standing | loaf (down) | scared | emote tremble | - | emote tremble | turn @29.4 s |
| 27.77 | ben | stand / cower | down | down | standing | loaf (down) | scared | - | - | settled after emote tremble | turn @29.4 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 26.77 | push | 0.00-1.23 | 3.5 % | smootherstep | 0 % | medium | he trembles | loaf placed (2.9, 0.1, 4.3) |
| 27.27 | push | 0.00-1.23 | 3.5 % | smootherstep | 41 % | medium | he trembles | loaf placed (2.9, 0.1, 4.3) |
| 27.77 | push | 0.00-1.23 | 3.5 % | smootherstep | 81 % | medium | he trembles | loaf placed (2.9, 0.1, 4.3) |

**cut to b6s2: medium -> wide; n/a (no two characters in both shots); UNMOTIVATED**

## b6s2: 28.00-29.43 s, frames 840-882, wide / eye / normal lens

Purpose: the park lamps come on over them. Why: the park lamps come on over them. Move: arc (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 28.00 | ben | stand / cower | down | down | standing | camera (down) | scared | keyed arm/body motion | - | settled after emote tremble | turn @29.4 s |
| 28.00 | lia | stand | down | down | standing | ahead | worried | - | - | settled after turn | emote shake_head @34.5 s |
| 28.50 | ben | stand | down | down | standing | camera | scared | - | - | settled after emote tremble | turn @29.4 s |
| 28.50 | lia | stand | down | down | standing | ahead | worried | - | - | settled after turn | emote shake_head @34.5 s |
| 29.00 | ben | stand | down | down | standing | camera | scared | - | - | settled after emote tremble | turn @29.4 s |
| 29.00 | lia | stand | down | down | standing | ahead | worried | - | - | settled after turn | emote shake_head @34.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 28.00 | arc | 0.00-1.43 | 7.0 deg | smootherstep | 0 % | wide | the park lamps come on over them | loaf placed (2.9, 0.1, 4.3) |
| 28.50 | arc | 0.00-1.43 | 7.0 deg | smootherstep | 35 % | wide | the park lamps come on over them | loaf placed (2.9, 0.1, 4.3) |
| 29.00 | arc | 0.00-1.43 | 7.0 deg | smootherstep | 70 % | wide | the park lamps come on over them | loaf placed (2.9, 0.1, 4.3) |

**cut to b7s0: wide -> medium; n/a (no two characters in both shots); motivated by ben turn, ben stance crouch, new beat (new line)**

## b7s0: 29.43-30.77 s, frames 883-922, medium / eye / normal lens

Purpose: he crouches: he sees something in the grass. Why: he crouches: he sees something in the grass. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 29.43 | ben | crouch | down | down | crouching | camera | scared | stance crouch | - | turn, stance crouch | emote shock @32.0 s |
| 29.93 | ben | crouch / crouch | down | down | crouching | camera | scared | - | - | settled after stance crouch | emote shock @32.0 s |
| 30.43 | ben | crouch / crouch | down | down | crouching | camera | scared | - | - | settled after stance crouch | emote shock @32.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 29.43 | push | 0.00-1.33 | 3.5 % | smootherstep | 0 % | medium | he crouches: he sees something in the grass | loaf placed (2.9, 0.1, 4.3) |
| 29.93 | push | 0.00-1.33 | 3.5 % | smootherstep | 37 % | medium | he crouches: he sees something in the grass | loaf placed (2.9, 0.1, 4.3) |
| 30.43 | push | 0.00-1.33 | 3.5 % | smootherstep | 75 % | medium | he crouches: he sees something in the grass | loaf placed (2.9, 0.1, 4.3) |

**cut to b7s1: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by sfx sparkle**

## b7s1: 30.77-32.27 s, frames 923-967, medium / eye / normal lens

Purpose: push-in on the clue: one crust with tiny tooth marks. Why: push in: the clue that cracks the case. Move: push.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 30.77 | ben | crouch / crouch | down | down | crouching | camera | scared | - | - | settled after stance crouch | emote shock @32.0 s |
| 31.27 | ben | crouch / crouch | down | down | crouching | camera | scared | - | - | settled after stance crouch | emote shock @32.0 s |
| 31.77 | ben | crouch / crouch | down | down | crouching | camera | scared | - | - | settled after stance crouch | emote shock @32.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 30.77 | push | 0.00-1.50 | 8.0 % | smootherstep | 0 % | medium | push in: the clue that cracks the case | loaf placed (2.9, 0.1, 4.3) |
| 31.27 | push | 0.00-1.50 | 8.0 % | smootherstep | 33 % | medium | push in: the clue that cracks the case | loaf placed (2.9, 0.1, 4.3) |
| 31.77 | push | 0.00-1.50 | 8.0 % | smootherstep | 67 % | medium | push in: the clue that cracks the case | loaf placed (2.9, 0.1, 4.3) |

**cut to b7s2: medium -> face; n/a (no two characters in both shots); motivated by ben emote shock, sfx pop, sfx hit, flash**

## b7s2: 32.27-33.83 s, frames 968-1014, face / eye / normal lens

Purpose: tooth marks: his eyes go wide. Why: tooth marks: his eyes go wide. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 32.27 | ben | crouch / between (near kneel) | cheer | cheer | crouching | camera | shock | emote shock | - | emote shock | stance stand @33.8 s |
| 32.77 | ben | crouch / between (near kneel) | up | up | crouching | camera | shock | emote shock | - | emote shock | stance stand @33.8 s |
| 33.27 | ben | crouch / crouch | down | down | crouching | camera | shock | keyed arm/body motion | - | settled after emote shock | stance stand @33.8 s |
| 33.77 | ben | crouch / crouch | down | down | crouching | camera | shock | keyed arm/body motion | - | settled after emote shock | stance stand @33.8 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 32.27 | push | 0.00-1.57 | 3.5 % | smootherstep | 0 % | face | tooth marks: his eyes go wide | loaf placed (2.9, 0.1, 4.3) |
| 32.77 | push | 0.00-1.57 | 3.5 % | smootherstep | 32 % | face | tooth marks: his eyes go wide | loaf placed (2.9, 0.1, 4.3) |
| 33.27 | push | 0.00-1.57 | 3.5 % | smootherstep | 64 % | face | tooth marks: his eyes go wide | loaf placed (2.9, 0.1, 4.3) |
| 33.77 | push | 0.00-1.57 | 3.5 % | smootherstep | 96 % | face | tooth marks: his eyes go wide | loaf placed (2.9, 0.1, 4.3) |

**cut to b8s0: face -> medium; n/a (no two characters in both shots); motivated by ben stance stand, new beat (new line)**

## b8s0: 33.83-35.00 s, frames 1015-1049, medium / eye / normal lens

Purpose: he gets up, eyes narrowed. Why: he gets up, eyes narrowed. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 33.83 | ben | stand / crouch | down | down | standing | camera | shock | stance stand | - | stance stand | emote point @36.2 s |
| 34.33 | ben | stand | down | down | standing | camera | shock | - | - | settled after stance stand | emote point @36.2 s |
| 34.83 | ben | stand | down | down | standing | camera | shock | - | - | settled after stance stand | emote point @36.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 33.83 | push | 0.00-1.17 | 3.5 % | smootherstep | 0 % | medium | he gets up, eyes narrowed | loaf placed (2.9, 0.1, 4.3) |
| 34.33 | push | 0.00-1.17 | 3.5 % | smootherstep | 43 % | medium | he gets up, eyes narrowed | loaf placed (2.9, 0.1, 4.3) |
| 34.83 | push | 0.00-1.17 | 3.5 % | smootherstep | 86 % | medium | he gets up, eyes narrowed | loaf placed (2.9, 0.1, 4.3) |

**cut to b8s1: medium -> full; n/a (no two characters in both shots); UNMOTIVATED**

## b8s1: 35.00-36.27 s, frames 1050-1087, full / low / normal lens

Purpose: the dog at her feet, crumbs on his nose. Why: low: the dog sits in plain sight. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 35.00 | lia | stand / turn_head | down | down | standing | ahead | worried | emote shake_head | - | emote shake_head | emote laugh @37.2 s |
| 35.50 | lia | stand | down | down | standing | camera | worried | emote shake_head | - | emote shake_head | emote laugh @37.2 s |
| 36.00 | lia | stand | down | down | standing | camera | worried | - | - | settled after emote shake_head | emote laugh @37.2 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 35.00 | push | 0.00-1.27 | 3.5 % | smootherstep | 0 % | full | low: the dog sits in plain sight | loaf placed (2.9, 0.1, 4.3) |
| 35.50 | push | 0.00-1.27 | 3.5 % | smootherstep | 39 % | full | low: the dog sits in plain sight | loaf placed (2.9, 0.1, 4.3) |
| 36.00 | push | 0.00-1.27 | 3.5 % | smootherstep | 79 % | full | low: the dog sits in plain sight | loaf placed (2.9, 0.1, 4.3) |

**cut to b8s2: full -> face; n/a (no two characters in both shots); motivated by ben emote point, ben face shock, sfx hit, flash**

## b8s2: 36.27-37.50 s, frames 1088-1124, face / eye / normal lens

Purpose: the real thief!. Why: snap: the reveal. Move: snap zoom.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 36.27 | ben | stand / lean_fwd | down | down | standing | camera | shock | emote point | - | emote point, face shock | emote proud @39.0 s |
| 36.77 | ben | stand / lean_fwd | down | point | standing | camera | shock | emote point | - | emote point, face shock | emote proud @39.0 s |
| 37.27 | ben | stand / lean_fwd | down | point | standing | camera | shock | emote point | - | emote point | emote proud @39.0 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 36.27 | snap zoom | 0.00-0.30 | 20 % | outCubic | 0 % | face | snap: the reveal | loaf placed (2.9, 0.1, 4.3) |
| 36.77 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: the reveal | loaf placed (2.9, 0.1, 4.3) |
| 37.27 | snap zoom | 0.00-0.30 | 20 % | outCubic | 100 % | face | snap: the reveal | loaf placed (2.9, 0.1, 4.3) |

**cut to b8s3: face -> medium; n/a (no two characters in both shots); UNMOTIVATED**

## b8s3: 37.50-38.97 s, frames 1125-1168, medium / high / normal lens

Purpose: Gus laughs on the bench. Why: Gus laughs on the bench. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 37.50 | gus | sit / lean_back | lap | hold_out | sitting | camera | laugh | emote laugh | - | emote laugh | hold |
| 38.00 | gus | sit / lean_back | lap | hold_out | sitting | camera | laugh | emote laugh | - | emote laugh | hold |
| 38.50 | gus | sit | lap | hold_out | sitting | camera | laugh | keyed arm/body motion | - | settled after emote laugh | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 37.50 | push | 0.00-1.47 | 3.5 % | smootherstep | 0 % | medium | Gus laughs on the bench | loaf placed (2.9, 0.1, 4.3) |
| 38.00 | push | 0.00-1.47 | 3.5 % | smootherstep | 34 % | medium | Gus laughs on the bench | loaf placed (2.9, 0.1, 4.3) |
| 38.50 | push | 0.00-1.47 | 3.5 % | smootherstep | 68 % | medium | Gus laughs on the bench | loaf placed (2.9, 0.1, 4.3) |

- C12 NO_NEXT: gus's act list ends at 38.18 s, before the shot ends at 38.97 s, and no hold is declared: give gus a next act or write "hold"

**cut to b9s0: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by ben emote proud, ben face happy, lia face happy, new beat (new line)**

## b9s0: 38.97-40.40 s, frames 1169-1211, medium / eye / normal lens

Purpose: case closed. Why: case closed. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 38.97 | ben | stand | down | down | standing | camera | shock | emote proud | - | emote proud, face happy | emote nod @41.5 s |
| 39.47 | ben | stand / proud | down | hand_on_chest | standing | camera | happy | emote proud | - | emote proud, face happy | emote nod @41.5 s |
| 39.97 | ben | stand / proud | down | hand_on_chest | standing | camera | happy | keyed arm/body motion | - | settled after face happy | emote nod @41.5 s |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 38.97 | push | 0.00-1.43 | 3.5 % | smootherstep | 0 % | medium | case closed | loaf placed (2.9, 0.1, 4.3) |
| 39.47 | push | 0.00-1.43 | 3.5 % | smootherstep | 35 % | medium | case closed | loaf placed (2.9, 0.1, 4.3) |
| 39.97 | push | 0.00-1.43 | 3.5 % | smootherstep | 70 % | medium | case closed | loaf placed (2.9, 0.1, 4.3) |

**cut to b9s1: same size class (medium): jump-cut risk unless the angle changes; n/a (no two characters in both shots); motivated by lia emote laugh**

## b9s1: 40.40-41.90 s, frames 1212-1256, medium / eye / normal lens

Purpose: Lia laughs. Why: Lia laughs. Move: push (auto, not directed).

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 40.40 | lia | stand / lean_back | down | down | standing | camera | laugh | emote laugh | - | emote laugh | hold |
| 40.90 | lia | stand / lean_back | down | down | standing | camera | laugh | emote laugh | - | emote laugh | hold |
| 41.40 | lia | stand / lean_back | down | down | standing | camera | laugh | keyed arm/body motion | - | settled after emote laugh | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 40.40 | push | 0.00-1.50 | 3.5 % | smootherstep | 0 % | medium | Lia laughs | loaf placed (2.9, 0.1, 4.3) |
| 40.90 | push | 0.00-1.50 | 3.5 % | smootherstep | 33 % | medium | Lia laughs | loaf placed (2.9, 0.1, 4.3) |
| 41.40 | push | 0.00-1.50 | 3.5 % | smootherstep | 67 % | medium | Lia laughs | loaf placed (2.9, 0.1, 4.3) |

- C12 NO_NEXT: lia's act list ends at 41.27 s, before the shot ends at 41.90 s, and no hold is declared: give lia a next act or write "hold"

**cut to b9s2: medium -> wide; n/a (no two characters in both shots); UNMOTIVATED**

## b9s2: 41.90-43.63 s, frames 1257-1308, wide / eye / normal lens

Purpose: closing two-shot: the detective, the girl and the guilty dog under the lamps. Why: closing two-shot: the detective, the girl and the guilty dog under the lamps. Move: arc (auto, not directed); hold: true.

| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 41.90 | ben | stand | down | down | standing | camera | happy | emote nod | - | emote nod | hold |
| 41.90 | lia | stand | down | down | standing | ahead | laugh | - | - | settled after emote laugh | hold |
| 42.40 | ben | stand | down | down | standing | camera | happy | - | - | settled after emote nod | hold |
| 42.40 | lia | stand | down | down | standing | ahead | laugh | - | - | settled after emote laugh | hold |
| 42.90 | ben | stand | down | down | standing | camera | happy | - | - | settled after emote nod | hold |
| 42.90 | lia | stand | down | down | standing | ahead | laugh | - | - | settled after emote laugh | hold |
| 43.40 | ben | stand | down | down | standing | camera | happy | - | - | settled after emote nod | hold |
| 43.40 | lia | stand | down | down | standing | ahead | laugh | - | - | settled after emote laugh | hold |

| t | move | window (s into shot) | amount | ease | progress | framing | why | props |
|---|---|---|---|---|---|---|---|---|
| 41.90 | arc | 0.00-1.73 | 7.0 deg | smootherstep | 0 % | wide | closing two-shot: the detective, the girl and the guilty dog under the lamps | loaf placed (2.9, 0.1, 4.3) |
| 42.40 | arc | 0.00-1.73 | 7.0 deg | smootherstep | 29 % | wide | closing two-shot: the detective, the girl and the guilty dog under the lamps | loaf placed (2.9, 0.1, 4.3) |
| 42.90 | arc | 0.00-1.73 | 7.0 deg | smootherstep | 58 % | wide | closing two-shot: the detective, the girl and the guilty dog under the lamps | loaf placed (2.9, 0.1, 4.3) |
| 43.40 | arc | 0.00-1.73 | 7.0 deg | smootherstep | 87 % | wide | closing two-shot: the detective, the girl and the guilty dog under the lamps | loaf placed (2.9, 0.1, 4.3) |

**end of film**
