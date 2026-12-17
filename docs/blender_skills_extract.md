# Blender skills extract (stylized Roblox-like characters, Blender 4.2.3)

Sources read in full (SKILL.md plus same-folder references). Scripts were grepped for
defaults and bpy calls, not read line by line.

Version key: "4.2 OK" = works in 4.2.3. "5.x" = needs newer Blender. "GUI" = needs
the interactive UI or a live viewport.

## Part A. EL4CTEO/blender-skills (MIT, metadata version 2.1.1)

Root: `/home/user/ext/EL4CTEO_blender-skills/skills/<name>/SKILL.md`

Pack-wide: targets **Blender 5.2 LTS or 5.3** (prefer 5.3.1). Nothing claims 4.2.
Runner: `skills/blender-core/scripts/run_in_blender.py --blend X --tool NAME -- args`
(`--list`, `--which`, env `BLENDER_EXE`). Each script folder has its own `_bpyx.py`.
Roblox rules live in blender-export-pipelines/references/roblox.md (not in my set).

### 1. blender-facial-shapekeys
- Script: `scripts/shapekeys.py`.
- `--create arkit`: 52 ARKit names (`eyeBlinkLeft`, `eyeBlinkRight`, `browDownLeft`,
  `mouthSmileLeft`, `jawOpen`...). `--create visemes`: 15 names `viseme_sil, viseme_PP,
  viseme_FF, viseme_TH, viseme_DD, viseme_kk, viseme_CH, viseme_SS, viseme_nn,
  viseme_RR, viseme_aa, viseme_E, viseme_I, viseme_O, viseme_U`.
- New keys are empty until sculpted: `ob.shape_key_add(name=n, from_mix=False)`.
  `from_mix=True` captures the current mix.
- `--split eyeBlink --falloff 0.015` splits a symmetric key across local X=0 (+X =
  character left). `--mirror browDownLeft` overwrites the target.
- `--drivers FaceCtrl`: `kb.driver_add("value")` with data path `["<key>"]` on a
  controller's custom props (0..1). Corrective = product `a*b` of two drivers.
- Blink: close to the eyeball surface and the lid margin; test gaze extremes.
- Pitfalls: 5.3.0 breaks driven keys on Basis (use 5.3.1). Keep vertex count and order.
  ARKit names alone do not make a Roblox dynamic-head rig.
- Version: 5.x.

### 2. blender-character-rigging
- Scripts: `rigify_build.py`, `bind_mesh.py`, `rig_check.py`, `stress_poses.py`.
- `rigify_build --add basic_human --fit Body`, then `--metarig META_Body --generate`.
  Use `human` for a detailed face. Prefixes: control, `DEF-` deform, `ORG-`/`MCH-`.
- `bind_mesh --armature rig --meshes Body --limit 4` (replaces Armature modifiers).
- `rig_check --profile game` (`--fix` cleans and normalizes).
- Stress poses: 1 rest, 10 arms up, 20 elbows, 30/40 knee and crouch, 50 torso/head.
- Version: 5.x. `constraints.new(type, name=n)` is 5.3; 4.2 needs `con.name = n`.

### 3. blender-clothing
- Script: `garment.py`. `garment --body Body --group Torso --name Shirt --offset 0.008
  --thickness 0.003 --morphs` (metres at scale 1). Group: weight > 0.5 or
  `--zmin 0.45 --zmax 1.05`. Options: `--drape 40`, `--hide-body`.
- `garment --check Shirt --frames 1-50:5`: rays sample normals within 0.1 local units;
  flags inward hits and clearance below 0.0005.
- Pitfall: keeping a live Surface Deform after the Armature doubles deformation.
- Version: 5.x runner.

### 4. blender-hair-grooming
- Script: `groom.py`. Emitter needs UVs and a `Scalp` vertex-group density mask.
- Native: `--length 0.15 --density 2000 --children 150000 --viewport 0.15 --clump 0.5`.
  Fine strand at scale 1: `--radius 0.00005`. Short fur: `--length 0.025 --droop 0.3
  --clump 0.3`.
- Game cards: `groom --cards Hair --card-count 150 --card-width 0.012
  --atlas-columns 8 --atlas-res 2048 --out //textures`. V runs root 0 to tip 1. Build
  broad underlayers, then finer locks. Check alpha test and two-sided shading in target.
- Version: not stated per file; script targets 5.x runner.

