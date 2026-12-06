# Pre-render critique

Duration 107.5 s, 56 shots, 3226 frames.

## C3 storyboard (geometry): PASS
- warn b0s0 read_time: 1.1 s is short for 2 new element(s) (reading takes about 2.2 s)
- warn b7s0 read_time: 0.4 s is short for 3 new element(s) (reading takes about 1.5 s)
- warn b7s1 read_time: 0.8 s is short for 2 new element(s) (reading takes about 1.2 s)
- warn b7s2 read_time: 0.6 s is short for 2 new element(s) (reading takes about 1.2 s)
- warn b7s4 read_time: 0.5 s is short for 1 new element(s) (reading takes about 0.8 s)
- warn b8s1 read_time: 0.4 s is short for 1 new element(s) (reading takes about 0.8 s)
- warn b8s5 read_time: 0.5 s is short for 2 new element(s) (reading takes about 1.2 s)
- warn b14s0 read_time: 0.6 s is short for 3 new element(s) (reading takes about 1.5 s)

## C2 logic (facts measured and shown): PASS
- F1 OK   Juno is seven and smaller than her big brother (1.15 m vs 1.45 m)
    measured: me is taller than juno by at least 30 cm
    shown: me + juno whole in frame for 53 frames in b1s0
- F2 OK   The tall man is 2.3 m, taller than anyone in town
    measured: lamplighter measured within 0.0 % of 2.3 m on 304 frames
    shown: lamplighter whole in frame for 54 frames in b11s0
- F3 OK   The lamps go out left to right (0, 1, 2, then 4) and by the turn only lamp 3, above the kids, is lit
    measured: at 76.5 s lamps 0,1,2,4 are dark, 3 lit; they go out in order 0 > 1 > 2 > 4
- F4 OK   At the end the lamp above their door goes out (the rule reaches them)
    measured: at 102.0 s lamps 0,1,2,3,4 are dark,  lit

## Solver notes
- b6s1: arc dropped: the orbit would leave the camera lanes or hit a wall, so the shot holds
- b7s0: push amount reduced to 2.4 % to stay at or under 6 %/s; push amount reduced to 2.4 % to stay at or under 6 %/s
- b7s2: push amount reduced to 3.2 % to stay at or under 6 %/s
- b7s4: push amount reduced to 2.6 % to stay at or under 6 %/s
- b7s6: arc dropped: the orbit would leave the camera lanes or hit a wall, so the shot holds
- b8s0: arc dropped: the orbit would leave the camera lanes or hit a wall, so the shot holds
- b8s4: arc dropped: the orbit would leave the camera lanes or hit a wall, so the shot holds
- b8s5: arc dropped: the orbit would leave the camera lanes or hit a wall, so the shot holds
- b8s6: arc dropped: the orbit would leave the camera lanes or hit a wall, so the shot holds
- b9s0: arc dropped: the orbit would leave the camera lanes or hit a wall, so the shot holds
- b10s1: arc dropped: the orbit would leave the camera lanes or hit a wall, so the shot holds
- b14s0: arc dropped: the orbit would leave the camera lanes or hit a wall, so the shot holds
- b15s2: arc dropped: the orbit would leave the camera lanes or hit a wall, so the shot holds