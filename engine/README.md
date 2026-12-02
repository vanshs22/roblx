# blockcine: deterministic blocky-character story engine

three.js + headless Chrome + ffmpeg. Plan: `../skills/roblox-story-studio/PLAN-ENGINE-V2.md`.

Setup: `npm i`, then `node tools/fetch_assets.mjs` (CC0 skies/textures from Poly Haven, md5-checked, git-ignored).
Rendering needs a Chrome binary: `export PUPPETEER_EXECUTABLE_PATH=...` (software WebGL works, about 0.5-1 fps at 720p).
Tests: `node tests/run.mjs` (browser tests need the env var above).

| Module | What |
|---|---|
| `src/rig.js` | blocky body in metres (u = height/5.2), joints, sockets, two-bone IK (`ik.js`) |
| `src/face.js` | 24 expressions as blendable parameters, blinks, visemes from word timings, canvas drawing |
| `src/timeline.js` | pure sampler: timeline.json + t -> character/camera state |
| `src/anim.js` + `anim/poses.json` | arm/body poses, gesture curves, planted-foot walk, growth |
| `src/world.js` + `sets/*.json` | CC0 sky/textures + procedural pieces, moods, marks, lanes, colliders, landmarks |
| `src/camera.js` | camera solver: framing by size, whole-or-gone for every character, follow/grow paths, no roll |
| `critics/c3_storyboard.mjs` | geometry critic over every frame of a compiled timeline |
| `render.mjs` | deterministic frame renderer (`window.frame(n)`), PNG + telemetry (screen box, pixel visibility, head height) |
