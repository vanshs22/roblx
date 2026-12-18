# Storyboard / edit plan: The Sandwich Case

C1 PASS  {"tries":3,"loop_words":[],"payoff_at":0.77,"peaks":2,"shots":31,"cuts_per_10s":7.1,"mean_shot":1.41,"devices":{"snap":4,"cut":23,"push":3,"recut":1},"fx":4,"snap_punch":4,"plain_run":10,"solo_share":0.87,"unflagged_crowd":0,"moving_share":1}

| shot | t | dur | who | size | move | device | fx | energy | words | why |
|---|---|---|---|---|---|---|---|---|---|---|
| b0s0 | 0.0 | 1.3 | ben | face | snap | snap | shake | 18.2 | Somebody ate my sandwich | frame 1: a kid in a big yellow raincoat gasps at an empty picnic table |
| b0s1 | 1.3 | 1.4 | ben | medium | push | cut |  | 2.8 | And the sun was going | only crumbs where the sandwich was; he points at the low sun |
| b0s2 | 2.7 | 1.5 | ben+gus | wide | arc | cut |  | 2.4 | down | new place: the park at sunset, a grandpa on the bench, the sun low |
| b1s0 | 4.3 | 1.2 | ben | full | push | cut |  | 4.2 | I am Ben park detective | Ben, park detective, chest out in his raincoat |
| b1s1 | 5.5 | 1.3 | ben | face | push | cut |  | 1.6 | I solve | he nods: detective |
| b1s2 | 6.8 | 1.3 | ben | medium | push | cut |  | 3.1 | every case before the lamps | he points at the park lamp: the deadline |
| b1s3 | 8.1 | 1.4 | lamp1 | landmark | arc | cut |  | - | come on | the park lamp, still dark |
| b2s0 | 9.5 | 1.7 | ben | wide | follow | cut |  | 21.8 | Clue one: crumbs leading right | he walks the crumb trail, nose down |
| b2s1 | 11.2 | 1.8 | ben | full | push | cut |  | 6.3 | to the bench | the crumbs lead to the bench |
| b3s0 | 13.1 | 1.3 | ben | medium | push | cut |  | 1.0 | Suspect one: Grandpa Gus | Ben turns on his first suspect |
| b3s1 | 14.4 | 1.5 | gus | medium | push | cut |  | 0.8 | Grandpa Gus sitting there | Grandpa Gus on the bench, the low sun behind him |
| b3s2 | 15.9 | 1.6 | gus | face | snap | snap |  | 1.6 | with his tea | he holds up his tea |
| b4s0 | 17.5 | 1.5 | gus | face | push | cut |  | 2.9 | He shook his head He only | he shakes his head, smiling |
| b4s1 | 19.0 | 1.7 | ben | face | push | push |  | 5.4 | eats soup | Ben strokes his chin: soup. Hm. |
| b5s0 | 20.7 | 1.2 | ben | wide | follow | recut |  | 18.8 | Suspect two: | he marches over to the girl with the dog |
| b5s1 | 21.9 | 1.2 | lia | medium | push | cut |  | 4.3 | Lia with a sandwich | Lia waves, all innocent |
| b5s2 | 23.1 | 1.2 | ben | medium | push | cut |  | 2.6 | wrapper in her pocket | he points: a sandwich wrapper |
| b5s3 | 24.3 | 1.3 | lia | face | snap | snap | vignette | 1.0 |  | Lia gulps: it is in her pocket |
| b6s0 | 25.6 | 1.2 | ben | face | push | push |  | 2.9 | The sun was almost gone | the sun is almost gone: his eyes on the sky |
| b6s1 | 26.8 | 1.2 | ben | medium | push | cut |  | 1.2 | The lamps came on | he trembles |
| b6s2 | 28.0 | 1.4 | ben+lia | wide | arc | cut |  | 2.2 |  | the park lamps come on over them |
| b7s0 | 29.4 | 1.3 | ben | medium | push | cut |  | 2.2 | Then I saw it One crust | he crouches: he sees something in the grass |
| b7s1 | 30.8 | 1.5 | ben | medium | push | push | flash | 5.5 | with tiny tooth marks | push-in on the clue: one crust with tiny tooth marks |
| b7s2 | 32.3 | 1.6 | ben | face | push | cut |  | 10.3 |  | tooth marks: his eyes go wide |
| b8s0 | 33.8 | 1.2 | ben | medium | push | cut |  | 2.1 | And there licking his nose | he gets up, eyes narrowed |
| b8s1 | 35.0 | 1.3 | lia | full | push | cut | flash | 0.5 | was the real thief | the dog at her feet, crumbs on his nose |
| b8s2 | 36.3 | 1.2 | ben | face | snap | snap |  | 2.2 | Her dog | the real thief! |
| b8s3 | 37.5 | 1.5 | gus | medium | push | cut |  | 1.1 |  | Gus laughs on the bench |
| b9s0 | 39.0 | 1.4 | ben | medium | push | cut |  | 5.1 | Case closed Next time | case closed |
| b9s1 | 40.4 | 1.5 | lia | medium | push | cut |  | 1.2 | I am bringing two sandwiches | Lia laughs |
| b9s2 | 41.9 | 1.7 | ben+lia | wide | arc | cut |  | 0.5 |  | closing two-shot: the detective, the girl and the guilty dog under the lamps |

## C1 findings
- warn  no_loop: the last line shares no content word with the hook: a callback or a loop makes people replay and comment
- warn b4s1 size_run: three face shots in a row ending at b4s1: vary the size (wide, medium, close) so the cut means something
- warn b9s1 size_run: three medium shots in a row ending at b9s1: vary the size (wide, medium, close) so the cut means something
- warn  plain_cuts: 10 plain cuts in a row (max 3): vary the size, add a push, punch-in or effect
