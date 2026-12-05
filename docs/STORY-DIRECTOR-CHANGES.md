# Story Director upgrade: audit, changes, limits

Regression story: `skills/roblox-story-studio/examples/night-lamps` (before) and `night-lamps-v2` (after). The "hide behind the bakery" beat is the test.

## 1. Audit (what was wrong, with root causes)
| Symptom in the old video | Root cause in the code |
|---|---|
| Kids "hid behind the bakery" but stood in the open street | There was no `hide` concept. Beat 8 was a 1.3 s `cower` emote on two standing kids. The bakery was not even in frame. |
| A crouch would not have lasted anyway | Every emote ended with `bodyPose('stand')`; a walk overwrote hips and pelvis. Any gesture silently reset posture. There was no state, only keyframes. |
| Narration said things nothing showed | Nothing compared the line with the actions. C1 to C4 checked shot lengths and geometry, never "does this verb happen". |
| Door knock happened in mid-air | Characters were placed 5 m from the door; no critic knows where doors are. |
| Props floated | A prop attached to a hidden (solo-shot) character kept rendering. |
| Clipped sentences in captions | Voice timing carries no punctuation, so the caption chunker never saw clause ends (fixed earlier). |
| Fixed look of every scene | One street set for everything; no per-story pieces. |

References (VTJLSVSIfkQ 118 s, G3Xsw7HOrxc 125 s, frame sheets reviewed): every noun and verb has its own object or pose (zipline,
fishing rod, a man lying in the grass, a fainting woman), the camera sits low or high to show it, and characters change pose in almost
every shot. Our video reused two standing kids and one street.

## 2. What was built (implemented and tested)
- `engine/src/compile.js`: persistent **posture state** (`stance`, `bp()` merge), `hide`, `peek`, `run`, posture-aware emotes, IR passthrough
  (`ir`, `expect`), refusal of walk or jump while not standing.
- `engine/src/anim.js` + `anim/poses.json`: `crouch`, `deep_crouch`, `kneel`, `look_back`, `listen`, `flinch`, `peek_L/R`; run stride.
- `engine/src/timeline.js`: run lean and arm pump; fear tremble/scan while hiding.
- `engine/critics/c0_state.mjs` (new, runs first in `build_story.mjs`): posture persistence, measured concealment from the threat's eye,
  teleports, walking through colliders, narration verbs shown, declared end states.
- Camera solver / C3 / C4: a `cover` shot flag (a planned hide may be mostly covered); props follow their carrier's visibility.
- World: `awning` option on shops, crate `id/color/glow`, `sets/street_night.json`.
- `engine/tests/p9_state.test.mjs`: the v2 plan passes C0; a plan without a hide action fails; walking while crouched is refused;
  a laugh while crouched keeps the crouch; a forged stand-up is detected.
- Docs: `references/story-director.md`, producer playbook, this file.

## 3. Results on the regression story (numbers, not claims)
- C0 on the old plan: `narration_unshown` for "hid" (beat 8) and "ran" (beats 6, 9). On the new plan: PASS.
- Measured over 20 s (38 s to 58.4 s): both children crouched on 100 % of frames; 60 % (boy) and 64 % (girl) of the body hidden from the threat's eye.
- All gates pass on the final render: C0 to C4, loudness -14.8 LUFS, true peak -1.1 dBFS, no frozen or silent stretch, motion gate PASS.
- `taller-v3` still passes C0 to C3 with the new compiler.
- Independent critics (two fresh reviewers on frames, one on the first v2 render, one on the second): crouch persistence PASS, correct cover PASS,
  environment PASS, sync PASS. They also found the problems listed in section 4.

## 4. Honest limits (what is NOT solved)
1. **The crouch is not a real crouch.** Legs are single rigid blocks, so a squat is a forward-pitched lean with the hips lowered. Behind low
   cover only heads and shoulders show. A knee-bent crouch needs a rig with a knee joint (not available in the vendored avatar).
2. **Only about 0.5 s of body motion during the 21 s hide.** The tremble is a small head scan; the two peeks are single gestures. The
   references change pose or object every shot. Needed: more beats of action (drag by the hand, counting on fingers, looking up), which
   means more engine clips (grab, hand-hold, look up while crouched).
3. **The run is short** (0.75 s to 1 s) because the door and the crates are 2 to 3 m apart. A longer run needs a longer street layout.
4. **The drag is not shown**; the girl is already behind the crates at the cut.
5. **The stand-up reads as a tilt/slide** for about 1 s at the end of the hide.
6. Not implemented: sprint flight phase, sit/lie/fall clips, door opening, pick-up and hand-over, hug, handshake, background crowds.
7. Visual QA is geometric and statistical (object-ID pass, body points through colliders, pose ratios). It cannot see a wrong prop or a
   wrong face; independent frame review is still part of the loop. Audio was never heard, only measured.
8. The video is 74 s; the references are 118 to 125 s. Length follows the story; this story has 15 beats.

## 5. Performance
C0 adds about 15 s to a build (it samples every frame of each character). Rendering is unchanged: about 5 to 6 minutes per 500 frames
at 720x1280 with 7 workers; run slices one at a time. Re-render only the frames a change touches (`render_film.mjs --from/--to`).

## 6. Remaining work, ranked
1. Knee-bent crouch and sit/lie/fall: needs a two-segment leg or a different avatar rig.
2. Hand-hold / drag / grab clips and a "look at" head controller (character looks at a point while in any stance).
3. A story-to-IR assistant script that writes `scene.json` from the beats (today the generator is authored by hand per story).
4. Per-shot motion budget in C1 ("at least one body change per 1.5 s") with micro-motion loops for held poses.
5. Longer street layouts and more props that depict nouns (flowers in the crates, a bakery counter interior using `sets/bakery_in.json`).
