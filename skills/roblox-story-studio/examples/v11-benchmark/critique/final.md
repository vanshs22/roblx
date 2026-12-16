# Final checks (C5 audio, C6 video)

FAIL
- duration 40.3 s
- loudness -15.7 LUFS, range 2.2 LU, true peak -0.5 dBFS
- motion: bench.mp4 | 30.0 | 40.3 | 33 | 2.9 | 3.79 | 0.45 | 0.93 | 0.15 | 1.81 | 3.82 | 0.31 | 0.886 | 2 | 34 | MOTION GATE PASS
- silent gaps: 0, black frames: 0, frozen picture: 0
- FAIL true peak -0.5 dBFS (want <= -1)
- FAIL duration 40.3 s outside 60..180 (action_burst)

The agent cannot hear audio: these are measurements, not listening.
