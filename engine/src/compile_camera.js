import { makeBoxes } from './boxes.js'; import { solveShot, writeCamera } from './camera.js';
// tl.shots = [{id, f0, f1, intent}]. Writes cam tracks into tl; returns per-shot solve results (failures carry their reasons).
export function compileCameras(tl, set = {}) {
  const B = makeBoxes(tl), out = []; tl.tracks['cam.pos'] = []; tl.tracks['cam.target'] = []; tl.tracks['cam.fov'] = [];
  for (const s of tl.shots) {
    const frames = []; for (let f = s.f0; f <= s.f1; f++) frames.push(f);
    const r = solveShot(s.intent, { fps: tl.fps, frames, boxesAt: B.at, lanes: set.lanes, colliders: set.colliders });
    out.push({ id: s.id, ...r }); if (r.ok) writeCamera(tl, r, tl.fps);
  }
  return out;
}
