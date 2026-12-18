# Pre-render critique

Duration 49.0 s, 32 shots, 1470 frames.

## C3 storyboard (geometry): FAIL
- b5s2 solver: 30mm yaw25: camera 3001.6,1.2,5.5 outside every camera lane // 30mm yaw-25: camera 2996.7,1.2,6.7 outside every camera lane // 30mm yaw40: tess face is 70 deg off the camera (limit 60)

## C2 logic (facts measured and shown): FAIL

## Solver notes
- b0s2: push amount reduced to 3.0 % to stay at or under 6 %/s
- b2s0: arc dropped: the orbit would leave the camera lanes or hit a wall, so the shot holds
- b2s1: arc dropped: the orbit would leave the camera lanes or hit a wall, so the shot holds
- b4s0: follow: window 2, inflate 1.48, max pitch 1.3 deg/s
- b4s1: follow: window 2, inflate 1.16, max pitch 0.4 deg/s
- b9s1: push amount reduced to 3.4 % to stay at or under 6 %/s