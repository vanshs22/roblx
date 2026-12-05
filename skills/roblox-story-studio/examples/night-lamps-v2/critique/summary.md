# Pre-render critique

Duration 74.3 s, 48 shots, 2230 frames.

## C3 storyboard (geometry): PASS
- warn b0s0 read_time: 1.1 s is short for 2 new element(s) (reading takes about 2.2 s)
- warn b1s0 read_time: 1.8 s is short for 2 new element(s) (reading takes about 2.2 s)

## C2 logic (facts measured and shown): PASS
- F1 OK   Juno is seven and smaller than her big brother (1.15 m vs 1.45 m)
    measured: me is taller than juno by at least 30 cm
    shown: me + juno whole in frame for 57 frames in b4s1
- F2 OK   The tall man is 2.3 m, taller than anyone in town
    measured: lamplighter measured within 0.0 % of 2.3 m on 232 frames
    shown: lamplighter whole in frame for 55 frames in b11s0
- F3 OK   The lamps go out left to right (0, 1, 2, then 4) and by the turn only lamp 3, above the kids, is lit
    measured: at 53.9 s lamps 0,1,2,4 are dark, 3 lit; they go out in order 0 > 1 > 2 > 4
- F4 OK   At the end the lamp above their door goes out (the rule reaches them)
    measured: at 68.8 s lamps 0,1,2,3,4 are dark,  lit