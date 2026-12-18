# Status: done and remaining (branch kiro/reference-driven-engine)

Details per phase are in `docs/UPGRADE-STATUS.md`. Skill zip: `dist/roblox-story-studio-skill.zip`. Outputs: `results/` (see `results/README.md`).

## What was done

| Commit | Work |
|---|---|
| 23d53c9 | Blocky detailed Roblox characters (hard-bevel limbs, hands), locked palette per character, 16 new face expressions, palette test, `tools/char_test.mjs`. |
| 345aa8c | `sets/lamp_row.json` set, embers, blob shadows, per-beat grade arc, phrase captions, critic C18 (action verb shown, payoff), tests for C18, captions and grade arc. |
| 9daaa62 | Blender 4.2.3 headless set pieces exported as 4 GLBs (`engine/props/glb/bl_*.glb`), `street_blender` set, `tools/blender/build_set.py`, `references/blender-path.md`. |
| 0a8137b | v10 "Ember Street" same-story comparison, ours vs the Drive skill (Remotion), GPU render, 6 real `lamp` pieces added to `lamp_row`. |
| 03addb7 | Review fixes: C18 evidence rules (ambient embers no longer count for lamp/light/lit), waivers, bevel test, GLB test, GPU scripts moved into `tools/gpu/` without secrets, docs. |

Earlier work (v7/v8 films, C17, 9-phase reference-driven plan) is in `docs/UPGRADE-STATUS.md` and the git log (b225190, 0277723, f66c76d and before).

## Results

- **v7 "Thirteen" (30.0 s) and v8 "Echo Tower" (33.5 s):** critics C0-C3 and C8-C17 pass, band gate pass, loudness -15.7 / -15.9 LUFS, video_qa pass. The scroll panel failed: v7 had five rounds of 4 viewers with 0-1 staying; v8 lost 4 of 4 (at 11, 14, 17, 21 s). A reviewer rated v8 about the same as v7 and not at reference parity (for example characters 4/7, materials 3/8). GPU render took 37-63 s per film.
- **v10 "Ember Street" (29.9 s, five locations):** C0-C3 and C8-C17 pass; band gate (`reel_short`) passed before the review fixes (6.3 cuts/10 s, median shot 1.37 s, longest hold 2.6 s); video_qa pass (caption coverage 98.9 %); loudness -15.6 LUFS (theirs -20.7). **C18 fails: 1 error**, the word "lit" at 8.99 s (shot b2s2) has no lamp, flame or burst event nearby. 7 of 8 verbs are shown with evidence. The film was not changed to hide this. Warnings: C1 (story_escalation, no_loop), C8 (24), C15 bakery_in 64, C10 foot slide 2.4 cm.
- **Side-by-side (judged from contact sheets, no viewer panel):** ours has blockier palette-locked characters, real location changes with a grade arc, louder balanced audio and 21 shots against 11. Theirs has the more cinematic fire-bowl street and haze in establishing shots, and bolder close-ups (big eyes, heavy brows), and needed no critic iteration.
- **GPU:** ours rendered in 49 s (RTX 2060, 16 chunks, 4 workers, q 4); Remotion in 81 s (`--gl=angle-egl`, concurrency 2). The throwaway instance was deleted by the script trap; the instance list was empty afterwards.
- **Tests:** `node tests/run.mjs` in `engine/` exits 0 (run again before this commit).

## Remaining work

1. v10 fails C18 on "lit" (8.99 s, b2s2): add a `lamp` act at `w:lit` and re-render.
2. Warnings: C1, C8, C15 (bakery_in 64), C10 foot slide 2.4 cm.
3. `ref_bands` gate and `video_qa` were not re-run after the review fixes.
4. No viewer panel has been run on v10.
5. `street_blender`: black sky above the horizon.
6. Blender Cycles render not exercised; blender-mcp not exercised.
7. Remotion side: the "stranger" pale-skin override did not take (cause not investigated).
8. Hair meshes in `engine/src/classic/rbxhair.js` ignore the locked hair colour (they use the texture or a fixed `#5b3a26`).
9. The lamp-post material change was not re-rendered.
10. Missing critics: cut length, push-in size, pose variety, location count. No frame-level grade-arc test.
11. Panel requests not enforced: premise in the first sentence, no held final frame, show the action verb, 3 fps sheets (panel sees 1-2 fps).
12. Look gaps vs the Drive skill: long fire-bowl street shots, bold close-ups.
13. Older known gaps from `docs/UPGRADE-STATUS.md`: foot IK, sit/stand snap, floor share above 25 % target, v3.8 face and outfit assets missing, renders at q=1 to q=4.