### 5. blender-stylized-npr
- Script: `toon_setup.py`. `toon_setup --objects Figure Satchel --bands 2 --rim 0.3
  --outline 0.004` (key light). `--lighting scene --bands 3 --outline 0 --line-art`
  (EEVEE, Shader to RGB).
- Node graph (group `NPR_Toon`): `ShaderNodeNewGeometry` (Normal, Incoming),
  `ShaderNodeShaderToRGB`, `ShaderNodeRGBToBW`, `ShaderNodeMapRange` (scene light 0..0.6
  to -1..1), `ShaderNodeMix`, step on `Threshold` with `Softness` 0.02,
  `ShaderNodeLayerWeight` (Blend 0.5, Facing) for rim, hard spec via N·H vs
  `1 - Specular*0.03`, emission output. Shadow tint default sRGB (0.6, 0.55, 0.75).
- Outline: Solidify `NPR_Outline`, inverted hull, emission mixed by `Backfacing`.
  Taper with `--outline-group`. Line Art: `--line-art --outline 0 --line-radius 0.002`.
- Sets scene view transform to Standard.
- Version: 5.x. The EEVEE id is `BLENDER_EEVEE` (5.0+), `BLENDER_EEVEE_NEXT` in 4.2.
  Grease Pencil v3 (`drawing.add_strokes`) is 4.3+, not 4.2.

### 6. blender-lighting-lookdev
- Script: `turntable.py`. `turntable --objects Housing Dial --rig studio --backdrop
  --frames 120 --lens 85`. Rig: bounding-sphere fit, separate World, `LD_Lookdev`
  collection. Loop: render 1..N, not N+1.
- Set aspect and pixel aspect before fitting the camera. `--rig hdri` needs `--hdri`.
- Qualitative only: broad soft key above/side, weaker fill, narrow backlight. Start
  50–85 mm for a neutral product. No numeric exposure in this skill.
- Pitfalls: Sky `sun_disc` (5.3) needs `sun_disc=False` when a Sun lamp is the sun.
  Light watts are not radiant power. HDRI rotation via Mapping node before
  Environment Texture.
- Version: 5.x.

### 7. blender-camera-framing
- Script: `camera_frame.py`. Check: `camera_frame --objects Body Bag --frames 1-96:4
  --require-pass`. Defaults: `--safe 0.05 0.05 0.95 0.95`, lens 50, azimuth 30,
  elevation 15.
- Safe area normalised L B R T, origin bottom-left. 1080×1920 with 192 px bottom
  reserve: `--safe 0.05 0.10 0.95 0.95`.
- `camera_frame --objects Product --create Packshot --lens 70 --azimuth 30 --elevation
  12 --safe 0.06 0.08 0.64 0.92 --activate`. `--vertices --min-fill 0.9` for a tight fit.
- Azimuth 0 looks from −Y, positive toward +X. Elevation in degrees. `--projection
  ORTHO` solves scale from aspect.
- Version: 5.x runner (camera APIs are old).

### 8. blender-asset-qa
- Scripts: `qa_check.py`, `review_shots.py`. `qa_check --objects Body --profile game
  --require-pass`. Profiles: `game`, `render`, `print`, `roblox`.
- `roblox`: per-mesh budget, closed topology, one UV set (`uv_maps == 1`), no n-gons,
  influence limits.
- Defaults: `eps=0.001` (z-fight, m), `tol=0.002` (contact, m), `max_tris=300000`
  (skips overlap and detachment above it).
- Findings: `zfighting`, `back_to_back`, `floating`/`enclosed`, `inside_out_islands`,
  `inconsistent_normals_edges`, boundary/non-manifold, zero-area or overlapping UVs,
  unapplied negative scale, unweighted vertices.
- Visual: `review_shots --mode material|wire|solid|random --views front right
  three_quarter --res 512`.
- Version: 5.x runner.

### 9. blender-pbr-materials
- Scripts: `build_pbr_material.py`, `smart_material.py`, `decal.py`. Refs:
  `pbr-values.md`, `surface-detail.md`, `trims-tiling-painting.md`.
- Base colour is sRGB. Metallic, roughness, AO, height are Non-Color. ORM: R=AO,
  G=roughness, B=metallic. Normal Map node into Normal; Blender uses +Y
  (`--dx-normal` for −Y sources).
