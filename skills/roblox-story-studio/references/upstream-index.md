# Upstream skills: what to load for which task

`sh tools/fetch_upstream.sh` clones these into `upstream/` (read-only, not committed). Read only the one you need.

## three.js (the engine's renderer)

The v3.8 engine draws with three.js (`three ^0.187` in its `package.json`, installed by setup). `mrdoob/three.js` docs are sparse-checked-out at `upstream/three.js/docs/manual/en`. The MIT-licensed `cloudai-x/threejs-skills` give task skills:

| Task in this studio | Load |
|---|---|
| Light rig per shot, shadows, rim light, HDR sky | `threejs-lighting` |
| Toy-plastic materials, toon, clearcoat | `threejs-materials` |
| Bloom, depth of field, ambient occlusion, vignette | `threejs-postprocessing` |
| Custom effect in `custom/<name>.js` (glow, pillar, portal) | `threejs-shaders`, `threejs-geometry` |
| Loading hair/animal/prop `.glb` models, compression | `threejs-loaders`, `threejs-asset-pipeline` |
| Gesture or motion clips, morphs | `threejs-animation` |
| Canvas faces and clothing textures, colour space | `threejs-textures` |
| Slow software renders | `threejs-performance` |
| Scene, camera, renderer basics | `threejs-fundamentals` |
| A Remotion + React Three Fiber scene | `threejs-react-three-fiber` |

Rules of thumb for custom pieces: a `custom/*.js` file exports `{ kind: 'thing' | 'screen' | 'place', ... }` (v3.8 api.md "Extras"); draw something visible at `te = 0` so stills show it; use sRGB colour space for canvas textures.

## Remotion (the alternative engine for typography-heavy or long edits)

`remotion-dev/remotion` `packages/skills/skills` (cloned sparse) provides: `remotion-best-practices` (router), `-captions` (Caption type, transcribe, animate), `-create`, `-docs`, `-elements`, `-interactivity`, `-license`, `-maps`, `-markup`, `-multimedia`, `-render`, `-saas`, `-studio`, `-upgrade`.

| Need | Load |
|---|---|
| Word-timed captions as JSON, karaoke highlight | `remotion-captions` |
| Audio, video, images, sequencing | `remotion-multimedia` |
| Rendering options, GL flags, concurrency | `remotion-render` |
| Licence for a company | `remotion-license` |

Use Remotion when the video is mostly motion graphics, kinetic text or a paper/diagram explainer (the Vox, vintage and dossier plugins do). Use the v3.8 engine for Roblox-style 3D stories. Remotion is not MIT: free for individuals and teams of up to 3, otherwise a company licence. In this container `remotion still` works with `--gl=swangle` but video rendering fails (needs glibc 2.35).

## Remotion-skill topic repos (cloned, not yet read in depth)

| Repo | Why it matters |
|---|---|
| `social-media-skills/remotion-shorts-skill` | kinetic-text shorts from a topic or changelog |
| `Lsous456/remotion-chinese-psychology-video-skill` | cue timing, synchronised SFX, legibility checks, zip delivery: the checks are worth reading before writing a legibility gate |
| `Orlinkzz/remotion-shorts-id`, `ItsAdarsh008/magic-hour-remotion` | listed under the topic; not evaluated |

## Local reference skills (in `reference-skills/`, not committed)

`roblox-shorts-v3.8` (engine), `roblox-engine` (R6 constructor, Kokoro voice), `blocky-3d-story-video` (gates, QA scoring, SFX pack), `blocky-shorts` (look numbers), `in-this-town` (word-anchored shots), `ls-studio-plugins` (voice-first pipeline, thumbnails, post text). See `source-analysis.md` for the full comparison.
