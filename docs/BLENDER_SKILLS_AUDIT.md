# Blender skills audit

Date: 2026-12-17. Blender in this environment: **4.2.3 LTS**, headless (`-b`), Cycles on CPU (no GPU, so EEVEE cannot run).
Detailed per-skill recipes: `docs/blender_skills_extract.md` (241 lines).

## Repositories inspected

| Repo | Licence | What it is | Files read |
|---|---|---|---|
| EL4CTEO/blender-skills | MIT (metadata 2.1.1) | 28 Claude skills, each a `SKILL.md` + `references/` + `scripts/` | SKILL.md + references of: facial-shapekeys, character-rigging, clothing, hair-grooming, stylized-npr, lighting-lookdev, camera-framing, asset-qa, pbr-materials, core (incl. bpy-patterns, api-changes-5x). Scripts grepped for defaults and bpy calls, not read line by line. |
| arjun988/blender-skills | MIT (1.0.0) | ~90 Cursor skills (`.cursor/skills/*/SKILL.md`), mostly style/genre prose | character-artist (facial-topology, body-proportions), chibi-style, cartoon-style, stylized-style (npr-shaders, palettes), lighting (cinematic rigs), rigging (humanoid rig) |
| ahujasid/mcp-for-blender | MIT | MCP server + Blender GUI addon (socket `localhost:9876`) | README, addon.py layout |

Not inspected: EL4CTEO `blender-export-pipelines` (Roblox cage rules) — not needed, we never export to Roblox.

## Blender version compatibility

- EL4CTEO declares **Blender 5.2 LTS / 5.3**. In 4.2.3 these do not work: engine id `BLENDER_EEVEE` (4.2 = `BLENDER_EEVEE_NEXT`), Grease Pencil v3 (`drawing.add_strokes`, 4.3+), action slots (4.4+), `constraints.new(name=)` and Sky `sun_disc` (5.3), Thin Wall (5.2), `compositor_effects` (5.3). Its scripts are therefore used as **recipes**, not run directly.
- arjun988 states no version; its content is prose/numbers, version-independent.
- mcp-for-blender: Blender 3.0+, Python 3.10+ → core tools work on 4.2.3, but it needs the GUI sidebar "Start MCP Server" button; not usable headless. Optional dev tool only. Socket has no auth → localhost only.

## Integrated (into the real pipeline)

| Workflow | Source skill | Where in our code | Test |
|---|---|---|---|
| Bevelled blocky body parts (bevel modifier, angle limit, smooth shading; silhouette first) | EL4CTEO core / hardsurface; arjun cartoon shape language | `renderers/blender/rbx_char.py` `box`, `seg_box`, `_finish` | showcase renders (visual), `tests/blender/test_rbx_char.py` part checks |
| Rig re-proportioning while keeping bone directions so clips retarget by rotation | EL4CTEO character-rigging (retarget by rest-pose match); arjun rigging/humanoid-rig | `rbx_char.reproportion` | test: hip 0.45–0.60 m, head bone 1.0–1.25 m |
| Facial control set named after the ARKit/viseme vocabulary (blink, brow down/up, jaw open, smile/frown, speech shapes) — implemented as modelled pieces + per-frame transforms instead of shape keys, because the head is a bevelled block with no face topology | EL4CTEO facial-shapekeys | `rbx_char.face`, `rbx_char.EXPR`, `rbx_char.set_face` | test: one mouth per expression, blink squash, angry brow slope (negative-gated), talk cycles ≥3 shapes, unknown expression fails loudly |
| Blink on a schedule per character (3 frames every 3.5 s, offset per character), gaze offset | EL4CTEO facial-shapekeys (blink key + controller) | `set_face(blink_seed, look_dir)` | test: blink |
| Stylized mesh hair (tapered clumps, root→tip radius taper), not particle hair | EL4CTEO hair-grooming ("stylized mesh" option); arjun stylized-style | `rbx_char.hair` (cap + back slab + curve clumps converted to mesh; styles swept/side_part/short/messy/spiky/long/ponytail/bangs/curly/bun) | visual |
| Layered clothing pieces offset outward from the body (collar, zip, hood + drawstrings, lapels, cuffs, belt, soles, skirt) | EL4CTEO clothing (offset layers to avoid intersection) | `rbx_char.build` | visual |
| Principled 4.x material params (sRGB base, stepped roughness, coat for plastic, sheen for cloth/hair) | EL4CTEO pbr-materials | `rbx_char.mat` | visual |
| AgX view transform | EL4CTEO lighting-lookdev | `render_scene.py` (already) | — |
| Camera framing check: subject inside safe area, verify extreme frames | EL4CTEO camera-framing | `scene_schema/director.mjs` head-in-frame warnings (already); showcase uses extreme pose frames (`phase: 'peak'`) | `director.test.mjs` |
| Pose at an extreme frame (punch full extension, stride) chosen by measurement, not guessed | EL4CTEO animation ("check first/last/extreme frames") | `render_scene.peak_frame` (max horizontal reach of a bone from the chest, world space) | visual (punch reads in showcase) |

## Not integrated, and why

| Workflow | Why not |
|---|---|
| Toon/cel shader + inverted-hull outline (`toon_setup`) | References are semi-gloss plastic shading, not cel; its scene mode needs EEVEE (no GPU here). |
| Shape-key face rig | Our head is a bevelled block without face topology; modelled pieces give the reference look (crisp ink eyes/brows). |
| Hair cards with atlas | Needs alpha textures; clump meshes match the chunky reference hair better at our resolution. |
| Cloth simulation, sculpting, retopology/UV, texture baking, geometry nodes | Not needed for procedural blocky characters; CPU budget. |
| Grease Pencil, action slots, Thin Wall, compositor_effects | Need Blender 4.3–5.3. |
| asset-qa `qa_check --profile roblox` | Written for 5.x and for export (UV sets, n-gons); our parts are procedural primitives. Replaced by `tests/blender/test_rbx_char.py`. |
| mcp-for-blender | GUI-only server; kept as optional manual dev tool, not in the pipeline. |
| arjun988 lighting watt values, stylized outline −0.02 m | Scale does not match our scenes. |

## Dependencies

None added. Uses Blender 4.2.3 bundled Python (bpy, bmesh, mathutils) and existing CC0 assets (Quaternius UAL skeleton + clips, city kit).

## Status / tests

- `blender -b -P tests/blender/test_rbx_char.py` → PASS (4 cast members × 9 checks). Negative gate: reverting the brow-sign fix makes "angry brows slope down to the nose" fail for all 4.
- Showcase renders: `poc/blender/out/char_showcase_*.png`, film `poc/blender/out/char_showcase_film.mp4`.
