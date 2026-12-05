# Storyboard / edit plan: Director tests

C1 FAIL  {"tries":10,"loop_words":["walked","park"],"peaks":0,"shots":24,"cuts_per_10s":3.9,"mean_shot":2.55,"devices":{"cut":21,"push":3},"fx":0,"snap_punch":0,"plain_run":10,"solo_share":0.75,"unflagged_crowd":0,"moving_share":0.88}

| shot | t | dur | who | size | move | device | fx | energy | words | why |
|---|---|---|---|---|---|---|---|---|---|---|
| b0s0 | 0.0 | 3.5 | me | wide | push | cut |  | 50.9 | They walked through the park past the pond and the benches | he walks the park path: pond, trees and benches around him |
| b0s1 | 3.5 | 6.0 | juno | wide | push | cut |  | 52.1 |  | she follows along the path |
| b1s0 | 9.5 | 1.2 | home_a | landmark | push | push |  | - | He walked up to the front door | establish the house and its front door before me arrives |
| b1s1 | 10.7 | 3.0 | me+home_a_door | wide | push | push |  | 28.3 | and knocked three times | me walks up to the door: seen over his shoulder, so the viewer sees where he is going |
| b1s2 | 13.7 | 0.9 | me+home_a_door | full | push | cut |  | 3.4 |  | me stops at the door, raises his fist and knocks (over the shoulder) |
| b1s3 | 14.6 | 2.1 | home_a_door | landmark | - | cut |  | - |  | insert: the fist hits the door, it shudders |
| b1s4 | 16.7 | 0.2 | me | face | push | cut |  | 0.0 |  | me waits, listening |
| b2s0 | 16.8 | 1.3 | home_a_door | landmark | push | cut |  | - | The light came on and the door | the light comes on and the door swings open |
| b2s1 | 18.2 | 3.1 | me+home_a_door | full | push | cut |  | 0.0 | swung open | he steps back, smiling |
| b3s0 | 21.3 | 2.0 | juno | full | push | cut |  | 6.5 | She waved at him and he waved | she waves |
| b3s1 | 23.3 | 1.8 | me | full | push | cut |  | 4.9 | back | he waves back |
| b4s0 | 25.0 | 2.6 | me | wide | push | cut |  | 86.6 | Then they ran down the street | me and juno run (leg 1): the viewer sees the ground they cover and where they are heading |
| b4s1 | 27.6 | 1.9 | me+juno | wide | push | cut |  | 70.4 |  | me and juno run (leg 2): the viewer sees the ground they cover and where they are heading |
| b4s2 | 29.5 | 1.7 | bakery | landmark | push | push |  | - |  | the destination comes into view |
| b5s0 | 31.3 | 3.0 | me | wide | push | cut |  | 106.8 | They ducked behind the crates in the alley | me runs for the cover: the viewer sees where he is heading |
| b5s1 | 34.2 | 5.5 | me | wide | push | cut |  | 117.2 |  | me turns into the alley, seen from behind |
| b5s2 | 39.7 | 0.4 | me+juno | wide | push | cut |  | 0.0 |  | me and juno drop behind the cover: only heads show |
| b6s0 | 40.1 | 1.5 | me | full | push | cut |  | 7.8 | He picked up the lantern | me reaches for the lantern and picks it up |
| b6s1 | 41.6 | 3.7 | me | face | push | cut |  | 21.2 |  | me looks at it |
| b7s0 | 45.3 | 0.4 | me | full | push | cut |  | 3.7 | Suddenly he heard | wide first, then the reaction |
| b7s1 | 45.7 | 3.8 | me | face | push | cut |  | 1.7 | a sound behind him | me hears something |
| b8s0 | 49.5 | 1.5 | me | full | push | cut |  | 1.8 | He looked around searching | me searches |
| b8s1 | 51.0 | 5.3 | me | face | push | cut |  | 6014.1 | every corner | me scans |
| b9s0 | 56.3 | 4.9 | me | wide | push | cut |  | 41.0 | They left the park and walked slowly into the quiet little town | they leave the park and walk into the town |

## C1 findings
- ERROR  story_job: no beat has job "hook" (required: hook, rule, want, crisis, turn, payoff, button)
- ERROR  story_job: no beat has job "rule" (required: hook, rule, want, crisis, turn, payoff, button)
- ERROR  story_job: no beat has job "want" (required: hook, rule, want, crisis, turn, payoff, button)
- ERROR  story_job: no beat has job "crisis" (required: hook, rule, want, crisis, turn, payoff, button)
- ERROR  story_job: no beat has job "turn" (required: hook, rule, want, crisis, turn, payoff, button)
- ERROR  story_job: no beat has job "payoff" (required: hook, rule, want, crisis, turn, payoff, button)
- ERROR  story_job: no beat has job "button" (required: hook, rule, want, crisis, turn, payoff, button)
- ERROR  story_peaks: 0 beats flagged peak (min 2): mark the emotional high points so the edit can punch them
- ERROR  hook_event: nothing happens in the first 1.5 s (no sound effect, snap or effect): open on an event
- ERROR  cut_rate: 3.9 cuts per 10 s (min 7; the references run 5.6-10.1): cut more, or shorten the long shots
- ERROR  mean_shot: mean shot 2.55 s (max 1.5)
- ERROR b0s0 long_shot: 3.5 s (max 2.6; flag hold:true with a purpose for an emotional hold)
- ERROR b0s1 long_shot: 6.0 s (max 2.6; flag hold:true with a purpose for an emotional hold)
- ERROR b1s1 long_shot: 3.0 s (max 2.6; flag hold:true with a purpose for an emotional hold)
- ERROR b5s0 long_shot: 3.0 s (max 2.6; flag hold:true with a purpose for an emotional hold)
- ERROR b5s1 long_shot: 5.5 s (max 2.6; flag hold:true with a purpose for an emotional hold)
- ERROR b6s1 long_shot: 3.7 s (max 2.6; flag hold:true with a purpose for an emotional hold)
- ERROR b8s1 long_shot: 5.3 s (max 2.6; flag hold:true with a purpose for an emotional hold)
- ERROR b9s0 long_shot: 4.9 s (max 2.6; flag hold:true with a purpose for an emotional hold)
- ERROR  no_punch: 0 snap/punch-in shots in 61 s (min 5): emphasis needs a closer cut or a snap zoom
- ERROR  no_fx: 0 flash/shake/speed-line effects (min 3): put them on the peaks
- warn  plain_cuts: 10 plain cuts in a row (max 3): vary the size, add a push, punch-in or effect
