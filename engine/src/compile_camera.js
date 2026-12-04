import { makeBoxes } from './boxes.js'; import { solveShot, writeCamera } from './camera.js';
// tl.shots = [{id, f0, f1, intent, world}]. setFor(shot) -> {lanes, colliders} (or a fixed object). Writes cam tracks into tl; returns per-shot results.
export function compileCameras(tl, setFor = {}, worldSets = {}) {
  const B = makeBoxes(tl, worldSets, true), out = []; tl.tracks['cam.pos'] = []; tl.tracks['cam.target'] = []; tl.tracks['cam.fov'] = [];
  for (const s of tl.shots) {
    const frames = []; for (let f = s.f0; f <= s.f1; f++) frames.push(f);
    const set = typeof setFor === 'function' ? setFor(s) : setFor;
    const r = solveShot(s.intent, { fps: tl.fps, frames, boxesAt: B.at, lanes: set.lanes, colliders: set.colliders });
    out.push({ id: s.id, ...r }); if (r.ok) writeCamera(tl, r, tl.fps);
  }
  return out;
}
