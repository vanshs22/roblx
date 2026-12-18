# Blender path: bpy set pieces to GLB for the three.js engine

Blender builds meshes. three.js still does lighting, shadows, camera, animation and post. Optional: Cycles plates on the GPU box.

## Sources studied (technique only, nothing copied)

| Source | Licence | What was learned (generic ideas) |
|---|---|---|
| [ahujasid/blender-mcp](https://github.com/ahujasid/blender-mcp) (now `mcp-for-blender` on PyPI) | GPL-3.0 (GitHub licence API and README badge) | An add-on inside a running Blender runs agent-sent Python (bpy, bmesh) over a local socket, and an MCP server exposes scene inspection, viewport preview and code execution tools. We read only the README. We did not read or copy its code or assets. Our scripts are original. |
| [ildargiv/blender-mcp-skill](https://github.com/ildargiv/blender-mcp-skill) | MIT | A skill is a short router plus references. Useful practice: use bmesh for edits, check non-manifold edges, unapplied scale and objects below ground before export, and keep paid generation off by default. README only. |
| Blender 4.2 Python API and glTF exporter docs | Blender manual (CC-BY-SA) / GPL-3 for Blender itself | Principled BSDF inputs, `export_scene.gltf` options (Draco off, Y up, use_selection). |

Blender itself is GPL-3; we run it as an external tool and ship only the GLB output we generate.

## What is in the repo

- `skills/roblox-story-studio/tools/blender/build_set.py`: original script. Pieces: `bl_lamp_row`, `bl_townhouse`, `bl_watchtower`, `bl_market_stall`. Boxes and cylinders, Principled materials (emissive lamps and lit windows), vertex colour as a baked ambient occlusion hint, flat shading, about 340 to 700 triangles each, Draco off. Writes `engine/props/glb/<name>.glb` and merges sizes into `engine/props/glb/sizes.json`.
- `engine/sets/street_blender.json`: `street_day_glb` plus the four pieces (`kind: "glb"`, loaded by `glbprops.js` like the Sculta props).

```
blender -b --python skills/roblox-story-studio/tools/blender/build_set.py -- --out engine/props/glb [--only bl_townhouse] [--blend-dir /tmp/blends]
cd engine && node tools/glb_check.mjs props/glb/bl_townhouse.glb /tmp/out.png
```

`tools/build_props.mjs` rescans `props/glb`, so it keeps the `bl_*` sizes.

## Using blender-mcp interactively (user side, optional)

1. Install Blender 4.2+ on a desktop and the add-on from the official repo (`ahujasid/mcp-for-blender`), start its server from the Blender sidebar.
2. Add the MCP server to your agent client (`uvx blender-mcp` still works).
3. Ask the agent to model a piece, then export with File > Export > glTF 2.0 (GLB, Draco off, +Y up) into `engine/props/glb/`, add its size to `sizes.json` (or re-run the sizes step) and place it with `{kind:'glb', file:'name', at:[x,z]}`.
The headless script above is the reproducible route and needs no GUI. The sandbox has no display, so MCP was not exercised here.

## Sandbox status (honest)

- Blender 4.2.3 installed to `/projects/sandbox/.blender` (outside the repo) from the Berkeley mirror. The launcher `/projects/sandbox/.bin/blender` sets `LD_LIBRARY_PATH`. The host lacks `libXxf86vm`, so that library came from a conda-forge package; `libSM`, `libICE` come from `/inner_container/usr/lib64`; `libGL` from Blender's own `lib/mesa`. `blender -b` runs and prints `4.2.3 LTS`.
- No GPU here, so no Cycles plate render was tried. `tools/gpu/onstart3.sh` installs Blender on the Vast box. It ran once in the v10 comparison (Blender 4.2.3 installed, not used for rendering); no Cycles render has been tried.
- All four GLBs pass `glb_check.mjs` and a stills run with `street_blender` loads without error. The red-car story's cameras did not frame the new pieces clearly, so there is no hero still of them in the street yet.
- Look limits: boxy low-poly, no textures, flat colours, vertex AO only. Iron reads dark without an environment map. Not a replacement for authored art.
