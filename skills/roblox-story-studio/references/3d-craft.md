# 3D craft: what makes a frame look 3D, not flat

Source: `3d-animator` skill (code-only three.js films; reviewed 2026-12-08). Same pipeline as ours: every frame is a pure function of time, headless Chrome, ffmpeg. We take the rules, not its desk-scene kit. Rules here are guides, not hard gates, unless a critic is named.

## Why generic 3D looks flat (three causes)
1. Everything lit evenly. 2. The camera floats. 3. Nothing has weight. Fix each one below.

## Light (read with `shot-and-look.md`)
- One key light with a reason (sun through a window, a lamp). Cool low fill. Practicals you can see. Dark corners are good; flat is the enemy.
- Light shapes (blind slats, window frame, tree shadow) painted on a wall or floor do most of the "cinematic" work. A blank window reads as a set: put sky or street outside it.
- Fill too strong = grey and flat. Lower fill, let corners fall off.
- Pure white and pure black look CG. Use off-white and deep colour.
- Roughness matters more than colour: matte plastic 0.6-0.7, painted wall 0.9, glaze 0.3-0.4, wood 0.5-0.6.
- Glow (lamp, screen) = emissive above 1 plus a real light beside it, else it lights nothing.
- Lamp switch-on: 3-4 frame flicker, short dip, ease up over about 0.15 s; bulb and light share one function.
- Dust in the beam, 12-40 mm/s drift. Slower looks frozen.

## Objects
- Real scale, in metres. Wrong scale is the fastest way to look fake (C9 SCALE checks declared props).
- Bevel edges (RoundedBox). Sharp edges look CG. Add small variation. Looks like a toy = too clean.
- Seat every prop: soft dark contact patch under anything on a surface, or it floats (C9 SEAT, C10 CONTACT).
- Spend detail where the camera looks. Check the final camera positions first.

## Camera (read with `director-method.md`)
- One lens per film. Never zoom to fake a move; move the camera. 35-40 deg feels like a product shot, 50-55 like a person in the room.
- One move = one curve, one eased progress value. Curve shape from control points, timing from the ease. Curved path reads as an operator; right-then-forward reads as a robot.
- Hold 0.3-0.5 s at the start and end of a move. Cut on motion, not on stillness.
- Comfort: print camera speed per frame; a spike is a jerk. Smooth with control points, not extra keys.
- Depth of field: focus on the subject; small aperture (4-10 mm at desk scale) looks real, big looks like a miniature. Rack focus = animate the focus point with the move's progress.
- Shutter 180 deg normally, wider on fast whips.

## Motion with weight (read with `emotion-and-gesture.md`)
- Four beats: anticipation (3-6 frames, small move the other way), action (eased), overshoot (2-4 frames), settle (damped spring).
- Squash keeps volume (x*y*z about 1). Heavy starts and stops slow; light snaps.
- A landing shakes what it lands on a little. Rotation follows travel.
- Secondary motion small, slow, different phase per item (hash of id). Felt, not noticed.
- Stagger groups 2-4 frames. Leave a 6-10 frame breath after a big moment.
- Every hit has a sound on that frame; picture lands on the word or 1-2 frames early.

## Render quality (engine pass: sub-frames)
Draw each frame n times with small changes, average in float, grade once:
shutter time spread = motion blur; eye on a small lens disc = depth of field; light jitter = soft shadows; sub-pixel jitter = anti-aliasing. Preview n=4, stills n=16, final n=48. Needs deterministic jitter (halton), not Math.random. Everything that moves must be posed at the sub-frame time, or it will not blur. Software GL (swangle) is slow: keep previews at low n.

## Process rules worth keeping
- Show stills, then preview, then final. Estimate render time from 30 frames before the long run.
- Seek test: one frame rendered alone must match the same frame in the video (PSNR above 40 dB). If not, something is not a function of the frame number.
- Read the log for `Shader Error`; a broken shader renders without its effect.
- One kind of change per pass (light pass does not touch camera or props).
- Rebuild only what the user named; keep a backup before editing.
- Cloning a set mid-pose copies the pose: store rest scale and reset it.
- A prop sitting in a lamp beam can glow in any colour: lower that light's effect on that material, not the model colour.
