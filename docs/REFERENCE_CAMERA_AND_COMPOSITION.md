# Reference camera and composition

Observed in the 60 inspected frames:
- 9:16 portrait; subtitles bottom-centre with the current word highlighted (orange/yellow); captions occupy the lower ~12% so subjects sit in the upper 85%.
- Shot mix: extreme close (eye/face fills frame), close (face+shoulders, shallow DOF), medium over-shoulder with big foreground arm/head, low-angle hero (camera at knee height looking up), high top-down wide (court), tilted/dutch aerial, establishing wide with layered buildings, cutaway to props (duck figurine, sign board, book shelves).
- Foreground framing devices: a shoulder/arm taking 1/3 of frame, railings, bunting, pillars, hair.
- Subject is rarely dead-centre: rule-of-thirds with look-room, or deliberately central with strong symmetry in arena gates.
- Cut cadence: 1-3 s per shot; every 2-3 shots change size or angle; moving cameras (push-in, tracking behind runner, whip).
- DOF: close-ups have heavy background blur; wides are sharp.

Implemented as rules in `renderers/blender/rbx_cam.py` + `scenes/director.py` (shot grammar: establishing wide high -> medium OTS -> close reaction -> low-angle hero -> cutaway prop; no two consecutive shots with same size AND side; foreground element required for OTS/medium; head never cropped; captions safe area 12%).