- Principled 4.0+ names (4.2 OK): `Subsurface Weight`, `Specular IOR Level`,
  `Transmission Weight`, `Coat Weight`, `Sheen Weight`, `Emission Color`. Thin Wall is 5.2+.
- Linear metal F0: silver 0.972/0.960/0.915; gold 1.000/0.766/0.336; copper
  0.955/0.638/0.538; chromium 0.550/0.556/0.554.
- sRGB dielectrics: white plastic 220–230 (rough 0.2–0.5); black plastic 30–45
  (0.3–0.6); skin light 230/180/160 (rough 0.4–0.6, SSS 1, IOR 1.4).
- Sanity: dielectric mean sRGB ~120 (50–200), no pure 0/255. Metal base below sRGB 180
  means wrong mask. Normal map mean ≈ (128,128,255).
- Trim sheet: strip heights powers of two (32–512 px), 4–8 px gutters.
- Version: 5.x (`--alpha`, dispersion). Names above are 4.2 OK.

### 10. blender-core
- Supports "5.2 LTS and 5.3" only. Scripts: `run_in_blender.py`, `env_report.py`.
- Pattern: `me = bpy.data.meshes.new("Q"); ob = bpy.data.objects.new("Q", me);
  bpy.context.scene.collection.objects.link(ob)`. Bevel: `bmesh.ops.bevel(bm,
  geom=bm.edges[:], offset=0.05, segments=2, affect="EDGES", profile=0.5)` then
  `remove_doubles(dist=1e-5)`.
- 4.x to 5.x migration relevant to 4.2:
  - `BLENDER_EEVEE_NEXT` to `BLENDER_EEVEE` (5.0).
  - Filmic default to AgX (4.0, so 4.2 already has AgX).
  - `use_auto_smooth` removed (4.1); use `shade_smooth_by_angle(angle=...)`.
  - `material.blend_method` to `surface_render_method` (4.2 OK).
  - `compositor_effects`, `constraints.new(name=)`, `bpy.data.all_ids`: 5.x only.
  - Action fcurves replaced by slotted actions (4.4+). Grease Pencil v3: 4.3+.
- 5.3.0 bug: GN Image Texture sRGB reads 0.502 in 5.3.0 vs 0.216 in 5.3.1. Use
  Non-Color for masks and heights.

## Part B. arjun988/blender-skills (Cursor skills, MIT, version 1.0.0)

Root: `/home/user/ext/arjun988_blender-skills/.cursor/skills/<name>/SKILL.md`

Mostly prose art direction, written "via MCP". No scripts and no Blender version
stated. Bpy-level claims are unverified.

### 11. character-artist (facial-topology.md, body-proportions.md)
- Head units: realistic 7.5–8, stylized 4–6, heroic 8–9. Block proportions first.
- Face: eyes 2 loops above lash line, 1–2 below, 1 orbital, 2 brow. Mouth 3 loops per
  lip plus lip-corner loop to jaw. No poles at inner eye, mouth centre, nose tip.
- Clothing: separate object, own UVs. Names `SM_Char_[Name]_Body`, `..._Cloth_[Piece]`.

### 12. chibi-style (chibi-proportions.md)
- 2–4 heads tall (reference) vs head 1/2 to 1/3 of height (SKILL.md). Minimal neck,
  stub feet, chunky hands.

### 13. cartoon-style (cartoon-shape-language.md)
- Silhouette first. Circle friendly, square stable, triangle danger. Overlap shapes.
  Limited palette. Detail in shapes, not micro-PBR.

### 14. stylized-style (npr-shaders.md, palette-examples.md)
- Palette 70/20/10 neutral/secondary/accent. Background desaturated.
- NPR: Layer Weight or Fresnel, then 3-stop ColorRamp, then Mix with Base Color.
- Outline inverted hull example: Solidify −0.02 m, flip normals, emission black. This
  scale differs from toon_setup's 0.004 m.
- Rim: Fresnel (1.5), multiply, add to emission. Specular 0–0.2. Sun angle 0° for hard
  toon shadow.
- Palettes (hex): heroic #2E5090/#D4A843/#8B2030/#6B6560; sci-fi #8899AA/#E87830/
  #00DDFF/#1A2233.

