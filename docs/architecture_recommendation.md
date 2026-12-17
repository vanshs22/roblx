# Renderer architecture: Roblox Studio vs Blender vs upgraded three.js

Evidence level: A = measured here; B = read/known, not run here.

| Criterion | A. Roblox Studio | B. Blender (Eevee/Cycles) | C. Upgraded three.js (current engine + GLB) |
|---|---|---|---|
| Runs on Linux/headless | No: Studio is Windows/Mac only, no headless render mode (B) | Yes: 4.2.3 headless ran here (A); Cycles CPU OK; Eevee needs EGL+GPU, not usable on this box (A: libEGL error until libs installed, no GPU) | Yes (A, existing pipeline) |
| Reference look match (refs are Roblox renders) | Exact | High with PBR/AgX/DOF/GI (A: PoC has real shadows, GI, DOF) | Medium; bloom/PBR possible but no GI |
| Skeletal animation | Roblox rigs, but automation of camera/anim needs Lua plugins in a GUI app | Native: PoC played Idle/Punch/Running clips from one GLB (A) | Possible (GLTFLoader + AnimationMixer), not yet wired for characters |
| Render time (540x960) | n/a | Cycles CPU 24 spp = ~19 s/frame on 4 cores (A) → 1200 frames ≈ 6 h CPU; needs GPU (Eevee/Cycles-GPU) | ~0.7 s/frame CPU q=1; 13x faster on GPU (A) |
| Automation | Poor; cannot be driven from this Linux sandbox | Python API, deterministic, scriptable (A) | Already scripted |
| Assets | Roblox catalog cannot be legitimately extracted/redistributed | CC0 GLB from Quaternius/Kenney/three.js examples (A: RobotExpressive CC0 reachable) | Same GLB |
| Story-system integration | Heavy rewrite | Scene JSON → Python builder (new) | Already integrated |

Recommendation: **keep the story layer; make the renderer pluggable behind a renderer-independent scene JSON (`timeline.json` + `compile.js` output is already close).** Use three.js for fast drafts/previews/contact sheets (13x on GPU), and Blender/Cycles as the "final quality" backend on a rented GPU. Do NOT choose Studio: no verified Linux automation path and no legitimate asset export.

Caveats (not verified): Blender GPU render time on Vast not measured; Eevee untested on a GPU box; PoC characters are a CC0 robot, not a Roblox-style character library; no Roblox-like hair/cloth.

## PoC result (poc/blender/out/poc_sheet.png)
4 shots (wide, low angle, OTS punch, run side) from one Blender script. Proven: skeletal clips from a GLB, shadows/GI/DOF, scripted cameras. Weak: framing is off in 2 shots, trees/buildings still primitive, lighting washed. This is a pipeline proof, not a quality win.

## Next steps
1. Scene JSON schema + `tools/export_scene_json.mjs` from compiled story.
2. `poc/blender/scene_poc.py` → `render_blender.py` reading that JSON.
3. Asset registry (`assets/registry.json`: id, category, path, licence, rig, clips) seeded with RobotExpressive (CC0).
4. GPU run of Cycles on Vast via user's local machine (SSH blocked here).
