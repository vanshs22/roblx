# Pre-render critique

Duration 68.4 s, 60 shots, 2052 frames.

## C3 storyboard (geometry): PASS
- warn b0s0 read_time: 1.0 s is short for 1 new element(s) (reading takes about 1.9 s)
- warn b4s0 read_time: 0.7 s is short for 2 new element(s) (reading takes about 2.2 s)
- warn b6s0 read_time: 1.0 s is short for 2 new element(s) (reading takes about 2.2 s)
- warn b11s0 read_time: 1.6 s is short for 7 new element(s) (reading takes about 2.9 s)
- warn b13s0 read_time: 1.4 s is short for 2 new element(s) (reading takes about 2.2 s)
- warn b17s0 read_time: 1.5 s is short for 2 new element(s) (reading takes about 2.2 s)

## C2 logic (facts measured and shown): PASS
- F1 OK   The baker is nine feet tall (2.74 m)
    measured: baker measured within 0.9 % of 2.743 m on 100 frames
    shown: baker + e2 whole in frame for 47 frames in b2s0
- F2 OK   The narrator is the shortest kid in town (1.10 m, shorter than everyone) until he speaks his true compliment
    measured: me is shorter than all (closest: juno, 12 cm)
    shown: me + k2 whole in frame for 20 frames in b4s0
- F3 OK   Juno is taller than her older brother (1.22 m vs 1.10 m)
    measured: juno is taller than me by at least 12 cm
    shown: me + juno whole in frame for 43 frames in b5s1
- F4 OK   The wind blows through the plaza and carries the crown off the mayor's head
    measured: wind on 53 frames; at least 10 particles on screen in 100 % of sampled frames
    shown: mayor whole in frame for 32 frames in b6s1
- F5 OK   The statue is forty feet tall (12.19 m)
    measured: statue figure measured 12.19 m (stated 12.19 m)
    shown: statue whole in frame for 29 frames in b7s0
- F6 OK   The crown flies from the mayor's head on the wind and lands on the statue's head
    measured: crown leaves mayor's head (0.03 m), lands on the statue (0.00 m), wind on during 100 % of the 2.5 s flight, direction cos 1.00
- F7 OK   Nobody (mayor, baker, townsfolk) comes close to the crown, even jumping and reaching
    measured: highest reach in the span: baker at 2.98 m; the crown is at 14.39 m
    shown: mayor + statue whole in frame for 30 frames in b9s1
- F8 OK   A true compliment held back 600 days adds 600 inches: 1.10 m + 15.24 m = 16.34 m
    measured: me: 1.10 m + 600 x 0.0254 m = 16.37 m; measured 16.37 m
    shown: me whole in frame for 55 frames in b15s1
- F9 OK   He grabs the crown off the statue's head with his hand
    measured: me's handR is 0.00 m from the crown at t=55.24 s (height 16.3 m)
    shown: me + statue whole in frame for 39 frames in b15s2
- F10 OK   He is fifty-four feet tall (16.37 m) and taller than the forty-foot statue
    measured: me measured within 0.2 % of 16.365 m on 85 frames
    shown: me + statue whole in frame for 45 frames in b17s0

## Solver notes
- b8s0: push amount reduced to 4.6 % to stay at or under 6 %/s
- b15s0: push amount reduced to 3.4 % to stay at or under 6 %/s
- b15s1: follow: window 6, inflate 1.48, max pitch 17.6 deg/s