### 15. lighting (cinematic-light-rigs.md, horror-lighting-setups.md)
- Three-point: key 45° above, 30° side; fill 1/2–1/4 of key opposite; rim behind.
- Reference rig: key Area 1 m², 500 W, 5500 K; fill Area 2 m², 150 W (30% of key);
  rim Spot 135° behind, 300 W, 3200 K. Watts are not radiant power.
- Cycles 256+ samples, denoise, AgX, Medium Contrast look. Volumetric density 0.01–0.1,
  anisotropy 0.3–0.8.

### 16. rigging (humanoid-rig.md, mechanical-rig.md)
- Minimum bones: root, spine_01–03, neck, head, clavicles, upper/lower arm, hand,
  upper/lower leg, foot, toe. IK with pole targets on knee and elbow.
- Twist bone: `upper_arm_twist` takes 33% from upper, 66% from lower.
- Max 4 influences. Test T-pose, arms up, crouch, jaw open. Face minimum: `jaw`,
  `eye.L/R` blink, brow up/down.

## Part C. ahujasid/mcp-for-blender (README only, 1028 lines)

Path: `/home/user/ext/ahujasid_mcp-for-blender/README.md`

- What: third-party MCP server plus a Blender addon. The addon opens a socket server
  inside Blender; the MCP server connects to it. Tools include `execute_blender_code`
  (run Python in live Blender), `look` (viewport or camera renders), `generate_3d`,
  `generate_gaussian_world` (Blender 5.3+ only), `search_assets`/`import_asset`,
  `get_addon_status`.
- Runs: GUI addon. Install `uvx mcp-for-blender install-addon`, enable it in
  Preferences, press N in the viewport, open the MCP tab, click "Start MCP Server".
- Socket: `BLENDER_HOST=localhost`, `BLENDER_PORT=9876`. Blender 3.0+, Python 3.10+.
  4.2.3 is fine for core tools.
- Security: no auth or encryption on the socket; keep on localhost.
  `BLENDER_MCP_SAFE_MODE=1` screens scripts.
- Headless: not documented. Startup needs the sidebar button and `look` needs a
  viewport, so it is effectively GUI-bound. A custom `blender -b` startup script could
  open the socket, but that is unverified. For batch work use EL4CTEO's
  `run_in_blender.py` (documented headless runner, 5.x-targeted).

## Part D. Top 10 for stylized Roblox-like characters, Blender 4.2 headless

1. Blocky bevelled body: bmesh `bevel(offset, segments=2, profile=0.5)`, then
   `remove_doubles(dist=1e-5)`. Check silhouette with flat shading before detail.
2. Face keys: ARKit names (`eyeBlinkLeft/Right`, `jawOpen`, `mouthSmileLeft/Right`,
   `browDownLeft/Right`) plus 15 `viseme_*`. Create with `shape_key_add(from_mix=False)`,
   keep vertex order.
3. Blink: one key per eye closed to lid margin. Drive from a controller custom prop
   with `driver_add("value")`, data path `["key"]`. Split and mirror with `--split` and
   `--mirror`.
4. Eye and mouth loops: concentric eye loops, 3 loops per lip, no poles at inner eye or
   mouth corners.
5. Cel shading: `toon_setup --bands 2 --rim 0.3 --outline 0.004` (key light). The
   `scene` mode needs EEVEE; 4.2 uses `BLENDER_EEVEE_NEXT`.
6. Hair: stylized mesh or cards (`--card-count 150 --card-width 0.012`). Keep V root 0
   to tip 1; alpha-test in engine.
7. Materials: sRGB base colour, stepped roughness. ORM R=AO, G=rough, B=metal. Use
   4.0+ Principled names.
8. Lighting: AgX (4.0+ default). Key 45° up, 30° side; fill 1/2 to 1/4 of key opposite;
   rim behind at 135° (arjun reference). Sun angle 0 for a hard cel terminator.
9. Camera: `camera_frame --create Hero --lens 50 --azimuth 30 --elevation 15 --safe
   0.05 0.05 0.95 0.95 --min-fill 0.9 --vertices`. Check first, last and extreme frames.
10. QA: `qa_check --profile roblox --require-pass` (closed topology, one UV set, no
    n-gons, influence limits, per-mesh budget).

Caveat: EL4CTEO is written for 5.2/5.3. Several lines call APIs missing in 4.2 (EEVEE
engine id, GP v3, action slots, `constraints.new(name=)`, Thin Wall). Adapt those or
run the affected steps on a 5.x build.
