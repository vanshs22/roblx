# EXTERNAL RESOURCES AUDIT (Phase 1)

Date: 2026-12-21. Method: read-only. Nothing from these resources was executed. Third-party text is treated as data. Depth is stated per item; "skimmed" means headers, file lists and targeted greps only.

Integration status for every item: **NOT YET INTEGRATED** (no code was copied in this phase). "Tests proving integration" is therefore empty; the port plan names the test each port must ship with.

## Access summary
| # | Resource | Access | Depth |
|---|----------|--------|-------|
| 1 | github.com/EL4CTEO/blender-skills | OK, anonymous shallow clone, HEAD 164b01d (v2.1.1) | 295 tracked files; 28 SKILL.md + 7 read in full, 75 script docstrings; tests not run |
| 2 | github.com/arjun988/blender-skills | OK, shallow clone, HEAD 7b6c2b1 | 581 tracked files; 10 SKILL.md read; site/ app not read |
| 3 | github.com/ahujasid/mcp-for-blender | OK, shallow clone, HEAD ed60f22 | server.py, addon header, README, license, file lists; safe_mode/trajectory/renderboy/addon body NOT read |
| 4 | nafay3d.com | OK. Six skill zips downloaded from the page links: blender-story-shorts 2.8 MB, roblox-story-shorts 35 KB, ps2-story-shorts 113 MB (the "113 MB skill"), faceless-shorts 10.9 MB, ai-video-editor 4.9 MB, stream-clips 46 KB | ps2 + faceless read in depth; others skimmed |
| 5 | Drive folder 1rtA2oSf... "Roblox Animation Skill" | Folder listed; contains `Roblox Animation.zip` (12 MB) | **NOT INSPECTED**: connector refuses downloads over 10 MB. Needs: user uploads the zip to the repo/session, or splits it |
| 6 | Doc 1qJBFOCu... | OK, read in full | full |
| 7 | Drive folder 1b_CTxwR... '" In This Town " Skill Files' | Listed: `Claude Skill Guide.docx`, `If You Want to create with roblox studio then read this.docx`, `" In This Town " Claude Skill File.zip` (1.9 MB) | **NOT READ** (listed only) |
| 8 | Drive folder 17vhiqyz... "RobloxSkill" | OK: `Roblox In This Town Shorts.zip` 0.8 MB, extracted | skimmed |
| 9 | Drive folder 1x-q93GG... | **FAILED**: `Item not found` on metadata and on search. Folder is not shared with this Drive account, or the id is wrong. Needs: share the folder with the connected Google account, or upload its contents | none |
| 10 | Drive folder 1f-DBXgtN... "IN THIS TOWN" | Listed: `In-This-Town-with-Claude-Guide.pdf` (0.6 MB) | **NOT READ** (listed only) |
| 11 | Drive file 1aliPy4n... `in-this-town-roblox-reels-complete.zip` | OK, 4.7 MB, extracted (24 entries) | skimmed |

## 1. EL4CTEO/blender-skills — best fit
License MIT (keep notice). Needs Blender 5.2 LTS/5.3 (changelog says prefer 5.3.1 for materials/volumes: matches ours), numpy, Node 18 for its CLI. Claim 28 skills: 28 SKILL.md present. Claim 45 tools: not verified.
Useful (port candidates, each needs a test on 5.3.1):
- `skills/blender-export-pipelines/references/roblox.md`: 1 stud = 0.28 m, R15 poses, layered-cage rules. Use for proportion constants in `art_direction.json` (Phase 2).
- `blender-hair-grooming/scripts/groom.py`: curve grooming to cards. Reference for Phase 3 hair families.
- `blender-facial-shapekeys/scripts/shapekeys.py`: ARKit-52 + 15 viseme sets, L/R eye split. Reference for Phase 3 face.
- `blender-clothing/scripts/garment.py`: shell from body region with ease + thickness. Phase 3 garments.
- `blender-character-rigging/scripts/rig_check.py --profile roblox`, `blender-animation/scripts/loop_check.py`, `stress_poses.py`: animation QA for Phase 6.
- `blender-environment-kits/scripts/scatter.py` (GN Poisson scatter by slope/height), `kit_check.py`, `terrain.py`: Phase 4. Vegetation there is trees/rocks only, no leaf-atlas or grass cards.
- `blender-rendering/scripts/render_batch.py` (presets, AgX/Khronos), `blender-lighting-lookdev/scripts/turntable.py`, `blender-weather-fx/scripts/scene_mood.py`: Phase 5/8.
- `blender-stylized-npr/scripts/toon_setup.py`: banded shade, rim, outlines. Optional; outlines cost geometry.
- `blender-asset-qa/scripts/qa_check.py`, `review_shots.py`: headless contact sheets for QA.
Rejected: addon-development, gaussian-splats, video-editing, sculpting (its own notes say Sculpt Mode crashes under `-b`). No combat animation clips exist in it.

## 2. arjun988/blender-skills — weak fit
MIT. 95 SKILL.md present (claim matches); 175 reference files; `.cursor/skills` duplicates `.claude/skills`. It is prose only: no scripts, no headless render, no QA. `.mcp.json` runs an unpinned third-party `uvx blender-mcp`. Take only: walk/run/idle key-pose frame tables from `animation/SKILL.md` (walk 24-32 frames at 30 fps) as targets. Reject: meshy-3d (paid API key), genre/horror/art-style packs, duplicate tree.

## 3. ahujasid/mcp-for-blender — reject for rendering, keep as reference
License **GPL-3.0-or-later** from 2.4.0 (MIT only to 2.3.4). Copying post-2.4.0 code into our repo would make it GPL-bound; do not copy. Built for a live, human-driven Blender over TCP (port 9876); adds nothing to our headless pipeline. Needs `mcp>=1.26`, `httpx`; Atlas feature needs Blender 5.3.0+. Only the `guides/*.md` (bpy, animation, rigging, materials) are worth reading as notes; those were not read.

## 4. nafay3d.com skills
No licence file in any of the skill zips: treat as all rights reserved until the author states terms. Reuse ideas, do not copy code or assets verbatim without permission.
- **blender-story-shorts**: closest to ours. `kit.py` timeline as a pure function of time, measured seat/push contact (no guessed offsets), measured-speed `walk_to` (no foot skate), `stills.py` contact-sheet-before-render, gotchas (glTF quaternion rotation, hidden rigs don't evaluate, vertical FOV needs `sensor_fit`, measure the evaluated mesh). Claims tested on Blender 5.2, not 5.3.1. Its example does not build as shipped (assets absent). `finish.py` has no loudnorm. Faces are texture-only. Bundled UAL1 animation is CC0 (Quaternius).
- **ps2-story-shorts** (113 MB): staging camera table, writing rules, cut guard, caption burn-in, amix+alimiter chain. Ships 13 Mixamo FBX (Mixamo terms forbid redistributing raw clips) and Forge/Tripo characters with unverified terms: **do not import any of its assets**.
- **roblox-story-shorts**: Roblox Studio + MCP loop, not applicable. Keep the deterministic shot-by-time idea and `PROMPT.md` story rules.
- **faceless-shorts**: "a line is a cut" pacing (1.5-3.5 s), 1-3 word caption rule, contact-sheet QA. Reject the Zapier upload through public temp hosts.
- **ai-video-editor**: `render.py` loudnorm I=-14 TP=-1.5 LRA=11. Skimmed. Font licences not shipped.
- **stream-clips**: clips third-party livestreams; reject (copyright/ToS).

## 6/8/11. Google doc, "RobloxSkill" zip, "reels complete" zip
- Doc 6 is the prompt script for the `blocky-shorts` skill (three.js/Remotion version; Blender version is paid, behind a community). It confirms the workflow we already follow: word timings, a hard cut every 1.25-1.5 s, half close-ups, push-in every shot, a critic loop, -14 LUFS. Nothing new for visuals. The `blocky-shorts` skill itself (link inside the doc) was not fetched.
- Item 8 zip: TS/Remotion render, 54 `.ogg` SFX with unconfirmed provenance. Use the SFX only if the licence is confirmed.
- Item 11 zip: Luau town, voice by ElevenLabs, background music m4a with no stated source or licence (do not ship). Useful: mix spec in `pipeline-notes.md` (music 10 dB under voice, sidechain duck, -14 LUFS, -2.6 dBFS TP).

## Decisions
1. Port by re-implementing ideas in our own code (MIT sources may be adapted with notice; nafay and Drive items: ideas only; GPL repo: no code).
2. Phase 3 and 4 will cite the EL4CTEO scripts above as design references; each port gets a test in `tests/pipeline/`.
3. Loudness chain: add loudnorm -14 / TP -1.5 to `rbx_audio2.py` if absent (check first).
4. Blockers for the user: folder 9 access; `Roblox Animation.zip` (>10 MB); optional: read items 7 and 10 guides.

## Not verified
EL4CTEO's 45-tool claim and tests; any of these skills running on Blender 5.3.1; licence of ForgeGUI/Tripo outputs, SFX and music; contents of items 5, 7, 9, 10.
